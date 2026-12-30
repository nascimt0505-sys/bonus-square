/* What the card tables look like, and the page where looks are unlocked: card backs, card faces, tables and what happens when you win a hand.
   A look is free, costs credits, or is earned by winning at poker. Everything travels with the settings, so it follows an account:
   ck = what is in use, ckown = what was unlocked with credits, ckn = hands won (w) and the best hand won with (k); since 3.53 also hands played (n), won of those (x) the biggest pot (r), and tournaments played (t) and won (tw). Never rename an id.
   ckl = how the table is laid out: players, amounts, cards, corners, movement and tips. The speed stays on this phone, in cards.js. */
(function(){
'use strict';
const K=()=>window.RU.kit,S=()=>window.RU.set,num=n=>n.toLocaleString(),rep=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('');
const P=(d,c='')=>`<path${c?` class="${c}"`:''} d="${d}"/>`,at=(x,y,s,r,d)=>`<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="${d}"/>`;
const STAR='M0-5C.6-1.200 1.200-.6 5 0 1.200.6.6 1.200 0 5-.6 1.200-1.200.6-5 0-1.200-.6-.6-1.200 0-5z',PETAL='M0 0C5-5 5-13 0-17-5-13-5-5 0 0z',FRAME='M9 4h42a5 5 0 0 1 5 5v64a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z';
// Earned looks say what it takes: [what to do, how far you are, how far you have to get].
const wins=n=>[`Win ${n} hands of poker`,s=>s.w||0,n],best=(k,l)=>[`Win a poker hand with ${l}`,s=>(s.k||0)>=k?1:0,1];
/* id, name, price (0 = free) or what earns it, and the look itself */
const L={
b:[ // backs: two colours of the card, the colour of the lines, the drawing
  ['squiggle','Squiggle',0,'#34333b,#2a2930,#7d7f88',P('M30 4a26 26 0 0 1 26 26v22a26 26 0 0 1-52 0V30A26 26 0 0 1 30 4zM30 11a19 19 0 0 1 19 19v22a19 19 0 0 1-38 0V30A19 19 0 0 1 30 11z')+'<circle cx="30" cy="41" r="14"/><circle cx="30" cy="19" r="3.5"/><circle cx="30" cy="63" r="3.5"/>'+P('M21.500 41c2.800-7 5.700-7 8.500 0s5.700 7 8.500 0','b')],
  ['stripes','Stripes',500,'#f4f1ea,#e4dfd3,#23242b',rep(24,i=>P(`M${i*7-90} 86L${i*7} -4`,'m'))],
  ['waves','Waves',1000,'#1f4f8f,#16345f,#8fc3ff',rep(12,i=>P(`M-4 ${i*8-2}q8.500-7 17 0t17 0 17 0 17 0`,'m'))],
  ['tiles','Tiles',1500,'#1f5b45,#143c2e,#8fd9b6',rep(12,i=>`<rect class="f" x="${7+i%3*16.500}" y="${8+(i/3|0)*17.500}" width="13" height="13" rx="3.500" opacity="${[.9,.4,.65,.5,.75,.35][(i*5+(i/3|0))%6]}"/>`)],
  ['petals','Petals',2000,'#a8456b,#6f2647,#ffc4d8',rep(8,i=>at(30,41,1.25,i*45,PETAL))+'<circle class="f" cx="30" cy="41" r="4"/>'+[[9,10],[51,10],[9,72],[51,72]].map(([x,y])=>rep(4,i=>at(x,y,.42,i*90,PETAL))).join('')],
  ['sun','Sunburst',3000,'#e07a3a,#a83f22,#ffe2b0',rep(24,i=>{const a=i*Math.PI/12,r=i%2?52:44;return P(`M${(30+17*Math.cos(a)).toFixed(1)} ${(41+17*Math.sin(a)).toFixed(1)}L${(30+r*Math.cos(a)).toFixed(1)} ${(41+r*Math.sin(a)).toFixed(1)}`,'m')})+'<circle class="f" cx="30" cy="41" r="11.500"/>'],
  ['stars','Night sky',5000,'#2b2766,#120f35,#d9d4ff',[[14,16,1],[44,12,.6],[34,28,1.300],[10,38,.6],[50,40,.9],[20,54,.8],[40,60,1.100],[12,72,.9],[50,74,.6],[27,72,.5],[24,38,.4]].map(([x,y,s])=>`<path class="f" transform="translate(${x} ${y}) scale(${s})" d="${STAR}"/>`).join('')],
  ['crown','Crown',20000,'#f3d57c,#c08d2c,#5e3d08',P(FRAME)+P('M12 8h36a4 4 0 0 1 4 4v58a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4z')+P('M17 50l-3-18 9 7 7-12 7 12 9-7-3 18zM17 54h26','b')],
  ['plain','Plain',0,'#34333b,#2a2930,#7d7f88',''],['line','Line',0,'#2a2c35,#22242c,#6f7480',P(FRAME)],
  ['suits','Four suits',wins(25),'#3a3f4d,#232733,#c9d3ea','S'],
  ['lattice','Lattice',best(6,'a full house or better'),'#7a1f2c,#470f1a,#f3b9a6',rep(16,i=>P(`M${i*12-90} 86L${i*12-4} -4M${i*12-4} 86L${i*12-90} -4`,'m'))+P(FRAME,'b')]],
f:[ // faces: two colours of the card, then spades, hearts, diamonds, clubs. The first one takes the colour of the table for your own cards.
  ['dark','Dark',0,'#34333b,#2a2930,#f0f4fc,#f0f4fc,#f0f4fc,#f0f4fc'],
  ['four','Four colors',0,'#34333b,#2a2930,#f0f4fc,#ff7468,#6db3ff,#5fd998'],
  ['red','Two colors',0,'#34333b,#2a2930,#f0f4fc,#ff7468,#ff7468,#f0f4fc'],
  ['paper','Paper',1000,'#ffffff,#f0ede5,#1c1c21,#de3429,#de3429,#1c1c21'],
  ['mint','Mint',2000,'#d3f5e6,#a4dfc6,#0f3a2b,#c22e4b,#c22e4b,#0f3a2b'],
  ['rose','Rose',2000,'#ffdbe3,#ffb3c4,#4b1227,#c50f45,#c50f45,#4b1227'],
  ['neon','Neon',5000,'#0a0b14,#05060c,#5ff2ff,#ff5fd0,#ffe45f,#7dff9a'],
  ['gold','Gold',20000,'#f8e09a,#d2a03c,#3b2904,#96190f,#96190f,#3b2904'],
  ['royal','Royal',best(4,'a straight or better'),'#5a35a3,#331a68,#ffe9ad,#ff9fc4,#ff9fc4,#ffe9ad']],
t:[ // tables: the colours from top to bottom, the box next to your cards (two colours), and its badge
  ['dusk','Dusk',0,'#0a0f18,#12151f 25%,#1a1a22 45%,#261f1e 60%,#30241a 77%,#3b2a18','#44372c,#493a2b,#5d4c38'],
  ['graphite','Graphite',0,'#17181c,#17181c','#25272d,#25272d,#3b3e47'],['pine','Pine',0,'#10201b,#10201b','#1d332b,#1d332b,#33564a'],['navy','Navy',0,'#111a2b,#111a2b','#1e2b43,#1e2b43,#37496c'],
  ['midnight','Midnight',500,'#000000,#05060a 40%,#0b0d14','#1d1f28,#23262f,#383c49'],
  ['felt','Felt',1000,'#06130e,#0c241a 45%,#134030','#1f4a39,#245542,#32705a'],
  ['ocean','Ocean',1500,'#050d1c,#0a2038 45%,#0f4560','#174a63,#1b5670,#2a7391'],
  ['berry','Berry',2000,'#120818,#2a1033 45%,#561a45','#59264e,#672d59,#8a4078'],
  ['ember','Ember',3000,'#120606,#2f0f0c 45%,#7a2c12','#6b3220,#7a3b26,#a1543a'],
  ['aurora','Aurora',6000,'#0a0b24,#14304a 34%,#176357 60%,#452a78','#46387c,#51428c,#7260b4'],
  ['champion','Champion',wins(100),'#050505,#17130a 45%,#5b4310','#5a4620,#6a5327,#8f7338']],
w:[ // when you win a hand: the colours that come down
  ['quiet','None',0,''],['party','Confetti',1500,'#ff7a3d,#7fcf9b,#5ab8ff,#ffc93d,#ff5c8a'],['snow','Snow',2500,'#ffffff,#dcecff,#b9d7ff'],['gold','Gold rain',8000,'#ffd35e,#ffe9a8,#e0a92e,#fff6d8']]};
const TABS=[['l','Layout'],['b','Backs'],['f','Cards'],['t','Tables'],['w','Wins']];
// The layout. The first choice is the one in use until something else is picked.
const LAY=[['p','Players',[['both','Both'],['face','Faces'],['name','Names']]],['a','Amounts',[['cr','Credits'],['bb','Blinds']]],['s','Cards',[['l','Large'],['s','Small']]],['c','Corners',[['r','Round'],['q','Square']]],['m','Movement',[['on','On'],['off','Off']]],['h','Tips',[['on','On'],['off','Off']]]];
const lay=k=>{const l=LAY.find(x=>x[0]==k)[2],v=S().ckl?.[k];return l.some(x=>x[0]==v)?v:l[0][0]},cls=()=>LAY.slice(0,4).map(([k])=>` l${k}-${lay(k)}`).join('');
const get=(k,id)=>L[k].find(x=>x[0]==id)||L[k][0],got=()=>S().ckn||{},earned=x=>Array.isArray(x[2]),id=(k,x)=>k+'.'+x[0];
// The developer's account has everything (users.dev, see README.md).
const has=(k,x)=>!x[2]||!!window.ACCT?.me?.dev||(earned(x)?x[2][1](got())>=x[2][2]:(S().ckown||[]).includes(id(k,x)));
// What is in use. Something that isn't yours (any more) falls back to the free one.
const now=k=>{const x=get(k,S().ck?.[k]);return has(k,x)?x:L[k][0]};
const suits=()=>[0,1,2,3].map(i=>[0,1].map(j=>`<path class="f" transform="translate(${8+j*24} ${2+i*20}) scale(.8)" d="${window.CARDS.PIP[(i+j*2)%4]}"/>`).join('')).join('');
function vars(o={}){const b=(o.b||now('b'))[3].split(','),fx=o.f||now('f'),f=fx[3].split(','),tx=o.t||now('t'),c=tx[3].split(','),m=tx[4].split(','),plain=f[0]==L.f[0][3].split(',')[0];
  return {'--tb':`linear-gradient(${tx[3]})`,'--t1':c[0],'--t2':c[c.length-1].split(' ')[0],'--m1':m[0],'--m2':m[1],'--em':m[2],'--b1':b[0],'--b2':b[1],'--bk':b[2],
    '--f1':f[0],'--f2':f[1],'--o1':plain?m[0]:f[0],'--o2':plain?m[1]:f[1],'--k0':f[2],'--k1':f[3],'--k2':f[4],'--k3':f[5]}}
const css=o=>Object.entries(vars(o)).map(([k,v])=>k+':'+v).join(';');
const back=(x=now('b'),more='')=>`<span class="cd back${more}" role="img" aria-label="A card face down"><svg viewBox="0 0 60 82" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${x[4]=='S'?suits():x[4]}</svg></span>`;
// The page wears the table in use while a card game is open.
function wear(on){const R=document.documentElement,v=vars();for(const k in v)on?R.style.setProperty(k,v[k]):R.style.removeProperty(k);R.toggleAttribute('data-felt',on);K().bars(on?v['--t1']:'',v['--t2'])}
function played(n,win=n>0){const g=S().ckn={...got()};g.n=(g.n||0)+1;if(win){g.x=(g.x||0)+1;g.r=Math.max(g.r||0,n)}K().saveSet()}
// After a hand of poker: count a win, say what it unlocked, and celebrate.
function won(n,kind){if(!n)return;const open=()=>['b','f','t','w'].flatMap(k=>L[k].filter(x=>earned(x)&&has(k,x))),was=open(),g=S().ckn={...got()};g.w=(g.w||0)+1;if(kind>(g.k||0))g.k=kind;K().saveSet();
  const x=open().find(x=>!was.includes(x)),w=now('w')[3];if(x||w)window.CARDFX.after(()=>{if(x)K().toast(`Unlocked: ${x[1]}`,'Look',()=>shop(TABS.find(([k])=>L[k].includes(x))[0],x));if(w)K().confetti(w.split(','))})}

// Something with a price that isn't unlocked yet, as a present. Nothing when everything is.
function gift(){const l=['b','f','t','w'].flatMap(k=>L[k].filter(x=>x[2]&&!earned(x)&&!has(k,x)).map(x=>[k,x]));if(!l.length)return null;const [k,x]=l[window.DECK.int(l.length)];S().ckown=[...(S().ckown||[]),id(k,x)];K().saveSet();return Object.assign([...x],{tab:k})}

/* ---------- unlocking ---------- */
const face=(c,cls='')=>`<span class="cd u${c%4} ${cls}"><b>${['A','K','Q','7'][c%4]}</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${window.CARDS.PIP[c%4]}"/></svg></span>`;
// A small piece of the table, as it will look.
function sample(){const f=window.CARDFX.num,s=(n,a,c,v)=>`<span class="of-p"><span class="of-f">${K().avHTML(n,c,'','',a)}</span><b>${n}</b><span>${f(v)}</span></span>`,b=window.DECK.BOTS;
  return `<div class="dk-v dk-y cards${cls()}" style="${css()}"><div class="of-ps">${b.slice(0,3).map((x,i)=>s(x.name,x.art,x.col,[2400,5150,1900][i])).join('')}</div><div class="cd-l">${face(1)}${face(0)}${face(2)}</div></div>`}
function shop(tab='l',pick){pick=pick&&L[tab].find(x=>x[0]==pick[0]);const U=window.CARDS.ui,w=K().sheet('',{title:'Customize',cls:'dk'});let sel=pick||tab!='l'&&now(tab);
  const art=x=>tab=='b'?back(x):tab=='f'?face(1):tab=='t'?'<i class="dk-t"></i>':`<i class="dk-w">${x[3]?x[3].split(',').slice(0,4).map(c=>`<u style="background:${c}"></u>`).join(''):'<u></u>'}</i>`;
  const need=x=>{const [,f,n]=x[2];return n>1?`${Math.min(f(got()),n)} of ${n}`:'Win it'};
  const tabs=()=>`<div class="seg dk-s" role="group">${TABS.map(([k,l])=>`<button type="button" data-dk="${k}" aria-pressed="${k==tab}">${l}</button>`).join('')}</div>`;
  const row=(k,l,list,v)=>`<div class="pk-o"><span>${l}</span><span class="seg" role="group" aria-label="${l}">${list.map(([x,n])=>`<button type="button" data-dl="${k}.${x}" aria-pressed="${x==v}">${n}</button>`).join('')}</span></div>`;
  const draw=()=>{if(tab=='l'){window.CARDFX.unit(U.table()?.bb||50);w.querySelector('.body').innerHTML=sample()+tabs()+`<div class="dk-o">${LAY.map(([k,l,list])=>row(k,l,list,lay(k))).join('')}${row('fast','Speed',[[2,'Slow'],[0,'Normal'],[1,'Fast']],U.speed())}</div><p class="note">Speed is for tables against the computer.</p>`;return}
    const mine=has(tab,sel),use=now(tab)==sel,c=U.chips(),box=w.querySelector('.dk-g')?.scrollTop||0;
    w.querySelector('.body').innerHTML=`<div class="dk-v cards" style="${css({[tab]:sel})}"><div class="cd-l">${face(1)}${face(0)}${face(2)}${back(tab=='b'?sel:undefined)}</div><span>${num(c)} credits</span></div>
      ${tabs()}
      <div class="dk-g cards">${L[tab].map((x,i)=>`<button type="button" data-di="${i}" aria-pressed="${x==sel}" style="${css({[tab]:x})}">${art(x)}<b>${x[1]}</b><small>${now(tab)==x?'In use':has(tab,x)?'Yours':earned(x)?need(x):num(x[2])}</small></button>`).join('')}</div>
      <button type="button" class="big pri" data-dgo${use||!mine&&(earned(sel)||c<sel[2])?' disabled':''}>${use?`${sel[1]} is in use`:mine?`Use ${sel[1]}`:earned(sel)?sel[2][0]:c<sel[2]?`You need ${num(sel[2]-c)} more credits`:`Unlock ${sel[1]} for ${num(sel[2])}`}</button>`;
    w.querySelector('.dk-g').scrollTop=box};draw();
  w.addEventListener('click',e=>{const b=e.target.closest('[data-dk],[data-di],[data-dgo],[data-dl]');if(!b||b.disabled)return;
    if(b.dataset.dl){const [k,v]=b.dataset.dl.split('.');if(k=='fast')U.speed(+v);else{S().ckl={...S().ckl,[k]:v};K().saveSet()}K().feel('tick');U.again()}
    else if(b.dataset.dk){tab=b.dataset.dk;sel=tab!='l'&&now(tab);K().feel('tick')}
    else if(b.dataset.di){sel=L[tab][+b.dataset.di];K().feel('tick')}
    else{if(!has(tab,sel)){if(earned(sel)||U.chips()<sel[2])return;S().ckown=[...(S().ckown||[]),id(tab,sel)];U.add(-sel[2]);K().feel('earn')}else K().feel('on');
      S().ck={...S().ck,[tab]:sel[0]};K().saveSet();if(tab=='w'&&sel[3])K().confetti(sel[3].split(','));if(window.CARDS.on)wear(true);U.again()}
    draw()})}
window.DECKS={L,lay,cls,back,css,wear,won,played,gift,shop,now,has};
})();
