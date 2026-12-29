/* Poker with friends. The server (server/poker.js) shuffles, holds every hand and moves the table on; this file asks it for news while the
   table is open, draws what it is told with the pieces from cards.js, and sends what you do.
   Credits stay in the settings. When you sit down or get up the server sends a line saying how many to take or add. The line is counted once,
   and the server hears that it was. */
(function(){
'use strict';
const K=window.RU.kit,U=window.CARDS.ui,D=window.DECK,{$,esc,toast,oops,feel}=K,{num,btn,off,seg}=U,now=()=>Date.now(),KEY='ru-table';
const WHY={old_app:'One of them needs to open the newest Sqiggle once first.',not_friends:'You need to be friends first.',busy:'You already sit at a table. Leave that one first.',full:'That table is full.',alone:'You need at least one other player.',gone:'That table is closed.',moved:'',offline:'You are offline. Try again in a moment.',signed_out:'You were signed out. Sign in to keep playing.',too_many:'Too many tries. Wait a little and try again.'};
const why=e=>WHY[e]??'That did not go through. Try again in a moment.';
const me=()=>window.ACCT?.me;
let N=null,at=0,asks=[],told=new Set(),busy=false,sending=false,timer=0,auto=0,looked=false,F={who:[],stake:0,size:6,fill:true};
// of: whose. id: the table you sit at. seen: lines of credits already counted. ack: those the server hasn't heard about.
let L=null;
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(_){}const a=me();L=a?s&&s.of==a.id?s:{of:a.id,id:'',seen:[],ack:[]}:null}
const keep=()=>{try{L?localStorage.setItem(KEY,JSON.stringify(L)):localStorage.removeItem(KEY)}catch(_){}};

/* ---------- talking to the server ---------- */
async function api(path,body={}){const a=me(),ack=[...L.ack];let r;try{r=await window.ACCT.api(path,{...body,...(path=='table'?{got:ack}:{})})}catch(e){throw Error(e.code||e.message)}
  if(me()!==a||!L)throw Error('gone_away');if(path=='table')L.ack=L.ack.filter(x=>!ack.includes(x));
  for(const o of r.owed||[]){if(!L.ack.includes(o.id))L.ack.push(o.id);if(!L.seen.includes(o.id)){L.seen=[...L.seen,o.id].slice(-300);U.add(o.n)}}keep();return r}
const showing=()=>U.on()&&U.net()&&!$('vPuzzles').hidden&&document.visibilityState!='hidden';
function next(ms){clearTimeout(timer);if(!me()||!showing())return;const T=N?.T,l=N?Math.max(0,at+N.left-now()):0;
  // Right after the next thing is due, or often enough to see what a friend does.
  timer=setTimeout(refresh,ms??(!N?8000:N.wait||N.left==null?2200:T.turn==N.me?4000:T.turn>=0&&T.seats[T.turn].hum?Math.min(l+150,1000):Math.max(300,Math.min(l+90,1500))))}
async function refresh(){if(busy||sending)return next(300);if(!me())return;if(!L)load();busy=true;let ms;
  try{const r=await api('table',L.id?{id:L.id}:{});if(L.id){if(r.table&&!sending)take(r.table)}else lists(r)}
  catch(e){if(e.message=='gone')shut(true);else ms=4000}
  finally{busy=false;looked=true;if(L?.ack.length&&!L.id)setTimeout(refresh,50);else next(ms)}}
function lists(r){const was=JSON.stringify([L.id,asks]);if(r.mine&&!L.id){L.id=r.mine;keep()}asks=r.asks||[];if(JSON.stringify([L.id,asks])!=was||!looked){looked=true;draw();if(L.id)next(0)}}
// The table is gone, or you were away so long that you got your credits back.
function shut(say){N=null;auto=0;if(L){L.id='';keep()}U.calm();if(say)toast('You are no longer at that table');draw();if(me())refresh()}
function draw(){if(U.on()&&U.net())U.again()}

/* ---------- news ---------- */
function take(V){const old=N,T=V.T,o=old?.id==V.id?old.T:null;if(o&&T.k<o.k)return;
  if(U.held())return setTimeout(()=>{if(N===old)take(V)},60);// drawing under a finger would lose the tap
  if(!o||o.n!=T.n)U.clear();N=V;at=now();if(L.id!=V.id){L.id=V.id;keep()}
  const my=T.turn==V.me,same=o&&JSON.stringify([o,old.wait])==JSON.stringify([T,V.wait]);
  if(!my)U.calm();if(same)return bar();
  if(o){if(o.n!=T.n){auto=0;feel('lay',{n:4})}
    else if(T.over&&!o.over){const w=T.over.won[V.me];feel(w?w>=T.bb*20?'big':'found':'pass',5);if(w&&T.over.shown&&D.kind(T.over.val[V.me])>5)K.confetti(['#ffc93d','#ffffff','#a98bff'])}
    else if(T.board.length>o.board.length)feel('lay',{n:T.board.length-o.board.length});
    else{const i=T.seats.findIndex((s,i)=>i!=V.me&&s.say&&s.say!=o.seats[i]?.say);if(i>=0)U.sayMove(T,i)}
    T.seats.forEach(s=>{if(s.hum&&s.name!=T.seats[V.me].name&&!o.seats.some(x=>x.name==s.name))toast(`${s.name} sat down`)});
    if(my&&o.turn!=V.me&&!auto)feel('turn',0)}
  if(my&&auto){auto=0;return act(D.options(T).call?'fold':'call')}
  draw()}
async function send(path,body,done){if(sending)return;sending=true;draw();
  try{const r=await api(path,body);sending=false;done?.(r);if(r.table)take(r.table);draw();next()}
  catch(e){sending=false;if(e.message=='gone_away')return;if(e.message=='gone'&&L.id)return shut(true);const m=why(e.message);if(m)oops(m);draw();next(0)}}
const move=(what,more,done)=>send('table/play',{id:L.id,do:what,...more},done);
function act(k,to){feel(k=='fold'?'back':k=='call'&&!D.options(N.T).call?'tick':'place',{});return move(k,{k:N.T.k,to})}

/* ---------- drawing ---------- */
const brings=i=>{const [,bb,buy]=U.STAKES[i],c=U.chips();return c>=buy?buy:!i&&c>=U.LEAST?c:0},stakeOf=bb=>U.STAKES.findIndex(s=>s[1]==bb),names=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
const face=f=>K.avHTML(f.username,K.PAL[(f.card?.c||0)%K.PAL.length],f.card?.e||'','',f.card?.a||'');
const box=(t,n,id,l)=>`<div class="glass empty"><b>${t}</b><p class="note">${n}</p><button type="button" class="big pri" id="${id}" style="margin-top:14px">${l}</button></div>`;
const people=(k,fs,on,yes='Invited')=>`<div class="foes">${fs.map(f=>`<button type="button" class="${window.HERE?.cls(f.id)||''}" data-c="${k}${esc(f.username)}" ${window.HERE?.mark(f.id)||''} aria-pressed="${on(f.username)}"${f.poker?'':' disabled'}><span class="hw">${face(f)}</span><span><b>${esc(f.username)}</b><small>${f.poker?(window.HERE?.word('Online · ')||'')+(on(f.username)?yes:'Tap to invite'):'Needs to open the newest Sqiggle first'}</small></span></button>`).join('')}</div>`;
function lobby(){const a=me(),top=`<h2>Texas hold'em</h2>${U.against()}`,fs=a?.username&&window.YOU?.friends();
  if(!a)return top+box('Play with friends','You each need a free account, so everyone can find the table.','onSign','Sign in or create an account');
  if(!a.username)return top+box('Pick a username','Friends use it to find you.','onName','Add a username');
  const cards=asks.map(x=>{const n=brings(stakeOf(x.bb));return `<div class="glass pk-a"><b>${esc(names(x.who||[]))} saved you a seat</b><small>Blinds ${num(x.bb/2)} and ${num(x.bb)}${n?`, you bring ${num(n)}`:`. You need ${num(x.buy)} credits`}</small><div class="cd-2 l">${btn('no'+x.id,'Not now')}${btn('join'+x.id,'Join','pri',off(n&&!sending))}</div></div>`}).join('');
  if(!fs)return top+cards+'<p class="note" style="text-align:center;padding:24px 0">Loading your friends…</p>';
  if(!fs.length)return top+cards+box('Add a friend first','Send them your invite link. Once they accept, you can play here.','onFriends','Add a friend');
  F.who=F.who.filter(u=>fs.some(f=>f.username==u));const n=brings(F.stake);
  return `${top}${cards}${people('ask',fs,u=>F.who.includes(u),'Coming along')}
    <div class="pk-o"><span>Seats</span>${seg('size',U.SIZES.map(n=>[n,n]),F.size)}</div><div class="pk-o"><span>Bring</span>${seg('bring',U.STAKES.map((s,i)=>[i,num(s[2])]),F.stake)}</div>
    <div class="pk-o"><span>Computer players in empty seats</span><button type="button" class="tg" role="switch" data-c="fill" aria-checked="${F.fill}" aria-label="Computer players in empty seats"></button></div>`}
function html(){if(!L?.id)return `<div class="pk-0">${lobby()}</div>`;if(!N)return '<p class="note" style="text-align:center">Going to your table…</p>';
  const T=N.T,my=T.seats[N.me],hum=T.seats.filter(s=>s.hum).length,sit=my.away&&(my.fold||T.over);
  T.note=sit?'You are sitting out':!T.n?(hum>1?'Everyone here?<small>Anyone can deal</small>':'Waiting for friends<small>You can start without them</small>'):N.wait?'Waiting for players':'';if(!T.n&&T.seats.length<2)T.note='Waiting for friends';
  const h=U.felt(T,N.me);delete T.note;const hot=T.turn>=0&&T.seats[T.turn].hum&&N.left!=null;
  return hot?h.replace('<p class="cd-say"','<i class="pk-bar" id="pkBar"></i><p class="cd-say"'):h}
// How much of the time for this turn is left. It runs by itself between two answers.
function bar(){const b=$('pkBar');if(b&&N?.left!=null){b.style.animationDuration=N.turn+'ms';b.style.animationDelay=-(N.turn-Math.max(0,at+N.left-now()))+'ms'}}
function pad(){setTimeout(bar);const wait=off(!sending);
  if(!L?.id){if(!me()?.username||!window.YOU?.friends()?.length)return '';const n=brings(F.stake);return n?btn('open',F.who.length?`Open the table, bring ${num(n)}`:'Pick a friend','big pri',off(F.who.length&&!sending)):U.chips()<U.LEAST?U.broke():btn('open',`You need ${num(U.STAKES[F.stake][2])} credits`,'big pri',' disabled')}
  if(!N)return '';const T=N.T,my=T.seats[N.me],row=b=>`<div class="cd-3">${btn('leave','Leave','glass',wait)}${btn('ask','Invite')}${b}</div>`;
  if(T.turn==N.me&&!T.over)return sending?`<div class="cd-3">${['Fold','Check','Raise'].map(l=>btn('x',l,'glass',' disabled')).join('')}</div>`:U.turnPad(T);
  if(!T.n)return row(btn('start','Deal','pri',off(T.seats.length>1&&!sending)));
  if(my.away)return row(btn('back',"I'm back",'pri',wait));
  if(my.stack<T.bb&&(T.over||my.fold)){const n=brings(stakeOf(T.bb));return row(btn('more',n?`Bring ${num(n)}`:'Out of credits','pri',off(n&&!sending)))}
  if(T.over||my.fold)return row(btn('x',N.wait?'Waiting':'Next hand','glass',' disabled'));
  return row(btn('auto','Check or fold','glass',` aria-pressed="${!!auto}"${off(my.stack)}`))}

/* ---------- taps ---------- */
function press(k){
  if(k.startsWith('size'))F.size=+k.slice(4);else if(k.startsWith('bring'))F.stake=+k.slice(5);else if(k=='fill'){F.fill=!F.fill;return feel(F.fill?'on':'off')}
  else if(k=='open'){const buy=brings(F.stake);if(!buy||!F.who.length)return;feel('start');return void send('table/new',{stake:F.stake,size:F.size,fill:F.fill,buy,who:F.who},()=>{F.who=[];U.clear()})}
  else if(k.startsWith('join')){const x=asks.find(a=>a.id==k.slice(4)),buy=x&&brings(stakeOf(x.bb));if(!buy)return;feel('start');return void send('table/play',{id:x.id,do:'join',buy},r=>{asks=asks.filter(a=>a!=x);if(!r.table){oops(why('gone'))}})}
  else if(k.startsWith('no')){const id=k.slice(2);asks=asks.filter(a=>a.id!=id);feel('close');api('table/play',{id,do:'no'}).catch(()=>{});K.homeAgain();return}
  else if(k=='ask'&&N)return invite();
  else if(k.startsWith('ask')){const u=k.slice(3),i=F.who.indexOf(u);if(i>=0)F.who.splice(i,1);else if(F.who.length<8)F.who.push(u)}
  else if(!N)return;
  else if(k.startsWith('who')){const s=N.T.seats[+k.slice(3)];if(!s.hum&&!s.gone)U.who(s);return}
  else if(k=='auto'){auto=auto?0:1;return feel(auto?'on':'off')}
  else if(k=='start'||k=='back')return void move(k);
  else if(k=='more')return void move('more',{buy:brings(stakeOf(N.T.bb))});
  else if(k=='leave'){const my=N.T.seats[N.me],go=()=>{const n=my.stack;move('leave',{},()=>{shut();U.left(n)})};if(N.T.over||my.fold||!my.put)return go();return U.sure(my,go)}
  else return;
  feel('tick')}
function invite(){const at=N.T.seats.filter(s=>s.hum).map(s=>s.name),fs=(window.YOU?.friends()||[]).filter(f=>!at.includes(f.username)),sent=new Set();
  const w=K.sheet('',{title:'Invite friends'}),paint=()=>{w.querySelector('.body').innerHTML=fs.length?people('',fs,u=>sent.has(u)):'<p class="note">Everyone is here, or you have no other friends on Sqiggle yet.</p>'};paint();
  w.addEventListener('click',e=>{const u=e.target.closest('[data-c]')?.dataset.c;if(!u||sent.has(u))return;sent.add(u);paint();feel('on');api('table/play',{id:L.id,do:'invite',who:[u]}).then(()=>toast(`${u} is invited`)).catch(e=>{sent.delete(u);paint();const m=why(e.message);if(m)oops(m)})})}

/* ---------- the rest of the app ---------- */
function open(){U.switchTo('net');window.CARDS.open('pk')}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-table]');if(!b)return;if(b.dataset.table=='open'){feel('open');open()}else press('no'+b.dataset.table)});
window.TABLES={html,pad,press,act,open,get T(){return L?.id&&N?N.T:null},get me(){return N?.me??-1},
  // The page was opened, or left.
  look(){if(!L)load();if(!me())return;busy=false;looked=false;window.YOU?.fresh();refresh()},quiet(){clearTimeout(timer);auto=0},
  friends(){if(!L?.id)draw()},// the list of friends is new
  home(){const x=window.RU.set.cards&&!L?.id&&asks[0];return x?`<div class="glass inv nud"><button type="button" data-table="open"><b>${esc(names(x.who||[]))} saved you a seat</b><small>Tap to play poker</small></button><button type="button" class="link" data-table="${x.id}" aria-label="Not now">Not now</button></div>`:''},
  // What the once-a-minute sign of life brings back (presence.js)
  heard(l){if(!Array.isArray(l)||!L||!window.RU.set.cards)return;const was=asks.map(a=>a.id).join();asks=l;const x=l.find(a=>!told.has(a.id));l.forEach(a=>told.add(a.id));
    if(asks.map(a=>a.id).join()!=was){K.homeAgain();if(!L.id)draw()}if(x&&!L.id&&!(U.on()&&U.net()))toast(`${names(x.who||[])} wants to play poker`,'See',open)},
  signedIn(){load();looked=false;api('table').then(lists).catch(()=>{});draw()},
  signedOut(){N=null;L=null;asks=[];auto=0;keep();clearTimeout(timer);draw()}};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&showing())refresh()});
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();if(showing())refresh()};
load();if(me())api('table').then(r=>{lists(r);K.homeAgain()}).catch(()=>{});
})();
