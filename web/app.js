/* Bonus Square 2.0 */
(function(){
'use strict';
const VERSION='2.0.3';
const WEB_URL='https://bonus-square.vercel.app/';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=document.documentElement;
const now=()=>Date.now();
const uid=p=>p+now().toString(36)+Math.random().toString(36).slice(2,6);

/* ---------- game types ---------- */
const T={
  words:{name:'Word tiles',sub:'Scrabble and other word tile games',ic:'🔤',g:['#ff7a3d','#ffc15c'],eng:'turns',min:2,max:4,
    cfg:{bingo:true,racks:true,pass:true},opts:[]},
  cards:{name:'Card games',sub:'Uno, Rummy, Hearts and more',ic:'🃏',g:['#ff5c8a','#ffb08a'],eng:'turns',min:2,max:8,
    cfg:{target:500,neg:true,pass:true},opts:[['target','Play to',[[0,'No limit'],[100,'100'],[250,'250'],[500,'500'],[1000,'1,000']]],['low','Who wins',[[false,'Most points'],[true,'Fewest points']]]]},
  property:{name:'Property trading',sub:'Monopoly-style money games',ic:'🏦',g:['#4de0c2','#b6f36b'],eng:'money',min:2,max:8,
    cfg:{start:1500,go:200},opts:[['start','Starting cash',[[1500,'$1,500'],[2500,'$2,500'],[5000,'$5,000']]],['go','Pass GO collects',[[200,'$200'],[400,'$400'],[0,'Off']]]]},
  darts:{name:'Darts',sub:'Count down to zero',ic:'🎯',g:['#ff6b6b','#ffc93d'],eng:'turns',min:1,max:6,
    cfg:{start:501,sign:-1,bust:true,maxTurn:180},opts:[['start','Start from',[[301,'301'],[501,'501'],[701,'701']]]]},
  golf:{name:'Golf',sub:'Strokes per hole, lowest wins',ic:'⛳',g:['#5fe0a0','#a5e4ff'],eng:'turns',min:1,max:8,
    cfg:{low:true,rounds:9},opts:[['rounds','Holes',[[9,'9 holes'],[18,'18 holes']]]]},
  pingpong:{name:'Ping pong',sub:'Table tennis with serve tracking',ic:'🏓',g:['#7ef0ff','#5ab8ff'],eng:'rally',min:2,max:2,
    cfg:{to:11,bestOf:3},opts:[['to','Games to',[[11,'11 points'],[21,'21 points']]],['bestOf','Match',[[1,'1 game'],[3,'Best of 3'],[5,'Best of 5'],[7,'Best of 7']]]]},
  life:{name:'Life counter',sub:'For card battle games',ic:'❤️',g:['#a98bff','#ff5c8a'],eng:'counter',min:2,max:6,
    cfg:{start:20},opts:[['start','Starting life',[[20,'20'],[30,'30'],[40,'40']]]]},
  custom:{name:'Any game',sub:'Points for anything',ic:'✨',g:['#ffc93d','#ff7a3d'],eng:'turns',min:1,max:8,
    cfg:{neg:true,pass:true},opts:[['target','Play to',[[0,'No limit'],[50,'50'],[100,'100'],[500,'500']]],['low','Who wins',[[false,'Most points'],[true,'Fewest points']]]]},
};
const IC={
  words:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16l3-8 3 8M10.2 13h3.6"/>',
  cards:'<rect x="3.5" y="6" width="11" height="15" rx="2" transform="rotate(-10 9 13.5)"/><rect x="9.5" y="3.5" width="11" height="15" rx="2"/>',
  property:'<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  pingpong:'<circle cx="10" cy="10" r="6"/><path d="M14.3 14.3L20 20"/><circle cx="19" cy="6" r="1.6"/>',
  darts:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  golf:'<path d="M7 21V3l10 4-10 4"/><path d="M4 21h10"/>',
  life:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  custom:'<path d="M12 4v16M4 12h16"/>',
  dice:'<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="9" cy="9" r=".8"/><circle cx="15" cy="15" r=".8"/><circle cx="15" cy="9" r=".8"/><circle cx="9" cy="15" r=".8"/>',
  coin:'<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h5M9.5 14h5"/>',
  pick:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  bracket:'<path d="M4 5h5v5H4M4 14h5v5H4M9 7.5h4v9H9M13 12h7"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'};
const ico=(k,cls)=>`<svg class="ico${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]||IC.custom}</svg>`;
const tIco=k=>`<span class="tic" style="--g1:${T[k].g[0]}">${ico(k)}</span>`;
const TYPE_ORDER=['words','cards','property','pingpong','darts','golf','life','custom'];
const BASE_CFG={start:0,sign:1,bingo:false,racks:false,pass:false,low:false,target:0,rounds:0,neg:false,bust:false,maxTurn:0,go:0,to:11,bestOf:3};
const PAL=['#ff7a3d','#5ab8ff','#b6f36b','#ff5c8a','#ffc93d','#a98bff','#4de0c2','#ff9f6b','#7ef0ff','#f5a3ff'];
const EMOJI=['','🦊','🐼','🐯','🦁','🐸','🐙','🦄','🐝','🐳','🦉','🐢','🐧','🐨','🦖','🌵','🍀','🔥','⭐','🌙','🎲','👑','🚀','🎸','🍕','⚡','💎','🧠'];
const ACCENTS=[['ember','#ff7a3d','#ffb35c'],['rose','#ff5c8a','#ffb08a'],['violet','#a98bff','#ffa8e6'],['sky','#5ab8ff','#a5e4ff'],['mint','#4de0c2','#b6ffd9'],['lime','#b6f36b','#e9ff8f'],['gold','#ffc93d','#fff0a0']];

/* ---------- settings ---------- */
const SKEY='bs-set2',DBKEY='bs-v2';
const DEF={mode:'dark',accent:'ember',glow:true,motion:'full',lay:'tiles',kp:'m',hand:'right',ko:'phone',timer:0,sound:true,buzz:true,wake:true};
let set={...DEF};
try{const old=JSON.parse(localStorage.getItem('bs-set')||'null');if(old){['lay','kp','hand','ko','timer','buzz','wake'].forEach(k=>{if(old[k]!==undefined)set[k]=old[k]})}}catch(e){}
try{Object.assign(set,JSON.parse(localStorage.getItem(SKEY)||'{}'))}catch(e){}
if(set.lay!=='tiles'&&set.lay!=='list'&&set.lay!=='focus')set.lay='tiles';
const saveSet=()=>{try{localStorage.setItem(SKEY,JSON.stringify(set))}catch(e){}};
function applyLook(){const light=set.mode=='light'||(set.mode=='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);
  R.dataset.mode=light?'light':'dark';R.dataset.acc=set.accent;R.dataset.glow=set.glow?'on':'off';R.dataset.motion=set.motion;R.dataset.lay=set.lay;R.dataset.kp=set.kp;R.dataset.hand=set.hand;
  const bg=light?'#f3f1ee':'#08080a';document.querySelector('meta[name=theme-color]')?.setAttribute('content',bg);
  try{window.Android?.setBars?.(bg,!light)}catch(_){}}
const motionOK=()=>set.motion!=='reduced'&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- storage ---------- */
let DB={v:2,profiles:[],games:[],curId:null};
function cfgFor(type,opts){return {...BASE_CFG,...T[type].cfg,...(opts||{})}}
function profileFor(name){const k=String(name).trim().toLowerCase();let p=DB.profiles.find(x=>x.name.trim().toLowerCase()==k);
  if(!p){p={id:uid('p'),name:String(name).trim()||'Player',c:DB.profiles.length%PAL.length,e:'',created:now()};DB.profiles.push(p)}return p}
function importGame(g){if(!g||!g.S||!Array.isArray(g.S.players)||!Array.isArray(g.S.turns))return false;
  if(!T[g.type])g.type='words';g.cfg=g.cfg||cfgFor(g.type);g.start=g.start||now();g.upd=g.upd||g.start;
  if(!Array.isArray(g.S.pids)||g.S.pids.length!==g.S.players.length)g.S.pids=g.S.players.map(n=>profileFor(n).id);
  if(typeof g.S.cur!=='number')g.S.cur=0;if(g.S.end===undefined)g.S.end=null;
  const o=DB.games.find(x=>x.id==g.id);if(!o){DB.games.push(g);return 'add'}if((g.upd||0)>(o.upd||0)){Object.assign(o,g);return 'upd'}return false}
function load(){
  try{const d=JSON.parse(localStorage.getItem(DBKEY));if(d&&Array.isArray(d.games)&&Array.isArray(d.profiles))DB=d}catch(e){}
  // bring over games from 1.x every time (by id, so nothing doubles); old saves are never deleted
  const had=DB.games.length;let old=null;try{old=JSON.parse(localStorage.getItem('scrabble-games-v1'))}catch(e){}
  if(old&&old.G&&Array.isArray(old.G.games)){DB.imported=DB.imported||DB.games.map(g=>g.id);old.G.games.forEach(g=>{if(DB.imported.includes(g.id))return;DB.imported.push(g.id);importGame({...JSON.parse(JSON.stringify(g)),type:'words'})});if(!had&&!DB.curId)DB.curId=old.curId||null}
  else{try{const o=JSON.parse(localStorage.getItem('scrabble-score-keeper-v1'));if(o&&o.S&&Array.isArray(o.S.players)&&!o.S.sample){const id='legacy-1';DB.imported=DB.imported||[];if(!DB.imported.includes(id)){DB.imported.push(id);importGame({id,type:'words',start:o.start||now(),upd:now(),S:o.S});if(!had)DB.curId=id}}}catch(e){}}
  save()}
let saveT=0;
function save(){if(G&&!G.remote&&G.id){const g=DB.games.find(x=>x.id==G.id);if(g)g.upd=now()}
  try{localStorage.setItem(DBKEY,JSON.stringify(DB))}catch(e){}
  if(NET.role=='host'){clearTimeout(saveT);saveT=setTimeout(publishState,120)}}

/* ---------- helpers ---------- */
const prof=id=>DB.profiles.find(p=>p.id==id);
const pcol=(g,i)=>{const p=g&&!g.remote?prof(g.S.pids[i]):null;return p?PAL[p.c%PAL.length]:(g&&g.S.cols?g.S.cols[i]:PAL[i%PAL.length])};
function avHTML(name,color,emoji,cls){return `<span class="av${emoji?' e':''}${cls?' '+cls:''}" style="--pc:${color}" aria-hidden="true">${emoji?emoji:esc((String(name).trim()[0]||'?').toUpperCase())}</span>`}
function gAv(g,i,cls){const p=!g.remote?prof(g.S.pids[i]):null;return avHTML(g.S.players[i],pcol(g,i),p?p.e:(g.S.ems?g.S.ems[i]:''),cls)}
function pAv(p,cls){return avHTML(p.name,PAL[p.c%PAL.length],p.e,cls)}
const eng=g=>T[g.type].eng;
const money=n=>(n<0?'−$':'$')+Math.abs(n).toLocaleString();
const fmtScore=(g,v)=>eng(g)=='money'?money(v):String(v);
const fmtDate=t=>{const d=new Date(t),n=new Date(),y=new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);
  const day=d.toDateString()==n.toDateString()?'Today':d.toDateString()==y.toDateString()?'Yesterday':d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:d.getFullYear()==n.getFullYear()?undefined:'numeric'});
  return day+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function rally(g){const to=g.cfg.to||11,k=to==21?5:2,S=g.S,need=Math.floor((g.cfg.bestOf||1)/2)+1;let a=[0,0],won=[0,0],games=[],srv0=S.first||0,n=0;
  const server=()=>{const d=(to-1)*2;return n<d?(srv0+Math.floor(n/k))%2:(srv0+Math.floor(d/k)+(n-d))%2};
  S.turns.forEach(x=>{if(x.kind!=='pt')return;a[x.p]++;n++;if((a[0]>=to||a[1]>=to)&&Math.abs(a[0]-a[1])>=2){const w=a[0]>a[1]?0:1;won[w]++;games.push(a);a=[0,0];n=0;srv0=1-srv0}});
  const over=won[0]>=need||won[1]>=need;return {a,won,games,srv:server(),need,over,gameNo:games.length+(over?0:1),deuce:a[0]>=to-1&&a[1]>=to-1,gp:!over&&[0,1].map(i=>a[i]>=to-1&&a[i]>a[1-i])}}
function totals(g){const S=g.S,c=g.cfg,t=S.players.map(()=>c.start||0);if(T[g.type].eng=='rally')return rally(g).won;
  if(eng(g)=='money')S.turns.forEach(x=>{if(x.from>=0)t[x.from]-=x.s;if(x.to>=0)t[x.to]+=x.s});
  else S.turns.forEach(x=>{t[x.p]+=(c.sign||1)*x.s});
  if(S.end&&Array.isArray(S.end.adj))S.end.adj.forEach((a,i)=>t[i]+=a||0);return t}
const lowWins=g=>!!(g.cfg.low||g.cfg.sign<0);
function ranking(g){const t=totals(g),o=t.map((_,i)=>i).sort((a,b)=>lowWins(g)?t[a]-t[b]:t[b]-t[a]);return {t,o,best:t[o[0]],w:o.filter(i=>t[i]==t[o[0]])}}
function roundLabel(g){const S=g.S,n=S.players.length;if(eng(g)=='rally'){const r=rally(g);return 'Game '+Math.max(1,r.gameNo)+(g.cfg.bestOf>1?' · best of '+g.cfg.bestOf:'')}if(eng(g)!='turns')return T[g.type].name;const r=Math.floor(S.turns.length/n)+1;
  if(g.cfg.rounds)return (g.type=='golf'?'Hole ':'Round ')+Math.min(r,g.cfg.rounds)+' of '+g.cfg.rounds;return 'Round '+r}
function dur(g){const e=g.S.endAt||g.upd||g.start;return Math.max(0,Math.min(e-g.start,6*3600e3))}
const fmtDur=ms=>{const m=Math.max(1,Math.round(ms/60000));return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};

/* ---------- effects ---------- */
let snT=0,snFn=null;
function toast(t,label,fn){$('snackT').textContent=t;const b=$('snackB');b.hidden=!label;b.textContent=label||'';snFn=fn||null;$('snack').hidden=false;clearTimeout(snT);snT=setTimeout(()=>{$('snack').hidden=true;snFn=null},label?5500:2400)}
$('snackB').addEventListener('click',()=>{const f=snFn;$('snack').hidden=true;snFn=null;f&&f()});
function buzz(p){if(!set.buzz&&!p)return;if(!set.buzz)return;try{navigator.vibrate?.(p||8)}catch(_){}}
let AC=null;
function tone(f,d,type,gain,delay){if(!set.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+(delay||0),o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain||.05,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(_){}}
const sfx={tap:()=>tone(880,.05,'sine',.025),add:()=>{tone(660,.12,'triangle',.05);tone(990,.16,'triangle',.04,.06)},
  win:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.35,'triangle',.06,i*.11)),bad:()=>tone(180,.25,'sawtooth',.03)};
