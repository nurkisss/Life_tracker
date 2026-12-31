/* ===== p21: привычки отдельно, умный ввод, меню, расписание дня, проверка напоминаний ===== */
const isHab=t=>!!t&&(!!t.lim||t.hab===1||(t.hab!==0&&t.rep!=='once'&&!t.cl));
const p30=t=>{const td=TD();let a=0,b=0;for(let i=0;i<30;i++){const d=addD(td,-i);if(d<t.date)break;if(!occ(t,d))continue;if(d===td&&!tdn(t,d))continue;a++;if(tdn(t,d))b++}return a?Math.round(b/a*100):null};
function hbCells(t,w0,td){const one=!t.lim&&(t.target||1)===1;return WD.map((_,i)=>{const d=addD(w0,i),on=occ(t,d)&&d>=t.date,ok=on&&tdn(t,d),fut=d>td,cls=!on?'off':ok?'dn':fut?'fu':FZ(d)?'fz':d===td?'nw':'ms';
return `<button class="hc ${cls}" ${on&&!fut&&one?`data-a="tcb" data-id="${esc(t.id)}" data-d="${d}"`:'disabled'} aria-label="${fd(d)}: ${!on?'не по плану':ok?'сделано':fut?'впереди':FZ(d)?'заморожено':'не отмечено'}">${ok?'✓':FZ(d)&&on&&!ok?'❄':''}</button>`}).join('')}
const HBT=[['💧 Вода 8 стаканов',{title:'Вода',rep:'daily',target:8}],['🏋 Зал пн, ср, пт',{title:'Зал',rep:'weekly',days:[0,2,4],time:'19:00'}],['📖 Чтение 20 минут',{title:'Чтение 20 минут',rep:'daily',time:'21:30',dur:30}],['🇬🇧 Английский',{title:'Английский',rep:'daily',time:'08:00',dur:30}],['🚶 10 000 шагов',{title:'10 000 шагов',rep:'daily'}],['😴 Лечь до 23:30',{title:'Лечь спать до 23:30',rep:'daily',time:'23:00'}]];
function hbToday(){const td=TD(),H=S.tasks.filter(t=>isHab(t)&&!t.lim&&occ(t,td)).sort(tsort);if(!H.length)return'';const n=H.filter(t=>tdn(t,td)).length;
return `<div class="cd"><div class="ch2"><b>Привычки</b><span>${n} из ${H.length}</span></div>${H.map(t=>trow2(t,td)).join('')}<div class="sr" style="justify-content:flex-end;margin:4px 0 0"><button class="lk" data-a="go" data-k="hb">Все привычки →</button></div></div>`}
function hbLink(d){const H=S.tasks.filter(t=>isHab(t)&&!t.lim&&occ(t,d));if(!H.length)return'';const n=H.filter(t=>tdn(t,d)).length;
return `<div class="cd hbl" data-a="go" data-k="hb"><span>🔁 Привычки ${d===TD()?'сегодня':'в этот день'}: <b>${n} из ${H.length}</b></span><span class="m" style="margin:0">Открыть ›</span></div>`}
/* расписание на сегодня: события и дела со временем по порядку */
/* нижнее меню: готовые варианты и «Ещё» по группам */
const NAVP=[['main','Основное',['ov','gl','cl','fin']],['work','Работа',['ov','tk','hb','cl','fin']],['pers','Личное',['ov','tk','hb','gl','fin']],['plan','Расписание',['ov','cal','tk','hb','gl']]];
const navPick=(cmp)=>`<div class="npg${cmp?' cmp':''}">${NAVP.map(([k,n,a])=>{const on=navKeys().join()===a.join();return `<button class="npc${on?' on':''}" data-a="navp" data-k="${k}"><b>${n}${on?' ✓':''}</b><span class="npi">${a.map(x=>ICN[x]).join('')}</span><small>${a.map(x=>SEC[x][2]).join(' · ')}</small></button>`}).join('')}</div>`;
const MGR=[['План',['tk','hb','cal','rem']],['Работа',['cl']],['Цели и итоги',['gl','rp','mrep','team']],['Деньги',['fin']],['Система',['set']]];
/* ===== умный ввод: голос и текст ===== */
const NW={'ноль':0,'один':1,'одна':1,'одну':1,'два':2,'две':2,'три':3,'четыре':4,'пять':5,'шесть':6,'семь':7,'восемь':8,'девять':9,'десять':10,'одиннадцать':11,'двенадцать':12,'тринадцать':13,'четырнадцать':14,'пятнадцать':15,'шестнадцать':16,'семнадцать':17,'восемнадцать':18,'девятнадцать':19,'двадцать':20,'тридцать':30,'сорок':40,'пятьдесят':50};
const WDACC=[['понедельник\\S*','понедельник'],['вторник\\S*','вторник'],['сред\\S*','среду'],['четверг\\S*','четверг'],['пятниц\\S*','пятницу'],['суббот\\S*','субботу'],['воскресень\\S*','воскресенье']],WDS=['пн','вт','ср','чт','пт','сб','вс'];
function smNorm(v){let s=' '+String(v).replace(/[–—]/g,'-').replace(/\s+/g,' ').trim()+' ';const R=(re,f)=>{s=s.replace(re,f)};
R(/\s(двадцать|тридцать|сорок|пятьдесят)\s(один|одна|два|две|три|четыре|пять|шесть|семь|восемь|девять)(?=[\s,.])/gi,(m,a,b)=>' '+(NW[a.toLowerCase()]+NW[b.toLowerCase()]));
R(new RegExp('\\s('+Object.keys(NW).join('|')+')(?=[\\s,.])','gi'),(m,a)=>' '+NW[a.toLowerCase()]);
R(/\sполчаса(?=[\s,.])/gi,' 30 минут');R(/\sполтора\s+часа(?=[\s,.])/gi,' 90 минут');R(/\s(через|на|за)\s+час(?=[\s,.])/gi,' $1 1 час');
R(/\s(в|к|с|до)\s+(\d{1,2})\s+(\d{2})(?=[\s,.])/gi,' $1 $2:$3');
R(/\s(\d{1,2})(?::(\d\d))?\s+час\S*\s+(утра|дня|вечера|ночи)/gi,(m,h,mi,p)=>' '+h+(mi?':'+mi:'')+' '+p);
R(/\sв\s+полдень(?=[\s,.])/gi,' в 12:00');R(/\sв\s+полночь(?=[\s,.])/gi,' в 23:59');R(/\sв\s+обед(?=[\s,.])/gi,' в 13:00');
for(const[w,p]of[['утром','утра'],['дн[её]м','дня'],['вечером','вечера'],['ночью','ночи']]){R(new RegExp('\\s'+w+'\\s+(?:в|к)\\s+(\\d{1,2})(?::(\\d\\d))?(?=[\\s,.])','gi'),(m,h,mi)=>' в '+h+(mi?':'+mi:'')+' '+p);R(new RegExp('\\s(?:в|к)\\s+(\\d{1,2})(?::(\\d\\d))?\\s+'+w+'(?=[\\s,.])','gi'),(m,h,mi)=>' в '+h+(mi?':'+mi:'')+' '+p)}
R(/\s(?:каждое утро|по утрам)(?=[\s,.])/gi,' каждый день в 9 утра');R(/\s(?:каждый вечер|по вечерам)(?=[\s,.])/gi,' каждый день в 19:00');
R(/\sутром(?=[\s,.])/gi,' в 9 утра');R(/\sдн[её]м(?=[\s,.])/gi,' в 13:00');R(/\sвечером(?=[\s,.])/gi,' в 19:00');R(/\sночью(?=[\s,.])/gi,' в 23:00');
R(/\sчерез\s+день(?=[\s,.])/gi,' каждые 2 дня');R(/\sпо\s+выходным(?=[\s,.])/gi,' по сб и вс');R(/\sпо\s+будням(?=[\s,.])/gi,' по будням');R(/\sна\s+выходных(?=[\s,.])/gi,' в субботу');
R(/\s(?:в\s+)?следующ\S+\s+/gi,' в ');
const SH=[['понедельник(?:а|у|ам|и)?','пн'],['вторник(?:а|у|ам|и)?','вт'],['сред(?:а|у|е|ам|ы)','ср'],['четверг(?:а|у|ам|и)?','чт'],['пятниц(?:а|у|е|ам|ы)','пт'],['суббот(?:а|у|е|ам|ы)','сб'],['воскресень(?:е|я|ю|ям)','вс']];R(/\sв\s+в\s+/gi,' в ');
for(const[re,acc]of WDACC){R(new RegExp('\\s(?:до|к|ко)\\s+'+re+'(?=[\\s,.])','gi'),' в '+acc)}
for(const[re,sh]of SH){R(new RegExp('(\\s)'+re+'(?=[\\s,.])','gi'),'$1'+sh)}
return s}
const RMN2=v=>{const L=[5,15,30,60];return L.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a)},DURS=[15,30,45,60,90,120,180],snapDur=v=>DURS.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
function smTask0(text,base){let s=smNorm(text);const X={},cut=re=>{const m=s.match(re);if(m)s=s.replace(m[0],' ');return m};let m;
s=s.replace(/^\s*(напомни(?:те)?|напоминай|поставь|добавь|создай|запиши|запланируй)(?:\s+мне)?(?:\s+(задачу|привычку|напоминание|событие|встречу))?\s*:?\s+/i,(m0,v,k)=>{if(k&&/привычк/i.test(k))X.hab=1;else if(k&&/задач/i.test(k))X.hab=0;if(k&&/событи/i.test(k))X.ev=1;if(/^напомин|^напомни/i.test(v))X.rmd=0;return ' '});
if(cut(/^\s*привычк[аиу]\s*:?\s+/i))X.hab=1;else if(cut(/^\s*задач[аиу]\s*:?\s+/i))X.hab=0;else if(cut(/^\s*событие\s*:?\s+/i))X.ev=1;
if(cut(/\s(?:в|на)\s+календар\S*(?=[\s,.]|$)/i))X.ev=1;if(cut(/\sкак\s+привычк\S*(?=[\s,.]|$)/i))X.hab=1;
if((m=cut(/\s(?:и\s+)?напомн\S*(?:\s+мне)?\s+за\s+(\d{1,3})\s*(мин\S*|час\S*|ч)(?=[\s,.]|$)/i)))X.rmd=RMN2(+m[1]*(/^ч/i.test(m[2])?60:1));
else if((m=cut(/\sза\s+(\d{1,3})\s*(мин\S*|час\S*|ч)\s+(?:до|напомн\S*)(?=[\s,.]|$)/i)))X.rmd=RMN2(+m[1]*(/^ч/i.test(m[2])?60:1));
if(cut(/\s(?:без\s+напоминани\S*|не\s+напоминай)(?=[\s,.]|$)/i))X.rmd=-1;
if(cut(/\s(?:напомин\S*|напомни)\s+умно(?=[\s,.]|$)|\sумно\s+напомин\S*(?=[\s,.]|$)/i))X.rmd=-2;
if(cut(/\s(?:и\s+)?напомни(?:те)?(?:\s+мне)?(?=[\s,.]|$)/i)&&X.rmd==null)X.rmd=0;
if((m=cut(/\sчерез\s+(\d{1,3})\s*(мин\S*|час\S*|ч)(?=[\s,.]|$)/i))){const a=nowM()+ +m[1]*(/^ч/i.test(m[2])?60:1);if(a<1440){X.time=m2hm(Math.ceil(a/5)*5%1440);X.date=TD()}}
if((m=cut(/\sс\s+(\d{1,2})(?::(\d\d))?\s+до\s+(\d{1,2})(?::(\d\d))?(?:\s+(утра|дня|вечера|ночи))?(?=[\s,.]|$)/i))){let h1=+m[1],h2=+m[3];const pm=/дня|вечера/i.test(m[5]||'');if(pm){if(h1<12)h1+=12;if(h2<12)h2+=12}if(h2<=h1&&h2<12)h2+=12;if(h1<24&&h2<24){X.t1=pd(h1)+':'+(m[2]||'00');X.t2=pd(h2)+':'+(m[4]||'00')}}
if((m=cut(/\s(?:на|в\s+течение|длительностью|займ\S+)\s+(\d{1,3})\s*(мин\S*|час\S*|ч)(?=[\s,.]|$)/i)))X.dur=snapDur(+m[1]*(/^ч/i.test(m[2])?60:1));
if((m=cut(/\s(\d{1,3})\s+раз[а]?\s+в\s+день(?=[\s,.]|$)/i))){X.target=Math.max(1,Math.min(999,+m[1]));X.daily=1}
if((m=cut(/\s(?:тег|метка|с\s+тегом|в\s+раздел)\s+([\p{L}\d_-]+)/iu)))X.tags=[m[1].toLowerCase()];
if((m=s.match(/\s(?:к|для|в|по|на)?\s*цел[ьиюяе]\S*\s+«?([^\s»,.]+(?:\s+[^\s»,.]+){0,3})/i))){const ws=m[1].split(/\s+/),pre=m[0].slice(0,m[0].indexOf(m[1])),GS=S.goals.filter(g=>g.type!=='limit');for(let k=ws.length;k>=1;k--){const st2=QA.stems(ws.slice(0,k).join(' ')),sc=g=>{const h=g.title.toLowerCase();return st2.filter(x=>h.includes(x)).length*10+(g.start<=TD()&&g.end>=TD()?2:0)+(pct(g)<100?1:0)},g=st2.length?GS.filter(g=>QA.match(g.title,st2)).sort((a,b)=>sc(b)-sc(a)):[];if(g.length){X.goal=g[0].id;s=s.replace(pre+ws.slice(0,k).join(' '),' ').replace(/[«»]/g,' ');break}}}
const W='(понедельник\\S*|вторник\\S*|сред\\S*|четверг\\S*|пятниц\\S*|суббот\\S*|воскресень\\S*|пн|вт|ср|чт|пт|сб|вс)';
if((m=cut(new RegExp('\\sкаждые\\s+(\\d{1,2})\\s+недел\\S*(?:\\s+(?:в|во|по))?\\s+'+W+'((?:\\s*(?:,|и)\\s*'+W+')*)(?=[\\s,.]|$)','i')))){X.n=Math.max(1,+m[1]);s=' по '+m[2]+(m[3]||'')+' '+s}
else if((m=cut(new RegExp('\\s(?:каждую\\s+неделю|раз\\s+в\\s+неделю|еженедельно)(?:\\s+(?:в|во|по))?\\s+'+W+'(?=[\\s,.]|$)','i'))))s=' по '+m[1]+' '+s;
else if((m=cut(/\s(?:каждую\s+неделю|раз\s+в\s+неделю|еженедельно)(?=[\s,.]|$)/i)))s=' по '+WDS[wdOf(base)]+' '+s;
if((m=cut(/\s(?:каждый\s+месяц|ежемесячно|раз\s+в\s+месяц)(?:\s+(\d{1,2})(?:-?го)?(?:\s+числа)?)?(?=[\s,.]|$)/i))||(m=cut(/\s(\d{1,2})(?:-?го)?\s+числа(?:\s+каждого\s+месяца)?(?=[\s,.]|$)/i))){const day=+(m[1]||+base.slice(8));if(day>=1&&day<=31){X.rep='monthly';let c=base.slice(0,8)+pd(Math.min(day,28));if(day>28){const y=+base.slice(0,4),mo=+base.slice(5,7),dim=new Date(y,mo,0).getDate();c=base.slice(0,8)+pd(Math.min(day,dim))}if(c<TD())c=addM(c,1);X.date=c}}
const t=QA.task(s,base);
if(X.rep){t.rep=X.rep;t.date=X.date;t.days=[]}else if(X.date&&t.rep==='once')t.date=X.date;
if(X.n&&t.rep==='weekly')t.n=X.n;if(X.daily&&t.rep==='once'){t.rep='daily';t.date=t.date<TD()?TD():t.date}if(X.target)t.target=X.target;
if(X.time)t.time=X.time;if(X.t1){t.time=X.t1;const d2=hm2m(X.t2)-hm2m(X.t1);if(!X.ev&&d2>0)t.dur=snapDur(d2)}if(X.dur)t.dur=X.dur;
if(X.rmd!=null)t.rmd=X.rmd;if(X.goal)t.goal=X.goal;if(X.tags)t.tags=[...new Set([...(t.tags||[]),...X.tags])];
if(X.hab!=null&&t.rep!=='once')t.hab=X.hab;else if(X.hab===1&&t.rep==='once'){t.rep='daily';t.hab=1}
t.title=t.title.replace(/\s+(в|во|на|к|до|с|и|для|по)$/i,'').trim();t.title=t.title.charAt(0).toUpperCase()+t.title.slice(1);
if(X.ev)t._ev={t1:X.t1||t.time||'',t2:X.t2||(t.time?m2hm(Math.min(hm2m(t.time)+(X.dur||60),1439)):'')};
return t}
const smDesc=n2=>[n2.rep==='once'?whenS(n2):repS(n2),n2.time?'в '+tSlots(n2).join(' и '):'',n2.dur?'⏱ '+fmtM(n2.dur):'',n2.time?((n2.rmd||0)===-1?'🔕 без напоминания':(n2.rmd||0)===-2?'🧠 умное напоминание':'🔔 '+RMN(n2.rmd||0).toLowerCase()):'',(n2.target||1)>1&&!(n2.times||[]).length?n2.target+' раз в день':'',n2.goal&&gm(n2.goal)?'🎯 '+esc(gm(n2.goal).title):'',n2.prio==='h'?'‼ важно':'',n2.tags?'#'+n2.tags.map(esc).join(' #'):''].filter(Boolean).join(' · ');
let QAP=null;
Object.assign(act,{
qaedit(){const i=gi('qa'),v=i?i.value.trim():'';if(!v)return;const p=qaPlan(v);if(!p)return;
if(p.draft){mo(tfrm(null,{...p.draft,_why:v}));ttg();return}
if(p.evd){const e=p.evd;evForm(null,e.date);gi('evt').value=e.title;if(e.t1)gi('ev1').value=e.t1;if(e.t2)gi('ev2').value=e.t2;const b=document.createElement('div');b.className='qwhy';b.textContent='🎤 «'+v+'»';const t0=D.querySelector('b');if(t0)t0.after(b);if(i)i.value='';return}
if(p.pick){act.qago();return}if(!p.run){toast(p.d.replace(/<[^>]+>/g,''));return}
QAP=p;mo(`<b style="font-size:17px">Я понял так</b><div class="qwhy">🎤 «${esc(v)}»</div><div style="margin:12px 0;font-size:15px">${p.d}</div><div class="sr" style="justify-content:space-between;margin-top:12px"><button data-a="qafix">✎ Исправить текст</button><div class="sr"><button data-a="cx">Отмена</button><button class="pr" data-a="qaok">Сохранить</button></div></div>`)},
qaok(){D.close();const i=gi('qa');if(i)i.value='';U.qh=0;if(QAP&&QAP.run)qaDo(QAP.run);QAP=null},
qafix(){D.close();const i=gi('qa');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},
qamic(e){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return toast('Голосовой ввод недоступен в этом браузере');if(QREC){try{QREC.stop()}catch(x){}return}
try{const r=new R();QREC=r;r.lang='ru-RU';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;let fin='';const i=gi('qa'),h=gi('qh');e.classList.add('rec');if(h)h.innerHTML='🎤 Слушаю… Скажи, что сделать, когда и как часто. Например: «каждый понедельник и среду в 7 утра зал, напомни за 15 минут»';
r.onresult=ev=>{let it='';for(let k=ev.resultIndex;k<ev.results.length;k++){const x=ev.results[k];if(x.isFinal)fin+=x[0].transcript;else it+=x[0].transcript}if(i)i.value=(fin+it).trim()};
r.onerror=ev=>{QREC=null;e.classList.remove('rec');toast(ev&&ev.error==='not-allowed'?'Разреши доступ к микрофону в настройках браузера':ev&&ev.error==='no-speech'?'Ничего не услышал — попробуй ещё раз':'Не расслышал — попробуй ещё раз')};
r.onend=()=>{QREC=null;e.classList.remove('rec');const v=i?i.value.trim():'';if(v)act.qaedit();else if(h)h.innerHTML=''};r.start()}catch(x){QREC=null;e.classList.remove('rec');toast('Голосовой ввод недоступен в этом браузере')}},
hnew(){mo(tfrm(null,{title:'',rep:'daily',date:TD(),days:[],goal:'',hab:1}));ttg()},
lnew(){mo(tfrm(null,{title:'',rep:'daily',date:TD(),days:[],goal:'',lim:{max:'',per:'d'}}));ttg()},
htpl(e){const x=HBT[+e.dataset.k];mo(tfrm(null,{date:TD(),days:[],goal:'',...x[1],hab:1}));ttg()},
tsched(){const d=U.s==='tk'&&U.td?U.td:TD();U.s='cal';U.cv='d';U.cd=d;U.ym=d.slice(0,7);U.g=null;render();scrollTo(0,0)},
navp(e){const p=NAVP.find(x=>x[0]===e.dataset.k);if(!p)return;pfSet('nav',p[2]);try{localStorage.setItem('pgd.np','1')}catch(x){}render();toast('Меню: «'+p[1]+'». Поменять можно в Настройках')},
npx(){try{localStorage.setItem('pgd.np','1')}catch(x){}render()},
async rdiag(e){if(!A)return toast('Сначала войди в аккаунт');if(e)e.disabled=true;RDG={st:'…'};render();try{if(A.expires_at-Date.now()/1000<60)await refresh();const r=await fetch(TGU+'?diag=1',{method:'POST',headers:{Authorization:'Bearer '+A.access_token,apikey:SB.k}});const j=await r.json().catch(()=>null);RDG=r.ok&&j&&j.ok?{st:'ok',j}:{st:'old'}}catch(x){RDG={st:'net'}}render()}});
let QREC=null,RDG=null;
/* проверка напоминаний: что работает, что нет — простыми словами */
function remDiag(){const td=TD(),p=upf(),ch=p.ch||'both',noT=S.tasks.filter(t=>!t.lim&&occ(t,td)&&!tdn(t,td)&&!t.time).length,yesT=S.tasks.filter(t=>!t.lim&&t.time&&occ(t,td)&&(t.rmd||0)!==-1).length;
const row=(ok,t,m)=>`<div class="dgr"><span class="dot ${ok===true?'ok':ok===false?'er':'wr'}"></span><div><b>${t}</b>${m?`<small>${m}</small>`:''}</div></div>`;
let o='';
o+=row(PST.st==='on'?true:PST.st==='?'?null:false,PST.st==='on'?'Это устройство получает уведомления':'Это устройство не подписано на уведомления',PST.st==='on'?'':'Нажми «Включить уведомления» выше. На iPhone — только из приложения на экране «Домой».');
o+=row(yesT>0?true:null,yesT?`Сегодня напомню о ${yesT} ${yesT===1?'деле':'делах'} со временем`:'Сегодня нет дел со временем',noT?`Ещё ${noT} ${noT===1?'дело':'дел'} без времени — о них напоминаний не будет, только в утренней и вечерней сводке. Поставь время, если нужно напоминание.`:'');
if(p.pause&&td<=p.pause)o+=row(false,'Напоминания на паузе до '+fd(p.pause),'Сними паузу в настройках уведомлений выше.');
if(RDG&&RDG.st==='…')o+=row(null,'Проверяю сервер…','');
else if(RDG&&RDG.st==='ok'){const j=RDG.j,ago=j.lastTick?Math.round((Date.now()-Date.parse(j.lastTick))/60000):null;
o+=row(ago!=null&&ago<=15,ago==null?'Сервер напоминаний ещё ни разу не запускался':ago<=15?'Сервер напоминаний работает (проверял '+(ago<1?'только что':ago+' мин назад')+')':'Сервер напоминаний давно не запускался — '+(ago<120?ago+' мин':Math.round(ago/60)+' ч')+' назад',ago!=null&&ago<=15?'':'Расписание в Supabase не срабатывает. Нужно заново выполнить bot-setup.sql (шаг с pg_cron) — смотри инструкцию.');
o+=row(j.devices>0,'Устройств с уведомлениями на аккаунте: '+j.devices,j.devices?'':'Включи уведомления хотя бы на одном устройстве.');
o+=row(null,'За последние сутки отправлено: '+j.sent24,j.sent24?'':'Если сегодня были дела со временем, а здесь 0 — пришли мне скриншот этой карточки.');
if(j.tz&&j.tz!==Intl.DateTimeFormat().resolvedOptions().timeZone)o+=row(false,'Часовой пояс сервера: '+j.tz,'А у телефона: '+Intl.DateTimeFormat().resolvedOptions().timeZone+'. Выключи и снова включи уведомления, чтобы обновить.')}
else if(RDG&&RDG.st==='old')o+=row(false,'Сервер не ответил на проверку','Скорее всего, код бота не обновлён. Обнови функцию tg-bot (файл bot-index.txt) — шаг 2 инструкции.');
else if(RDG&&RDG.st==='net')o+=row(false,'Нет связи с сервером','Проверь интернет и попробуй ещё раз.');
return `<div class="cd" id="rdgc"><div class="ch2"><b>Проверка напоминаний</b><button data-a="rdiag">${RDG?'Проверить снова':'Проверить'}</button></div>${o}</div>`}
/* ===== p22: напоминания, которые работают: настойчивость, «зачем», звук, будильник в приложении ===== */
const SNDS=[['alarm','⏰ Будильник'],['bell','🔔 Колокольчик'],['gong','🥁 Гонг'],['off','🔇 Без звука']],NAGS=[['off','Один раз'],['soft','3 раза, каждые 10 мин'],['hard','Пока не отмечу']];
const nagCfg=()=>({off:{n:0,step:10},soft:{n:3,step:10},hard:{n:60,step:15}})[upf().nag||'soft'];
let SNDA=null;
function sndPlay(k,times=2){k=k||upf().snd||'alarm';if(k==='off')return;try{if(SNDA){SNDA.pause()}const a=new Audio('sounds/'+k+'.mp3');SNDA=a;let n=0;a.onended=()=>{if(++n<times&&SNDA===a){a.currentTime=0;a.play().catch(()=>{})}};a.play().catch(()=>{})}catch(x){}}
const sndStop=()=>{try{if(SNDA){SNDA.pause();SNDA=null}}catch(x){}};
function remStyle(){const p=upf(),ng=p.nag||'soft',sn=p.snd||'alarm';
return `<div class="cd">${qhR('Как напоминать',(ng==='off'?'Одно напоминание — и всё.':ng==='soft'?'Через 10, 20 и 30 минут, каждый раз настойчивее. С кнопкой «Не сегодня», чтобы остановить.':'Каждые 15 минут до 23:30, пока не нажмёшь «Сделано» или «Не сегодня».')+' В напоминании покажу «зачем» и серию 🔥 — заполни поле «Зачем» в задаче.','qhnag')}
<div class="f">Если не отметил дело — напомнить ещё</div><div class="seg">${NAGS.map(([k,l])=>`<button data-a="nagset" data-k="${k}" class="${ng===k?'on':''}">${l}</button>`).join('')}</div>
<div class="f" style="margin-top:12px">Звук, когда приложение открыто</div><div class="chips">${SNDS.map(([k,l])=>`<button data-a="sndset" data-k="${k}" class="${sn===k?'on':''}">${l}</button>`).join('')}</div><div class="m snl">${SND87}</div>
<details class="adv" style="margin-top:10px"><summary>🔊 Свой звук на телефоне — чтобы узнавать напоминание, не глядя</summary>
<div class="m" style="margin:8px 0 4px"><b>Android, уведомления приложения.</b> Скачай мелодию ниже. Настройки телефона → Приложения → «Цели» (или Chrome) → Уведомления → выбери канал с сайтом → Звук → выбери файл.</div>
<div class="m" style="margin:8px 0 4px"><b>iPhone.</b> Apple не даёт веб-приложениям свой звук — будет стандартный звук уведомлений.</div>
<div class="sr" style="flex-wrap:wrap;margin-top:6px">${SNDS.slice(0,3).map(([k,l])=>`<a class="btnl" style="background:var(--sf2);color:var(--tx)" href="sounds/${k}.mp3" download="${k}.mp3">⬇ ${l}</a>`).join('')}</div></details></div>`}
/* будильник в приложении: когда оно открыто, напоминание всплывает на весь экран со звуком */
const ALK='pgd.fired',alGet=()=>{try{const o=JSON.parse(localStorage.getItem(ALK)||'{}');return o.d===TD()?o:{d:TD(),k:[],z:{}}}catch(x){return{d:TD(),k:[],z:{}}}},alSet=o=>{try{localStorage.setItem(ALK,JSON.stringify(o))}catch(x){}};
let ALQ=[],ALON=null;
function alScan(){if(!S||document.visibilityState!=='visible')return;const td=TD(),nm=nowM(),o=alGet(),nc=nagCfg(),W=3,due=[];
for(const t of S.tasks){if(t.lim||!t.time||!occ(t,td)||tdn(t,td)||t.sk===td||(t.rmd||0)===-1)continue;const sl=tSlots(t),c=sl.length>1?tcnt(t,td):0;
sl.forEach((tm,i)=>{if(sl.length>1&&c>i)return;const b=hm2m(tm),first=b-((t.rmd||0)>0?t.rmd:0),P=i?'#'+i:'',pts=[[first,0]];
if(i===c)for(let k=1;k<=nc.n;k++){const at=b+k*nc.step;if(at>=23*60+30||(sl[i+1]&&at>=hm2m(sl[i+1])))break;pts.push([at,k])}
for(const[at,k]of pts){const key=t.id+P+'|'+k;if(nm>=at&&nm<at+W&&!o.k.includes(key)){due.push({t,k,key,last:k&&k===pts[pts.length-1][1]});break}}});
const z=o.z[t.id];if(z&&nm>=z&&!o.k.includes(t.id+'|z'+z)){due.push({t,k:1,key:t.id+'|z'+z})}}
for(const r of S.rems||[]){if(r.off||!occ(r,td))continue;const tt=r.tid&&tkm(r.tid);if(r.tid&&(!tt||tdn(tt,td)||tt.sk===td))continue;for(const tm of rmTimes(r)){const at=hm2m(tm),key='r'+r.id+'|'+tm;if(nm>=at&&nm<at+W&&!o.k.includes(key))due.push({r,tm,key})}}
if(!due.length)return;o.k.push(...due.map(x=>x.key));alSet(o);for(const x of due)if(!ALQ.some(y=>y.key===x.key))ALQ.push(x);alNext()}
function alNext(){if(ALON||!ALQ.length)return;const x=ALQ.shift();ALON=x;const t=x.t,td=TD();let ttl,sub,why='',sk=0;
if(t){sk=t.rep!=='once'?stk(t):0;ttl=x.k?(x.last?'🔥 Последнее напоминание':x.k===1?'⏳ Ещё не отмечено':'‼️ Всё ещё ждёт'):'⏰ Пора';sub=t.title;why=[t.why?'Зачем: '+t.why:'',sk>=2?'🔥 Серия '+pl(sk)+' — не прерывай':'',!t.why&&sk<2&&x.k?['Сделай хотя бы 5 минут — это лучше, чем ноль.','Начни с самого маленького шага прямо сейчас.','Через час будешь рад, что сделал.'][(x.k-1)%3]:''].filter(Boolean).join('<br>')}
else{ttl='🔔 Напоминание';sub=x.r.title;why=esc(x.r.body||'')}
const el=document.createElement('div');el.id='alm';el.setAttribute('role','alertdialog');el.setAttribute('aria-label',ttl+': '+sub);
el.innerHTML=`<div class="alb"><div class="alt">${ttl}</div><div class="als">${esc(sub)}</div>${t&&t.time?`<div class="alm2">${t.time}${t.dur?' · '+fmtM(t.dur):''}</div>`:''}${why?`<div class="alw">${t?esc(why).replace(/&lt;br&gt;/g,'<br>'):why}</div>`:''}
<div class="ala">${t?`<button class="pr" data-a="aldone">✓ Сделал</button><button data-a="alsnz">⏰ Через 10 минут</button><button data-a="alskip">🙅 Не сегодня</button>`:`<button class="pr" data-a="alok">Понял</button>`}</div></div>`;
document.body.appendChild(el);sndPlay(null,x.k>=2?3:2);try{navigator.vibrate&&navigator.vibrate([400,150,400,150,800])}catch(e){}}
function alClose(msg){sndStop();const el=gi('alm');if(el)el.remove();ALON=null;if(msg)toast(msg);setTimeout(alNext,400)}
Object.assign(act,{
nagset(e){pfSet('nag',e.dataset.k==='soft'?null:e.dataset.k);render()},
sndset(e){pfSet('snd',e.dataset.k==='alarm'?null:e.dataset.k);render();sndPlay(e.dataset.k,1)},
hbeset(e){pfSet('hbe',e.checked?null:0);render()},
aldone(){const x=ALON;if(x&&x.t){const t=x.t,td=TD();if(!tdn(t,td)){if((t.target||1)>1)t.done[td]=(+t.done[td]||0)+1;else t.done[td]=1;tAt(t,td);tgRec(t);hap();save();render();if(tdn(t,td))allDone(td)}}alClose('Отмечено ✓')},
alsnz(){const x=ALON;if(x&&x.t){const o=alGet();o.z[x.t.id]=nowM()+10;alSet(o)}alClose('Напомню через 10 минут')},
alskip(){const x=ALON;if(x&&x.t){x.t.sk=TD();save();render()}alClose('Ок, сегодня больше не напомню')},
alok(){alClose()}});
document.addEventListener('change',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.ch==='hbt'&&HM.test(t.value)){pfSet('hbt',t.value==='20:00'?null:t.value)}});
setInterval(alScan,20000);document.addEventListener('visibilitychange',()=>setTimeout(alScan,800));setTimeout(alScan,2500);
/* ===== p23: «Сегодня» по времени суток, одна форма задачи, архив, вкладки итогов, одно расписание, удаление с отменой ===== */
/* --- расписание на «Сегодня»: только то, что ещё впереди --- */
function schedToday(lim){const td=TD(),E=evOn(td),T=S.tasks.filter(t=>!t.lim&&t.time&&occ(t,td)),allD=E.filter(e=>!e.t1),nm=nowM();
const R=[...E.filter(e=>e.t1).map(e=>({t:e.t1,t2:e.t2||'',h:`<span class="sdt" style="background:${(ECAT[e.cat]||ECAT.oth)[1]}"></span>${esc(e.title)}`,a:`data-a="evo" data-id="${esc(e.id)}" data-d="${td}"`})),...T.flatMap(t=>tSlots(t).map((tm,i)=>({t:tm,t2:m2hm(Math.min(hm2m(tm)+dur(t),1439)),h:`${isHab(t)?'🔁 ':''}${esc(t.title)}`,a:`data-a="ted" ${ID(t)}`,ok:slotDone(t,td,i),tk:t})))].sort((a,b)=>a.t.localeCompare(b.t));
if(!R.length&&!allD.length)return'';const up=R.filter(r=>hm2m(r.t2||r.t)>nm&&!r.ok),show=lim?up.slice(0,lim):up,more=up.length-show.length;
return `<div class="cd"><div class="ch2"><b>Расписание</b><button class="lk" data-a="tsched">Всё расписание →</button></div>${allD.map(e=>`<div class="ag" data-a="evo" data-id="${esc(e.id)}" data-d="${td}"><span class="at">весь день</span><span class="an"><span class="sdt" style="background:${(ECAT[e.cat]||ECAT.oth)[1]}"></span>${esc(e.title)}</span></div>`).join('')}${show.map(r=>{const now=hm2m(r.t)<=nm&&nm<hm2m(r.t2||r.t);return `<div class="ag${now?' nw':''}"><span class="at">${r.t}${r.t2?'–'+r.t2:''}</span><span class="an" ${r.a}>${r.h}${now?' <b class="nwb">сейчас</b>':''}</span>${r.tk&&(r.tk.target||1)===1?`<button class="cb" data-a="tcb" data-id="${esc(r.tk.id)}" data-d="${td}" aria-label="Отметить выполненной"></button>`:''}</div>`}).join('')}${!show.length&&R.length?'<div class="m" style="margin:6px 0 0">На сегодня по расписанию больше ничего ✓</div>':''}${more>0?`<div class="m" style="margin:6px 0 0">и ещё ${more} — в расписании</div>`:''}</div>`}
/* --- «Сегодня»: главное по времени суток, остальное свёрнуто --- */
const phase=()=>{const h=new Date().getHours();return h>=5&&h<12?'m':h>=12&&h<18?'d':'e'};
function ovMain(L1,R1parts){const ph=phase(),x=dayOf(TD())||{},S2=schedToday(ph==='d'?4:3),H=hbToday(),RC=ritCards();
const moodNeed=!(x.mood&&x.energy)||U.me,MOOD=R1parts.mood;
const order=ph==='m'?[RC,S2,L1,H]:ph==='d'?[S2,L1,H,RC]:[RC,H,L1,moodNeed?MOOD:'',S2];
const gl2=R1parts.goals,lim=R1parts.lim,kpi=R1parts.kpi,db=R1parts.db,extra=[gl2,lim,kpi,ph!=='e'&&moodNeed?MOOD:''].filter(Boolean);
const lb=['Цели',lim?'лимиты':'',kpi?'показатели':'',ph!=='e'&&moodNeed?'настроение':''].filter(Boolean).join(', ');
const open=U.ovm!=null?U.ovm:matchMedia('(min-width:900px)').matches;
return `<div class="phs">${{m:'☀️ Утро — спланируй день',d:'🕑 День — дела и расписание',e:'🌙 Вечер — закрой день'}[ph]}</div>`+(db||'')+order.join('')+(extra.length?`<details class="cd ovx"${open?' open':''} data-tg="ovm"><summary><b>Ещё на сегодня</b><span class="m" style="margin:0">${lb}</span></summary><div class="ovxb">${extra.join('')}</div></details>`:'')}
document.addEventListener('toggle',e=>{const t=e.target;if(t&&t.dataset&&t.dataset.tg==='ovm')U.ovm=t.open},true);
/* --- форма задачи: главное сверху, остальное в «Ещё настройки» --- */
const pastT=t0=>{const seen=new Set(),o=[];for(const t of [...S.tasks].reverse()){if(t.lim||t===t0)continue;const k=t.title.toLowerCase();if(seen.has(k))continue;seen.add(k);o.push(t.title);if(o.length>=40)break}return o};
function tfrm0(t,dr){const d=t||dr||{title:'',rep:'once',date:U.td||TD(),days:[],goal:''},K0=d.lim?'lim':isHab(d)||d.hab===1?'hab':'task',tl=allTags(),L=!!d.lim,H=K0==='hab',RPs={once:'Один раз',daily:'Каждый день',workdays:'По будням',weekly:'Дни недели',ndays:'Каждые N дней',monthly:'Каждый месяц'};
const nAdv=[(+d.dur||0)>0,d.prio==='h'||d.prio==='l',(d.target||1)>1,!!d.goal,(d.tags||[]).length>0].filter(Boolean).length,showRp=H||d.rep!=='once',showWhy=H||!!d.why;
return `<b style="font-size:17px" class="dlgh" tabindex="-1"${t||(dr&&dr._why)?' autofocus':''}>${t?(K0==='hab'?'Привычка':K0==='lim'?'Лимит':'Задача'):dr&&dr._why?'Проверь и сохрани':K0==='hab'?'Новая привычка':K0==='lim'?'Новый лимит':'Новая задача'}</b>${dr&&dr._why?`<div class="qwhy">🎤 «${esc(dr._why)}»</div>`:''}
<div class="seg" style="margin-top:10px"><button data-a="tkk" data-k="task" class="${K0==='task'?'on':''}">✅ Задача</button><button data-a="tkk" data-k="hab" class="${K0==='hab'?'on':''}">🔁 Привычка</button></div><input type="hidden" id="tky" value="${K0}">
<label class="f" for="tt">Название</label><input id="tt" value="${esc(d.title)}" list="ttl" autocomplete="off"${t||(dr&&dr._why)?'':' autofocus'} placeholder="${L?'Например: кофе навынос':H?'Например: зал, чтение, вода':'Например: позвонить клиенту'}"><datalist id="ttl">${t?'':pastT(t).map(x=>`<option value="${esc(x)}">`).join('')}</datalist><div id="tsug" class="m" style="margin:4px 0 0" hidden></div>
<div id="tkT" ${L?'hidden':''}>
<div id="trpw" ${showRp?'':'hidden'}><div class="f">Как часто</div><div class="seg">${Object.entries(RPs).map(([k,v])=>`<button data-a="trp" data-k="${k}" class="${k===(L?'once':d.rep)?'on':''}">${v}</button>`).join('')}</div></div><select id="tr" data-ch="tr" hidden>${Object.entries(RP).map(([k,v])=>`<option value="${k}" ${k===(L?'once':d.rep)?'selected':''}>${v}</option>`).join('')}</select>
<div id="twd"><div class="f">Дни недели</div><div class="wd">${WD.map((n,i)=>`<label><input type="checkbox" value="${i}" ${d.days.includes(i)?'checked':''}>${n}</label>`).join('')}</div></div>
<div id="tnw"><label class="f" for="tn" id="tnl">Повторять каждые … недель</label><input type="number" id="tn" min="1" max="365" step="1" inputmode="numeric" value="${d.n||(d.rep==='ndays'?2:1)}" style="max-width:120px"></div>
<div class="grid" style="grid-template-columns:1.3fr 1fr"><div><label class="f" for="td" id="tdl">Дата</label><input type="date" id="td" value="${d.date}"></div><div><label class="f" for="ttm">Время</label><input type="time" id="ttm" data-ch="ttm" value="${d.time||''}"></div></div><div class="tqb" role="group" aria-label="Быстро выбрать время">${[['+60','через час'],['09:00','09:00'],['13:00','13:00'],['19:00','19:00'],['21:00','21:00']].map(([k,l])=>`<button data-a="tqt" data-k="${k}">${l}</button>`).join('')}</div>
<div id="ttxw" ${d.time?'':'hidden'}>${(d.rep!=='once'&&Array.isArray(d.times)?d.times:[]).map(txRow).join('')}<button class="lk" data-a="ttxa" id="ttxa">+ ещё время в этот день</button></div>
<div id="trmw" ${d.time?'':'hidden'}><label class="f" for="trm">🔔 Напомнить</label><select id="trm">${RMO.map(v=>`<option value="${v}" ${(d.rmd||0)===v?'selected':''}>${RMN(v)}</option>`).join('')}</select></div>
<div id="twhyw" ${showWhy?'':'hidden'}><label class="f" for="twhy">💬 Зачем это мне <span style="font-weight:400;color:var(--mu)">— покажу в напоминании</span></label><input id="twhy" maxlength="140" value="${esc(d.why||'')}" placeholder="Например: хочу быть в форме к лету"></div>
<details class="adv" id="tadv"${nAdv&&t?' open':''}><summary>Ещё настройки${nAdv?' · заполнено '+nAdv:''}</summary>
<div class="sr" style="flex-wrap:wrap;gap:6px;margin-top:8px"><button data-a="trpo" id="trpo" ${showRp?'hidden':''}>↻ Повторять</button><button data-a="twhyo" id="twhyo" ${showWhy?'hidden':''}>💬 Добавить «зачем»</button></div>
<div class="grid" style="grid-template-columns:1fr 1fr"><div><label class="f" for="tdu">Сколько займёт</label><select id="tdu">${[[0,'Не указано'],[15,'15 мин'],[30,'30 мин'],[45,'45 мин'],[60,'1 час'],[90,'1,5 часа'],[120,'2 часа'],[180,'3 часа']].map(([v,l])=>`<option value="${v}" ${(+d.dur||0)===v?'selected':''}>${l}</option>`).join('')}</select></div><div><label class="f" for="tpr">Важность</label><select id="tpr"><option value="h" ${d.prio==='h'?'selected':''}>Важно ‼</option><option value="" ${!d.prio||d.prio==='m'?'selected':''}>Обычно</option><option value="l" ${d.prio==='l'?'selected':''}>Не срочно</option></select></div></div>
<div id="tctw" ${(d.rep!=='once'&&(d.times||[]).length)?'hidden':''}><label class="f" for="tct">Сколько раз в день</label><input type="number" id="tct" min="1" max="999" step="1" inputmode="numeric" value="${d.rep!=='once'&&(d.times||[]).length?1:(d.target||1)}" style="max-width:120px" title="Например 8 — «выпить 8 стаканов воды»"></div>
<label class="f" for="tg2">Связать с целью</label><select id="tg2"><option value="">Без цели</option>${S.goals.filter(g=>g.type!=='limit').map(g=>`<option value="${esc(g.id)}" ${g.id===d.goal?'selected':''}>${esc(g.title)}</option>`).join('')}</select>
<label class="f" for="ttg">Теги через запятую</label><input id="ttg" list="tgl" value="${esc((d.tags||[]).join(', '))}" placeholder="Tasbaqa, спорт"><datalist id="tgl">${tl.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>${clSel(d)}
${t&&!t.lim?(lr=>`<div class="m" style="margin:10px 0 0">${lr.length?`🔔 Ещё напоминаний: ${lr.reduce((a,r)=>a+rmTimes(r).length,0)} в день (${esc(lr.flatMap(rmTimes).sort().slice(0,4).join(', '))}${lr.flatMap(rmTimes).length>4?'…':''}) · <a href="#" data-a="rmfor" ${ID(t)} style="color:var(--ac)">Настроить</a>`:`<a href="#" data-a="rmfor" ${ID(t)} style="color:var(--ac)">🔔 Напоминать несколько раз в день</a>`}</div>`)(S.rems.filter(r=>r.tid===t.id)):''}
</details></div>
<div id="tkL" ${L?'':'hidden'}><div class="grid" style="grid-template-columns:1fr 2fr;align-items:end"><div><label class="f" for="tlm">Не больше, раз</label><input type="number" id="tlm" min="0" max="9999" step="1" inputmode="numeric" value="${L?d.lim.max:''}" placeholder="2"></div><div><div class="seg" style="margin-bottom:2px">${[['d','в день'],['w','в неделю'],['m','в месяц']].map(([k,v])=>`<button data-a="tlp" data-k="${k}" class="${(L?d.lim.per:'d')===k?'on':''}">${v}</button>`).join('')}</div></div></div><input type="hidden" id="tlpv" value="${L?d.lim.per:'d'}">
<div class="m" style="margin-top:8px">Лимит будет в «Привычках» и на «Сегодня». Каждый раз нажимаешь «+1» — приложение покажет, сколько ещё можно.</div></div>
<div id="ter" class="m" style="color:var(--er)"></div><div class="sr" style="justify-content:space-between;flex-wrap:wrap;margin-top:8px"><div class="sr" style="gap:8px">${t?`<button class="dg" data-a="tdel" ${ID(t)}>Удалить</button>`:''}${t&&!t.lim?`<button data-a="tmfoc" ${ID(t)} aria-label="Фокус 25 минут над этим делом">⏱ Фокус</button>`:''}</div><div class="sr"><button data-a="cx">Отмена</button><button class="pr" data-a="tsv" data-id="${t?esc(t.id):''}">Сохранить</button></div></div><div id="tnth" class="m tnth"${d.time?' hidden':''}>Без времени напомню только в утренней сводке</div>`}
{const _tkk=act.tkk;act.tkk=e=>{_tkk(e);const k=e.dataset.k,w=gi('trpw'),o=gi('trpo');if(w){if(k==='hab')w.hidden=false;else if(k==='task'&&gi('tr').value==='once')w.hidden=true}if(o)o.hidden=!w||!w.hidden;const ww=gi('twhyw'),wo=gi('twhyo');if(ww&&k==='hab'){ww.hidden=false;if(wo)wo.hidden=true}}}
act.trpo=e=>{gi('trpw').hidden=false;e.hidden=true;const b=D.querySelector('[data-a=trp][data-k=daily]');if(b&&gi('tr').value==='once')act.trp(b)};
act.twhyo=e=>{gi('twhyw').hidden=false;e.hidden=true;gi('twhy').focus()};
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='ttm'){const w=gi('trmw');if(w)w.hidden=!t.value}});
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='tt')return;const sv=D.querySelector('[data-a=tsv]');if(!sv||sv.dataset.id)return;const v=t.value.trim().toLowerCase();if(!v)return;
const p=[...S.tasks].reverse().find(x=>!x.lim&&x.title.toLowerCase()===v);if(!p)return;const set=(id,val)=>{const el=gi(id);if(el&&val!=null&&val!==''&&(!el.value||el.value==='0'))el.value=String(val)};
set('ttm',p.time);set('tdu',p.dur||'');set('tg2',p.goal||'');set('twhy',p.why||'');if(p.prio)gi('tpr').value=p.prio;if(p.tags&&p.tags.length&&!gi('ttg').value)gi('ttg').value=p.tags.join(', ');if(p.time){gi('trmw').hidden=false;gi('trm').value=String(p.rmd||0)}
if(p.why){gi('twhyw').hidden=false;const o=gi('twhyo');if(o)o.hidden=true}const s=gi('tsug');if(s){s.hidden=false;s.textContent='✨ Подставил настройки из прошлой «'+p.title+'»'+(p.time?' · '+p.time:'')}});
/* --- итоги: вкладки Неделя / Месяц / Год / Отчёты --- */
act.rtab2=e=>{const k=e.dataset.k;if(k==='wr')U.rt='wr';else{U.rt='st';U.rst=k}render();scrollTo(0,0)};
/* --- удаление: сразу, с «Отменить» на 7 секунд; подтверждение — только для необратимого --- */
const rmIdx=(arr,x)=>{const i=arr.indexOf(x);if(i>=0){arr.splice(i,1);trHook(arr,x)}return i},putBack=(arr,i,x)=>{if(!arr.includes(x))arr.splice(Math.max(0,Math.min(i,arr.length)),0,x);trUndo(x)};
Object.assign(act,{
tdel(e){const t=tkm(e.dataset.id);if(!t)return;D.close();const i=rmIdx(S.tasks,t),lr=S.rems.filter(r=>r.tid===t.id);S.rems=S.rems.filter(r=>r.tid!==t.id);trRel(t,lr.map(r=>['w',r]));save();render();toast('Удалено: '+t.title,()=>{putBack(S.tasks,i,t);S.rems.push(...lr.filter(r=>!S.rems.includes(r)))})},
del(e){const g=gm(e.dataset.id);if(!g)return;D.close();const i=rmIdx(S.goals,g);U.g=null;save();render();toast('Цель удалена: '+g.title,()=>putBack(S.goals,i,g))},
rdel(e){const r=S.reports.find(x=>x.wk===e.dataset.wk);if(!r)return;const i=rmIdx(S.reports,r);save();render();toast('Отчёт удалён',()=>putBack(S.reports,i,r))},
sdel(e){const g=gm(e.dataset.id),k=+e.dataset.k,s=g.steps[k];g.steps.splice(k,1);trAdd('st',s,{g:g.id,i:k});upd(g);toast('Этап удалён',()=>{g.steps.splice(k,0,s);trUndo(s)})},
dbdel(){const d=S.debts.find(x=>x.id===DBF);if(!d)return;D.close();const i=rmIdx(S.debts,d),lr=S.rems.filter(r=>r.id.startsWith('db-'+d.id+'-'));S.rems=S.rems.filter(r=>!lr.includes(r));trRel(d,lr.map(r=>['w',r]));save();render();toast('Долг удалён',()=>{putBack(S.debts,i,d);S.rems.push(...lr)})},
bldel(e){const b=S.bills.find(x=>x.id===e.dataset.id);if(!b)return;D.close();const i=rmIdx(S.bills,b);blRems(b);save();render();toast('Платёж удалён',()=>{putBack(S.bills,i,b);blRems(b)})},
evdel(e){const m=e.dataset.m,o=S.evs.find(x=>x.id===EVF.id);if(!o)return;D.close();if(m==='one'){const sk=o.skip;o.skip=[...(o.skip||[]),EVF.occ];Object.assign(o,nev(o));save();render();toast('Удалено на '+sd(EVF.occ),()=>{if(sk)o.skip=sk;else delete o.skip});return}
const i=rmIdx(S.evs,o);save();render();toast('Событие удалено: '+o.title,()=>putBack(S.evs,i,o))}});
act.pdel=e=>{const p=S.pots.find(x=>x.id===e.dataset.id);if(!p)return;D.close();const i=rmIdx(S.pots,p);save();render();toast('Копилка удалена',()=>putBack(S.pots,i,p))};
act.pod=e=>{const p=S.pots.find(x=>x.id===e.dataset.id),k=+e.dataset.k,o=p.ops[k];p.ops.splice(k,1);const g=p.goal&&gm(p.goal),gg=g&&(g.type==='num'||g.type==='count');if(gg){g.cur=Math.max(0,g.cur-o.v);rec(g)}save();render();toast('Операция удалена',()=>{p.ops.splice(k,0,o);if(gg){g.cur+=o.v;rec(g)}})};
act.cdel=e=>{const c=cm(e.dataset.id);if(!c)return;D.close();const i=rmIdx(S.clients,c),tt=S.tasks.filter(t=>t.cl===c.id&&!tdn(t,t.date));S.tasks=S.tasks.filter(t=>!tt.includes(t));trRel(c,tt.map(t=>['t',t]));save();render();toast('Клиент удалён: '+c.shop,()=>{putBack(S.clients,i,c);S.tasks.push(...tt)})};
act.sdl=e=>{const s=S.sales.find(x=>x.id===e.dataset.id);if(!s)return;D.close();const i=rmIdx(S.sales,s);save();render();toast('Оплата удалена',()=>putBack(S.sales,i,s))};
act.adel=e=>{const a=acm(e.dataset.id);if(!a)return;D.close();const i=rmIdx(S.accts,a);save();render();toast('Счёт удалён',()=>putBack(S.accts,i,a))};
act.ctdel=e=>{const t=tkm(e.dataset.id);if(!t)return;const i=rmIdx(S.tasks,t);save();render();if(typeof cRe==='function')cRe();toast('Шаг удалён',()=>putBack(S.tasks,i,t))};
/* --- Telegram убран: уведомления только в приложении --- */
let CHF=0;function chFix0(){if(CHF||!A||!S||!S.prefs)return;CHF=1;if(upf().ch!=='app')setTimeout(()=>pfSet('ch','app'),0)}

