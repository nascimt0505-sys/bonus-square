/* What moves, sounds and is felt at the poker table. cards.js and tables.js only draw the table as it is now; see() compares that with the last
   time and works out what happened: cards dealt, a bet, new table cards, a win. So it is the same against the computer and with friends.
   Only two things move, on purpose: cards turn over, and numbers count to their new value. Nothing flies, flashes or covers the table.
   Everything that happens at once goes into one list for feel('pk') in feel.js, so that no vibration cuts another one short. */
(function(){
'use strict';
const K=()=>window.RU.kit,R=document.documentElement,now=()=>Date.now(),trim=(n,d)=>String(+n.toFixed(d)),
  // Big amounts get short, so they fit under a face: 312.5K, 1.25M
  num=(n,plain)=>{n=Math.round(n);return unit&&!plain?trim(n/unit,n<unit*100?1:0)+' BB': n<1e5?n.toLocaleString():n<999950?trim(n/1e3,1)+'K':trim(n/1e6,n<1e8?2:0)+'M'},q=s=>root?.querySelector(s);
const calm=()=>window.DECKS.lay('m')=='off'||R.dataset.motion=='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
let unit=0,later=[],last=null,root=null,until=0,cues=new Map(),still=false,f=1.15,plan={n:6,slow:false},Q=[];
const cue=(kind,ms,arg)=>Q.push([kind,ms/1000,arg]);

/* ---------- when each card moves ---------- */
const WAIT=180,SIDE=110;// before your own cards turn over, and between the two of them
const slowly=T=>{const l=T.seats.filter(s=>!s.fold);return !T.over&&l.length>1&&l.filter(s=>s.stack>0).length<2};
const land=(i,slow)=>slow?1000:i<3?i*120+330:360;// when table card i hits the table, in ms
// The look and the timing of a card the first time it is drawn in its place. A drawing later on picks the movement up where it was.
function card(at){if(still||calm())return '';const k=at[0],i=+at[1],j=+at.split('.')[1];
  let c=cues.get(at);if(!c){const t=now();
    c=k=='m'?{cls:'slam',a:t+(WAIT+i*SIDE)*f,end:t+(WAIT+SIDE+500)*f}:
      k=='b'?{cls:plan.slow?'slow':'slam',a:t+(plan.slow?0:i<3?i*120:30)*f,end:t+(land(i,plan.slow)+250)*f}:
      {cls:'turn',a:t+(plan.shown.indexOf(i)*130+j*80)*f,end:t+(plan.shown.length*130+600)*f};cues.set(at,c)}
  const t=now();if(t>c.end)return '';return ` mv ${c.cls}" style="--f:${f};--a:${Math.round(c.a-t)}ms`}
// The same for something that happens to a card or a label once: hit, pop.
function once(id,cls,wait,ms){if(calm()||still)return '';let c=cues.get(id);if(!c)cues.set(id,c=now()+wait*f);return now()>c+ms*f?'':` ${cls}" style="--f:${f};--a:${Math.round(c-now())}ms`}

/* ---------- numbers ---------- */
// A number on the table counts to its new value. It is looked up each time, as the table may have been drawn again.
const rolls=new Map();
function roll(sel,from,to,delay=0,ms=300){if(calm()||from==to)return;const id=(rolls.get(sel)||0)+1,t0=performance.now()+delay*f;rolls.set(sel,id);
  const step=t=>{if(rolls.get(sel)!=id)return;const p=Math.min(1,Math.max(0,(t-t0)/(ms*f))),e=q(sel);if(e)e.textContent=num(from+(to-from)*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)};step(performance.now())}
const stack=(i,me)=>i==me?'.of-me [data-st]':`[data-seat="${i}"] [data-st]`;
const pile=(n,bb)=>Math.max(1,Math.min(4,Math.round(1+Math.log2(Math.max(1,n/bb))*.6)));

/* ---------- what happened ---------- */
const kindOf=(T,me)=>{const s=T.seats[me],D=window.DECK;return s.fold||s.c[0]==null||!T.board.length?-1:D.kind(D.best([...s.c,...T.board]))};
const snap=(T,me)=>({n:T.n,board:T.board.length,over:!!T.over,turn:T.turn,kind:kindOf(T,me),pot:T.seats.reduce((t,s)=>t+s.put-s.bet,0),seats:T.seats.map(s=>({name:s.name,put:s.put,bet:s.bet,stack:s.stack,fold:s.fold,say:s.say}))});
// Before the table is drawn: what the cards that are new have to know.
function before(T,fast){f=fast==1?.65:fast==2?1.4:1.15;if(last&&last.n!=T.n||!last&&!still)cues=new Map();plan={n:T.seats.filter(s=>s.c?.length).length||T.seats.length,slow:slowly(T),shown:T.seats.map((s,i)=>s.fold?-1:i).filter(i=>i>=0)}}
// After the table was drawn.
function see(T,me,el){root=el;const o=last,s=last=snap(T,me);if(still||document.hidden||!T.n)return;Q=[];let busy=0;const wait=ms=>busy=Math.max(busy,ms),bets=o?.seats.some(x=>x.bet);
  if(!o||o.n!=s.n){if(!s.board&&!s.over&&T.seats[me].c?.length){for(let j=0;j<2;j++)cue('flip',(WAIT+j*SIDE+180)*f,j);wait(WAIT+SIDE+420)}}
  else{T.seats.forEach((x,i)=>{const a=o.seats[i],b=s.seats[i];if(!a||s.over)return;
      if(b.put>a.put){roll(stack(i,me),a.stack,b.stack);b.stack?cue('chips',0,pile(b.put-a.put,T.bb)):cue('all',0);wait(b.stack?320:700)}
      else if(b.fold&&!a.fold)cue('fold',0);else if(b.say=='Check'&&a.say!='Check')cue('check',0)});
    if((s.board>o.board||s.over&&!o.over)&&bets)roll('.of-pot',o.pot,T.over?T.over.total:s.pot);
    if(s.board>o.board)board(T,me,o,s,wait);
    if(s.over&&!o.over)end(T,me,wait)}
  // Your turn: two bumps once everything else has landed.
  if(!s.over&&s.turn==me&&(!o||o.turn!=me||o.n!=s.n||o.board!=s.board))cue('turn',(busy+(busy?60:160))*f);
  until=now()+(calm()?0:busy*f);if(Q.length)K().feel('pk',Q)}
function board(T,me,o,s,wait){const slow=plan.slow;let t=0;for(let i=o.board;i<s.board;i++){t=land(i,slow);cue('slam',t*f,slow?.7:.45)}
  if(slow)cue('heart',150*f,.5);// everyone who is left is all in, so the card takes its time
  // What you have must not give the card away before it has turned over.
  const m=q('.of-me'),b=m?.querySelector('small'),odds=!m?.querySelector('[data-st]');if(m&&!calm()&&!T.seats[me].fold){if(odds)m.animate([{opacity:.35},{opacity:.35,offset:.8},{opacity:1}],{duration:(t+120)*f});
    else{const text=b.textContent,was=o.kind>=0?window.DECK.HANDS[o.kind]:null;if(was!=text){b.textContent=was||'…';setTimeout(()=>{const x=q('.of-me small');if(x)x.textContent=text},t*f)}}}
  if(!T.seats[me].fold&&s.kind>Math.max(0,o.kind))cue('pop',(t+90)*f,s.kind);
  wait(t+(slow?420:240))}
function end(T,me,wait){const {won,shown,val}=T.over,D=window.DECK,d=shown?plan.shown.length*130+300:80,mineW=won[me],k=shown?D.kind(Math.max(...val)):0;
  if(shown)plan.shown.filter(i=>i!=me).forEach((_,j)=>cue('flip',(j*130+200)*f,j%2));
  won.forEach((n,i)=>{if(n)roll(stack(i,me),T.seats[i].stack-n,T.seats[i].stack,d,600)});
  if(mineW){for(const x of later.splice(0))setTimeout(x,(d+300)*f);cue('win',d*f,mineW>=T.bb*20||k>5?2:1)}else if(shown&&!T.seats[me].fold)cue('lose',d*f);
  wait(d+600)}
window.CARDFX={num,unit(bb){unit=window.DECKS.lay('a')=='bb'?bb:0},after(g){later=[g]},card,once,before,see,left:()=>Math.max(0,until-now()),
  // The table was only just opened: what is on it lies there. The first tap ends that.
  open(){still=true;last=null;cues=new Map()},tap(){if(still){still=false;}},gone(){last=null},
  clear(){last=null;cues=new Map();until=0}};
})();
