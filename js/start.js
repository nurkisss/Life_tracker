/* ===== p29: надёжность — ловушка ошибок, перерисовка без сброса, слияние отметок, корзина, самопроверка напоминаний, курс офлайн, подписи кнопок ===== */
/* 81/100. ловушка ошибок при отрисовке */
function crashScr(e){try{console.error(e)}catch(x){}window.LTCR=1;try{if(D&&D.open)D.close()}catch(x){}const m=document.querySelector('main');if(!m)return;const rt=document.documentElement;if(!rt.dataset.theme){rt.dataset.theme='dark';rt.dataset.pal='blue'}
const msg=String(e&&e.message||e||'').slice(0,180).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
m.innerHTML=`<div class="cd crash" role="alert"><div class="crh">Что-то пошло не так</div><div class="m">Приложение споткнулось на этом экране. Твои данные на месте — они сохранены на телефоне. Нажми «Перезагрузить». Если повторяется — скачай копию данных и пришли её разработчику.</div>${msg?`<div class="m crm">${msg}</div>`:''}<div class="crb"><button class="pr" onclick="location.reload()">Перезагрузить</button><button onclick="crDl()">⬇ Скачать копию данных</button></div></div>`}
/* 82. перерисовка не сбрасывает раскрытые блоки, прокрутку и поле ввода */
let DOPEN={},RSK='',UIN=0;
document.addEventListener('pointerdown',()=>{UIN=Date.now()},true);document.addEventListener('keydown',()=>{UIN=Date.now()},true);
function dKey(d){const sm=d.querySelector(':scope>summary'),t=(d.dataset.dk||d.id||(sm?sm.textContent:'')||'').replace(/\d+/g,'#').replace(/\s+/g,' ').trim().slice(0,60);return (U.s||'')+'|'+t}
document.addEventListener('toggle',e=>{const d=e.target;if(!d||d.tagName!=='DETAILS'||!d.closest('main')||Date.now()-UIN>1500)return;DOPEN[dKey(d)]=d.open},true);
function fSel(e){if(e.id)return'#'+CSS.escape(e.id);let s=e.tagName.toLowerCase();for(const a of ['data-ch','data-k','data-id','data-en','name','placeholder','aria-label'])if(e.hasAttribute(a))s+=`[${a}="${CSS.escape(e.getAttribute(a))}"]`;return s}
function render(){if(S&&U.s!=='ov')OVV=0;const m=$('main'),ue=window.event,bg=!(ue&&/^(click|keydown|keyup|keypress|input|change|submit|pointerup|pointerdown|touchend|mouseup)$/.test(ue.type)),ae=document.activeElement;
const fi=ae&&m&&m.contains(ae)&&/^(INPUT|TEXTAREA)$/.test(ae.tagName)&&!/^(checkbox|radio|button|submit|file|range|color)$/.test(ae.type)?{sel:fSel(ae),v:ae.value,a:ae.selectionStart,b:ae.selectionEnd}:null;
const sk=(S?U.s:'auth')+'|'+(U.g||''),sy=scrollY;
try{render0();if(S)try{achCheck()}catch(e){}}catch(e){crashScr(e);return}
try{m.querySelectorAll('details').forEach(d=>{const k=dKey(d);if(k in DOPEN&&d.open!==DOPEN[k])d.open=DOPEN[k]});
if(sk===RSK&&Math.abs(scrollY-sy)>1)scrollTo(0,sy);RSK=sk;
if(fi&&bg){const el=m.querySelector(fi.sel);if(el&&el!==document.activeElement){el.value=fi.v;el.focus({preventScroll:true});try{el.setSelectionRange(fi.a,fi.b)}catch(x){}}}}catch(e){}}
/* 83. конфликт, в котором разошлись только отметки, — сливаем сами */
function stab(o){return Array.isArray(o)?'['+o.map(stab).join(',')+']':o&&typeof o==='object'?'{'+Object.keys(o).sort().filter(k=>o[k]!==undefined).map(k=>JSON.stringify(k)+':'+stab(o[k])).join(',')+'}':JSON.stringify(o)}
function mrgOk(a,b){try{const x=nt(JSON.parse(JSON.stringify(a))),y=nt(JSON.parse(JSON.stringify(b)));delete x.done;delete x.sm;delete y.done;delete y.sm;return stab(x)===stab(y)}catch(e){return false}}
function mrgT(a,b){const n=JSON.parse(JSON.stringify(a)),da=a.done||{},db=b.done||{},sa=a.sm||{},sb=b.sm||{},D2={},M={};
for(const d of new Set([...Object.keys(da),...Object.keys(db)])){const v=Math.max(+da[d]||0,+db[d]||0);if(v>0)D2[d]=v}
for(const d of new Set([...Object.keys(sa),...Object.keys(sb)])){const v=(Number.isInteger(sa[d])?sa[d]:0)|(Number.isInteger(sb[d])?sb[d]:0);if(v>0){M[d]=v;D2[d]=Math.max(D2[d]||0,bc(v))}}
n.done=D2;if(Object.keys(M).length)n.sm=M;else delete n.sm;return n}
async function cfShow(){if(!CF.length)return;const c=CF[0],k=c.k,r=await api('/rest/v1/records?select=id,data,deleted,updated_at&user_id=eq.'+A.user.id+'&id=eq.'+encodeURIComponent(k)),row=r&&r.ok?(await r.json())[0]:null;
if(!row){CF.shift();delete BV[k];return cfShow()}
const cur=items()[k];
if(k[0]==='t'&&cur&&!row.deleted&&row.data&&mrgOk(cur,row.data)){put(k,mrgT(cur,row.data));BV[k]=row.updated_at;SN[k]='';CF.shift();ls();sp();CFM++;setTimeout(()=>sync(0),0);if(!D.open&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||''))render();return cfShow()}
if(D.open)return;c.row=row;const ds=(d,del)=>del?'удалено':esc(d.title||d.shop||(d.v?'Оплата '+d.v+' ₸':'')||('Отчёт за неделю '+d.wk))+(k[0]==='g'?' — '+Math.round(pct(ng(d)))+'%':'');
mo(`<b style="font-size:17px">Конфликт правок</b><p class="m">Эта запись изменена на другом устройстве, пока на этом были несохранённые правки. Выбери, какую версию оставить.</p><div class="cd"><div class="m" style="margin:0">Моя версия (это устройство)</div>${cur?ds(cur):'удалено'}</div><div class="cd"><div class="m" style="margin:0">Версия из облака · ${new Date(row.updated_at).toLocaleString('ru-RU')}</div>${ds(row.data,row.deleted)}</div><div class="sr" style="flex-wrap:wrap"><button class="pr" data-a="cfm">Оставить мою</button><button data-a="cfc">Взять из облака</button></div>`)}
var CFM=0;
/* 84. корзина: копия всего удалённого 30 дней (только на этом устройстве, вместе с данными приложения) */
const TRN={t:'Дело',g:'Цель',r:'Недельная запись',e:'Запись',v:'Событие',o:'Долг',a:'Счёт',p:'Копилка',c:'Клиент',w:'Напоминание',s:'Оплата',l:'Платёж',st:'Этап'},TRW=new WeakMap();
function trL(){if(!S)return[];if(!Array.isArray(S.trash))S.trash=[];const lim=Date.now()-30*864e5;if(S.trash.some(x=>!(x&&x.at>lim)))S.trash=S.trash.filter(x=>x&&x.at>lim);return S.trash}
function trP(arr){if(!S)return'';return arr===S.tasks?'t':arr===S.goals?'g':arr===S.reports?'r':arr===S.money?'e':arr===S.evs?'v':arr===S.debts?'o':arr===S.accts?'a':arr===S.pots?'p':arr===S.clients?'c':arr===S.rems?'w':arr===S.sales?'s':arr===S.bills?'l':''}
function trLab(p,x){try{if(p==='e')return(x.inc?'Доход ':'Трата ')+tg2(+x.v||0)+(x.note?' · '+x.note:'');if(p==='s')return'Оплата '+tg2(+x.v||0);if(p==='r')return'Неделя '+(x.wk||'');if(p==='st')return x.t||'Этап';return String(x.title||x.shop||x.name||x.who||x.wk||'Без названия')}catch(e){return''}}
function trAdd(p,x,o){try{if(!S||!p||!x)return null;const L=trL(),e={id:uid(),p,k:p==='st'?'':p+':'+(p==='r'?x.wk:x.id),x:JSON.parse(JSON.stringify(x)),at:Date.now(),...(o||{})};L.unshift(e);if(L.length>300)L.length=300;TRW.set(x,e.id);return e}catch(e){return null}}
function trHook(arr,x){const p=trP(arr);if(p)trAdd(p,x)}
function trRel(x,rel){const id=TRW.get(x),e=id&&trL().find(y=>y.id===id);if(e&&rel&&rel.length)e.rel=rel.map(([p,y])=>[p,JSON.parse(JSON.stringify(y))])}
function trUndo(x){const id=TRW.get(x);if(id&&S&&Array.isArray(S.trash))S.trash=S.trash.filter(y=>y.id!==id)}
function trLive(){const it=items();return trL().filter(e=>e.p==='st'||!it[e.k])}
const trCard=()=>{const n=S?trLive().length:0;return `<div class="cd" id="trc"><div class="ch2"><b>🗑 Корзина</b><button data-a="trop">${n?'Открыть ('+n+')':'Открыть'}</button></div><div class="m" style="margin-bottom:0">Всё удалённое хранится здесь 30 дней — можно вернуть. Корзина своя на каждом устройстве.</div></div>`};
act.trop=()=>{const L=trLive(),dd=t=>{const d=new Date(t);return dDM(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))};
mo(`<div class="dlgh">Корзина</div><div class="m" style="margin:0 0 8px">${L.length?'Удалённое за 30 дней. «Вернуть» — запись появится на прежнем месте.':'Корзина пуста. Всё, что удалишь, будет лежать здесь 30 дней.'}</div><div class="trl">${L.map(e=>`<div class="trr"><div class="tri"><b>${esc(trLab(e.p,e.x))}</b><small>${TRN[e.p]||''} · удалено ${dd(e.at)}${e.rel&&e.rel.length?' · ещё '+e.rel.length+' связ.':''}</small></div><button class="pr" data-a="trrs" data-id="${esc(e.id)}">Вернуть</button><button class="trd" data-a="trrm" data-id="${esc(e.id)}" aria-label="Удалить навсегда: ${esc(trLab(e.p,e.x))}" title="Удалить навсегда">✕</button></div>`).join('')}</div><div class="sr" style="justify-content:space-between;margin-top:12px;gap:8px">${L.length?'<button class="dg" data-a="trclr">Очистить корзину</button>':'<span></span>'}<button data-a="cx">Закрыть</button></div>`)};
act.trrs=e=>{const L=trL(),x=L.find(y=>y.id===e.dataset.id);if(!x)return;let ok=1;
if(x.p==='st'){const g=gm(x.g);if(!g){toast('Цель этого этапа удалена — сначала верни цель');return}g.steps.splice(Math.max(0,Math.min(+x.i||0,g.steps.length)),0,x.x);rec(g)}
else{const it=items();if(!it[x.k])put(x.k,JSON.parse(JSON.stringify(x.x)));else ok=0;for(const[p,y]of x.rel||[]){const k=p+':'+(p==='r'?y.wk:y.id);if(!it[k])put(k,y)}}
S.trash=L.filter(y=>y!==x);save();render();act.trop();toast(ok?'Возвращено: '+trLab(x.p,x.x):'Уже на месте')};
act.trrm=e=>{const x=trL().find(y=>y.id===e.dataset.id);if(!x)return;ask('Удалить «'+esc(trLab(x.p,x.x))+'» навсегда? Вернуть будет нельзя.',()=>{S.trash=trL().filter(y=>y!==x);save();act.trop();toast('Удалено навсегда')})};
act.trclr=()=>{const n=trLive().length;ask('Очистить корзину? '+n+' '+(n%10===1&&n%100!==11?'запись удалится':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'записи удалятся':'записей удалится')+' навсегда.',()=>{S.trash=[];save();render();act.trop();toast('Корзина очищена')})};
/* 85/98. самопроверка напоминаний раз в сутки */
const DGK=()=>'pgd.dg.'+(A&&A.user?A.user.id:'');
function dgGet(){try{return JSON.parse(localStorage.getItem(DGK())||'null')}catch(e){return null}}
function dgPut(o){try{localStorage.setItem(DGK(),JSON.stringify(o))}catch(e){}}
let DGB=0;
async function dgFetch(){if(A.expires_at-Date.now()/1000<60)await refresh();const ep=PST&&PST.sub&&PST.sub.endpoint||'';const r=await fetch(TGU+'?diag=1',{method:'POST',headers:{Authorization:'Bearer '+A.access_token,apikey:SB.k,'Content-Type':'application/json'},body:JSON.stringify({ep})});const j=await r.json().catch(()=>null);return r.ok&&j&&j.ok?{st:'ok',j}:{st:'old'}}
async function dgRun(force){if(!A||!S||DGB)return;const o=dgGet();if(!force&&o&&Date.now()-o.ts<864e5)return;DGB=1;let x;try{x=await dgFetch()}catch(e){x={st:'net'}}DGB=0;if(!A)return;if(x.st==='net'&&o&&!force)return;dgPut({ts:Date.now(),...x});dgUpd();return x}
function dgProb(){const o=dgGet();if(!o||o.st!=='ok'||!o.j)return[];const j=o.j,P=[],ago=j.lastTick?(o.ts-Date.parse(j.lastTick))/6e4:null,on=PST&&PST.st==='on';
if(ago==null||ago>15)P.push(ago==null?'сервер напоминаний ещё ни разу не запускался':'сервер напоминаний не запускался '+(ago<120?Math.round(ago)+' мин':Math.round(ago/60)+' ч'));
if(on&&!(j.devices>0))P.push('сервер не видит ни одного устройства');
else if(on&&j.dev&&j.dev.known===false)P.push('сервер не знает это устройство');
if(j.dev&&j.dev.at){const ok=j.dev.st>=200&&j.dev.st<300,old=!j.dev.ok||Date.parse(j.dev.at)-Date.parse(j.dev.ok)>864e5;if(!ok)P.push('последнее уведомление не дошло до телефона');else if(old)P.push('уведомления не доходят больше суток')}
return P}
function dgHtml(){if(!A||!S)return'';const P=dgProb();if(!P.length)return'';let x=0;try{x=+localStorage.getItem('pgd.dgx')||0}catch(e){}if(Date.now()<x)return'';
return `<div class="bnr bw dgb" role="status"><span>Напоминания могут не приходить: ${esc(P[0])}${P.length>1?' (и ещё '+(P.length-1)+')':''}</span><button class="pr" data-a="dgmore">Подробнее</button><button class="bx" data-a="dgx" aria-label="Скрыть до завтра" title="Скрыть до завтра">✕</button></div>`}
function dgUpd(){const b=gi('dgbn');if(b){const h=dgHtml();if(b.innerHTML!==h)b.innerHTML=h}}
act.dgx=()=>{try{localStorage.setItem('pgd.dgx',String(Date.now()+864e5))}catch(e){}dgUpd()};
act.dgmore=()=>{U.s='rem';U.g=null;render();act.rdiag();setTimeout(()=>{const c=gi('rdgc');if(c)c.scrollIntoView({block:'start'})},60)};
act.rdiag=async e=>{if(!A)return toast('Сначала войди в аккаунт');if(e&&e.disabled!==undefined)e.disabled=true;RDG={st:'…'};render();let x;try{x=await dgFetch()}catch(y){x={st:'net'}}RDG=x;dgPut({ts:Date.now(),...x});if(U.s==='rem'&&!D.open)render();else dgUpd()};
setTimeout(()=>dgRun(0),8000);setInterval(()=>{if(!document.hidden)dgRun(0)},10*60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>dgRun(0),3000)});
/* 89. курс доллара: последний полученный — в памяти телефона, с датой */
function fxC(){try{const c=JSON.parse(localStorage.getItem('pgd.fx')||'null');return c&&c.v>0&&DRE.test(c.d||'')?c:null}catch(e){return null}}
function nmr(r){const n={id:String(r.id)};if(+r.fx>0)n.fx=Math.round(+r.fx*100)/100;if(n.fx&&DRE.test(r.fxd||''))n.fxd=r.fxd;if(r.mny)n.mny=String(r.mny).slice(0,4000);if(r.oth)n.oth=String(r.oth).slice(0,4000);if(r.closed)n.closed=1;return n}
function fxLoad(ym){if(ym!==ymLast()||FXT[ym])return;const r=mrOf(ym);if(r&&r.closed&&r.fx)return;FXT[ym]=1;
const rr=()=>{if(U.s==='fin'&&(U.ft==='cp'||U.ft==='rep')&&!D.open&&!document.querySelector('textarea.nt:focus'))render()};
const got=v=>{if(!(v>0))return false;v=Math.round(v*100)/100;try{localStorage.setItem('pgd.fx',JSON.stringify({v,d:TD()}))}catch(e){}const m=mrGet(ym);if(m.fx===v&&m.fxd)return true;m.fx=v;m.fxd=TD();save();rr();return true};
const fb=()=>{const c=fxC(),m=mrOf(ym);if(c&&!(m&&m.fx)){const n=mrGet(ym);n.fx=c.v;n.fxd=c.d;save();rr()}};
fetch('https://open.er-api.com/v6/latest/USD').then(r=>r.json()).then(j=>{if(!got(j&&j.rates&&+j.rates.KZT))throw 0}).catch(()=>fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json').then(r=>r.json()).then(j=>{if(!got(j&&j.usd&&+j.usd.kzt))throw 0})).catch(fb)}
function fxDate(ym){const f=fxOf(ym);if(!f)return'';const r=mrOf(ym);let d=r&&r.fx===f&&r.fxd||'';const c=fxC();if(c&&c.v===f&&(!d||c.d>d)&&ym===ymLast())d=c.d;return d?' · на '+dDM(d):''}
/* 93. у кнопок без текста — подпись для экранного диктора */
const ARL={cx:'Закрыть',nbx:'Не показывать 7 дней',dgx:'Скрыть до завтра',tmore:'Ещё действия',more:'Ещё',qx:'Быстрая трата',qamic:'Сказать голосом',ted:'Изменить',tdel:'Удалить',del:'Удалить',sdel:'Удалить этап',rdel:'Удалить запись',xdel:'Удалить запись',pdel:'Удалить копилку',cdel:'Удалить клиента',adel:'Удалить счёт',rmdel:'Удалить напоминание',dbdel:'Удалить долг',bldel:'Удалить платёж',ctdel:'Удалить шаг',evdel:'Удалить событие',new:'Добавить',tnew:'Новое дело',hnew:'Новое дело на это время',ym:'Сменить месяц',prv:'Назад',nxt:'Вперёд',cdp:'Предыдущий день',cdn:'Следующий день',mood:'Настроение',moode:'Изменить настроение',srch:'Поиск',sr:'Поиск',dset:'Настроить плитки',thm:'Тема',acc:'Цвет',up:'Выше',dn:'Ниже',n:'Перетащить',qhq:'Пояснение',pwe:'Показать пароль',trrm:'Удалить навсегда',go:'Открыть',open:'Открыть',nv:'Открыть',edit:'Изменить',ed:'Изменить',x:'Закрыть'};
function a11yName(b){const t=(b.textContent||'').replace(/\s+/g,' ').trim();return /[\p{L}\p{N}]/u.test(t)}
function a11yFix(root){try{(root||document).querySelectorAll('button:not([aria-label]),[role=button]:not([aria-label]),a[data-a]:not([aria-label])').forEach(b=>{if(a11yName(b))return;const a=b.dataset&&b.dataset.a,t=b.getAttribute('title');let l=t||ARL[a]||'';if(!l){const k=(b.textContent||'').trim();l=k==='+'?'Добавить':k==='−'||k==='-'?'Убрать':/^[✕×✖]$/.test(k)?'Закрыть':/^[‹←◀]$/.test(k)?'Назад':/^[›→▶]$/.test(k)?'Вперёд':/^[⋯…]$/.test(k)?'Ещё действия':/^✎/.test(k)?'Изменить':/^🗑/.test(k)?'Удалить':/^✓|✔/.test(k)?'Отметить':k?'Кнопка':''}if(l)b.setAttribute('aria-label',l)})}catch(e){}}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches&&n.matches('button,[role=button],a[data-a]'))a11yFix(n.parentNode||document);else a11yFix(n)}}).observe(document.documentElement,{childList:true,subtree:true});
setTimeout(()=>a11yFix(document),0);
try{if(A)boot();else showAuth()}catch(e){crashScr(e);const n=document.querySelector('nav');if(n)n.hidden=true}window.LTOK=1;
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
