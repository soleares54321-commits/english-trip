'use strict';
const $=id=>document.getElementById(id);
const YT=window.ytgame&&window.ytgame.IN_PLAYABLES_ENV?window.ytgame:null;
const KEY='trip-save-1';
let RU=true,S={m:0,s:{},seen:0},soundOn=true,paused=false;

const T={
ru:{h:'Путешествие по-английски',p:'Вы летите за границу. Слушайте, отвечайте по-английски, копите мили и штампы в паспорте.',start:'Поехали ✈️',cont:'Продолжить ✈️',passport:'🛂 Мои штампы',back:'‹ Назад',miles:'миль',them:'Вам говорят',you:'Ваш ответ',say:'Скажите по-английски:',pick:'Что ответить?',build:'Соберите фразу:',hint:'Перевод',skip:'Подсказка',next:'Дальше',finish:'Итог',win:'Часть пройдена!',lose:'Жизни кончились',losep:'Послушайте ещё раз — получится.',again:'Ещё раз',map:'Карта поездки',nextl:'Следующий уровень',acc:'Без ошибок',err:'Ошибок',got:'Новый штамп в паспорте: ',all:'Поездка завершена! Все уровни пройдены.',pass:'Паспорт путешественника',stampHint:'Штамп — за все уровни главы',level:'Уровень',playS:'▶ Играть',cont2:'▶ Дальше',done:'Пройдено частей:',nextP:'Следующая часть',nextD:'Следующий диалог',how:'❓ Как играть',howH:'Как играть',view:'👂 Посмотреть диалог целиком',play:'▶️ Играть',part:'часть',of:'из',auto:'▶ Авто',pause:'⏸ Пауза',watch:'Просмотр',iP:'Сначала можно спокойно послушать весь разговор с переводом, а потом проверить себя.',
steps:[['👂','Сначала посмотрите диалог целиком: картинка, голос и перевод.'],['💬','Потом играйте. Вы — путешественник: вам говорят по-английски, а вы выбираете ответ или собираете фразу из слов.'],['❤️','Диалог идёт частями по 10 фраз. На каждую часть три жизни. Каждая ошибка забирает одну.'],['✈️','Мили — это очки. За верные ответы подряд их больше.'],['⭐','Без ошибок — три звезды. Часть можно пройти заново и улучшить.'],['🛂','Паспорт — ваши награды: прошли все диалоги раздела (например «Аэропорт») — получили штамп.']],combo:'серия',ranks:['Турист','Путешественник','Бывалый','Свой человек']},
en:{h:'English Trip',p:'You are travelling abroad. Listen, reply in English, collect miles and passport stamps.',start:'Take off ✈️',cont:'Continue ✈️',passport:'🛂 My stamps',back:'‹ Back',miles:'miles',them:'They say',you:'Your reply',say:'Your reply:',pick:'What do you answer?',build:'Build the sentence:',hint:'',skip:'Hint',next:'Next',finish:'Result',win:'Part complete!',lose:'Out of hearts',losep:'Listen once more and try again.',again:'Try again',map:'Trip map',nextl:'Next level',acc:'No mistakes',err:'Mistakes',got:'New passport stamp: ',all:'Trip complete! You have finished every level.',pass:'Traveller passport',stampHint:'Finish every level of a chapter to get its stamp',level:'Level',playS:'▶ Play',cont2:'▶ Continue',done:'Parts done:',nextP:'Next part',nextD:'Next dialogue',how:'❓ How to play',howH:'How to play',view:'👂 Watch the whole dialogue',play:'▶️ Play',part:'part',of:'of',auto:'▶ Auto',pause:'⏸ Pause',watch:'Watching',iP:'Listen to the whole conversation first, then test yourself.',
steps:[['👂','Watch the whole dialogue first: picture and voice.'],['💬','Then play. You are the traveller: pick your reply or build the sentence.'],['❤️','You have three hearts per level. Each mistake costs one.'],['✈️','Miles are points. Correct answers in a row earn more.'],['⭐','No mistakes means three stars. Replay a level to improve.'],['🛂','The passport holds your rewards: finish every level of a chapter to get its stamp.']],combo:'combo',ranks:['Tourist','Traveller','Explorer','Local']}};
let t=T.ru;

