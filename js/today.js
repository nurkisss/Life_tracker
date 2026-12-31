/* Экран «Сегодня»: три главных дела, расписание, привычки. Остальное — в разделах и в «Ещё». */

/* кнопка-отметка: круг, счётчик «2/6» или круги по числу приёмов за день */
function tdMark(t,d,i){const id=`data-id="${esc(t.id)}" data-d="${d}"`,q=esc(t.title),n=tSlots(t).length;
if(i!=null&&n>1){const o=slotDone(t,d,i);return `<button class="cb${o?' on':''}" data-a="tslot" ${id} data-i="${i}" aria-label="${o?'Снять отметку':'Отметить'}: ${q}, ${tSlots(t)[i]}">${o?'✓':''}</button>`}
if(n>1&&n<=3)return tSlots(t).map((x,j)=>tdMark(t,d,j)).join('');
const dn=tdn(t,d);
if((t.target||1)>1||n>1){const c=tcnt(t,d),m=Math.max(t.target||1,n);return dn?`<button class="cb on" data-a="tdec" ${id} aria-label="Выполнено, убрать одно: ${q}">✓</button>`:`<button class="cnt" data-a="tinc" ${id} aria-label="Плюс одно: ${q}, сейчас ${c} из ${m}">${c}/${m}</button>`}
return `<button class="cb${dn?' on':''}" data-a="tcb" ${id} aria-label="${dn?'Снять отметку':'Отметить'}: ${q}">${dn?'✓':''}</button>`}

/* одна строка: время, название, отметка. Нажатие на название открывает меню дела */
function tdLine(o){return `<div class="ln${o.done?' dn':''}${o.now?' nw':''}${o.past?' ps':''}">${o.time!=null?`<span class="lnt">${o.time}</span>`:''}<button class="lnb" ${o.open}><span>${esc(o.title)}</span>${o.meta?`<small>${o.meta}</small>`:''}</button><span class="lnm">${o.mark||''}</span></div>`}
const tdOpen=(t,d,i)=>`data-a="tmo" ${ID(t)} data-d="${d}"${i!=null?` data-i="${i}"`:''}`;

/* 1. три главных дела */
function tdTop(){const td=TD(),L=((dayOf(td)||{}).top||[]).map(tkm).filter(Boolean),n=L.filter(t=>tdn(t,td)).length;
const h=`<div class="ch2"><b>Три главных дела</b>${L.length?`<button class="lk" data-a="top3">Изменить</button>`:''}</div>`;
if(!L.length)return `<section class="cd tdc">${h}<p class="m">Что сегодня важнее всего? Выбери до трёх дел.</p><button class="pr wide" data-a="top3">Выбрать дела</button></section>`;
return `<section class="cd tdc tdtop">${h}${L.map(t=>tdLine({title:t.title,meta:t.time?tSlots(t).join(', '):'',open:tdOpen(t,td),mark:tdMark(t,td),done:tdn(t,td)})).join('')}${n===L.length?'<p class="tdok">Главное на сегодня сделано</p>':''}</section>`}

/* 2. расписание: события и дела; привычки живут в своём блоке */
function tdPlan(){const tm=U.fd==='t',td=TD(),d=tm?addD(td,1):td,nm=nowM(),{R,F}=feedRows(d),keep=r=>!r.t||!isHab(r.t),A=R.filter(keep),B=F.filter(keep),top=tm?[]:(dayOf(td)||{}).top||[];
const line=r=>{if(r.ev)return tdLine({time:r.tm?r.tm+(r.ev.t2?`<small>${r.ev.t2}</small>`:''):null,title:r.ev.title,meta:r.tm?(!tm&&r.a<=nm&&nm<r.b?'сейчас':''):'весь день',open:`data-a="evo" data-id="${esc(r.ev.id)}" data-d="${d}"`,now:!tm&&r.tm&&r.a<=nm&&nm<r.b,past:!tm&&r.tm&&r.b<=nm});
const dn=!tm&&fOk(r,d),late=!tm&&r.tm&&r.b<=nm&&!dn;return tdLine({time:r.tm||null,title:r.t.title,meta:late?'<span class="fms">не отмечено</span>':'',open:tm?`data-a="ted" ${ID(r.t)}`:tdOpen(r.t,d,r.n>1?r.i:null),mark:tm?'':tdMark(r.t,d,r.n>1?r.i:null),done:dn})};
/* прошедшие события и сделанные дела сворачиваем, неотмеченные оставляем на виду */
const old=tm?[]:A.filter(r=>r.b<=nm&&(r.ev||fOk(r,d))),cur=A.filter(r=>!old.includes(r)),free=B.filter(r=>!r.t||!top.includes(r.t.id)),od=tm?0:odL().length;
let h=`<section class="cd tdc"><div class="ch2"><b>Расписание</b><div class="fsw"><button data-a="fday" data-k="" class="${tm?'':'on'}" aria-pressed="${!tm}">Сегодня</button><button data-a="fday" data-k="t" class="${tm?'on':''}" aria-pressed="${tm}">Завтра</button></div></div>`;
if(od)h+=`<button class="tdod" data-a="go" data-k="tk"><span>Просрочено: ${od}</span><span>Разобрать ›</span></button>`;
if(old.length)h+=`<details class="tdold" data-dk="tdold"><summary>Прошло: ${old.length}</summary>${old.map(line).join('')}</details>`;
h+=cur.map(line).join('');
if(free.length)h+=`${cur.length?'<div class="tdsub">Без времени</div>':''}${free.map(r=>line(r)).join('')}`;
if(!A.length&&!free.length)h+=`<p class="m">${tm?'На завтра ничего не запланировано.':B.length?'Других дел на сегодня нет.':'Дел на сегодня нет. Добавь строкой выше.'}</p>`;
return h+`</section>`}

