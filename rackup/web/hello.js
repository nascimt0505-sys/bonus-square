/* The opening: one thin line comes in, turns into the S of the logo and the tile appears behind it. A second and a half; a touch skips it.
   tristan found an earlier one with more colours and bounce tacky, so keep it calm.
   index.html decides whether it plays (before anything is drawn, so the app never flashes up first) and app.js starts it.
   HELLO.wander() is the Easter egg: squiggles crossing whatever is on the screen. */
(function(){
'use strict';
const D=document,R=D.documentElement,NS='http://www.w3.org/2000/svg',smooth=t=>t*t*t*(t*(6*t-15)+10),rgb=c=>{const x=D.createElement('canvas').getContext('2d');x.fillStyle=c.trim()||'#7fcf9b';x.fillRect(0,0,1,1);return [...x.getImageData(0,0,1,1).data].slice(0,3)},clamp=t=>Math.max(0,Math.min(1,t));
const mk=(n,a,to)=>{const e=D.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);to?.append(e);return e};
// The S of the logo, drawn from its lower end, around 0,0
const S='C-23 36-13 42 1 42C19 42 31 34 31 20C31 5 15 1 0-3C-15-7-28-11-28-23C-28-36-16-43 0-43C12-43 22-38 27-29';
// A wave from x0 to x1 that ends at height y, on its way down
const wave=(x0,x1,y,amp,len)=>{let d='';for(let x=x0;x<x1;x+=4){const u=(x-x1)/len*2*Math.PI;d+=`${d?'L':'M'}${x.toFixed(1)} ${(y+amp*Math.sin(u)).toFixed(1)}`}return d+`L${x1} ${y}`};
// Shows the part of a path between two distances from its start
const part=(p,a,b)=>p.setAttribute('stroke-dasharray',b-a<.5?'0 99999':`0 ${a.toFixed(1)} ${(b-a).toFixed(1)} 99999`);
const stage=(to,W,H)=>mk('svg',{viewBox:`${-W/2} ${-H/2} ${W} ${H}`,width:W,height:H,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},to);
const PALS=['#ff7a3d','#5ab8ff','#ffc93d'];

function hello(set,done){const box=D.getElementById('hello');let over=false;
  const end=()=>{if(over)return;over=true;removeEventListener('pointerdown',end,true);done?.();box.classList.add('bye');setTimeout(()=>{R.classList.remove('hello');box.remove()},340)};
  if(!R.classList.contains('hello')||!box)return;
  addEventListener('pointerdown',end,true);setTimeout(end,4000);// whatever happens, the app comes up
  const W=box.clientWidth,H=box.clientHeight,svg=stage(box,W,H),z=Math.min(1,W/390),g=mk('g',{transform:`translate(0 ${-H*.04}) rotate(-8) scale(${z})`},svg),x0=-W/2/z-30;
  const tile=mk('g',{opacity:0},g);mk('rect',{x:-62,y:-56,width:124,height:124,rx:33,fill:'#d9c79c'},tile);mk('rect',{x:-62,y:-62,width:124,height:124,rx:33,fill:'#f4e6c8'},tile);
  // The line starts out straight and swells on its way to the S.
  let way='';for(let x=x0;x<-29;x+=3){const k=(x-x0)/(-29-x0);way+=`${way?'L':'M'}${x.toFixed(1)} ${(24+27*k*k*(3-2*k)*Math.sin((x+29)/112*2*Math.PI)).toFixed(2)}`}way+='L-29 24';
  const line=mk('path',{d:way+S},g),L=line.getTotalLength(),bare=mk('path',{d:way},g),A=bare.getTotalLength();bare.remove();part(line,0,0);
  const from=rgb(getComputedStyle(R).getPropertyValue('--acc'))||[127,207,155],to=[23,58,41];
  let t0=0;
  const frame=now=>{if(over)return;const t=(now-t0)/1000,head=smooth(clamp(t/.85))*L,tail=smooth(clamp((t-.16)/.84))*A,k=smooth(clamp((t-.72)/.4));part(line,Math.min(tail,head),head);
    line.setAttribute('stroke-width',5+12*k);line.setAttribute('stroke',`rgb(${from.map((v,i)=>Math.round(v+(to[i]-v)*k))})`);
    tile.setAttribute('opacity',k);tile.setAttribute('transform',`scale(${.94+.06*k})`);
    if(t>1.45)return end();requestAnimationFrame(frame)};
  // Phones take a moment to get their sound going, so both wait for it, but not for long. Browsers stay silent until the first touch.
  FEEL.ready(set.sound?300:0).then(()=>requestAnimationFrame(now=>{t0=now;FEEL.play('hello',0,set);frame(now)}))}

function wander(set){if(D.querySelector('.wander'))return;const box=D.createElement('div');box.className='wander';D.body.append(box);const W=innerWidth,H=innerHeight,svg=stage(box,W,H);
  const l=Array.from({length:7},(_,i)=>{const p=mk('path',{d:wave(-W/2-30,W/2+30,(i-3)*H/8+Math.random()*30-15,14+Math.random()*16,70+Math.random()*60),stroke:[...PALS,'#7fcf9b','#ff5c8a','#a98bff'][i%6],'stroke-width':6+Math.random()*7},svg);if(i%2)p.setAttribute('transform','scale(-1 1)');part(p,0,0);return {p,l:p.getTotalLength(),w:i*.12,n:130+Math.random()*140}});
  FEEL.play('hello',0,set);let t0;const fr=now=>{t0??=now;const t=(now-t0)/1000;l.forEach(e=>{const k=clamp((t-e.w)/1.6)*(e.l+e.n);part(e.p,Math.max(0,k-e.n),Math.min(e.l,k))});if(t<2.5)requestAnimationFrame(fr);else box.remove()};requestAnimationFrame(fr)}
window.HELLO={start:hello,wander};
})();
