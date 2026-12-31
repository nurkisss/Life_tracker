let K='pgd.v1';
/* умный ввод: та же логика разбора, что и в Telegram-боте */
const QA={};
(function(){
const WDW=[[/^(пн|понедельник\S*)$/,0],[/^(вт|вторник\S*)$/,1],[/^(ср|сред\S*)$/,2],[/^(чт|четверг\S*)$/,3],[/^(пт|пятниц\S*)$/,4],[/^(сб|суббот\S*)$/,5],[/^(вс|воскресень\S*)$/,6]];
const wdIdx=w=>{for(const[r,i]of WDW)if(r.test(w))return i;return -1};
const MREG='(январ[ья]|феврал[ья]|марта?|апрел[ья]|ма[йя]|июн[ья]|июл[ья]|августа?|сентябр[ья]|октябр[ья]|ноябр[ья]|декабр[ья])';
const mIdx=w=>['янв','фев','мар','апр','ма','июн','июл','авг','сен','окт','ноя','дек'].findIndex((p,i)=>i===4?/^ма[йя]$/.test(w):w.startsWith(p));
QA.task=function(text,today){
  let s=' '+text.replace(/\s+/g,' ').trim()+' ';
  const cutOut=re=>{const m=s.match(re);if(m)s=s.replace(m[0],' ');return m};
  const tags=[];s=s.replace(/#([\p{L}\p{N}_-]+)/gu,(_,t)=>{tags.push(t);return ' '});
  let prio='';if(cutOut(/\s(!{1,3}|важно|срочно)(?=[\s,.]|$)/i))prio='h';
  let rep='once',days=[],n=1,time='',date='',m;
  if(cutOut(/\s(каждый день|ежедневно)(?=\s)/i))rep='daily';
  else if(cutOut(/\s(по будням|в будни|каждый будний день)(?=\s)/i))rep='workdays';
  else{m=cutOut(/\sкаждые\s+(\d{1,3})\s+(дн\S*|день)(?=\s)/i);
    if(m){rep='ndays';n=Math.max(2,Math.min(365,+m[1]))}
    else{const w=s.match(/\s(кажд\S+|по)\s+((?:(?:пн|вт|ср|чт|пт|сб|вс|понедельник\S*|вторник\S*|сред\S*|четверг\S*|пятниц\S*|суббот\S*|воскресень\S*)(?:\s*(?:,|и)\s*|\s+)?)+)/i);
      if(w){const ds=w[2].toLowerCase().split(/[\s,]+|\sи\s/).map(wdIdx).filter(x=>x>=0);if(ds.length){rep='weekly';days=[...new Set(ds)].sort();s=s.replace(w[0],' ')}}}}
  m=s.match(/\s(?:в|к)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(утра|дня|вечера|ночи|час\S*|ч)?(?=[\s,.]|$)/i);
  if(m){let h=+m[1];const mi=+(m[2]||0),part=(m[3]||'').toLowerCase();
    if((part==='дня'||part==='вечера')&&h<12)h+=12;if(part==='ночи'&&h===12)h=0;
    const ok=h<24&&mi<60&&(m[2]||part||(h>=7&&h<=23));if(ok){time=pd(h)+':'+pd(mi);s=s.replace(m[0],' ')}}
  if(!time){const t2=cutOut(/\s(\d{1,2}):(\d{2})(?=[\s,.]|$)/);if(t2&&+t2[1]<24&&+t2[2]<60)time=pd(+t2[1])+':'+t2[2]}
  if(cutOut(/\sпослезавтра(?=[\s,.]|$)/i))date=addD(today,2);
  else if(cutOut(/\sзавтра(?=[\s,.]|$)/i))date=addD(today,1);
  else if(cutOut(/\sсегодня(?=[\s,.]|$)/i))date=today;
  else if(cutOut(/\sчерез неделю(?=[\s,.]|$)/i))date=addD(today,7);
  else if((m=cutOut(/\sчерез\s+(\d{1,3})\s+(дн\S*|день)(?=[\s,.]|$)/i)))date=addD(today,+m[1]);
  else if((m=cutOut(new RegExp('\\s(\\d{1,2})\\s+'+MREG+'(?=[\\s,.]|$)','i')))){const mo=mIdx(m[2].toLowerCase()),y=+today.slice(0,4);let c=`${y}-${pd(mo+1)}-${pd(+m[1])}`;if(c<today)c=`${y+1}-${pd(mo+1)}-${pd(+m[1])}`;date=c}
  else if((m=cutOut(/\s(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?(?=[\s,]|$)/))){let y=m[3]?+m[3]:+today.slice(0,4);if(y<100)y+=2000;let c=`${y}-${pd(+m[2])}-${pd(+m[1])}`;if(!m[3]&&c<today)c=`${y+1}-${pd(+m[2])}-${pd(+m[1])}`;date=c}
  else if(rep==='once'&&(m=cutOut(/\s(?:в|во)\s+(пн|вт|ср|чт|пт|сб|вс|понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)(?=[\s,.]|$)/i))){const w=wdIdx(m[1].toLowerCase());let k=(w-wdOf(today)+7)%7;if(k===0)k=7;date=addD(today,k)}
  if(date&&!/^\d{4}-\d\d-\d\d$/.test(date))date='';
  if(date){const[y,mo,d]=date.split('-').map(Number),x=new Date(Date.UTC(y,mo-1,d));if(x.getUTCMonth()+1!==mo||x.getUTCDate()!==d)date=''}
  let title=s.replace(/\s+/g,' ').replace(/^[\s,.\-–—:]+|[\s,.\-–—:]+$/g,'').replace(/\s+(в|во|на|к|до|с)$/i,'').trim();
  title=title.charAt(0).toUpperCase()+title.slice(1);
  const t={title:title.slice(0,200),rep,date:date||today,days:rep==='weekly'?days:[],goal:'',done:{}};
  if(time)t.time=time;if(prio)t.prio=prio;if(rep==='ndays')t.n=n;if(tags.length)t.tags=[...new Set(tags)].slice(0,10);
  return t};
QA.progress=function(text){const m=text.trim().match(/^([+-])\s*(\d[\d\s ]*(?:[.,]\d+)?)\s*(к|k|тыс\.?|т\.?|млн|m)?(?=\s|$)\s*(.*)$/i);if(!m)return null;
  let v=parseFloat(m[2].replace(/[\s ]/g,'').replace(',','.'));const mul=(m[3]||'').toLowerCase();if(/^(к|k|тыс\.?|т\.?)$/.test(mul))v*=1e3;else if(/^(млн|m)$/.test(mul))v*=1e6;
  if(!(v>0))return null;return{v:m[1]==='-'?-v:v,word:m[4].trim().toLowerCase()}};
const AMT='(\\d[\\d\\s\\u00a0]*(?:[.,]\\d+)?)\\s*(?:(к|k|тыс\\.?|млн|m)(?![а-яёa-z]))?\\s*(?:₸|тг|тенге)?(?=[\\s,.]|$)';
const amt=(n,mul)=>{let v=parseFloat(n.replace(/[\s ]/g,'').replace(',','.'));const m=(mul||'').toLowerCase();if(/^(к|k|тыс\.?)$/.test(m))v*=1e3;else if(/^(млн|m)$/.test(m))v*=1e6;return Math.round(v*100)/100};
const XR={taxi:/такси|автобус|метро|бензин|заправ|парков|транспорт|яндекс|индрайв|проезд/i,cafe:/кафе|кофе|ресторан|обед|ужин|завтрак|доставк|пицц|бургер|шаурм|суши/i,food:/продукт|магазин|супермаркет|еда|магнум|small|рынок|молоко|хлеб/i,home:/аренд|квартир|коммунал|жкх|свет|газ|отоплен|ремонт|мебел/i,health:/аптек|врач|лекарств|клиник|стоматолог|анализ|массаж/i,shop:/одежд|обув|кроссов|куртк|джинс|плать|kaspi|каспи|wildberries|озон|ozon|покупк|техник|телевизор|ноутбук/i,fun:/кино|игр|развлеч|концерт|бар|клуб|отдых/i,gift:/подар/i,net:/связь|телефон|подписк|мобил|tele2|beeline|activ|интернет|netflix|spotify|youtube/i,kids:/ребен|дет|садик|школ|игрушк|памперс|подгузн/i,edu:/курс|обучен|книг|учеб|репетитор/i,biz:/реклам|бизнес|товар|закуп|поставщ|налог|фулфилмент/i};
const IR={salary:/зарплат|зп|оклад|аванс|преми/i,gift:/подар/i,biz:/бизнес|продаж|клиент|kaspi|каспи|прибыл|дивиденд|заказ/i};
QA.money=function(text){const m=text.trim().match(new RegExp('^(расход|потратил[аи]?|трата|купил[аи]?|оплатил[аи]?|доход|получил[аи]?|заработал[аи]?|приход|поступлени[ея])\\s+'+AMT+'\\s*(?:на\\s+|за\\s+)?(.*)$','i'));if(!m)return null;
  const inc=/^(доход|получил|заработал|приход|поступлени)/i.test(m[1]),v=amt(m[2],m[3]);if(!(v>0))return null;
  const note=m[4].trim(),R=inc?IR:XR;let cat='other';for(const k in R)if(R[k].test(note)){cat=k;break}
  return{inc,v,cat,note:note?note.charAt(0).toUpperCase()+note.slice(1):''}};
QA.pot=function(text){const m=text.trim().match(new RegExp('^(?:копилк[аиу]|в копилку|отложил[аи]?|накопил[аи]?)\\s*([+-])?\\s*'+AMT+'\\s*(?:в\\s+|на\\s+)?(.*)$','i'));if(!m)return null;
  const v=amt(m[2],m[3]);if(!(v>0))return null;return{v:m[1]==='-'?-v:v,word:m[4].trim().toLowerCase()}};
const PER=w=>/день/i.test(w)?'d':/недел/i.test(w)?'w':'m';
QA.limit=function(text){const t=text.trim();let m=t.match(/^(?:не больше|не более|максимум|макс\.?)\s+(\d{1,4})\s*(?:раз[а]?\s+)?(.+?)\s+(?:в|за)\s+(день|неделю|месяц)$/i);
  if(m)return{max:+m[1],title:m[2].replace(/^раз[а]?\s+/i,''),per:PER(m[3])};
  m=t.match(/^лимит:?\s+(.+?)\s*[—–:-]?\s*(\d{1,4})\s*(?:раз[а]?)?\s+(?:в|за)\s+(день|неделю|месяц)$/i);
  if(m)return{max:+m[2],title:m[1],per:PER(m[3])};return null};
QA.stems=w=>w.split(/[\s,]+/).filter(x=>x.length>=3).map(x=>x.slice(0,Math.max(3,Math.min(5,x.length-1))));
QA.match=(title,stems)=>{const h=String(title).toLowerCase();return stems.some(x=>h.includes(x))};
})();

const MN='Январь Февраль Март Апрель Май Июнь Июль Август Сентябрь Октябрь Ноябрь Декабрь'.split(' '),
CATS=['Работа и карьера','Финансы','Здоровье и спорт','Образование и развитие','Личная жизнь','Другое'],
PR={h:'Высокий',m:'Средний',l:'Низкий'},TY={num:'Числовая',steps:'Этапы',count:'Количество',simple:'Простая',limit:'Лимит — не больше …'},
SL={prog:['В процессе','p'],done:['Выполнена','d'],over:['Просрочена','o'],paused:['Приостановлена','z'],fail:['Лимит нарушен','o']};
const $=s=>document.querySelector(s),gi=id=>document.getElementById(id),pd=n=>String(n).padStart(2,'0'),
iso=d=>d.getFullYear()+'-'+pd(d.getMonth()+1)+'-'+pd(d.getDate()),TD=()=>iso(new Date()),
dn=s=>{const[y,m,d]=s.split('-');return Math.round(Date.UTC(y,m-1,d)/864e5)},fd0=s=>String(s||'').split('-').reverse().join('.'),fd=s=>DRE.test(s||'')?dDM(s):fd0(s),sd=s=>fd(s),
nf=new Intl.NumberFormat('ru-RU'),cl=x=>Math.max(0,Math.min(100,x)),
esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),
pl=n=>{n=Math.abs(n);const a=n%10,b=n%100;return n+' '+(a==1&&b!=11?'день':a>1&&a<5&&(b<12||b>14)?'дня':'дней')},
fm=(v,u)=>nf.format(v)+(u?'\u00a0'+u:''),ID=g=>`data-id="${esc(g.id)}"`,DRE=/^\d{4}-\d\d-\d\d$/;
function addD(s,n){const[y,m,d]=s.split('-').map(Number);return iso(new Date(y,m-1,d+n))}
function mon(s){const[y,m,d]=s.split('-').map(Number);return addD(s,-((new Date(y,m-1,d).getDay()+6)%7))}
let S,mem=0,cb,FO,tm,U={s:'ov',g:null,td:TD(),ym:TD().slice(0,7),f:{c:'',s:'',o:'end'},cd:TD(),wk:mon(TD())};
const D=$('#dlg'),mq=matchMedia('(prefers-color-scheme: dark)');
let TU=null;
/* расчёты */
const LV={y:'Год',q:'Квартал'},kidsOf=g=>S&&S.goals?S.goals.filter(x=>x.parent===g.id&&x!==g):[];
function ec(g,dp=0){if(!g.auto||dp>4||(g.type!=='num'&&g.type!=='count'))return g.cur;const k=kidsOf(g);return k.length?Math.round(k.reduce((s,x)=>s+((x.type==='num'||x.type==='count')?ec(x,dp+1):0),0)*100)/100:g.cur}
const LPn={d:'в день',w:'в неделю',m:'за весь срок'},LPc={d:'сегодня',w:'на этой неделе',m:'за срок'};
const lsum=(g,a,b)=>{let s=0;for(const k in g.log||{})if(k>=a&&k<=b)s+=+g.log[k]||0;return Math.round(s*100)/100};
function lper(g,d){d=d||TD();if(g.per==='d')return[d,d];if(g.per==='w'){const a=mon(d),b=addD(a,6);return[a<g.start?g.start:a,b>g.end?g.end:b]}return[g.start,g.end]}
const lused=(g,d)=>{const[a,b]=lper(g,d);return lsum(g,a,b)};
function lcomp(g){const td=TD(),e=td<g.end?td:g.end;if(e<g.start)return 100;if(g.per==='m')return lsum(g,g.start,g.end)<=g.max?100:0;let n=0,ok=0;
if(g.per==='d'){for(let d=g.start;d<=e;d=addD(d,1)){n++;if(lsum(g,d,d)<=g.max)ok++}}else{for(let w=mon(g.start);w<=e;w=addD(w,7)){const[a,b]=lper(g,w);n++;if(lsum(g,a,b)<=g.max)ok++}}return n?ok/n*100:100}
let TKC={};
function tkOn(g){return g.type!=='limit'&&(g.tk===true||(g.tk===undefined&&g.type==='simple'))&&!(g.auto&&kidsOf(g).length)&&S.tasks.some(t=>t.goal===g.id&&!t.lim)}
function tkStat(g){const c=TKC[g.id];if(c)return c;const td=TD(),ts=S.tasks.filter(t=>t.goal===g.id&&!t.lim),per={};let tot=0,due=0,dn2=0;
for(const t of ts){const o={tot:0,due:0,dn:0};per[t.id]=o;const a=t.date>g.start?t.date:g.start;if(a>g.end)continue;const e=t.rep==='once'?a:g.end;
for(let d=a,i=0;d<=e&&i<800;d=addD(d,1),i++){if(!occ(t,d))continue;const v=tcnt(t,d)/(t.target||1);o.tot++;o.dn+=v;if(d<td||(d===td&&v>0))o.due++}
tot+=o.tot;due+=o.due;dn2+=o.dn}
const r={tot,due,dn:Math.round(dn2*10)/10,p:tot?cl(dn2/tot*100):0,rate:due?Math.round(dn2/due*100):null,per};TKC[g.id]=r;return r}
function pct(g,dp=0){if(g.type==='limit')return cl(lcomp(g));if(g.done)return 100;if(g.auto&&dp<5){const k=kidsOf(g);if(k.length){if(g.type==='num'||g.type==='count')return g.target>0?cl(ec(g)/g.target*100):0;return cl(k.reduce((s,x)=>s+pct(x,dp+1),0)/k.length)}}if(tkOn(g))return tkStat(g).p;if(g.type==='steps'){const n=g.steps.length;return n?cl(g.steps.filter(s=>s.d).length/n*100):0}if(g.type==='simple')return g.cur?100:0;return g.target>0?cl(g.cur/g.target*100):0}
const left=g=>dn(g.end)-dn(TD());
function tp(g){const a=dn(g.start),b=dn(g.end),t=dn(TD());return b<=a?(t>=b?100:0):cl((t-a)/(b-a)*100)}
const lag=g=>g.type!=='limit'&&st(g)==='prog'&&pct(g)<tp(g)-10,near=g=>g.type!=='limit'&&st(g)==='prog'&&left(g)>=0&&left(g)<=3;
const inM=(g,ym)=>{const[y,m]=ym.split('-');return g.start<=ym+'-'+pd(new Date(y,m,0).getDate())&&g.end>=ym+'-01'};
function val(g){if(tkOn(g)){const k=tkStat(g);return nf.format(k.dn)+' из '+k.tot+' выполнений задач'}if(g.type==='limit'){const u=lused(g);return fm(u,g.unit)+' из '+fm(g.max,g.unit)+' '+LPc[g.per]}if(g.auto&&kidsOf(g).length&&g.type!=='num'&&g.type!=='count'){const k=kidsOf(g);return k.filter(x=>pct(x)>=100).length+' / '+k.length+' вложенных целей'}return g.type==='num'?fm(ec(g),g.unit)+' / '+fm(g.target,g.unit):g.type==='count'?nf.format(ec(g))+' / '+nf.format(g.target)+(g.unit?' '+g.unit:''):g.type==='steps'?g.steps.filter(s=>s.d).length+' / '+g.steps.length+' этапов':(pct(g)?'Выполнено':'Не выполнено')}
const rk=g=>st(g)==='over'?0:near(g)?1:lag(g)?2:3;
/* темп и прогноз */
const r1=v=>v>=100?Math.ceil(v):v>=10?Math.round(v):Math.round(v*10)/10;
function pace(g){if(g.type==='limit'||st(g)!=='prog')return'';const dl=left(g)+1;if(dl<=0)return'';
if(g.type==='num'||g.type==='count'){const r=g.target-ec(g);if(r<=0)return'';const v=r/dl;return v<1&&dl>=7?'Нужно ~'+fm(r1(v*7),g.unit)+' в неделю':'Нужно ~'+fm(r1(v),g.unit)+' в день'}
if(g.type==='steps'){const r=g.steps.filter(x=>!x.d).length;if(!r)return'';return r>=dl?'Нужно ~'+r1(r/dl)+' этапа в день':'~1 этап каждые '+pl(Math.floor(dl/r))}return''}
function fcst(g){if(st(g)!=='prog'||g.type==='simple'||g.type==='limit')return null;const a=dn(g.start),b=dn(g.end),t=dn(TD()),el=t-a+1,tot=b-a+1;if(el<3||t>b||tot<5)return null;const p=pct(g);return p>0?Math.round(Math.min(999,p*tot/el)):0}
const pf=g=>{const a=pace(g),f=fcst(g);if(!a&&f==null)return'';return `<div class="hint ${f!=null&&f>=100?'g':'w'}">${[a,f!=null?'прогноз к дедлайну ~'+f+'%':''].filter(Boolean).join(' · ')}</div>`};
const sdue=(x)=>x.due?`<span class="due${!x.d&&x.due<TD()?' o':''}">до ${sd(x.due)}</span>`:'';
const why=g=>st(g)==='over'?lt(g):near(g)?'Дедлайн близко, '+lt(g):lag(g)?`Отстаёт: ${Math.round(pct(g))}% вместо ~${Math.round(tp(g))}%`:lt(g)+', до '+sd(g.end);
/* данные */
function ng(g){const n={title:'',cat:CATS[5],prio:'m',desired:'',desc:'',notes:'',unit:'',cur:0,target:1,steps:[],hist:[],done:false,paused:false,...g};n.id=String(n.id||uid());n.cur=Math.max(0,+n.cur||0);n.target=+n.target>0?+n.target:1;n.steps=(Array.isArray(n.steps)?n.steps:[]).map(s=>{const x={t:String(s.t==null?'':s.t),d:!!s.d};if(DRE.test(s.due||''))x.due=s.due;return x});n.hist=(Array.isArray(n.hist)?n.hist:[]).filter(h=>h&&DRE.test(h.d)).map(h=>({d:h.d,p:cl(+h.p||0)}));n.done=!!n.done;n.paused=!!n.paused;if(!PR[n.prio])n.prio='m';opt(n,'tags',ntg(n.tags));opt(n,'reward',String(n.reward||'').slice(0,200));opt(n,'rg',!!n.rg,false);opt(n,'rec',!!n.rec,false);opt(n,'ord',+n.ord||0,0);opt(n,'lvl',n.lvl==='y'||n.lvl==='q'?n.lvl:'');opt(n,'parent',String(n.parent||''));opt(n,'auto',!!n.auto,false);opt(n,'after',String(n.after||''));opt(n,'wt',!!n.wt,false);if(n.tk===undefined||n.tk===null||n.tk==='')delete n.tk;else n.tk=!!n.tk;if(n.type==='limit'){n.per=['d','w','m'].includes(n.per)?n.per:'d';n.max=Math.max(0,+n.max||0);const L={};if(n.log&&typeof n.log==='object')for(const k in n.log)if(DRE.test(k)&&+n.log[k]>0)L[k]=Math.round(+n.log[k]*100)/100;n.log=L}else{delete n.per;delete n.max;delete n.log}return n}
const stp=(a,k)=>a.map((t,i)=>({t,d:i<k}));
const demo=()=>({v:1,theme:'auto',focus:[],days:[],money:[],pots:[],budget:null,goals:[
{id:'d1',title:'Продать продукции Tasbaka на 2 000 000 ₸',cat:CATS[0],prio:'h',start:'2026-11-01',end:'2026-11-30',type:'num',unit:'₸',cur:600000,target:2000000,hist:[{d:'2026-11-01',p:0},{d:'2026-11-05',p:10},{d:'2026-11-10',p:30}]},
{id:'d2',title:'Создать базу общения с клиентами',cat:CATS[0],prio:'m',start:'2026-11-01',end:'2026-11-20',type:'steps',steps:stp(['Приветствие','Выявление потребностей','Презентация','Работа с возражениями','Закрытие сделки'],2),hist:[{d:'2026-11-01',p:0},{d:'2026-11-08',p:20},{d:'2026-11-10',p:40}]},
{id:'d3',title:'Создать полную систему работы менеджера',cat:CATS[0],prio:'m',start:'2026-11-05',end:'2026-11-30',type:'steps',steps:stp(['Описать воронку продаж','Составить скрипты и шаблоны','Настроить CRM','Внедрить отчётность и показатели','Обучить команду','Провести аудит и доработки'],1),hist:[{d:'2026-11-05',p:0},{d:'2026-11-09',p:17}]},
{id:'d4',title:'Купить межсезонную обувь за 20 000 ₸',cat:CATS[4],prio:'l',start:'2026-11-01',end:'2026-11-14',type:'simple',cur:0,hist:[{d:'2026-11-01',p:0}]},
{id:'d5',title:'Провести 8 тренировок за месяц',cat:CATS[2],prio:'m',start:'2026-11-01',end:'2026-11-30',type:'count',cur:3,target:8,hist:[{d:'2026-11-01',p:0},{d:'2026-11-06',p:13},{d:'2026-11-10',p:38}]}].map(ng),reports:[],tasks:DT()});
const ok=o=>o&&o.v===1&&Array.isArray(o.goals)&&Array.isArray(o.reports)&&o.goals.every(g=>g&&typeof g.title==='string'&&DRE.test(g.start)&&DRE.test(g.end)&&g.end>=g.start&&TY[g.type]);
function load(){try{const r=localStorage.getItem(K);if(r){const o=JSON.parse(r);if(ok(o))return o}}catch(e){}return null}
function save(){TKC={};try{localStorage.setItem(K,JSON.stringify(S))}catch(e){if(!mem)toast('Хранилище недоступно — данные сохраняются только в памяти');mem=1}if(A){clearTimeout(pt);pt=setTimeout(()=>sync(0),800)}}
function rec(g,dp=0){const p=Math.round(pct(g)),t=TD(),l=g.hist[g.hist.length-1],was=l?l.p:0;if(l&&l.d===t)l.p=p;else if(!l||l.p!==p)g.hist.push({d:t,p});const pr=g.parent&&dp<5&&S.goals.find(x=>x.id===g.parent);if(pr&&pr.auto)rec(pr,dp+1);if(p>=100&&was<100&&g.type!=='limit'&&S.goals.includes(g))setTimeout(()=>{boom();toast('🎉 Цель выполнена!'+(g.reward?' Награда: '+g.reward:''))},50)}
const tgRec=t=>{const g=t.goal&&gm(t.goal);if(g&&tkOn(g)){TKC={};rec(g)}};
function upd(g){rec(g);save();render()}
const gm=id=>S.goals.find(g=>g.id===id);
function nxm(e){const[y,m]=e.split('-').map(Number),d=new Date(y,m,1),ym=d.getFullYear()+'-'+pd(d.getMonth()+1);return[ym+'-01',ym+'-'+pd(new Date(d.getFullYear(),d.getMonth()+1,0).getDate()),MN[d.getMonth()]]}
const hasCp=g=>S.goals.some(x=>x.from===g.id);
function cpy(g){const[s0,e0]=nxm(g.end),left=g.steps.filter(x=>!x.d),{id,...r}=g,n=ng({...r,start:s0,end:e0,cur:0,steps:(left.length?left:g.steps).map(x=>({t:x.t,d:false})),hist:[],done:false,paused:false,from:g.id,...(g.type==='limit'?{log:{}}:{})});rec(n);S.goals.push(n);return n}
/* UI-блоки */
const hd=(t,x='')=>`<div class="row hdr">${upBtn()}<h1>${t}</h1><div class="sr">${x}${ftBadge()}<button data-a="srch" title="Поиск" aria-label="Поиск"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg></button><span class="sy m" style="margin:0" title="Состояние синхронизации"${SYK==='off'||SYK==='err'?'':' hidden'}>${SYS[SYK][0]}</span></div></div>`;
const bd=g=>g.wt?`<span class="bg z">🔒 ждёт «${esc(((gm(g.after)||{}).title||'').slice(0,40))}»</span>`:(g.type==='limit'&&st(g)==='prog'?(lused(g)>g.max?'<span class="bg o">Превышено</span>':lused(g)===g.max&&g.max>0?'<span class="bg n">Лимит исчерпан</span>':'<span class="bg d">В лимите</span>'):`<span class="bg ${SL[st(g)][1]}">${SL[st(g)][0]}</span>`)+(near(g)?' <span class="bg n">Дедлайн близко</span>':'');
const br=g=>{const s=st(g);if(g.type==='limit'&&s==='prog'){const u=lused(g),r=g.max?u/g.max:u>0?2:0;return `<div class="bar"><i class="${r>1?'o':r>=.7?'w':'d'}" style="width:${cl(r*100)}%"></i></div>`}return `<div class="bar"><i class="${s==='done'?'d':s==='over'||s==='arc'?'mu':''}" style="width:${pct(g)}%"></i></div>`};
const mn=()=>`<div class="mn"><button data-a="mp" aria-label="Предыдущий месяц">←</button><b>${MN[+U.ym.slice(5)-1]} ${U.ym.slice(0,4)}</b><button data-a="mx" aria-label="Следующий месяц">→</button></div>`;
function shm(d){let[y,m]=U.ym.split('-').map(Number);m+=d;if(m<1){m=12;y--}if(m>12){m=1;y++}U.ym=y+'-'+pd(m);U.cd=TD().slice(0,7)===U.ym?TD():U.ym+'-01'}
const mi=(g,r)=>`<div class="mi" data-a="open" ${ID(g)}><div><b>${esc(g.title)}</b><small>${r}</small></div><span class="bg ${SL[st(g)][1]}">${g.wt?'🔒 ':''}${Math.round(pct(g))}%</span></div>`;
const L=(a,f)=>a.length?`<div class="cd">${a.map(f).join('')}</div>`:'<div class="cd m" style="margin-bottom:10px">Пока пусто</div>';
const card=(g,h)=>`<div class="cd g${near(g)?' nr':''}" data-a="open" ${ID(g)} data-dk="${esc(g.id)}"><div class="row">${h?'<span class="dh" data-a="n" aria-label="Перетащить">⠿</span>':''}<b>${g.lvl?`<span class="lv">${LV[g.lvl]}</span>`:''}${esc(g.title)}</b><div style="text-align:right">${bd(g)}</div></div><div class="m">${g.cat} · ${PR[g.prio]} приоритет · до ${fd(g.end)}${st(g)==='done'?'':' · '+lt(g)}${g.rec?' · ↻ каждый месяц':''}${g.reward?' · 🎁 '+esc(g.reward):''}${tags(g)}</div>${parL(g)}${br(g)}<div class="row" style="margin-top:6px"><span class="m" style="margin:0">${val(g)}</span><b style="flex:none">${Math.round(pct(g))}%</b></div>${pf(g)}${qc(g)}</div>`;
