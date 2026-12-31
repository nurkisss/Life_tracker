/* ===== умная строка ===== */
let QAC=[];
const repS=t=>t.lim?'':t.rep==='daily'?'↻ каждый день':t.rep==='workdays'?'↻ по будням':t.rep==='weekly'?'↻ '+(t.days.length?t.days:[wdOf(t.date)]).map(i=>WD[i]).join(', ')+((t.n||1)>1?' · раз в '+t.n+' нед.':''):t.rep==='ndays'?'↻ каждые '+t.n+' дн.':t.rep==='monthly'?'↻ '+(+t.date.slice(8))+'-го числа':'';
const whenS=(t,base)=>t.rep==='once'?(t.date===TD()?'сегодня':t.date===addD(TD(),1)?'завтра':WD[wdOf(t.date)]+', '+sd(t.date)):repS(t);
function qaPlan(text){const v=text.trim();if(!v)return null;const base=U.s==='tk'?U.td:TD(),td=TD();let m;
if((m=QA.limit(v))){const title=m.title.charAt(0).toUpperCase()+m.title.slice(1);return{d:`🚫 Лимит <b>«${esc(title)}»</b> — не больше ${m.max} ${LMN[m.per]}`,run(){const t=nt({title,lim:{max:m.max,per:m.per},date:td});S.tasks.push(t);return{msg:'Лимит «'+title+'» добавлен',undo(){S.tasks=S.tasks.filter(x=>x!==t)}}}}}
if((m=QA.money(v))){const c=(m.inc?IC:XC).find(x=>x[0]===m.cat);return{d:`${m.inc?'💰 Доход':'💸 Расход'} <b>${tg2(m.v)}</b> · ${c[1]} ${c[2]}${m.note?' · '+esc(m.note):''}`,run(){const x={id:uid(),d:base,v:m.v,cat:m.cat,ts:Date.now()};if(m.inc)x.inc=true;if(m.note)x.note=m.note.slice(0,120);S.money.push(x);return{msg:(m.inc?'Доход ':'Расход ')+tg2(m.v),undo(){S.money=S.money.filter(y=>y!==x)}}}}}
if((m=QA.pot(v))){const st2=QA.stems(m.word),c=st2.length?S.pots.filter(p=>QA.match(p.title,st2)):S.pots;if(!S.pots.length)return{d:'Копилок пока нет — создай во вкладке «Деньги» → «Копилки»'};if(!c.length)return{d:'Не нашёл копилку «'+esc(m.word)+'»'};
const one=p=>()=>{p.ops=p.ops||[];const o={d:td,v:m.v};p.ops.push(o);const g=p.goal&&gm(p.goal);if(g&&(g.type==='num'||g.type==='count')){g.cur=Math.max(0,g.cur+m.v);rec(g)}return{msg:`${p.icon||'🐷'} ${p.title}: ${m.v>0?'+':'−'}${tg2(Math.abs(m.v))}`,undo(){p.ops.splice(p.ops.indexOf(o),1);if(g&&(g.type==='num'||g.type==='count')){g.cur=Math.max(0,g.cur-m.v);rec(g)}}}};
return c.length===1?{d:`🐷 Копилка <b>«${esc(c[0].title)}»</b>: ${m.v>0?'+':'−'}${tg2(Math.abs(m.v))}`,run:one(c[0])}:{d:`🐷 ${m.v>0?'+':'−'}${tg2(Math.abs(m.v))} — выбери копилку`,pick:c.map(p=>[(p.icon||'🐷')+' '+p.title,one(p)])}}
if((m=QA.progress(v))){const st2=QA.stems(m.word),lims=S.tasks.filter(t=>t.lim&&t.date<=td&&st2.length&&QA.match(t.title,st2));
if(lims.length===1){const t=lims[0],n=Math.round(m.v);return{d:`🚫 <b>${esc(t.title)}</b>: ${n>0?'+':''}${n} (будет ${lmUsed(t,td)+n} из ${t.lim.max} ${LMC[t.lim.per]})`,run(){const b4=+t.done[td]||0,nv=Math.max(0,b4+n);if(nv)t.done[td]=nv;else delete t.done[td];const u=lmUsed(t,td);return{msg:(u>t.lim.max?'⚠️ Лимит превышен: ':'')+t.title+' '+u+' из '+t.lim.max,undo(){if(b4)t.done[td]=b4;else delete t.done[td]}}}}}
const gs=S.goals.filter(g=>(g.type==='num'||g.type==='count')&&!g.paused&&!(g.auto&&kidsOf(g).length)&&g.start<=td&&dn(g.end)>=dn(td)-7),c=st2.length?gs.filter(g=>QA.match(g.title+' '+(g.unit||''),st2)):gs;
const one=g=>()=>{const b4=g.cur;g.cur=Math.max(0,Math.round((g.cur+m.v)*100)/100);if(m.v<0)g.done=false;rec(g);return{msg:`📈 ${g.title}: ${Math.round(pct(g))}%`,undo(){g.cur=b4;rec(g)}}};
if(!c.length)return{d:m.word?'Не нашёл цель или лимит по слову «'+esc(m.word)+'»':'Нет целей с суммой или количеством'};
return c.length===1?{d:`📈 <b>«${esc(c[0].title)}»</b>: ${m.v>0?'+':''}${fm(m.v,c[0].unit)} → ${fm(ec(c[0])+m.v,c[0].unit)} из ${fm(c[0].target,c[0].unit)}`,run:one(c[0])}:{d:`📈 ${m.v>0?'+':''}${nf.format(m.v)} — выбери цель`,pick:c.map(g=>[g.title,one(g)])}}
const t=smTask(v,base);if(!t.title)return{d:'Скажи или напиши, что нужно сделать'};
if(t._ev){const e={title:t.title,date:t.date,t1:t._ev.t1,t2:t._ev.t2};return{evd:e,d:`📅 Событие <b>«${esc(e.title)}»</b> · ${whenS({rep:'once',date:e.date})}${e.t1?' · '+e.t1+(e.t2?'–'+e.t2:''):' · весь день'}`,run(){fsI();const x=nev({...e,cat:'oth',rep:'none'});S.evs.push(x);return{msg:'Событие добавлено: '+x.title,undo(){S.evs=S.evs.filter(y=>y!==x)}}}}}
const n2=nt({...t,ord:Math.max(0,...S.tasks.map(x=>x.ord||0))+1}),H2=isHab(n2);
return{draft:{...n2},d:`${H2?'🔁 Привычка':'✅ Задача'} <b>«${esc(n2.title)}»</b> · ${smDesc(n2)}`,run(){S.tasks.push(n2);if(U.s==='tk'&&n2.rep==='once')U.td=n2.date;return{msg:(H2?'Привычка добавлена: ':'Задача добавлена: ')+n2.title+(n2.rep==='once'&&n2.date!==base?' ('+whenS(n2)+')':''),undo(){S.tasks=S.tasks.filter(x=>x!==n2)}}}}}
function qaDo(f){const r=f();hap();save();render();const i=gi('qa');if(i)i.focus();if(r)toast(r.msg,()=>{r.undo()})}
act.qago=()=>{const i=gi('qa');if(!i)return;const p=qaPlan(i.value);if(!p){i.focus();return}if(p.pick){QAC=p.pick.map(x=>x[1]);mo(`<b style="font-size:17px">Куда записать?</b>${p.pick.map((x,k)=>`<div class="mi" data-a="qach" data-k="${k}" style="cursor:pointer"><div><b>${esc(x[0])}</b></div><span>›</span></div>`).join('')}<div class="sr" style="justify-content:flex-end;margin-top:10px"><button data-a="cx">Отмена</button></div>`);return}if(!p.run){toast(p.d.replace(/<[^>]+>/g,''));return}i.value='';U.qh=0;qaDo(p.run)};
act.qach=e=>{const f=QAC[+e.dataset.k];D.close();const i=gi('qa');if(i)i.value='';if(f)qaDo(f)};
document.addEventListener('input',e=>{if(e.target.id!=='qa')return;const p=qaPlan(e.target.value),h=gi('qh');U.qh=1;if(h)h.innerHTML=p?'→ '+p.d+(p.draft||p.evd||p.run?' · <a href="#" data-a="qaedit">настроить</a>':''):''});
/* ===== строки задач и целей ===== */
const tgs2=t=>{const g=t.goal&&gm(t.goal);return g?'🎯 '+esc(g.title.length>18?g.title.slice(0,17)+'…':g.title):''};
function trow2(t,dt,ex=''){const dn2=tdn(t,dt),cn=(t.target||1)>1,c=tcnt(t,dt),sk=stk(t),rmc=S.rems.filter(r=>r.tid===t.id&&!r.off).reduce((a,r)=>a+rmTimes(r).length,0),meta=[ex&&ex.m,repS(t),sk>=2?'серия '+sk:'',rmc?'🔔×'+rmc:'',tgs2(t)].filter(Boolean).join(' · ');
const ctl=cn?`<button class="cnt${dn2?' on':''}" data-a="tinc" data-id="${esc(t.id)}" data-d="${dt}" aria-label="Плюс одно выполнение">${c}/${t.target}${dn2?' ✓':''}</button>`:`<button class="cb${dn2?' on':''}" data-a="tcb" data-id="${esc(t.id)}" data-d="${dt}" aria-label="${dn2?'Снять отметку':'Отметить выполненной'}">${dn2?'✓':''}</button>`;
return `<div class="tr${dn2?' dn':''}${t.prio==='h'?' ph':''}">${ctl}<div class="tt" data-a="ted" ${ID(t)}><span>${t.time?`<span class="tm">${tSlots(t).join(' · ')}</span>`:''}${esc(t.title)}</span>${meta?`<small${ex&&ex.od?' class="od"':''}>${meta}</small>`:''}</div>${cn&&c>0&&!dn2?`<button class="x" data-a="tdec" data-id="${esc(t.id)}" data-d="${dt}" aria-label="Минус одно">−</button>`:''}${ex&&ex.btn?ex.btn:''}${t.lim?'':moBtn(t,dt)}</div>`}
act.tcb=e=>{const t=tkm(e.dataset.id),k=e.dataset.d,on=!tdn(t,k);if(on){t.done[k]=1;tAt(t,k)}else delete t.done[k];tgRec(t);hap();save();render();if(on)allDone(k)};
act.tmv=e=>{const t=tkm(e.dataset.id),b4=t.date;t.date=TD();save();render();toast('Перенесено на сегодня',()=>{t.date=b4})};
act.smt=e=>{const g=gm(e.dataset.id);g.cur=1;upd(g)};
act.addp=e=>{const g=gm(e.dataset.id);mo(`<b style="font-size:17px">${esc(g.title)}</b><div class="m">Сейчас: ${esc(val(g))}</div><input id="apv" class="amt" inputmode="decimal" placeholder="Сколько добавить${g.unit?', '+esc(g.unit):''}" data-en="apsv" ${ID(g)} enterkeyhint="done" autocomplete="off"><div class="m" style="margin-top:6px">Можно писать «50к», «1,5 млн». Минус — чтобы уменьшить.</div><div id="aper" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:flex-end;margin-top:10px"><button data-a="cx">Отмена</button><button class="pr" data-a="apsv" ${ID(g)}>Добавить</button></div>`);setTimeout(()=>{const i=gi('apv');if(i)i.focus()},50)};
act.apsv=e=>{const g=gm(e.dataset.id),raw=gi('apv').value.trim(),neg=/^[-−]/.test(raw),v=parseAmt(raw.replace(/^[-−+]\s*/,''));if(!(v>0)){gi('aper').textContent='Введи число, например 50000 или 50к';return}D.close();const b4=g.cur;g.cur=Math.max(0,Math.round((g.cur+(neg?-v:v))*100)/100);if(neg)g.done=false;hap();upd(g);toast((neg?'−':'+')+fm(v,g.unit)+' → '+Math.round(pct(g))+'%',()=>{g.cur=b4;rec(g)})};
/* ===== экран «Сегодня» ===== */
const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const DWN=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
/* ===== экран «Задачи» ===== */
function tk(){const d=U.td,td=TD(),tf=U.tf||'',hasT=x=>!tf||(x.tags||[]).includes(tf),TS=S.tasks.filter(x=>hasT(x)&&!isHab(x)),ts=TS.filter(t=>occ(t,d)).sort(tsort),dc=ts.filter(t=>tdn(t,d)).length,od=d===td?TS.filter(t=>!t.lim&&t.rep==='once'&&t.date<td&&!tdn(t,t.date)):[],
fo=t=>t.rep==='once'&&tdn(t,t.date),aT=TS.filter(t=>!fo(t)).sort((a,b)=>(a.lim?1:0)-(b.lim?1:0)||(a.ord||0)-(b.ord||0)),fT=TS.filter(fo),at=allTags(),w0=mon(d);
const lr=(t,h)=>`<div class="${tcls(t)}" data-dk="${esc(t.id)}">${h?'<span class="dh" data-a="n" aria-label="Перетащить">⠿</span>':''}<div data-a="ted" ${ID(t)} style="flex:1;cursor:pointer"><span>${t.lim?'🚫 ':''}${t.time?`<span class="tm">${t.time}</span>`:''}${esc(t.title)}</span><small>${rd(t)}${t.prio==='h'?' · ‼ важно':''}${tgl(t)}${tags(t)}</small></div>${t.lim?'':moBtn(t,t.rep==='once'?t.date:TD())}</div>`;
return hd('Задачи','<button class="pr" data-a="tnew" aria-label="Новая задача" title="Новая задача">+</button>')+
`<div class="ds"><button data-a="tdw" data-k="-7" aria-label="Предыдущая неделя">‹</button><div class="dsw">${[...Array(7)].map((_,i)=>{const x=addD(w0,i);return `<button data-a="tdg" data-k="${x}" class="${x===d?'on':''}${x===td?' td':''}" aria-label="${fd(x)}">${WD[i]}<b>${+x.slice(8)}</b></button>`}).join('')}</div><button data-a="tdw" data-k="7" aria-label="Следующая неделя">›</button></div>${d!==td?`<div class="sr" style="justify-content:center;margin:-4px 0 8px"><button data-a="tdt" style="font-size:13px;padding:4px 12px">↩ Сегодня</button></div>`:''}
${at.length?`<div class="chipx"><button data-a="tfs" data-k="" class="${tf?'':'on'}">Все</button>${at.map(x=>`<button data-a="tfs" data-k="${esc(x)}" class="${x===tf?'on':''}">#${esc(x)}</button>`).join('')}</div>`:''}
${tvSw()}${d===td?frzCard():''}${U.tv!=='mx'&&od.length?`<div class="cd feed odc">${odBlock(od)}</div>`:''}${U.tv==='mx'?mxView():`<div class="cd"><div class="ch2"><b>${d===td?'План на сегодня':WD[wdOf(d)]+', '+fd(d)}</b><span>${ts.length?dc+' из '+ts.length:''}</span></div>${ts.length?`<div class="bar" style="height:5px;margin:2px 0 6px"><i class="${dc===ts.length?'d':''}" style="width:${dc/ts.length*100}%"></i></div>`:''}${ts.map(t=>trow2(t,d)).join('')}${!ts.length&&!od.length?'<div class="m" style="margin:6px 0 2px">На этот день задач нет.</div>':''}</div>`}
<details class="cd"><summary>Все задачи (${aT.length})</summary>${aT.length?`<div data-dg="tasks" style="margin-top:6px">${aT.map(t=>lr(t,1)).join('')}</div>`:'<div class="m">Активных задач нет.</div>'}${(()=>{const w7=addD(td,-7),R=fT.filter(t=>t.date>=w7),A2=fT.filter(t=>t.date<w7).sort((a,b)=>b.date.localeCompare(a.date));return (R.length?`<details style="margin-top:8px"><summary>Выполненные за неделю (${R.length})</summary>${R.map(t=>lr(t)).join('')}</details>`:'')+(A2.length?`<details style="margin-top:8px"><summary>🗄 Архив (${A2.length})</summary><div class="m" style="margin:4px 0">Выполненные больше недели назад</div>${A2.slice(0,200).map(t=>lr(t)).join('')}</details>`:'')})()}</details>`}
act.tdg=e=>{U.td=e.dataset.k;render()};act.tdw=e=>{U.td=addD(U.td,+e.dataset.k);render()};act.tfs=e=>{U.tf=e.dataset.k;render()};
/* ===== клиенты Tasbaqa: база, оплаты, продажи, KPI ===== */
const CST={trial:['Пробный','p'],act:['Активный','d'],think:['Думает','n'],lapse:['Не продлил','o'],gone:['Ушёл','z']},
CTAR=['Старт','Про','Макс'],CTAG='клиенты',STY={new:'Новый',rn:'Продление'},
KPM=[['dl','Наборы',50],['dz','Дозвоны',25],['ql','Квал-лиды',7]],KPA=[['tr','Новые пробные',3],['py','Оплаты новых',1]];
let CRE='';
function crm(){if(!S)return;S.clients=Array.isArray(S.clients)?S.clients:[];S.sales=Array.isArray(S.sales)?S.sales:[];S.plans=Array.isArray(S.plans)?S.plans:[]}
const cm=id=>S.clients.find(c=>c.id===id),
addM=(s,k)=>{const[y,m,d]=s.split('-').map(Number),x=new Date(y,m-1+k,1),dim=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();return iso(new Date(x.getFullYear(),x.getMonth(),Math.min(d,dim)))},
cLeft=c=>c.end?dn(c.end)-dn(TD()):null,
cOpen=c=>{const ids=c.grp?S.clients.filter(x=>x.grp===c.grp).map(x=>x.id):[c.id];return S.tasks.filter(t=>ids.includes(t.cl)&&t.rep==='once'&&!tdn(t,t.date)).sort((a,b)=>a.date.localeCompare(b.date))},
stT=t=>t.title.replace(/^📞 .*? — /,''),
whenC=d=>{const td=TD();return d===td?'сегодня':d===addD(td,1)?'завтра':d<td?'просрочено с '+sd(d):sd(d)},
phD=p=>{let d=String(p||'').replace(/\D/g,'');if(d.length===11&&d[0]==='8')d='7'+d.slice(1);if(d.length===10)d='7'+d;return d},
grpOf=c=>c.grp?S.clients.filter(x=>x.grp===c.grp):[c],
cSales=c=>S.sales.filter(s=>(s.cl||[]).includes(c.id)).sort((a,b)=>b.d.localeCompare(a.d)),
ncl=c=>{const n={shop:'',nm:'',ph:'',st:'act',tar:'',end:'',grp:'',src:'',note:'',...c};n.id=String(n.id||uid());if(!CST[n.st])n.st='act';if(n.end&&!DRE.test(n.end))n.end='';if(n.trial&&!DRE.test(n.trial))delete n.trial;return n};
/* задачи по клиенту: обычные задачи приложения (видны в «Сегодня» и в Telegram) */
function cTask(c,title,date,auto){const t=nt({title:'📞 '+c.shop+' — '+title,rep:'once',date,tags:[CTAG],ord:Math.max(0,...S.tasks.map(x=>x.ord||0))+1});t.cl=c.id;if(auto)t.ca=auto;S.tasks.push(t);return t}
function cDrop(c,kinds){S.tasks=S.tasks.filter(t=>!(t.cl===c.id&&t.ca&&(!kinds||kinds.includes(t.ca))&&!tdn(t,t.date)))}
function rnStep(c){cDrop(c,['rn']);if(!c.end||(c.st!=='act'&&c.st!=='trial'))return;const g=c.grp?grpOf(c).filter(x=>x.id!==c.id&&x.end===c.end&&(x.st==='act'||x.st==='trial')):[];if(g.length&&S.tasks.some(t=>t.ca==='rn'&&!tdn(t,t.date)&&g.some(x=>x.id===t.cl)))return;const d=addD(c.end,-3);cTask(c,'напомнить о продлении (подписка до '+sd(c.end)+')'+(g.length?', вместе с '+g.map(x=>x.shop).join(', '):''),d<TD()?TD():d,'rn')}
function stSteps(c,prev){const td=TD();
if(c.st==='trial'){cDrop(c,['th','lp','tr']);const s=c.trial||td;[['пробный, день 1: настроить бота вместе',0],['пробный, день 2: прислать результат бота',1],['пробный, день 3: итог и счёт',2]].forEach(([t,k])=>{const d=addD(s,k);if(d>=td)cTask(c,t,d,'tr')})}
else if(c.st==='think'){cDrop(c,['th','tr','lp']);[['касание: новая функция или результат клиента',2],['касание: напомнить о себе',5],['последнее касание, узнать решение',14]].forEach(([t,k])=>cTask(c,t,addD(td,k),'th'))}
else if(c.st==='lapse'){cDrop(c,['rn','tr','th','wk']);cTask(c,'узнать причину, предложить вернуться',addD(td,3),'lp')}
else if(c.st==='gone')cDrop(c);
if(c.st!==prev||c.st==='act')rnStep(c)}
/* KPI дня — хранится в записи дня (синхронизируется как настроение) */
const kpDay=d=>{const x=dayOf(d);return x&&x.kp||{}},
kpAuto=(k,d)=>k==='tr'?S.clients.filter(c=>c.trial===d).length:S.sales.filter(s=>s.d===d&&s.typ==='new').length,
kpV=(k,d)=>k==='tr'||k==='py'?kpAuto(k,d):+kpDay(d)[k]||0,
plOf=ym=>S.plans.find(p=>p.id===ym)||{},
kpT=(k,ym)=>{const all=[...KPM,...KPA],def=all.find(x=>x[0]===k)[2];const ps=[...S.plans].filter(p=>p.id<=ym&&p.k&&p.k[k]!=null).sort((a,b)=>b.id.localeCompare(a.id));return ps.length?+ps[0].k[k]:def};
function kpRows(d,ro){const ym=d.slice(0,7);return [...KPM,...KPA].map(([k,l])=>{const v=kpV(k,d),t=kpT(k,ym),auto=k==='tr'||k==='py';return `<div class="kp"><span>${l}${auto?' <small class="m">авто</small>':''}</span><b class="${v>=t?'kok':''}">${v} / ${t}</b>${auto||ro?'':`<button data-a="kpm" data-k="${k}" data-d="${d}" aria-label="Минус">−</button><button class="pr" data-a="kpp" data-k="${k}" data-d="${d}" aria-label="Плюс">+1</button>`}</div>`}).join('')}
function kpiCard(){crm();const td=TD();if(!S.clients.length&&!Object.keys(kpDay(td)).length)return '';return `<div class="cd"><div class="ch2"><b>Показатели дня</b><button class="lk" data-a="ckp">Неделя →</button></div>${kpRows(td)}</div>`}
act.ckp=()=>{U.s='cl';U.ct='kp';U.g=null;render();scrollTo(0,0)};act.kpp=e=>kpAdd(e.dataset.k,e.dataset.d,1);act.kpm=e=>kpAdd(e.dataset.k,e.dataset.d,-1);
function kpAdd(k,d,n){hap();let x=dayOf(d);if(!x){x={d};S.days.push(x)}x.kp={...(x.kp||{})};x.kp[k]=Math.max(0,(+x.kp[k]||0)+n);if(!x.kp[k])delete x.kp[k];if(!Object.keys(x.kp).length)delete x.kp;save();render()}
/* экран «Клиенты» */
function crmScr0(){crm();const t=U.ct||'cl';return hd('Клиенты',t==='cl'?'<button class="pr" data-a="cnew" title="Новый клиент" aria-label="Новый клиент">+</button>':t==='sl'?'<button data-a="cplan">План</button>':'')+`<div class="sg" style="margin-bottom:12px">${[['cl','База'],['sl','Продажи'],['kp','Показатели']].map(([k,n])=>`<button data-a="ctab" data-k="${k}" class="${t===k?'on':''}">${n}</button>`).join('')}</div>`+(CRE?`<div class="cd" style="border-color:var(--er)"><b>Клиенты пока сохраняются только на этом устройстве</b><div class="m" style="margin-bottom:0">Облако не приняло записи клиентов: ${esc(CRE)}</div></div>`:'')+(t==='sl'?clSales():t==='kp'?clKpi():clList())}
act.ctab=e=>{U.ct=e.dataset.k;render()};
act.cfs=e=>{U.cf=e.dataset.k;render()};
function cRow(c){const l=cLeft(c),nx=cOpen(c)[0],st=CST[c.st];
const nxs=c.st==='gone'?'':nx?`<small class="${nx.date<TD()?'od':''}">→ ${esc(stT(nx))} · ${whenC(nx.date)}</small>`:'<small class="nn">нет следующего шага</small>';
return `<div class="cr" data-a="copen" ${ID(c)}><div class="ci"><b>${esc(c.shop)}</b> <span class="bg ${st[1]}">${st[0]}</span>${c.tar?` <span class="tag">${esc(c.tar)}</span>`:''}<small>${c.nm?esc(c.nm):'имя не указано'}${c.ph?' · '+esc(c.ph):''}</small>${nxs}</div><div class="ce">${c.end?`<b class="${l<0?'o':l<=3?'o':l<=7?'w':''}">${l<0?'истекла':l===0?'сегодня':pl(l)}</b><small>до ${sd(c.end)}</small>`:'<small>нет даты</small>'}</div></div>`}
function clList(){const f=U.cf||'',all=S.clients,cnt=k=>all.filter(c=>c.st===k).length,
a=all.filter(c=>f?c.st===f:c.st!=='gone'),gEnd={};a.forEach(c=>{if(c.grp){const e=c.end||'9999';if(!gEnd[c.grp]||e<gEnd[c.grp])gEnd[c.grp]=e}});
const key=c=>(c.grp?gEnd[c.grp]:c.end||'9999')+'|'+(c.grp||'~')+'|'+(c.end||'9999')+'|'+c.shop.toLowerCase();a.sort((x,y)=>key(x).localeCompare(key(y)));
const soon=all.filter(c=>(c.st==='act'||c.st==='trial')&&c.end&&cLeft(c)<=3).length,noStep=all.filter(c=>c.st!=='gone'&&!cOpen(c).length).length;
let rows='',lg='';for(const c of a){if(c.grp&&c.grp!==lg)rows+=`<div class="cgh">👥 ${esc(c.grp)} — один владелец</div>`;lg=c.grp||'';rows+=cRow(c)}
return `<div class="chipx"><button data-a="cfs" data-k="" class="${f?'':'on'}">Все (${all.filter(c=>c.st!=='gone').length})</button>${Object.entries(CST).filter(([k])=>cnt(k)).map(([k,v])=>`<button data-a="cfs" data-k="${k}" class="${f===k?'on':''}">${v[0]} (${cnt(k)})</button>`).join('')}</div>`+
(all.length?`<div class="cd"><div class="fin3"><div><b>${all.filter(c=>c.st==='act').length}</b><small>активных</small></div><div><b class="${soon?'kw':''}">${soon}</b><small>продление ≤ 3 дн.</small></div><div><b class="${noStep?'kw':''}">${noStep}</b><small>без следующего шага</small></div></div></div>`:'')+
(a.length?`<div class="cd">${rows}</div>`:`<div class="cd m">${all.length?'В этом статусе клиентов нет.':'Клиентов пока нет. Нажми «+», чтобы добавить, или импортируй базу ниже.'}</div>`)+
`<div class="sr" style="justify-content:flex-end;margin-top:4px"><button data-a="cimp">Импорт клиентов</button></div>`}
/* карточка клиента */
function cCard(c){const st=CST[c.st],l=cLeft(c),op=cOpen(c),ss=cSales(c),g=c.grp?grpOf(c).filter(x=>x!==c):[],ph=phD(c.ph);
return `<div class="row"><b style="font-size:17px;flex:1">${esc(c.shop)}</b><button data-a="cx" aria-label="Закрыть">✕</button></div>
<div class="m" style="margin-top:2px"><span class="bg ${st[1]}">${st[0]}</span>${c.tar?` <span class="tag">${esc(c.tar)}</span>`:''} ${c.nm?esc(c.nm):'имя не указано'}${c.ph?' · '+esc(c.ph):''}</div>
${g.length?`<div class="m">👥 ${esc(c.grp)}: вместе с ${g.map(x=>esc(x.shop)).join(', ')}</div>`:''}
<div class="sr" style="flex-wrap:wrap;margin:8px 0">${ph?`<a class="btn" href="tel:+${ph}">📞 Позвонить</a><a class="btn" href="https://wa.me/${ph}" target="_blank" rel="noopener">WhatsApp</a>`:''}<button data-a="ccall" ${ID(c)}>📝 Записать звонок</button><button class="pr" data-a="cpay" ${ID(c)}>₸ Оплатил</button></div>
<div class="cd" style="margin:8px 0">${c.end?`Подписка до <b>${fd(c.end)}</b> · ${l<0?'<span style="color:var(--er)">истекла '+pl(-l)+' назад</span>':(l===0?'заканчивается сегодня':'осталось '+pl(l))}`:'Дата окончания подписки не указана'}${c.trial?`<div class="m" style="margin:4px 0 0">Пробный с ${fd(c.trial)}</div>`:''}</div>
<b>Следующие шаги</b>${op.length?op.map(t=>`<div class="sr" style="justify-content:space-between;border-top:1px solid var(--bd);padding:6px 0"><span style="flex:1"><span class="${t.date<TD()?'od':''}">${whenC(t.date)}</span> — ${esc(stT(t))}</span><button class="cb" data-a="cdone" data-id="${esc(t.id)}" aria-label="Выполнено"></button><button data-a="ctdel" data-id="${esc(t.id)}" aria-label="Удалить шаг">✕</button></div>`).join(''):'<div class="m" style="color:var(--wr)">Нет запланированного шага — добавь ниже.</div>'}${cRecL(c)}
<div class="chips">${['Позвонить','Написать в WhatsApp','Выставить счёт','Показать функцию'].map(x=>`<button data-a="cstx" data-k="${x}">${x}</button>`).join('')}</div>
<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:6px"><input id="csx" placeholder="Что сделать"><input type="date" id="csd" value="${addD(TD(),1)}"></div>
<div class="chips">${[['Сегодня',0],['Завтра',1],['+3 дня',3],['+7 дней',7]].map(([n,k])=>`<button data-a="csdd" data-k="${k}">${n}</button>`).join('')}<button class="pr" data-a="cstep" ${ID(c)} style="margin-left:auto">Добавить шаг</button></div>
<label class="f" for="cnote">Заметки</label><textarea id="cnote" data-ch="cnote" data-id="${esc(c.id)}">${esc(c.note)}</textarea>${cLog(c)}
${ss.length?`<b style="display:block;margin-top:12px">Оплаты</b>${ss.map(s=>`<div class="sl" data-a="sed" ${ID(s)}><div>${fd(s.d)} · ${STY[s.typ]||''}${s.tar?' · '+esc(s.tar):''}${(s.cl||[]).length>1?'<small>за '+(s.cl.length)+' магазина</small>':''}</div><b>${tg2(s.v)}</b></div>`).join('')}`:''}
<div class="sr" style="justify-content:space-between;margin-top:14px"><button class="dg" data-a="cdel" ${ID(c)}>Удалить</button><button data-a="ced" ${ID(c)}>Редактировать</button></div>`}
act.copen=e=>{U.co=e.dataset.id;mo(cCard(cm(e.dataset.id)))};
const cRe=()=>{const c=U.co&&cm(U.co);if(c&&D.open)mo(cCard(c))};
act.cdone=e=>{const t=tkm(e.dataset.id);if(t){t.done[t.date]=1;save();render();toast('Шаг выполнен')}cRe()};
act.ctdel=e=>{S.tasks=S.tasks.filter(t=>t.id!==e.dataset.id);save();render();cRe()};
{const _ted=act.ted;act.ted=e=>{const t=tkm(e.dataset.id),c=t&&t.cl&&/^📞/.test(t.title)&&cm(t.cl);if(c){U.co=c.id;mo(cCard(c))}else _ted(e)}}
act.cstx=e=>{gi('csx').value=e.dataset.k;gi('csx').focus()};
act.csdd=e=>{gi('csd').value=addD(TD(),+e.dataset.k)};
act.cstep=e=>{const c=cm(e.dataset.id),t=gi('csx').value.trim(),d=gi('csd').value;if(!t){toast('Напиши, что сделать');gi('csx').focus();return}if(!DRE.test(d)){toast('Укажи дату');return}cTask(c,t.charAt(0).toLowerCase()+t.slice(1),d);save();render();cRe();toast('Шаг добавлен в задачи на '+whenC(d))};
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.ch==='cnote'){const c=cm(t.dataset.id);if(c){c.note=t.value;save()}}});
act.cdel=e=>{const c=cm(e.dataset.id);ask(`Удалить клиента «${esc(c.shop)}»? Его будущие задачи тоже удалятся, оплаты в продажах останутся.`,()=>{S.clients=S.clients.filter(x=>x!==c);S.tasks=S.tasks.filter(t=>!(t.cl===c.id&&!tdn(t,t.date)));save();render()})};
/* форма клиента */
function cfrm(c){const d=c||{shop:'',nm:'',ph:'',st:'trial',tar:'',end:'',grp:'',src:'',note:'',trial:TD()},gs=[...new Set(S.clients.map(x=>x.grp).filter(Boolean))];
return `<b style="font-size:17px">${c?'Редактирование клиента':'Новый клиент'}</b>
<label class="f" for="cfs">Магазин на Kaspi</label><input id="cfs" value="${esc(d.shop)}" placeholder="Название магазина">
<div class="grid" style="grid-template-columns:1fr 1fr"><div><label class="f" for="cfn">Имя человека</label><input id="cfn" value="${esc(d.nm)}"></div><div><label class="f" for="cfp">Телефон</label><input id="cfp" type="tel" value="${esc(d.ph)}" placeholder="+7 7__ ___ __ __"></div></div>
<div class="f">Статус</div><div class="seg">${Object.entries(CST).map(([k,v])=>`<button data-a="cfst" data-k="${k}" class="${d.st===k?'on':''}">${v[0]}</button>`).join('')}</div><input type="hidden" id="cfst" value="${d.st}">
<div class="f">Тариф</div><div class="seg">${['',...CTAR].map(x=>`<button data-a="cftr" data-k="${x}" class="${(d.tar||'')===x?'on':''}">${x||'—'}</button>`).join('')}</div><input type="hidden" id="cftr" value="${esc(d.tar||'')}">
<div class="grid" style="grid-template-columns:1fr 1fr"><div><label class="f" for="cfe">Подписка до</label><input type="date" id="cfe" value="${esc(d.end)}"></div><div id="cftw" ${d.st==='trial'?'':'hidden'}><label class="f" for="cft">Пробный с</label><input type="date" id="cft" value="${esc(d.trial||TD())}"></div></div>
<details class="adv"${d.grp||d.src?' open':''}><summary>Дополнительно</summary>
<label class="f" for="cfg">Владелец / группа магазинов</label><input id="cfg" list="cgl" value="${esc(d.grp)}" placeholder="Если у владельца несколько магазинов"><datalist id="cgl">${gs.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
<label class="f" for="cfr">Откуда пришёл</label><input id="cfr" value="${esc(d.src)}" placeholder="Холодный, таргет, рекомендация…">
${c?'':`<label class="f" for="cfo">Заметки</label><textarea id="cfo"></textarea>`}</details>
<div class="m" style="margin-top:8px">${c?'':'Задачи по статусу поставятся сами: пробный — 3 касания, «Думает» — 3 касания, активный — напоминание о продлении за 3 дня.'}</div>
<div id="cfer" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:flex-end"><button data-a="cx">Отмена</button><button class="pr" data-a="csv" ${c?ID(c):''}>Сохранить</button></div>`}
act.cnew=()=>{U.co=null;mo(cfrm(null))};act.ced=e=>{U.co=e.dataset.id;mo(cfrm(cm(e.dataset.id)))};
act.cfst=e=>{gi('cfst').value=e.dataset.k;D.querySelectorAll('[data-a=cfst]').forEach(b=>b.classList.toggle('on',b===e));gi('cftw').hidden=e.dataset.k!=='trial'};
act.cftr=e=>{gi('cftr').value=e.dataset.k;D.querySelectorAll('[data-a=cftr]').forEach(b=>b.classList.toggle('on',b===e))};
act.csv=e=>{const v=id=>gi(id).value.trim(),shop=v('cfs'),er=m=>{gi('cfer').textContent=m};if(!shop)return er('Введи название магазина');
const c0=e.dataset.id&&cm(e.dataset.id),st=v('cfst'),end=v('cfe'),f={shop:shop.slice(0,120),nm:v('cfn').slice(0,80),ph:v('cfp').slice(0,40),st,tar:v('cftr'),end:DRE.test(end)?end:'',grp:v('cfg').slice(0,80),src:v('cfr').slice(0,80)};
if(st==='trial'){const t=v('cft');f.trial=DRE.test(t)?t:TD()}
if(c0){const prev=c0.st,pe=c0.end,pt=c0.trial;Object.assign(c0,f);if(st!=='trial'&&pt&&prev==='trial')c0.trial=pt;if(prev!==st||(st==='trial'&&pt!==c0.trial))stSteps(c0,prev);else if(pe!==c0.end)rnStep(c0);D.close();save();render();act.copen({dataset:{id:c0.id}})}
else{if(S.clients.some(x=>x.shop.toLowerCase()===shop.toLowerCase()))return er('Клиент с таким магазином уже есть');const c=ncl({...f,note:v('cfo')});S.clients.push(c);stSteps(c,'');D.close();save();render();toast('Клиент добавлен'+(c.st==='trial'?', 3 касания в задачах':''))}};
/* оплата */
function cpfrm(c){const g=c.grp?grpOf(c):[c],isRn=cSales(c).length>0,base=c.end&&c.end>=TD()?c.end:TD();
return `<b style="font-size:17px">Оплата — ${esc(c.shop)}</b>
<div class="grid" style="grid-template-columns:1.3fr 1fr"><div><label class="f" for="cpa">Сумма, ₸</label><input id="cpa" class="amt" inputmode="decimal" placeholder="0" value=""></div><div><label class="f" for="cpd">Дата оплаты</label><input type="date" id="cpd" value="${TD()}"></div></div>
<div class="f">Тариф</div><div class="seg">${CTAR.map(x=>`<button data-a="cptr" data-k="${x}" class="${c.tar===x?'on':''}">${x}</button>`).join('')}</div><input type="hidden" id="cptr" value="${esc(c.tar||'')}">
<div class="f">Тип</div><div class="seg">${Object.entries(STY).map(([k,n])=>`<button data-a="cpty" data-k="${k}" class="${(isRn?'rn':'new')===k?'on':''}">${n}</button>`).join('')}</div><input type="hidden" id="cpty" value="${isRn?'rn':'new'}">
<label class="f" for="cpe">Подписка до</label><input type="date" id="cpe" value="${addM(base,1)}">
${g.length>1?`<div class="f">Оплата за магазины владельца</div>${g.map(x=>`<label class="sr"><input type="checkbox" class="cpg" value="${esc(x.id)}" checked> ${esc(x.shop)}${x.end?' <span class="m" style="margin:0">(сейчас до '+sd(x.end)+')</span>':''}</label>`).join('')}`:''}
<label class="f" for="cpn">Комментарий</label><input id="cpn" placeholder="Например: скидка, доплата за чат">
<div class="m" style="margin-top:8px">Оплата попадёт в «Продажи», подписка продлится, напоминание о продлении поставится за 3 дня${isRn?'':', звонок через неделю'}.</div>
<div id="cper" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:flex-end"><button data-a="cx">Отмена</button><button class="pr" data-a="cpsv" ${ID(c)}>Записать оплату</button></div>`}
act.cpay=e=>{U.co=e.dataset.id;mo(cpfrm(cm(e.dataset.id)));setTimeout(()=>{const i=gi('cpa');if(i)i.focus()},50)};
act.cptr=e=>{gi('cptr').value=e.dataset.k;D.querySelectorAll('[data-a=cptr]').forEach(b=>b.classList.toggle('on',b===e))};
act.cpty=e=>{gi('cpty').value=e.dataset.k;D.querySelectorAll('[data-a=cpty]').forEach(b=>b.classList.toggle('on',b===e))};
act.cpsv=e=>{const c=cm(e.dataset.id),v=parseAmt(gi('cpa').value),d=gi('cpd').value,end=gi('cpe').value,er=m=>{gi('cper').textContent=m};
if(!(v>0))return er('Введи сумму');if(!DRE.test(d))return er('Укажи дату оплаты');if(!DRE.test(end)||end<=d)return er('Дата окончания подписки должна быть позже даты оплаты');
const ids=D.querySelectorAll('.cpg').length?[...D.querySelectorAll('.cpg:checked')].map(x=>x.value):[c.id];if(!ids.includes(c.id))ids.unshift(c.id);
const typ=gi('cpty').value,tar=gi('cptr').value,s={id:uid(),d,cl:ids,shop:ids.map(i=>cm(i).shop).join(', '),v,typ,tar};const n=gi('cpn').value.trim();if(n)s.note=n.slice(0,200);S.sales.push(s);
ids.forEach(i=>{const x=cm(i);x.end=end;x.st='act';if(i===c.id&&tar)x.tar=tar;cDrop(x,['tr','th','lp','rn','wk'])});ids.forEach(i=>{const x=cm(i);if(i===c.id&&typ==='new'&&addD(d,7)>=TD())cTask(x,'звонок: всё ли работает, спросить рекомендацию',addD(d,7),'wk');rnStep(x)});
D.close();save();render();boom(1);const ym=d.slice(0,7),p=plOf(ym),r=p.rate!=null?+p.rate:5;toast(`Оплата ${tg2(v)} записана · комиссия +${tg2(Math.round(v*r/100))}`)};
/* продажи по месяцам */
const sIn=ym=>S.sales.filter(s=>s.d.startsWith(ym)).sort((a,b)=>b.d.localeCompare(a.d)),sSum=(a,f)=>a.filter(f||(()=>1)).reduce((x,s)=>x+(+s.v||0),0);
function clSales(){const ym=U.ym,a=sIn(ym),p=plOf(ym),r=p.rate!=null?+p.rate:5,fact=sSum(a),nw=sSum(a,s=>s.typ==='new'),rn=sSum(a,s=>s.typ==='rn'),pn=+p.pn||0,pr=+p.pr||0,pt=pn+pr,pc=pt?Math.round(fact/pt*1000)/10:null,
bar=(v,t)=>t?`<div class="bar" style="height:6px;margin-top:4px"><i class="${v>=t?'d':''}" style="width:${cl(v/t*100)}%"></i></div>`:'';
return mn()+`<div class="cd"><div class="fin3"><div><b>${tg2(fact)}</b><small>факт${pt?' из '+tg2(pt):''}</small></div><div><b>${pc==null?'—':nf.format(pc)+'%'}</b><small>выполнение плана</small></div><div><b>${tg2(Math.round(fact*r/100))}</b><small>комиссия ${r}%</small></div></div>${bar(fact,pt)}
${pt?'':'<div class="m" style="margin:8px 0 0">План на месяц не задан — нажми «План» вверху.</div>'}</div>
<div class="grid" style="grid-template-columns:1fr 1fr"><div class="cd" style="margin:0"><b>${tg2(nw)}</b><div class="m" style="margin:2px 0 0">новые${pn?' · план '+tg2(pn):''}</div>${bar(nw,pn)}</div><div class="cd" style="margin:0"><b>${tg2(rn)}</b><div class="m" style="margin:2px 0 0">продления${pr?' · план '+tg2(pr):''}</div>${bar(rn,pr)}</div></div>
<h2>Оплаты (${a.length})</h2>`+(a.length?`<div class="cd">${a.map(s=>`<div class="sl" data-a="sed" ${ID(s)}><div><span>${esc(s.shop)}</span><small>${fd(s.d)} · ${STY[s.typ]||'—'}${s.tar?' · '+esc(s.tar):''}${s.note?' · '+esc(s.note):''}</small></div><b>${tg2(s.v)}</b></div>`).join('')}</div>`:'<div class="cd m">В этом месяце оплат нет. Оплаты добавляются кнопкой «₸ Оплатил» в карточке клиента.</div>')}
act.sed=e=>{const s=S.sales.find(x=>x.id===e.dataset.id);if(!s)return;U.so=s.id;mo(`<b style="font-size:17px">Оплата — ${esc(s.shop)}</b>
<div class="grid" style="grid-template-columns:1.3fr 1fr"><div><label class="f" for="sea">Сумма, ₸</label><input id="sea" class="amt" inputmode="decimal" value="${s.v}"></div><div><label class="f" for="sed">Дата</label><input type="date" id="sed" value="${s.d}"></div></div>
<div class="f">Тип</div><div class="seg">${Object.entries(STY).map(([k,n])=>`<button data-a="cpty" data-k="${k}" class="${s.typ===k?'on':''}">${n}</button>`).join('')}</div><input type="hidden" id="cpty" value="${esc(s.typ||'')}">
<div class="f">Тариф</div><div class="seg">${CTAR.map(x=>`<button data-a="cptr" data-k="${x}" class="${s.tar===x?'on':''}">${x}</button>`).join('')}</div><input type="hidden" id="cptr" value="${esc(s.tar||'')}">
<label class="f" for="sen">Комментарий</label><input id="sen" value="${esc(s.note||'')}">
<div class="m" style="margin-top:8px">Изменение оплаты не меняет дату подписки клиента — её правь в карточке клиента.</div>
<div class="sr" style="justify-content:space-between;margin-top:12px"><button class="dg" data-a="sdl" ${ID(s)}>Удалить</button><span class="sr"><button data-a="cx">Отмена</button><button class="pr" data-a="ssv" ${ID(s)}>Сохранить</button></span></div>`)};
act.ssv=e=>{const s=S.sales.find(x=>x.id===e.dataset.id),v=parseAmt(gi('sea').value),d=gi('sed').value;if(!(v>0)){toast('Введи сумму');return}if(!DRE.test(d)){toast('Укажи дату');return}s.v=v;s.d=d;s.typ=gi('cpty').value||s.typ;s.tar=gi('cptr').value;const n=gi('sen').value.trim();if(n)s.note=n.slice(0,200);else delete s.note;D.close();save();render()};
act.sdl=e=>{const s=S.sales.find(x=>x.id===e.dataset.id);ask(`Удалить оплату ${tg2(s.v)} (${esc(s.shop)})?`,()=>{S.sales=S.sales.filter(x=>x!==s);save();render()})};
act.cplan=()=>{const ym=U.ym,p=plOf(ym),r=p.rate!=null?p.rate:5;mo(`<b style="font-size:17px">План — ${MN[+ym.slice(5)-1].toLowerCase()} ${ym.slice(0,4)}</b>
<div class="grid" style="grid-template-columns:1fr 1fr"><div><label class="f" for="ppn">План по новым, ₸</label><input id="ppn" inputmode="decimal" value="${p.pn||''}"></div><div><label class="f" for="ppr">План по продлениям, ₸</label><input id="ppr" inputmode="decimal" value="${p.pr||''}"></div></div>
<label class="f" for="ppt">Ставка комиссии, %</label><input id="ppt" inputmode="decimal" value="${r}">
<div class="f" style="margin-top:14px">Цели по показателям на день</div><div class="grid" style="grid-template-columns:repeat(3,1fr)">${[...KPM,...KPA].map(([k,l])=>`<div><label class="f" for="pk${k}">${l}</label><input id="pk${k}" inputmode="numeric" value="${kpT(k,ym)}"></div>`).join('')}</div>
<div class="sr" style="justify-content:flex-end;margin-top:12px"><button data-a="cx">Отмена</button><button class="pr" data-a="cplsv">Сохранить</button></div>`)};
act.cplsv=()=>{const ym=U.ym,num=id=>{const v=parseAmt(gi(id).value);return v>0?v:0};let p=S.plans.find(x=>x.id===ym);if(!p){p={id:ym};S.plans.push(p)}p.pn=num('ppn');p.pr=num('ppr');const r=parseFloat(String(gi('ppt').value).replace(',','.'));p.rate=r>=0&&r<=100?r:5;p.k={};[...KPM,...KPA].forEach(([k])=>{const v=parseInt(gi('pk'+k).value);p.k[k]=v>=0?v:0});D.close();save();render();toast('План сохранён')};
/* KPI: неделя и конверсии */
function clKpi(){const td=TD(),w=U.kw||mon(td),days=[...Array(7)].map((_,i)=>addD(w,i)),ks=[...KPM,...KPA],ym=td.slice(0,7),
tot=k=>days.reduce((s,d)=>s+kpV(k,d),0),cv=(a,b)=>{const x=tot(a),y=tot(b);return y?Math.round(x/y*100)+'%':'—'};
return `<div class="cd"><div class="ch2"><b>Сегодня, ${sd(td)}</b></div>${kpRows(td)}</div>
<div class="mn"><button data-a="kwp" aria-label="Предыдущая неделя">←</button><b>Неделя ${sd(w)} — ${sd(addD(w,6))}</b><button data-a="kwn" aria-label="Следующая неделя">→</button></div>
<div class="cd" style="overflow-x:auto"><table class="ktb"><tr><th></th>${days.map(d=>`<th>${WD[wdOf(d)]}</th>`).join('')}<th>Итого</th><th>Цель</th></tr>${ks.map(([k,l])=>`<tr><td>${l}</td>${days.map(d=>`<td>${d>td?'':kpV(k,d)||'·'}</td>`).join('')}<td><b>${tot(k)}</b></td><td>${kpT(k,ym)*5}</td></tr>`).join('')}</table>
<div class="m" style="margin:6px 0 0">Цель на неделю — дневная цель × 5 рабочих дней. Наборы, дозвоны и квал-лиды отмечай «+1»; пробные и оплаты считаются сами из базы клиентов.</div></div>
<div class="cd"><b>Конверсия за неделю</b><div class="fin3" style="margin-top:8px;grid-template-columns:repeat(2,1fr)"><div><b>${cv('dz','dl')}</b><small>дозвон из наборов</small></div><div><b>${cv('ql','dz')}</b><small>квал из дозвонов</small></div><div><b>${cv('tr','ql')}</b><small>пробный из квал</small></div><div><b>${cv('py','tr')}</b><small>оплата из пробных</small></div></div></div>`}
act.kwp=()=>{U.kw=addD(U.kw||mon(TD()),-7);render()};act.kwn=()=>{U.kw=addD(U.kw||mon(TD()),7);render()};
/* импорт базы клиентов (JSON) */
act.cimp=()=>mo(`<b style="font-size:17px">Импорт клиентов</b><div class="m">Выбери файл с клиентами и оплатами. Существующие клиенты (по названию магазина) не дублируются.</div><input type="file" accept=".json,application/json" data-ch="cfile"><textarea id="cij" style="min-height:120px;margin-top:8px" placeholder="…или вставь содержимое файла"></textarea><div id="cie" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:flex-end"><button data-a="cx">Отмена</button><button class="pr" data-a="cimpgo">Импортировать</button></div>`);
document.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.ch==='cfile'&&t.files[0]){const r=new FileReader();r.onload=()=>{gi('cij').value=r.result};r.readAsText(t.files[0])}});
const ECAT={work:['Работа','#8C8A82'],study:['Учёба','#D9863A'],imp:['Важное','#D9604C'],pers:['Личное','#5E9E78'],oth:['Другое','#6F8FC0']},EREP={none:'Не повторять',daily:'Каждый день',weekly:'По дням недели',monthly:'Каждый месяц',yearly:'Каждый год'},TRE=/^\d\d:\d\d$/,PH=36;
function nev(e){e=e&&typeof e==='object'?e:{};const n={id:String(e.id||uid()),title:String(e.title||'').slice(0,120),date:DRE.test(e.date||'')?e.date:TD(),cat:ECAT[e.cat]?e.cat:'oth',rep:EREP[e.rep]?e.rep:'none'};
opt(n,'t1',TRE.test(e.t1||'')?e.t1:'');opt(n,'t2',n.t1&&TRE.test(e.t2||'')&&e.t2>n.t1?e.t2:'');
if(n.rep==='weekly'){const d=(Array.isArray(e.days)?e.days:[]).map(Number).filter(x=>x>=0&&x<7);n.days=[...new Set(d.length?d:[wdOf(n.date)])].sort((a,b)=>a-b)}
opt(n,'until',n.rep!=='none'&&DRE.test(e.until||'')&&e.until>=n.date?e.until:'');opt(n,'skip',n.rep!=='none'&&Array.isArray(e.skip)?[...new Set(e.skip.filter(x=>DRE.test(x)))].sort():[]);opt(n,'note',String(e.note||'').slice(0,1000));return n}
function occE(e,d){if(d<e.date||(e.until&&d>e.until)||(e.skip&&e.skip.includes(d)))return false;if(e.rep==='none')return d===e.date;if(e.rep==='daily')return true;if(e.rep==='weekly')return e.days.includes(wdOf(d));if(e.rep==='monthly')return d.slice(8)===e.date.slice(8);return d.slice(5)===e.date.slice(5)}
const evOn=d=>(S.evs||[]).filter(e=>occE(e,d)).sort((a,b)=>(a.t1||'').localeCompare(b.t1||'')||a.title.localeCompare(b.title)),
hm=t=>{const[h,m]=t.split(':');return +h+(m==='00'?'':':'+m)},tlab=e=>e.t1?hm(e.t1)+(e.t2?'–'+hm(e.t2):''):'весь день',mins=t=>{const[h,m]=t.split(':').map(Number);return h*60+m},
CS=()=>{try{return localStorage.getItem('pgd.cs')!=='0'}catch(e){return true}},
ech=(e,d,big)=>`<button class="ech${e.t1?' tm':''}" data-a="evo" data-id="${esc(e.id)}" data-d="${d}" style="--ec:${ECAT[e.cat][1]}" title="${esc(tlab(e)+' '+e.title)}">${e.t1||big?`<span class="et">${tlab(e)}</span> `:''}<span class="tt">${esc(e.title)}</span></button>`,
dtone=(es,hasW)=>{if(!hasW||!CS())return'';const w=es.some(e=>e.cat==='work');return w?(es.some(e=>e.cat==='study')?'tw':'tg'):'to'};
function calM(){const[y,m]=U.ym.split('-').map(Number),dim=new Date(y,m,0).getDate(),off=(new Date(y,m-1,1).getDay()+6)%7,td=TD(),ds=[...Array(dim)].map((_,i)=>U.ym+'-'+pd(i+1)),EV=ds.map(evOn),hasW=EV.some(a=>a.some(e=>e.cat==='work'));
let c='<i></i>'.repeat(off);ds.forEach((k,i)=>{const es=EV[i],dl=S.goals.some(g=>g.end===k)||S.tasks.some(t=>!t.lim&&t.rep==='once'&&t.date===k);
c+=`<div class="cm ${dtone(es,hasW)}${k===td?' t':''}${k===U.cd?' s':''}" data-a="day" data-d="${k}" role="button" tabindex="0" aria-label="${fd(k)}"><b>${i+1}${dl?'<u></u>':''}</b>${es.slice(0,3).map(e=>ech(e,k)).join('')}${es.length>3?`<small>ещё ${es.length-3}</small>`:''}</div>`});
return `<div class="cmg">${WD.map(x=>`<small>${x}</small>`).join('')}${c}</div>`+(hasW&&CS()?`<div class="clg"><span><i class="tg"></i>смена</span><span><i class="to"></i>выходной</span><span><i class="tw"></i>смена и учёба в один день</span></div>`:'')}
function lay(es){const a=es.map(e=>({e,s:mins(e.t1),f:e.t2?mins(e.t2):mins(e.t1)+60})).sort((x,y)=>x.s-y.s||y.f-x.f),res=[];let cl=[],end=-1;
const fl=()=>{const n=Math.max(...cl.map(x=>x.c))+1;cl.forEach(x=>{x.n=n;res.push(x)});cl=[]};
a.forEach(x=>{if(cl.length&&x.s>=end){fl();end=-1}const u=cl.filter(y=>y.f>x.s).map(y=>y.c);let c=0;while(u.includes(c))c++;x.c=c;cl.push(x);end=Math.max(end,x.f)});if(cl.length)fl();return res}
function agenda(d){const es=evOn(d),sl=S.goals.flatMap(g=>g.steps.filter(x=>x.due===d).map(x=>({g,x}))),l=S.goals.filter(g=>g.end===d),ct=S.tasks.filter(t=>occ(t,d)).sort(tsort);
return `<h2>${WD[wdOf(d)]}, ${fd(d)}</h2>`+(es.length?`<div class="cd">${es.map(e=>`<div class="mi" data-a="evo" data-id="${esc(e.id)}" data-d="${d}"><div><span class="edot" style="--ec:${ECAT[e.cat][1]}"></span>${esc(e.title)}<small>${tlab(e)} · ${ECAT[e.cat][0]}${e.rep!=='none'?' · повтор':''}${e.note?' · '+esc(e.note.slice(0,60)):''}</small></div></div>`).join('')}</div>`:`<div class="cd m">Событий нет. <button data-a="evn" data-d="${d}" style="margin-left:6px">+ Событие</button></div>`)+
(l.length?`<h2>Дедлайны</h2>`+L(l,g=>mi(g,g.cat)):'')+(sl.length?`<h2>Этапы со сроком</h2><div class="cd">${sl.map(({g,x})=>`<div class="mi gsa" data-a="open" ${ID(g)}><button class="cb${x.d?' on':''}" data-a="stpb" ${ID(g)} data-k="${g.steps.indexOf(x)}" aria-label="${x.d?'Снять отметку этапа':'Этап выполнен'}: ${esc(x.t)}">${x.d?'✓':''}</button><div style="flex:1;min-width:0">${esc(x.t)}<small>${esc(g.title)}</small></div></div>`).join('')}</div>`:'')+(ct.length?`<h2>Задачи</h2><div class="cd">${ct.map(t=>trow(t,d,rd(t))).join('')}</div>`:'')}
let EVF={};
function evForm(e,occ){const n=!e;e=e||{title:'',date:occ,cat:'oth',rep:'none'};EVF={id:n?null:e.id,occ};const rec=!n&&e.rep!=='none',dv=rec?occ:e.date,wd=e.days||[wdOf(dv)];
mo(`<b style="font-size:17px">${n?'Новое событие':'Событие'}</b><label class="f" for="evt">Название</label><input id="evt" value="${esc(e.title)}" placeholder="Смена, экзамен, встреча" maxlength="120">
<div class="ecats">${Object.entries(ECAT).map(([k,[t,c]])=>`<label class="ecat" style="--ec:${c}"><input type="radio" name="evc" value="${k}" ${e.cat===k?'checked':''}><span>${t}</span></label>`).join('')}</div>
<label class="f" for="evd">Дата</label><input type="date" id="evd" value="${dv}"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div><label class="f" for="ev1">С</label><input type="time" id="ev1" value="${e.t1||''}"></div><div><label class="f" for="ev2">До</label><input type="time" id="ev2" value="${e.t2||''}"></div></div>
<div class="m" style="margin:4px 0 0">Без времени — событие на весь день.</div>
<label class="f" for="evr">Повтор</label><select id="evr" data-ch="evr">${Object.entries(EREP).map(([k,t])=>`<option value="${k}" ${e.rep===k?'selected':''}>${t}</option>`).join('')}</select>
<div id="evwd" class="evwd" ${e.rep==='weekly'?'':'hidden'}>${WD.map((x,i)=>`<label><input type="checkbox" value="${i}" ${wd.includes(i)?'checked':''}><span>${x}</span></label>`).join('')}</div>
<div id="evuw" ${e.rep==='none'?'hidden':''}><label class="f" for="evu">Повторять до (необязательно)</label><input type="date" id="evu" value="${e.until||''}"></div>
<label class="f" for="evno">Заметка</label><textarea id="evno" style="min-height:54px" placeholder="Аудитория, адрес, что взять">${esc(e.note||'')}</textarea>
<div id="ever" class="m" style="color:var(--er)"></div>
${rec?`<div class="m">Это повторяющееся событие. «Только ${sd(occ)}» — изменить или перенести один день, остальные останутся как были.</div>`:''}
<div class="sr" style="justify-content:flex-end;flex-wrap:wrap">${n?'':rec?`<button class="dg" data-a="evdel" data-m="one">Удалить ${sd(occ)}</button><button class="dg" data-a="evdel" data-m="all">Удалить все</button>`:`<button class="dg" data-a="evdel" data-m="all">Удалить</button>`}<button data-a="cx">Отмена</button>${rec?`<button data-a="evsv" data-m="one">Только ${sd(occ)}</button><button class="pr" data-a="evsv" data-m="all">Все повторы</button>`:`<button class="pr" data-a="evsv" data-m="all">Сохранить</button>`}</div>`);
if(n)setTimeout(()=>{const x=gi('evt');if(x)x.focus()},50)}
function evToday(){const td=TD(),es=S.evs?evOn(td):[];if(!es.length)return'';return `<div class="cd"><div class="row"><b>Сегодня в календаре</b><button data-a="nv" data-s="cal">Открыть</button></div><div class="etl">${es.map(e=>ech(e,td,1)).join('')}</div></div>`}
Object.assign(act,{
cv(e){U.cv=e.dataset.k;render()},
cvp(e){const k=+e.dataset.k,v=U.cv||'m';if(v==='m')shm(k);else{U.cd=addD(U.cd,(v==='w'?7:1)*k);U.ym=U.cd.slice(0,7)}render()},
cvt(){U.cd=TD();U.ym=U.cd.slice(0,7);render()},
cdd(e){U.cd=e.dataset.d;U.ym=U.cd.slice(0,7);U.cv='d';render()},
evcs(e){try{localStorage.setItem('pgd.cs',e.checked?'1':'0')}catch(x){}render()},
evn(e,ev){fsI();const d=e.dataset.d||U.cd;let t1='',t2='';if(e.classList.contains('cgc')&&ev){const r=e.getBoundingClientRect(),h=Math.min(23,Math.floor(+e.dataset.h0+(ev.clientY-r.top)/PH));t1=pd(h)+':00';t2=h<23?pd(h+1)+':00':''}evForm(null,d);if(t1){gi('ev1').value=t1;gi('ev2').value=t2}},
evo(e){fsI();const x=S.evs.find(y=>y.id===e.dataset.id);if(x)evForm(x,e.dataset.d||x.date)},
evsv(e){const m=e.dataset.m,er=x=>{gi('ever').textContent=x},title=gi('evt').value.trim(),d=gi('evd').value,t1=gi('ev1').value,t2=gi('ev2').value,rp=gi('evr').value,days=[...document.querySelectorAll('#evwd input:checked')].map(x=>+x.value),cat=(document.querySelector('input[name=evc]:checked')||{}).value||'oth',until=gi('evu').value,note=gi('evno').value.trim();
if(!title)return er('Введи название');if(!DRE.test(d))return er('Укажи дату');if(t2&&!t1)return er('Укажи время начала');if(t1&&t2&&t2<=t1)return er('Время «до» должно быть позже «с»');if(rp==='weekly'&&!days.length)return er('Выбери дни недели');if(rp!=='none'&&until&&until<d)return er('«Повторять до» раньше даты начала');
const base={title,cat,t1,t2,note},o=EVF.id&&S.evs.find(x=>x.id===EVF.id);
if(o&&m==='one'){o.skip=[...(o.skip||[]),EVF.occ];Object.assign(o,nev(o));S.evs.push(nev({...base,date:d,rep:'none'}))}
else if(o){const st=o.rep==='none'||d!==EVF.occ?d:o.date,n=nev({...o,...base,date:st,rep:rp,days,until});S.evs[S.evs.indexOf(o)]=n}
else S.evs.push(nev({...base,date:d,rep:rp,days,until}));
D.close();U.cd=d;U.ym=d.slice(0,7);save();render();toast(m==='one'?'Изменён только '+sd(EVF.occ):'Сохранено')},
evdel(e){const m=e.dataset.m,o=S.evs.find(x=>x.id===EVF.id);if(!o)return;if(m==='one'){o.skip=[...(o.skip||[]),EVF.occ];Object.assign(o,nev(o));D.close();save();render();toast('Удалено на '+sd(EVF.occ));return}
ask(o.rep==='none'?`Удалить «${esc(o.title)}»?`:`Удалить все повторы «${esc(o.title)}»?`,()=>{S.evs=S.evs.filter(x=>x!==o);save();render();toast('Событие удалено')})}});
function chainHas(g,id){let a=g,i=0;while(a&&i<60){if(a.after===id)return true;a=a.after&&gm(a.after);i++}return false}
function aftOpts(d){const c=S.goals.filter(g=>g.type!=='limit'&&g.id!==d.id&&!(d.id&&chainHas(g,d.id))),sp=x=>(x.parent||'')===(d.parent||'')?0:1;c.sort((a,b)=>sp(a)-sp(b)||a.end.localeCompare(b.end));
return `<option value="">— сразу, без очереди —</option>`+c.map(g=>`<option value="${esc(g.id)}" ${g.id===d.after?'selected':''}>${g.lvl?LV[g.lvl]+': ':''}${esc(g.title.slice(0,60))} · до ${sd(g.end)}</option>`).join('')}
const pDone=p=>p.done||pct(p)>=100;
function seqApply(g){const p=g.after&&gm(g.after);if(p&&!pDone(p)){g.paused=true;g.wt=true}else if(g.wt){delete g.wt;g.paused=false}}
function seqTick(){if(!S||!S.goals)return;const ch=[],td=TD();for(const g of S.goals){if(!g.wt)continue;const p=g.after&&gm(g.after);if(p&&!pDone(p))continue;const dur=Math.max(0,dn(g.end)-dn(g.start));delete g.wt;g.paused=false;if(g.start!==td){g.start=td;g.end=addD(td,dur)}ch.push(g)}
if(ch.length){ch.forEach(g=>rec(g));save();setTimeout(()=>toast('Открыта следующая цель: «'+ch[0].title+'»'),80)}}
function chainOf(g){let a=g;const seen=new Set([g.id]);while(a.after&&gm(a.after)&&!seen.has(a.after)){a=gm(a.after);seen.add(a.id)}const L=[a];let c=a;for(let i=0;i<40;i++){const n=S.goals.find(x=>x.after===c.id&&!L.includes(x));if(!n)break;L.push(n);c=n}return L}
function chainL(g){const L=chainOf(g);if(L.length<2)return'';return `<div class="chn">${L.map(x=>`<span class="${x===g?'on':''}${pDone(x)?' ok':''}" ${x===g?'':`data-a="open" ${ID(x)}`}>${x.wt?'🔒 ':pDone(x)?'✓ ':''}${esc(x.title)}</span>`).join('<i>→</i>')}</div>`}
function tkCard(g){if(g.type==='limit')return'';const ts=S.tasks.filter(t=>t.goal===g.id&&!t.lim);if(!ts.length)return'';const on=tkOn(g),k=tkStat(g);
return `<h2>Задачи цели</h2><div class="cd">${on?`<div class="m" style="margin:0 0 8px">Прогресс цели считается по задачам: выполнено ${nf.format(k.dn)} из ${k.tot} за весь срок.${k.rate!==null?` Сейчас ты выполняешь <b>${k.rate}%</b> задач — ${k.rate>=100?'шкала растёт по графику.':k.rate>=80?'шкала растёт чуть медленнее графика.':'шкала заметно отстаёт от графика.'}`:''}</div>`:''}
${ts.map(t=>{const o=k.per[t.id]||{due:0,dn:0};return `<div class="mi" data-a="ted" data-id="${esc(t.id)}"><div>${esc(t.title)}<small>${RP[t.rep]||''}${o.due?` · выполнено ${nf.format(Math.round(o.dn*10)/10)} из ${o.due} (${Math.round(o.dn/o.due*100)}%)`:' · ещё не начиналась'}</small></div></div>`}).join('')}
<div class="sr" style="margin-top:8px">${on?`<button data-a="tkset" data-k="0" ${ID(g)}>Не считать прогресс по задачам</button>`:`<button data-a="tkset" data-k="1" ${ID(g)}>Считать прогресс цели по этим задачам</button>`}</div></div>`}
/* долги */
function ndb(x){x=x&&typeof x==='object'?x:{};const n={id:String(x.id||uid()),who:String(x.who||'').slice(0,80),dir:x.dir==='in'?'in':'out',amt:Math.max(0,Math.round((+x.amt||0)*100)/100),date:DRE.test(x.date||'')?x.date:TD(),pays:(Array.isArray(x.pays)?x.pays:[]).filter(q=>q&&DRE.test(q.d||'')&&+q.v>0).map(q=>({d:q.d,v:Math.round(+q.v*100)/100}))};
opt(n,'due',DRE.test(x.due||'')?x.due:'');opt(n,'note',String(x.note||'').slice(0,500));const rm=x.rm&&typeof x.rm==='object'?x.rm:{};n.rm={pre:[...new Set((Array.isArray(rm.pre)?rm.pre:[]).map(Number).filter(v=>[0,1,3].includes(v)))].sort((a,b)=>b-a),wk:!!rm.wk,time:/^\d\d:\d\d$/.test(rm.time||'')?rm.time:'10:00'};if(x.closed)n.closed=true;return n}
const dbLeft=d=>Math.max(0,Math.round((d.amt-d.pays.reduce((a,q)=>a+q.v,0))*100)/100),dbOpen=d=>!d.closed&&dbLeft(d)>0,
dbSort=(a,b)=>(a.due||'9999')<(b.due||'9999')?-1:(a.due||'9999')>(b.due||'9999')?1:a.date.localeCompare(b.date);
function dbRems(d){fsI();S.rems=S.rems.filter(r=>!r.id.startsWith('db-'+d.id+'-'));if(!dbOpen(d))return;const td=TD(),l=tg2(dbLeft(d)),tt=d.dir==='out'?`Вернуть долг: ${d.who} — ${l}`:`${d.who} должен вернуть ${l}`,body=`Осталось ${l} из ${tg2(d.amt)}${d.due?' · срок '+sd(d.due):''}`;
if(d.due)for(const k of d.rm.pre){const dt=addD(d.due,-k);if(dt<td)continue;S.rems.push(nrm({id:`db-${d.id}-${k}`,title:k?tt+' · через '+pl(k):tt+' · срок сегодня',time:d.rm.time,rep:'once',date:dt,body}))}
if(d.rm.wk)S.rems.push(nrm({id:`db-${d.id}-w`,title:tt,time:d.rm.time,rep:'weekly',days:[0],date:td,body}))}
function finDebt(){fsI();const L=S.debts,op=L.filter(dbOpen).sort(dbSort),cl3=L.filter(d=>!dbOpen(d)),out=op.filter(d=>d.dir==='out'),inn=op.filter(d=>d.dir==='in'),so=out.reduce((a,d)=>a+dbLeft(d),0),si=inn.reduce((a,d)=>a+dbLeft(d),0),td=TD();
const row=d=>{const l=dbLeft(d),pc=d.amt?Math.round((d.amt-l)/d.amt*100):0,od=d.due&&d.due<td&&l>0,soon=d.due&&!od&&l>0&&dn(d.due)-dn(td)<=3;return `<div class="mi" data-a="dbed" data-id="${esc(d.id)}"><div style="flex:1;min-width:0"><b>${esc(d.who)}</b><small>${l>0?'осталось '+tg2(l)+' из '+tg2(d.amt):'закрыт · '+tg2(d.amt)}${d.due&&l>0?' · '+(od?'<span style="color:var(--er)">просрочен с '+sd(d.due)+'</span>':'до '+sd(d.due)):''}${l>0&&((d.due&&d.rm.pre.length)||d.rm.wk)?' · 🔔':''}</small><div class="bar" style="margin-top:6px"><i class="d" style="width:${pc}%"></i></div></div>${soon?'<span class="bg n">скоро срок</span>':od?'<span class="bg o">просрочен</span>':''}</div>`};
return `<div class="row" style="margin-bottom:10px;align-items:center"><div class="m" style="margin:0">Кто кому должен, сроки и напоминания</div><button class="pr" data-a="dbnew">+ Долг</button></div>
<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px"><div class="cd" style="margin:0"><div class="m" style="margin:0">Я должен</div><b style="font-size:22px;color:var(--er)">${tg2(so)}</b></div><div class="cd" style="margin:0"><div class="m" style="margin:0">Мне должны</div><b style="font-size:22px;color:var(--ok)">${tg2(si)}</b></div></div>`+
(out.length?`<h2>Я должен</h2><div class="cd">${out.map(row).join('')}</div>`:'')+(inn.length?`<h2>Мне должны</h2><div class="cd">${inn.map(row).join('')}</div>`:'')+
(op.length?'':`<div class="cd m">Открытых долгов нет. Нажми «+ Долг», чтобы записать, кому ты должен или кто должен тебе — с суммой, сроком и напоминаниями.</div>`)+
(cl3.length?`<details class="adv"><summary>Закрытые (${cl3.length})</summary><div class="cd">${cl3.map(row).join('')}</div></details>`:'')}
function dbCap(){fsI();const op=S.debts.filter(dbOpen);if(!op.length)return'';const so=op.filter(d=>d.dir==='out').reduce((a,d)=>a+dbLeft(d),0),si=op.filter(d=>d.dir==='in').reduce((a,d)=>a+dbLeft(d),0),c=cap(U.ym,false);
return `<div class="cd"><b>Долги</b><div class="row" style="margin-top:6px"><span>Мне должны</span><b style="color:var(--ok)">+${tg2(si)}</b></div><div class="row"><span>Я должен</span><b style="color:var(--er)">−${tg2(so)}</b></div>${c.any?`<div class="row"><span>Капитал с учётом долгов</span><b>${tg2(c.v+si-so)}</b></div>`:''}<div class="m" style="margin:6px 0 0">Считается из раздела «Долги». Если те же долги заведены здесь счетами «Мне должны» или «Кредит», они посчитаются дважды.</div></div>`}
function dbToday(){if(!S.debts)return'';const td=TD(),L=S.debts.filter(d=>dbOpen(d)&&d.due&&dn(d.due)-dn(td)<=3).sort(dbSort);if(!L.length)return'';
return `<div class="cd" style="border-color:var(--wr)"><div class="row" style="align-items:center"><b>Долги: подходит срок</b><button data-a="dbgo">Открыть</button></div>${L.map(d=>`<div class="m" style="margin:4px 0 0">${d.dir==='out'?'Вернуть '+esc(d.who):esc(d.who)+' должен вернуть'} ${tg2(dbLeft(d))} · ${d.due<td?'<span style="color:var(--er)">просрочено</span>':d.due===td?'сегодня':'до '+sd(d.due)}</div>`).join('')}</div>`}
let DBF=null;
function dbForm(d){const n=!d;d=d||ndb({dir:'out',rm:{pre:[1,0],time:'10:00'}});DBF=n?null:d.id;const l=dbLeft(d);
mo(`<b style="font-size:17px">${n?'Новый долг':'Долг'}</b>
<div class="seg" style="margin-top:10px"><button data-a="dbdir" data-k="out" class="${d.dir==='out'?'on':''}">Я должен</button><button data-a="dbdir" data-k="in" class="${d.dir==='in'?'on':''}">Мне должны</button></div><input type="hidden" id="dbd" value="${d.dir}">
<label class="f" for="dbw" id="dbwl">${d.dir==='out'?'Кому должен':'Кто должен'}</label><input id="dbw" value="${esc(d.who)}" placeholder="Имя">
<div class="grid" style="grid-template-columns:1fr 1fr;gap:8px"><div><label class="f" for="dba">Сумма, ₸</label><input id="dba" inputmode="decimal" value="${d.amt||''}" placeholder="20000 или 20к"></div><div><label class="f" for="dbt">Дата</label><input type="date" id="dbt" value="${d.date}"></div></div>
<label class="f" for="dbu">Вернуть до (необязательно)</label><input type="date" id="dbu" value="${d.due||''}">
<div class="f">Напоминания на телефон</div><div style="display:flex;flex-wrap:wrap;gap:4px 14px">${[[3,'За 3 дня'],[1,'За день'],[0,'В день срока']].map(([k,t])=>`<label class="sr" style="margin:2px 0"><input type="checkbox" class="dbp" value="${k}" ${d.rm.pre.includes(k)?'checked':''}> <span>${t}</span></label>`).join('')}<label class="sr" style="margin:2px 0"><input type="checkbox" id="dbwk" ${d.rm.wk?'checked':''}> <span>Каждый понедельник, пока не закрыт</span></label></div>
<div class="grid" style="grid-template-columns:140px 1fr;gap:8px;align-items:end"><div><label class="f" for="dbtm">Во сколько</label><input type="time" id="dbtm" value="${d.rm.time}"></div><div class="m" style="margin:0 0 8px">Напоминания по сроку работают, когда указана дата «Вернуть до».</div></div>
<label class="f" for="dbn">Заметка</label><input id="dbn" value="${esc(d.note||'')}" placeholder="За что, как договорились">
${n?'':`<div class="f">Платежи · осталось ${tg2(l)} из ${tg2(d.amt)}</div><div class="cd" style="margin:4px 0">${d.pays.length?d.pays.map((q,k)=>`<div class="row" style="align-items:center"><span>${sd(q.d)}</span><b>${tg2(q.v)}</b><button class="dg" data-a="dbpd" data-k="${k}" aria-label="Удалить платёж">✕</button></div>`).join(''):'<div class="m" style="margin:0">Платежей пока нет</div>'}${l>0?`<div class="grid" style="grid-template-columns:1.2fr 1.2fr auto;gap:6px;margin-top:8px"><input id="dbpv" inputmode="decimal" placeholder="Сумма"><input type="date" id="dbpt" value="${TD()}"><button data-a="dbpay">+ Платёж</button></div><button data-a="dbfull" style="margin-top:6px">Вернули полностью</button>`:''}</div>`}
<div id="dber" class="m" style="color:var(--er)"></div>
<div class="sr" style="justify-content:flex-end;flex-wrap:wrap">${n?'':'<button class="dg" data-a="dbdel">Удалить</button>'}<button data-a="cx">Отмена</button><button class="pr" data-a="dbsv">Сохранить</button></div>`)}
function dbCollect(){const er=x=>{gi('dber').textContent=x;return null},who=gi('dbw').value.trim(),amt=parseAmt(gi('dba').value),date=gi('dbt').value,due=gi('dbu').value;
if(!who)return er('Укажи, кто');if(!(amt>0))return er('Укажи сумму больше нуля');if(!DRE.test(date))return er('Укажи дату');if(due&&due<date)return er('«Вернуть до» раньше даты долга');
return{who,amt,date,due,dir:gi('dbd').value,note:gi('dbn').value.trim(),rm:{pre:[...document.querySelectorAll('.dbp:checked')].map(x=>+x.value),wk:gi('dbwk').checked,time:gi('dbtm').value||'10:00'}}}
function dbStore(f){fsI();let d=DBF&&S.debts.find(x=>x.id===DBF);if(d){const n=ndb({...d,...f});Object.keys(d).forEach(k=>delete d[k]);Object.assign(d,n)}else{d=ndb(f);S.debts.push(d);DBF=d.id}if(dbLeft(d)>0)delete d.closed;else if(d.pays.length)d.closed=true;dbRems(d);return d}
Object.assign(act,{
tkset(e){const g=gm(e.dataset.id);g.tk=e.dataset.k==='1';TKC={};rec(g);save();render()},
gnext(e){const g=gm(e.dataset.id),dur=Math.max(0,dn(g.end)-dn(g.start)),s0=addD(g.end,1);FO=null;mo(frm({title:'',cat:g.cat,prio:g.prio,start:s0,end:addD(s0,dur),desired:'',desc:'',type:g.type==='limit'?'simple':g.type,unit:g.unit||'',cur:0,target:'',lvl:g.lvl||'',parent:g.parent||'',after:g.id,steps:[]}));tg();const a=D.querySelector('details.adv');if(a)a.open=true},
dbnew(){dbForm(null)},dbed(e){fsI();const d=S.debts.find(x=>x.id===e.dataset.id);if(d)dbForm(d)},
dbgo(){U.s='fin';U.ft='db';render()},
dbdir(e){const k=e.dataset.k;gi('dbd').value=k;D.querySelectorAll('[data-a="dbdir"]').forEach(b=>b.classList.toggle('on',b.dataset.k===k));gi('dbwl').textContent=k==='out'?'Кому должен':'Кто должен'},
dbsv(){const f=dbCollect();if(!f)return;const n=!DBF;dbStore(f);D.close();save();render();toast(n?'Долг записан':'Сохранено')},
dbpay(){const f=dbCollect();if(!f)return;const v=parseAmt(gi('dbpv').value),dt=gi('dbpt').value;if(!(v>0)){gi('dber').textContent='Введи сумму платежа';return}if(!DRE.test(dt)){gi('dber').textContent='Укажи дату платежа';return}
const d=dbStore(f),l=dbLeft(d);d.pays.push({d:dt,v:Math.min(v,l)});Object.assign(d,ndb(d));if(dbLeft(d)<=0)d.closed=true;dbRems(d);save();render();if(d.closed){D.close();toast('Долг закрыт 🎉')}else dbForm(d)},
dbfull(){const f=dbCollect();if(!f)return;const d=dbStore(f),l=dbLeft(d);if(l>0)d.pays.push({d:TD(),v:l});d.closed=true;dbRems(d);D.close();save();render();toast('Долг закрыт 🎉')},
dbpd(e){const d=S.debts.find(x=>x.id===DBF);if(!d)return;d.pays.splice(+e.dataset.k,1);if(dbLeft(d)>0)delete d.closed;dbRems(d);save();render();dbForm(d)},
dbdel(){const d=S.debts.find(x=>x.id===DBF);if(!d)return;ask(`Удалить долг «${esc(d.who)}» и его напоминания?`,()=>{S.debts=S.debts.filter(x=>x!==d);S.rems=S.rems.filter(r=>!r.id.startsWith('db-'+d.id+'-'));save();render();toast('Долг удалён')})}});
const PALS={blue:['Синий + янтарь',['#0E1A33','#2D5BA6','#A9C7FF','#FFB547']],green:['Изумруд + коралл',['#0A231C','#1F7A5C','#94E6C6','#FF7A59']],violet:['Фиолет + жёлтый',['#171030','#6A4BB8','#CDBBFF','#FFD23F']],cherry:['Вишня + бирюза',['#230C14','#A23B58','#F7B0C4','#4FD1C5']],classic:['Классика (прежний вид)',['#191917','#232320','#8CC2A3','#ECEAE3']]};
function palPick(){const cur=upf().pal||'blue';return Object.entries(PALS).map(([k,[t,c]])=>`<button class="pal${cur===k?' on':''}" data-a="palset" data-k="${k}"><i>${c.map(x=>`<span style="background:${x}"></span>`).join('')}</i><span>${t}</span></button>`).join('')+(S.theme==='light'?'<div class="m">Палитры работают в тёмной теме.</div>':'')}
const kzt=v=>{v=Math.round(v||0);const a=Math.abs(v);return a>=1e6?(Math.round(v/1e5)/10+'').replace('.',',')+' млн ₸':nf.format(v)+' ₸'};
const pln=(n,a,b,c)=>{const m=Math.abs(n)%100,k=m%10;return n+' '+(m>10&&m<20?c:k===1?a:k>=2&&k<=4?b:c)};
const DM={
tasks:{t:'Задачи сегодня',i:'tk',go:()=>{U.s='tk'},v:()=>{const td=TD(),ts=S.tasks.filter(t=>occ(t,td)),d=ts.filter(t=>tdn(t,td)).length;return[d+'/'+ts.length,!ts.length?'на сегодня нет':d===ts.length?'всё сделано':'осталось '+(ts.length-d)]}},
goals:{t:'Цели месяца',i:'gl',go:()=>{U.s='gl'},v:()=>{const ym=TD().slice(0,7),gs=S.goals.filter(g=>g.type!=='limit'&&!g.paused&&!g.lvl&&inM(g,ym));return[(gs.length?Math.round(gs.reduce((a,g)=>a+pct(g),0)/gs.length):0)+'%',gs.length?gs.filter(g=>pct(g)>=100).length+' из '+gs.length+' готово':'целей нет']}},
cal:{t:'Расписание',i:'cal',go:()=>{U.s='cal';U.cv='d';U.cd=TD();U.ym=TD().slice(0,7)},v:()=>{const td=TD(),es=evOn(td),n=new Date(),nm=pd(n.getHours())+':'+pd(n.getMinutes()),x=es.find(e=>e.t1&&(e.t2||e.t1)>=nm)||es.find(e=>!e.t1);return x?[x.t1?tlab(x):'весь день',x.title]:['—',es.length?'на сегодня всё':'свободный день']}},
debt:{t:'Я должен',i:'fin',go:()=>{U.s='fin';U.ft='db'},v:()=>{const o=(S.debts||[]).filter(d=>dbOpen(d)&&d.dir==='out');return[kzt(o.reduce((a,d)=>a+dbLeft(d),0)),o.length?pln(o.length,'долг','долга','долгов'):'долгов нет']}},
owed:{t:'Мне должны',i:'fin',go:()=>{U.s='fin';U.ft='db'},v:()=>{const o=(S.debts||[]).filter(d=>dbOpen(d)&&d.dir==='in');return[kzt(o.reduce((a,d)=>a+dbLeft(d),0)),o.length?pln(o.length,'человек','человека','человек'):'никто']}},
spend:{t:'Траты сегодня',i:'fin',go:()=>{U.s='fin';U.ft='ex'},v:()=>{const L=S.money.filter(x=>x.d===TD()&&!x.inc);return[kzt(sumv(L)),L.length?pln(L.length,'покупка','покупки','покупок'):'ничего не потрачено']}},
spendm:{t:'Траты за месяц',i:'fin',go:()=>{U.s='fin';U.ft='ex'},v:()=>{const ym=TD().slice(0,7),L=S.money.filter(x=>x.d.startsWith(ym)&&!x.inc),inc=sumv(S.money.filter(x=>x.d.startsWith(ym)&&x.inc));return[kzt(sumv(L)),inc?'доход '+kzt(inc):'с начала месяца']}},
cap:{t:'Капитал',i:'fin',go:()=>{U.s='fin';U.ft='cp'},v:()=>{fsI();const c=cap(TD().slice(0,7),false);return c.any?[kzt(c.v),'на этот месяц']:['—','добавь счета']}},
focus:{t:'Фокус сегодня',i:'focus',go:()=>{act.focus()},v:()=>{const m=(S.focus||[]).filter(f=>f.d===TD()).reduce((a,f)=>a+(+f.min||0),0);return[m>=60?Math.floor(m/60)+' ч '+(m%60)+' м':m+' мин','нажми, чтобы начать']}},
streak:{t:'Лучшая серия',i:'tk',go:()=>{U.s='tk'},v:()=>{const L=S.tasks.filter(t=>t.rep!=='once'&&!t.lim),b=L.reduce((a,t)=>{const n=stk(t);return n>a.n?{n,t}:a},{n:0,t:null});return[pln(b.n,'день','дня','дней'),b.t?b.t.title:'нет повторяющихся задач']}},
lim:{t:'Лимиты',i:'tk',go:()=>{U.s='tk'},v:()=>{const L=S.tasks.filter(t=>t.lim),ok=L.filter(t=>lmOk(t,TD())).length;return[L.length?ok+'/'+L.length:'—',L.length?'в рамках сегодня':'лимитов нет']}},
sales:{t:'Продажи за месяц',i:'cl',go:()=>{U.s='cl'},v:()=>{crm();const ym=TD().slice(0,7),L=S.sales.filter(x=>x.d&&x.d.startsWith(ym));return[String(L.filter(x=>x.typ!=='rn').length),'новых · '+kzt(sumv(L))]}},
dl:{t:'Ближайший дедлайн',i:'gl',go:()=>{U.s='gl'},v:()=>{const td=TD(),g=S.goals.filter(g=>g.type!=='limit'&&!g.paused&&g.end>=td&&pct(g)<100).sort((a,b)=>a.end.localeCompare(b.end))[0];if(!g)return['—','дедлайнов нет'];const n=dn(g.end)-dn(td);return[n===0?'сегодня':n===1?'завтра':'через '+n+' дн.',g.title]}}};
const DD=[{k:'tasks',c:1},{k:'goals',c:2},{k:'cal',c:3},{k:'debt',c:4},{k:'spend',c:4},{k:'focus',c:1}];
const dashL=()=>{const p=upf();return(p.dash||DD).filter(x=>DM[x.k]&&(x.k!=='lvl'||xpOn()))};
const dsSave=L=>{pfSet('dash',L.map(x=>({k:x.k,c:x.c})));render();dsForm()};
Object.assign(act,{
dgo(e){const m=DM[e.dataset.k];if(!m)return;U.g=null;m.go();render();scrollTo(0,0)},
dset(){dsForm()},
dsmv(e){const L=dashL(),i=+e.dataset.k,j=i+ +e.dataset.d;if(j<0||j>=L.length)return;[L[i],L[j]]=[L[j],L[i]];dsSave(L)},
dscol(e){const L=dashL();L[+e.dataset.k].c=+e.dataset.c;dsSave(L)},
dsrm(e){const L=dashL();L.splice(+e.dataset.k,1);dsSave(L)},
dsadd(e){const L=dashL();if(L.length>=9)return;L.push({k:e.dataset.k,c:[1,2,3,4][L.length%4]});dsSave(L)},
dsoff(e){pfSet('dashOff',e.checked?true:null);render();dsForm()},
dsreset(){pfSet('dash',null);pfSet('dashOff',null);render();dsForm()},
palset(e){pfSet('pal',e.dataset.k==='blue'?null:e.dataset.k);render()},
h1ok(){try{localStorage.setItem('pgd.h1','1')}catch(x){}render()}});
