// Mansooba beta: keeps the whole app on the device so it opens with no signal.
const V='mansooba-beta-10';
const FILES=['./','index.html','chennai.html','manifest.webmanifest','icons/logo.svg','icons/icon-32.png','icons/icon-192.png','icons/icon-512.png','icons/maskable-192.png','icons/maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;
  // photos, videos and tickets shared from the phone's gallery: keep them on the device, then open the memory sheet
  if(r.method==='POST'&&new URL(r.url).pathname.endsWith('/share')){e.respondWith((async()=>{try{const fd=await r.formData();const c=await caches.open('mansooba-share');let n=0;
    for(const f of fd.getAll('media')){if(!(f instanceof Blob)||!f.size)continue;await c.put(new Request('shared/'+Date.now()+'-'+(n++)),new Response(f,{headers:{'content-type':f.type||'application/octet-stream','x-name':encodeURIComponent(f.name||'shared')}}))}
    const link=fd.get('url')||((String(fd.get('text')||'').match(/https?:\/\/\S+/)||[])[0]);if(link)await c.put(new Request('shared-link'),new Response(String(link)));}catch(err){}
    return Response.redirect('./?shared=1#plan',303)})());return}
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  // network first for the page (so test updates arrive), cache when offline
  if(r.mode==='navigate'){const path=new URL(r.url).pathname;const pg=/chennai\.html$/.test(path)?'chennai.html':/(\/|index\.html)$/.test(path)?'index.html':null;if(!pg)return;e.respondWith(fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(V).then(c=>c.put(pg,cp));return res}).catch(()=>caches.match(pg)));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
});