// ---- уровни: каждый диалог делится на 4 части
const LV=[];
GAME.forEach((c,ci)=>c.stops.forEach((s,si)=>{const n=Math.max(1,Math.round(s.p.length/10)),size=Math.ceil(s.p.length/n);
 for(let k=0;k<n;k++)LV.push({id:s.k+'_'+k,c:ci,s:si,k,from:k*size,to:Math.min(s.p.length,(k+1)*size)})}));
const stopOf=l=>GAME[l.c].stops[l.s];
const unlocked=i=>i===0||!!S.s[LV[i-1].id]||!!S.s[LV[i].id];
const doneCount=()=>LV.filter(l=>S.s[l.id]).length;

// ---- сохранение и YouTube
async function load(){let raw=null;try{raw=YT?await YT.game.loadData():localStorage.getItem(KEY)}catch(e){}
 try{if(raw){const o=JSON.parse(raw);if(o&&typeof o.s==='object')S=Object.assign(S,o)}}catch(e){}}
function save(){const raw=JSON.stringify(S);try{if(YT){const r=YT.game.saveData(raw);r&&r.catch&&r.catch(()=>{})}else localStorage.setItem(KEY,raw)}catch(e){}}
function score(){try{if(YT){const r=YT.engagement.sendScore({value:S.m});r&&r.catch&&r.catch(()=>{})}}catch(e){}}

// ---- звук
const au=new Audio();au.preservesPitch=true;let fxCtx=null;
function speak(url,rate){au.pause();au.src=window.SND&&window.SND[url]||url;au.playbackRate=rate||1;au.muted=!soundOn;if(!paused)au.play().catch(()=>{})}
function beep(ok){if(!soundOn||paused)return;try{fxCtx=fxCtx||new (window.AudioContext||window.webkitAudioContext)();const o=fxCtx.createOscillator(),g=fxCtx.createGain(),n=fxCtx.currentTime;
 o.type='sine';o.frequency.setValueAtTime(ok?660:200,n);if(ok)o.frequency.setValueAtTime(990,n+.09);g.gain.setValueAtTime(.12,n);g.gain.exponentialRampToValueAtTime(.001,n+.28);o.connect(g).connect(fxCtx.destination);o.start(n);o.stop(n+.3)}catch(e){}}

// ---- экраны
let screen='title';
function show(id){screen=id;document.querySelectorAll('.scr').forEach(e=>e.classList.toggle('on',e.id===id));if(id!=='play'){au.pause();clearTimeout(tm)}}
function texts(){$('tH').textContent=t.h;$('tP').textContent=t.p;$('go').textContent=doneCount()?t.cont:t.start;$('pass').textContent=t.passport;$('how').textContent=t.how;
 $('mBack').textContent=$('pBack').textContent=t.back;$('mPass').textContent='🛂';$('mPass').setAttribute('aria-label',t.passport);$('hint').textContent=t.hint;$('ti').src=GAME[0].img}
const mw=n=>!RU?t.miles:n%10===1&&n%100!==11?'миля':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'мили':'миль';
const milesTxt=n=>'✈️ '+n+' '+mw(n);
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function showMap(){show('map');$('mMiles').textContent=milesTxt(S.m);const box=$('list');box.innerHTML='';let target=null;
 const cur=LV.findIndex((l,i)=>!S.s[l.id]&&unlocked(i));
 GAME.forEach((c,ci)=>{const h=el('div','chap col'),img=el('img');img.src=c.img;img.alt='';img.loading='lazy';const d=el('div');d.append(el('b','',(ci+1)+'. '+(RU?c.ru:c.en)),el('small','',c.stops.filter((x,si)=>LV.filter(l=>l.c===ci&&l.s===si).every(l=>S.s[l.id])).length+' / '+c.stops.length+(RU?' диалогов':' dialogues')));h.append(img,d);box.append(h);
  // одна строка = один диалог = одна кнопка; части идут друг за другом внутри
  c.stops.forEach((s,si)=>{const ids=LV.map((l,i)=>i).filter(i=>LV[i].c===ci&&LV[i].s===si),got=ids.filter(i=>S.s[LV[i].id]).length,full=got===ids.length;
   const next=ids.find(i=>!S.s[LV[i].id]),idx=full?ids[0]:next,open=full||unlocked(idx);
   const row=el('div','stop col'),nm=el('div','nm',(si+1)+'. '+(RU?s.ru:s.en));if(RU)nm.append(el('small','',s.en));
   if(got)nm.append(el('small','prog',full?stars(Math.min(...ids.map(i=>S.s[LV[i].id]))):t.done+' '+got+' '+t.of+' '+ids.length));
   const bt=el('button','go'+(full?' done':''),full?t.again:got?t.cont2:t.playS);bt.disabled=!open;bt.onclick=()=>showIntro(idx);
   if(ids.includes(cur))target=row;row.append(nm,bt);box.append(row)})});
 if(doneCount()===LV.length)box.prepend(el('h2','col',t.all));
 box.scrollTop=0;if(target)box.scrollTop=target.offsetTop-box.offsetTop-box.clientHeight/3}
