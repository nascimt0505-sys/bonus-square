// The app for when there is no internet. Every version has its own store, named here: change C with each release, and add new files to F.
// A store never changes once it is filled, so files come straight from the phone and nothing is downloaded twice.
const C='ru-4.0',F=['./','index.html','app.css','board.css','logos.js','net.js','art.js','feel.js','hello.js','engine.js','board.js','worddata.js','say.js','app.js','profile.js','account.js','online.js','presence.js','nudge.js','push.js','manrope.woff2','baloo2.woff2','jbmono.woff2','words.js','levels.js','defs.js','saydata.js','get-qr.png','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/'))return;
  const f=u.pathname.slice(1);if(f&&!F.includes(f))return;// downloads, version.json and the /get page always come from the site
  e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
