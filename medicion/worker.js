// Receptor de la medición anónima de Zigzaletras (Cloudflare Worker + D1).
// POST /     recibe avisos del juego y los suma. No guarda IP, navegador ni identificador.
// GET  /     pide la clave;  POST /ver  enseña los resultados.
const IDIOMAS = ['es', 'en', 'pt', 'fr', 'it', 'de'], MAX = 50;
const ent = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
const valido = x => !!x && ['llega', 'falla', 'pasa'].includes(x.e) && ent(x.n, 1, 60) && ent(x.k, 1, 9999)
  && ent(x.t, 0, 360000) && IDIOMAS.includes(x.l) && ['app', 'web'].includes(x.p) && ent(x.c, 1, 99);
const lunes = (d = new Date()) => { d = new Date(d); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) };
const CORS = { 'Access-Control-Allow-Origin': '*' };
const html = (b, s = 200) => new Response(`<!DOCTYPE html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Zigzaletras · cómo se juega</title><style>
body{margin:0 auto;max-width:900px;padding:24px 16px;background:#1b1238;color:#fff;font:16px/1.5 system-ui,sans-serif}h1{color:#ffd23f;font-size:26px;margin:0 0 4px}p{margin:6px 0 14px}
.t{overflow-x:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{padding:8px 10px;text-align:right;border-bottom:1px solid #ffffff22;white-space:nowrap}th{color:#5ec8ff;font-size:14px}
input,select,button{font:inherit;padding:9px 12px;border-radius:9px;border:0;margin:0 6px 8px 0}button{background:#ff4fa3;color:#fff;font-weight:700}</style>${b}</html>`,
  { status: s, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'" } });

async function recibir(req, env) {
  const txt = await req.text();
  if (txt.length > 8000) return new Response(null, { status: 413, headers: CORS });
  let q; try { q = JSON.parse(txt) } catch { q = null }
  if (!Array.isArray(q) || q.length > MAX) return new Response(null, { status: 400, headers: CORS });
  const s = lunes(), ops = q.filter(valido).map(x => {
    const pasa = +(x.e === 'pasa');
    return env.DB.prepare(`INSERT INTO conteo (semana,curva,donde,idioma,nivel,llegan,fallos,pasan,intentos,segundos,p1,p2,p4,p7) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
ON CONFLICT DO UPDATE SET llegan=llegan+excluded.llegan,fallos=fallos+excluded.fallos,pasan=pasan+excluded.pasan,intentos=intentos+excluded.intentos,segundos=segundos+excluded.segundos,p1=p1+excluded.p1,p2=p2+excluded.p2,p4=p4+excluded.p4,p7=p7+excluded.p7`)
      .bind(s, x.c, x.p, x.l, x.n, +(x.e === 'llega'), +(x.e === 'falla'), pasa, pasa * x.k, pasa * x.t,
        pasa && +(x.k === 1), pasa && +(x.k > 1 && x.k < 4), pasa && +(x.k > 3 && x.k < 7), pasa && +(x.k > 6));
  });
  if (ops.length) {
    const lim = new Date(); lim.setUTCMonth(lim.getUTCMonth() - 24); // se borra antes de los 25 meses que promete la política
    ops.push(env.DB.prepare('DELETE FROM conteo WHERE semana<?').bind(lunes(lim)));
    await env.DB.batch(ops);
  }
  return new Response(null, { status: 204, headers: CORS });
}

async function igual(a, b) { // comparación sin filtrar por tiempo cuánto coincide
  const h = async t => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
  const [x, y] = await Promise.all([h(a), h(b)]); let d = 0; x.forEach((v, i) => d |= v ^ y[i]); return !d;
}
const entrar = m => html(`<h1>Zigzaletras</h1><p>${m}</p><form method="post" action="/ver"><input type="password" name="clave" autocomplete="current-password" aria-label="Clave" required><button>Ver</button></form>`, m === 'Clave' ? 200 : 403);

async function ver(req, env) {
  const f = await req.formData(), clave = String(f.get('clave') || '');
  if (!env.CLAVE || !await igual(clave, env.CLAVE)) return entrar('Esa clave no es correcta.');
  const cs = (await env.DB.prepare('SELECT DISTINCT curva FROM conteo ORDER BY curva DESC').all()).results.map(r => r.curva);
  const curva = cs.includes(+f.get('curva')) ? +f.get('curva') : cs[0] || 1;
  const donde = ['app', 'web'].includes(f.get('donde')) ? f.get('donde') : '', idioma = IDIOMAS.includes(f.get('idioma')) ? f.get('idioma') : '';
  const { results } = await env.DB.prepare(`SELECT nivel,SUM(llegan) llegan,SUM(fallos) fallos,SUM(pasan) pasan,SUM(intentos) intentos,SUM(segundos) segundos,SUM(p1) p1,SUM(p2) p2,SUM(p4) p4,SUM(p7) p7
FROM conteo WHERE curva=?1 AND (?2='' OR donde=?2) AND (?3='' OR idioma=?3) GROUP BY nivel ORDER BY nivel`).bind(curva, donde, idioma).all();
  const min = s => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`, op = (v, t, a) => `<option value="${v}"${v === a ? ' selected' : ''}>${t}</option>`;
  const e = clave.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  return html(`<h1>Dónde se atasca la gente</h1><p>Modo Mundos. Son sumas: no se sabe quién es cada jugador.</p>
<form method="post" action="/ver"><input type="hidden" name="clave" value="${e}"><select name="donde" aria-label="Dónde">${op('', 'App y web', donde)}${op('app', 'App', donde)}${op('web', 'Web', donde)}</select><select name="idioma" aria-label="Idioma">${op('', 'Todos los idiomas', idioma)}${IDIOMAS.map(i => op(i, i.toUpperCase(), idioma)).join('')}</select><select name="curva" aria-label="Dificultad">${(cs.length ? cs : [1]).map(c => op(c, 'Dificultad ' + c, curva)).join('')}</select><button>Ver</button></form>
${results.length ? `<div class="t"><table><tr><th>Nivel<th>Llegan<th>Lo pasan<th>Siguen ahí<th>Fallos<th>Intentos (media)<th>Tiempo (media)<th>Al 1.º<th>2-3<th>4-6<th>7 o más</tr>${results.map(r => `<tr><td>${r.nivel}<td>${r.llegan}<td>${r.pasan}<td>${Math.max(0, r.llegan - r.pasan)}<td>${r.fallos}<td>${r.pasan ? (r.intentos / r.pasan).toFixed(1).replace('.', ',') : '—'}<td>${r.pasan ? min(r.segundos / r.pasan) : '—'}<td>${r.p1}<td>${r.p2}<td>${r.p4}<td>${r.p7}</tr>`).join('')}</table></div><p>Las medias cuentan solo a quienes pasan el nivel. El tiempo suma todos sus intentos.</p>` : '<p>Todavía no hay datos.</p>'}`);
}

export default {
  async fetch(req, env) {
    const { pathname: p } = new URL(req.url), m = req.method;
    if (p === '/' && m === 'POST') return recibir(req, env);
    if (p === '/' && m === 'GET') return entrar('Clave');
    if (p === '/ver' && m === 'POST') return ver(req, env);
    if (p === '/ver') return Response.redirect(new URL('/', req.url), 303);
    return new Response(null, { status: 404 });
  }
};
