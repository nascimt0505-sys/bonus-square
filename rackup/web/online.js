/* Online games with one to three friends, one turn at a time. The server (server/matches.js) holds the bag and every rack and checks every move.
   This file keeps the list of games, asks for news while the app is open, and hands a game to board.js to draw.
   When a game ends it joins the ordinary saved games, so it counts for stats like any other. */
(function(){
'use strict';
const K=window.RU.kit,E=window.ENGINE,{$,esc,toast,oops,feel}=K,now=()=>Date.now(),KEY='ru-matches';
const WHY={not_friends:'You need to be friends with everyone first.',old_app:'One of them needs to open the newest Sqiggle once first.',too_many_pair:'You already have 5 games going together. Finish one first.',too_many_games:'You have too many games going. Finish one first.',moved:'',over:'',gone:'That game is no longer there.',offline:'You are offline. Your tiles are still here, so try again in a moment.',bad_word:'That word is not in the word list.',signed_out:'You were signed out. Sign in to keep playing.',too_many:'Too many tries. Wait a little and try again.',too_soon:'They still have time to play.'};
const why=e=>WHY[e]??'That did not go through. Try again in a moment.';
let L=null;// {of, at, list:{id: game as the server sent it}, order:{id: rack}, done:[ids already in the saved games]}
const acct=()=>window.ACCT?.me;
function load(){let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(_){}const a=acct();L=a&&s&&s.of==a.id?s:a?{of:a.id,at:0,list:{},order:{},done:[]}:null;
  if(L)for(const v of Object.values(L.list))if(!v.seats){const y={username:a.username};v.seats=v.me?[v.foe,y]:[y,v.foe];v.tiles=v.me?[v.foeTiles,v.rack.length]:[v.rack.length,v.foeTiles];v.gone=[]}}// saved before 3.32
const keep=()=>{try{L?localStorage.setItem(KEY,JSON.stringify(L)):localStorage.removeItem(KEY)}catch(_){}};
const live=()=>L?Object.values(L.list).filter(v=>!v.over).sort((a,b)=>(b.cur==b.me)-(a.cur==a.me)||b.upd-a.upd):[];
const mine=()=>live().filter(v=>v.cur==v.me);
const gid=id=>'m'+id,open=()=>{const g=window.RU.G;return K.inGame()&&g&&g.M?g:null};
const totals=v=>{const t=v.seats.map(()=>0);v.turns.forEach(x=>t[x.p]+=x.s);return t};
const others=v=>v.seats.filter((_,i)=>i!=v.me),and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1),names=v=>and(others(v).map(s=>s.username)),left=v=>v.gone.includes(v.me);

/* ---------- a server game as a game the board can draw ---------- */
// The tiles stay in the order this person last put them in.
function ordered(v){let left=v.rack,out='';for(const c of L.order[v.id]||''){const i=left.indexOf(c);if(i>=0){out+=c;left=left.slice(0,i)+left.slice(i+1)}}return out+left}
// You keep your colour. The others get their own, or the next free one along.
function colours(v,my){const o=v.seats.map((_,i)=>i==v.me?my:-1);v.seats.forEach((s,i)=>{if(i==v.me)return;let n=(s.card?.c||0)%K.PAL.length;while(o.includes(n))n=(n+1)%K.PAL.length;o[i]=n});return o}
function toGame(v){const DB=window.RU.DB,p=DB.profiles.find(x=>x.me),cols=colours(v,(p?.c||0)%K.PAL.length),each=(mine,f)=>v.seats.map((s,i)=>i==v.me?mine:f(s,s.card||{},i));
  return {id:gid(v.id),start:v.start,upd:v.upd,M:{id:v.id,me:v.me,foes:others(v).map(s=>s.username)},
    B:{cells:v.cells,bag:'?'.repeat(v.bag),racks:each(ordered(v),(s,c,i)=>'?'.repeat(v.tiles[i])),bots:v.seats.map(()=>''),skips:0,hints:0,last:v.last},
    S:{players:each(p?.name||acct().username,s=>s.username),pids:each(p?.id||'me',(s,c,i)=>'foe'+i),cols:cols.map(c=>K.PAL[c]),ems:each(p?.e||'',(s,c)=>c.e||''),avs:each(p?.a||'',(s,c)=>c.a||''),cur:v.cur,turns:v.turns.map(x=>({...x})),end:null}}}
// A finished game goes into the saved games, once.
function file(v){const id=gid(v.id),had=window.RU.DB.games.find(g=>g.id==id);delete L.order[v.id];if(had||L.done.includes(v.id)){delete L.list[v.id];if(!L.done.includes(v.id))L.done.push(v.id);return had}
  const DB=window.RU.DB,cols=colours(v,(DB.profiles.find(x=>x.me)?.c||0)%K.PAL.length);
  const foes=v.seats.map((s,i)=>{if(i==v.me)return null;const known=DB.profiles.some(p=>p.name.trim().toLowerCase()==s.username.toLowerCase()),foe=K.profileFor(s.username),c=s.card;
    if(!known&&c){foe.c=cols[i];foe.e=c.e||'';if(c.a)foe.a=c.a}return foe});
  let p=DB.profiles.find(x=>x.me);if(!p){p=K.profileFor(acct().username);p.me=true}
  const g=toGame(v),all=foes.map(f=>f||p);g.S.pids=all.map(x=>x.id);g.S.players=all.map(x=>x.name);g.S.end={adj:v.adj};g.S.endAt=v.upd;g.B.racks=v.left;g.B.bag='';g.M={foes:others(v).map(s=>s.username)};
  if(!K.tidy(g))return null;DB.games.push(g);L.done=[...L.done,v.id].slice(-300);delete L.list[v.id];return g}

/* ---------- news from the server ---------- */
function take(r,all){const news=[],ended=[],had=window.YOU?.earned();let out=null;
  for(const v of r.list||[]){const old=L.list[v.id];if(old&&!v.over&&old.turns.length>v.turns.length)continue;// an answer that was overtaken on the way
    if(!v.over&&L.done.includes(v.id))continue;
    if(!v.over&&left(v)){delete L.list[v.id];if(open()?.M.id==v.id)out=v;continue}// you left, or were away too long, and the rest play on
    if(v.cur==v.me&&!v.over&&(!old||old.turns.length<v.turns.length))news.push(v);
    L.list[v.id]=v;if(v.over){const was=L.done.includes(v.id),g=file(v);if(g&&(!was||open()?.M.id==v.id))ended.push([v,g])}}
  if(all){L.at=r.at||L.at;const on=new Set(r.on);Object.keys(L.list).forEach(id=>{if(!on.has(id))delete L.list[id]})}
  keep();if(ended.length)K.save();
  const g=open();let shown=null;
  if(out){shown=out.id;K.home();toast(quitter(out)?.quit==2?'The game went on without you':'You left. The others play on.')}
  else if(g){const v=L.list[g.M.id],end=ended.find(([v])=>gid(v.id)==g.id);
    if(end){shown=end[0].id;K.finished(end[1],had);if(end[0].over=='resign')toast(end[0].seats.length>2?'Everyone else left':(g.S.players[resigner(end[0])]||'They')+' gave up')}
    else if(!v){if(all){K.home();toast('That game is no longer there')}}
    else if(v.turns.length!=g.S.turns.length){shown=v.id;const t=toGame(v);if(news.includes(v))feel('turn',t.S.turns.at(-1)?.kind=='play'?t.B.last.length:0);K.swap(t)}}
  const n=news.find(v=>v.id!=shown),e=ended.find(([v])=>v.id!=shown&&now()-v.upd<6048e5);
  const x=n?.turns.at(-1);if(n&&L.told!==undefined)toast(x?`${n.seats[x.p].username} ${x.quit?'left':'played'}. Your turn.`:`${names(n)} started a game with you`,'Open',()=>show(n.id));
  else if(e&&L.told!==undefined)toast(`Your game with ${names(e[0])} is over`,'See',()=>K.openGame(e[1].id));
  L.told=1;badge();if(news.length||ended.length||all)K.homeAgain()}
const quitter=v=>v.turns.findLast(x=>x.quit);
const resigner=v=>{const t=v.turns.reduce((t,x)=>(t[x.p]+=x.s,t),[0,0]).map((s,i)=>s+v.adj[i]);return t[0]<t[1]?0:1};
let busy=false,quietSince=now(),timer=0;
async function api(path,body){const a=acct();let r;try{r=await window.ACCT.api(path,{...body,many:1})}catch(e){throw Error(e.code||e.message)}if(acct()!==a||!L)throw Error('gone_away');return r}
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
// who: the usernames of one to three friends, in turn order after you
async function start(who){if(starting||!who?.length)return;starting=true;
  try{const r=await api('match/new',{usernames:who});const v=r.list[0];L.list[v.id]=v;keep();badge();K.closeSheets();feel('start');show(v.id)}
  catch(e){const m=why(e.message);if(m)oops(m)}finally{starting=false}}

/* ---------- on Home and in the New game sheet ---------- */
const face=(f,cls)=>K.avHTML(f.username,K.PAL[(f.card?.c||0)%K.PAL.length],f.card?.e||'',cls||'',f.card?.a||'');
function home(){const vs=live();if(!vs.length)return '';
  return `<div class="pl onl">${vs.map(v=>{const t=totals(v),on=v.cur==v.me,o=others(v),place=1+t.filter((n,i)=>n>t[v.me]&&!v.gone.includes(i)).length,score=o.length>1?`${['1st','2nd','3rd','4th'][place-1]} of ${v.seats.length-v.gone.length}`:`${esc(o[0].username)} ${t[1-v.me]}`;return `<button type="button" class="glass pc${o.length>1?' more':''}" data-match="${v.id}">${o.length>1?`<span class="avs">${o.map(s=>face(s)).join('')}</span>`:face(o[0])}<span><b>${esc(names(v))}</b><small>You ${t[v.me]}, ${score}</small></span>${on?'<span class="yt">Your turn</span>':'<span class="note">Waiting</span>'}</button>`}).join('')}</div>`}
const MAX=3;
function setup(picked){const a=acct(),box=(t,n,id,l)=>`<div class="glass empty"><b>${t}</b><p class="note">${n}</p><button type="button" class="big pri" id="${id}" style="margin-top:14px">${l}</button></div>`;
  if(!a)return box('Play from two phones','You each need a free account, so your turns can find each other.','onSign','Sign in or create an account');
  if(!a.username)return box('Pick a username','Friends use it to find you.','onName','Add a username');
  const fs=window.YOU.friends();if(!fs)return '<p class="note" style="text-align:center;padding:24px 0">Loading your friends…</p>';
  if(!fs.length)return box('Add a friend first','Send them your invite link. Once they accept, you can start a game here.','onFriends','Add a friend');
  const n=u=>live().filter(v=>others(v).some(s=>s.username==u)).length;if(fs.length==1&&!picked.length)picked.push(fs[0].username);picked.splice(0,9,...picked.filter(u=>fs.some(f=>f.username==u)));
  const old=picked.length>1?picked.find(u=>fs.find(f=>f.username==u).many===false):'';
  return `<p class="note" style="margin-bottom:10px">${fs.length>1?`Pick up to ${MAX} friends. `:''}Take turns whenever you like.</p><div class="foes">${fs.map(f=>`<button type="button" class="${window.HERE?.cls(f.id)||''}" data-su="foe" data-v="${esc(f.username)}" ${window.HERE?.mark(f.id)||''} aria-pressed="${picked.includes(f.username)}"><span class="hw">${face(f)}</span><span><b>${esc(f.username)}</b><small>${window.HERE?.word('Online · ')||''}${n(f.username)?n(f.username)+' going':'No game going'}</small></span></button>`).join('')}</div>
    ${old?`<p class="note" style="margin-top:14px">${esc(old)} needs to open the newest Sqiggle once before joining a game this big.</p>`:''}<button type="button" class="big pri" id="suStart" style="margin-top:16px"${picked.length&&!old?'':' disabled'}>${picked.length?'Play '+esc(and(picked)):'Choose a friend'}</button>`}
// Taps in that list. Friends play in the order they were picked.
function pick(picked,u){const i=picked.indexOf(u);if(i>=0)picked.splice(i,1);else if(picked.length<MAX)picked.push(u);else oops(`Up to ${MAX} friends can play`)}
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(!b)return;
  if(b.dataset.match){feel('open');show(b.dataset.match)}
  else if(b.id=='onSign')window.ACCT.open();else if(b.id=='onName')window.ACCT.addName();else if(b.id=='onFriends'){K.closeSheets();window.YOU.openFriends()}});