function potsSplit(fn){const full=p=>+p.target>0&&potSum(p)>=+p.target&&!p.env,O=S.pots.filter(p=>!full(p)),F=S.pots.filter(full);return O.map(fn).join('')+(F.length?`<details class="cd"><summary><b>✅ Собранные (${F.length})</b></summary>${F.map(fn).join('')}</details>`:'')}

/* ===== p24: лента дня, одна строка для всего, привычки на несколько времён ===== */
const tSlots=t=>t&&t.time?[...new Set([t.time,...(t.rep!=='once'&&Array.isArray(t.times)?t.times:[])])].sort():[],
slotDone=(t,d,i)=>slotDone2(t,d,i);
/* лента дня: всё на сегодня одним списком по времени */
/* голос и текст: «в 9 и в 21», «зачем …» */
function smTask(text,base){base=base||TD();let v=String(text||''),why='',xt=[];let m=v.match(/[\s,.;—-]+зачем\s*[:—-]?\s*(.+)$/i);if(m&&m.index>0){why=m[1].trim();v=v.slice(0,m.index)}
const T='(\\d{1,2})(?:[:.](\\d\\d))?(?:\\s*(утра|дня|вечера|ночи))?';
m=v.match(new RegExp('(\\s(?:в|во)\\s+'+T+')((?:\\s*(?:,|и)\\s*(?:(?:в|во)\\s+)?\\d{1,2}(?:[:.]\\d\\d)?(?:\\s*(?:утра|дня|вечера|ночи))?(?=[\\s,.]|$))+)','i'));
if(m){let pv=+m[2];if(/дня|вечера/i.test(m[4]||'')&&pv<12)pv+=12;const re=new RegExp(T,'gi');let r;while((r=re.exec(m[5]))){let h=+r[1];const mm=r[2]||'00';if(/дня|вечера/i.test(r[3]||'')&&h<12)h+=12;else if(!r[3]&&h<=pv&&h<12)h+=12;if(h<24&&+mm<60)xt.push(pd(h)+':'+mm);pv=h}v=v.replace(m[0],m[1])}
const t=smTask0(v,base);if(why&&!t.why)t.why=why.charAt(0).toUpperCase()+why.slice(1,140);
if(xt.length&&t.time){const all=[...new Set(xt)].filter(x=>x!==t.time);if(all.length){t.times=all;if(t.rep==='once'){t.rep='daily';t.date=base}}}
return t}
/* форма: несколько времён */
const txRow=x=>`<div class="sr ttxr"><input type="time" class="ttx" value="${x||''}" aria-label="Ещё время"><button class="x" data-a="ttxd" aria-label="Убрать это время">✕</button></div>`;
function ttxSync(){const n=D.querySelectorAll('.ttx').length,w=gi('tctw');if(w){w.hidden=n>0;if(n)gi('tct').value=1}}
act.ttxa=()=>{const b=gi('ttxa');if(!b)return;b.insertAdjacentHTML('beforebegin',txRow(''));const L=D.querySelectorAll('.ttx');L[L.length-1].focus();ttxSync();
const r=gi('tr');if(r&&r.value==='once'){const tw=gi('trpw');if(tw)tw.hidden=false;const o=gi('trpo');if(o)o.hidden=true}};
act.ttxd=e=>{const r=e.closest('.ttxr');if(r)r.remove();ttxSync()};
document.addEventListener('input',e=>{const t=e.target;if(t&&t.id==='ttm'){const w=gi('ttxw');if(w)w.hidden=!t.value}});
/* ===== p25: «Сегодня» и общий вид ===== */
var LACT=0,T0=Date.now(),ACHQ=0,SYT=0,OVV=0,TST=0;
var SYNCMSG='Нет связи с сервером — всё сохранено на телефоне, отправлю позже';
function xpOn(){return !!(S&&S.prefs&&S.prefs.xp===1)}
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('[data-a]'))LACT=Date.now()},true);
document.addEventListener('change',()=>{LACT=Date.now()},true);
/* 1. праздник — только звук (по настройке), без конфетти */
function boom(small){if(!S||S.snd===false)return;try{const A2=new (window.AudioContext||window.webkitAudioContext)(),t0=A2.currentTime;(small?[660,880]:[523,659,784,1047]).forEach((f,i)=>{const o=A2.createOscillator(),g=A2.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(0,t0+i*.09);g.gain.linearRampToValueAtTime(.12,t0+i*.09+.02);g.gain.exponentialRampToValueAtTime(.001,t0+i*.09+.35);o.connect(g).connect(A2.destination);o.start(t0+i*.09);o.stop(t0+i*.09+.4)});setTimeout(()=>A2.close(),1500)}catch(e){}}
/* 1. тост: 2,5 с (с «Отменить» — 7 с), над меню; при открытом окне — вверху экрана */
function toast(m,u){let e=$('#ts');if(!e){e=document.createElement('div');e.id='ts';e.setAttribute('role','status');e.hidden=true;document.body.appendChild(e)}
const inD=!!(D&&D.open);if(inD&&e.parentNode!==D)D.appendChild(e);else if(!inD&&e.parentNode!==document.body)document.body.appendChild(e);e.classList.toggle('top',inD);
e.innerHTML='<span>'+esc(m)+'</span>'+(u?'<button data-a="tu">Отменить</button>':'');TU=u||null;e.hidden=false;clearTimeout(TST);
TST=setTimeout(()=>{e.hidden=true;TU=null;if(e.parentNode!==document.body){document.body.appendChild(e);e.classList.remove('top')}},u?7000:2500)}
D.addEventListener('close',()=>{const e=$('#ts');if(e&&e.parentNode===D){document.body.appendChild(e);e.classList.remove('top')}});
/* 6/97. синхронизация: значок только при проблеме, полоска на «Сегодня» через 2 минуты */
function sy(k){if(k==='off'||k==='err'){if(!SYT)SYT=Date.now()}else SYT=0;sy0(k);document.querySelectorAll('.sy').forEach(e=>{e.hidden=!(k==='off'||k==='err')});syUpd()}
function syBad(){return !!SYT&&Date.now()-SYT>=120000}
function syHtml(){return syBad()?`<div class="bnr bw" role="status"><span>${SYNCMSG}</span></div>`:''}
function syUpd(){const b=gi('sybn');if(b){const h=syHtml();if(b.innerHTML!==h)b.innerHTML=h}}
setInterval(syUpd,10000);
/* 45. уведомления выключены на этом устройстве */
function nfHtml(){if(!A)return'';const st=(PST&&PST.st)||'?';if(!['off','denied','ios'].includes(st))return'';let x=0;try{x=+localStorage.getItem('pgd.nbx')||0}catch(e){}if(Date.now()<x)return'';
return `<div class="bnr"><span>${st==='off'?'Уведомления выключены':st==='denied'?(matchMedia('(pointer:coarse)').matches?'Уведомления запрещены в настройках телефона':'Уведомления в этом браузере запрещены'):'На iPhone уведомления работают, когда приложение добавлено на экран «Домой»'}</span>${st==='off'?'<button class="pr" data-a="pon">Включить</button>':'<button data-a="go" data-k="rem">Как включить</button>'}<button class="bx" data-a="nbx" aria-label="Не показывать 7 дней" title="Не показывать 7 дней">✕</button></div>`}
function nfUpd(){const b=gi('nfbn');if(b){const h=nfHtml();if(b.innerHTML!==h)b.innerHTML=h}}
async function pushState(){const r=await pushState0();nfUpd();return r}
act.nbx=()=>{try{localStorage.setItem('pgd.nbx',String(Date.now()+7*864e5))}catch(e){}nfUpd();toast('Не буду напоминать 7 дней. Включить можно в «Напоминаниях»')};
/* 18/28. опыт и достижения — по настройке; тост только за реальное действие */
var ACHP={t1:'отметил первое дело',t100:'выполнил 100 дел',t1000:'выполнил 1000 дел',s7:'7 дней подряд без пропусков',s30:'30 дней подряд без пропусков',s100:'100 дней подряд без пропусков',g1:'выполнил первую цель',g10:'выполнил 10 целей',f10:'набрал 10 часов фокуса',f100:'набрал 100 часов фокуса',pd:'закрыл все дела за день',pw:'7 идеальных дней подряд',m30:'отметил настроение 30 дней',r7:'спланировал день 7 раз',c7:'закрыл день 7 раз',db:'закрыл первый долг',pot:'собрал полную копилку',sale10:'10 новых продаж за месяц'};
function achCheck(){if(!S||ACHQ)return;const s=achStats(),u=ACH.filter(a=>{try{return a[4](s)}catch(e){return false}}).map(a=>a[0]),prev=upf().ach;
if(!Array.isArray(prev)){ACHQ=1;setTimeout(()=>{ACHQ=0;pfSet('ach',u)},0);return}
const nw=u.filter(k=>!prev.includes(k));if(!nw.length)return;ACHQ=1;const real=xpOn()&&Date.now()-T0>8000&&Date.now()-LACT<5000;
setTimeout(()=>{ACHQ=0;pfSet('ach',[...new Set([...prev,...u])]);if(real){const a=ACH.find(x=>x[0]===nw[0]);toast('Достижение: '+a[2]+' — '+(ACHP[a[0]]||a[3].toLowerCase())+(nw.length>1?' (и ещё '+(nw.length-1)+')':''));try{boom(1)}catch(e){}}},300)}
/* 60/18. настройки: главный экран, опыт и достижения */
function setP25(){const p=upf(),sw=(a,on,t,m)=>`<div class="sr" style="justify-content:space-between;margin-top:10px"><span>${t}</span><label class="sw"><input type="checkbox" data-a="${a}" ${on?'checked':''} aria-label="${t}"><span></span></label></div>${m?`<div class="m" style="margin:2px 0 0">${m}</div>`:''}`;
return `<div class="cd" id="mscr"><b>Экран «Сегодня»</b>${sw('msfull',!!p.full,'Показывать подробности','Под привычками появятся плитки, цели, лимиты, долги и настроение')}${p.full?`${sw('msdash',!p.dashOff,'Плитки')}${sw('msovx',!p.ovxOff,'«Ещё на сегодня»','Цели, лимиты, показатели и настроение')}<div class="sr" style="margin:12px 0 0"><button data-a="dset">✎ Настроить плитки</button></div>`:''}</div>
<div class="cd"><div class="sr" style="justify-content:space-between"><b>Опыт и достижения</b><label class="sw"><input type="checkbox" data-a="xpt" ${xpOn()?'checked':''} aria-label="Опыт и достижения"><span></span></label></div><div class="m" style="margin-bottom:0">Уровень и опыт за дела — в «Итогах», сообщение, когда получаешь достижение. Выключено — ничего этого не видно.</div></div>`}
act.msfull=e=>{pfSet('full',e.checked?1:null);render()};
act.msdash=e=>{pfSet('dashOff',e.checked?null:true);render()};
act.msovx=e=>{pfSet('ovxOff',e.checked?null:true);render()};
act.xpt=e=>{pfSet('xp',e.checked?1:null);render();toast(e.checked?'Опыт и достижения включены — уровень в «Итогах»':'Опыт и достижения выключены')};
/* 4/5/23/61. плитки: один нейтральный цвет, акцент — только когда нужно внимание; подписи не обрезаются */
function dbSoon(dir){const td=TD();return (S.debts||[]).some(d=>dbOpen(d)&&(!dir||d.dir===dir)&&d.due&&dn(d.due)-dn(td)<=2)}
Object.assign(DM.tasks,{t:'Дела',v:()=>{const td=TD(),od=S.tasks.filter(t=>!t.lim&&t.rep==='once'&&t.date<td&&!tdn(t,t.date)).length,op=S.tasks.filter(t=>!t.lim&&t.rep==='once'&&t.date>=td&&!tdn(t,t.date)).length;return od?[String(od),'просрочено',1]:[String(op),op?'не сделано':'всё сделано']}});
Object.assign(DM.goals,{t:'Цели месяца'});
Object.assign(DM.debt,{t:'Долги',v:()=>{const td=TD(),o=(S.debts||[]).filter(d=>dbOpen(d)),i=o.filter(d=>d.dir==='in'),u=o.filter(d=>d.dir==='out'),nx=o.filter(d=>d.due).sort((a,b)=>a.due.localeCompare(b.due))[0];
return[kzt(u.reduce((a,d)=>a+dbLeft(d),0)),!o.length?'долгов нет':nx?(nx.due<td?'срок прошёл '+sd(nx.due):nx.due===td?'срок сегодня':'срок до '+sd(nx.due)):'без сроков',dbSoon(),[['Мне должны',kzt(i.reduce((a,d)=>a+dbLeft(d),0))],['Я должен',kzt(u.reduce((a,d)=>a+dbLeft(d),0))]]]}});
{const v0=DM.owed.v;DM.owed.v=()=>{const r=v0();r[2]=dbSoon('in');return r}}
{const v0=DM.lim.v;DM.lim.v=()=>{const L=S.tasks.filter(t=>t.lim),x=L.filter(t=>!lmOk(t,TD())).length;if(!x)return v0();const r=v0();return[r[0],'превышено: '+x,1]}}
if(DM.bills){const v0=DM.bills.v;DM.bills.v=()=>{const r=v0();if(/^просрочено/.test(r[1]||''))r[2]=1;return r}}
if(DM.dl)DM.dl.t='Дедлайн';
function dash(){if(upf().dashOff)return'';const L=dashL();if(!L.length)return`<div class="dsr"><button data-a="dset">✎ Добавить плитки</button></div>`;
return `<div class="dsh">${L.map(x=>{const m=DM[x.k];let v;try{v=m.v()}catch(e){v=['—','']}const a=String(v[0]),two=Array.isArray(v[3])?v[3]:null;
return `<button class="dt${v[2]?' at':''}" data-a="dgo" data-k="${x.k}" aria-label="${esc(m.t+': '+(two?two.map(l=>l.join(' ')).join(', '):a)+(v[1]?', '+v[1]:''))}"><span class="di">${ICN[m.i]||''}</span>${two?`<span class="dv2">${two.map(l=>`<span>${esc(l[0])} <b>${esc(l[1])}</b></span>`).join('')}</span>`:`<span class="dv${a.length>7?' sm':''}">${esc(a)}</span>`}<span class="dl">${esc(m.t)}</span>${v[1]?`<span class="ds">${esc(v[1])}</span>`:''}</button>`}).join('')}</div><div class="dsr"><button data-a="dset">✎ Настроить плитки</button></div>`}
function dsForm(){const L=dashL(),used=new Set(L.map(x=>x.k)),free=Object.keys(DM).filter(k=>!used.has(k)&&(k!=='lvl'||xpOn()));
mo(`<b style="font-size:17px">Плитки на «Сегодня»</b><div class="m" style="margin:6px 0 8px">Выбери, что показывать и в каком порядке. До 9 плиток. Плитка становится яркой сама, когда требует внимания.</div>
<div class="cd" style="margin:0 0 10px;padding:6px 12px">${L.length?L.map((x,i)=>`<div class="dsl"><button class="mv" data-a="dsmv" data-k="${i}" data-d="-1" aria-label="Выше" ${i?'':'disabled'}>↑</button><button class="mv" data-a="dsmv" data-k="${i}" data-d="1" aria-label="Ниже" ${i<L.length-1?'':'disabled'}>↓</button><b>${esc(DM[x.k].t)}</b><button class="dg mv" data-a="dsrm" data-k="${i}" aria-label="Убрать">✕</button></div>`).join(''):'<div class="m">Плиток нет — добавь ниже.</div>'}</div>
${free.length&&L.length<9?`<div class="f">Добавить плитку</div><div style="display:flex;flex-wrap:wrap;gap:6px">${free.map(k=>`<button data-a="dsadd" data-k="${k}">+ ${esc(DM[k].t)}</button>`).join('')}</div>`:''}
<label class="sr" style="margin-top:12px"><input type="checkbox" data-a="dsoff" ${upf().dashOff?'checked':''}> <span>Скрыть плитки на главном экране</span></label>
<div class="sr" style="justify-content:space-between;margin-top:10px"><button data-a="dsreset">Как было по умолчанию</button><button class="pr" data-a="cx">Готово</button></div>`)}
/* 65. подписи разов: утро / день / вечер (или время, если два раза в одной части дня) */
function slotLab(t,i){const sl=tSlots(t);if(sl.length<2)return'';const P=x=>{const h=+x.slice(0,2);return h<12?'утро':h<17?'день':'вечер'},ps=sl.map(P);return ps.filter(p=>p===ps[i]).length>1?sl[i]:ps[i]}
/* 22. одна формула «сделано из запланированного» — и для кольца, и для ленты */
function feedRows(d){const R=[],F=[];for(const e of evOn(d)){if(e.t1){const a=hm2m(e.t1),b=e.t2?hm2m(e.t2):a+60;R.push({a,b,tm:e.t1,ev:e})}else F.push({ev:e})}
for(const t of S.tasks){if(t.lim||!occ(t,d))continue;const sl=tSlots(t);if(!sl.length){F.push({t});continue}sl.forEach((x,i)=>{const a=hm2m(x);R.push({a,b:a+dur(t),tm:x,t,i,n:sl.length})})}
R.sort((x,y)=>x.a-y.a||(x.ev?0:1)-(y.ev?0:1));return{R,F}}
function fOk(r,d){return r.t?(r.n>1?slotDone(r.t,d,r.i):tdn(r.t,d)):false}
function dayCnt(d){const{R,F}=feedRows(d),ck=[...R,...F].filter(r=>r.t);return{d:ck.filter(r=>fOk(r,d)).length,n:ck.length}}
/* 17/21/49/64. лента дня: «Сегодня | Завтра», просроченное сверху, ровные колонки */
act.fday=e=>{U.fd=e.dataset.k||'';render()};
/* 38. ритуалы: утром — «Спланируй день», вечером — «Закрой день» */
function ritCards(){const td=TD(),x=dayOf(td)||{},h=new Date().getHours();let o='';
if(!x.pl&&h>=5&&h<12)o+=`<div class="cd rit"><div class="row" style="align-items:center;gap:10px"><div><b>☀️ Спланируй день</b><div class="m" style="margin:2px 0 0">2 минуты: 3 главных дела и хватит ли времени</div></div><div class="sr"><button class="pr" data-a="rit1">Начать</button><button data-a="ritx" data-k="pl" aria-label="Скрыть на сегодня">✕</button></div></div></div>`;
if(!x.cl&&h>=18)o+=`<div class="cd rit"><div class="row" style="align-items:center;gap:10px"><div><b>🌙 Закрой день</b><div class="m" style="margin:2px 0 0">Перенести несделанное, настроение и пара строк о дне</div></div><div class="sr"><button class="pr" data-a="rit2">Начать</button><button data-a="ritx" data-k="cl" aria-label="Скрыть на сегодня">✕</button></div></div></div>`;
return o}
function ritGo(r){if(r!=='plan'&&r!=='close'||!S)return;if(U.s!=='ov'){U.s='ov';render()}if(r==='plan')act.rit1();else act.rit2()}
function urlActs(){try{const q=new URLSearchParams(location.search),pa=q.get('pa'),sv=q.get('s'),qa=q.get('a'),r=q.get('r');if(qa){history.replaceState(null,'',location.pathname);setTimeout(()=>qAct(qa),350)}
if(pa||sv||r){history.replaceState(null,'',location.pathname);if(sv&&(SEC[sv]||sv==='more'||sv==='mrep'))secGo(sv);if(pa)setTimeout(()=>paOpen(pa),300);else if(r)setTimeout(()=>ritGo(r),300)}}catch(e){}}
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('message',ev=>{const d=ev.data||{};if(d.r&&!d.pa&&S)setTimeout(()=>ritGo(d.r),50)});
/* 63. «Ещё на сегодня» с цифрами */
function ovExtra(gOpen,gAll,MOOD,GOALS,x){if(upf().ovxOff)return'';const td=TD(),lim=limBlock(),kpi=kpiCard(),L2=S.tasks.filter(t=>t.lim&&t.date<=td),ex=L2.filter(t=>!lmOk(t,td)).length;
const parts=[GOALS,lim,kpi,MOOD].filter(Boolean);if(!parts.length)return'';
const lb=[gOpen.length?pln(gOpen.length,'цель','цели','целей'):gAll.length?'цели выполнены':'целей нет',L2.length?(ex?'<span class="fms">'+(ex===1?'превышен лимит':'превышено лимитов: '+ex)+'</span>':'лимиты в норме'):'',kpi?'показатели дня':'',!x.mood?'настроение не отмечено':!x.energy?'энергия не отмечена':''].filter(Boolean).join(' · ');
const open=U.ovm!=null?U.ovm:matchMedia('(min-width:1000px)').matches;
return `<details class="cd ovx"${open?' open':''} data-tg="ovm"><summary><b>Ещё на сегодня</b><span class="m ovxl" style="margin:0">${lb}</span></summary><div class="ovxb">${parts.join('')}</div></details>`}
/* 20/21/22. «Сегодня»: шапка, строка ввода, лента; справа (на компьютере) — ритуалы, долги, плитки, «Ещё на сегодня» */
/* подробности под «Сегодня»: включаются в Настройках */
function ovRest(){const td=TD(),x=dayOf(td)||{},ym=td.slice(0,7);
const gAll=S.goals.filter(g=>g.type!=='limit'&&!g.paused&&(inM(g,ym)||(g.lvl&&g.start<=td&&g.end>=td)||(!g.lvl&&st(g)==='over'&&dn(td)-dn(g.end)<=31&&!S.goals.some(x=>x.from===g.id)))),gOpen=gAll.filter(g=>st(g)!=='done').sort((a,b)=>(st(a)==='over'?0:1)-(st(b)==='over'?0:1)||(lag(b)?1:0)-(lag(a)?1:0)||(a.lvl?1:0)-(b.lvl?1:0)||a.end.localeCompare(b.end)),gDone=gAll.length-gOpen.length;
const el=Math.round(cl((dn(td)-dn(ym+'-01')+1)/(dn(eomS(ym))-dn(ym+'-01')+1)*100));
const cand=S.goals.filter(g=>inM(g,ym)&&!g.paused&&st(g)!=='done'&&!hasCp(g)&&!g.rec&&!g.lvl&&g.type!=='limit'&&g.end<=eomS(ym));
const rw=S.goals.filter(g=>g.reward&&!g.rg&&pct(g)>=100);
let r=ritCards()+dbToday();
if(rw.length)r+=`<div class="cd" style="border-color:var(--ok)"><b>🎁 Награда заслужена</b>${rw.map(g=>`<div class="mi" data-a="open" ${ID(g)}><div>${esc(g.reward)}<small>за «${esc(g.title)}»</small></div><button data-a="rgot" ${ID(g)}>Получил ✓</button></div>`).join('')}</div>`;
{const cm2=mrCue();if(cm2)r+=`<div class="cd" style="border-color:var(--ac)"><div class="row" style="align-items:center"><div style="flex:1;min-width:0"><b>💰 Закрой ${MNs2[+cm2.slice(5)-1]}</b><div class="m" style="margin:2px 0 0">Обнови остатки и запиши пару строк — отчёт посчитается сам.</div></div><button class="pr" data-a="gomr" data-k="${cm2}">Открыть</button></div></div>`}
if(cand.length&&el>=75)r+=`<div class="cd" style="border-color:var(--ac)"><div class="row" style="align-items:center"><div style="flex:1;min-width:0"><b>Месяц заканчивается</b><div class="m" style="margin:2px 0 0">Незавершённых целей: ${cand.length}. Перенести на ${nxm(ym+'-01')[2].toLowerCase()}?</div></div><button class="pr" data-a="cpall">Перенести</button></div></div>`;
r+=yrCard()+dash();
let MOOD='';if(!(x.mood&&x.energy)||U.me){const rr=(k,ic,l)=>`<div class="mood1"><span>${l}</span>${ic.map((e,i)=>`<button data-a="mood" data-k="${k}" data-v="${i+1}" class="${x[k]===i+1?'on':''}" aria-label="${l}: ${i+1} из 5">${e}</button>`).join('')}</div>`;MOOD=`<div class="cd">${!x.mood||U.me?rr('mood',MO,'Как настроение?'):''}${x.mood&&(!x.energy||U.me)?rr('energy',EN,'А энергия?'):''}</div>`}
const GOALS=`<div class="cd"><div class="ch2"><b>Цели</b><button class="lk" data-a="nv" data-s="gl">Все →</button></div>${gOpen.length?gOpen.slice(0,6).map(gRow).join(''):`<div class="m" style="margin:6px 0">${gAll.length?'Все цели месяца выполнены 🎉':'Целей на этот месяц нет.'}</div>`}${gOpen.length>6?`<div class="m" style="margin:6px 0 0">и ещё ${gOpen.length-6}…</div>`:''}${gDone?`<div class="m" style="margin:8px 0 0">✅ Выполнено в этом месяце: ${gDone}</div>`:''}${!gAll.length?'<button class="pr" data-a="new" style="margin-top:4px">+ Поставить цель</button>':''}</div>`;
r+=ovExtra(gOpen,gAll,MOOD,GOALS,x);
return r}
