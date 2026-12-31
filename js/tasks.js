/* ===== p26: задачи, привычки, формы ===== */
var WDs=['пн','вт','ср','чт','пт','сб','вс'],MGs=['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','нояб','дек'];
function dDM(d){if(!DRE.test(d||''))return'';const[y,m,dd]=d.split('-').map(Number);return dd+' '+MGs[m-1]+(String(y)===TD().slice(0,4)?'':' '+y)}
function dShort(d){return DRE.test(d||'')?WDs[wdOf(d)]+', '+dDM(d):''}
/* 59. привычка на несколько времён: t.sm[дата] — битовая маска отмеченных разов (бит i — i-й по порядку времени), done[дата] — их число */
function bc(m){let c=0;while(m){c+=m&1;m>>>=1}return c}
function smOfN(t,d,n){const full=(1<<n)-1,c=Math.max(0,Math.min(n,+((t.done||{})[d])||0)),v=t.sm&&t.sm[d];let m=Number.isInteger(v)?v&full:null;if(m==null)return(1<<c)-1;
let k=bc(m);for(let i=0;k<c&&i<n;i++)if(!(m>>i&1)){m|=1<<i;k++}for(let i=n-1;k>c&&i>=0;i--)if(m>>i&1){m&=~(1<<i);k--}return m}
function smOf(t,d){return smOfN(t,d,tSlots(t).length)}
function smSet(t,d,m){const c=bc(m);if(!t.sm||typeof t.sm!=='object')t.sm={};if(c){t.done[d]=c;t.sm[d]=m}else{delete t.done[d];delete t.sm[d]}if(!Object.keys(t.sm).length)delete t.sm}
function slotDone2(t,d,i){return tSlots(t).length>1?!!(smOf(t,d)>>i&1):tdn(t,d)}
/* времена поменялись — переносим отметки по времени (а если времени больше нет — по номеру) */
function smRemap(t,old){const nw=tSlots(t);if(old.join()===nw.join())return;if(old.length<2||nw.length<2){delete t.sm;return}
const ks=new Set([...Object.keys(t.done||{}),...Object.keys(t.sm||{})]),res=[];
for(const d of ks){if(!DRE.test(d))continue;const m0=smOfN(t,d,old.length);let m=0;for(let i=0;i<old.length;i++)if(m0>>i&1){let j=nw.indexOf(old[i]);if(j<0)j=i<nw.length?i:-1;if(j>=0)m|=1<<j}res.push([d,m])}
delete t.sm;for(const[d,m]of res)smSet(t,d,m)}
function nt(t){const n=nt0(t);if(n.sm&&typeof n.sm==='object'&&!Array.isArray(n.sm)&&tSlots(n).length>1){const o={};for(const k in n.sm){const v=n.sm[k];if(DRE.test(k)&&Number.isInteger(v)&&v>0&&n.done[k])o[k]=v}if(Object.keys(o).length)n.sm=o;else delete n.sm}else delete n.sm;return n}
act.tslot=e=>{const t=tkm(e.dataset.id),d=e.dataset.d,i=+e.dataset.i;if(!t)return;const n=tSlots(t).length;if(n<2||!(i>=0&&i<n))return act.tcb(e);
let m=smOf(t,d);const on=!(m>>i&1);m=on?m|1<<i:m&~(1<<i);smSet(t,d,m);const full=on&&bc(m)>=n;if(full)tAt(t,d);tgRec(t);hap();save();render();if(full)allDone(d)};
{const _i=act.tinc,_d=act.tdec;
act.tinc=e=>{const t=tkm(e.dataset.id),n=t?tSlots(t).length:0;if(n<2)return _i(e);const d=e.dataset.d;let m=smOf(t,d);if(bc(m)>=n){toast('Уже выполнено '+n+' из '+n);return}hap();
for(let i=0;i<n;i++)if(!(m>>i&1)){m|=1<<i;break}smSet(t,d,m);const full=bc(m)>=n;if(full)tAt(t,d);tgRec(t);save();render();if(full)allDone(d)};
act.tdec=e=>{const t=tkm(e.dataset.id),n=t?tSlots(t).length:0;if(n<2)return _d(e);const d=e.dataset.d;let m=smOf(t,d);for(let i=n-1;i>=0;i--)if(m>>i&1){m&=~(1<<i);break}smSet(t,d,m);tgRec(t);save();render()}}
/* 43/47/48. «⋯» у строки дела */
function moBtn(t,d,i){return `<button class="tmo" data-a="tmo" ${ID(t)} data-d="${d}"${i!=null?` data-i="${i}"`:''} aria-label="Ещё: ${esc(t.title)}" title="Ещё">⋯</button>`}
function tEdit(t){const n=nt(t);Object.keys(t).forEach(k=>{if(!(k in n))delete t[k]});Object.assign(t,n)}
function tSnap(t){return JSON.parse(JSON.stringify(t))}
function tRest(t,b){Object.keys(t).forEach(k=>{if(!(k in b))delete t[k]});Object.assign(t,JSON.parse(JSON.stringify(b)))}
function tSetTime(t,i,v){const old=tSlots(t);let main=t.time||'',rest=(t.rep!=='once'&&Array.isArray(t.times)?t.times:[]).slice();
if(i!=null&&old.length>1&&old[i]&&old[i]!==main)rest=rest.map(x=>x===old[i]?v:x);else main=v;
if(!main&&rest.length)main=rest.shift();t.time=main;t.times=rest.filter(x=>x&&x!==main);if(old.length>1)t.target=1;tEdit(t);smRemap(t,old)}
act.tmo=e=>{const t=tkm(e.dataset.id);if(!t)return;const td=TD(),d=e.dataset.d||td,i=e.dataset.i!=null&&e.dataset.i!==''?+e.dataset.i:null,once=t.rep==='once',sl=tSlots(t),tv=i!=null?sl[i]||'':t.time||'',
y=addD(td,-1),hab=isHab(t)&&!t.lim,yOk=hab&&occ(t,y)&&y>=t.date,yDn=yOk&&tdn(t,y),A=`${ID(t)}${i!=null?` data-i="${i}"`:''}`;
mo(`<b style="font-size:17px;display:block;overflow-wrap:anywhere" class="dlgh" tabindex="-1" autofocus>${esc(t.title)}</b><div class="m" style="margin:2px 0 10px">${once?(t.date<td?'просрочено с '+dDM(t.date):t.date===td?'сегодня':t.date===addD(td,1)?'завтра':dShort(t.date)):repS(t)}${tv?' · '+(i!=null&&sl.length>1?slotLab(t,i)+', ':'')+tv:' · без времени'}</div>
<div class="tml2">${once?`<button data-a="tmtom" ${A}>На завтра</button><button data-a="tmdt">Выбрать дату</button><div id="tmdw" class="tmx" hidden><input type="date" id="tmdv" value="${t.date<td?td:t.date}" aria-label="Новая дата"><button class="pr" data-a="tmdts" ${A}>Перенести</button></div>`:''}
<button data-a="tmtm">Изменить время</button><div id="tmtw" class="tmx" hidden><input type="time" id="tmtv" value="${tv}" aria-label="Время"><button class="pr" data-a="tmtms" ${A}>Сохранить</button></div>
${yOk?(yDn?`<div class="m" style="margin:6px 4px">Вчера отмечено ✓</div>`:`<button data-a="tmyd" ${A}>Отметить за вчера</button>`):''}
${t.lim?'':`<button data-a="tmfoc" ${ID(t)}>⏱ Фокус 25 мин</button>`}<button data-a="ted" ${ID(t)}>Изменить</button><button class="dg" data-a="tdel" ${ID(t)}>Удалить</button></div>
<div class="sr" style="justify-content:flex-end;margin-top:10px"><button data-a="cx">Закрыть</button></div>`)};
act.tmdt=()=>{const w=gi('tmdw');w.hidden=!w.hidden;if(!w.hidden)gi('tmdv').focus()};
act.tmtm=()=>{const w=gi('tmtw');w.hidden=!w.hidden;if(!w.hidden)gi('tmtv').focus()};
function tMove(t,to){const b4=t.date;t.date=to;D.close();save();render();toast(to===TD()?'Перенесено на сегодня':to===addD(TD(),1)?'Перенесено на завтра':'Перенесено на '+dShort(to),()=>{t.date=b4})}
act.tmtom=e=>{const t=tkm(e.dataset.id);if(t)tMove(t,addD(TD(),1))};
act.tmdts=e=>{const t=tkm(e.dataset.id),v=gi('tmdv').value;if(!t)return;if(!DRE.test(v)){toast('Выбери дату');return}tMove(t,v)};
act.tmtms=e=>{const t=tkm(e.dataset.id),v=gi('tmtv').value;if(!t)return;if(v&&!/^\d\d:\d\d$/.test(v))return;const b=tSnap(t),i=e.dataset.i!=null?+e.dataset.i:null;tSetTime(t,i,v);D.close();save();render();toast(v?'Время: '+v:'Время убрано',()=>tRest(t,b))};
act.tmyd=e=>{const t=tkm(e.dataset.id);if(!t)return;const y=addD(TD(),-1),n=tSlots(t).length,b=tSnap(t);if(n>1)smSet(t,y,(1<<n)-1);else t.done[y]=t.target||1;tgRec(t);D.close();save();render();toast('Отмечено за вчера: '+t.title,()=>tRest(t,b))};
act.tmv=e=>{const t=tkm(e.dataset.id);if(!t)return;const b4=t.date,tm=e.dataset.k==='1';t.date=tm?addD(TD(),1):TD();save();render();toast(tm?'Перенесено на завтра':'Перенесено на сегодня',()=>{t.date=b4})};
/* 27/42. просроченное: действия на весь блок и у старых строк */
const odL=()=>{const td=TD();return S.tasks.filter(t=>!t.lim&&t.rep==='once'&&t.date<td&&!tdn(t,t.date))};
act.tmvall=e=>{const td=TD(),tm=!!(e&&e.dataset&&e.dataset.k==='1'),to=tm?addD(td,1):td,L=odL(),b4=L.map(t=>[t,t.date]);if(!L.length)return;L.forEach(t=>t.date=to);save();render();toast((tm?'Перенесено на завтра: ':'Перенесено на сегодня: ')+L.length,()=>{b4.forEach(([t,d])=>t.date=d)})};
act.oddel=()=>{const L=odL();if(!L.length)return;const pos=L.map(t=>[t,S.tasks.indexOf(t)]).sort((a,b)=>a[1]-b[1]),ids=new Set(L.map(t=>t.id)),lr=S.rems.filter(r=>ids.has(r.tid));
S.tasks=S.tasks.filter(t=>!ids.has(t.id));S.rems=S.rems.filter(r=>!ids.has(r.tid));L.forEach(t=>{trAdd('t',t);trRel(t,lr.filter(r=>r.tid===t.id).map(r=>['w',r]))});save();render();toast('Удалено просроченных: '+L.length,()=>{pos.forEach(([t,i])=>putBack(S.tasks,i,t));S.rems.push(...lr.filter(r=>!S.rems.includes(r)))})};
function odBlock(od){const n=od.length;if(!n)return'';const td=TD();od=[...od].sort((a,b)=>a.date.localeCompare(b.date));
return `<div class="fsec fodh"><span>Просрочено (${n})</span></div>${n>1?`<div class="foda"><button data-a="tmvall">Всё на сегодня</button><button data-a="tmvall" data-k="1">Всё на завтра</button><button class="fdl" data-a="oddel">Удалить все</button></div>`:''}`+od.map(t=>{const h=dn(td)-dn(t.date),old=h>3,q=esc(t.title);
return `<div class="fr fodr${old?' fold':''}"><span class="ft"></span><span class="fc"><button class="cb" data-a="tcb" data-id="${esc(t.id)}" data-d="${t.date}" aria-label="Отметить выполненной"></button></span><span class="fn" data-a="ted" ${ID(t)}><span>${q}</span><small class="fms">просрочено с ${dDM(t.date)}${old?' · висит '+pln(h,'день','дня','дней'):''}</small></span>${moBtn(t,t.date)}<div class="foq"><button data-a="tmv" ${ID(t)} aria-label="Перенести «${q}» на сегодня">Сегодня</button>${old?`<button data-a="tmv" data-k="1" ${ID(t)} aria-label="Перенести «${q}» на завтра">Завтра</button><button class="fdl" data-a="tdel" ${ID(t)} aria-label="Удалить «${q}»">Удалить</button>`:''}</div></div>`}).join('')}
/* лента дня (p25) + отметка нужного раза, «⋯», «серия» */
/* 31/37. лимит — своя короткая форма */
function limFrm(t,dr){const L=(t&&t.lim)||(dr&&dr.lim)||{max:'',per:'d'},title=t?t.title:(dr&&dr.title)||'';
return `<b style="font-size:17px" class="dlgh" tabindex="-1"${t?' autofocus':''}>${t?'Лимит':'Новый лимит'}</b><div class="m" style="margin:4px 0 0">То, что хочешь делать не чаще: кофе навынос, сладкое, соцсети.</div>
<label class="f" for="lmt">Название</label><input id="lmt" value="${esc(title)}" placeholder="Например: кофе навынос" maxlength="200" autocomplete="off"${t?'':' autofocus'}>
<label class="f" for="lmx">Сколько, не больше</label><input type="number" id="lmx" min="0" max="9999" step="1" inputmode="numeric" value="${L.max}" placeholder="2" style="max-width:120px">
<div class="f">За период</div><div class="seg" style="margin-top:0">${[['d','в день'],['w','в неделю'],['m','в месяц']].map(([k,v])=>`<button data-a="lmper" data-k="${k}" class="${L.per===k?'on':''}" aria-pressed="${L.per===k}">${v}</button>`).join('')}</div><input type="hidden" id="lmp" value="${L.per}">
<div class="m" style="margin-top:8px">Лимит — в «Привычках» и в «Ещё на сегодня». Каждый раз жмёшь «+1» — видно, сколько ещё можно.</div>
<div id="lmer" class="m" style="color:var(--er)"></div>
<div class="sr" style="justify-content:space-between;flex-wrap:wrap;margin-top:8px"><div>${t?`<button class="dg" data-a="tdel" ${ID(t)}>Удалить</button>`:''}</div><div class="sr"><button data-a="cx">Отмена</button><button class="pr" data-a="lmsv" data-id="${t?esc(t.id):''}">Сохранить</button></div></div>`}
act.lmper=e=>{gi('lmp').value=e.dataset.k;D.querySelectorAll('[data-a=lmper]').forEach(b=>{b.classList.toggle('on',b===e);b.setAttribute('aria-pressed',String(b===e))})};
act.lmsv=e=>{const title=gi('lmt').value.trim(),raw=gi('lmx').value.trim(),mx=parseInt(raw),per=gi('lmp').value,er=m=>{gi('lmer').textContent=m};if(!title)return er('Напиши название');
if(raw===''||!(mx>=0)||mx>9999||String(mx)!==raw.replace(/^0+(?=\d)/,''))return er('Сколько — целым числом, например 2');
const t=tkm(e.dataset.id);if(t){t.title=title;t.lim={max:mx,per};tEdit(t)}else S.tasks.push(nt({title,lim:{max:mx,per},date:TD(),ord:Math.max(0,...S.tasks.map(x=>x.ord||0))+1}));
D.close();save();render();if(!t&&U.s!=='hb')toast('Лимит «'+title+'» добавлен — он в «Привычках»')};
act.lnew=()=>mo(limFrm(null));
function tfrm(t,dr){if((t&&t.lim)||(dr&&dr.lim))return limFrm(t&&t.lim?t:null,dr);return tfrm0(t,dr)}
{const _t=act.ted;act.ted=e=>{const t=tkm(e.dataset.id);if(t&&t.lim){mo(limFrm(t));return}_t(e)}}
/* 32. клиент у дела */
function clSel(d){crm();if(!S.clients.length)return'';return `<label class="f" for="tcl">Клиент</label><select id="tcl"><option value="">Без клиента</option>${[...S.clients].sort((a,b)=>String(a.shop).localeCompare(String(b.shop))).map(c=>`<option value="${esc(c.id)}" ${c.id===d.cl?'selected':''}>${esc(c.shop)}${c.nm?' — '+esc(c.nm):''}</option>`).join('')}</select>`}
function cRecL(c){const ids=c.grp?S.clients.filter(x=>x.grp===c.grp).map(x=>x.id):[c.id],L=S.tasks.filter(t=>ids.includes(t.cl)&&t.rep!=='once'&&!t.lim);if(!L.length)return'';
return `<div class="m" style="margin:8px 0 2px">Регулярные дела</div>`+L.map(t=>`<div class="sr" data-a="ted" ${ID(t)} style="cursor:pointer;border-top:1px solid var(--bd);padding:8px 0"><span style="flex:1;min-width:0">${esc(t.title)} <span class="m" style="margin:0">${repS(t)}${t.time?' · '+tSlots(t).join(', '):''}</span></span></div>`).join('')}
/* 15/44/52/58/14. форма дела */
{const _s=act.tsv;act.tsv=e=>{const id=e.dataset.id,t0=id?tkm(id):null,old=t0?tSlots(t0):[],n0=S.tasks.length,sel=gi('tcl'),cv=sel?sel.value:null;_s(e);if(D.open)return;
const t=t0||(S.tasks.length>n0?S.tasks[S.tasks.length-1]:null);if(!t)return;if(cv!=null){if(cv)t.cl=cv;else if(t.cl){delete t.cl;delete t.ca}}if(t0)smRemap(t,old);save();render()}}
act.tqt=e=>{const i=gi('ttm');if(!i)return;let v=e.dataset.k;if(v==='+60'){const m=Math.min(1435,Math.ceil((nowM()+60)/5)*5);v=pd(Math.floor(m/60))+':'+pd(m%60)}i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))};
function ttg(){if(!gi('tr'))return;const r=gi('tr').value,pr=D.dataset.rp;if(r==='weekly'&&pr==='ndays')gi('tn').value=1;D.dataset.rp=r;ttg0();const w=gi('tnw'),adv=gi('tadv'),wd=gi('twd');if(!w)return;
if(r==='weekly'&&adv){const sm=adv.querySelector('summary');if(w.parentNode!==adv)sm.after(w);gi('tnl').textContent='Раз в … недель (1 — каждую неделю)';if(+gi('tn').value>1&&!w.dataset.o){w.dataset.o='1';adv.open=true}}
else if(wd&&w.previousElementSibling!==wd)wd.after(w)}
/* 15. подписи к датам и времени — свой формат, не зависит от языка браузера */
function dlabUpd(i){const l=i.nextElementSibling;if(!l||!l.classList.contains('dlab'))return;l.textContent=i.type==='date'?dShort(i.value):(i.value||'')}
function dlabInit(root){root.querySelectorAll('input[type=date],input[type=time]').forEach(i=>{if(i.closest('.ttxr,.tmx'))return;const p=i.parentElement,cs=p&&getComputedStyle(p);if(cs&&/flex/.test(cs.display)&&cs.flexDirection.indexOf('row')===0)return;
if(!(i.nextElementSibling&&i.nextElementSibling.classList.contains('dlab')))i.insertAdjacentHTML('afterend','<small class="dlab" aria-hidden="true"></small>');dlabUpd(i)})}
/* 51. суммы: живая подпись «= 2 000 000 ₸» */
var AMTS='#ftg,#fcu,#apv,#xa,#ea,#pg,#dba,#dbpv,#bla,#psa,#cpa,#sea,#ab,input[data-en=pdep]';
function amtU(i){if(i.id==='ftg'||i.id==='fcu'){const u=gi('fu');return u?u.value.trim():''}if(i.id==='apv'){const g=gm(i.dataset.id);return g?g.unit||'':''}return'₸'}
function fmtN(n){const[a,b]=String(Math.round(n*100)/100).split('.');return a.replace(/\B(?=(\d{3})+(?!\d))/g,' ')+(b?','+b:'')}
function amtUpd(i){let l=i._al;if(!l||!l.isConnected){l=document.createElement('div');l.className='amtl';l.setAttribute('aria-live','polite');const p=i.parentElement,cs=p&&getComputedStyle(p);if(cs&&/flex/.test(cs.display)&&cs.flexDirection.indexOf('row')===0)p.after(l);else i.after(l);i._al=l}
const raw=i.value.trim(),n=parseAmt(raw),u=amtU(i);l.textContent=raw&&isFinite(n)&&(n>=1000||/[^\d\s.,]/.test(raw))?'= '+fmtN(n)+(u?' '+u:''):''}
function pAmt(v){const n=parseAmt(v);return isFinite(n)?n:parseFloat(String(v||'').replace(',','.'))}
['input','change'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target;if(!t||!t.matches)return;if(t.id==='ttm'){const h=gi('tnth');if(h)h.hidden=!!t.value}
if(t.type==='date'||t.type==='time')dlabUpd(t);if(t.matches(AMTS))amtUpd(t);if(t.id==='fu'){const a=gi('ftg'),b=gi('fcu');if(a&&a._al)amtUpd(a);if(b&&b._al)amtUpd(b)}}));
/* 14. окна: фокус на заголовок/название, а не на первую кнопку */
function mo(h){D.innerHTML=`<div style="padding:16px">${h}</div>`;try{dlabInit(D);D.querySelectorAll(AMTS).forEach(i=>{if(i.value)amtUpd(i)})}catch(e){}if(!D.open)D.showModal();else{const a=D.querySelector('[autofocus]');if(a)try{a.focus({preventScroll:true})}catch(e){}}}
/* 3/50. цели: одна круглая кнопка прогресса; этапы — круги */
function gPB(g){if(g.paused||(g.auto&&kidsOf(g).length))return'';
if(g.type==='simple'){const on=!!g.cur;return `<button class="gpb${on?' on':''}" data-a="gsm" ${ID(g)} aria-label="${on?'Снять отметку «выполнено»':'Отметить выполненной'}: ${esc(g.title)}">${on?'✓':'+'}</button>`}
if(g.type==='count')return `<button class="gpb" data-a="inc" ${ID(g)} aria-label="Плюс один: ${esc(g.title)}">+</button>`;
if(g.type==='num')return `<button class="gpb" data-a="addp" ${ID(g)} aria-label="Внести: ${esc(g.title)}">+</button>`;
if(g.type==='limit'){const td=TD();if(td<g.start||td>g.end)return'';return `<button class="gpb" data-a="${g.unit?'lpadd':'linc'}" ${ID(g)} aria-label="${g.unit?'Внести':'Отметить ещё один раз'}: ${esc(g.title)}">+</button>`}return''}
act.lpadd=e=>{const g=gm(e.dataset.id);if(!g)return;mo(`<b style="font-size:17px">${esc(g.title)}</b><div class="m">Сейчас: ${esc(val(g))}</div><input id="lpv" class="amt" inputmode="decimal" placeholder="Сколько, ${esc(g.unit||'')}" data-en="lpsv" ${ID(g)} enterkeyhint="done" autocomplete="off"><div id="lper" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:flex-end;margin-top:10px"><button data-a="cx">Отмена</button><button class="pr" data-a="lpsv" ${ID(g)}>Добавить</button></div>`);setTimeout(()=>{const i=gi('lpv');if(i)i.focus()},50)};
act.lpsv=e=>{const g=gm(e.dataset.id),v=parseAmt(gi('lpv').value);if(!g)return;if(!(v>0)){gi('lper').textContent='Введи число, например 2 или 1,5';return}D.close();lAdd(g,v)};
const stRow=(g,s,k)=>`<div class="gst"><button class="cb${s.d?' on':''}" data-a="stpb" ${ID(g)} data-k="${k}" aria-label="${s.d?'Снять отметку этапа':'Этап выполнен'}: ${esc(s.t)}">${s.d?'✓':''}</button><span>${esc(s.t)}${sdue(s)}</span></div>`;
function qc(g){if(g.paused)return'';if(g.auto&&kidsOf(g).length)return '<div class="m" style="margin:6px 0 0">Прогресс считается по вложенным целям</div>';
if(g.type==='steps')return `<div class="q" data-a="n"><div style="width:100%">${g.steps.map((s,k)=>stRow(g,s,k)).join('')}</div></div>`;
const b=gPB(g),det=U.g===g.id;let l='';
if(g.type==='simple')l=g.cur?'Выполнено':'Отметить выполненной';
else if(g.type==='count')l='Плюс один'+(det&&g.cur>0?` · <button class="lk gdec" data-a="dec" ${ID(g)}>отменить одно</button>`:'');
else if(g.type==='num')l='Внести'+(g.unit?', '+esc(g.unit):'');
else if(g.type==='limit'){const td=TD();if(td<g.start||td>g.end)return'';const u=lused(g),r=Math.round((g.max-u)*100)/100;l=`<span style="color:${r<0?'var(--er)':r===0?'var(--wr)':'var(--mu)'}">${r>0?'можно ещё '+fm(r,g.unit):r===0?'лимит исчерпан':'превышено на '+fm(-r,g.unit)}</span>${(+(g.log||{})[td]||0)>0?` · <button class="lk gdec" data-a="ldec" ${ID(g)}>отменить</button>`:''}`}
return b?`<div class="q gq" data-a="n">${b}<span class="m" style="margin:0">${l}</span></div>`:''}
act.gsm=e=>{const g=gm(e.dataset.id);if(!g)return;g.cur=g.cur?0:1;if(!g.cur)g.done=false;hap();upd(g)};
act.stpb=e=>{const g=gm(e.dataset.id),k=+e.dataset.k;if(!g||!g.steps[k])return;g.steps[k].d=!g.steps[k].d;g.done=false;hap();upd(g)};
/* 66/31. «Привычки»: «13 из 30 дней», «серия», лимиты отдельным блоком */
function p30c(t){const td=TD();let a=0,b=0;for(let i=0;i<30;i++){const d=addD(td,-i);if(d<t.date)break;if(!occ(t,d))continue;if(d===td&&!tdn(t,d))continue;a++;if(tdn(t,d))b++}return a?[b,a]:null}
function hbScr(){const td=TD(),w0=mon(td),H=S.tasks.filter(t=>isHab(t)&&!t.lim&&t.date<=addD(td,365)),L=S.tasks.filter(t=>t.lim&&t.date<=td),tdy=H.filter(t=>occ(t,td)).sort(tsort),n=tdy.filter(t=>tdn(t,td)).length,
act2=H.filter(t=>t.date<=td).sort((a,b)=>(occ(b,td)-occ(a,td))||(a.time||'99').localeCompare(b.time||'99')||a.title.localeCompare(b.title)),fut=H.filter(t=>t.date>td);
let h=hd('Привычки','<button class="pr" data-a="hnew" aria-label="Новая привычка" title="Новая привычка">+</button>');
if(!H.length&&!L.length)h+=`<div class="cd"><b>Привычки — то, что делаешь регулярно</b><div class="m" style="margin:6px 0 10px">Зал, чтение, вода, английский. Отмечай каждый день — приложение считает серию и сколько дней из плана выполнено. Разовые дела остаются в «Задачах».</div><div class="chips">${HBT.map((x,i)=>`<button data-a="htpl" data-k="${i}">${x[0]}</button>`).join('')}</div><div class="sr" style="margin-top:12px"><button class="pr" data-a="hnew">+ Своя привычка</button><button data-a="lnew">+ Лимит</button></div></div>`;
if(tdy.length)h+=`<div class="cd"><div class="ch2"><b>Сегодня</b><span>${n} из ${tdy.length}</span></div><div class="bar" style="height:5px;margin:2px 0 6px"><i class="${n===tdy.length?'d':''}" style="width:${n/tdy.length*100}%"></i></div>${tdy.map(t=>trow2(t,td)).join('')}</div>`;
else if(H.length)h+=`<div class="cd m">На сегодня привычек по плану нет.</div>`;
if(act2.length)h+=`<div class="cd"><div class="ch2"><b>Эта неделя</b><span>${sd(w0)} – ${sd(addD(w0,6))}</span></div><div class="hwk"><div class="hcs hhd">${WD.map((x,i)=>`<small class="${addD(w0,i)===td?'td':''}">${x}</small>`).join('')}</div>
${act2.map(t=>{const p=p30c(t),k=stk(t);return `<div class="hrw"><div class="hrt" data-a="ted" ${ID(t)}><span>${t.time?`<i>${tSlots(t).join(', ')}</i>`:''}${esc(t.title)}</span><small>${[k?'серия '+k:'',p?p[0]+' из '+pln(p[1],'дня','дней','дней'):''].filter(Boolean).join(' · ')}</small></div><div class="hcs">${hbCells(t,w0,td)}</div></div>`}).join('')}</div><div class="m" style="margin:8px 0 0">Забыл отметить вчера — нажми на кружок дня или «⋯» у привычки. Нажми на название, чтобы изменить привычку.</div></div>`;
if(fut.length)h+=`<div class="cd"><b>Начнутся позже</b>${fut.map(t=>`<div class="mi" data-a="ted" ${ID(t)} style="cursor:pointer"><div>${esc(t.title)}<small>с ${fd(t.date)} · ${repS(t)}</small></div></div>`).join('')}</div>`;
if(L.length)h+=`<div class="cd" id="hblim"><div class="ch2"><b>Лимиты</b><button class="lk" data-a="lnew">+ Лимит</button></div><div class="m" style="margin:0 0 2px">Не больше, чем задал</div>${L.map(lmRow).join('')}</div>`;
if(H.length||L.length)h+=`<div class="sr" style="justify-content:center;flex-wrap:wrap"><button data-a="hnew">+ Привычка</button>${L.length?'':'<button data-a="lnew">+ Лимит</button>'}</div>`;
return h}
/* ===== p27: Расписание, Итоги, Цели ===== */
/* 9/10. Расписание: день — только занятые часы и текущий ±1, неделя на телефоне — список по дням */
var DPH=52,CWN=null;
function calItems(d){const es=evOn(d);return{ad:es.filter(e=>!e.t1),it:es.filter(e=>e.t1).concat(tkEv(d)).map(e=>({e,s:mins(e.t1),f:e.t2?mins(e.t2):mins(e.t1)+60})).sort((a,b)=>a.s-b.s||b.f-a.f)}}
function calBtn(e,d,st,sh){const t=e._t,sl=t?tSlots(t):[],dn=t?(sl.length>1?slotDone(t,d,Math.max(0,sl.indexOf(e.t1))):tdn(t,d)):false;return `<button class="ech eb${t?' tkb'+(dn?' dn':''):''}${sh?' sh':''}" data-a="${t?'ted':'evo'}" data-id="${esc(e.id)}" data-d="${d}" style="--ec:${t?'var(--ac)':ECAT[e.cat][1]};${st||''}">${t?(dn?'✓ ':'○ '):''}<span class="et">${tlab(e)}</span> ${esc(e.title)}</button>`}
function calDay(d){const td=TD(),{ad,it}=calItems(d),vis=new Set(),now=new Date(),nm=now.getHours()*60+now.getMinutes(),isT=d===td;
it.forEach(x=>{const a=Math.floor(x.s/60),b=Math.min(23,Math.max(a,Math.ceil(Math.min(x.f,1440)/60)-1));for(let h=a;h<=b;h++)vis.add(h)});
if(isT){const h=now.getHours();for(let k=h-1;k<=h+1;k++)if(k>=0&&k<24)vis.add(k)}
let h0=7;vis.forEach(h=>{if(h<h0)h0=h});const seg=[];for(let h=h0;h<24;){const v=vis.has(h);let k=h;while(k<24&&vis.has(k)===v)k++;seg.push({v,a:h,b:k});h=k}
let o=`<div class="cdv">`+(ad.length?`<div class="cda">${ad.map(e=>ech(e,d,1)).join('')}</div>`:'');
for(const sg of seg){const lab=pd(sg.a)+':00–'+pd(sg.b)+':00';
if(!sg.v){o+=`<button class="cgap" data-a="evn" data-d="${d}" data-h="${sg.a}" aria-label="${lab} свободно — добавить на ${pd(sg.a)}:00"><span class="cgl">${lab}</span><span>свободно</span><b aria-hidden="true">+</b></button>`;continue}
const n=sg.b-sg.a,xs=it.filter(x=>x.s>=sg.a*60&&x.s<sg.b*60);
o+=`<div class="cdr" style="height:${n*DPH}px"><div class="cgt">${[...Array(n)].map((_,k)=>`<span style="top:${k*DPH}px">${pd(sg.a+k)}:00</span>`).join('')}</div><div class="cgc" data-a="evn" data-d="${d}" data-h0="${sg.a}" data-ph="${DPH}">`+
lay(xs.map(x=>x.e)).map(x=>{const hh=Math.max(26,(Math.min(x.f,sg.b*60)-x.s)/60*DPH-2);return calBtn(x.e,d,`top:${(x.s/60-sg.a)*DPH}px;height:${hh}px;left:${x.c/x.n*100}%;width:${100/x.n}%`,hh<42)}).join('')+
(isT&&nm>=sg.a*60&&nm<sg.b*60?`<div class="cnow" style="top:${(nm/60-sg.a)*DPH}px"></div>`:'')+`</div></div>`}
return o+'</div>'}
function calG(days){const td=TD(),all=days.map(evOn),hasW=all.some(a=>a.some(e=>e.cat==='work')),ad=all.map(es=>es.filter(e=>!e.t1)),tm=all.map((es,i)=>es.filter(e=>e.t1).concat(tkEv(days[i])));
let h0=7;tm.flat().forEach(e=>{h0=Math.min(h0,+e.t1.slice(0,2))});const now=new Date(),nm=now.getHours()*60+now.getMinutes();
return `<div class="cg" style="--n:${days.length}"><div class="cgh"><i></i>${days.map((d,i)=>`<button data-a="cdd" data-d="${d}" class="${d===td?'t ':''}${dtone(all[i],hasW)}">${WD[wdOf(d)]}<b>${+d.slice(8)}</b></button>`).join('')}</div>`+
(ad.some(a=>a.length)?`<div class="cga"><i></i>${ad.map((es,i)=>`<div>${es.map(e=>ech(e,days[i])).join('')}</div>`).join('')}</div>`:'')+
`<div class="cgb" style="height:${(24-h0)*PH}px"><div class="cgt">${[...Array(24-h0)].map((_,k)=>`<span style="top:${k*PH}px">${h0+k}:00</span>`).join('')}</div>`+
days.map((d,i)=>`<div class="cgc" data-a="evn" data-d="${d}" data-h0="${h0}">${lay(tm[i]).map(x=>calBtn(x.e,d,`top:${(x.s/60-h0)*PH}px;height:${Math.max(18,(x.f-x.s)/60*PH-2)}px;left:${x.c/x.n*100}%;width:${100/x.n}%`)).join('')}${d===td&&nm>=h0*60?`<div class="cnow" style="top:${(nm/60-h0)*PH}px"></div>`:''}</div>`).join('')+`</div></div>`}
function calWL(days){const td=TD();return `<div class="cwl">`+days.map(d=>{const{ad,it}=calItems(d);
return `<div class="cwd${d===td?' t':''}"><button class="cwh" data-a="cdd" data-d="${d}"><b>${WD[wdOf(d)]}, ${dDM(d)}</b>${d===td?'<small>сегодня</small>':''}<span aria-hidden="true">›</span></button>`+
(ad.length||it.length?ad.map(e=>`<div class="cwr"><span class="cwt">весь день</span>${ech(e,d,0)}</div>`).join('')+it.map(x=>`<div class="cwr"><span class="cwt">${tlab(x.e)}</span>${calBtn(x.e,d,'')}</div>`).join('')
:`<button class="cwe" data-a="evn" data-d="${d}" aria-label="Свободно — добавить на ${WD[wdOf(d)]}, ${dDM(d)}">свободно</button>`)+`</div>`}).join('')+`</div>`}
function cal(){fsI();const v=U.cv||'d';if(!U.cd)U.cd=TD();const nar=innerWidth<700;CWN=nar;
const lbl=v==='m'?MN[+U.ym.slice(5)-1]+' '+U.ym.slice(0,4):v==='w'?sd(mon(U.cd))+' — '+sd(addD(mon(U.cd),6)):WD[wdOf(U.cd)]+', '+fd(U.cd),wk=[...Array(7)].map((_,i)=>addD(mon(U.cd),i));
const body=v==='m'?calM():v==='w'?(nar?calWL(wk):calG(wk)):calDay(U.cd);
return hd('Расписание',`<button class="pr" data-a="evn" data-d="${U.cd}" aria-label="Новое событие" title="Новое событие">+</button>`)+`<div class="cvt"><div class="cseg">${[['m','Месяц'],['w','Неделя'],['d','День']].map(([k,t])=>`<button data-a="cv" data-k="${k}" class="${v===k?'on':''}">${t}</button>`).join('')}</div><div class="mn"><button data-a="cvp" data-k="-1" aria-label="Назад">←</button><b>${lbl}</b><button data-a="cvp" data-k="1" aria-label="Вперёд">→</button></div><button data-a="cvt">Сегодня</button></div>`+(v==='d'&&U.cd>=TD()?`<div class="sr" style="margin:-2px 0 10px"><button data-a="aplan">Предложить время делам без времени</button></div>`:'')+body+agenda(U.cd)+
`<div class="cd"><div class="sr" style="justify-content:space-between"><div><b>Подсветка смен</b><div class="m" style="margin:2px 0 0">Если есть события «Работа»: серый — смена, зелёный — выходной, оранжевый — смена и учёба в один день.</div></div><label class="sw"><input type="checkbox" data-a="evcs" aria-label="Подсветка смен" ${CS()?'checked':''}><span></span></label></div></div>`}
addEventListener('resize',()=>{if(S&&U.s==='cal'&&(U.cv||'d')==='w'&&CWN!==null&&(innerWidth<700)!==CWN&&!D.open)render()});
act.evn=(e,ev)=>{fsI();const d=e.dataset.d||U.cd;let h=null;if(e.classList.contains('cgc')&&ev){const r=e.getBoundingClientRect(),ph=+e.dataset.ph||PH;h=Math.max(0,Math.min(23,Math.floor(+e.dataset.h0+(ev.clientY-r.top)/ph)))}else if(e.dataset.h!=null&&e.dataset.h!=='')h=Math.max(0,Math.min(23,+e.dataset.h));
evForm(null,d);if(h!=null){const a=gi('ev1'),b=gi('ev2');a.value=pd(h)+':00';b.value=h<23?pd(h+1)+':00':'';[a,b].forEach(x=>x.dispatchEvent(new Event('input',{bubbles:true})))}};
/* 11/12. тепловые карты привычек: до старта и «не по плану» — пустые клетки, легенда образцами цветов */
function habit(t){if(t.lim)return habitL(t);const td=TD(),W=18,start=addD(mon(td),-(W-1)*7),cs=12,g=2;let o=`<svg class="ch" viewBox="0 0 ${W*(cs+g)+22} ${7*(cs+g)+4}" role="img" aria-label="Сетка выполнения «${esc(t.title)}»">`,a=0,b=0;
['Пн','','Ср','','Пт','',''].forEach((l,i)=>{if(l)o+=`<text x="0" y="${i*(cs+g)+cs-2}">${l}</text>`});
for(let w=0;w<W;w++)for(let k=0;k<7;k++){const d=addD(start,w*7+k),x=22+w*(cs+g),y=k*(cs+g);let f='none',op=1,st=' stroke="var(--bd)"',tl='';
if(d<=td&&d>=t.date&&occ(t,d)){a++;st='';if(tdn(t,d)){b++;f='var(--ok)';tl=' — выполнено'}else if(d===td){f='none';st=' stroke="var(--bd)"';tl=' — сегодня'}else{f='var(--er)';op=.35;tl=' — пропущено'}}
else if(d<=td)tl=d<t.date?' — до начала':' — не по плану';
o+=`<rect x="${x+.5}" y="${y+.5}" width="${cs-1}" height="${cs-1}" rx="2" fill="${f}" fill-opacity="${op}"${st} data-k="${f==='none'?'e':f==='var(--ok)'?'d':'m'}"><title>${fd(d)}${tl}</title></rect>`}
if(a&&!tdn(t,td)&&occ(t,td)&&td>=t.date)a--;
return `<div class="hab"><div class="row"><b style="font-size:15px">${esc(t.title)}</b><span class="m" style="margin:0">${a?b+' из '+pln(a,'дня','дней','дней')+' · ':''}серия ${stk(t)} · рекорд ${runMax(t)}</span></div>${o}</svg></div>`}
const habLg=()=>`<div class="lg hlg"><span><i style="background:var(--ok)"></i>сделано</span><span><i style="background:color-mix(in srgb,var(--er) 35%,var(--cd))"></i>пропущено</span><span><i class="lge"></i>не по плану или до начала</span></div>`;
/* 34. карточки настроения — только когда есть хотя бы 3 отметки */
function moodN(n,en){const a=addD(TD(),-(n-1));return S.days.filter(x=>x&&x.d>=a&&x.d<=TD()&&(x.mood||(en&&x.energy))).length}
function stPick(C){const k=U.rst||'w';return hd('Итоги')+rtabs()+(xpOn()?lvlBar():'')+(k==='w'?wkCmp()+C.wd+C.foc:k==='m'?mn()+(moodN(30,1)>=3?C.mood:'')+(moodN(120)>=3?corrCard():'')+C.hab+C.pdf:yrBtn()+pixCard()+C.by+C.rec)}
function pixCard(){const y=+(U.ym||TD()).slice(0,4),hm=S.days.filter(x=>x&&x.mood).length>=3,md=hm?U.px||'m':'t',td=TD(),cm=['#E5534B','#F08A4B','#C9B458','#8CC98A','#3FAE6E'],tc=p=>`color-mix(in srgb,var(--ac) ${Math.round(12+p*88)}%,var(--sf2))`;let g='';
for(let m=1;m<=12;m++){g+=`<span class="pxm">${MNs[m-1]}</span>`;const dim=new Date(y,m,0).getDate();for(let d=1;d<=31;d++){const k=y+'-'+pd(m)+'-'+pd(d);let c='transparent',t='';if(d<=dim){if(k>td)c='var(--in)';else if(md==='m'){const x=dayOf(k);if(x&&x.mood){c=cm[x.mood-1];t=' '+MO[x.mood-1]}else c='var(--sf2)'}else{let a=0,b=0;for(const q of S.tasks)if(!q.lim&&occ(q,k)){a++;if(tdn(q,k))b++}if(a){c=tc(b/a);t=' '+b+'/'+a}else c='var(--sf2)'}}g+=`<i style="background:${c}" title="${d<=dim?sd(k)+t:''}"></i>`}}
const lg=md==='m'?cm.map((c,i)=>`<span><i style="background:${c}"></i>${MO[i]}</span>`).join('')+`<span><i style="background:var(--sf2)"></i>нет отметки</span>`:[[0,'мало дел'],[.5,'половина'],[1,'все дела']].map(([p,l])=>`<span><i style="background:${tc(p)}"></i>${l}</span>`).join('')+`<span><i style="background:var(--sf2)"></i>нет дел</span>`;
return `<div class="cd"><div class="row" style="align-items:center;flex-wrap:wrap;gap:8px"><b>${y} в пикселях</b>${hm?`<div class="sg" style="margin:0"><button data-a="pxm" data-k="m" class="${md==='m'?'on':''}">Настроение</button><button data-a="pxm" data-k="t" class="${md==='t'?'on':''}">Задачи</button></div>`:''}</div><div class="pxg">${g}</div><div class="lg pxl">${lg}</div><div class="m" style="margin:4px 0 0">${md==='m'?'Цвет клетки — настроение дня.':'Чем ярче клетка, тем больше дел дня выполнено.'}</div></div>`}
/* 24/74. «Отчёт за месяц» больше не раздел: всё в «Деньги → Итог» */
function secGo(k){if(k==='mrep')return act.gomr({dataset:{}});if(k==='team')return act.goteam();U.s=k;render()}
/* 29. «Команда» — только если состоишь в команде (или есть наставник) */
let TMC=0;
const tmKey=()=>'pgd.tm.'+(A&&A.user?A.user.id:'');
function teamVis(){if(TM&&Array.isArray(TM.tm)&&!TM.err)return!!(TM.tm.length||(TM.vw||[]).length);try{return localStorage.getItem(tmKey())==='1'}catch(e){return false}}
const secOk=k=>k!=='team'||teamVis();
function tmSetF(v){let o;try{o=localStorage.getItem(tmKey());localStorage.setItem(tmKey(),v?'1':'0')}catch(e){}if(o!==(v?'1':'0')&&S&&!D.open){NAVH='';render()}}
function tmFlag(){if(TM&&Array.isArray(TM.tm)&&!TM.err)tmSetF(TM.tm.length||(TM.vw||[]).length)}
async function tmLoad(){await tmLoad1();tmFlag()}
async function tmChk(){if(TMC||!A||!A.user)return;TMC=1;try{const me=A.user.id,[m,v]=await Promise.all([jx('/rest/v1/team_members?select=team_id&user_id=eq.'+me+'&limit=1'),jx('/rest/v1/viewers?select=owner,viewer&limit=5')]);
const n=(Array.isArray(m)?m.length:0)+(Array.isArray(v)?v.filter(x=>x&&(x.owner===me||x.viewer===me)).length:0);if(!(TM&&Array.isArray(TM.tm)&&!TM.err))tmSetF(n>0)}catch(e){}}
function navK2(){const n=upf().nav;if(!upf().nv2||!Array.isArray(n)||!n.length)return NAV0;const a=n.filter(k=>SEC[k]&&secOk(k));return a.length?a:NAV0}
function more(){const nk=navKeys();let h=hd('Ещё')+`<div class="mgh">День</div><div class="cd more">${[['rit1','ov','Спланировать день','Просроченное, главное и хватит ли времени'],['rit2','rp','Закрыть день','Перенести дела, отметить настроение'],['focus','focus','Фокус-таймер','Работать без отвлечений']].map(([a,i,t,s])=>`<div class="mi" data-a="${a}"><span class="ic mic">${ICN[i]}</span><div style="flex:1"><b>${t}</b><small>${s}</small></div><span class="m" style="margin:0">›</span></div>`).join('')}</div>`;for(const[g,L]of MGR){const it=L.filter(k=>!nk.includes(k)&&SEC[k]&&secOk(k));if(!it.length)continue;h+=`<div class="mgh">${g}</div><div class="cd more">${it.map(k=>`<div class="mi" data-a="go" data-k="${k}"><span class="ic mic">${ICN[k]}</span><div style="flex:1"><b>${SEC[k][1]}</b><small>${SEC[k][3]}</small></div><span class="m" style="margin:0">›</span></div>`).join('')}</div>`}
return h+`<div class="sr" style="justify-content:center"><button data-a="navcfg">✎ Настроить нижнее меню</button></div>`}
function tmSet(){if(!A)return'';const v=teamVis();return `<div class="cd" id="tmc"><b>🤝 Команда</b><div class="m" style="margin:4px 0 10px">${v?'Общие цели, рейтинг и наставник — во вкладке «Команда» в «Целях».':'Общие цели с коллегами или семьёй, рейтинг и наставник. Раздел появится, когда вступишь в команду или создашь свою.'}</div><div class="sr" style="flex-wrap:wrap">${v?'<button class="pr" data-a="goteam">Открыть «Команду»</button>':'<button class="pr" data-a="tjoin">Вступить по коду</button><button data-a="tnew2">Создать команду</button><button data-a="minv">Пригласить наставника</button>'}</div></div>`}
act.goteam=()=>{if(!teamVis()){if(D.open)D.close();U.s='set';U.g=null;render();setTimeout(()=>{const c=gi('tmc');if(c)c.scrollIntoView({block:'start'})},30);return}act.goteam0()};
/* 26/46. закрытие месяца: перенести / выполнена / в архив — ничего не удаляется */
function st(g){if(g.arc)return'arc';if(g.paused)return'paused';if(g.type==='limit')return dn(g.end)<dn(TD())?(lcomp(g)>=100?'done':'fail'):'prog';if(pct(g)>=100)return'done';return dn(g.end)<dn(TD())?'over':'prog'}
SL.arc=['В архиве','z'];SL.over=['Срок прошёл','z'];
const mcPrev=()=>ymAdd(TD().slice(0,7),-1),mcKey=()=>'pgd.mc.'+(A&&A.user?A.user.id:'');
function mcList(){const m0=TD().slice(0,7)+'-01';return S.goals.filter(g=>g.type!=='limit'&&!g.arc&&!g.paused&&!g.done&&g.end<m0&&pct(g)<100).sort((a,b)=>a.end.localeCompare(b.end)||a.title.localeCompare(b.title))}
let MCL=[],MCS={};
function mcOpen(auto){MCL=mcList().map(g=>g.id);MCS={};if(auto)try{localStorage.setItem(mcKey(),mcPrev())}catch(e){}if(!MCL.length&&!auto){toast('Все цели прошлых месяцев закрыты');return}mcDraw()}
function mcDraw(){const pm=MNs2[+mcPrev().slice(5)-1],cm=MNs2[+TD().slice(5,7)-1],gs=MCL.map(gm).filter(Boolean),lb={mv:'Перенесена на '+cm,dn:'Отмечена выполненной',ar:'Убрана в архив'};
mo(`<b style="font-size:17px" class="dlgh" tabindex="-1" autofocus>Закрыть ${pm}</b><div class="m" style="margin:4px 0 10px">Цели прошлых месяцев без итога. Реши по каждой — ничего не удаляется.</div><div class="mcw">${gs.map(g=>{const s=MCS[g.id];
return `<div class="mcg${s?' done':''}" data-id="${esc(g.id)}"><b>${esc(g.title)}</b><small>${s&&s.k==='mv'?'новый срок — '+dDM(g.end):'срок был '+dDM(s?JSON.parse(s.b).end:g.end)} · ${Math.round(pct(g))}%</small>`+(s?`<div class="mcs"><span>✓ ${lb[s.k]}</span><button class="lk" data-a="mcu" ${ID(g)}>Вернуть</button></div>`:
`<div class="mca">${hasCp(g)?`<span class="m" style="margin:0">Копия на ${cm} уже есть</span>`:`<button data-a="mcm" ${ID(g)}>Перенести на ${cm}</button>`}<button data-a="mcd" ${ID(g)}>Выполнена</button><button data-a="mcr" ${ID(g)}>Не выполнена — в архив</button></div>`)+`</div>`}).join('')||'<div class="m">Все цели прошлых месяцев уже закрыты.</div>'}</div>
<div class="sr" style="justify-content:flex-end;margin-top:12px"><button class="pr" data-a="mcok">Готово</button></div>`)}
function mcDo(e,k,f){const g=gm(e.dataset.id);if(!g||MCS[g.id])return;MCS[g.id]={k,b:JSON.stringify(g)};f(g);hap();save();render();mcDraw()}
act.mco=()=>mcOpen(0);
act.mcm=e=>mcDo(e,'mv',g=>{g.end=eomS(TD().slice(0,7))});
act.mcd=e=>mcDo(e,'dn',g=>{g.done=true;if(g.type==='simple')g.cur=1;rec(g)});
act.mcr=e=>mcDo(e,'ar',g=>{g.arc=1;g.paused=true});
act.mcu=e=>{const g=gm(e.dataset.id),s=g&&MCS[g.id];if(!s)return;const b=JSON.parse(s.b);Object.keys(g).forEach(k=>{if(!(k in b))delete g[k]});Object.assign(g,b);delete MCS[g.id];save();render();mcDraw()};
act.mcok=()=>{const v=Object.values(MCS),c=k=>v.filter(x=>x.k===k).length;D.close();try{localStorage.setItem(mcKey(),mcPrev())}catch(e){}render();if(v.length)toast(['Перенесено: '+c('mv'),'выполнено: '+c('dn'),'в архиве: '+c('ar')].filter(x=>!/: 0$/.test(x)).join(' · '))};
{const _pz=act.pz;act.pz=e=>{const g=gm(e.dataset.id);if(g&&g.arc){delete g.arc;g.paused=false;save();render();toast('Цель возвращена из архива');return}_pz(e)}}
function mcAuto(){if(!A||!S||D.open||!['ov','gl'].includes(U.s))return;const t=TD();if(+t.slice(8)>7)return;let f;try{f=localStorage.getItem(mcKey())}catch(e){return}if(f===mcPrev()||!mcList().length)return;
try{localStorage.setItem(mcKey(),mcPrev())}catch(e){return}setTimeout(()=>{if(!D.open&&S&&['ov','gl'].includes(U.s))mcOpen(1)},700)}
/* 67/39. срок прошёл — словами и приглушённо; до срока ≤ 7 дней и прогресс < 70% — «осталось N дней» */
function lt(g){const n=left(g);if(g.type==='limit')return n<0?'период завершён':'ещё '+pl(n+1);return st(g)==='done'?'':n<0?'срок был '+dDM(g.end):n===0?'дедлайн сегодня':'осталось '+pl(n)}
const gSoon=g=>st(g)==='prog'&&g.type!=='limit'&&left(g)>=0&&left(g)<=7&&pct(g)<70;
function gRow(g){const s=st(g),p=Math.round(pct(g)),lg2=lag(g),L=left(g),sn=gSoon(g)?`<span class="gsn">${L===0?'срок сегодня':'осталось '+pl(L)}</span> · `:'';
const sm=s==='over'?`<small class="gmu">срок был ${dDM(g.end)}</small>`:s==='arc'?`<small class="gmu">в архиве · срок был ${dDM(g.end)}</small>`:s==='done'?'<small>выполнено</small>':`<small${lg2?' class="gw"':''}>${sn}${esc(val(g))}${g.type==='limit'?'':' · до '+sd(g.end)}${lg2?' · отстаёт':''}</small>`;
const q=(s==='done'&&g.type!=='simple')||s==='arc'?'':gPB(g),nx2=g.type==='steps'&&s!=='done'&&s!=='arc'?g.steps.findIndex(x=>!x.d):-1;
return `<div class="gr${s==='over'||s==='arc'?' gro':''}" data-a="open" ${ID(g)}><div class="gi"><b>${g.lvl?`<span class="lv">${LV[g.lvl]}</span>`:''}${esc(g.title)}</b>${sm}<div class="bar"><i class="${s==='done'?'d':s==='over'||s==='arc'?'mu':''}" style="width:${p}%"></i></div>${nx2>=0?`<div class="ns" data-a="n"><button class="cb" data-a="stpb" ${ID(g)} data-k="${nx2}" aria-label="Этап выполнен: ${esc(g.steps[nx2].t)}"></button><span>следующий этап: ${esc(g.steps[nx2].t)}</span></div>`:''}</div>${q}<span class="pc">${p}%</span></div>`}
function gl(){if(U.gt==='team')return team();const f=U.f,at=allTags(),td=TD(),ym=td.slice(0,7),vw=U.gv||'act',m0=ym+'-01';
const base=S.goals.filter(g=>g.type!=='limit'&&(!f.c||g.cat===f.c)&&(!f.t||(g.tags||[]).includes(f.t))&&(!f.l||(f.l==='m'?!g.lvl:g.lvl===f.l))),arc=base.filter(g=>g.arc),live=base.filter(g=>!g.arc);
const a=live.filter(g=>vw==='act'?st(g)==='prog'||(st(g)==='over'&&g.end>=m0):vw==='month'?inM(g,ym):vw==='done'?st(g)==='done':true),arL=vw==='done'||vw==='all'?arc:vw==='month'?arc.filter(g=>inM(g,ym)):[];
const cmp={end:(x,y)=>x.end.localeCompare(y.end),pct:(x,y)=>pct(x)-pct(y),prio:(x,y)=>'hml'.indexOf(x.prio)-'hml'.indexOf(y.prio)||x.end.localeCompare(y.end),ord:(x,y)=>(x.ord||0)-(y.ord||0)||x.end.localeCompare(y.end)};a.sort(cmp[f.o]||cmp.end);arL.sort(cmp.end).reverse();
const nfl=[f.c,f.t,f.l].filter(Boolean).length+(f.o&&f.o!=='end'?1:0),mcN=vw==='act'?mcList().length:0;
let h=hd('Цели','<button class="pr" data-a="new" aria-label="Новая цель" title="Новая цель">+</button>')+gtabs()+`<div class="chipx">${[['act','Активные'],['month',MN[+ym.slice(5)-1]],['done','Выполненные'],['all','Все']].map(([k,t])=>`<button data-a="gv" data-k="${k}" class="${vw===k?'on':''}">${t}</button>`).join('')}<button data-a="gfo" class="${U.fo||nfl?'on':''}">⚙ Фильтры${nfl?' · '+nfl:''}</button></div>`;
if(U.fo)h+=`<div class="fl"><select data-ch="f" data-f="c" aria-label="Категория"><option value="">Все категории</option>${CATS.map(c=>`<option ${c===f.c?'selected':''}>${c}</option>`).join('')}</select><select data-ch="f" data-f="l" aria-label="Уровень">${[['','Все уровни'],['y','Годовые'],['q','Квартальные'],['m','Месячные']].map(([k,t])=>`<option value="${k}" ${k===(f.l||'')?'selected':''}>${t}</option>`).join('')}</select><select data-ch="f" data-f="o" aria-label="Сортировка">${[['end','Сначала ближайший дедлайн'],['pct','Сначала меньший %'],['prio','Сначала высокий приоритет'],['ord','Мой порядок (перетаскивание)']].map(([k,t])=>`<option value="${k}" ${k===f.o?'selected':''}>${t}</option>`).join('')}</select>${at.length?`<select data-ch="f" data-f="t" aria-label="Тег"><option value="">Все теги</option>${at.map(x=>`<option ${x===f.t?'selected':''}>${esc(x)}</option>`).join('')}</select>`:''}</div>${nfl?'<div class="sr" style="margin:-4px 0 10px"><button data-a="gfr" style="font-size:13px;padding:4px 12px">Сбросить фильтры</button></div>':''}`;
if(mcN)h+=`<div class="cd mcc"><div class="row" style="align-items:center"><div style="flex:1;min-width:0"><b>Не закрыт ${MNs2[+mcPrev().slice(5)-1]}</b><div class="m" style="margin:2px 0 0">${pln(mcN,'цель','цели','целей')} без итога — перенеси, отметь выполненной или убери в архив</div></div><button class="pr" data-a="mco">Закрыть ${MNs2[+mcPrev().slice(5)-1]}</button></div></div>`;
const arcH=arL.length?`<details class="cd gar"><summary><b>🗄 Архив (${arL.length})</b></summary><div class="m" style="margin:6px 0 2px">Не выполненные цели прошлых месяцев. Открой цель, чтобы вернуть её из архива.</div>${arL.map(gRow).join('')}</details>`:'';
if(!a.length)return h+`<div class="cd m">${vw==='done'?'Выполненных целей пока нет.':vw==='act'?(mcN?'Активных целей в этом месяце нет.':'Активных целей нет.'):'Целей нет.'}<div class="q"><button class="pr" data-a="new">+ Новая цель</button></div></div>`+arcH;
if(f.o==='ord')return h+'<div class="m">Перетаскивай цели за значок ⠿</div>'+`<div data-dg="goals">${a.map(g=>card(g,1)).join('')}</div>`+arcH;
const dn2=vw==='done'?[]:a.filter(g=>st(g)==='done');if(dn2.length)a.splice(0,a.length,...a.filter(g=>!dn2.includes(g)));const yq=a.filter(g=>g.lvl),mo2=a.filter(g=>!g.lvl);
if(yq.length)h+=`<h2>Год и квартал</h2><div class="cd">${yq.map(gRow).join('')}</div>`;
if(mo2.length)h+=`${yq.length?'<h2>Месяц и свои сроки</h2>':''}<div class="cd">${mo2.map(gRow).join('')}</div>`;
if(dn2.length)h+=`<details class="cd"><summary><b>✅ Выполненные (${dn2.length})</b></summary>${dn2.map(gRow).join('')}</details>`;
return h+arcH}
/* 33. «Клиенты» без клиентов — один экран */
function crmScr(){crm();if(!S.clients.length&&!(S.sales||[]).length&&!S.days.some(x=>x&&x.kp))return hd('Клиенты')+`<div class="cd cle"><b>Здесь будет твоя база клиентов</b><div class="m" style="margin:6px 0 14px">Клиенты и их подписки, следующий шаг по каждому, продления, оплаты и показатели звонков — в одном месте. Добавь первого клиента или загрузи базу из файла.</div><div class="sr" style="flex-wrap:wrap;gap:8px"><button class="pr" data-a="cnew">+ Добавить клиента</button><button data-a="cimp">Импорт</button></div></div>`;return crmScr0()}
/* хуки после отрисовки: миграция меню, проверка команды, закрытие месяца */
let P27M=0;
function p27Hook(){if(!S)return;if(!P27M&&S.prefs){P27M=1;const n=upf().nav;if(Array.isArray(n)&&n.some(k=>!SEC[k])){const a=n.filter(k=>SEC[k]);setTimeout(()=>pfSet('nav',a.length?a:null),0)}}if(A){tmChk();mcAuto()}}
function chFix(){chFix0();try{p27Hook()}catch(e){}try{p28Hook()}catch(e){}}