function confetti(colors){if(!motionOK())return;const c=$('fx'),x=c.getContext&&c.getContext('2d');if(!x)return;const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;
  const ps=Array.from({length:150},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*16*devicePixelRatio,vy:(-Math.random()*16-6)*devicePixelRatio,r:(4+Math.random()*5)*devicePixelRatio,c:colors[Math.random()*colors.length|0],a:Math.random()*6,s:Math.random()*.3-.15}));
  const t0=performance.now();(function fr(t){const k=(t-t0)/2800;x.clearRect(0,0,W,H);if(k>1)return;
    ps.forEach(p=>{p.vy+=.45*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.s;x.save();x.globalAlpha=1-k;x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});requestAnimationFrame(fr)})(t0)}
const PREV={};
function countUp(root){root.querySelectorAll('[data-cv]').forEach(el=>{const k=el.dataset.ck,to=+el.dataset.cv,fmt=el.dataset.cm=='1'?money:String,from=PREV[k];PREV[k]=to;
  if(from===undefined||from===to||!motionOK()){el.textContent=fmt(to);return}
  const t0=performance.now(),d=520;(function f(t){const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(p<1)requestAnimationFrame(f)})(t0)})}

/* ---------- screen on ---------- */
let wl=null;function wake(on){on=on&&set.wake;try{window.Android?.keepOn?.(!!on)}catch(_){}
  try{if(on&&!wl&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>wl=null)}).catch(()=>{});else if(!on&&wl){wl.release();wl=null}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&view=='game'&&G&&!G.S.end)wake(true)});

/* ---------- state ---------- */
let view='home',G=null,draft='',neg=false,bingo=false,mode='turn',editI=-1,rackI=0,racks=[],delArm=false,statFilter='all';
const NET={role:null,code:null,mq:null,mode:'watch',me:-1,on:false,rg:null,saved:false};

/* ---------- turn timer ---------- */
let tStart=now(),tBuzzed=false;
function resetTimer(){tStart=now();tBuzzed=false}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function timerText(){if(!set.timer||!G||eng(G)!='turns')return null;const left=set.timer-Math.floor((now()-tStart)/1000);return left>=0?{t:mmss(left),late:false}:{t:'+'+mmss(-left),late:true}}
setInterval(()=>{if(view!='game'||!G||G.S.end||mode!='turn')return;const e=$('tmr');if(!e)return;const x=timerText();if(!x)return;e.textContent=x.t;e.classList.toggle('late',x.late);
  if(x.late&&!tBuzzed){tBuzzed=true;buzz([250,120,250]);sfx.bad();toast("Time's up for "+G.S.players[G.S.cur])}},500);

/* ---------- views ---------- */
function show(v){view=v;R.dataset.screen=v=='game'?'game':'main';
  ['home','stats','players','settings','game'].forEach(k=>{const el=$('v'+k[0].toUpperCase()+k.slice(1));el.hidden=k!=v});
  document.querySelectorAll('#tabs [data-tab]').forEach(b=>b.dataset.tab==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  wake(v=='game'&&!!G&&!G.S.end);render(true)}
function render(enter){const el=$('v'+view[0].toUpperCase()+view.slice(1));
  if(view=='home')renderHome();else if(view=='stats')renderStats();else if(view=='players')renderPlayers();else if(view=='settings')renderSettings();else renderGame();
  if(enter&&view!='game'){el.classList.remove('in');void el.offsetWidth;el.classList.add('in');scrollTo?.(0,0)}}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;buzz();if(b.dataset.tab=='new')return openSetup();closeSheets();show(b.dataset.tab)});
const stag=(html,i)=>/^<\w+[^>]*?\sstyle="/.test(html)?html.replace(/^(<\w+[^>]*?\sstyle=")/,`$1--i:${i};`):html.replace(/^<(\w+)/,`<$1 style="--i:${i}"`);

