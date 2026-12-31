// Поменял файлы: подними номер здесь и в ссылках ?v= в index.html
const V=32,C='goals-v'+V,F=['css/fonts.css','css/app.css','css/theme.css','js/core.js','js/screens.js','js/sync.js','js/goals.js','js/clients.js','js/rituals.js','js/habits.js','js/tasks.js','js/money.js','js/menu.js','js/today.js','js/start.js'].map(x=>'./'+x+'?v='+V);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png',...F])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
const keep=(r,res)=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
// страница (index.html): всегда сначала сеть в обход HTTP-кэша — новая версия приходит сразу; нет сети — сохранённая копия
if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>keep('./index.html',res)).catch(()=>caches.match('./index.html').then(m=>m||caches.match(r,{ignoreSearch:true})).then(m=>m||Response.error())));return}
// файлы с номером версии: сразу из кэша, номер меняется вместе с содержимым
if(u.searchParams.has('v')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>keep(r,res))));return}
// остальное (иконки, шрифты, звуки) — как раньше: сеть, при ошибке — кэш
e.respondWith(fetch(r).then(res=>keep(r,res)).catch(()=>caches.match(r).then(m=>m||Response.error())))});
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
if(c){c.postMessage({pa:q.get('pa')||'',s:q.get('s')||'',r:q.get('r')||''});return c.focus()}return clients.openWindow(url)}))});
