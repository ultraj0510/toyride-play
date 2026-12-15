const scope=self.registration.scope;
const prefix='toyride-v3-preview:'+scope+':';
const name=prefix+'8bd864872e9d5c4d2e2cd3377bb65bddde24f20ed670a99555c3369aebc933ca';
const urls=["index.html", "regions/tokyo.json", "regions/world.json", "vendor/LICENSE", "vendor/three.module.js", "voice/3aaf2172a392b1049c56297d5010e41c71b90ac08423d82142981b298606ecca.m4a", "voice/3eda260ea132c32cdb3b4f3482bcb304742a36b0de91c1db8a6d3c1878845084.m4a", "voice/45a8c0f0e546321586651e68bbc002df6baa9c4c7e1e27c3a4e2b6c0a59eb490.m4a", "voice/60f0db0cc63b5ba8f8864fa836da6fc0f240f13753bcb515aaf9903b31d46af3.m4a", "voice/700a9d855ef1fc2a3f016dc875b789e7d7f3e5baec76023f43ba4be2b7791ea7.m4a", "voice/aa3288641b6b9262273268ba4c24377e5607f7ecbeb638e0fcf4831eca4b955e.m4a", "voice/cf09442f1723dd38d191834c37c9d5f4a4323a6a8df5b18ee6702511205c0963.m4a", "voice/dbff60414e3efd7687dcfb0292a732f9be7de5c2dbd8ba98458ab37712bfe046.m4a", "voice/manifest.json"].map(path=>new URL(path,scope).href);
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
