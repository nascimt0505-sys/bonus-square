/* What moves, sounds and shakes at the poker table. cards.js and tables.js only draw the table as it is now; see() compares that with the last
   time and works out what happened: cards dealt, a bet, someone all in, new table cards, a win. So it is the same against the computer and with friends.
   Anything that flies is on a layer of its own over the page, because the table under it is drawn again all the time.
   Everything that happens at once goes into one list for feel('pk') in feel.js, so that no vibration cuts another one short. */
(function(){
'use strict';
const K=()=>window.RU.kit,R=document.documentElement,now=()=>Date.now(),rnd=(a,b)=>a+Math.random()*(b-a),num=n=>Math.round(n).toLocaleString(),q=s=>root?.querySelector(s);
const calm=()=>R.dataset.motion=='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
let later=[],last=null,root=null,until=0,cues=new Map(),still=false,f=1.15,plan={n:6,slow:false},Q=[],layer=null,run=0;
const cue=(kind,ms,arg)=>Q.push([kind,ms/1000,arg]);

/* ---------- when each card moves ---------- */
const STEP=55,FLY=340,SIDE=120;// between two cards being dealt, one flight, and between your two cards turning over
const slowly=T=>{const l=T.seats.filter(s=>!s.fold);return !T.over&&l.length>1&&l.filter(s=>s.stack>0).length<2};
const land=(i,slow)=>slow?1420:i<3?i*190+470:560;// when table card i hits the table, in ms
// The look and the timing of a card the first time it is drawn in its place. A drawing later on picks the movement up where it was.
function card(at){if(still||calm())return '';const k=at[0],i=+at[1],j=+at.split('.')[1];
  let c=cues.get(at);if(!c){const t=now(),n=plan.n;
    c=k=='m'?{cls:'deal',a:t+((i+1)*n-1)*STEP*f,b:t+(2*n*STEP+FLY*.7+i*SIDE)*f,end:t+(2*n*STEP+FLY+SIDE+500)*f}:
      k=='b'?{cls:plan.slow?'slow':'slam',a:t+(plan.slow?0:i<3?i*190:60)*f,end:t+(land(i,plan.slow)+250)*f}:
      {cls:'turn',a:t+(plan.shown.indexOf(i)*170+j*80)*f,end:t+(plan.shown.length*170+600)*f};cues.set(at,c)}
  const t=now();if(t>c.end)return '';return ` mv ${c.cls}" style="--f:${f};--a:${Math.round(c.a-t)}ms;--b:${Math.round((c.b||c.a)-t)}ms`}
// The same for something that happens to a card or a label once: hit, pop.
function once(id,cls,wait,ms){if(calm()||still)return '';let c=cues.get(id);if(!c)cues.set(id,c=now()+wait*f);return now()>c+ms*f?'':` ${cls}" style="--f:${f};--a:${Math.round(c-now())}ms`}

/* ---------- things that fly ---------- */
function put(cls,html=''){if(!layer?.isConnected){layer=document.createElement('div');layer.id='cfx';layer.setAttribute('aria-hidden','true');layer.style.fontFamily=getComputedStyle(document.body).fontFamily;R.append(layer)}const e=document.createElement('i');e.className=cls;e.innerHTML=html;layer.append(e);return e}
function go(e,frames,o){const a=e.animate(frames,{fill:'both',...o,delay:(o.delay||0)*f,duration:o.duration*f});a.onfinish=a.oncancel=()=>e.remove();return a}
const mid=r=>r&&{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width},box=s=>{const e=q(s);return e?mid(e.getBoundingClientRect()):null};
const seat=(i,me)=>box(i==me?'.of-me':`[data-seat="${i}"] .of-f`),betAt=(i,me)=>box(i==me?'.of-b em':`[data-seat="${i}"] .of-t em`)||seat(i,me),pot=()=>box('.of-pot'),table=()=>box('.of-m .cd-l');
const at=(p,more='')=>`translate(${p.x}px,${p.y}px) translate(-50%,-50%) ${more}`;
const INK=['#ffc93d','#ff5c6c','#5ab8ff','#57e39a','#c08bff'];
// n chips from one place to another, in a bow, one after the other. Returns when the first one and the last one land.
function chips(a,b,n,{delay=0,ms=420,gap=38,spread=10,size=17}={}){if(!a||!b||calm())return [delay,delay];
  for(let i=0;i<n;i++){const e=put('fx-c');e.style.setProperty('--c',INK[(i+run)%5]);e.style.width=e.style.height=size+'px';const s={x:a.x+rnd(-spread,spread),y:a.y+rnd(-spread,spread)},t={x:b.x+rnd(-6,6),y:b.y+rnd(-5,5)},m={x:(s.x+t.x)/2+rnd(-24,24),y:Math.min(s.y,t.y)-rnd(18,60)+Math.abs(s.y-t.y)*.3},r=rnd(-300,300);
    go(e,[{transform:at(s,'scale(.3)'),opacity:0},{transform:at(s,'scale(1.15)'),opacity:1,offset:.12,easing:'cubic-bezier(.3,.6,.6,1)'},{transform:at(m,`scale(1.25) rotate(${r/2}deg)`),offset:.55,easing:'cubic-bezier(.4,0,.9,.6)'},{transform:at(t,`scale(.85) rotate(${r}deg)`),opacity:1,offset:.96},{transform:at(t,'scale(.4)'),opacity:0}],{duration:ms,delay:delay+i*gap})}
  run+=n;return [delay+ms,delay+ms+(n-1)*gap]}
const cardFx=(w)=>{const e=put('cards',window.DECKS.back());e.style.setProperty('--cw',w+'px');return e};
function sparks(p,n,{delay=0,far=120,colors=INK,ms=700}={}){if(!p||calm())return;for(let i=0;i<n;i++){const e=put('fx-s'),a=Math.PI*2*i/n+rnd(-.2,.2),d=far*rnd(.45,1.1);e.style.background=colors[i%colors.length];
  go(e,[{transform:at(p,`rotate(${a}rad) translateX(6px) scaleX(.4)`),opacity:0},{opacity:1,offset:.08},{transform:at(p,`rotate(${a}rad) translateX(${d}px) scaleX(1.6)`),opacity:1,offset:.6},{transform:at(p,`rotate(${a}rad) translateX(${d*1.25}px) scaleX(.1)`),opacity:0}],{duration:ms*rnd(.7,1.1),delay,easing:'cubic-bezier(.1,.7,.3,1)'})}}
function ring(p,{delay=0,to=140,ms=480,color='rgba(255,255,255,.7)'}={}){if(!p||calm())return;const e=put('fx-r');e.style.width=e.style.height=to+'px';e.style.borderColor=color;go(e,[{transform:at(p,'scale(.15)'),opacity:0},{opacity:1,offset:.05},{transform:at(p,'scale(1)'),opacity:0}],{duration:ms,delay,easing:'cubic-bezier(.1,.7,.3,1)'})}
function flash(color,delay=0,ms=520,top=.75){if(calm())return;const e=put('fx-f');e.style.background=color;go(e,[{opacity:0},{opacity:top,offset:.12},{opacity:0}],{duration:ms,delay})}
// The whole table jolts. k is how hard, in pixels.
function shake(k,delay=0,ms=360){if(!root||calm())return;const l=[{translate:'0 0',rotate:'0deg'}];for(let i=0;i<7;i++){const p=k*(1-i/7);l.push({translate:`${rnd(-p,p)}px ${(i%2?-1:1)*p}px`,rotate:rnd(-p,p)*.06+'deg'})}l.push({translate:'0 0',rotate:'0deg'});root.animate(l,{duration:ms*f,delay:delay*f})}
function word(html,cls,p,{delay=0,ms=1150}={}){if(calm())return;const e=put('fx-w '+cls,html);
  go(e,[{transform:at(p,'scale(3.4) rotate(-9deg)'),opacity:0,easing:'cubic-bezier(.5,0,1,.6)'},{transform:at(p,'scale(.86) rotate(-5deg)'),opacity:1,offset:.2,easing:'ease-out'},{transform:at(p,'scale(1.08) rotate(-5deg)'),offset:.28},{transform:at(p,'scale(1) rotate(-5deg)'),offset:.36},{transform:at(p,'scale(1.05) rotate(-4deg)'),opacity:1,offset:.8,easing:'ease-in'},{transform:at(p,'scale(1.7) rotate(-3deg)'),opacity:0}],{duration:ms,delay})}
// A number on the table counts to its new value. It is looked up each time, as the table may have been drawn again.
const rolls=new Map();
function roll(sel,from,to,delay=0,ms=300){if(calm()||from==to)return;const id=(rolls.get(sel)||0)+1,t0=performance.now()+delay*f;rolls.set(sel,id);
  const step=t=>{if(rolls.get(sel)!=id)return;const p=Math.min(1,Math.max(0,(t-t0)/(ms*f))),e=q(sel);if(e)e.textContent=num(from+(to-from)*(1-(1-p)**3));if(p<1)requestAnimationFrame(step)};step(performance.now())}
const stack=(i,me)=>i==me?'.of-me [data-st]':`[data-seat="${i}"] [data-st]`;
const pile=(n,bb)=>Math.max(1,Math.min(9,Math.round(1+Math.log2(Math.max(1,n/bb))*1.4)));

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
  if(!s.over&&s.turn==me&&(!o||o.turn!=me||o.n!=s.n||o.board!=s.board)){const d=busy+(busy?60:160);cue('turn',d*f);const m=box('.of-me');if(m)ring(m,{delay:d,to:260,ms:620,color:'rgba(247,221,63,.75)'})}
  until=now()+(calm()?0:busy*f);if(Q.length)K().feel('pk',Q)}
function deal(T,me,wait){const n=plan.n,c=table(),order=[...Array(n-1)].map((_,k)=>k);
  for(let r=0;r<2;r++)order.forEach((k,j)=>{const i=T.seats.map((s,x)=>x).filter(x=>x!=me&&T.seats[x].c?.length)[k],p=seat(i,me),d=(r*n+j)*STEP;cue('card',d*f,(r*n+j)/(2*n));if(!p||!c||calm())return;const e=cardFx(34),a=rnd(-30,30);
    go(e,[{transform:at(c,'scale(.7)'),opacity:0},{transform:at(c,'scale(1)'),opacity:1,offset:.08},{transform:at(p,`rotate(${360+a}deg) scale(1)`),opacity:1,offset:.8},{transform:at(p,`rotate(${380+a}deg) scale(.5)`),opacity:0}],{duration:FLY+90,delay:d,easing:'cubic-bezier(.2,.7,.3,1)'})});
  if(T.seats[me].c?.length)for(let j=0;j<2;j++){cue('card',((j+1)*n-1)*STEP*f,.8);cue('flip',(2*n*STEP+FLY*.7+j*SIDE+190)*f,j)}
  wait(2*n*STEP+FLY+SIDE+260)}
function bet(T,me,i,n,a,b,wait){const all=!b.stack,big=n/T.bb,k=pile(n,T.bb),from=seat(i,me),to=betAt(i,me),[x,y]=chips(from,i==me?to:{...to},k,{ms:i==me?300:360,gap:30,spread:i==me?26:12});
  roll(stack(i,me),a.stack,b.stack,0,320);cue('chips',Math.min(x,300)*f,k);wait(y+80);
  if(all)return allIn(T,me,i,wait);if(big>=6){shake(Math.min(7,2+big/8),x);cue('slam',x*f,Math.min(.8,.35+big/60));ring(to,{delay:x,to:90+Math.min(130,big*3),color:'rgba(247,221,63,.7)'})}}
function allIn(T,me,i,wait){const c={x:innerWidth/2,y:innerHeight*.42},p=seat(i,me);cue('all',0);
  flash('radial-gradient(circle at 50% 42%,rgba(255,196,60,.95),rgba(255,60,60,.55) 45%,transparent 75%)',230,760);ring(c,{delay:230,to:Math.max(innerWidth,innerHeight)*1.1,ms:800,color:'#ffd35e'});ring(c,{delay:330,to:Math.max(innerWidth,innerHeight)*.8,ms:760,color:'#ff5c6c'});
  sparks(c,26,{delay:240,far:Math.min(innerWidth,innerHeight)*.55,ms:900,colors:['#ffd35e','#ff7a3d','#ffffff']});shake(15,230,620);
  word(`<b>ALL IN</b><small>${i==me?'You':K().esc(T.seats[i].name)}</small>`,'all',c,{ms:1250});if(p)ring(p,{delay:230,to:170,color:'#ffd35e'});wait(1250)}
function fold(i,me){cue('fold',0);if(calm())return;const c=table();
  if(i==me){const m=box('.of-my .cd-l:not(.gh)');if(m)for(let j=0;j<2;j++){const e=cardFx(m.w*.5),s={x:m.x+(j?1:-1)*m.w*.22,y:m.y-120},t={x:m.x+(j?1:-1)*innerWidth*.55,y:-160};go(e,[{transform:at(s),opacity:.95},{transform:at(t,`rotate(${(j?1:-1)*520}deg) scale(.55)`),opacity:.2}],{duration:460,delay:j*40,easing:'cubic-bezier(.3,.3,.6,1)'})}return}
  const p=seat(i,me);if(p&&c)for(let j=0;j<2;j++){const e=cardFx(24),t={x:p.x+(c.x-p.x)*.5+rnd(-20,20),y:p.y+(c.y-p.y)*.75};go(e,[{transform:at(p,'scale(.6)'),opacity:0},{transform:at(p,'scale(1.1)'),opacity:1,offset:.15},{transform:at(t,`rotate(${rnd(200,420)*(j?1:-1)}deg) scale(.8)`),opacity:0}],{duration:480,delay:j*50,easing:'cubic-bezier(.2,.6,.4,1)'})}}
function check(i,me){cue('check',0);const p=seat(i,me);ring(p,{to:78,ms:320});ring(p,{to:78,ms:320,delay:110})}
function sweep(T,me,o,s){const p=pot();let n=0;o.at.forEach((a,i)=>{if(a)n+=(chips(a,p,Math.min(6,pile(o.seats[i].bet,T.bb)),{ms:380,gap:22,spread:7,size:14}),1)});const to=T.over?T.over.total:s.pot;roll('.of-pot',o.pot,to,240,360);cue('chips',250*f,Math.min(9,n*2+2))}
function board(T,me,o,s,wait){const slow=plan.slow,l=root.querySelectorAll('.of-m .cd-l>.cd');let t=0;
  for(let i=o.board;i<s.board;i++){t=land(i,slow);const p=l[i]&&mid(l[i].getBoundingClientRect()),big=slow?1:i<3?.55:.75;cue('slam',t*f,big);ring(p,{delay:t,to:slow?300:150,color:slow?'#ffd35e':'rgba(255,255,255,.7)'});shake(slow?11:i<3?3.5:6,t,slow?460:260);if(slow||i>2)sparks(p,slow?20:10,{delay:t,far:slow?150:80,ms:560,colors:slow?['#ffd35e','#fff','#ff7a3d']:['#fff','#f7dd3f']})}
  // Everyone who is left is all in: a heartbeat before every card.
  if(slow){for(const x of [0,430,860])cue('heart',x*f,.5+x/1720);flash('radial-gradient(circle,transparent 45%,rgba(255,40,60,.6))',0,430,.4);flash('radial-gradient(circle,transparent 42%,rgba(255,40,60,.75))',430,430,.5);flash('radial-gradient(circle,transparent 38%,rgba(255,40,60,.9))',860,480,.62)}
  // What you have must not give the card away before it has turned over.
  const m=q('.of-me'),b=m?.querySelector('small'),odds=!m?.querySelector('[data-st]');if(m&&!calm()&&!T.seats[me].fold){if(odds)m.animate([{filter:'blur(7px)'},{filter:'blur(7px)',offset:.9},{filter:'none'}],{duration:t*f});
    else{const text=b.textContent,was=o.kind>=0?window.DECK.HANDS[o.kind]:null;if(was!=text){b.textContent=was||'…';setTimeout(()=>{const x=q('.of-me small');if(!x)return;x.textContent=text},t*f)}}
    if(s.kind>Math.max(0,o.kind)){cue('pop',(t+130)*f,s.kind);m.animate([{scale:1},{scale:1+.05+s.kind*.012,offset:.35},{scale:1}],{duration:340*f,delay:(t+100)*f});sparks(mid(m.getBoundingClientRect()),8+s.kind*3,{delay:t+120,far:90+s.kind*10,ms:620})}}
  wait(t+(slow?420:260))}
function end(T,me,o,wait){const {won,shown,val}=T.over,D=window.DECK,d=shown?plan.shown.length*170+420:sweepTime(o),mineW=won[me],big=mineW>=T.bb*20,k=shown?D.kind(Math.max(...val)):0;let t=d,hit=d;
  if(shown)plan.shown.filter(i=>i!=me).forEach((_,j)=>cue('flip',(j*170+200)*f,j%2));
  won.forEach((n,i)=>{if(!n)return;const c=Math.min(i==me?22:14,5+pile(n,T.bb)*2),[a,b]=chips(pot(),seat(i,me),c,{delay:d,ms:560,gap:i==me?42:30,spread:18,size:19});roll(stack(i,me),T.seats[i].stack-n,T.seats[i].stack,a,b-a+200);ring(seat(i,me),{delay:a,to:i==me?280:130,color:'#57e39a'});if(i==me)hit=a;if(i==me)cue('count',a*f,[c,42*f/1000]);else if(!mineW)cue('chips',a*f,5);t=Math.max(t,b)});
  if(mineW){const m=box('.of-me'),c={x:innerWidth/2,y:innerHeight*(big||k>3?.42:.56)},w=hit+90;for(const x of later.splice(0))setTimeout(x,w*f);wait(w+900);cue('win',w*f,big||k>5?3:k>2||mineW>=T.bb*8?2:1);
    if(big||k>3){flash('radial-gradient(circle at 50% 42%,rgba(255,220,110,.85),rgba(255,170,40,.35) 50%,transparent 80%)',w,900);if(!calm()){const e=put('fx-ray');go(e,[{transform:at(c,'scale(.2) rotate(0deg)'),opacity:0},{transform:at(c,'scale(1) rotate(25deg)'),opacity:.9,offset:.2},{transform:at(c,'scale(1.15) rotate(95deg)'),opacity:0}],{duration:2000,delay:w-80})}
      sparks(c,34,{delay:w,far:Math.min(innerWidth,innerHeight)*.6,ms:1100,colors:['#ffd35e','#fff6d8','#ff9d5c','#57e39a']});shake(10,w,480);for(let x=0;x<3;x++)sparks({x:innerWidth*rnd(.15,.85),y:innerHeight*rnd(.15,.5)},16,{delay:w+260+x*190,far:110,ms:800})}
    else sparks(m,18,{delay:w,far:130,colors:['#57e39a','#ffd35e','#fff']});
    word(`<b>+${num(mineW)}</b>${shown?`<small>${D.HANDS[k]}</small>`:''}`,'win',c,{delay:w-120,ms:big||k>3?1900:1350})}
  else if(shown&&!T.seats[me].fold){cue('lose',d*f);shake(5,d,300);flash('radial-gradient(circle,transparent 35%,rgba(20,30,60,.9))',d,900,.8)}
  wait(t)}
const sweepTime=o=>o.at.some(x=>x)?420:120;
window.CARDFX={after(g){later=[g]},card,once,before,see,left:()=>Math.max(0,until-now()),
  // The table was only just opened: what is on it lies there. The first tap ends that.
  open(){still=true;last=null;cues=new Map()},tap(){if(still){still=false;}},gone(){last=null},
  clear(){last=null;cues=new Map();until=0;layer?.remove();layer=null}};
})();