/* home */
function greeting(){const h=new Date().getHours();return h<5?'Late night game?':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
function renderHome(){
  const gs=DB.games.slice().sort((a,b)=>b.upd-a.upd),cur=DB.games.find(g=>g.id==DB.curId&&!g.S.end);let o='',i=0;
  const d=new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
  o+=stag(`<header class="hero"><div class="mono">${esc(d)}</div><h1>${greeting()}</h1><p><span class="num">${gs.length}</span> ${gs.length==1?'game played':'games played'}</p></header>`,i++);
  if(NET.role=='guest'&&NET.rg){const g=NET.rg,r=ranking(g);
    o+=stag(`<button type="button" class="cont" id="contLive"><div class="row"><span class="mono"><span class="live-dot"></span>Live · ${esc(NET.code)}</span><span class="mono">${esc(T[g.type].ic)} ${esc(T[g.type].name)}</span></div><b>${g.S.end?'Game over':'Watching '+esc(g.S.players.join(', '))}</b><div class="scores">${g.S.players.map((n,k)=>`<span>${esc(n)}<b class="num">${fmtScore(g,r.t[k])}</b></span>`).join('')}</div></button>`,i++)}
  if(cur){const r=ranking(cur);
    o+=stag(`<button type="button" class="cont" data-open="${cur.id}"><div class="row"><span class="mono">${NET.role=='host'&&NET.rg&&NET.rg.id==cur.id?'<span class="live-dot"></span>Live · ':''}Continue</span><span class="mono">${esc(roundLabel(cur))}</span></div><b>${esc(cur.S.players[cur.S.cur])}'s turn</b><div class="scores">${cur.S.players.map((n,k)=>`<span>${esc(n)}<b class="num">${fmtScore(cur,r.t[k])}</b></span>`).join('')}</div></button>`,i++)}
  o+=stag(`<div class="sec"><span class="mono">Start a game</span></div>`,i++);
  o+=stag(`<div class="types">${TYPE_ORDER.map(k=>{const t=T[k];return `<button type="button" class="type" data-new="${k}">${tIco(k)}<span><b>${esc(t.name)}</b><small>${esc(t.sub)}</small></span></button>`}).join('')}</div>`,i++);
  o+=stag(`<div class="sec"><span class="mono">Tools</span></div>`,i++);
  o+=stag(`<div class="tools">${[['dice','dice','Dice'],['coin','coin','Coin flip'],['pick','pick',"Who's first"],['words','book','Word check'],['bracket','bracket','Brackets']].map(([k,ic,l])=>`<button type="button" class="tool" data-tool="${k}">${ico(ic)}<span>${l}</span></button>`).join('')}<button type="button" class="tool" id="joinBtn">${ico('link')}<span>Join a game</span></button></div>`,i++);
  const bks=(DB.brackets||[]).filter(b=>bkChamp(b)==null).sort((a,b)=>b.created-a.created);if(bks.length)o+=stag(`<div class="sec"><span class="mono">Tournaments</span></div>`,i++)+stag(`<div class="pl">${bks.slice(0,3).map(bkCard).join('')}</div>`,i++);
  const lb=leaderboard();
  if(lb.rows.length){o+=stag(`<div class="sec"><span class="mono">${lb.week?'Weekly leaderboard':'Leaderboard'}</span><span class="mono">🏆</span></div>`,i++);
    o+=stag(`<div class="glass lb">${lb.rows.map((r,k)=>`<div class="lbr">${k<3?`<span class="md">${['🥇','🥈','🥉'][k]}</span>`:`<span class="pos">${k+1}</span>`}${pAv(r.p)}<span><b>${esc(r.p.name)}</b><small>${r.g} game${r.g==1?'':'s'}</small></span><span class="xp">${r.w} win${r.w==1?'':'s'}</span></div>`).join('')}</div>`,i++)}
  o+=stag(`<div class="sec"><span class="mono">Recent</span>${gs.length>4?'<button type="button" class="link" data-tabgo="stats">See all</button>':''}</div>`,i++);
  o+=gs.length?stag(`<ul class="gl">${gs.slice(0,4).map(gameRow).join('')}</ul>`,i++):stag(`<div class="glass empty"><b>No games yet</b><p class="note">Pick a game type above. Every game saves by itself.<br>Coming from 1.x? Restore a backup in Settings.</p></div>`,i++);
  $('vHome').innerHTML=`<div class="stagger">${o}</div>`}
function gameRow(g){const t=T[g.type],r=ranking(g),sc=g.S.players.map((n,k)=>esc(n)+' '+fmtScore(g,r.t[k])).join(' · ');
  const st=g.S.end?(r.w.length>1?'Tie':esc(g.S.players[r.w[0]])+' won'):'<span style="color:var(--acc)">In progress</span>';
  return `<li class="gi glass"><button type="button" class="open" data-open="${g.id}">${tIco(g.type)}<span class="gtx"><b>${sc}</b><small>${st} · ${fmtDate(g.start)}</small></span></button><button type="button" class="del" data-del="${g.id}" aria-label="Delete this game">Delete</button></li>`}
function leaderboard(){const wk=now()-7*864e5;
  const calc=since=>{const m={};DB.games.forEach(g=>{if(g.start<since)return;const r=g.S.end?ranking(g):null;g.S.pids.forEach((id,i)=>{const p=prof(id);if(!p)return;const x=m[id]||(m[id]={p,w:0,g:0});x.g++;if(r&&r.w.includes(i))x.w++})});return Object.values(m).sort((a,b)=>b.w-a.w||b.g-a.g).slice(0,5)};
  let rows=calc(wk);if(rows.some(r=>r.w))return {week:true,rows};rows=calc(0);return {week:false,rows:rows.some(r=>r.g)?rows:[]}}

/* stats */
function heatmap(games,weeks){const day=864e5,t=new Date();t.setHours(0,0,0,0);const end=t.getTime()+(6-t.getDay())*day,startD=end-(weeks*7-1)*day,cnt={};
  games.forEach(g=>{const k=dayKey(g.start);cnt[k]=(cnt[k]||0)+1});let o='';
  for(let d=startD;d<=end;d+=day){const c=cnt[dayKey(d)]||0;o+=`<i data-l="${Math.min(3,c)}"${d>t.getTime()?' class="fut"':''} title="${new Date(d).toDateString()}: ${c}"></i>`}
  return `<div class="hm" style="grid-template-columns:repeat(${weeks},1fr)">${o}</div>`}
function dayStreak(games){const days=new Set(games.map(g=>dayKey(g.start)));let s=0,d=new Date();d.setHours(12);if(!days.has(dayKey(d)))d=new Date(d.getTime()-864e5);while(days.has(dayKey(d))){s++;d=new Date(d.getTime()-864e5)}return s}
function renderStats(){const gs=DB.games,fin=gs.filter(g=>g.S.end);let o='',i=0;
  const hrs=gs.reduce((a,g)=>a+dur(g),0)/36e5,byT={};gs.forEach(g=>byT[g.type]=(byT[g.type]||0)+1);const fav=Object.keys(byT).sort((a,b)=>byT[b]-byT[a])[0];
  o+=stag(`<header class="hero"><div class="mono">Your history</div><h1>Stats</h1><p><span class="num">${fin.length}</span> games finished</p></header>`,i++);
  o+=stag(`<div class="tiles4" style="margin-top:16px"><div class="glass st"><span class="mono">Played</span><span class="num">${gs.length}</span><small>games in total</small></div><div class="glass st"><span class="mono">Time</span><span class="num">${hrs<10?hrs.toFixed(1):Math.round(hrs)}</span><small>hours of games</small></div><div class="glass st"><span class="mono">Streak</span><span class="num">${dayStreak(gs)}</span><small>days in a row</small></div><div class="glass st"><span class="mono">Favourite</span><span class="num fav">${fav?ico(fav):'–'}</span><small>${fav?esc(T[fav].name):'Play a game'}</small></div></div>`,i++);
  o+=stag(`<div class="sec"><span class="mono">Activity · last 18 weeks</span></div>`,i++);
  o+=stag(`<div class="glass heat">${heatmap(gs,18)}<div class="hml"><span class="mono">Less</span><span class="mono">More</span></div></div>`,i++);
  if(gs.length){const mx=Math.max(...Object.values(byT));o+=stag(`<div class="sec"><span class="mono">By game</span></div>`,i++);
    o+=stag(`<div class="glass tb">${TYPE_ORDER.filter(k=>byT[k]).map(k=>`<div class="tbr" style="--g1:${T[k].g[0]};--g2:${T[k].g[1]}">${ico(k)}<b>${esc(T[k].name)}</b><span>${byT[k]}</span><span class="bar"><i style="width:${byT[k]/mx*100}%"></i></span></div>`).join('')}</div>`,i++);
    const rec=records();if(rec.length)o+=stag(`<div class="sec"><span class="mono">Records</span></div>`,i++)+stag(`<div class="glass lb">${rec.map(r=>`<div class="lbr"><span class="md">${r.ic}</span>${r.av}<span><b>${esc(r.t)}</b><small>${esc(r.who)}</small></span><span class="xp">${esc(r.v)}</span></div>`).join('')}</div>`,i++)}
  const types=TYPE_ORDER.filter(k=>byT[k]);
  o+=stag(`<div class="sec"><span class="mono">All games</span></div>`,i++);
  if(types.length>1)o+=stag(`<div class="filters"><button type="button" class="chip" data-filter="all" aria-pressed="${statFilter=='all'}">All</button>${types.map(k=>`<button type="button" class="chip" data-filter="${k}" aria-pressed="${statFilter==k}">${ico(k)}${esc(T[k].name)}</button>`).join('')}</div>`,i++);
  const list=gs.filter(g=>statFilter=='all'||g.type==statFilter).sort((a,b)=>b.upd-a.upd);
  o+=list.length?stag(`<ul class="gl">${list.map(gameRow).join('')}</ul>`,i++):stag(`<div class="glass empty"><b>Nothing here yet</b><p class="note">Finished games and their stats show up here.</p></div>`,i++);
  $('vStats').innerHTML=`<div class="stagger">${o}</div>`}
function records(){const out=[];
  TYPE_ORDER.forEach(k=>{const fin=DB.games.filter(g=>g.type==k&&g.S.end);if(!fin.length||k=='pingpong')return;let best=null;
    fin.forEach(g=>{const r=ranking(g),i=r.w[0];const v=r.t[i];if(k=='darts'){const n=g.S.turns.filter(x=>x.p==i).length;if(!best||n<best.v)best={v:n,g,i}}else if(!best||(lowWins(g)?v<best.v:v>best.v))best={v,g,i}});
    const p=prof(best.g.S.pids[best.i]);
    out.push({ic:T[k].ic,t:k=='darts'?'Fastest checkout':k=='golf'?'Best round':k=='life'?'Most life left':k=='property'?'Richest finish':'Best winning score',who:(p?p.name:best.g.S.players[best.i])+' · '+fmtDate(best.g.start).split(',')[0],v:k=='darts'?best.v+' turns':fmtScore(best.g,best.v),av:p?pAv(p,'sm'):''})});
  return out}

/* players */
function pstats(p){const gs=DB.games.filter(g=>g.S.pids.includes(p.id));let w=0,fin=0,best=0,streak=0,bs=0,bingos=0;
  gs.slice().sort((a,b)=>a.start-b.start).forEach(g=>{const i=g.S.pids.indexOf(p.id);if(g.type=='words'){best=Math.max(best,totals(g)[i]);bingos+=g.S.turns.filter(x=>x.p==i&&x.bingo).length}
    if(!g.S.end)return;fin++;const r=ranking(g);if(r.w.includes(i)){w++;streak++;bs=Math.max(bs,streak)}else streak=0});
  return {gs,w,fin,best,bs,bingos,rate:fin?Math.round(w/fin*100):0}}
function achievements(p,st){const gs=st.gs,mine=g=>g.S.pids.indexOf(p.id),won=g=>g.S.end&&ranking(g).w.includes(mine(g));
  const types=new Set(gs.map(g=>g.type)),hrs=gs.filter(g=>g.S.end&&dur(g)>=2*36e5).length;
  return [
    ['🏅','First win','Win a game',st.w>=1],['🎩','Hat trick','Win 3 in a row',st.bs>=3],['🔟','Ten wins','Win 10 games',st.w>=10],
    ['⭐','Bingo!','Score a 50-point bingo',st.bingos>=1],['💯','400 club','Score 400+ in a word game',st.best>=400],['🌍','All-rounder','Play 4 game types',types.size>=4],
    ['⏱️','Marathon','Finish a 2-hour game',hrs>0],['🦉','Night owl','Start a game after midnight',gs.some(g=>new Date(g.start).getHours()<4)],
    ['💰','Tycoon','Finish with $5,000+',gs.some(g=>g.type=='property'&&g.S.end&&totals(g)[mine(g)]>=5000)],
    ['🎯','Checkout','Win a darts game',gs.some(g=>g.type=='darts'&&won(g))],['⛳','Hole in one','Score 1 on a hole',gs.some(g=>g.type=='golf'&&g.S.turns.some(x=>x.p==mine(g)&&x.s==1))],
    ['🔥','On fire','Play 3 days in a row',dayStreak(gs)>=3]]}
function renderPlayers(){const ps=DB.profiles.map(p=>({p,st:pstats(p)})).filter(x=>x.st.gs.length||x.p.me||now()-x.p.created<864e5*30).sort((a,b)=>(b.p.me?1:0)-(a.p.me?1:0)||b.st.w-a.st.w||b.st.gs.length-a.st.gs.length);let o='',i=0;
  o+=stag(`<header class="hero"><div class="mono">On this phone</div><h1>Players</h1><p><span class="num">${ps.length}</span> player${ps.length==1?'':'s'}</p></header>`,i++);
  o+=stag(`<div class="sec"><span class="mono">Profiles</span><button type="button" class="link" id="newProf">+ New player</button></div>`,i++);
  o+=ps.length?stag(`<div class="pl">${ps.map(({p,st})=>`<button type="button" class="glass pc" data-prof="${p.id}">${pAv(p)}<span><b>${esc(p.name)}${p.me?'<span class="you">YOU</span>':''}</b><small>${st.gs.length} game${st.gs.length==1?'':'s'} · ${st.w} win${st.w==1?'':'s'}${st.bs>1?' · best streak '+st.bs:''}</small></span><span class="wr"><span class="num">${st.rate}%</span><small style="display:block">win rate</small></span></button>`).join('')}</div>`,i++)
    :stag(`<div class="glass empty"><b>No players yet</b><p class="note">Players are saved when you start a game, or add one here.</p></div>`,i++);
  o+=stag(`<p class="fine">Profiles live only on this phone. Mark one as you to see it first.</p>`,i++);
  $('vPlayers').innerHTML=`<div class="stagger">${o}</div>`}

/* settings */
const seg=(k,list)=>`<span class="seg" data-opt="${k}">${list.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(set[k])==String(v)}">${l}</button>`).join('')}</span>`;
const tg=(k,label)=>`<button type="button" class="tg" role="switch" data-sw="${k}" aria-checked="${!!set[k]}" aria-label="${label}"></button>`;
function renderSettings(){let i=0;
  $('vSettings').innerHTML=`<div class="stagger">`+[
  `<header class="hero"><div class="mono">Make it yours</div><h1>Settings</h1></header>`,
  `<div class="sec"><span class="mono">Look</span></div>`,
  `<div class="glass set"><div class="sr col"><span>Appearance</span>${seg('mode',[['dark','Dark'],['light','Light'],['auto','Auto']])}</div>
    <div class="sr col"><span>Accent colour</span><span class="accs" style="margin-top:10px">${ACCENTS.map(([k,a,b])=>`<button type="button" data-acc="${k}" style="--a1:${a};--a2:${b}" aria-label="${k}" aria-pressed="${set.accent==k}"></button>`).join('')}</span></div>
    <div class="sr"><span>Background glow<small>Soft colour light behind everything</small></span>${tg('glow','Background glow')}</div>
    <div class="sr col"><span>Animations</span>${seg('motion',[['full','Full'],['reduced','Reduced']])}</div></div>`,
  `<div class="sec"><span class="mono">Game screen</span></div>`,
  `<div class="glass set"><div class="sr col"><span>Player layout</span>${seg('lay',[['tiles','Tiles'],['list','List'],['focus','Focus']])}</div>
    <div class="sr col"><span>Keypad size</span>${seg('kp',[['s','Small'],['m','Medium'],['l','Large']])}</div>
    <div class="sr col"><span>Add button side<small>Left suits left-handed play</small></span>${seg('hand',[['right','Right'],['left','Left']])}</div>
    <div class="sr col"><span>Key order</span>${seg('ko',[['phone','1 2 3 on top'],['calc','7 8 9 on top']])}</div></div>`,
  `<div class="sec"><span class="mono">Game</span></div>`,
  `<div class="glass set"><div class="sr col"><span>Turn timer<small>Counts down each turn and buzzes at zero</small></span>${seg('timer',[[0,'Off'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']])}</div>
    <div class="sr"><span>Sounds</span>${tg('sound','Sounds')}</div><div class="sr"><span>Vibrate</span>${tg('buzz','Vibrate')}</div><div class="sr"><span>Keep screen on<small>During a game</small></span>${tg('wake','Keep screen on')}</div></div>`,
  `<div class="sec"><span class="mono">More</span></div>`,
  `<div class="glass set"><button type="button" class="sr" id="sJoin"><span>Join a friend's game<small>Watch live scores with a code</small></span><span class="go">›</span></button>
    <button type="button" class="sr" id="sBackup"><span>Back up or restore<small>Move games to a new phone</small></span><span class="go">›</span></button>
    <button type="button" class="sr" id="sRules"><span>How to play and score</span><span class="go">›</span></button>
    <button type="button" class="sr" id="sAbout"><span>About and privacy</span><span class="go">›</span></button>
    <button type="button" class="sr" id="sReset"><span>Reset settings</span><span class="go">›</span></button></div>`,
  `<p class="fine">Bonus Square ${VERSION}. Game names such as Scrabble® and Monopoly® are trademarks of their owners and are used here only to describe which games you can keep score for. Bonus Square is independent and not affiliated with them.</p>`].map(stag).join('')+`</div>`}
$('vSettings').addEventListener('click',e=>{const o=e.target.closest('[data-opt] [data-v]'),a=e.target.closest('.accs [data-acc]'),w=e.target.closest('[data-sw]');
  if(o){const k=o.closest('[data-opt]').dataset.opt;set[k]=k=='timer'?+o.dataset.v:o.dataset.v;if(k=='timer')resetTimer()}
  else if(a)set.accent=a.dataset.acc;else if(w){const k=w.dataset.sw;set[k]=!set[k];if(k=='buzz')buzz();if(k=='sound')sfx.tap()}
  else{if(e.target.closest('#sJoin'))openJoin();else if(e.target.closest('#sBackup'))openBackup();else if(e.target.closest('#sRules'))openRules();else if(e.target.closest('#sAbout'))openAbout();
    else if(e.target.closest('#sReset')){set={...DEF};toast('Settings reset')}else return}
  buzz();saveSet();applyLook();if(!e.target.closest('#sJoin,#sBackup,#sRules,#sAbout'))renderSettings()});
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change',applyLook);

/* list clicks (home, stats, players) */
let delUndo=null;
document.addEventListener('click',e=>{if(!e.target.closest('#vHome,#vStats,#vPlayers'))return;
  const n=e.target.closest('[data-new]');if(n){buzz();return openSetup(n.dataset.new)}
  const o=e.target.closest('[data-open]');if(o){buzz();return openGame(o.dataset.open)}
  const t=e.target.closest('[data-tool]');if(t){buzz();return openTool(t.dataset.tool)}
  const tg_=e.target.closest('[data-tabgo]');if(tg_)return show(tg_.dataset.tabgo);
  const f=e.target.closest('[data-filter]');if(f){statFilter=f.dataset.filter;return renderStats()}
  const p=e.target.closest('[data-prof]');if(p)return openProfile(p.dataset.prof);
  const bkb=e.target.closest('[data-bk]');if(bkb)return openBracket(bkb.dataset.bk);
  if(e.target.closest('#newProf'))return openProfile(null);
  if(e.target.closest('#joinBtn'))return openJoin();
  if(e.target.closest('#contLive')){view='game';return show('game')}
  const d=e.target.closest('[data-del]');if(d){const id=d.dataset.del,i=DB.games.findIndex(g=>g.id==id);if(i<0)return;const g=DB.games.splice(i,1)[0],wasCur=DB.curId==id;if(wasCur){DB.curId=null;if(NET.role=='host')stopHost()}save();render();
    toast('Game deleted','Undo',()=>{DB.games.splice(i,0,g);if(wasCur)DB.curId=id;save();render()})}});

/* ---------- game screen ---------- */
const canEdit=()=>G&&!G.remote;
function canEnter(p){if(!G)return false;if(!G.remote)return true;return NET.mode=='enter'&&NET.me>=0&&(p===undefined||p===NET.me||eng(G)=='rally')}
function heroP(){return mode=='edit'?G.S.turns[editI].p:mode=='rack'?rackI:G.S.cur}
function keysHTML(){const S=G.S,c=G.cfg,e=eng(G),D=['1','2','3','4','5','6','7','8','9'];let ord=set.ko=='calc'?['7','8','9','4','5','6','1','2','3']:D.slice();
  if(set.hand=='left')for(let r=0;r<9;r+=3)ord.splice(r,3,...ord.slice(r,r+3).reverse());
  const k=(v,l,cls,extra)=>`<button type="button" data-k="${v}"${cls?` class="${cls}"`:''}${extra||''}>${l}</button>`,d=i=>k(ord[i],ord[i]);
  if(e=='money'){const go=c.go?k('pgo','Pass GO<br>+'+money(c.go),'fn'):k('hist','History','fn');
    return d(0)+d(1)+d(2)+k('pbank','Pay bank','fn')+d(3)+d(4)+d(5)+k('fbank','From bank','fn')+d(6)+d(7)+d(8)+k('pplayer','Pay player','fn')+k('del','⌫','fn',' aria-label="Delete"')+k('0','0')+k('00','00','fn')+go}
  let go,sp,last;
  if(mode=='edit'){go=k('go','Save','go pri');sp=k('rm','Delete','fn');last=k('del','⌫','fn',' aria-label="Delete"')+k('0','0')+k('cancel','Cancel','fn wide2')}
  else if(mode=='rack'){go=k('go',rackI==S.players.length-1?'Finish':'Next','go pri');sp=k('back','Back','fn',rackI==0?' disabled':'');last=k('del','⌫','fn',' aria-label="Delete"')+k('0','0')+k('cancel','Cancel','fn wide2')}
  else{go=k('go',draft?(eng(G)=='turns'&&G.cfg.sign<0?'Score '+draft:'Add '+(neg?'−':'')+draft):'Add','go pri',draft?'':' disabled');
    sp=c.bingo?k('b50','+50','fn acc',' aria-label="Add 50 bingo bonus"'):c.neg?k('neg','±','fn acc',' aria-label="Make negative"'):k('clr','C','fn',' aria-label="Clear"');
    last=k('del','⌫','fn',' aria-label="Delete"')+k('0','0')+(c.pass?k('pass',G.type=='words'?'Pass':'Skip','fn')+k('hist','History','fn',S.turns.length?'':' disabled'):k('hist','History','fn wide2',S.turns.length?'':' disabled'))}
  return d(0)+d(1)+d(2)+go+d(3)+d(4)+d(5)+d(6)+d(7)+d(8)+sp+last}
function cardSub(i,r){const S=G.S,e=eng(G);
  if(e=='rally'){const x=rally(G);return 'Games '+x.won[i]+(x.srv==i?' · <span style="color:var(--acc)">serving</span>':'')+(x.gp&&x.gp[i]?(x.won[i]+1>=x.need?' · match point':' · game point'):'')}
  if(e=='money'){const tx=S.turns.filter(x=>x.from==i||x.to==i).pop();return r.t[i]<0?'<span style="color:var(--bad)">In debt</span>':tx?(tx.to==i?'+':'−')+money(tx.s)+' '+esc(tx.note||''):'Ready to play'}
  if(e=='counter')return r.t[i]<=0?'Out':'';
  if(mode=='rack')return i==rackI?'Counting tiles':racks[i]!=null?'Rack −'+racks[i]:'';
  const m=S.turns.filter(x=>x.p==i),l=m[m.length-1];if(!l)return 'No turns yet';
  if(l.kind=='pass')return G.type=='words'?'Passed':'Skipped';if(l.kind=='bust')return 'Bust';
  return 'Last '+(G.cfg.sign<0?'−':l.s<0?'':'+')+l.s+(l.bingo?' ★':'')}
function renderGame(){const box=$('vGame');
  if(!G){box.innerHTML=`<div class="view"><div class="glass empty" style="margin-top:40px"><b>No game open</b><button type="button" class="big pri" style="margin-top:14px" data-tabgo2="new">New game</button></div></div>`;return}
  const S=G.S,e=eng(G),t=T[G.type],r=ranking(G),n=S.players.length,p=S.end?-1:heroP(),tx=mode=='turn'&&!S.end?timerText():null;
  const title=S.end?'Game over':mode=='rack'?'End of game':mode=='edit'?'Fix a turn':roundLabel(G);
  let o=`<div class="gtop"><button type="button" class="ib" id="gBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span class="ttl">${ico(G.type)}<span>${esc(title)}</span></span>`;
  if(canEdit())o+=`<button type="button" class="ib" id="gUndo" aria-label="Undo"${(S.turns.length||S.end)&&mode=='turn'?'':' disabled'}><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button>`;
  if(G.type=='words')o+=`<button type="button" class="ib" id="gWords">Check word</button>`;
  o+=`<button type="button" class="ib" id="gMenu" aria-label="More options"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></button></div><div class="gw">`;
  const live=(NET.role=='host'&&NET.rg&&NET.rg.id==G.id)||(G.remote);
  if(live)o+=`<button type="button" class="glass netbar" id="gNet"><span><span class="live-dot"${NET.on?'':' style="background:var(--bad)"'}></span>${G.remote?(NET.mode=='enter'&&NET.me>=0?'Live · you are '+esc(S.players[NET.me]):'Watching live'):(NET.mode=='enter'?'Live · everyone enters scores':'Live · friends are watching')}</span><span class="mono">${NET.on?esc(NET.code):'Reconnecting…'}</span></button>`;
  if(S.end){o+=summaryHTML();box.innerHTML=o+'</div>';countUp(box);return}
  o+=`<div class="cards${n==1?' n1':''}${e=='counter'?' counter':''}${e=='rally'?' rally':''}" id="cards">`+S.players.map((nm,i)=>{const RX=e=='rally'?rally(G):null,on=e=='rally'?RX.srv==i:i==p&&e!='counter',out=e=='counter'&&r.t[i]<=0;
    let tag='';if(on&&e=='turns')tag=mode=='turn'?(tx?`<span class="tag${tx.late?' late':''}" id="tmr">${tx.t}</span>`:'<span class="tag">Up</span>'):`<span class="tag">${mode=='edit'?'Fixing':'Counting'}</span>`;
    if(on&&e=='rally')tag='<span class="tag">Serve</span>';
    const shown=e=='rally'?RX.a[i]:r.t[i];
    const ctr=e=='counter'&&canEnter(i)?`<div class="ctr"><button type="button" class="s" data-adj="-5" data-p="${i}">−5</button><button type="button" data-adj="-1" data-p="${i}">−</button><button type="button" data-adj="1" data-p="${i}">+</button><button type="button" class="s" data-adj="5" data-p="${i}">+5</button></div>`:'';
    const tagN=e=='counter'?'div':'button';return `<${tagN}${tagN=='button'?' type="button"':' role="group"'} class="pcard${on?' on':''}${out?' out':''}" data-p="${i}" style="--pc:${pcol(G,i)}" aria-label="${esc(nm)}, ${fmtScore(G,r.t[i])}"><span class="top">${gAv(G,i,'sm')}<span class="nm">${esc(nm)}</span>${tag}</span><span class="num sc" data-cv="${shown}" data-ck="${G.id}:${i}" data-cm="${e=='money'?1:0}"${e=='money'?' style="font-size:clamp(32px,9vw,44px)"':e=='rally'?' style="font-size:clamp(72px,24vw,120px)"':''}>${e=='rally'?shown:fmtScore(G,r.t[i])}</span><span class="sub">${cardSub(i,r)}</span>${ctr}</${tagN}>`}).join('')+`</div>`;
  if(e=='rally'){const x=rally(G),tap=canEdit()||canEnter();o+=`<div class="pad"><div class="glass entry" style="display:block"><b>${tap?'Tap a player to give them the point':'Watching live'}</b><small style="display:block;color:var(--mute);margin-top:2px">${x.deuce?'Deuce. Win by 2, serve changes every point.':'First to '+G.cfg.to+', win by 2. Serve changes every '+(G.cfg.to==21?5:2)+' points.'}</small>${x.games.length?`<div class="pchips" style="margin-top:10px">${x.games.map((s,k)=>`<span class="chip">G${k+1} ${s[0]}–${s[1]}</span>`).join('')}</div>`:''}</div>${canEdit()&&!G.S.turns.length?'<button type="button" class="glass big" id="gSwapSrv" style="margin-top:10px">Switch first server</button>':''}</div>`}
  else if(e=='counter'){o+=`<div class="pad"><div class="two"><button type="button" class="glass" data-tool="dice">🎲 Roll dice</button><button type="button" class="glass" data-tool="coin">🪙 Flip a coin</button></div></div>`}
  else if(G.remote&&!canEnter(e=='turns'?S.cur:NET.me)&&e!='rally'){o+=`<div class="glass locked"><b>${NET.mode=='enter'&&NET.me>=0?'Waiting for '+esc(S.players[S.cur]):'Watching live'}</b><p class="note">Scores update by themselves${NET.mode=='enter'?' and your keypad opens on your turn':''}.</p><div class="two" style="margin-top:14px"><button type="button" class="glass" data-tool="words">📖 Word check</button><button type="button" class="glass" id="gLeave">Leave game</button></div>${NET.mode=='enter'&&NET.me<0?'<button type="button" class="big pri" id="gClaim" style="margin-top:10px">Enter my own scores</button>':''}</div>`}
  else{const hp=e=='money'?S.cur:p,lab=e=='money'?(S.players[hp]+(G.remote?'':' · tap a player to switch')):mode=='turn'?S.players[hp]+(G.cfg.sign<0?' · '+r.t[hp]+' left':''):mode=='edit'?'Turn '+(editI+1)+', '+S.players[hp]:'Tiles left, '+S.players[hp];
    const sub=e=='money'?'Type an amount, then choose':mode=='turn'?(draft?(bingo?'Includes the 50 bingo bonus':'Tap Add to save'):'Type their score'):mode=='edit'?'Type the right score':'Add up their rack. 0 if they went out';
    const v=draft?(e=='money'?money(+draft):(mode=='rack'?'−':neg?'−':'+')+draft+(bingo?'★':'')):'0';
    o+=`<div class="pad"><div class="entry"><span><b>${esc(lab)}</b><small>${esc(sub)}</small></span><span class="num v" id="eVal">${v}</span></div><div class="keys" id="keys">${keysHTML()}</div></div>`}
  box.innerHTML=o+'</div>';countUp(box)}
function summaryHTML(){const S=G.S,e=eng(G),r=ranking(G),wi=r.w[0],c=pcol(G,wi);let o='<div class="sum stagger">';
  o+=stag(`<div class="win" style="--pc:${c}"><span class="mono">${r.w.length>1?"It's a tie":'Winner'}</span>${gAv(G,wi,'lg')}<b>${r.w.map(i=>esc(S.players[i])).join(' & ')}</b><div class="num" data-cv="${r.best}" data-ck="${G.id}:win" data-cm="${e=='money'?1:0}">${fmtScore(G,r.best)}</div></div>`,0);
  o+=r.o.filter(i=>!r.w.includes(i)).map((i,k)=>stag(`<div class="glass rk"><span class="pos">${r.w.length+k+1}</span>${gAv(G,i)}<span><b>${esc(S.players[i])}</b>${S.end.adj&&S.end.adj[i]?`<small>${S.end.adj[i]>0?'+':''}${S.end.adj[i]} from racks</small>`:''}</span><span class="num">${fmtScore(G,r.t[i])}</span></div>`,k+1)).join('');
  o+=stag(chartHTML(),5);
  const chips=[];const tn=S.turns.filter(x=>x.p!==undefined);
  if(e=='turns'){const bt=tn.reduce((b,x)=>x.kind=='play'&&(!b||(lowWins(G)&&G.cfg.sign>0?x.s<b.s:x.s>b.s))?x:b,null);if(bt)chips.push([fmtScore(G,bt.s),(G.type=='golf'?'best hole · ':'best turn · ')+S.players[bt.p]]);
    chips.push([Math.ceil(S.turns.length/S.players.length),G.type=='golf'?'holes':'rounds']);if(G.cfg.bingo){const b=S.turns.filter(x=>x.bingo).length;chips.push([b,'bingo'+(b==1?'':'s')])}}
  if(e=='money'){const big=S.turns.reduce((b,x)=>x.s>(b?b.s:0)?x:b,null);if(big)chips.push([money(big.s),'biggest payment']);chips.push([S.turns.length,'transactions'])}
  if(e=='counter')chips.push([S.turns.length,'life changes']);
  if(e=='rally'){const x=rally(G);x.games.forEach((s,k)=>chips.push([s[0]+'–'+s[1],'game '+(k+1)]));chips.push([S.turns.length,'points played'])}
  chips.push([fmtDur(dur(G)),'game time']);
  o+=stag(`<div class="chips3">${chips.slice(0,6).map(([a,b])=>`<div class="glass"><span class="num">${esc(a)}</span><small>${esc(b)}</small></div>`).join('')}</div>`,6);
  o+=stag(`<div class="two"><button type="button" class="glass big" id="gShare">Share results</button>${canEdit()&&G.bk?'<button type="button" class="pri big" id="gBkBack">Back to bracket</button>':canEdit()?'<button type="button" class="pri big" id="gRematch">Rematch</button>':'<button type="button" class="glass big" id="gLeave">Leave</button>'}</div>`,7);
  o+=stag(`<p class="note" style="text-align:center">${canEdit()?'Saved to your games. Undo reopens the game.':'A copy is saved in your games.'}</p>`,8);
  return o+'</div>'}
function series(g){const S=g.S,n=S.players.length,t=S.players.map(()=>g.cfg.start||0),out=S.players.map(()=>[t[0]]);
  out.forEach((s,i)=>s[0]=t[i]);
  S.turns.forEach(x=>{if(eng(g)=='money'){if(x.from>=0)t[x.from]-=x.s;if(x.to>=0)t[x.to]+=x.s}else t[x.p]+=(g.cfg.sign||1)*x.s;out.forEach((s,i)=>s.push(t[i]))});
  if(S.end&&S.end.adj&&S.end.adj.some(a=>a)){S.end.adj.forEach((a,i)=>t[i]+=a);out.forEach((s,i)=>s.push(t[i]))}
  return out}
function chartHTML(){const ss=series(G),W=320,H=140,len=ss[0].length;if(len<2)return '';const all=ss.flat(),mn=Math.min(...all),mx=Math.max(...all),rg=mx-mn||1;
  const X=i=>i/(len-1)*W,Y=v=>H-(v-mn)/rg*H;
  const lines=ss.map((s,i)=>{const d=s.map((v,k)=>(k?'L':'M')+X(k).toFixed(1)+','+Y(v).toFixed(1)).join('');const c=pcol(G,i);
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.2s ${.15*i}s cubic-bezier(.3,.6,.2,1) forwards"/><circle cx="${X(len-1)}" cy="${Y(s[len-1])}" r="4" fill="${c}"/>`}).join('');
  return `<div class="glass chart"><span class="mono">Score over time</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Score chart"><style>@keyframes draw{to{stroke-dashoffset:0}}</style>${lines}</svg><div class="lg">${G.S.players.map((nm,i)=>`<span><i style="--c:${pcol(G,i)}"></i>${esc(nm)}</span>`).join('')}</div></div>`}

/* game actions */
function openGame(id){const g=DB.games.find(x=>x.id==id);if(!g)return;G=g;DB.curId=g.S.end?DB.curId:id;draft='';neg=false;bingo=false;mode='turn';resetTimer();closeSheets();save();show('game')}
function newGame(type,pids,opts,online){const ps=pids.map(prof);const g={id:uid('g'),type,start:now(),upd:now(),cfg:cfgFor(type,opts),S:{players:ps.map(p=>p.name),pids:pids.slice(),cur:0,turns:[],end:null}};
  DB.games.push(g);DB.curId=g.id;openGame(g.id);sfx.add();if(online)setTimeout(()=>openHost(),300)}
function pop(){const v=$('eVal');if(v){v.classList.remove('pop');void v.offsetWidth;v.classList.add('pop')}}
function after(){save();render();if(NET.role=='host')publishState()}
function endGame(g,auto){g.S.end={adj:g.S.players.map(()=>0)};g.S.endAt=now();mode='turn';draft='';
  if(g===G&&!g.remote){DB.curId=null}save();bkResult(g);
  setTimeout(()=>{const r=ranking(g);confetti([pcol(g,r.w[0]),'#ffffff','#ffc93d',getComputedStyle(R).getPropertyValue('--acc').trim()||'#ff7a3d']);sfx.win();buzz([30,60,30,60,90])},250);
  if(auto&&!g.remote)toast('Game over!','Undo',()=>{reopen(g)})}
function reopen(g){g.S.end=null;delete g.S.endAt;DB.curId=g.id;resetTimer();after();toast('Game reopened')}
function applyTurn(g,p,s,kind,bg){const S=g.S,c=g.cfg;if(S.end)return false;
  if(kind=='play'&&c.sign<0){const rem=totals(g)[p];if(c.maxTurn&&s>c.maxTurn){toast('A turn can score at most '+c.maxTurn);sfx.bad();return false}
    if(c.bust&&(s>rem||rem-s==1)){kind='bust';s=0;toast('Bust! That turn scores nothing.');sfx.bad();buzz([60,40,60])}}
  const rec={p,kind,s,t:now()};if(bg&&kind=='play')rec.bingo=1;S.turns.push(rec);S.cur=(p+1)%S.players.length;resetTimer();
  const t=totals(g),n=S.players.length;
  if(c.sign<0&&t[p]===0)endGame(g,true);
  else if(c.rounds&&S.turns.length>=c.rounds*n)endGame(g,true);
  else if(c.target&&S.turns.length%n==0&&t.some(v=>v>=c.target))endGame(g,true);
  return true}
function applyAdj(g,p,d){const S=g.S;if(S.end)return;const l=S.turns[S.turns.length-1];
  if(l&&l.kind=='adj'&&l.p==p&&now()-l.t<2500){l.s+=d;l.t=now();if(l.s===0)S.turns.pop()}else S.turns.push({p,kind:'adj',s:d,t:now()});
  const t=totals(g),alive=t.filter(v=>v>0).length;if(S.players.length>1&&alive<=1)endGame(g,true)}
function applyPoint(g,p){if(g.S.end)return;g.S.turns.push({p,kind:'pt',s:1,t:now()});const x=rally(g);if(x.over)endGame(g,true);else if(x.a[0]+x.a[1]==0){toast('Game to '+g.S.players[x.games[x.games.length-1][0]>x.games[x.games.length-1][1]?0:1]);sfx.add()}}
function applyTx(g,from,to,s,note){if(g.S.end||!(s>0))return;g.S.turns.push({kind:'tx',from,to,s,note:note||'',t:now()})}
function act(a){// a local or host action; guests send it to the host instead
  if(G.remote){if(!NET.mq||!NET.on){toast('Not connected yet. Try again in a moment.');return}NET.mq.pub(BS_NET.topic(NET.code,'act'),{...a,by:NET.me,aid:uid('a')});if(a.a!='pt'&&a.a!='adj')toast('Sent');return}
  hostApply(G,a)}
function hostApply(g,a){if(a.a=='turn'){if(a.p!==g.S.cur&&a.by!==undefined)return;applyTurn(g,a.p,a.s,a.kind,a.bingo)}
  else if(a.a=='adj')applyAdj(g,a.p,a.d);else if(a.a=='pt')applyPoint(g,a.p);else if(a.a=='tx')applyTx(g,a.from,a.to,a.s,a.note);
  if(g===G){draft='';neg=false;bingo=false}after()}
function key(k){if(!G||G.S.end)return;const S=G.S,e=eng(G);buzz();sfx.tap();const max=e=='money'?6:mode=='rack'?3:4;
  if(/^\d$/.test(k)){if(draft.length<max)draft=draft=='0'?k:draft+k}
  else if(k=='00'){if(draft&&draft.length<max-1)draft+='00'}
  else if(k=='del'){draft=draft.slice(0,-1);if(!draft){bingo=false}}
  else if(k=='clr'){draft='';neg=false}
  else if(k=='b50'){draft=String((parseInt(draft,10)||0)+50);bingo=true}
  else if(k=='neg'){neg=!neg}
  else if(k=='go'){
    if(mode=='turn'){if(!draft)return;const s=parseInt(draft,10)*(neg?-1:1);sfx.add();act({a:'turn',p:S.cur,s,kind:'play',bingo});draft='';neg=false;bingo=false;return}
    if(mode=='edit'){const x=S.turns[editI],v=parseInt(draft,10)||0;x.s=neg?-v:v;x.kind=x.s!==0||G.type!='words'?'play':'pass';if(Math.abs(x.s)<50)delete x.bingo;mode='turn';draft='';neg=false;after();toast('Turn '+(editI+1)+' updated');return}
    racks[rackI]=parseInt(draft,10)||0;if(rackI==S.players.length-1)return finishRacks();rackI++;draft=racks[rackI]?String(racks[rackI]):''}
  else if(k=='pass'){sfx.add();act({a:'turn',p:S.cur,s:0,kind:'pass'});return}
  else if(k=='hist')return openHist();
  else if(k=='cancel'){mode='turn';draft='';neg=false}
  else if(k=='back'){racks[rackI]=parseInt(draft,10)||0;if(rackI>0)rackI--;draft=String(racks[rackI]||'')}
  else if(k=='rm'){if(!delArm){delArm=true;const b=document.querySelector('[data-k=rm]');if(b){b.textContent='Tap again';b.classList.add('warn')}return}
    S.turns.splice(editI,1);mode='turn';draft='';delArm=false;after();toast('Turn deleted');return}
  else if(k=='pbank'||k=='fbank'||k=='pplayer'||k=='pgo'){const who=G.remote?NET.me:S.cur;
    if(k=='pgo'){sfx.add();act({a:'tx',from:-1,to:who,s:G.cfg.go,note:'Passed GO'});return}
    const v=parseInt(draft,10)||0;if(!v){toast('Type an amount first');return}
    if(k=='pbank'){sfx.add();act({a:'tx',from:who,to:-1,s:v,note:'to bank'});return}
    if(k=='fbank'){sfx.add();act({a:'tx',from:-1,to:who,s:v,note:'from bank'});return}
    return openPayTo(who,v)}
  delArm=false;renderGame();save()}
function finishRacks(){const S=G.S,v=racks.map(x=>x||0),out=v.map((x,i)=>x===0?i:-1).filter(i=>i>=0),sum=v.reduce((a,b)=>a+b,0),adj=v.map(x=>-x);
  if(out.length==1)adj[out[0]]+=sum;S.end={adj};S.endAt=now();mode='turn';draft='';DB.curId=null;save();bkResult(G);render();
  setTimeout(()=>{const r=ranking(G);confetti([pcol(G,r.w[0]),'#fff','#ffc93d']);sfx.win()},200);if(NET.role=='host')publishState()}
function editTurn(i){closeSheets();if(eng(G)!='turns')return;mode='edit';editI=i;const s=G.S.turns[i].s;draft=s?String(Math.abs(s)):'';neg=s<0;renderGame()}
$('vGame').addEventListener('click',e=>{if(!G&&e.target.closest('[data-tabgo2]'))return openSetup();
  const k=e.target.closest('[data-k]');if(k&&!k.disabled)return key(k.dataset.k);
  const adj=e.target.closest('[data-adj]');if(adj){e.stopPropagation();buzz();sfx.tap();return act({a:'adj',p:+adj.dataset.p,d:+adj.dataset.adj})}
  const t=e.target.closest('[data-tool]');if(t)return openTool(t.dataset.tool);
  const c=e.target.closest('.pcard');if(c&&G&&!G.S.end&&eng(G)=='rally'&&(canEdit()||canEnter())){buzz(12);sfx.tap();c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit');return act({a:'pt',p:+c.dataset.p})}
  if(c&&canEdit()&&!G.S.end&&mode=='turn'&&eng(G)!='counter'){const p=+c.dataset.p;if(G.S.cur!=p){G.S.cur=p;resetTimer();draft='';neg=false;bingo=false;buzz();after()}return}
  const id=(e.target.closest('button')||{}).id;
  if(id=='gBack')return leaveGameView();
  if(id=='gUndo')return undo();
  if(id=='gWords')return openTool('words');
  if(id=='gMenu')return openMenu();
  if(id=='gNet')return G.remote?openJoinInfo():openHost();
  if(id=='gShare')return shareScores();
  if(id=='gRematch'){const g=G;return newGame(g.type,g.S.pids.slice(),pickOpts(g.cfg,g.type))}
  if(id=='gLeave')return leaveRemote();
  if(id=='gBkBack')return openBracket(G.bk.id);
  if(id=='gSwapSrv'){G.S.first=1-(G.S.first||0);return after()}
  if(id=='gClaim')return openClaim()});
function pickOpts(cfg,type){const o={};T[type].opts.forEach(([k])=>o[k]=cfg[k]);return o}
function undo(){if(!canEdit())return;const S=G.S;if(S.end){reopen(G);return}if(mode!='turn'||!S.turns.length)return;const x=S.turns.pop();if(x.p!==undefined&&eng(G)=='turns')S.cur=x.p;draft='';neg=false;bingo=false;resetTimer();after();
  if(x.kind=='pt'){toast('Point taken back');return}
  toast('Undid '+(x.kind=='tx'?money(x.s)+' '+(x.note||''):x.p!==undefined?S.players[x.p]+"'s "+(eng(G)=='counter'?'change':'turn'):'last change'))}
function leaveGameView(){mode='turn';draft='';show('home')}
document.addEventListener('keydown',e=>{if(view!='game'||!G||G.S.end||$('sheets').children.length||e.target.matches?.('input,textarea'))return;
  if(eng(G)=='rally'){if(e.key=='1'||e.key=='ArrowLeft')act({a:'pt',p:0});else if(e.key=='2'||e.key=='ArrowRight')act({a:'pt',p:1});return}
  if(/^\d$/.test(e.key)){e.preventDefault();key(e.key)}else if(e.key=='Backspace'){e.preventDefault();key('del')}else if(e.key=='Enter'){e.preventDefault();key('go')}});

/* ---------- share ---------- */
function scoreSheet(g){const S=g.S,r=ranking(g),t=T[g.type],d=new Date(g.start);
  let s='Bonus Square · '+t.ic+' '+t.name+'\n'+d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})+(S.end?'':' · in progress, '+roundLabel(g).toLowerCase())+'\n\n';
  s+=r.o.map((i,k)=>(S.end&&r.w.includes(i)?'🏆 ':(k+1)+'. ')+S.players[i]+'  '+fmtScore(g,r.t[i])).join('\n');
  if(eng(g)=='turns'){s+='\n\nScore sheet\n'+S.players.map((n,i)=>n+': '+(S.turns.filter(x=>x.p==i).map(x=>x.kind=='pass'?'–':x.kind=='bust'?'bust':x.s+(x.bingo?'★':'')).join(', ')||'no turns')+(S.end&&S.end.adj&&S.end.adj[i]?' | racks '+(S.end.adj[i]>0?'+':'')+S.end.adj[i]:'')).join('\n')}
  return s+'\n\nKept with Bonus Square'}
async function shareScores(){const s=scoreSheet(G);if(window.Android?.share){window.Android.share(s);return}
  if(navigator.share){try{await navigator.share({title:'Bonus Square',text:s});return}catch(e){if(e&&e.name=='AbortError')return}}
  try{await navigator.clipboard.writeText(s);toast('Score sheet copied')}catch(_){toast('Could not share on this device')}}

/* ---------- sheets ---------- */
function sheet(html,opts){opts=opts||{};const w=document.createElement('div');w.className='over';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="dlg${opts.cls?' '+opts.cls:''}"><div class="dhead"><h2>${opts.title||''}</h2><button type="button" class="x" data-close aria-label="Close">✕</button></div><div class="body">${html}</div></div>`;
  $('sheets').appendChild(w);w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-close]')){closeTop()}});w.onclose=opts.onclose;return w}
function closeTop(){const s=$('sheets').lastElementChild;if(s){s.remove();s.onclose&&s.onclose()}}
function closeSheets(){while($('sheets').lastElementChild)closeTop()}
document.addEventListener('focusin',e=>{const el=e.target;if(!el.matches?.('input,textarea'))return;const go=()=>{try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}};setTimeout(go,320);setTimeout(go,750)});
window.visualViewport?.addEventListener('resize',()=>{const el=document.activeElement;if(el&&el.matches?.('input,textarea'))try{el.scrollIntoView({block:'center'})}catch(_){}});

/* new game setup */
let SU=null;
function openSetup(type){closeSheets();const last=DB.games.slice().sort((a,b)=>b.upd-a.upd);type=type||(last[0]&&last[0].type)||'words';
  const lt=last.find(g=>g.type==type)||last[0];let pids=lt?lt.S.pids.filter(prof).slice(0,T[type].max):[];if(!pids.length){const me=DB.profiles.find(p=>p.me);if(me)pids=[me.id]}
  SU={type,pids,opts:lt&&lt.type==type?pickOpts(lt.cfg,type):{},online:false};const w=sheet('',{title:'New game'});w.id='setupS';renderSetup();
  w.addEventListener('click',setupClick);w.addEventListener('keydown',e=>{if(e.target.id=='npName'&&e.key=='Enter'){e.preventDefault();addNewName()}})}
function renderSetup(){const w=$('setupS');if(!w)return;const t=T[SU.type],sel=SU.pids.map(prof).filter(Boolean),rest=DB.profiles.filter(p=>!SU.pids.includes(p.id)).sort((a,b)=>pstats(b).gs.length-pstats(a).gs.length);
  const ok=sel.length>=t.min&&sel.length<=t.max;
  w.querySelector('.body').innerHTML=`<div class="typesel">${TYPE_ORDER.map(k=>`<button type="button" data-st="${k}" aria-pressed="${k==SU.type}">${ico(k)}${esc(T[k].name)}</button>`).join('')}</div>
    <p class="note" style="margin-top:10px">${esc(t.sub)}. ${SU.type=='pingpong'?'2 players, or 2 teams for doubles.':(t.min==t.max?t.min:t.min+' to '+t.max)+' players, in turn order.'}</p>
    <span class="mono lbl">Players</span>
    <div class="sel">${sel.map((p,i)=>`<div class="selp"><span class="n">${i+1}</span>${pAv(p)}<b>${esc(p.name)}</b><span class="row" style="gap:4px">${i>0?`<button type="button" class="x" data-up="${i}" aria-label="Move ${esc(p.name)} up">↑</button>`:''}<button type="button" class="x" data-rm="${i}" aria-label="Remove ${esc(p.name)}">✕</button></span></div>`).join('')||'<p class="note">Add at least '+t.min+' player'+(t.min==1?'':'s')+'.</p>'}</div>
    ${sel.length>1?'<div class="row" style="margin-top:8px;gap:8px"><button type="button" class="chip" id="suShuffle">🔀 Shuffle order</button></div>':''}
    ${rest.length&&sel.length<t.max?`<span class="mono lbl">Add a saved player</span><div class="pchips">${rest.slice(0,16).map(p=>`<button type="button" data-addp="${p.id}">${pAv(p)}${esc(p.name)}</button>`).join('')}</div>`:''}
    ${sel.length<t.max?`<div class="addp"><input type="text" id="npName" maxlength="20" placeholder="New player name" aria-label="New player name" autocomplete="off" enterkeyhint="done"><button type="button" class="glass" id="npAdd">Add</button></div>`:''}
    ${t.opts.map(([k,l,ch])=>`<span class="mono lbl">${esc(l)}</span><span class="seg" data-suopt="${k}">${ch.map(([v,lab])=>`<button type="button" data-v='${JSON.stringify(v)}' aria-pressed="${JSON.stringify(SU.opts[k]!==undefined?SU.opts[k]:cfgFor(SU.type)[k])==JSON.stringify(v)}">${esc(lab)}</button>`).join('')}</span>`).join('')}
    <div class="sr" style="margin-top:14px;border-top:1px solid var(--edge)"><span>Share live with friends<small>They join with a code to watch, or enter their own scores</small></span><button type="button" class="tg" role="switch" id="suOnline" aria-checked="${SU.online}" aria-label="Share live with friends"></button></div>
    <button type="button" class="big pri" id="suStart" style="margin-top:16px"${ok?'':' disabled'}>Start ${esc(t.name.toLowerCase())}</button>`}
function addNewName(){const i=$('npName');const n=(i.value||'').trim();if(!n)return i.focus();const p=profileFor(n);if(!SU.pids.includes(p.id)&&SU.pids.length<T[SU.type].max)SU.pids.push(p.id);save();renderSetup();setTimeout(()=>$('npName')?.focus(),30)}
function setupClick(e){const b=e.target.closest('button');if(!b)return;
  if(b.dataset.st){SU.type=b.dataset.st;SU.opts={};SU.pids=SU.pids.slice(0,T[SU.type].max)}
  else if(b.dataset.rm!==undefined)SU.pids.splice(+b.dataset.rm,1);
  else if(b.dataset.up!==undefined){const i=+b.dataset.up;[SU.pids[i-1],SU.pids[i]]=[SU.pids[i],SU.pids[i-1]]}
  else if(b.dataset.addp)SU.pids.push(b.dataset.addp);
  else if(b.closest('[data-suopt]')){SU.opts[b.closest('[data-suopt]').dataset.suopt]=JSON.parse(b.dataset.v)}
  else if(b.id=='suShuffle'){for(let i=SU.pids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[SU.pids[i],SU.pids[j]]=[SU.pids[j],SU.pids[i]]}toast(prof(SU.pids[0]).name+' goes first')}
  else if(b.id=='npAdd')return addNewName();
  else if(b.id=='suOnline')SU.online=!SU.online;
  else if(b.id=='suStart'){const s=SU;closeSheets();return newGame(s.type,s.pids,s.opts,s.online)}
  else return;buzz();renderSetup()}

/* game menu */
function openMenu(){const S=G.S,ed=canEdit(),e=eng(G);
  const w=sheet(`<div class="menu">${ed&&S.turns.length?'<button type="button" id="mHist">History <small>tap a turn to fix it</small></button>':''}
    ${ed&&!S.end?`<button type="button" id="mEnd">${G.cfg.racks?'End game <small>count leftover tiles</small>':'Finish game <small>see the winner</small>'}</button>`:''}
    <button type="button" id="mShare">Share scores <small>send the score sheet</small></button>
    ${G.remote?'<button type="button" id="mLeave">Leave live game</button>':`<button type="button" id="mOnline">${NET.role=='host'&&NET.rg&&NET.rg.id==G.id?'Live sharing <small>code '+esc(NET.code)+'</small>':'Share live <small>friends watch on their phones</small>'}</button>`}
    ${G.bk?'<button type="button" id="mBk">Tournament bracket</button>':''}<button type="button" id="mTools">Dice, coin and who's first</button>
    ${G.type=='words'?'<button type="button" id="mWords">Word check</button>':''}
    <button type="button" id="mRules">How to play and score</button></div>`,{title:esc(T[G.type].ic+' '+T[G.type].name)});
  w.addEventListener('click',ev=>{const id=(ev.target.closest('button')||{}).id;if(!id||id=='')return;
    if(id=='mHist'){closeTop();openHist()}else if(id=='mEnd'){closeTop();if(G.cfg.racks){mode='rack';rackI=0;racks=S.players.map(()=>null);draft='';renderGame()}else{endGame(G,false);after()}}
    else if(id=='mShare'){closeTop();shareScores()}else if(id=='mOnline'){closeTop();openHost()}else if(id=='mLeave'){closeTop();leaveRemote()}
    else if(id=='mTools'){closeTop();openTool('dice')}else if(id=='mBk'){closeTop();openBracket(G.bk.id)}else if(id=='mWords'){closeTop();openTool('words')}else if(id=='mRules'){closeTop();openRules()}})}
function openHist(){const S=G.S,e=eng(G);let arm=-1;
  const rows=()=>S.turns.map((x,i)=>{const who=x.p!==undefined?x.p:(x.from>=0?x.from:x.to);const lab=e=='money'?(x.from>=0?S.players[x.from]:'Bank')+' → '+(x.to>=0?S.players[x.to]:'Bank'):esc(S.players[x.p])+(x.kind=='pass'?' <small>passed</small>':x.kind=='bust'?' <small>bust</small>':'');
    const val=x.kind=='pt'?'+1':e=='money'?money(x.s):x.kind=='adj'?(x.s>0?'+':'')+x.s:x.kind=='pass'?'0':(G.cfg.sign<0?'−':x.s<0?'':'+')+x.s+(x.bingo?' ★':'');
    return `<li data-h="${i}" tabindex="0" role="button"><span class="n">${i+1}</span>${who>=0?gAv(G,who,'sm'):'<span></span>'}<span class="w">${e=='money'?esc(lab):lab}${arm===i?' <small style="color:var(--bad)">tap again to delete</small>':''}</span><span class="s">${esc(val)}</span></li>`}).reverse().join('')||'<li class="fx">No turns yet.</li>';
  const w=sheet(`<p class="note" style="margin-bottom:10px">${e=='turns'?'Tap a turn to change or delete it.':e=='rally'?'Every point in order. Tap a line twice to delete it.':'Tap a line twice to delete it.'}</p><ul id="hist">${rows()}</ul>`,{title:'History'});
  w.addEventListener('click',ev=>{const li=ev.target.closest('[data-h]');if(!li||!canEdit())return;const i=+li.dataset.h;if(e=='turns')return editTurn(i);
    if(arm!==i){arm=i;w.querySelector('#hist').innerHTML=rows();return}S.turns.splice(i,1);arm=-1;after();w.querySelector('#hist').innerHTML=rows();toast('Deleted')})}
function openPayTo(from,amt){const S=G.S;const w=sheet(`<p class="note" style="margin-bottom:12px">${esc(S.players[from])} pays ${money(amt)} to:</p><div class="menu">${S.players.map((n,i)=>i==from?'':`<button type="button" data-to="${i}"><span class="row">${gAv(G,i,'sm')}${esc(n)}</span><small>${fmtScore(G,totals(G)[i])}</small></button>`).join('')}</div>`,{title:'Pay a player'});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(!b)return;closeTop();sfx.add();act({a:'tx',from,to:+b.dataset.to,s:amt,note:'to '+S.players[+b.dataset.to]})})}

/* profiles */
function openProfile(id){let p=id?prof(id):null;const isNew=!p;if(isNew){p={id:uid('p'),name:'',c:DB.profiles.length%PAL.length,e:'',created:now()}}
  const w=sheet('',{title:isNew?'New player':'Player'});let arm=false;
  const draw=()=>{const st=pstats(p),ach=achievements(p,st),got=ach.filter(a=>a[3]).length;
    w.querySelector('.body').innerHTML=`<div style="text-align:center">${pAv(p.name?p:{...p,name:'?'},'lg')}</div>
    <span class="mono lbl">Name</span><input type="text" id="pfName" maxlength="20" value="${esc(p.name)}" placeholder="Player name" aria-label="Player name" autocomplete="off">
    <span class="mono lbl">Colour</span><div class="swatches">${PAL.map((c,i)=>`<button type="button" data-c="${i}" style="--c:${c}" aria-label="Colour ${i+1}" aria-pressed="${p.c%PAL.length==i}"></button>`).join('')}</div>
    <span class="mono lbl">Avatar</span><div class="emojis">${EMOJI.map(em=>`<button type="button" data-em="${em}" aria-pressed="${p.e==em}" aria-label="${em||'Initial'}">${em||'Aa'}</button>`).join('')}</div>
    <div class="sr" style="margin-top:12px"><span>This is me<small>Shows first and starts new games</small></span><button type="button" class="tg" role="switch" id="pfMe" aria-checked="${!!p.me}" aria-label="This is me"></button></div>
    ${isNew?'<button type="button" class="big pri" id="pfSave" style="margin-top:14px">Save player</button>':`
    <div class="tiles4" style="margin-top:14px"><div class="glass st"><span class="mono">Games</span><span class="num">${st.gs.length}</span><small>${st.fin} finished</small></div><div class="glass st"><span class="mono">Wins</span><span class="num">${st.w}</span><small>best streak ${st.bs}</small></div><div class="glass st"><span class="mono">Win rate</span><span class="num">${st.rate}%</span><div class="bar"><i style="width:${st.rate}%"></i></div></div><div class="glass st"><span class="mono">Best word score</span><span class="num">${st.best||'–'}</span><small>${st.bingos} bingo${st.bingos==1?'':'s'}</small></div></div>
    <span class="mono lbl">Activity</span><div class="glass heat">${heatmap(st.gs,14)}</div>
    <span class="mono lbl">Achievements · ${got} of ${ach.length}</span><div class="ach">${ach.map(([ic,n,d,ok])=>`<div class="${ok?'':'lock'}"><span>${ic}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}</div>
    <button type="button" class="glass big" id="pfDel" style="margin-top:16px;color:var(--bad)">${arm?'Tap again to delete':'Delete player'}</button><p class="note" style="margin-top:6px;text-align:center">Deleting keeps their games and scores.</p>`}`};
  draw();
  w.addEventListener('input',e=>{if(e.target.id=='pfName'){p.name=e.target.value;if(!isNew){p.name=p.name.trim()?p.name:p.name;save();refreshBehind()}const av=w.querySelector('.av.lg');if(av&&!p.e)av.textContent=(p.name.trim()[0]||'?').toUpperCase()}});
  w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.close!==undefined)return;
    if(b.dataset.c!==undefined)p.c=+b.dataset.c;else if(b.dataset.em!==undefined)p.e=b.dataset.em;
    else if(b.id=='pfMe'){const v=!p.me;DB.profiles.forEach(x=>delete x.me);if(v)p.me=true}
    else if(b.id=='pfSave'){if(!p.name.trim()){toast('Add a name');return}p.name=p.name.trim();const dup=DB.profiles.find(x=>x.name.toLowerCase()==p.name.toLowerCase());if(dup){toast(p.name+' is already a player');return}DB.profiles.push(p);save();closeTop();toast('Player added');return refreshBehind()}
    else if(b.id=='pfDel'){if(!arm){arm=true;draw();return}DB.profiles=DB.profiles.filter(x=>x.id!==p.id);save();closeTop();toast('Player deleted');return refreshBehind()}
    else return;
    if(!isNew){if(!p.name.trim())p.name='Player';save()}const sc=w.querySelector('.dlg').scrollTop;draw();w.querySelector('.dlg').scrollTop=sc;refreshBehind()});
  w.onclose=()=>{if(!isNew&&!p.name.trim()){p.name='Player';save()}if(!isNew){DB.games.forEach(g=>{g.S.pids.forEach((id,i)=>{if(id==p.id)g.S.players[i]=p.name})});save()}refreshBehind()}}
