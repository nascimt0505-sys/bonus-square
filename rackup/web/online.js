/* Online games against friends, one turn at a time. The server (server/matches.js) holds the bag and both racks and checks every move.
   This file keeps the list of games, asks for news while the app is open, and hands a game to board.js to draw.
   When a game ends it joins the ordinary saved games, so it counts for stats like any other. */
(function(){
'use strict';
const K=window.RU.kit,E=window.ENGINE,{$,esc,toast,oops,feel}=K,now=()=>Date.now(),KEY='ru-matches';
const WHY={not_friends:'You need to be friends first.',too_many_pair:'You two already have 5 games going. Finish one first.',too_many_games:'One of you has too many games going.',moved:'',over:'',gone:'That game is no longer there.',offline:'You are offline. Your tiles are still here, so try again in a moment.',bad_word:'That word is not in the word list.',signed_out:'You were signed out. Sign in to keep playing.',too_many:'Too many tries. Wait a little and try again.',too_soon:'They still have time to play.'};
const why=e=>WHY[e]??'That did not go through. Try again in a moment.';
let L=null;// {of, at, list:{id: game as the server sent it}, order:{id: rack}, done:[ids already in the saved games]}
const acct=()=>window.ACCT?.me;
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(_){}const a=acct();L=a&&s&&s.of==a.id?s:a?{of:a.id,at:0,list:{},order:{},done:[]}:null}
const keep=()=>{try{L?localStorage.setItem(KEY,JSON.stringify(L)):localStorage.removeItem(KEY)}catch(_){}};
const live=()=>L?Object.values(L.list).filter(v=>!v.over).sort((a,b)=>(b.cur==b.me)-(a.cur==a.me)||b.upd-a.upd):[];
const mine=()=>live().filter(v=>v.cur==v.me);
const gid=id=>'m'+id,open=()=>{const g=window.RU.G;return K.inGame()&&g&&g.M?g:null};
const totals=v=>{const t=[0,0];v.turns.forEach(x=>t[x.p]+=x.s);return t};

/* ---------- a server game as a game the board can draw ---------- */
// The tiles stay in the order this person last put them in.
function ordered(v){let left=v.rack,out='';for(const c of L.order[v.id]||''){const i=left.indexOf(c);if(i>=0){out+=c;left=left.slice(0,i)+left.slice(i+1)}}return out+left}
// Their own colour, or the next one along if it is the same as yours.
const foeCol=(c,my)=>{const n=(c?.c||0)%K.PAL.length;return n==my?(n+1)%K.PAL.length:n};
function toGame(v){const DB=window.RU.DB,p=DB.profiles.find(x=>x.me),c=v.foe.card||{},my=(p?.c||0)%K.PAL.length,fc=foeCol(c,my),duo=(a,b)=>v.me?[b,a]:[a,b];
  return {id:gid(v.id),start:v.start,upd:v.upd,M:{id:v.id,me:v.me,foe:v.foe.username},
    B:{cells:v.cells,bag:'?'.repeat(v.bag),racks:duo(ordered(v),'?'.repeat(v.foeTiles)),bots:['',''],skips:0,hints:0,last:v.last},
    S:{players:duo(p?.name||acct().username,v.foe.username),pids:duo(p?.id||'me','foe'),cols:duo(K.PAL[my],K.PAL[fc]),ems:duo(p?.e||'',c.e||''),avs:duo(p?.a||'',c.a||''),cur:v.cur,turns:v.turns.map(x=>({...x})),end:null}}}
// A finished game goes into the saved games, once.
function file(v){const id=gid(v.id),had=window.RU.DB.games.find(g=>g.id==id);delete L.order[v.id];if(had||L.done.includes(v.id)){delete L.list[v.id];if(!L.done.includes(v.id))L.done.push(v.id);return had}
  const DB=window.RU.DB,known=DB.profiles.some(p=>p.name.trim().toLowerCase()==v.foe.username.toLowerCase()),foe=K.profileFor(v.foe.username),c=v.foe.card;
  if(!known&&c){foe.c=foeCol(c,(DB.profiles.find(x=>x.me)?.c||0)%K.PAL.length);foe.e=c.e||'';if(c.a)foe.a=c.a}
  let p=DB.profiles.find(x=>x.me);if(!p){p=K.profileFor(acct().username);p.me=true}
  const g=toGame(v);g.S.pids=v.me?[foe.id,p.id]:[p.id,foe.id];g.S.players=v.me?[foe.name,p.name]:[p.name,foe.name];g.S.end={adj:v.adj};g.S.endAt=v.upd;g.B.racks=v.left;g.B.bag='';g.M={foe:v.foe.username};
  if(!K.tidy(g))return null;DB.games.push(g);L.done=[...L.done,v.id].slice(-300);delete L.list[v.id];return g}
const HOW={resign:'gave up',quiet:'ended',pass:'ended',out:'finished'};

/* ---------- news from the server ---------- */
function take(r,all){const news=[],ended=[],had=window.YOU?.earned();
  for(const v of r.list||[]){const old=L.list[v.id];if(old&&!v.over&&old.turns.length>v.turns.length)continue;// an answer that was overtaken on the way
    if(!v.over&&L.done.includes(v.id))continue;
    if(v.cur==v.me&&!v.over&&(!old||old.turns.length<v.turns.length))news.push(v);
    L.list[v.id]=v;if(v.over){const was=L.done.includes(v.id),g=file(v);if(g&&(!was||open()?.M.id==v.id))ended.push([v,g])}}
  if(all){L.at=r.at||L.at;const on=new Set(r.on);Object.keys(L.list).forEach(id=>{if(!on.has(id))delete L.list[id]})}
  keep();if(ended.length)K.save();
  const g=open();let shown=null;
  if(g){const v=L.list[g.M.id],end=ended.find(([v])=>gid(v.id)==g.id);
    if(end){shown=end[0].id;K.finished(end[1],had);if(end[0].over=='resign')toast((g.S.players[resigner(end[0])]||'They')+' gave up')}
    else if(!v){if(all){K.home();toast('That game is no longer there')}}
    else if(v.turns.length!=g.S.turns.length){shown=v.id;const t=toGame(v);if(news.includes(v))feel('turn',t.S.turns.at(-1)?.kind=='play'?t.B.last.length:0);K.swap(t)}}
  const n=news.find(v=>v.id!=shown),e=ended.find(([v])=>v.id!=shown&&now()-v.upd<6048e5);
  if(n&&L.told!==undefined)toast(n.turns.length?`${n.foe.username} played. Your turn.`:`${n.foe.username} started a game with you`,'Open',()=>show(n.id));
  else if(e&&L.told!==undefined)toast(`Your game with ${e[0].foe.username} is over`,'See',()=>K.openGame(e[1].id));
  L.told=1;badge();if(news.length||ended.length||all)K.homeAgain()}
const resigner=v=>{const t=v.turns.reduce((t,x)=>(t[x.p]+=x.s,t),[0,0]).map((s,i)=>s+v.adj[i]);return t[0]<t[1]?0:1};
let busy=false,quietSince=now(),timer=0;
async function api(path,body){const a=acct();let r;try{r=await window.ACCT.api(path,body)}catch(e){throw Error(e.code||e.message)}if(acct()!==a||!L)throw Error('gone_away');return r}
async function refresh(){if(busy)return;if(!acct()?.username)return next();if(!L)load();busy=true;const g=open(),one=g&&g.S.cur!=g.M.me&&now()-L.at0<6e4;
  try{const r=await api('match',one?{id:g.M.id}:{since:L.at});if(!one)L.at0=now();if(!window.BOARD.holding())take(r,!one)}
  catch(e){if(e.message=='gone'){L.at0=0}}finally{busy=false;next()}}
// How soon to ask again: quickly while waiting on this very game, slower as the wait gets longer, and not at all with the app closed.
function next(){clearTimeout(timer);if(!acct()||document.visibilityState=='hidden')return;const g=open(),wait=g&&!g.S.end&&g.S.cur!=g.M.me,t=now()-quietSince;
  timer=setTimeout(refresh,window.TEST_API?400:wait?(t<9e4?3e3:t<6e5?1e4:3e4):6e4)}
const wakeUp=()=>{quietSince=now();if(acct())refresh()};
const badge=()=>document.querySelector('#tabs [data-tab=home]')?.toggleAttribute('data-dot',mine().length>0);

/* ---------- playing ---------- */
let sending=false;
async function move(g,what,done){if(sending)return;sending=true;K.boardAgain();
  try{const r=await api('match/play',{id:g.M.id,n:g.S.turns.length,...what});sending=false;done?.();quietSince=now();take(r);next();if(!r.list[0]?.over)window.PUSH?.offer()}
  catch(e){sending=false;if(e.message=='gone_away')return;if(['moved','over','gone','not_your_turn'].includes(e.message)){L.at0=0;L.at=0;await refresh()}
    const m=why(e.message);if(m)oops(m);K.boardAgain()}}
function show(id){const v=L?.list[id];if(!v)return;quietSince=now();K.swap(toGame(v));refresh()}
let starting=false;
async function start(username){if(starting||!username)return;starting=true;
  try{const r=await api('match/new',{username});const v=r.list[0];L.list[v.id]=v;keep();badge();K.closeSheets();feel('start');show(v.id)}
  catch(e){const m=why(e.message);if(m)oops(m)}finally{starting=false}}

/* ---------- on Home and in the New game sheet ---------- */
const face=(f,cls)=>K.avHTML(f.username,K.PAL[(f.card?.c||0)%K.PAL.length],f.card?.e||'',cls||'',f.card?.a||'');
function home(){const vs=live();if(!vs.length)return '';
  return `<div class="pl onl">${vs.map(v=>{const t=totals(v),on=v.cur==v.me;return `<button type="button" class="glass pc" data-match="${v.id}">${face(v.foe)}<span><b>${esc(v.foe.username)}</b><small>You ${t[v.me]}, ${esc(v.foe.username)} ${t[1-v.me]}</small></span>${on?'<span class="yt">Your turn</span>':'<span class="note">Waiting</span>'}</button>`}).join('')}</div>`}
function setup(picked){const a=acct(),box=(t,n,id,l)=>`<div class="glass empty"><b>${t}</b><p class="note">${n}</p><button type="button" class="big pri" id="${id}" style="margin-top:14px">${l}</button></div>`;
  if(!a)return box('Play from two phones','You each need a free account, so your turns can find each other.','onSign','Sign in or create an account');
  if(!a.username)return box('Pick a username','Friends use it to find you.','onName','Add a username');
  const fs=window.YOU.friends();if(!fs)return '<p class="note" style="text-align:center;padding:24px 0">Loading your friends…</p>';
  if(!fs.length)return box('Add a friend first','Send them your invite link. Once they accept, you can start a game here.','onFriends','Add a friend');
  const n=u=>live().filter(v=>v.foe.username==u).length;
  return `<p class="note" style="margin-bottom:10px">Take turns whenever you like. They need Sqiggle 3.2 or newer.</p><div class="foes">${fs.map(f=>`<button type="button" data-su="foe" data-v="${esc(f.username)}" aria-pressed="${picked==f.username}">${face(f)}<span><b>${esc(f.username)}</b><small>${n(f.username)?n(f.username)+' going':'No game going'}</small></span></button>`).join('')}</div>
    <button type="button" class="big pri" id="suStart" style="margin-top:16px"${picked?'':' disabled'}>${picked?'Play '+esc(picked):'Choose a friend'}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;
  if(b.dataset.match){feel('open');show(b.dataset.match)}
  else if(b.id=='onSign')window.ACCT.open();else if(b.id=='onName')window.ACCT.addName();else if(b.id=='onFriends'){K.closeSheets();window.YOU.openFriends()}});

// From a notification: the game may be new to this phone, or finished and already among the saved ones.
async function openLater(id,tries=12){const saved=()=>window.RU.DB.games.some(g=>g.id==gid(id)),was=saved();if(!was){if(L)L.at0=0;await refresh()}
  if(L?.list[id])return show(id);if(saved())return K.openGame(gid(id));if(tries)setTimeout(()=>openLater(id,tries-1),500);else toast('That game is no longer there')}
window.ONLINE={home,setup,move,show,openLater,start,refresh:wakeUp,get sending(){return sending},
  keepOrder(id,s){if(L){L.order[id]=s;keep()}},
  quiet:g=>{const v=L?.list[g.M.id];return !!v&&now()-v.upd>6048e5&&v.cur!=v.me},
  signedIn(){load();badge();wakeUp()},
  signedOut(){L=null;keep();clearTimeout(timer);badge();if(open())K.home()}};
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();wakeUp()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')wakeUp();else clearTimeout(timer)});addEventListener('online',wakeUp);
load();badge();if(live().length)K.homeAgain();wakeUp();
})();
