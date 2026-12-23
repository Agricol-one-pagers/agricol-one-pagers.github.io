/* Haal altyd die nuutste weergawe van die app. Moenie hierdie lêer uitvee nie.
   Sonder sein (of baie stadig) wys dit die laaste weergawe wat die foon het. */
const C='agricol-blad';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.json'))return;
  if(r.mode==='navigate'){
    const key=u.origin+u.pathname;
    const net=fetch(key,{cache:'no-store'}).then(async x=>{
      if(x.ok){const c=await caches.open(C);await c.put(key,x.clone())}
      return x});
    e.waitUntil(net.catch(()=>{}));
    e.respondWith((async()=>{
      const old=await caches.match(key);
      if(!old)return net;
      const slow=new Promise(k=>setTimeout(()=>k(old),5000));
      return Promise.race([net.then(x=>x.ok?x:old,()=>old),slow]);
    })());
    return;
  }
  if(r.headers.has('range'))return;
  e.respondWith(fetch(new Request(r,{cache:'no-cache'})).catch(()=>fetch(new Request(r,{cache:'force-cache'}))));
});
