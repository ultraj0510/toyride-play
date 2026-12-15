const scope=self.registration.scope;
const prefix='toyride-v3-preview:'+scope+':';
const name=prefix+'6c1748c621e7a729aaf095ba02d0f0e3f1d67b61fb9126d2421bc4b03231ec50';
const urls=["index.html", "regions/tokyo.json", "regions/world.json", "vendor/LICENSE", "vendor/three.module.js", "voice/aa3288641b6b9262273268ba4c24377e5607f7ecbeb638e0fcf4831eca4b955e.m4a", "voice/cf09442f1723dd38d191834c37c9d5f4a4323a6a8df5b18ee6702511205c0963.m4a", "voice/dbff60414e3efd7687dcfb0292a732f9be7de5c2dbd8ba98458ab37712bfe046.m4a", "voice/manifest.json"].map(path=>new URL(path,scope).href);
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(name).then(cache=>cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})))))
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
  await self.clients.claim()
 })())
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||!request.url.startsWith(scope))return;
 const url=request.url===scope?scope+'index.html':request.url;
 if(!urls.includes(url))return;
 event.respondWith(caches.open(name).then(cache=>cache.match(url)).then(hit=>hit||fetch(request)))
});