let passFrom='title';
function showPassport(){passFrom=screen;show('passport');$('pH').textContent=t.pass;$('pMiles').textContent=milesTxt(S.m);
 const got=GAME.map((c,ci)=>LV.filter(l=>l.c===ci).every(l=>S.s[l.id]));const n=got.filter(Boolean).length;
 $('pRank').textContent=t.ranks[Math.min(3,Math.floor(n/2))]+' · '+t.stampHint;const box=$('stamps');box.innerHTML='';
 GAME.forEach((c,ci)=>{const e=el('div','stamp'+(got[ci]?' got':''));e.append(el('span','',got[ci]?c.icon:'·'),el('div','',RU?c.ru:c.en));box.append(e)})}

// ---- игра
let li=0,L=null,st=null,i=0,hearts=3,errs=0,combo=0,run=0,locked=false,done=false,tm=null,dirty=false,mode='';
const shuf=a=>{a=a.slice();for(let k=a.length-1;k>0;k--){const j=Math.random()*(k+1)|0;[a[k],a[j]]=[a[j],a[k]]}return a};
const url=n=>st.a+String(n).padStart(2,'0')+'.mp3';
const mine=p=>p.w==='m';
// ---- как играть, вступление к уровню, просмотр диалога целиком
let auto=false,helpFrom='title';
function showHelp(){helpFrom=screen;show('help');$('hH').textContent=t.howH;$('hBack').textContent=t.back;$('hGo').textContent=t.start;const b=$('hList');b.innerHTML='';
 t.steps.forEach(([ic,x])=>{const d=el('div','step');d.append(el('span','',ic),el('div','',x));b.append(d)})}
function showIntro(idx){li=idx;L=LV[idx];st=stopOf(L);show('intro');$('iBack').textContent=t.back;$('iPic').src=picFor(st.p[L.from]);
 const parts=LV.filter(l=>l.c===L.c&&l.s===L.s).length;$('iH').textContent=(RU?st.ru:st.en)+' · '+t.part+' '+(L.k+1)+' '+t.of+' '+parts;$('iP').textContent=t.iP;$('iView').textContent=t.view;$('iPlay').textContent=t.play}
function watch(){show('play');mode='view';auto=false;i=0;look()}
function look(){clearTimeout(tm);const p=st.p[i];$('hearts').textContent=t.watch;$('miles').textContent=(i+1)+' / '+st.p.length;
 $('prog').firstElementChild.style.width=((i+1)/st.p.length*100)+'%';setPic(p);$('opts').innerHTML='';
 $('who').textContent=mine(p)?(RU?'Вы':'You'):(RU?'Собеседник':'Other person');$('line').textContent=p.en;$('sub').textContent=RU?p.ru:'';
 ['prev','rep','slow','auto','next'].forEach(x=>$(x).hidden=false);$('hint').hidden=true;$('prev').disabled=i===0;$('auto').textContent=auto?t.pause:t.auto;
 $('next').textContent=i===st.p.length-1?'▶️':'›';speak(url(p.n))}
au.addEventListener('ended',()=>{if(mode==='view'&&auto&&screen==='play')tm=setTimeout(()=>{if(i<st.p.length-1){i++;look()}else{auto=false;$('auto').textContent=t.auto}},500)});
function start(idx){mode='';$('prev').hidden=$('auto').hidden=true;li=idx;L=LV[idx];st=stopOf(L);i=L.from;hearts=3;errs=0;combo=0;run=0;show('play');hud();turn()}
function hud(){$('hearts').textContent='❤️'.repeat(hearts)+'🤍'.repeat(3-hearts);$('miles').textContent=milesTxt(S.m+run)}
function picFor(p){return st.pics[Math.max(0,Math.min(p.s,st.pics.length)-1)]}
// картинка меняется только когда уже загрузилась — без чёрных провалов
const loaded={};let wantPic='';
function preload(u){if(!loaded[u]){const im=new Image();loaded[u]=new Promise(r=>{im.onload=im.onerror=()=>r()});im.src=u}return loaded[u]}
function setPic(p){const u=picFor(p);wantPic=u;preload(u).then(()=>{if(wantPic===u)$('pic').style.backgroundImage='url("'+u+'")'});
 const nx=st.p[st.p.indexOf(p)+1];if(nx)preload(picFor(nx))}
