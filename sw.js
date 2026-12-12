const C='goals-v23';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))))});
// уведомления с сервера
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch(x){d={t:e.data?e.data.text():'Напоминание'}}
const o={body:d.b||'',icon:'./icon-192.png',badge:'./icon-192.png',tag:d.tag||'n',renotify:true,data:{api:d.api||'',tok:d.tok||'',url:d.url||'./'}};
if(d.st){o.requireInteraction=true;o.vibrate=[400,150,400,150,800];o.silent=false}
if(Array.isArray(d.acts)&&d.acts.length)o.actions=d.acts.slice(0,2).map(a=>({action:a[0],title:a[1]}));
e.waitUntil(self.registration.showNotification(d.t||'Напоминание',o))});
self.addEventListener('notificationclick',e=>{const n=e.notification,d=n.data||{};n.close();
if(e.action&&d.api&&d.tok){e.waitUntil(fetch(d.api+'?pa='+encodeURIComponent(d.tok)+'&do='+encodeURIComponent(e.action),{method:'POST'}).then(r=>r.json()).catch(()=>({ok:false,error:'Нет связи — открой приложение'}))
.then(j=>self.registration.showNotification(j.ok?j.msg:(j.error||'Не получилось'),{tag:'ack',icon:'./icon-192.png',silent:true}))
.then(()=>new Promise(r=>setTimeout(r,4000))).then(()=>self.registration.getNotifications({tag:'ack'})).then(l=>l.forEach(x=>x.close())).catch(()=>{}));return}
const url=new URL(d.url||'./',self.registration.scope).href,q=new URL(url).searchParams;
e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));
if(c){c.postMessage({pa:q.get('pa')||'',s:q.get('s')||''});return c.focus()}return clients.openWindow(url)}))});
