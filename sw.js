const C='pk4',F=['./','index.html','app.css','data.js','app.js','manifest.json','icon.svg','assets/kadam-wave.png','assets/kadam-think.png','assets/kadam-talk.png','assets/kadam-cheer.png','assets/kadam-calm.png','assets/kadam-listen.png','assets/kadam-thumbs.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(fetch(e.request).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