function refreshBehind(){if(view!='game')render();else renderGame()}

/* tools */
function openTool(k){if(k=='words')return openWords();if(k=='bracket')return openBrackets();
  if(k=='dice'){let n=2;const pips={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
    const face=v=>`<div class="die">${Array.from({length:9},(_,i)=>`<i style="visibility:${pips[v].includes(i)?'visible':'hidden'}"></i>`).join('')}</div>`;let vals=[6,6];
    const w=sheet('',{title:'🎲 Dice'});const draw=(roll)=>{w.querySelector('.body').innerHTML=`<span class="seg" id="dn">${[1,2,3,4,5].map(i=>`<button type="button" data-n="${i}" aria-pressed="${i==n}">${i} ${i==1?'die':'dice'}</button>`).join('')}</span><div class="dice" id="dice">${vals.map(face).join('')}</div><p style="text-align:center;margin:0" class="num" id="dt"><span style="font-size:54px">${vals.reduce((a,b)=>a+b,0)}</span></p><p class="note" style="text-align:center;margin-bottom:14px">total</p><button type="button" class="big pri" id="roll">Roll</button>`;if(roll)w.querySelectorAll('.die').forEach(d=>d.classList.add('roll'))};
    const roll=()=>{buzz(20);let k=0;const it=setInterval(()=>{vals=Array.from({length:n},()=>1+Math.random()*6|0);draw(k==0);sfx.tap();if(++k>6||!motionOK()){clearInterval(it);draw(false)}},80)};
    vals=Array.from({length:n},()=>1+Math.random()*6|0);draw(false);w.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){n=+b.dataset.n;vals=Array.from({length:n},()=>1+Math.random()*6|0);draw(false)}else if(e.target.closest('#roll,#dice'))roll()});return}
  if(k=='coin'){const w=sheet(`<div class="coin" id="coin">?</div><p class="num" style="text-align:center;font-size:40px;margin:0" id="cr">Tap flip</p><button type="button" class="big pri" id="flip" style="margin-top:18px">Flip</button>`,{title:'🪙 Coin flip'});
    w.addEventListener('click',e=>{if(!e.target.closest('#flip,#coin'))return;const c=w.querySelector('#coin'),h=Math.random()<.5;c.classList.remove('flip');void c.offsetWidth;c.classList.add('flip');c.textContent='';w.querySelector('#cr').textContent='…';buzz(20);
      setTimeout(()=>{c.textContent=h?'H':'T';w.querySelector('#cr').textContent=h?'Heads':'Tails';sfx.add()},motionOK()?1000:0)});return}
  if(k=='pick'){const base=G&&!G.remote?G.S.pids.map(prof).filter(Boolean):(DB.games.slice().sort((a,b)=>b.upd-a.upd)[0]?.S.pids.map(prof).filter(Boolean))||[];let sel=new Set((base.length?base:DB.profiles.slice(0,4)).map(p=>p.id));
    const w=sheet('',{title:"👆 Who goes first?"});const draw=()=>{w.querySelector('.body').innerHTML=`<p class="note">Choose who's playing, then pick.</p><div class="pchips" style="margin-top:10px">${DB.profiles.map(p=>`<button type="button" data-tp="${p.id}" aria-pressed="${sel.has(p.id)}" style="${sel.has(p.id)?'background:var(--ink);color:var(--bg)':''}">${pAv(p)}${esc(p.name)}</button>`).join('')||'<p class="note">Add players first.</p>'}</div><div class="pick" id="pk">${[...sel].map(id=>prof(id)).filter(Boolean).map(p=>`<div data-pk="${p.id}">${pAv(p,'sm')}<b>${esc(p.name)}</b></div>`).join('')}</div><button type="button" class="big pri" id="pkGo"${sel.size<2?' disabled':''}>Pick</button>`};draw();
    w.addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(b){sel.has(b.dataset.tp)?sel.delete(b.dataset.tp):sel.add(b.dataset.tp);return draw()}
      if(!e.target.closest('#pkGo'))return;const items=[...w.querySelectorAll('[data-pk]')],win=Math.random()*items.length|0,steps=items.length*3+win;let s=0;
      const step=()=>{items.forEach(x=>x.classList.remove('hl'));items[s%items.length].classList.add('hl');sfx.tap();buzz(6);if(s>=steps||!motionOK()){const x=items[win];items.forEach(y=>y.classList.remove('hl'));x.classList.add('hl','win');sfx.win();toast(x.textContent.trim()+' goes first!');return}s++;setTimeout(step,50+Math.pow(s/steps,3)*350)};step()});return}}

