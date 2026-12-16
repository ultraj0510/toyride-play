const scope=self.registration.scope;
const prefix='toyride-v3-preview:'+scope+':';
const name=prefix+'0faa2eac4f146d19e0ed9976e0846137468a5d60c755181fd291ff94d11906c6';
const urls=["index.html", "regions/tokyo.json", "regions/world.json", "vendor/LICENSE", "vendor/three.module.js", "voice/184ba8337f7e25b459f4320800c45d7b4bbc340a6ae99ee6f45f19e0d2debb62.m4a", "voice/3aaf2172a392b1049c56297d5010e41c71b90ac08423d82142981b298606ecca.m4a", "voice/3eda260ea132c32cdb3b4f3482bcb304742a36b0de91c1db8a6d3c1878845084.m4a", "voice/42e8827190097ee694cb57dd82f5585c11880522a7b56a581337b0ff5bb9c0c7.m4a", "voice/44241f5937f74246437a6303aaeab4f1b028ce2aa565f2f8e67b5d7eaae39833.m4a", "voice/45a8c0f0e546321586651e68bbc002df6baa9c4c7e1e27c3a4e2b6c0a59eb490.m4a", "voice/4fe7a4b82aa90adef22e518bf624516a9ec088ba9efe10dca61c6a40492e6ac0.m4a", "voice/60f0db0cc63b5ba8f8864fa836da6fc0f240f13753bcb515aaf9903b31d46af3.m4a", "voice/700a9d855ef1fc2a3f016dc875b789e7d7f3e5baec76023f43ba4be2b7791ea7.m4a", "voice/8945604837e57f3c1c2433c2048476dd35d5f31e6608b6d5369aac24e08ba51b.m4a", "voice/8bc81cde2555809a21a90d7d5d22f0262cd9cacb367bda3f6f9dd735f070c218.m4a", "voice/97cdbcc8ec2499dd0ab3a99a3c36ee521b87ee238120b87a16256554e6a76c19.m4a", "voice/a500284bc56934a871c29ff6cdb2835e01f128ba8eb26958bf3e3eded80d4b5d.m4a", "voice/aa3288641b6b9262273268ba4c24377e5607f7ecbeb638e0fcf4831eca4b955e.m4a", "voice/ac9a409a61f385089be885ff9370ddcd551fb85aa8939092ee91bf2332956115.m4a", "voice/cf09442f1723dd38d191834c37c9d5f4a4323a6a8df5b18ee6702511205c0963.m4a", "voice/dbff60414e3efd7687dcfb0292a732f9be7de5c2dbd8ba98458ab37712bfe046.m4a", "voice/e0c18359db2649595638a160c6aa43a147ccae594c68e9ed1cb3ceb5f48e16fa.m4a", "voice/e49e9adf86e794e1814d0561514f126f487aff066457ebf8afab7a5a9329ac98.m4a", "voice/manifest.json"].map(path=>new URL(path,scope).href);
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
