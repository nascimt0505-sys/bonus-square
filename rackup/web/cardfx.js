/* What moves, sounds and shakes at the poker table. cards.js and tables.js only draw the table as it is now; see() compares that with the last
   time and works out what happened: cards dealt, a bet, someone all in, new table cards, a win. So it is the same against the computer and with friends.
   Anything that flies is on a layer of its own over the page, because the table under it is drawn again all the time.
   Movement says where something went, and no more: things glide, settle and fade, in the colours the table already has.
   Everything that happens at once goes into one list for feel('pk') in feel.js, so that no vibration cuts another one short. */
(function(){
'use strict';
const K=()=>window.RU.kit,R=document.documentElement,now=()=>Date.now(),rnd=(a,b)=>a+Math.random()*(b-a),trim=(n,d)=>String(+n.toFixed(d)),
  // Big amounts get short, so they fit under a face: 312.5K, 1.25M
  num=n=>{n=Math.round(n);return n<1e5?n.toLocaleString():n<999950?trim(n/1e3,1)+'K':trim(n/1e6,n<1e8?2:0)+'M'},q=s=>root?.querySelector(s);
const calm=()=>R.dataset.motion=='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
let later=[],last=null,root=null,until=0,cues=new Map(),still=false,f=1.15,plan={n:6,slow:false},Q=[],layer=null;
const cue=(kind,ms,arg)=>Q.push([kind,ms/1000,arg]);

/* ---------- when each card moves ---------- */
const STEP=55,FLY=340,SIDE=120;// between two cards being dealt, one flight, and between your two cards turning over
const slowly=T=>{const l=T.seats.filter(s=>!s.fold);return !T.over&&l.length>1&&l.filter(s=>s.stack>0).length<2};
const land=(i,slow)=>slow?1150:i<3?i*150+380:430;// when table card i hits the table, in ms
// The look and the timing of a card the first time it is drawn in its place. A drawing later on picks the movement up where it was.
function card(at){if(still||calm())return '';const k=at[0],i=+at[1],j=+at.split('.')[1];
  let c=cues.get(at);if(!c){const t=now(),n=plan.n;
    c=k=='m'?{cls:'deal',a:t+((i+1)*n-1)*STEP*f,b:t+(2*n*STEP+FLY*.7+i*SIDE)*f,end:t+(2*n*STEP+FLY+SIDE+500)*f}:
      k=='b'?{cls:plan.slow?'slow':'slam',a:t+(plan.slow?0:i<3?i*150:50)*f,end:t+(land(i,plan.slow)+250)*f}:
      {cls:'turn',a:t+(plan.shown.indexOf(i)*130+j*80)*f,end:t+(plan.shown.length*130+600)*f};cues.set(at,c)}
  const t=now();if(t>c.end)return '';return ` mv ${c.cls}" style="--f:${f};--a:${Math.round(c.a-t)}ms;--b:${Math.round((c.b||c.a)-t)}ms`}
// The same for something that happens to a card or a label once: hit, pop.
function once(id,cls,wait,ms){if(calm()||still)return '';let c=cues.get(id);if(!c)cues.set(id,c=now()+wait*f);return now()>c+ms*f?'':` ${cls}" style="--f:${f};--a:${Math.round(c-now())}ms`}

/* ---------- things that fly ---------- */
function put(cls,html=''){if(!layer?.isConnected){layer=document.createElement('div');layer.id='cfx';layer.setAttribute('aria-hidden','true');layer.style.fontFamily=getComputedStyle(document.body).fontFamily;R.append(layer)}const e=document.createElement('i');e.className=cls;e.innerHTML=html;layer.append(e);return e}
function go(e,frames,o){const a=e.animate(frames,{fill:'both',...o,delay:(o.delay||0)*f,duration:o.duration*f});a.onfinish=a.oncancel=()=>e.remove();return a}
const mid=r=>r&&{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width},box=s=>{const e=q(s);return e?mid(e.getBoundingClientRect()):null};
const seat=(i,me)=>box(i==me?'.of-me':`[data-seat="${i}"] .of-f`),betAt=(i,me)=>box(i==me?'.of-b em':`[data-seat="${i}"] .of-t em`)||seat(i,me),pot=()=>box('.of-pot'),table=()=>box('.of-m .cd-l');
const at=(p,more='')=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) ${more}`;
// n chips from one place to another, one after the other along the same shallow bow. Returns when the first one and the last one land.
function chips(a,b,n,{delay=0,ms=420,gap=55}={}){if(!a||!b||calm())return [delay,delay];const m={x:(a.x+b.x)/2+(b.y-a.y)*.08,y:(a.y+b.y)/2-Math.min(26,Math.abs(b.x-a.x)*.12)};
  for(let i=0;i<n;i++){const e=put('fx-c');go(e,[{transform:at(a,'scale(.5)'),opacity:0},{transform:at(m,'scale(1)'),opacity:1,offset:.45,easing:'cubic-bezier(.3,.3,.3,1)'},{transform:at(b,'scale(.8)'),opacity:1,offset:.92},{transform:at(b,'scale(.6)'),opacity:0}],{duration:ms,delay:delay+i*gap,easing:'cubic-bezier(.6,0,.7,.7)'})}
  return [delay+ms*.9,delay+ms*.9+(n-1)*gap]}
const cardFx=w=>{const e=put('cards',window.DECKS.back());e.style.setProperty('--cw',w+'px');return e};
function ring(p,{delay=0,to=90,ms=620,color='rgba(255,255,255,.35)'}={}){if(!p||calm())return;const e=put('fx-r');e.style.width=e.style.height=to+'px';e.style.borderColor=color;go(e,[{transform:at(p,'scale(.6)'),opacity:0},{opacity:1,offset:.2},{transform:at(p,'scale(1)'),opacity:0}],{duration:ms,delay,easing:'cubic-bezier(.2,.7,.3,1)'})}
// The edges of the screen get darker, so the eye goes to the cards.
function dusk(ms){if(calm())return;const e=put('fx-f');go(e,[{opacity:0},{opacity:1,offset:.3},{opacity:1,offset:.75},{opacity:0}],{duration:ms,easing:'ease-in-out'})}
function label(html,cls,p,{delay=0,ms=1400,up=0}={}){if(calm()||!p)return;const e=put('fx-w '+cls,html),q={x:p.x,y:p.y-up};
  go(e,[{transform:at({x:p.x,y:p.y+10},'scale(.96)'),opacity:0,easing:'cubic-bezier(.2,.8,.2,1)'},{transform:at(p),opacity:1,offset:.18},{transform:at(p),opacity:1,offset:.72,easing:'ease-in'},{transform:at(q),opacity:0}],{duration:ms,delay})}
// A number on the table counts to its new value. It is looked up each time, as the table may have been drawn again.
const rolls=new Map();
function roll(sel,from,to,delay=0,ms=300){if(calm()||from==to)return;const id=(rolls.get(sel)||0)+1,t0=performance.now()+delay*f;rolls.set(sel,id);
  const step=t=>{if(rolls.get(sel)!=id)return;const p=Math.min(1,Math.max(0,(t-t0)/(ms*f))),e=q(sel);if(e)e.textContent=num(from+(to-from)*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)};step(performance.now())}
const stack=(i,me)=>i==me?'.of-me [data-st]':`[data-seat="${i}"] [data-st]`;
const pile=(n,bb)=>Math.max(1,Math.min(4,Math.round(1+Math.log2(Math.max(1,n/bb))*.6)));

/* ---------- what happened ---------- */
const kindOf=(T,me)=>{const s=T.seats[me],D=window.DECK;return s.fold||s.c[0]==null||!T.board.length?-1:D.kind(D.best([...s.c,...T.board]))};
const snap=(T,me)=>({n:T.n,board:T.board.length,over:!!T.over,turn:T.turn,kind:kindOf(T,me),pot:T.seats.reduce((t,s)=>t+s.put-s.bet,0),seats:T.seats.map(s=>({name:s.name,put:s.put,bet:s.bet,stack:s.stack,fold:s.fold,say:s.say})),at:T.seats.map((s,i)=>s.bet?betAt(i,me):null)});
// Before the table is drawn: what the cards that are new have to know.
function before(T,fast){f=fast?.65:1.15;if(last&&last.n!=T.n||!last&&!still)cues=new Map();plan={n:T.seats.filter(s=>s.c?.length).length||T.seats.length,slow:slowly(T),shown:T.seats.map((s,i)=>s.fold?-1:i).filter(i=>i>=0)}}
// After the table was drawn.
function see(T,me,el){root=el;const o=last,s=last=snap(T,me);if(still||document.hidden||!T.n)return;Q=[];let busy=0;const wait=ms=>busy=Math.max(busy,ms);
  if(!o||o.n!=s.n){if(!s.board&&!s.over)deal(T,me,wait)}
  else{let t=0;const l=T.seats.map((x,i)=>i).filter(i=>o.seats[i]);
    for(const i of l){const a=o.seats[i],b=s.seats[i];if(!s.over&&b.put>a.put){bet(T,me,i,b.put-a.put,a,b,wait);t=90}
      else if(b.fold&&!a.fold){fold(i,me);wait(300)}else if(b.say=='Check'&&a.say!='Check'&&!s.over)check(i,me)}
    if((s.board>o.board||s.over&&!o.over)&&o.at.some(x=>x))sweep(T,me,o,s);
    if(s.board>o.board)board(T,me,o,s,wait);
    if(s.over&&!o.over)end(T,me,o,wait)}
  // Your turn: two bumps once everything else has landed.
  if(!s.over&&s.turn==me&&(!o||o.turn!=me||o.n!=s.n||o.board!=s.board)){const d=busy+(busy?60:160);cue('turn',d*f)}
  until=now()+(calm()?0:busy*f);if(Q.length)K().feel('pk',Q)}
function deal(T,me,wait){const n=plan.n,c=table(),order=[...Array(n-1)].map((_,k)=>k);
  for(let r=0;r<2;r++)order.forEach((k,j)=>{const i=T.seats.map((s,x)=>x).filter(x=>x!=me&&T.seats[x].c?.length)[k],p=seat(i,me),d=(r*n+j)*STEP;cue('card',d*f,(r*n+j)/(2*n));if(!p||!c||calm())return;const e=cardFx(28),a=rnd(-7,7);
    go(e,[{transform:at(c,'scale(.9)'),opacity:0},{opacity:1,offset:.15},{transform:at(p,`rotate(${a}deg)`),opacity:1,offset:.75},{transform:at(p,`rotate(${a}deg) scale(.85)`),opacity:0}],{duration:FLY+120,delay:d,easing:'cubic-bezier(.2,.7,.2,1)'})});
  if(T.seats[me].c?.length)for(let j=0;j<2;j++){cue('card',((j+1)*n-1)*STEP*f,.8);cue('flip',(2*n*STEP+FLY*.7+j*SIDE+190)*f,j)}
  wait(2*n*STEP+FLY+SIDE+260)}
function bet(T,me,i,n,a,b,wait){const k=pile(n,T.bb),[x,y]=chips(seat(i,me),betAt(i,me),k,{ms:320,gap:45});
  roll(stack(i,me),a.stack,b.stack,0,320);wait(y+60);if(!b.stack)return allIn(T,me,i,wait);cue('chips',x*f,k)}
function allIn(T,me,i,wait){const c=table(),p=seat(i,me);cue('all',0);dusk(1500);ring(p,{to:i==me?200:96,ms:900,color:'var(--yel)'});
  label(`<b>All in</b><small>${i==me?'You':K().esc(T.seats[i].name)}</small>`,'',c,{delay:60});wait(1300)}
// Your own cards carry on the way they were swiped. Someone else's slip towards the middle.
function fold(i,me){cue('fold',0);if(calm())return;const c=table();
  if(i==me){const m=box('.of-my .cd-l:not(.gh)');if(m)for(let j=0;j<2;j++){const e=cardFx(m.w*.55),x=m.x+(j?1:-1)*m.w*.2;go(e,[{transform:at({x,y:m.y-110}),opacity:.7},{transform:at({x,y:m.y-300},`rotate(${j?5:-5}deg) scale(.86)`),opacity:0}],{duration:360,easing:'cubic-bezier(.2,.6,.3,1)'})}return}
  const p=seat(i,me);if(p&&c)for(let j=0;j<2;j++){const e=cardFx(22),x=p.x+(j?6:-6);go(e,[{transform:at({x,y:p.y}),opacity:0},{transform:at({x,y:p.y+12}),opacity:.9,offset:.25},{transform:at({x:x+(c.x-x)*.25,y:p.y+(c.y-p.y)*.55},`rotate(${j?8:-8}deg) scale(.9)`),opacity:0}],{duration:440,easing:'ease-out'})}}
function check(i,me){cue('check',0);const p=seat(i,me);ring(p,{to:i==me?150:74,ms:480})}
function sweep(T,me,o,s){const p=pot();let n=0;o.at.forEach((a,i)=>{if(a)n+=(chips(a,p,Math.min(3,pile(o.seats[i].bet,T.bb)),{ms:400,gap:45}),1)});const to=T.over?T.over.total:s.pot;roll('.of-pot',o.pot,to,240,360);cue('chips',250*f,Math.min(9,n*2+2))}
function board(T,me,o,s,wait){const slow=plan.slow;let t=0;for(let i=o.board;i<s.board;i++){t=land(i,slow);cue('slam',t*f,slow?.8:i<3?.45:.6)}
  // Everyone who is left is all in: the light goes down and the card takes its time.
  if(slow){dusk(1700);cue('heart',80*f,.45);cue('heart',600*f,.65)}
  // What you have must not give the card away before it has turned over.
  const m=q('.of-me'),b=m?.querySelector('small'),odds=!m?.querySelector('[data-st]');if(m&&!calm()&&!T.seats[me].fold){if(odds)m.animate([{opacity:.35},{opacity:.35,offset:.8},{opacity:1}],{duration:(t+120)*f});
    else{const text=b.textContent,was=o.kind>=0?window.DECK.HANDS[o.kind]:null;if(was!=text){b.textContent=was||'…';setTimeout(()=>{const x=q('.of-me small');if(!x)return;x.textContent=text;x.animate([{opacity:0,translate:'0 5px'},{opacity:1,translate:0}],{duration:260,easing:'ease-out'})},t*f)}}
    if(s.kind>Math.max(0,o.kind))cue('pop',(t+90)*f,s.kind)}
  wait(t+(slow?420:240))}
function end(T,me,o,wait){const {won,shown,val}=T.over,D=window.DECK,d=shown?plan.shown.length*130+420:sweepTime(o),mineW=won[me],big=mineW>=T.bb*20,k=shown?D.kind(Math.max(...val)):0;let t=d,hit=d;
  if(shown)plan.shown.filter(i=>i!=me).forEach((_,j)=>cue('flip',(j*130+200)*f,j%2));
  won.forEach((n,i)=>{if(!n)return;const c=Math.min(i==me?7:5,2+pile(n,T.bb)),[a,b]=chips(pot(),seat(i,me),c,{delay:d,ms:520,gap:60});roll(stack(i,me),T.seats[i].stack-n,T.seats[i].stack,a,b-a+200);if(i==me)hit=a;if(i==me)cue('count',a*f,[c,60*f/1000]);else if(!mineW)cue('chips',a*f,2);t=Math.max(t,b)});
  if(mineW){const w=t;for(const x of later.splice(0))setTimeout(x,w*f);cue('win',w*f,big||k>5?2:1);const m=box('.of-me'),p=pot();if(m&&p)label(`<b>+${num(mineW)}</b>`,'win',{x:Math.min(m.x,innerWidth-80),y:(p.y+m.y-m.w*.5)/2-14},{delay:hit,ms:1700,up:14});wait(w+500)}
  else if(shown&&!T.seats[me].fold)cue('lose',d*f);
  wait(t)}
const sweepTime=o=>o.at.some(x=>x)?420:120;
window.CARDFX={num,after(g){later=[g]},card,once,before,see,left:()=>Math.max(0,until-now()),
  // The table was only just opened: what is on it lies there. The first tap ends that.
  open(){still=true;last=null;cues=new Map()},tap(){if(still){still=false;}},gone(){last=null},
  clear(){last=null;cues=new Map();until=0;layer?.remove();layer=null}};
})();