/* word check */
const LV={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
let WL=null,WS=null,wlLoading=false,DF=null,dfLoading=false;
function loadWords(cb){if(WL)return cb();if(wlLoading)return;wlLoading=true;const d=$('dres');if(d)d.innerHTML='<span class="note">Loading word list…</span>';
  const s=document.createElement('script');s.src='words.js';s.onload=()=>{WL=window.WORDS.split(' ');WS=new Set(WL);delete window.WORDS;cb();loadDefs()};
  s.onerror=()=>{wlLoading=false;const d=$('dres');if(d)d.innerHTML='<span class="note">Could not load the word list.</span>'};document.head.appendChild(s)}
function loadDefs(){if(DF||dfLoading)return;dfLoading=true;const s=document.createElement('script');s.src='defs.js';s.onload=()=>{DF={d:window.DEFS,r:window.DREFS};delete window.DEFS;delete window.DREFS;if($('dq'))dsearch()};s.onerror=()=>{dfLoading=false};document.head.appendChild(s)}
function defHTML(q){if(!DF)return '<p class="note">Loading definitions…</p>';const li=a=>'<ol>'+a.map(x=>{const[p,t]=x.split('|');return `<li>${p?`<span class="pos">${esc(p)}</span>`:''}${esc(t)}</li>`}).join('')+'</ol>';
  if(DF.d[q])return li(DF.d[q]);const r=DF.r[q];if(r){const[b,note]=r.split('|');return `<p class="via">${esc(q.toUpperCase())}: ${esc(note)}</p>`+(DF.d[b]?`<p class="note" style="margin:6px 0 2px">${esc(b.toUpperCase())}</p>`+li(DF.d[b]):'')}
  return '<p class="note">No definition available for this word.</p>'}
function lower(a,x){let l=0,r=a.length;while(l<r){const m=(l+r)>>1;a[m]<x?l=m+1:r=m}return l}
function chips(arr,max,label){if(!arr.length)return '';return `<span class="mono more">${label} · ${arr.length>max?'first '+max+' of '+arr.length:arr.length}</span>`+arr.slice(0,max).map(w=>`<button type="button" data-w="${w}">${w.toUpperCase()}</button>`).join('')}
function dsearch(){const el=$('dq');if(!el)return;const q=el.value.toLowerCase().replace(/[^a-z?]/g,'').slice(0,15);if(el.value.toLowerCase()!==q)el.value=q.toUpperCase();
  if(!q){$('dres').innerHTML='';$('ddef').innerHTML='';$('dlist').innerHTML='';return}if(!WL)return loadWords(dsearch);
  if(q.includes('?')){const re=new RegExp('^'+q.replace(/\?/g,'[a-z]')+'$'),m=WL.filter(w=>w.length==q.length&&re.test(w));$('ddef').innerHTML='';$('dres').innerHTML=`<span class="verdict">${m.length?m.length+' match'+(m.length==1?'':'es'):'No matches'}</span>`;$('dlist').innerHTML=chips(m,120,'Matching words');return}
  const ok=WS.has(q),pts=[...q.toUpperCase()].reduce((a,c)=>a+LV[c],0);$('ddef').innerHTML=ok?defHTML(q):'';
  $('dres').innerHTML=`<span class="verdict ${ok?'ok':'no'}">${q.toUpperCase()} ${ok?'is a valid word':'is not in the list'}</span>${ok?`<span class="pts">${pts} pts before bonuses</span>`:''}`;
  const i=lower(WL,q),st=[];for(let j=i;j<WL.length&&WL[j].startsWith(q)&&st.length<500;j++)if(WL[j]!==q)st.push(WL[j]);$('dlist').innerHTML=q.length>1?chips(st,60,'Starting with '+q.toUpperCase()):''}
function openWords(){const w=sheet(`<form id="dictForm" autocomplete="off" role="search"><input type="search" id="dq" placeholder="Type a word" aria-label="Word to check" autocapitalize="characters" spellcheck="false" enterkeyhint="search"></form>
  <p class="note" style="margin:8px 6px 0">Use ? for an unknown letter, like Q?</p><div id="dres" aria-live="polite"></div><div id="ddef"></div><div id="dlist"></div>
  <p class="note" id="dsrc" style="margin-top:16px;font-size:12px">Uses the ENABLE word list (about 168,000 words, free to share), plus newer two-letter words like QI, ZA and OK. It is close to the official North American list but not identical. Definitions come from <a href="https://en-word.net/" target="_blank" rel="noopener">Open English WordNet</a> (CC BY 4.0).</p>`,{title:'📖 Word check'});
  w.querySelector('#dq').addEventListener('input',dsearch);w.querySelector('#dictForm').addEventListener('submit',e=>{e.preventDefault();$('dq').blur()});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){$('dq').value=b.dataset.w.toUpperCase();dsearch();w.querySelector('.dlg').scrollTop=0}});
  setTimeout(()=>$('dq')?.focus(),60);loadWords(dsearch)}

