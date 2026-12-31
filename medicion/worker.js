// Receptor de la medición anónima de Zigzaletras (Cloudflare Worker + D1). Es el código tal cual está publicado, más este comentario.
// POST / suma los avisos del juego (no guarda IP, navegador ni identificador). GET / pide la clave y POST /ver enseña los resultados.
// Una sentencia por línea a propósito: así se puede pegar en el editor web de Cloudflare.
const IDIOMAS=['es','en','pt','fr','it','de'],CORS={'Access-Control-Allow-Origin':'*'};
const ent=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
const cuenta=x=>ent(x.n,1,80)&&ent(x.k,1,9999)&&ent(x.t,0,360000)&&ent(x.c,1,99);
const valido=x=>!!x&&['llega','falla','pasa'].includes(x.e)&&cuenta(x)&&IDIOMAS.includes(x.l)&&['app','web'].includes(x.p);
const lunes=f=>{const d=new Date(f);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)};
const hace2=()=>{const d=new Date();d.setUTCMonth(d.getUTCMonth()-24);return lunes(d)};
const COLS=['llegan','fallos','pasan','intentos','segundos','p1','p2','p4','p7'];
const SQL='INSERT INTO conteo (semana,curva,donde,idioma,nivel,'+COLS.join()+') VALUES ('+'?,'.repeat(13)+'?) ON CONFLICT DO UPDATE SET '+COLS.map(c=>c+'='+c+'+excluded.'+c).join();
const tramo=k=>[k===1,k>1&&k<4,k>3&&k<7,k>6].map(Number);
const sumas=x=>x.e==='pasa'?[0,0,1,x.k,x.t,...tramo(x.k)]:[+(x.e==='llega'),+(x.e==='falla'),0,0,0,0,0,0,0];
const guardar=(db,q)=>db.batch([...q.map(x=>db.prepare(SQL).bind(lunes(Date.now()),x.c,x.p,x.l,x.n,...sumas(x))),db.prepare('DELETE FROM conteo WHERE semana<?').bind(hace2())]);
const vacia=s=>new Response(null,{status:s,headers:CORS});
const leer=t=>{try{return JSON.parse(t)}catch{return null}};
async function recibir(req,env){const t=await req.text(),q=t.length>8000?null:leer(t);if(!Array.isArray(q)||q.length>50)return vacia(400);const v=q.filter(valido);if(v.length)await guardar(env.DB,v);return vacia(204)}
const C1='body{margin:0 auto;max-width:900px;padding:24px 16px;background:#1b1238;color:#fff;font:16px/1.5 system-ui,sans-serif}h1{color:#ffd23f;font-size:26px;margin:0}';
const C2='.t{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{padding:8px 10px;text-align:right;border-bottom:1px solid #ffffff22;white-space:nowrap}th{color:#5ec8ff;font-size:14px}';
const C3='input,select,button{font:inherit;padding:9px 12px;border-radius:9px;border:0;margin:0 6px 8px 0}button{background:#ff4fa3;color:#fff;font-weight:700}';
const INI='<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Zigzaletras</title><style>'+C1+C2+C3+'</style>';
const CSP="default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'";
const CAB={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','Content-Security-Policy':CSP};
const html=(b,s=200)=>new Response(INI+b,{status:s,headers:CAB});
const PIDE='<form method="post" action="/ver"><input type="password" name="clave" autocomplete="current-password" aria-label="Clave" required><button>Ver</button></form>';
const entrar=(m,s)=>html('<h1>Zigzaletras</h1><p>'+m+'</p>'+PIDE,s);
const huella=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const igual=async(a,b)=>{const x=await huella(a),y=await huella(b);return x.reduce((d,v,i)=>d|(v^y[i]),0)===0};
const min=s=>Math.floor(s/60)+':'+String(Math.floor(s)%60).padStart(2,'0');
const esc=t=>t.replace(/[^a-zA-Z0-9]/gu,c=>'&#'+c.codePointAt(0)+';');
const lista=(n,ops,a)=>'<select name="'+n+'" aria-label="'+n+'">'+ops.map(o=>'<option value="'+o[0]+'"'+(o[0]===a?' selected':'')+'>'+o[1]+'</option>').join('')+'</select>';
const TIT=['Nivel','Llegan','Lo pasan','Siguen ahí','Fallos','Intentos (media)','Tiempo (media)','Al 1.º','2-3','4-6','7 o más'];
const media=(r,f)=>r.pasan?f(r):'—';
const celdas=r=>[r.nivel,r.llegan,r.pasan,Math.max(0,r.llegan-r.pasan),r.fallos,media(r,q=>(q.intentos/q.pasan).toFixed(1).replace('.',',')),media(r,q=>min(q.segundos/q.pasan)),r.p1,r.p2,r.p4,r.p7];
const fila=(a,t)=>'<tr>'+a.map(v=>'<'+t+'>'+v).join('')+'</tr>';
const PIE='</table></div><p>Las medias cuentan solo a quienes pasan el nivel. El tiempo suma todos sus intentos.</p>';
const tabla=rs=>rs.length?'<div class="t"><table>'+fila(TIT,'th')+rs.map(r=>fila(celdas(r),'td')).join('')+PIE:'<p>Todavía no hay datos.</p>';
const VER='SELECT nivel,'+COLS.map(c=>'SUM('+c+') '+c).join()+" FROM conteo WHERE curva=?1 AND (?2='' OR donde=?2) AND (?3='' OR idioma=?3) GROUP BY nivel ORDER BY nivel";
const DONDE=[['','App y web'],['app','App'],['web','Web']],LENG=[['','Todos los idiomas'],...IDIOMAS.map(i=>[i,i.toUpperCase()])];
const de=(ops,v)=>ops.some(o=>o[0]===v)?v:ops[0][0];
const curvas=async db=>{const r=await db.prepare('SELECT DISTINCT curva FROM conteo ORDER BY curva DESC').all();return r.results.length?r.results.map(x=>[String(x.curva),'Dificultad '+x.curva]):[['1','Dificultad 1']]};
const TOP='<h1>Dónde se atasca la gente</h1><p>Modo Mundos. Son sumas: no se sabe quién es cada jugador.</p><form method="post" action="/ver"><input type="hidden" name="clave" value="';
async function ver(req,env){const f=await req.formData(),k=String(f.get('clave')||'');if(!env.CLAVE||!await igual(k,env.CLAVE))return entrar('Esa clave no es correcta.',403);return pagina(env.DB,f,k)}
async function pagina(db,f,k){const cs=await curvas(db),c=de(cs,f.get('curva')),d=de(DONDE,f.get('donde')),i=de(LENG,f.get('idioma')),r=await db.prepare(VER).bind(+c,d,i).all();return html(TOP+esc(k)+'">'+lista('donde',DONDE,d)+lista('idioma',LENG,i)+lista('curva',cs,c)+'<button>Ver</button></form>'+tabla(r.results))}
const RUTAS={'POST /':recibir,'GET /':()=>entrar('Clave'),'POST /ver':ver,'GET /ver':()=>entrar('Clave')};
export default{fetch(req,env){const r=RUTAS[req.method+' '+new URL(req.url).pathname];return r?r(req,env):vacia(404)}};
