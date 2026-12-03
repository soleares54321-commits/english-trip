'use strict';
// Раздел «Слова»: тема → наборы по 10 → список со звуком → 4 теста, как в приложении LearnWords.
// Набор засчитан = пройдены все 4 теста. Ошибка считается один раз на слово.
{
const L=()=>RU?{btn:'📚 Слова',tap:'👆 Нажмите на картинку, чтобы услышать слово',passed:'тестов пройдено',start:'Начать тест',load:'Загрузка…',added:'Вам добавлено',had:'Мили за этот тест уже получены',none:'В этот раз без миль: много ошибок',total:'Всего у вас:',back:'‹ Назад',set:'Набор',of:'из',words:'слов',tests:'Тесты',test:'Тест',err:'Ошибок',
 names:[['Слушай и выбирай','Звучит слово — выбери картинку'],['Картинка и слово','Выбери слово к картинке'],['Пары слов','Соедини слово и перевод'],['Слова и картинки','Соедини слово и картинку']],
 done:'пройден!',next:'Тест',again:'Ещё раз',toSet:'К словам',full:'Набор засчитан ✓'}
:{btn:'📚 Words',tap:'👆 Tap a picture to hear the word',passed:'tests passed',start:'Start test',load:'Loading…',added:'You earned',had:'Miles for this test already earned',none:'No miles this time: too many mistakes',total:'Your total:',back:'‹ Back',set:'Set',of:'of',words:'words',tests:'Tests',test:'Test',err:'Mistakes',
 names:[['Listen and choose','Hear the word, pick the picture'],['Picture and word','Pick the word for the picture'],['Listen and match','Match the sound and the picture'],['Words and pictures','Match the word and the picture']],
 done:'complete!',next:'Test',again:'Again',toSet:'Back to words',full:'Set complete ✓'};
// в английском интерфейсе перевода нет, поэтому тест 3 — «звук и картинка»
let th=0,sn=0,tn=0,errs=0,n=0,lock=false,timer=null,word=null,run=0;
const set=()=>WORDS[th].sets[sn], id=(a,b)=>WORDS[a].k+(b+1);
const mask=(a,b)=>(S.w&&S.w[id(a,b)])||0, bits=m=>[0,1,2,3].filter(k=>m>>k&1).length;
const learned=a=>WORDS[a].sets.filter((x,b)=>mask(a,b)===15).length;
const src=w=>{const u=w[2]+'.jpg';return window.SND&&window.SND[u]||u};
const say=w=>speak(w[2]+'.mp3');
const later=(f,ms)=>{const r=run;timer=setTimeout(()=>{if(r===run&&!paused)f();else if(r===run)later(f,500)},ms)};
const stop=()=>{run++;clearTimeout(timer);au.pause()};
function themes(){stop();const t=L();show('wthemes');$('wtBack').textContent=t.back;
 $('wtCount').textContent=WORDS.reduce((s,x,a)=>s+learned(a)*10,0)+' / '+WORDS.reduce((s,x)=>s+x.sets.length*10,0)+' '+t.words;
 const box=$('wtList');box.innerHTML='';WORDS.forEach((x,a)=>{const b=el('button','card theme col'),d=el('div','',RU?x.ru:x.en);
  d.append(el('small','',learned(a)*10+' '+t.of+' '+x.sets.length*10+' '+t.words));b.append(el('span','',x.icon),d);b.onclick=()=>{th=a;sets()};box.append(b)})}
function sets(){stop();const t=L(),x=WORDS[th];show('wsets');$('wsBack').textContent=t.back;$('wsName').textContent=x.icon+' '+(RU?x.ru:x.en);
 const box=$('wsList');box.innerHTML='';x.sets.forEach((s,b)=>{const m=mask(th,b),row=el('div','stop col'),nm=el('div','nm',t.set+' '+(b+1)+(m===15?' ✓':''));
  nm.append(el('small','',s.slice(0,3).map(w=>w[0]).join(', ')+'…'),el('small','prog',t.tests+': '+bits(m)+' '+t.of+' 4'));
  const bt=el('button','go'+(m===15?' done':''),'▶');bt.setAttribute('aria-label',t.set+' '+(b+1));bt.onclick=()=>{sn=b;open()};row.append(nm,bt);box.append(row)})}
function open(){const r=run;if(!window.PACK)return list();toast(L().load);PACK('wp-'+WORDS[th].k+'-'+(sn+1)).then(()=>{$('toast').classList.remove('on');if(r===run&&screen==='wsets')list()})}
function tests(){stop();const t=L(),m=mask(th,sn);show('wtests');$('toast').classList.remove('on');$('wsTBack').textContent=t.back;
 $('wsTH').textContent=t.tests+' · '+t.set+' '+(sn+1);$('wsTP').textContent=t.passed+': '+bits(m)+' '+t.of+' 4';const box=$('wlTests');box.innerHTML='';
 t.names.forEach((x,k)=>{const d=m>>k&1,b=el('button','card tcard col'+(d?' done':'')),tx=el('div','',x[0]);tx.append(el('small','',x[1]));b.append(el('span','',d?'✓':k+1),tx);b.onclick=()=>test(k);box.append(b)});
 const nx=[0,1,2,3].find(i=>!(m>>i&1));$('wsTGo').textContent=nx===undefined?t.again:t.start+' '+(nx+1);$('wsTGo').onclick=()=>test(nx||0)}
function list(){stop();const t=L();show('wlist');$('wlBack').textContent=t.back;$('wlTest').textContent=t.tests;$('wlTip').textContent=t.tap;toast(t.tap);
 const g=$('wlGrid');g.innerHTML='';set().forEach(w=>{const c=el('button','card'),im=el('img');im.src=src(w);im.alt='';c.append(im,el('div','',w[0]));if(RU)c.append(el('small','',w[1]));c.append(el('i','snd','🔊'));c.onclick=()=>{$('toast').classList.remove('on');g.querySelectorAll('.play').forEach(x=>x.classList.remove('play'));void c.offsetWidth;c.classList.add('play');say(w)};g.append(c)});
 g.parentNode.scrollTop=0}
let toastT=0;function toast(x){const e=$('toast');e.textContent=x;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),3500)}
function card(w,text,pic){const c=el('button','card');if(pic){const im=el('img');im.src=src(w);im.alt='';c.append(im)}if(text!==undefined)c.append(el('div','',text));return c}
function head(){$('wqCount').textContent=n+' / 10';$('wqErr').textContent=L().err+': '+errs}
function test(k){stop();tn=k;errs=0;n=0;lock=false;$('toast').classList.remove('on');const t=L();
 show('wq');$('wqH').textContent=t.test+' '+(tn+1)+' · '+t.names[tn][0];$('wqH').style.fontSize='19px';
 tn<2?quiz(shuf(set())):pairs(shuf(set()))}