/* rules, about, backup */
function openRules(){sheet(`<div class="rules"><p class="lead"><b>Word tile games</b> like Scrabble: make words on the board like a crossword. Most points wins.</p>
  <h3>On your turn</h3><ul><li><b>Play a word</b>, then draw back up to 7 tiles.</li><li><b>Swap tiles</b> (only if the bag has 7 or more). You score 0.</li><li><b>Pass</b>. You score 0.</li></ul>
  <h3>Placing a word</h3><ul><li>Tiles go in one straight line and must connect to tiles already on the board.</li><li>The first word covers the centre star, which counts as a double word.</li><li>Every new word you make must be a real word. No names or abbreviations.</li></ul>
  <h3>Scoring</h3><ul><li>Add the tile numbers. Blanks are 0 but can be any letter.</li><li><span class="sq dl">DL</span> doubles a letter, <span class="sq tl">TL</span> triples it. <span class="sq dw">DW</span> doubles the word, <span class="sq tw">TW</span> triples it.</li><li>Bonus squares count only on the turn a tile lands on them.</li><li><b>Bingo:</b> use all 7 tiles for an extra 50. Tap +50.</li></ul>
  <h3>Challenges and the end</h3><ul><li>Challenge a word before the next turn. Check it in Word check. If it's not valid, the player scores 0 (fix it in History).</li><li>The game ends when the bag is empty and someone plays their last tile, or when everyone passes twice. Tap ⋯ then End game and the app does the rack maths.</li></ul>
  <h3>Tile values</h3><div>${[['1','A E I L N O R S T U'],['2','D G'],['3','B C M P'],['4','F H V W Y'],['5','K'],['8','J X'],['10','Q Z'],['0','Blank (2 in the bag)']].map(([a,b])=>`<div class="vrow"><b>${a}</b><span>${b}</span></div>`).join('')}</div>
  <h3>Other game types</h3><ul><li><b>Card games:</b> enter each player's points every round. Use ± for minus points. Set a target and choose whether most or fewest points wins.</li><li><b>Property trading:</b> everyone starts with the same cash. Pick a player, type an amount and choose Pay bank, From bank, Pay player or Pass GO.</li><li><b>Darts:</b> each turn counts down from 301, 501 or 701. Going below zero or to 1 is a bust and scores nothing. First to exactly zero wins.</li><li><b>Ping pong:</b> tap a player to give them the point. Games go to 11 (or 21), win by 2. The app shows who serves: it changes every 2 points (5 in games to 21), and every point at deuce. Players switch first serve each game.</li><li><b>Golf:</b> enter strokes for each hole. Lowest total after 9 or 18 holes wins.</li><li><b>Life counter:</b> tap + and − on each player. Last player above zero wins.</li><li><b>Any game:</b> points for anything, with an optional target.</li></ul></div>`,{title:'How to play and score'})}
