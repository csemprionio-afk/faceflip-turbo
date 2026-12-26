/* FaceFlip Turbo: funziona offline. App salvata nel telefono, aggiornata in sottofondo quando c'è internet. */
const SHELL='ff-shell-v17';
/* aggiunge le intestazioni che sbloccano i 4 nuclei del processore (GitHub Pages non le manda) */
function coi(res){if(!res||res.status===0||res.type==='opaque')return res;const h=new Headers(res.headers);
  h.set('Cross-Origin-Opener-Policy','same-origin');h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h})}
const FILES=['./','index.html','ort.mjs','gifenc.mjs','manifest.webmanifest','icon-192.png','icon-512.png','ffw.js','ff/ffmpeg-core.js',
 'm/manifest.json','m/turbo.json','m/arcq.json','m/predq.json','m/occq.json','m/occfq.json','m/enhq.json','m/hsbq.json','m/hsarcq.json','m/hrfq.json','m/lpencq.json','m/lpgenq.json','m/depq.json','m/lpgen32q.json'];
/* all'installazione scarico sempre le versioni nuove (non quelle vecchie rimaste in memoria) */
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>Promise.all(FILES.map(f=>fetch(f+(f.includes('?')?'&':'?')+'v='+SHELL,{cache:'no-store'}).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ff-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('.bin'))return; // i modelli li salva la pagina stessa
  e.respondWith((async()=>{
    const c=await caches.open(SHELL);const key=u.pathname.endsWith('/')?'./':r;
    const hit=await c.match(key,{ignoreSearch:true});
    /* pagina e impostazioni: prima provo internet (così hai sempre l'ultima versione), senza internet uso quella salvata */
    if(r.mode==='navigate'||/\.(html|json)$/.test(u.pathname)||u.pathname.endsWith('/')){
      try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),5000);const res=await fetch(u.pathname+'?fresh='+Date.now(),{cache:'no-store',signal:ctl.signal});clearTimeout(to);
        if(res.ok){c.put(key,res.clone());return coi(res)}}catch(err){}
      if(hit)return coi(hit)}
    const net=fetch(r).then(res=>{if(res.ok)c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return coi(hit)}
    const res=await net;return res?coi(res.clone()):new Response('Offline',{status:503});
  })());
});
