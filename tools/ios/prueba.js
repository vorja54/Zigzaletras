// Solo para la compilación de prueba de iPhone (.github/workflows/ios.yml): recorre el juego dentro del simulador.
// Escribe «PASO x» cuando la pantalla está lista para la captura y «DATO x» con lo comprobado. No va en la app publicada.
(async()=>{
  const K='aguacero2:',$=q=>document.querySelector(q),w=ms=>new Promise(r=>setTimeout(r,ms)),di=(k,v)=>console.log('DATO '+k+' '+JSON.stringify(v)),paso=async k=>{await w(1500);console.log('PASO '+k);await w(40000)};
  if(!localStorage.getItem('prueba')){localStorage.setItem('prueba',1);
    const o={lang:'es',tut:1,noHelp:true,'seen:stars':1,'seen:daily':1,med:0,'mundos:es':{lv:3,from:210,score:210}};for(const k in o)localStorage.setItem(K+k,JSON.stringify(o[k]));location.reload();return}
  try{
    await w(4000);
    const s=getComputedStyle($('#home .hm'));di('plataforma',window.Capacitor.getPlatform());di('pantalla',[innerWidth,innerHeight,getComputedStyle($('.wrap')).paddingTop,s.paddingBottom]);
    await paso('inicio');
    $('#home .hc.main').click();await w(4500);await paso('partida');
    $('#bOpts').click();await paso('menu');
    $('#lPriv').click();await w(2500);
    const f=$('#privP iframe'),b=f&&f.contentDocument&&f.contentDocument.querySelector('#es .med'),lee=()=>localStorage.getItem(K+'med');
    const antes=lee();b&&b.click();const medio=lee();b&&b.click();di('privacidad',{abre:!!b,antes,medio,despues:lee()});
    await paso('privacidad');$('#pvBack').click();await w(500);
    di('vuelve',!$('#pause').classList.contains('hidden')&&$('#privP').classList.contains('hidden'));
    // lista vacía: el receptor la acepta y no guarda nada
    try{const r=await fetch('https://www.zigza.app/medicion',{method:'POST',body:'[]',keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'});di('medicion',r.status)}catch(e){di('medicion',String(e))}
    $('#pause').classList.add('hidden');$('#bNav').click();await w(1500);await paso('mapa');
    const P=window.Capacitor.Plugins,w0=P.Filesystem.writeFile;
    const u=await w0.call(P.Filesystem,{path:'prueba.txt',data:btoa('hola'),directory:'CACHE'});di('archivo',/^file:/.test(u.uri));
    di('boton compartir',!!$('#mShare').offsetWidth);$('#mShare').click();await w(4000);await paso('compartir');
  }catch(e){di('ERROR',String(e&&e.stack||e))}
  console.log('FIN');
})();
