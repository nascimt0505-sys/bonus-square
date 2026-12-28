/* Friends' results on the daily puzzles: under your own result, and on the Games page as "Friends today".
   Only a score, a time and "finished" ever come from a friend's phone. Scores stay hidden until you have finished that puzzle too. */
(function(){
'use strict';
const K=window.RU.kit,{$,esc,sheet}=K,now=()=>Date.now(),plural=(n,w,ws)=>n+' '+(n==1?w:ws||w+'s');
const clock=ms=>{const s=Math.round((ms||0)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- what counts as the score ----------
   r: one whole number, worked out on the phone that played and saved in the finished puzzle.
   up: more is better. free: there is no losing, only a better or worse score. timed: the time decides between equals.
   t and lost say it in words. Never change what a number means: friends on older versions send the same ones. */
const cross={r:(p,s)=>s.u,timed:true,t:(r,ms)=>clock(ms)+(r?`, ${plural(r,'letter')} shown`:'')},clocked={r:()=>0,timed:true,t:(r,ms)=>clock(ms)};
const points=r=>({r,up:true,free:true,t:v=>plural(v,'point')}),quiz=points((p,s)=>s.a.reduce((t,a)=>t+a.p,0));
const SCORE={
  word:{r:(p,s)=>s.g.length,t:r=>plural(r,'guess','guesses'),lost:()=>'Not found'},
  rack:points((p,s)=>s.b?[...s.b.toUpperCase()].reduce((t,c)=>t+window.ENGINE.VAL[c],0):0),
  petals:points((p,s)=>window.PUZ.GAMES.find(g=>g.id=='petals').pts(s)),
  rare:quiz,close:quiz,
  fours:{r:(p,s)=>s.done==1?window.PUZ.GAMES.find(g=>g.id=='fours').miss(p,s):s.f.length,t:r=>r?plural(r,'mistake'):'No mistakes',lost:r=>r+' of 4 groups'},
  trails:{r:(p,s)=>s.done==1?s.u:s.f.length,t:r=>r?plural(r,'hint'):'No hints',lost:r=>plural(r,'word')+' found'},
  sides:{r:(p,s)=>s.w.length,t:r=>plural(r,'word'),lost:()=>'Gave up'},
  layers:{r:(p,s)=>s.top,up:true,t:r=>'Best run '+r},
  cross,midi:cross,big:cross,sudoku:clocked,fit:clocked};
function score(id,p,s){try{const r=SCORE[id]?.r(p,s);return Number.isSafeInteger(r)?r:null}catch(_){return null}}
const words=(id,x)=>{const g=SCORE[id];return x.r==null?'Finished':x.done==1||g.free?g.t(x.r,x.ms):g.lost?g.lost(x.r):'Gave up'};
// Smaller sorts first. Someone who solved it comes before someone who didn't.
function worth(id,x){const g=SCORE[id];if(x.r==null)return [2,0,0];if(x.done!=1&&!g.free)return [1,-x.r,0];return [0,g.up?-x.r:x.r,g.timed?x.ms:0]}
const cmp=(a,b)=>{for(let i=0;i<3;i++)if(a[i]!=b[i])return a[i]-b[i];return 0};
function ranked(id,list){const l=list.map(x=>({...x,k:worth(id,x)})).sort((a,b)=>cmp(a.k,b.k)||(b.you?1:0)-(a.you?1:0)||a.name.localeCompare(b.name));
  l.forEach((x,i)=>x.at=i&&!cmp(x.k,l[i-1].k)?l[i-1].at:i+1);return l}

/* ---------- asking the server ---------- */
const FRESH=3e4,got={};// day -> {at, list, err}
let of=null,busy={};
const me=()=>window.ACCT?.me,who=()=>me()?.token;
const check=()=>{if(of!==who()){of=who();for(const k in got)delete got[k];busy={}}};
const has=()=>!!me()&&!!window.YOU?.friends(true)?.length;
async function look(day,force){check();if(!has()||busy[day]||(!force&&got[day]&&now()-got[day].at<FRESH))return;
  const mine=of,free=busy;free[day]=true;
  try{const r=await window.ACCT.api('friends/day',{days:[...new Set([day,window.PUZ.weekSlot(day)])]});if(mine!==who())return;got[day]={at:now(),list:Array.isArray(r.list)?r.list.filter(x=>SCORE[x.g]):[]}}
  catch(e){if(mine!==who())return;got[day]={at:now(),list:got[day]?.list,err:e.message}}finally{delete free[day]}
  paint()}
const friendsOn=(day,g,n,l)=>(got[day]?.list||[]).filter(x=>x.g==g&&x.n==n&&(x.l||0)==l);

/* ---------- drawing ---------- */
const row=x=>`<li${x.you?' class="vs-me"':''}><i>${x.r==null?'':x.at}</i>${x.you?mine():window.YOU.face({username:x.name,card:x.card})}<b>${x.you?'You':esc(x.name)}</b><span>${words(x.g,x)}</span></li>`;
const mine=()=>{const p=window.RU.DB.profiles.find(p=>p.me);return p?K.avHTML(p.name,K.PAL[p.c%K.PAL.length],p.e,'sm',p.a):window.YOU.face({username:me()?.username||'You'})};
// The list for one puzzle. Shows max people and always includes you.
function table(g,you,list,max){const l=ranked(g,[...list,{...you,g,you:true,name:'You'}]);let s=l.slice(0,max);if(!s.some(x=>x.you))s=[...l.slice(0,max-1),l.find(x=>x.you)];
  return `<ol class="vs">${s.map(row).join('')}</ol>`}
const names=l=>{const n=[...new Set(l.map(x=>x.name))].map(esc);return n.length>3?`${n.slice(0,2).join(', ')} and ${n.length-2} more`:n.length>1?n.slice(0,-1).join(', ')+' and '+n.at(-1):n[0]};
// Under your own result.
function under(){const c=window.PUZ.open_;if(!c||!c.st.done||!me()&&!window.ACCT)return '';
  if(!has())return `<button type="button" class="link" data-vs="friends">Compare with friends</button>`;
  const d=got[c.day],l=friendsOn(c.day,c.id,c.n,c.lvl);
  if(l.length)return table(c.id,{done:c.st.done,r:score(c.id,c.pz,c.st),ms:c.st.ms},l,5)+`<button type="button" class="link" data-vs="all">Friends on every puzzle</button>`;
  return `<p class="note">${!d?'Looking up your friends…':d.err?esc(d.err):'None of your friends have finished this one yet.'}</p>`}
const daily=day=>(got[day]?.list||[]).filter(x=>x.n==day);
function card(day){if(!has())return '';const d=got[day],by={};daily(day).forEach(x=>(by[x.name]??=[x,new Set()])[1].add(x.g));
  const l=Object.values(by).sort((a,b)=>b[1].size-a[1].size||a[0].name.localeCompare(b[0].name));
  const n=l.length,t=n?`${esc(l[0][0].name)}${n>1?` and ${n-1} more have played`:` finished ${plural(l[0][1].size,'puzzle')}`}`:!d?'Looking up your friends…':d.err?esc(d.err):'Nobody has finished a puzzle yet';
  return `<button type="button" class="glass inv vs-c" data-vs="all"${l.length||friendsWeek(day).length?'':' disabled'}><span class="avs">${l.slice(0,3).map(([x])=>window.YOU.face({username:x.name,card:x.card})).join('')}</span><span><b>${day==window.PUZ.today()?'Friends today':'Friends that day'}</b><small>${t}</small></span><span class="go">›</span></button>`}
const friendsWeek=day=>(got[day]?.list||[]).filter(x=>x.n!=day);
// Every puzzle of the day with somebody's result. Your unfinished ones say who has finished, but not how well.
function all(day){const o=[];window.PUZ.results(day).forEach(({g,n,l,level,you})=>{const f=friendsOn(day,g.id,n,l);if(!f.length)return;
    o.push(`<section><h3>${g.name}${level?`, ${level}`:''}</h3>${you?table(g.id,you,f,20):`<p class="note">${names(f)} finished it. Finish yours to see how they did.</p><button type="button" class="glass" data-vs-go="${g.id}" data-l="${l}">Play</button>`}</section>`)});
  return o.join('')||'<p class="note">Nobody has finished a puzzle yet.</p>'}
let shownDay=0;
function openAll(day){shownDay=day;const w=sheet(`<div class="vs-all" id="vsAll">${all(day)}</div>`,{title:day==window.PUZ.today()?'Friends today':'Friends that day'});look(day);
  w.addEventListener('click',e=>{const b=e.target.closest('[data-vs-go]');if(!b)return;K.closeSheets();window.PUZ.openAt(b.dataset.vsGo,day,+b.dataset.l)})}
function paint(){const a=$('pzVs'),b=$('vsCard'),c=$('vsAll');if(a)a.innerHTML=under();if(b)b.innerHTML=card(window.PUZ.day);if(c)c.innerHTML=all(shownDay)}
document.addEventListener('click',e=>{const b=e.target.closest?.('#vPuzzles [data-vs]');if(!b)return;b.dataset.vs=='friends'?window.YOU.openFriends():openAll(window.PUZ.day)});

window.VS={score,under:()=>{const c=window.PUZ.open_;if(c)look(c.day);return under()},card:day=>{look(day);return card(day)},again:day=>look(day,true),paint,ranked,words};
})();