function turn(){clearTimeout(tm);au.pause();const p=st.p[i];locked=false;done=false;dirty=false;
 $('prog').firstElementChild.style.width=((i-L.from)/(L.to-L.from)*100)+'%';setPic(p);
 $('opts').innerHTML='';$('next').hidden=true;$('next').textContent=i===L.to-1?t.finish:t.next;$('panel').scrollTop=0;
 if(!mine(p)){mode='listen';$('who').textContent=t.them;$('line').textContent=p.en;$('sub').textContent='';$('hint').hidden=!RU;$('rep').hidden=$('slow').hidden=false;$('next').hidden=false;speak(url(p.n));return}
 const words=p.en.split(/\s+/);const turnNo=st.p.slice(L.from,i).filter(mine).length;
 mode=turnNo%3===2&&words.length>=3&&words.length<=8?'build':'pick';
 $('who').textContent=t.you;$('hint').hidden=false;$('hint').textContent=t.skip;$('rep').hidden=$('slow').hidden=true;
 if(RU){$('line').textContent=p.ru;$('sub').textContent=mode==='build'?t.build:t.say}
 else{const prev=st.p[i-1];$('line').textContent=prev?'“'+prev.en+'”':t.pick;$('sub').textContent=mode==='build'?t.build+' '+p.en.replace(/[\w']/g,'').trim():t.pick}
 if(mode==='build'&&!RU)mode='pick';
 mode==='build'?buildUI(p,words):pickUI(p)}
function pickUI(p){const used=new Set([p.en]),pool=[];
 shuf(st.p.map((q,k)=>[q,k])).filter(([q,k])=>mine(q)&&Math.abs(k-i)>2).sort((a,b)=>Math.abs(a[0].en.length-p.en.length)-Math.abs(b[0].en.length-p.en.length)).forEach(([q])=>{if(!used.has(q.en)&&pool.length<5){used.add(q.en);pool.push(q.en)}});
 shuf([p.en,...shuf(pool).slice(0,2)]).forEach(x=>{const b=el('button','opt',x);b.dataset.ok=x===p.en?'1':'';b.onclick=()=>{if(locked||b.classList.contains('bad'))return;
   if(x===p.en){b.classList.add('ok');good()}else{b.classList.add('bad');miss()}};$('opts').append(b)})}
let want=[],pos=0,chips=[];
function buildUI(p,words){want=words;pos=0;const built=el('div');built.id='built';const bank=el('div');bank.id='bank';let order=shuf(words.map((w,k)=>k));
 if(order.every((v,k)=>v===k))order.reverse();
 chips=order.map(k=>{const b=el('button','chip',words[k]);b.onclick=()=>{if(locked)return;if(words[k]===want[pos]){b.classList.add('used');built.append(el('span','chip',words[k]));pos++;if(pos===want.length)good()}else{b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),350);miss()}};bank.append(b);return b});
 $('opts').append(built,bank)}
function float(txt){const f=$('float');f.textContent=txt;f.classList.remove('go');void f.offsetWidth;f.classList.add('go')}
function good(){locked=true;done=true;const p=st.p[i];if(!dirty){combo++;const add=(mode==='build'?15:10)+Math.min(10,(combo-1)*2);run+=add;float('+'+add+(combo>1?' · '+t.combo+' ×'+combo:''))}
 beep(true);hud();$('line').textContent=p.en;$('sub').textContent=RU?p.ru:'';$('hint').hidden=true;$('rep').hidden=$('slow').hidden=false;$('next').hidden=false;tm=setTimeout(()=>speak(url(p.n)),300)}
function miss(){dirty=true;combo=0;errs++;hearts--;beep(false);hud();if(hearts<=0){locked=true;tm=setTimeout(lose,700)}}
function advance(){if(mode==='view'){if(i<st.p.length-1){i++;look()}else showIntro(li);return}if(i<L.to-1){i++;turn()}else win()}
function win(){const n=errs===0?3:errs===1?2:1,first=!S.s[L.id],was=chapterDone(L.c);
 const gain=first?run+n*20:Math.max(0,(n-S.s[L.id])*20);S.m+=gain;S.s[L.id]=Math.max(n,S.s[L.id]||0);save();score();
 const stamp=!was&&chapterDone(L.c);result(true,stars(n),t.win,(errs?t.err+': '+errs:t.acc)+' · +'+gain+' '+mw(gain)+(stamp?' · '+t.got+GAME[L.c].icon+' '+(RU?GAME[L.c].ru:GAME[L.c].en):'')+(doneCount()===LV.length?' · '+t.all:''))}
const chapterDone=ci=>LV.filter(l=>l.c===ci).every(l=>S.s[l.id]);
function lose(){result(false,'💔',t.lose,t.losep)}
function result(won,s,h,p){show('res');$('stars').textContent=s;$('rH').textContent=h;$('rP').textContent=p;
 const nx=li+1<LV.length;$('rNext').hidden=!(won&&nx);$('rNext').textContent=nx&&LV[li+1].s===L.s&&LV[li+1].c===L.c?t.nextP:t.nextD;$('rAgain').textContent=t.again;$('rMap').textContent=t.map}

$('how').onclick=showHelp;$('hBack').onclick=()=>show('title');$('hGo').onclick=showMap;$('iBack').onclick=showMap;$('iPlay').onclick=()=>start(li);$('iView').onclick=watch;
$('prev').onclick=()=>{if(i>0){i--;look()}};$('auto').onclick=()=>{auto=!auto;if(auto)look();else{clearTimeout(tm);au.pause();$('auto').textContent=t.auto}};
$('go').onclick=showMap;$('pass').onclick=showPassport;$('mPass').onclick=showPassport;
$('mBack').onclick=()=>{texts();show('title')};$('pBack').onclick=()=>passFrom==='map'?showMap():show('title');
$('quit').onclick=()=>mode==='view'?showIntro(li):showMap();$('rMap').onclick=showMap;$('rAgain').onclick=()=>start(li);$('rNext').onclick=()=>LV[li+1].k?start(li+1):showIntro(li+1);
$('next').onclick=advance;$('rep').onclick=()=>speak(url(st.p[i].n));$('slow').onclick=()=>speak(url(st.p[i].n),.75);
$('hint').onclick=()=>{const p=st.p[i];if(mode==='listen'){$('sub').textContent=p.ru;$('hint').hidden=true;return}
 if(locked)return;dirty=true;combo=0;
 if(mode==='pick'){const w=[...$('opts').children].find(b=>!b.dataset.ok&&!b.classList.contains('bad'));if(w){w.classList.add('bad')}$('hint').hidden=true}
 else{const c=chips.find(b=>!b.classList.contains('used')&&b.textContent===want[pos]);c&&c.click();dirty=true}};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(screen==='play')$('quit').click();else if(screen==='res'||screen==='intro')showMap();else if(screen==='help')show('title');else if(screen==='passport')$('pBack').click();else if(screen==='map')$('mBack').click()});
document.addEventListener('contextmenu',e=>e.preventDefault());

async function boot(){
 let lang='ru';
 if(YT){try{lang=await YT.system.getLanguage()}catch(e){lang='en'}
  try{soundOn=YT.system.isAudioEnabled();YT.system.onAudioEnabledChange(v=>{soundOn=v;au.muted=!v});
   YT.system.onPause(()=>{paused=true;au.pause();clearTimeout(tm);if(fxCtx)fxCtx.suspend();save()});
   YT.system.onResume(()=>{paused=false;if(fxCtx)fxCtx.resume()})}catch(e){}}
 else{const q=new URLSearchParams(location.search).get('lang');if(q)lang=q}
 RU=String(lang).toLowerCase().startsWith('ru');t=RU?T.ru:T.en;document.documentElement.lang=RU?'ru':'en';
 await load();texts();show('title');
 // не только по кадру: в скрытом окне кадры не идут, а YouTube ждёт сигналы
 let sent=false;const ready=()=>{if(sent)return;sent=true;try{YT&&YT.game.firstFrameReady();YT&&YT.game.gameReady()}catch(e){}};
 requestAnimationFrame(()=>requestAnimationFrame(ready));setTimeout(ready,300)}
boot();