// From a notification: the game may be new to this phone, or finished and already among the saved ones.
async function openLater(id,tries=12){const saved=()=>window.RU.DB.games.some(g=>g.id==gid(id)),was=saved();if(!was){if(L)L.at0=0;await refresh()}
  if(L?.list[id])return show(id);if(saved())return K.openGame(gid(id));if(tries)setTimeout(()=>openLater(id,tries-1),500);else toast('That game is no longer there')}
window.ONLINE={home,setup,pick,move,show,openLater,start,refresh:wakeUp,get sending(){return sending},
  keepOrder(id,s){if(L){L.order[id]=s;keep()}},
  // The game with this friend that has waited on them for an hour, or null. id: only that game.
  slow:(u,id)=>live().find(v=>v.cur!=v.me&&v.seats[v.cur].username==u&&now()-v.upd>36e5&&(!id||v.id==id))?.id||null,
  quiet:g=>{const v=L?.list[g.M.id];return !!v&&now()-v.upd>6048e5&&v.cur!=v.me},
  signedIn(){load();badge();wakeUp()},
  signedOut(){L=null;keep();clearTimeout(timer);badge();if(open())K.home()}};
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();wakeUp()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')wakeUp();else clearTimeout(timer)});addEventListener('online',wakeUp);
load();badge();if(live().length)K.homeAgain();wakeUp();
})();