function quiz(left){const body=$('wqBody');body.innerHTML='';head();if(!left.length)return finish();
 word=left[0];lock=false;let miss=false;const opts=shuf([word,...shuf(set().filter(w=>w!==word)).slice(0,3)]);
 $('wqRep').hidden=tn!==0;
 if(tn===1){const im=el('img');im.id='wqPrompt';im.src=src(word);im.alt='';body.append(im)}
 const g=el('div','wgrid');opts.forEach(w=>{const c=tn===0?card(w,undefined,true):card(w,w[0],false);if(tn===1)c.style.padding='16px 6px';
  c.onclick=()=>{if(lock||c.classList.contains('bad'))return;
   if(w===word){lock=true;c.classList.add('ok');if(tn===0)c.append(el('div','',w[0]));beep(true);n++;head();if(tn===1)later(()=>say(word),300);later(()=>quiz(left.slice(1)),tn===1?1400:900)}
   else{c.classList.add('bad');beep(false);if(!miss){miss=true;errs++;head()}}};g.append(c)});
 body.append(g);if(tn===0)say(word)}
// пары как в приложении: сначала любая кнопка (слева или справа), потом вторая
function pairs(left){const body=$('wqBody');body.innerHTML='';head();if(!left.length)return finish();
 $('wqRep').hidden=true;const batch=left.slice(0,5),box=el('div','pairs'),a=el('div'),b=el('div');let sel=null,rest=batch.length,busy=false;const missed=new Set();
 const sound=tn===2&&!RU;
 const hook=(w,c,heard)=>{c.onclick=()=>{if(busy||c.classList.contains('ok'))return;
   if(!sel){sel={w,c,heard};c.classList.add('sel');if(heard)say(w);return}
   if(sel.c===c)return;const s=sel;sel=null;s.c.classList.remove('sel');
   if(s.w===w){s.c.classList.add('ok');c.classList.add('ok');beep(true);if(tn===2||tn===3)say(w);n++;head();
    later(()=>{s.c.classList.add('gone');c.classList.add('gone');if(!--rest)pairs(left.slice(5))},700)}
   else{busy=true;s.c.classList.add('sel');c.classList.add('bad');beep(false);later(()=>{s.c.classList.remove('sel');c.classList.remove('bad');busy=false},700);
    if(!missed.has(s.w)){missed.add(s.w);errs++;head()}}};return c};
 shuf(batch).forEach(w=>a.append(hook(w,sound?card(w,'🔊'):card(w,tn===2?w[1]:w[0]),sound)));
 shuf(batch).forEach(w=>b.append(hook(w,tn===2&&!sound?card(w,w[0]):card(w,undefined,true),false)));
 box.append(a,b);body.append(box)}
