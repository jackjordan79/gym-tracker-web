// Gym Tracker (iPhone home-screen version).
// - Keeps the app working offline: online it always fetches the newest version, offline it uses the saved copy.
// - Shows Friends notifications. They only say who did what; messages themselves are end-to-end encrypted.
const C='gym-tracker-v5',F=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png','lib/zxing.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
  // Only this app's own files are cached. Friends traffic (sign-in, group database) is never stored here.
  if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
self.addEventListener('push',e=>{let p={};try{p=e.data?e.data.json():{}}catch(x){}
  const d=Object.assign({},p.notification||{},p.data||{});const title=d.title||'Gym Tracker',body=d.body||'Something new in Friends';
  e.waitUntil(self.registration.showNotification(title,{body,icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'gt',data:{route:d.route||'friends'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL('./#'+((e.notification.data&&e.notification.data.route)||'friends'),self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus'in c){c.navigate?c.navigate(url).catch(()=>{}):0;return c.focus()}}return self.clients.openWindow(url)}))});
