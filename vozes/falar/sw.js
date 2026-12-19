// Acrescenta os cabeçalhos que liberam o uso de vários núcleos do processador.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin||r.headers.has('range'))return;
  e.respondWith(fetch(r).then(x=>{
    if(!x.ok||x.type==='opaqueredirect')return x;
    const h=new Headers(x.headers);
    h.set('Cross-Origin-Opener-Policy','same-origin');
    h.set('Cross-Origin-Embedder-Policy','require-corp');
    h.set('Cross-Origin-Resource-Policy','same-origin');
    return new Response(x.body,{status:x.status,statusText:x.statusText,headers:h});
  }));
});