function openAbout(){sheet(`<div class="about"><p><b>Bonus Square ${VERSION}</b>. A free, open-source score keeper for game nights.</p>
  <p><b>Privacy.</b> Bonus Square has no account, no ads and no tracking. Your games and players stay on your phone. If you choose <b>Share live</b> or <b>Join a friend's game</b>, the game's player names and scores are sent through a free public relay server (HiveMQ or EMQX) under a random 6-letter code, so that friends with the code can see them. Nothing else is sent, and nothing is sent unless you use online play.</p>
  <p><b>Credits.</b> Word list: ENABLE (public domain). Definitions: Open English WordNet (CC BY 4.0). Fonts: Manrope and JetBrains Mono (SIL Open Font License).</p>
  <p class="note">Scrabble® is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. Monopoly® is a trademark of Hasbro, Inc. These names describe which games you can track. Bonus Square is independent and not affiliated with or endorsed by them.</p></div>`,{title:'About'})}
const enc64=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function openBackup(){const w=sheet(`<p class="note">Your games live only on this phone. Copy a backup and keep it somewhere safe, like a note or an email to yourself. To restore, paste a backup and tap Restore. Restoring adds games and never deletes any. Backups from Bonus Square 1.x work too.</p>
  <textarea id="bkText" rows="5" spellcheck="false" aria-label="Backup text" style="margin-top:12px">SSK2:${enc64({profiles:DB.profiles,games:DB.games,brackets:DB.brackets||[]})}</textarea><p id="bkMsg" class="note" aria-live="polite" style="margin-top:8px">${DB.games.length} game${DB.games.length==1?'':'s'} and ${DB.profiles.length} player${DB.profiles.length==1?'':'s'} in this backup.</p>
  <div class="acts"><button type="button" class="glass" id="bkCopy">Copy backup</button><button type="button" class="pri" id="bkRestore">Restore</button></div>`,{title:'Back up or restore'});
  w.addEventListener('click',async e=>{const t=w.querySelector('#bkText'),m=w.querySelector('#bkMsg');
    if(e.target.closest('#bkCopy')){t.value='SSK2:'+enc64({profiles:DB.profiles,games:DB.games,brackets:DB.brackets||[]});try{await navigator.clipboard.writeText(t.value);m.textContent='Copied. Paste it somewhere safe.'}catch(_){t.focus();t.select();try{document.execCommand('copy');m.textContent='Copied. Paste it somewhere safe.'}catch(__){m.textContent='Select the text above and copy it.'}}}
    if(e.target.closest('#bkRestore')){try{const raw=t.value.trim();let add=0,upd=0;const tally=r=>{if(r=='add')add++;else if(r=='upd')upd++};
      if(raw.startsWith('SSK2:')){const d=JSON.parse(decodeURIComponent(escape(atob(raw.slice(5)))));(d.profiles||[]).forEach(p=>{if(p&&p.id&&!prof(p.id)&&!DB.profiles.some(x=>x.name.toLowerCase()==String(p.name).toLowerCase()))DB.profiles.push(p)});(d.games||[]).forEach(g=>tally(importGame(g)));DB.brackets=DB.brackets||[];(d.brackets||[]).forEach(b=>{if(b&&b.id&&!DB.brackets.some(x=>x.id==b.id))DB.brackets.push(b)})}
      else{const arr=JSON.parse(decodeURIComponent(escape(atob(raw.replace(/^SSK1:/,'')))));if(!Array.isArray(arr))throw 0;arr.forEach(g=>tally(importGame({...g,type:g.type||'words'})))}
      save();m.textContent=`Restored ${add} new game${add==1?'':'s'}${upd?', updated '+upd:''}.`;refreshBehind()}catch(_){m.textContent='That text is not a valid backup.'}}})}


/* ---------- tournament brackets ---------- */
function seedOrder(n){let o=[0];while(o.length<n){const m=o.length*2;o=o.flatMap(x=>[x,m-1-x])}return o}
function makeBracket(name,type,ents){const n=Math.max(2,1<<Math.ceil(Math.log2(ents.length))),ord=seedOrder(n),slots=ord.map(i=>i<ents.length?i:-1),rounds=[];
  const r0=[];for(let j=0;j<n/2;j++)r0.push({a:slots[2*j],b:slots[2*j+1],w:null});rounds.push(r0);
  for(let m=n/4;m>=1;m/=2)rounds.push(Array.from({length:m},()=>({a:null,b:null,w:null})));
  const b={id:uid('b'),name:name||'Tournament',type,created:now(),ents,R:rounds};bkFlow(b);return b}
function bkSide(m,k){return k?m.b:m.a}
function bkFlow(b){// fill later rounds from winners, auto-advance byes
  for(let r=0;r<b.R.length;r++)b.R[r].forEach((m,j)=>{
    if(r>0){const p1=b.R[r-1][2*j],p2=b.R[r-1][2*j+1];const na=p1.w==null?null:bkSide(p1,p1.w),nb=p2.w==null?null:bkSide(p2,p2.w);if(m.a!==na||m.b!==nb){m.a=na;m.b=nb;m.w=null;delete m.g;delete m.sc}}
    if(m.a===-1&&m.b!=null&&m.b>=0)m.w=1;else if(m.b===-1&&m.a!=null&&m.a>=0)m.w=0;else if(m.a===-1&&m.b===-1)m.w=0})}
const bkChamp=b=>{const f=b.R[b.R.length-1][0];return f.w==null?null:bkSide(f,f.w)};
const bkRoundName=(b,r)=>{const left=b.R.length-r;return left==1?'Final':left==2?'Semifinals':left==3?'Quarterfinals':'Round '+(r+1)};
function bkNext(b){for(let r=0;r<b.R.length;r++)for(let j=0;j<b.R[r].length;j++){const m=b.R[r][j];if(m.w==null&&m.a!=null&&m.b!=null&&m.a>=0&&m.b>=0)return {r,j,m}}return null}
function bkResult(g){if(!g.bk)return;const b=(DB.brackets||[]).find(x=>x.id==g.bk.id);if(!b)return;const m=b.R[g.bk.r]&&b.R[g.bk.r][g.bk.j];if(!m)return;
  const rk=ranking(g);if(rk.w.length!=1)return;m.w=rk.w[0];m.g=g.id;const t=totals(g);m.sc=fmtScore(g,t[0])+'–'+fmtScore(g,t[1]);bkFlow(b);save();
  const c=bkChamp(b);setTimeout(()=>toast(c!=null?b.ents[c]+' wins '+b.name+'!':b.ents[bkSide(m,m.w)]+' moves on in '+b.name,'Bracket',()=>openBracket(b.id)),900)}
function bkCard(b){const c=bkChamp(b),nx=bkNext(b),t=T[b.type]||T.custom;
  return `<button type="button" class="glass bkc" data-bk="${b.id}" style="--g1:${t.g[0]};--g2:${t.g[1]}"><span class="ti">🏆</span><span><b>${esc(b.name)}</b><small>${c!=null?'Champion: '+esc(b.ents[c]):nx?'Next: '+esc(b.ents[nx.m.a])+' vs '+esc(b.ents[nx.m.b])+' · '+bkRoundName(b,nx.r):'In progress'} · ${b.ents.length} ${t.ic}</small></span><span class="go">›</span></button>`}
function openBrackets(){DB.brackets=DB.brackets||[];const w=sheet('',{title:'🏆 Brackets'});
  const draw=()=>{const list=DB.brackets.slice().sort((a,b)=>b.created-a.created);w.querySelector('.body').innerHTML=`<p class="note">Knockout tournaments for players or teams. Winners move on until one is left. Works with any game type.</p>
    <button type="button" class="big pri" id="bkNew" style="margin:14px 0">New bracket</button>${list.length?`<div class="pl">${list.map(bkCard).join('')}</div>`:''}`};draw();
  w.addEventListener('click',e=>{if(e.target.closest('#bkNew')){closeTop();return openBkSetup()}const c=e.target.closest('[data-bk]');if(c){closeTop();openBracket(c.dataset.bk)}})}
function openBkSetup(){const st={name:'',type:'pingpong',ents:[]};const w=sheet('',{title:'New bracket'});
  const draw=()=>{const rest=DB.profiles.filter(p=>!st.ents.includes(p.name));w.querySelector('.body').innerHTML=`<span class="mono lbl">Name</span><input type="text" id="bkName" maxlength="30" placeholder="Friday night cup" value="${esc(st.name)}" autocomplete="off">
    <span class="mono lbl">Game</span><div class="typesel">${TYPE_ORDER.filter(k=>T[k].max>=2&&T[k].min<=2).map(k=>`<button type="button" data-bt="${k}" aria-pressed="${k==st.type}">${ico(k)}${esc(T[k].name)}</button>`).join('')}</div>
    <span class="mono lbl">Players or teams · ${st.ents.length} of 16</span><div class="sel">${st.ents.map((n,i)=>`<div class="selp"><span class="n">${i+1}</span>${avHTML(n,PAL[i%PAL.length],'')}<b>${esc(n)}</b><button type="button" class="x" data-brm="${i}" aria-label="Remove ${esc(n)}">✕</button></div>`).join('')||'<p class="note">Add at least 3. For teams, type a team name like “Ana & Ben”.</p>'}</div>
    ${st.ents.length<16?`${rest.length?`<div class="pchips" style="margin-top:10px">${rest.slice(0,16).map(p=>`<button type="button" data-bp="${esc(p.name)}">${pAv(p)}${esc(p.name)}</button>`).join('')}</div>`:''}<div class="addp"><input type="text" id="bkEnt" maxlength="24" placeholder="Player or team name" aria-label="Player or team name" autocomplete="off" enterkeyhint="done"><button type="button" class="glass" id="bkAdd">Add</button></div>`:''}
    ${st.ents.length>1?'<div class="row" style="margin-top:10px"><button type="button" class="chip" id="bkShuf">🔀 Shuffle seeds</button></div>':''}
    <p class="note" style="margin-top:10px">${st.ents.length>2&&(st.ents.length&(st.ents.length-1))?'Top seeds get a free pass (bye) in round 1.':'Seeded in the order above: 1 plays the last seed.'}</p>
    <button type="button" class="big pri" id="bkGo" style="margin-top:14px"${st.ents.length<3?' disabled':''}>Create bracket</button>`};
  const add=n=>{n=String(n||'').trim();if(!n)return;if(st.ents.some(x=>x.toLowerCase()==n.toLowerCase())){toast(n+' is already in');return}if(st.ents.length<16)st.ents.push(n);draw();setTimeout(()=>w.querySelector('#bkEnt')?.focus(),30)};
  draw();w.addEventListener('input',e=>{if(e.target.id=='bkName')st.name=e.target.value});w.addEventListener('keydown',e=>{if(e.target.id=='bkEnt'&&e.key=='Enter'){e.preventDefault();add(e.target.value)}});
  w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.bt){st.type=b.dataset.bt;draw()}else if(b.dataset.brm!==undefined){st.ents.splice(+b.dataset.brm,1);draw()}else if(b.dataset.bp)add(b.dataset.bp);
    else if(b.id=='bkAdd')add(w.querySelector('#bkEnt').value);else if(b.id=='bkShuf'){for(let i=st.ents.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[st.ents[i],st.ents[j]]=[st.ents[j],st.ents[i]]}draw()}
    else if(b.id=='bkGo'){const bk=makeBracket(st.name.trim(),st.type,st.ents.slice());DB.brackets=DB.brackets||[];DB.brackets.push(bk);save();closeTop();sfx.add();openBracket(bk.id);refreshBehind()}})}
