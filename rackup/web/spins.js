/* Reels and the prize wheel, played with the same free credits as poker. Everything is decided and saved the moment it starts, so closing the app
   in the middle loses nothing; what moves after that only shows it. The chances below are the ones printed under "?".
   In the settings, so they follow an account: rl = {b: bet, n: paid spins towards the free one, s: what those cost}, wh = {t: last free spin, n: spins since the last gift}. */
(function(){
'use strict';
const K=()=>window.RU.kit,S=()=>window.RU.set,U=()=>window.CARDS.ui,num=n=>n.toLocaleString(),D=window.DECK;
const still=()=>window.DECKS.lay('m')=='off'||document.documentElement.dataset.motion=='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
const g=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const pic=(d,defs='')=>`<svg viewBox="0 0 48 48" aria-hidden="true">${defs?`<defs>${defs}</defs>`:''}${d}</svg>`;
// name, how many of the 15 places on a reel, times the bet for three, for two, and the drawing
const SYM=[
  ['Crown',1,50,5,pic('<path fill="url(#spA)" d="M7 38L4 15l11 8 9-14 9 14 11-8-3 23z"/><path fill="#fff" opacity=".35" d="M7 38l-.8-6h35.600L41 38z"/>',g('spA','#ffe28a','#f0a92e'))],
  ['Star',2,25,2,pic('<path fill="url(#spB)" stroke="url(#spB)" stroke-width="4" stroke-linejoin="round" d="M24 7l5.200 11.200 12.200 1.500-9 8.400 2.300 12.100L24 34.200 13.300 40.200l2.300-12.100-9-8.400 12.200-1.500z"/>',g('spB','#ffa3bd','#f0587f'))],
  ['Gem',3,12,1,pic('<path fill="url(#spC)" d="M14 8h20l9 12-19 22L5 20z"/><path fill="#fff" opacity=".3" d="M14 8h20l-10 12zM5 20h38L24 42z"/>',g('spC','#8fe0ff','#3a8df0'))],
  ['Coin',4,6,1,pic('<circle cx="24" cy="24" r="18" fill="url(#spD)"/><circle cx="24" cy="24" r="11.500" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3"/>',g('spD','#8ff0b0','#2fa866'))],
  ['Tile',5,3,0,pic('<rect x="7" y="7" width="34" height="34" rx="9" fill="url(#spE)"/><path d="M13 27c3.700-8 7.300-8 11 0s7.300 8 11 0" transform="translate(0 -3)" fill="none" stroke="#6b4a22" stroke-width="4" stroke-linecap="round"/>',g('spE','#f6dcae','#d9ae6c'))]];
const PLACES=SYM.flatMap((s,i)=>Array(s[1]).fill(i)),reel=()=>PLACES[D.int(PLACES.length)];
// What three symbols pay, as times the bet, and which of them count.
function pays(r){const c=SYM.map((_,i)=>r.filter(x=>x==i).length),i=c.findIndex(n=>n>1);return i<0?[0,-1]:[c[i]>2?SYM[i][2]:SYM[i][3],i]}
const BETS=[10,25,50,100,250,500,1000,2500,5000,10000,25000,50000,100000],EVERY=5;

const COIN='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/></svg>';
function page(title,html,help){const w=K().sheet(html,{title,cls:'sp'}),h=w.querySelector('.dhead');h.querySelector('.x').insertAdjacentHTML('beforebegin','<span class="sp-c" aria-live="off"></span><button type="button" class="x sp-q" aria-label="How it works">?</button>');
  h.querySelector('.sp-q').addEventListener('click',()=>K().sheet(`<div class="rules">${help()}</div>`,{title}));w.purse=n=>w.querySelector('.sp-c').innerHTML=COIN+num(n);w.purse(U().chips());return w}
const bar=(n,of)=>`<div class="sp-b"><i style="width:${n/of*100}%"></i></div>`;
const done=()=>{const v=document.getElementById('vPuzzles');if(!v.hidden&&!v.contains(document.activeElement))window.PUZ.render()};

/* ---------- reels ---------- */
function reels(){const my=()=>({b:50,n:0,s:0,...S().rl}),cell=i=>`<span>${SYM[i][4]}</span>`;let face=[2,0,3],busy=false,won=0,hit=-1;
  const w=page('Reels',`<div class="sp-w"><div class="sp-f">${face.map(i=>`<div class="sp-r"><div>${cell((i+1)%5)+cell(i)+cell((i+4)%5)}</div></div>`).join('')}</div><b class="sp-t" aria-live="polite"></b></div><div class="sp-p"></div>`,
    ()=>`<p class="lead">Match two or three of the same on the middle line.</p><table class="sp-o"><tr><th></th><th>Three</th><th>Two</th></tr>${SYM.map(s=>`<tr><td>${s[4]}${s[0]}</td><td>x${s[2]}</td><td>${s[3]?'x'+s[3]:'–'}</td></tr>`).join('')}</table><p class="note">The numbers are how many times your bet you get back. About 4 in 10 spins pay something. After every ${EVERY} spins the next one is free, at your average bet. Over a long time you get back about 96% of what you bet.</p>`);
  const cols=[...w.querySelectorAll('.sp-r>div')],tag=w.querySelector('.sp-t'),pad=w.querySelector('.sp-p');
  const fit=b=>{const c=U().chips(),l=BETS.filter(x=>x<=c);return l.includes(b)?b:l.length?l.reduce((a,x)=>x<=b?x:a,l[0]):BETS[0]};
  function draw(){const m=my(),b=fit(m.b),free=m.n>=EVERY,at=BETS.indexOf(b),c=U().chips(),no=!free&&c<BETS[0];tag.textContent=busy?'':won?'+'+num(won):'';tag.classList.toggle('on',!busy&&won>0);
    cols.forEach((x,i)=>x.classList.toggle('no',!busy&&hit>=0&&face[i]!=hit));if(!busy)w.purse(c);
    pad.innerHTML=`<div class="sp-m"><button type="button" class="glass" data-b="-1" aria-label="Lower the bet"${busy||free||at<1?' disabled':''}>−</button><span>Bet <b>${num(free?Math.round(m.s/EVERY):b)}</b></span><button type="button" class="glass" data-b="1" aria-label="Raise the bet"${busy||free||!(BETS[at+1]<=c)?' disabled':''}>+</button></div>
      <button type="button" class="big pri" data-spin${busy||no?' disabled':''}>${no?'Out of credits':free?'Free spin':'Spin'}</button><p class="note">${free?'This one is <b>free</b>':`${EVERY-m.n} more for a <b>free spin</b>`}</p>${bar(m.n,EVERY)}`}
  function spin(){const m=my(),free=m.n>=EVERY,b=free?Math.round(m.s/EVERY):fit(m.b);if(busy||!free&&U().chips()<b)return;
    const r=[reel(),reel(),reel()],[x,i]=pays(r);won=Math.floor(b*x);hit=x?i:-1;S().rl=free?{b:m.b,n:0,s:0}:{b,n:m.n+1,s:m.s+b};const before=U().chips()-(free?0:b);U().add(won-(free?0:b))||K().saveSet();
    busy=true;K().feel('press');draw();w.purse(before);const quick=still();let last=0;
    cols.forEach((el,k)=>{const n=quick?3:14+k*7,strip=[reel(),r[k],...Array(n-3).fill(0).map(reel),(face[k]+1)%5,face[k],(face[k]+4)%5];el.classList.remove('no');el.innerHTML=strip.slice(0,quick?3:undefined).map(cell).join('');
      if(quick)return;const ms=850+k*380;last=ms;el.animate([{transform:`translateY(${-(strip.length-3)/strip.length*100}%)`},{transform:'translateY(0)'}],{duration:ms,easing:'cubic-bezier(.25,.6,.25,1)'});setTimeout(()=>w.isConnected&&K().feel('place'),ms-90)});
    face=r;setTimeout(()=>{busy=false;if(!w.isConnected)return done();draw();if(won)K().feel(x>=12?'solved':x>1?'earn':'add')},last+(quick?0:80))}
  w.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled){const m=my();S().rl={...m,b:BETS[BETS.indexOf(fit(m.b))+ +b.dataset.b]||BETS[0]};K().saveSet();K().feel('tick');won=0;hit=-1;draw();pad.querySelector(`[data-b="${b.dataset.b}"]`)?.focus({preventScroll:true})}else if(e.target.closest('[data-spin]'))spin()});
  w.onclose=done;draw()}