function finish(){const t=L();S.w=S.w||{};const old=mask(th,sn),m=old|1<<tn;S.w[id(th,sn)]=m;
 const gain=old>>tn&1?0:Math.max(0,10-errs);S.m+=gain;save();score();
 show('wres');$('wrH').textContent=t.test+' '+(tn+1)+' '+t.done;$('wrP').textContent=t.err+': '+errs+(m===15?' · '+t.full:'');
 const box=$('wrMiles');box.textContent=gain?'✈️ '+(RU&&gain%10===1&&gain%100!==11?'Вам добавлена':t.added)+' '+gain+' '+mw(gain):old>>tn&1?t.had:t.none;box.append(el('small','',t.total+' '+S.m+' '+mw(S.m)));
 const nx=m===15?(tn<3?tn+1:undefined):[0,1,2,3].find(i=>!(m>>i&1));$('wrNext').hidden=nx===undefined;$('wrNext').textContent=t.next+' '+(nx+1)+' →';$('wrNext').onclick=()=>test(nx);
 $('wrAgain').textContent=t.again;$('wrSet').textContent=t.toSet}
const home=()=>{stop();mode='';texts();show('title')};
const homeBtn=cls=>{const e=el('button',cls+' home','🏠');e.setAttribute('aria-label','Home');e.onclick=home;return e};
for(const id of ['wlName','wsTName'])$(id).replaceWith(homeBtn('pill'));
for(const id of ['wsets','wq','play','intro','passport']){const bar=document.querySelector('#'+id+' .bar');bar.insertBefore(homeBtn('pill'),bar.children[1]||null)}
for(const id of ['res','wres'])$(id).append(homeBtn('btn w'));
// «Как играть»: про слова и мили за них (всё выше — про диалоги)
T.ru.steps.push(['📚','Кнопка «Слова» на главной: выберите тему, потом набор из 10 слов. Нажмите на картинку, чтобы услышать слово.'],
 ['📝','Кнопка «Тесты» вверху набора открывает 4 теста. Их можно проходить в любом порядке. Набор засчитан ✓, когда пройдены все четыре.'],
 ['✈️','За тесты слов тоже дают мили: 10 минус число ошибок. Мили начисляются за первое прохождение каждого теста.'],
 ['🏠','Домик вверху сразу возвращает на главную.']);
T.en.steps.push(['📚','The Words button on the home screen: pick a topic, then a set of 10 words. Tap a picture to hear the word.'],
 ['📝','The Tests button at the top of a set opens 4 tests. Take them in any order. A set is complete ✓ when all four are passed.'],
 ['✈️','Word tests earn miles too: 10 minus your mistakes, the first time you pass each test.'],
 ['🏠','The house at the top takes you straight home.']);
// паспорт: все 6 штампов видны сразу, бледные; заработанный становится ярким
const STAMPS=[['Аэропорт','Airport','🛫'],['В самолёте','On the plane','✈️'],['Отель','Hotel','🏨'],['Ресторан','Restaurant','🍝'],['Продуктовый','Grocery store','🛒'],['Шопинг','Shopping','🛍️']];
const oldPass=showPassport;showPassport=function(){oldPass();const box=$('stamps');box.innerHTML='';
 STAMPS.forEach(([ru,en,icon],ci)=>{const c=GAME[ci],all=LV.filter(l=>l.c===ci),got=!!c&&all.every(l=>S.s[l.id]);
  const e=el('div','stamp'+(got?' got':''));e.append(el('span','',icon),el('div','',c?(RU?c.ru:c.en):(RU?ru:en)));
  if(c)e.append(el('small','',got?'✓':c.stops.filter((x,si)=>all.filter(l=>l.s===si).every(l=>S.s[l.id])).length+' / '+c.stops.length));box.append(e)})};
$('pass').onclick=$('mPass').onclick=()=>showPassport();
const btn=$('wordsBtn');btn.onclick=themes;
const oldTexts=texts;texts=function(){oldTexts();btn.textContent=L().btn};btn.textContent=L().btn;
$('wtBack').onclick=()=>{stop();texts();show('title')};$('wsBack').onclick=themes;$('wlBack').onclick=sets;
$('wqQuit').onclick=tests;$('wlTest').onclick=tests;$('wsTBack').onclick=list;$('wqRep').onclick=()=>say(word);$('wrAgain').onclick=()=>test(tn);$('wrSet').onclick=list;
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const m={wthemes:'wtBack',wsets:'wsBack',wlist:'wlBack',wq:'wqQuit',wtests:'wsTBack',wres:'wrSet'}[screen];if(m){e.stopImmediatePropagation();$(m).click()}},true);
}