/* 3. привычки */
function tdHab(){const td=TD(),H=S.tasks.filter(t=>isHab(t)&&!t.lim&&occ(t,td)).sort(tsort),n=H.filter(t=>tdn(t,td)).length;
const h=`<section class="cd tdc"><div class="ch2"><b>Привычки</b>${H.length?`<span class="tdn">${n} из ${H.length}</span>`:''}</div>`;
if(!H.length)return h+`<p class="m">Пока ни одной. Начни с одной простой.</p><button class="wide" data-a="hnew">Добавить привычку</button></section>`;
return h+`<div class="bar"><i class="${n===H.length?'d':''}" style="width:${n/H.length*100}%"></i></div>${H.map(t=>{const k=stk(t);return tdLine({title:t.title,meta:[tSlots(t).join(', '),k>=2?'серия '+pln(k,'день','дня','дней'):''].filter(Boolean).join(' · '),open:tdOpen(t,td),mark:tdMark(t,td),done:tdn(t,td)})}).join('')}</section>`}

function ov(){blTick();const now=new Date();
if(!OVV){OVV=1;const n=+(upf().qhn||0);if(n<3)setTimeout(()=>pfSet('qhn',n+1),0)}
return hd('Сегодня')+`<div class="sub">${DWN[now.getDay()]}, ${now.getDate()} ${MG[now.getMonth()]}</div><div id="sybn">${syHtml()}</div><div id="nfbn">${nfHtml()}</div><div id="dgbn">${dgHtml()}</div>${qaBox()}<div class="tdg">${tdTop()}${tdPlan()}${tdHab()}</div>${upf().full?`<div class="tdfull">${ovRest()}</div>`:''}`}

/* выбор трёх главных дел */
let T3=[];
function top3Draw(msg){const td=TD(),L=S.tasks.filter(t=>!t.lim&&!isHab(t)&&(occ(t,td)||T3.includes(t.id))).sort(tsort);
mo(`<b class="dlgh" tabindex="-1" autofocus>Три главных дела</b><p class="m">Если сделаешь только их, день уже удался.</p><div class="t3l">${L.map(t=>`<label class="t3"><input type="checkbox" class="t3c" value="${esc(t.id)}" ${T3.includes(t.id)?'checked':''}><span>${esc(t.title)}${t.time?`<small>${t.time}</small>`:''}</span></label>`).join('')||'<p class="m">Дел на сегодня пока нет. Впиши первое.</p>'}</div>
<div class="q"><input id="t3n" placeholder="Новое дело на сегодня" maxlength="200" autocomplete="off" enterkeyhint="done" data-en="t3add" aria-label="Новое дело на сегодня"><button data-a="t3add">Добавить</button></div><div id="t3e" class="m" role="alert" style="color:var(--er)">${msg||''}</div>
<div class="sr dlgb"><button data-a="cx">Отмена</button><button class="pr" data-a="t3sv">Сохранить</button></div>`)}
const t3Read=()=>{T3=[...D.querySelectorAll('.t3c:checked')].map(x=>x.value)};
act.top3=()=>{T3=((dayOf(TD())||{}).top||[]).filter(id=>tkm(id));top3Draw()};
act.t3add=()=>{const v=gi('t3n').value.trim();t3Read();if(!v){gi('t3e').textContent='Напиши дело';gi('t3n').focus();return}
const t=nt({title:v,rep:'once',date:TD(),ord:Math.max(0,...S.tasks.map(x=>x.ord||0))+1});S.tasks.push(t);save();const full=T3.length>=3;if(!full)T3.push(t.id);top3Draw(full?'Дело добавлено, но три уже выбраны. Сними одно, если это важнее.':'')};
act.t3sv=()=>{t3Read();if(T3.length>3){gi('t3e').textContent='Выбрано '+T3.length+'. Оставь не больше трёх.';return}
const x=dget(TD());if(T3.length)x.top=[...T3];else delete x.top;save();D.close();render()};
