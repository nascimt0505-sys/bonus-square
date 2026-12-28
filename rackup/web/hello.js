/* The opening: a squiggle wriggles in, curls up into the S of the logo and the name bounces up under it. About two seconds; a touch skips it.
   index.html decides whether it plays (before anything is drawn, so the app never flashes up first) and app.js starts it.
   HELLO.wander() is the Easter egg: squiggles crossing whatever is on the screen. */
(function(){
'use strict';
const D=document,R=D.documentElement,NS='http://www.w3.org/2000/svg',ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2,clamp=t=>Math.max(0,Math.min(1,t));
const mk=(n,a,to)=>{const e=D.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);to?.append(e);return e};
// The S of the logo, drawn from its lower end, around 0,0
const S='C-23 36-13 42 1 42C19 42 31 34 31 20C31 5 15 1 0-3C-15-7-28-11-28-23C-28-36-16-43 0-43C12-43 22-38 27-29';
// A wave from x0 to x1 that ends at height y, on its way down
const wave=(x0,x1,y,amp,len)=>{let d='';for(let x=x0;x<x1;x+=4){const u=(x-x1)/len*2*Math.PI;d+=`${d?'L':'M'}${x.toFixed(1)} ${(y+amp*Math.sin(u)).toFixed(1)}`}return d+`L${x1} ${y}`};
// Shows the part of a path between two distances from its start
const part=(p,a,b)=>p.setAttribute('stroke-dasharray',b-a<.5?'0 99999':`0 ${a.toFixed(1)} ${(b-a).toFixed(1)} 99999`);
const stage=(to,W,H)=>mk('svg',{viewBox:`${-W/2} ${-H/2} ${W} ${H}`,width:W,height:H,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},to);
const PALS=['#ff7a3d','#5ab8ff','#ffc93d'];

function hello(set,app,done){const box=D.getElementById('hello');let over=false;
  const end=()=>{if(over)return;over=true;removeEventListener('pointerdown',end,true);done?.();box.classList.add('bye');setTimeout(()=>{R.classList.remove('hello');box.remove()},260)};
  if(!R.classList.contains('hello')||!box)return;
  addEventListener('pointerdown',end,true);setTimeout(end,4500);// whatever happens, the app comes up
  const W=box.clientWidth,H=box.clientHeight,svg=stage(box,W,H),z=Math.min(1.25,W/330),g=mk('g',{transform:`translate(0 -34) scale(${z})`},svg),x0=-W/2/z-40;
  const extra=PALS.map((c,i)=>{const p=mk('path',{d:wave(x0,-x0,[-150,120,205][i],[20,24,16][i],[92,120,80][i]),stroke:c,'stroke-width':[7,9,6][i],opacity:.85},g);return {p,l:p.getTotalLength()}});
  const tile=mk('g',{},g);mk('rect',{x:-62,y:-55,width:124,height:124,rx:33,fill:'#d9c79c'},tile);mk('rect',{x:-62,y:-62,width:124,height:124,rx:33,fill:'#f4e6c8'},tile);
  const way=wave(x0,-29,24,30,104),snake=mk('path',{d:way+S,'stroke-width':17},g),L=snake.getTotalLength(),bare=mk('path',{d:way},g),A=bare.getTotalLength();bare.remove();
  extra.forEach(e=>part(e.p,0,0));part(snake,0,0);tile.setAttribute('transform','scale(0)');
  const name=D.createElement('b');name.className='hi-n';name.style.top=H/2-34+z*88+'px';[...app].forEach((c,i)=>{const s=D.createElement('i');s.textContent=c;s.style.setProperty('--i',i);name.append(s)});box.append(name);
  const acc=getComputedStyle(R).getPropertyValue('--acc').trim()||'#7fcf9b';snake.style.stroke=acc;
  let t0=0,named=false;
  const frame=now=>{if(over)return;const t=(now-t0)/1000;
    const head=ease(clamp(t/.85))*L,tail=ease(clamp((t-.2)/.8))*A;part(snake,Math.min(tail,head),head);
    extra.forEach((e,i)=>{const k=clamp((t-i*.09)/1.05);part(e.p,Math.max(0,ease(k)*(e.l+190)-190),Math.min(e.l,ease(k)*(e.l+190)))});
    const q=clamp((t-.8)/.6),pop=q&&1-Math.exp(-7*q)*Math.cos(q*13),lean=-8+(1-q)*14*Math.sin(q*16);
    tile.setAttribute('transform',`rotate(${lean}) scale(${Math.max(0,pop)})`);if(t>.8){snake.style.stroke='#173a29';snake.setAttribute('transform',`rotate(${lean}) scale(${1+.12*Math.sin(q*Math.PI)*(1-q)})`)}
    if(t>.95&&!named){named=true;name.classList.add('go')}
    if(t>2.05)return end();requestAnimationFrame(frame)};
  // Phones take a moment to get their sound going, so both wait for it, but not for long. Browsers stay silent until the first touch.
  FEEL.ready(set.sound?300:0).then(()=>requestAnimationFrame(now=>{t0=now;FEEL.play('hello',0,set);frame(now)}))}

function wander(set){if(D.querySelector('.wander'))return;const box=D.createElement('div');box.className='wander';D.body.append(box);const W=innerWidth,H=innerHeight,svg=stage(box,W,H);
  const l=Array.from({length:7},(_,i)=>{const p=mk('path',{d:wave(-W/2-30,W/2+30,(i-3)*H/8+Math.random()*30-15,14+Math.random()*16,70+Math.random()*60),stroke:[...PALS,'#7fcf9b','#ff5c8a','#a98bff'][i%6],'stroke-width':6+Math.random()*7},svg);if(i%2)p.setAttribute('transform','scale(-1 1)');part(p,0,0);return {p,l:p.getTotalLength(),w:i*.12,n:130+Math.random()*140}});
  FEEL.play('hello',0,set);let t0;const fr=now=>{t0??=now;const t=(now-t0)/1000;l.forEach(e=>{const k=clamp((t-e.w)/1.6)*(e.l+e.n);part(e.p,Math.max(0,k-e.n),Math.min(e.l,k))});if(t<2.5)requestAnimationFrame(fr);else box.remove()};requestAnimationFrame(fr)}
window.HELLO={start:hello,wander};
})();