/* ---------- the wheel ---------- */
// what, how often in 1,000. A number is credits; the order is the order on the wheel.
const WHEEL=[['?',90],[100,220],[500,100],[250,160],['gift',15],[100,220],[1000,35],[250,160]],SURPRISE=[50,200,500,2000],HOUR=3600e3,COST=400,SURE=25,INSTEAD=1500;
const GIFT='<g fill="none" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="M-9-2h18v11H-9zM-11-7h22v5h-22zM0-7V9M0-7c-3-6-9-5-7-1 1 1 4 1 7 1zm0 0c3-6 9-5 7-1-1 1-4 1-7 1z"/></g>',COL={'?':'#c9b8ff',gift:'#ffd35e',100:'#7fcf9b',250:'#5ab8ff',500:'#ff9d5c',1000:'#ff7d9c'};
const wait=()=>{const t=S().wh?.t||0,n=Date.now();return t>n?0:Math.max(0,t+HOUR-n)};
function wheel(){const my=()=>({t:0,n:0,...S().wh});let busy=false,skip=false,say='',angle=0;
  const at=(r,a)=>{a=(a-90)*Math.PI/180;return `${(r*Math.cos(a)).toFixed(1)} ${(r*Math.sin(a)).toFixed(1)}`},slice=i=>`<path d="M${at(56,i*45-18)}L${at(136,i*45-20.500)}A136 136 0 0 1 ${at(136,i*45+20.500)}L${at(56,i*45+18)}A56 56 0 0 0 ${at(56,i*45-18)}z"/>`;
  const w=page('Prize wheel',`<div class="sp-h"><svg viewBox="-150 -160 300 310" role="img" aria-label="A wheel with eight prizes"><circle r="147" class="o"/><circle r="141" class="q"/><g class="sp-g">${WHEEL.map((_,i)=>slice(i)).join('')}${WHEEL.map(([p],i)=>`<g transform="rotate(${i*45}) translate(0 -101)" style="--c:${COL[p]}">${p=='gift'?GIFT:`<text y="8" style="font-size:${p=='?'?34:20}px">${p=='?'?'?':num(p)}</text>`}</g>`).join('')}</g><path class="k" d="M-20-157a150 150 0 0 1 40 0L3-130a4 4 0 0 1-6 0z"/></svg><b class="sp-s" aria-live="polite"></b></div><div class="sp-p"></div>`,
    ()=>`<p class="lead">One free spin every hour. Extra spins cost ${num(COST)} credits.</p><table class="sp-o"><tr><th>Prize</th><th>Chance</th></tr>${[['1,000 credits',35],['500 credits',100],['250 credits',320],['100 credits',440],[`Surprise: ${SURPRISE.map(num).join(', ')} credits`,90],['Gift',15]].map(([l,c])=>`<tr><td>${l}</td><td>${c/10}%</td></tr>`).join('')}</table><p class="note">A gift is a card back, card style, table or win effect you don't have yet. If you have them all, it is ${num(INSTEAD)} credits. If ${SURE-1} spins in a row bring no gift, the next one always does.</p>`);
  const ring=w.querySelector('.sp-g'),mid=w.querySelector('.sp-s'),pad=w.querySelector('.sp-p');
  function draw(){const m=my(),ms=wait(),c=U().chips();mid.innerHTML=busy?'':say;if(!busy)w.purse(c);
    pad.innerHTML=`<div class="sp-2"><button type="button" class="${ms?'glass':'pri'}" data-go="free"${busy||ms?' disabled':''}><span>Free spin</span><small id="spW">${ms?left(ms):'Ready'}</small></button><button type="button" class="glass" data-go="pay"${busy||c<COST?' disabled':''}><span>Spin again</span><small>${num(COST)} credits</small></button></div><p class="note">${SURE-m.n>1?`${SURE-m.n} more spins for a sure <b>gift</b>`:'The next spin is a sure <b>gift</b>'}</p>${bar(m.n,SURE)}`}
  const left=ms=>{const s=Math.ceil(ms/1000);return `${s/60|0}:${String(s%60).padStart(2,'0')}`};
  function go(free){const m=my();if(busy||(free?wait():U().chips()<COST))return;let i=WHEEL.findIndex(x=>x[0]=='gift');if(m.n<SURE-1){let r=D.int(1000);i=WHEEL.findIndex(x=>(r-=x[1])<0)}
    const p=WHEEL[i][0],before=U().chips()-(free?0:COST),gift=p=='gift'&&window.DECKS.gift(),n=p=='gift'?gift?0:INSTEAD:p=='?'?SURPRISE[D.int(SURPRISE.length)]:p;
    S().wh={t:free?Date.now():m.t,n:p=='gift'?0:m.n+1};U().add(n-(free?0:COST));K().saveSet();busy=true;skip=still();K().feel('press');draw();w.purse(before);
    // It ends a little off the middle of the slice, and never on a line.
    const from=angle,to=Math.ceil(from/360)*360+1440-i*45+(D.int(25)-12),t0=performance.now(),long=4200;let notch=Math.floor(from/45),heard=0;
    (function step(t){if(!w.isConnected)return;const k=skip?1:Math.min(1,(t-t0)/long),a=from+(to-from)*(1-(1-k)**3.200);ring.setAttribute('transform',`rotate(${a.toFixed(2)})`);const x=Math.floor((a+22.500)/45);if(x!=notch){notch=x;if(t-heard>55&&k<1){heard=t;K().feel('tick')}}
      if(k<1)return requestAnimationFrame(step);angle=to%360;busy=false;say=gift?`${gift[1]}<small>is yours now</small>`:`+${num(n)}<small>credits</small>`;draw();K().feel(gift||n>=1000?'solved':'earn');
      if(gift)K().toast(`Unlocked: ${gift[1]}`,'Look',()=>window.DECKS.shop(gift.tab,gift))})(t0)}
  w.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&!b.disabled)go(b.dataset.go=='free');else if(busy&&e.target.closest('.sp-h'))skip=true});
  const clock=setInterval(()=>{if(!w.isConnected)return clearInterval(clock);const ms=wait(),el=w.querySelector('#spW');if(busy||!el)return;if(ms)el.textContent=left(ms);else if(el.textContent!='Ready')draw()},1000);
  w.onclose=()=>{clearInterval(clock);done()};draw()}

window.SPINS={open:k=>k=='reels'?reels():wheel(),ready:()=>!wait(),SYM,PLACES,pays,WHEEL,EVERY};
})();