function openBracket(id){const b=(DB.brackets||[]).find(x=>x.id==id);if(!b)return;const w=sheet('',{title:'🏆 '+esc(b.name),cls:'wide'});let pick=null,arm=false;
  const draw=()=>{const c=bkChamp(b),t=T[b.type]||T.custom;
    const ent=(m,k)=>{const v=bkSide(m,k);if(v==null)return `<span class="be tbd">–</span>`;if(v<0)return `<span class="be bye">Bye</span>`;
      return `<span class="be${m.w===k?' w':m.w!=null?' l':''}">${avHTML(b.ents[v],PAL[v%PAL.length],'','sm')}<b>${esc(b.ents[v])}</b></span>`};
    w.querySelector('.body').innerHTML=`${c!=null?`<div class="win" style="--pc:${PAL[c%PAL.length]};margin-bottom:14px"><span class="mono">Champion</span>${avHTML(b.ents[c],PAL[c%PAL.length],'','lg')}<b>${esc(b.ents[c])}</b></div>`:`<p class="note">${t.ic} ${esc(t.name)} · tap a match to play it or pick the winner.</p>`}
    <div class="bk">${b.R.map((rd,r)=>`<div class="bkr"><span class="mono">${bkRoundName(b,r)}</span>${rd.map((m,j)=>{const ready=m.a!=null&&m.b!=null&&m.a>=0&&m.b>=0;const isBye=m.a===-1||m.b===-1;
      return `<button type="button" class="glass bm${pick&&pick.r==r&&pick.j==j?' sel':''}${isBye?' byem':''}" data-m="${r},${j}"${ready?'':' disabled'}>${ent(m,0)}${ent(m,1)}${m.sc?`<small class="mono">${esc(m.sc)}</small>`:''}</button>`}).join('')}</div>`).join('')}</div>
    ${pick?(()=>{const m=b.R[pick.r][pick.j];return `<div class="glass bkp"><b>${esc(b.ents[m.a])} vs ${esc(b.ents[m.b])}</b><div class="two" style="margin-top:10px"><button type="button" class="glass" data-bw="0">${esc(b.ents[m.a])} won</button><button type="button" class="glass" data-bw="1">${esc(b.ents[m.b])} won</button></div><button type="button" class="big pri" id="bkPlay" style="margin-top:10px">Play this match with ${t.ic} ${esc(t.name)}</button></div>`})():''}
    <div class="two" style="margin-top:14px"><button type="button" class="glass big" id="bkShare">Share bracket</button><button type="button" class="glass big" id="bkDel" style="color:var(--bad)">${arm?'Tap again':'Delete'}</button></div>`};
  draw();
  w.addEventListener('click',e=>{const bt=e.target.closest('button');if(!bt)return;
    if(bt.dataset.m){const [r,j]=bt.dataset.m.split(',').map(Number);pick=pick&&pick.r==r&&pick.j==j?null:{r,j};buzz();draw();if(pick)setTimeout(()=>w.querySelector('.bkp')?.scrollIntoView?.({block:'nearest',behavior:'smooth'}),30)}
    else if(bt.dataset.bw!==undefined){const m=b.R[pick.r][pick.j];m.w=+bt.dataset.bw;delete m.sc;delete m.g;bkFlow(b);pick=null;save();sfx.add();buzz();draw();refreshBehind();const c=bkChamp(b);if(c!=null){confetti([PAL[c%PAL.length],'#fff','#ffc93d']);sfx.win()}}
    else if(bt.id=='bkPlay'){const m=b.R[pick.r][pick.j],pids=[profileFor(b.ents[m.a]).id,profileFor(b.ents[m.b]).id],bk={id:b.id,r:pick.r,j:pick.j};closeSheets();newGame(b.type,pids,{});G.bk=bk;save()}
    else if(bt.id=='bkShare'){const txt='🏆 '+b.name+'\n\n'+b.R.map((rd,r)=>bkRoundName(b,r)+'\n'+rd.filter(m=>m.a!==-1&&m.b!==-1).map(m=>{const n=v=>v==null?'TBD':b.ents[v];return '  '+n(m.a)+(m.w===0?' ✓':'')+' vs '+n(m.b)+(m.w===1?' ✓':'')+(m.sc?' ('+m.sc+')':'')}).join('\n')).join('\n')+'\n\nKept with Bonus Square';
      if(window.Android?.share)window.Android.share(txt);else if(navigator.share)navigator.share({text:txt}).catch(()=>{});else navigator.clipboard?.writeText(txt).then(()=>toast('Bracket copied'))}
    else if(bt.id=='bkDel'){if(!arm){arm=true;return draw()}DB.brackets=DB.brackets.filter(x=>x.id!==b.id);save();closeTop();toast('Bracket deleted');refreshBehind()}})}

/* ---------- online play ---------- */
function publishState(){if(NET.role!='host'||!NET.mq)return;const g=DB.games.find(x=>x.id==NET.rg.id);if(!g)return;
  const cols=g.S.pids.map((id,i)=>pcol(g,i)),ems=g.S.pids.map(id=>(prof(id)||{}).e||'');
  NET.mq.pub(BS_NET.topic(NET.code,'state'),{v:1,at:now(),mode:NET.mode,g:{id:g.id,type:g.type,cfg:g.cfg,start:g.start,upd:g.upd,S:{...g.S,cols,ems}}},true)}
function startHost(m){const g=G;if(!g||g.remote)return;stopNet();NET.role='host';NET.code=BS_NET.makeCode();NET.mode=m;NET.rg={id:g.id};NET.saved=false;
  NET.seen=new Set();NET.mq=BS_NET.open(NET.code,(topic,msg)=>{if(!msg||!topic.endsWith('/act'))return;if(msg.aid){if(NET.seen.has(msg.aid))return;NET.seen.add(msg.aid)}const gg=DB.games.find(x=>x.id==NET.rg.id);if(!gg||NET.mode!='enter')return;hostApply(gg,msg)},
    on=>{NET.on=on;if(on){NET.mq.sub(BS_NET.topic(NET.code,'act'));publishState()}if(view=='game')renderGame()});render()}
function stopNet(){if(NET.mq){if(NET.role=='host')NET.mq.pub(BS_NET.topic(NET.code,'state'),null,true);const m=NET.mq;setTimeout(()=>m.close(),150)}
  NET.role=null;NET.mq=null;NET.code=null;NET.on=false;NET.rg=null;NET.me=-1}
function stopHost(){stopNet();if(view=='game'||view=='home')render()}
function netInfoHTML(){if(!NET.mq||!NET.mq.info)return '';return `<div class="glass" style="padding:10px 14px;margin-top:12px"><span class="mono">Connection</span>${NET.mq.info().map(x=>`<div class="row" style="justify-content:space-between;font-size:13px;margin-top:6px"><span>${esc(x.name)} relay</span><span style="color:${x.open?'var(--good)':'var(--mute)'}">${x.open?'Connected':x.err?esc(x.err):'Connecting…'}</span></div>`).join('')}${!NET.on&&NET.mq.info().every(x=>x.err)?'<p class="note" style="margin-top:8px">Check this phone has internet. Some school or work Wi-Fi blocks these relays, so try mobile data.</p>':''}</div>`}
function joinLink(){return (location.protocol=='file:'||location.hostname.endsWith('.github.io')?WEB_URL:location.origin+location.pathname)+'#join='+NET.code}
function openHost(){const hosting=NET.role=='host'&&NET.rg&&NET.rg.id==G.id;
  const w=sheet('',{title:'🔗 Share live'});const draw=()=>{const h=NET.role=='host'&&NET.rg&&NET.rg.id==G.id;
    w.querySelector('.body').innerHTML=h?`<p class="note">Friends open the link, or tap <b>Join a friend's game</b> in Bonus Square and type this code. No sign-up needed.</p><div class="code">${esc(NET.code)}</div>
      <p class="note" style="text-align:center;margin-bottom:12px">${NET.on?'<span class="live-dot"></span>Live now':'Connecting…'}</p>
      <span class="mono lbl">What friends can do</span><span class="seg" id="hm"><button type="button" data-hm="watch" aria-pressed="${NET.mode=='watch'}">Watch the scores</button><button type="button" data-hm="enter" aria-pressed="${NET.mode=='enter'}">Enter their own scores</button></span>
      <div class="two" style="margin-top:16px"><button type="button" class="glass big" id="hShare">Send invite</button><button type="button" class="glass big" id="hCopy">Copy code</button></div>
      ${netInfoHTML()}<button type="button" class="link" id="hStop" style="margin:14px auto 0;display:block;color:var(--bad)">Stop sharing</button>`
    :`<p class="note">Show this game's scoreboard live on your friends' phones, iPhone or Android, from a link or a code. Your phone stays the scoreboard, so keep Bonus Square open while you play.</p>
      <span class="mono lbl">What friends can do</span><span class="seg" id="hm"><button type="button" data-hm="watch" aria-pressed="${NET.mode!='enter'}">Watch the scores</button><button type="button" data-hm="enter" aria-pressed="${NET.mode=='enter'}">Enter their own scores</button></span>
      <p class="note" style="margin-top:12px">Player names and scores go through a free public relay under a random code. Anyone with the code can see them.</p>
      <button type="button" class="big pri" id="hStart" style="margin-top:16px">Start sharing</button>`};
  if(!hosting)NET.mode='watch';draw();let lastI='';const iv=setInterval(()=>{if(!w.isConnected)return clearInterval(iv);const k=NET.on+JSON.stringify(NET.mq&&NET.mq.info?NET.mq.info():'');if(NET.role=='host'&&k!==lastI){lastI=k;draw()}},1000);
  w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.hm){NET.mode=b.dataset.hm;if(NET.role=='host')publishState();draw()}
    else if(b.id=='hStart'){startHost(NET.mode);draw()}
    else if(b.id=='hStop'){stopHost();closeTop();toast('Stopped sharing')}
    else if(b.id=='hCopy'){try{await navigator.clipboard.writeText(NET.code);toast('Code copied')}catch(_){toast('Code: '+NET.code)}}
    else if(b.id=='hShare'){const t='Join my Bonus Square game to see the live scores. Code: '+NET.code+'\nOn Android with Bonus Square: tap Join a game and type the code.\nAny other phone: '+joinLink();
      if(window.Android?.share)window.Android.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{await navigator.clipboard.writeText(t);toast('Invite copied')}catch(_){}}}})}
function openJoin(code){const w=sheet(`<p class="note">Type the 6-letter code from the phone keeping score.</p><input type="text" class="codein" id="jc" maxlength="6" value="${esc(code||'')}" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Game code" style="margin-top:12px">
  <button type="button" class="big pri" id="jGo" style="margin-top:14px">Join</button><p class="note" style="margin-top:12px">You'll see the live scores and can use Word check. If the host lets everyone enter scores, you pick which player you are.</p>`,{title:"🔗 Join a friend's game"});
  const i=w.querySelector('#jc');i.addEventListener('input',()=>{i.value=BS_NET.clean(i.value)});i.addEventListener('keydown',e=>{if(e.key=='Enter')w.querySelector('#jGo').click()});
  w.addEventListener('click',e=>{if(!e.target.closest('#jGo'))return;const c=BS_NET.clean(i.value);if(c.length!=6){toast('Codes have 6 letters');return}closeTop();join(c)});if(!code)setTimeout(()=>i.focus(),80)}
function join(code){stopNet();NET.lastAt=0;NET.role='guest';NET.code=code;NET.rg=null;NET.saved=false;NET.me=-1;let first=true;
  toast('Connecting…');
  NET.mq=BS_NET.open(code,(topic,msg)=>{if(!topic.endsWith('/state'))return;
      if(!msg||!msg.g){if(NET.rg){toast('The host stopped sharing');NET.rg.ended=true}return}
      if(msg.at&&NET.lastAt&&msg.at<NET.lastAt)return;if(msg.at&&msg.at===NET.lastAt&&NET.rg)return;NET.lastAt=msg.at||0;const g={...msg.g,remote:true};const pm=NET.mode;NET.mode=msg.mode||'watch';const askClaim=!first&&pm!='enter'&&NET.mode=='enter'&&NET.me<0&&!g.S.end;const prevEnd=NET.rg&&NET.rg.S&&NET.rg.S.end;NET.rg=g;
      if(view=='game'&&G&&G.remote&&g.S.end&&!prevEnd)setTimeout(()=>{const r=ranking(g);confetti([pcol(g,r.w[0]),'#fff','#ffc93d']);sfx.win()},200);
      if(g.S.end&&!NET.saved){NET.saved=true;const copy=JSON.parse(JSON.stringify(msg.g));copy.id='r-'+copy.id;delete copy.remote;copy.S.pids=copy.S.players.map(n=>profileFor(n).id);delete copy.S.cols;delete copy.S.ems;importGame(copy);save()}
      G=g;if(first){first=false;view='game';closeSheets();show('game');if(NET.mode=='enter')setTimeout(openClaim,400)}else if(view=='game')renderGame();else if(view=='home')renderHome();if(askClaim){toast('The host lets everyone enter scores');setTimeout(openClaim,300)}},
    on=>{NET.on=on;if(on){NET.mq.sub(BS_NET.topic(code,'state'))}if(view=='game')renderGame()});
  setTimeout(()=>{if(NET.role=='guest'&&NET.code==code&&!NET.rg){if(NET.on)toast('No game found with that code. Check it, and that the host tapped Start sharing.');else{toast('Could not reach the live relays. Check your internet.','Details',openJoinInfo)}}},9000)}
function openClaim(){if(!G||!G.remote)return;const w=sheet(`<p class="note" style="margin-bottom:12px">Pick yourself so you can enter your own scores, or just watch.</p><div class="menu">${G.S.players.map((n,i)=>`<button type="button" data-me="${i}"><span class="row">${gAv(G,i,'sm')}${esc(n)}</span><small>${NET.me==i?'you':''}</small></button>`).join('')}<button type="button" data-me="-1">Just watch</button></div>`,{title:'Which player are you?'});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-me]');if(!b)return;NET.me=+b.dataset.me;closeTop();renderGame()})}
function openJoinInfo(){const w=sheet(`<div class="code">${esc(NET.code)}</div><p class="note" style="text-align:center">${NET.on?'<span class="live-dot"></span>Connected':'Reconnecting…'} · ${NET.mode=='enter'?'everyone enters scores':'watching'}</p>${netInfoHTML()}<div class="menu" style="margin-top:14px">${NET.mode=='enter'?'<button type="button" id="jiMe">Change which player I am</button>':''}<button type="button" id="jiW">Word check</button><button type="button" id="jiL" style="color:var(--bad)">Leave live game</button></div>`,{title:'Live game'});
  w.addEventListener('click',e=>{const id=(e.target.closest('button')||{}).id;if(id=='jiMe'){closeTop();openClaim()}else if(id=='jiW'){closeTop();openWords()}else if(id=='jiL'){closeTop();leaveRemote()}})}
function leaveRemote(){stopNet();G=null;closeSheets();show('home');toast('Left the live game')}

/* ---------- back button and boot ---------- */
window.backPress=()=>{if($('sheets').children.length){closeTop();return 1}
  if(view=='game'&&G&&!G.S.end&&mode!='turn'){mode='turn';draft='';renderGame();return 1}
  if(view!='home'){show('home');return 1}return 0};
addEventListener('keydown',e=>{if(e.key=='Escape')window.backPress()});
function boot(){applyLook();load();
  const cur=DB.games.find(g=>g.id==DB.curId&&!g.S.end);if(cur)G=cur;
  const m=/[#&]join=([A-Za-z0-9]{6})/.exec(location.hash||'');
  show(cur?'game':'home');
  if(m){history.replaceState?.(null,'',location.pathname+location.search);openJoin(BS_NET.clean(m[1]))}
  if('serviceWorker' in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})}
window.BS={get DB(){return DB},get G(){return G},openGame,openBracket,openBrackets,NET,set,key,act,show,openSetup,openTool,openHost,join,startHost,newGame,ranking,totals};
boot();
})();
