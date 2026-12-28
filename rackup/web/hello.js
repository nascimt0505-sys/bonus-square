/* The opening: a line turns into the S of the logo. A second and a half; a touch skips it. Just the S, without its tile, as tristan asked.
   tristan found an earlier one with more colours and bounce tacky, so keep it calm: one shape, one colour.
   Each sound set draws the S its own way, see WAYS, and hello in feel.js has a tune timed to each.
   index.html decides whether it plays (before anything is drawn, so the app never flashes up first) and app.js starts it.
   HELLO.show() plays it on demand. HELLO.wander() is the Easter egg: squiggles crossing whatever is on the screen. */
(function(){
'use strict';
const D=document,R=D.documentElement,NS='http://www.w3.org/2000/svg',smooth=t=>t*t*t*(t*(6*t-15)+10),clamp=t=>Math.max(0,Math.min(1,t));
const mk=(n,a,to)=>{const e=D.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);to?.append(e);return e};
// The S of the logo, drawn from its lower end, around 0,0
const S='C-23 36-13 42 1 42C19 42 31 34 31 20C31 5 15 1 0-3C-15-7-28-11-28-23C-28-36-16-43 0-43C12-43 22-38 27-29';
// A wave from x0 to x1 that ends at height y, on its way down
const wave=(x0,x1,y,amp,len)=>{let d='';for(let x=x0;x<x1;x+=4){const u=(x-x1)/len*2*Math.PI;d+=`${d?'L':'M'}${x.toFixed(1)} ${(y+amp*Math.sin(u)).toFixed(1)}`}return d+`L${x1} ${y}`};
// Shows the part of a path between two distances from its start
const part=(p,a,b)=>p.setAttribute('stroke-dasharray',b-a<.5?'0 99999':`0 ${a.toFixed(1)} ${(b-a).toFixed(1)} 99999`);
const stage=(to,W,H)=>mk('svg',{viewBox:`${-W/2} ${-H/2} ${W} ${H}`,width:W,height:H,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'},to);
const PALS=['#ff7a3d','#5ab8ff','#ffc93d'];

// Each way gets the group to draw in and how far the screen reaches to each side, and gives back a function of the time in seconds. All are done by 1.1.
const START='M-29 24',path=(g,d,w)=>mk('path',{d,'stroke-width':w},g);
const WAYS={
  // a thin line comes in, straight at first, and swells on its way to the S
  wood(g,far){let way='';for(let x=-far;x<-29;x+=3){const k=(x+far)/(far-29);way+=`${way?'L':'M'}${x.toFixed(1)} ${(24+27*k*k*(3-2*k)*Math.sin((x+29)/112*2*Math.PI)).toFixed(2)}`}way+='L-29 24';
    const bare=path(g,way,5),A=bare.getTotalLength();bare.remove();const p=path(g,way+S,5),L=p.getTotalLength();
    return t=>{const head=smooth(clamp(t/.85))*L;part(p,Math.min(smooth(clamp((t-.16)/.84))*A,head),head);p.setAttribute('stroke-width',5+12*smooth(clamp((t-.72)/.4)))}},
  // the same line, and the finished S rings
  chime(g,far){const draw=WAYS.wood(g,far),l=[0,.17].map(w=>({w,p:path(g,START+S,2)}));
    return t=>{draw(t);l.forEach(({w,p})=>{const k=clamp((t-.8-w)/.65);p.setAttribute('opacity',k?.5*(1-k)**1.5:0);p.setAttribute('transform',`scale(${1+.75*(1-(1-k)**2)})`)})}},
  // a full, soft S fades up as it is drawn
  felt(g){const p=path(g,START+S,17),L=p.getTotalLength();return t=>{const k=smooth(clamp(t/1.05));part(p,0,L*Math.min(1,.12+k));p.setAttribute('opacity',k);p.setAttribute('transform',`translate(0 ${10*(1-k)})`)}},
  // beads float up one after another and melt together
  bubble(g){const p=path(g,START+S,17),L=p.getTotalLength(),n=8,gap=L/n,l=Array.from({length:n+1},(_,i)=>{const q=p.getPointAtLength(i*gap);return {q,c:mk('circle',{fill:'var(--acc)',stroke:'none'},g)}});
    return t=>{const m=smooth(clamp((t-.76)/.34));l.forEach(({q,c},i)=>{const k=smooth(clamp((t-i*.06)/.36));c.setAttribute('cx',q.x);c.setAttribute('cy',q.y+46*(1-k));c.setAttribute('r',8.5*k);c.setAttribute('opacity',k)});
      if(m>=1)p.removeAttribute('stroke-dasharray');else p.setAttribute('stroke-dasharray',`${gap*m} ${gap*(1-m)}`);p.setAttribute('opacity',m?1:0)}},
  // five keystrokes
  type(g){const p=path(g,START+S,17),L=p.getTotalLength();return t=>{const at=t-.1,n=at<0?0:Math.min(5,1+Math.floor(at/.15)),since=at-(n-1)*.15;part(p,0,n?L*n/5:0);p.setAttribute('transform',`translate(0 ${n&&since<.07?2:0})`)}},
  // square by square
  retro(g){const l=[[0,6],[1,6],[2,6],[3,6],[4,5],[4,4],[3,3],[2,3],[1,3],[0,2],[0,1],[1,0],[2,0],[3,0],[4,0]].map(([x,y])=>mk('rect',{x:x*15-37,y:y*15-52,width:14,height:14,fill:'var(--acc)',stroke:'none','shape-rendering':'crispEdges'},g));
    g.setAttribute('data-flat','');return t=>l.forEach((r,i)=>r.setAttribute('opacity',t>=.06+i*.052?1:0))},
  // a string is plucked, and as it comes to rest it curls up
  pluck(g,far){const s=path(g,START+S,4),L=s.getTotalLength(),n=72,to=Array.from({length:n+1},(_,i)=>s.getPointAtLength(L*i/n));
    return t=>{const k=smooth(clamp((t-.3)/.7)),v=13*Math.exp(-4.5*t)*Math.cos(t*44)*Math.min(1,t/.03);s.setAttribute('d',to.map((q,i)=>{const u=i/n;return `${i?'L':'M'}${((2*u-1)*far*(1-k)+q.x*k).toFixed(1)} ${(q.y*k+v*Math.sin(Math.PI*u)).toFixed(2)}`}).join(''));s.setAttribute('stroke-width',4+13*smooth(clamp((t-.6)/.45)))}}};

function run(box,set,done){let over=false;
  const end=()=>{if(over)return;over=true;removeEventListener('pointerdown',end,true);done?.();box.classList.add('bye');setTimeout(()=>{R.classList.remove('hello');box.remove()},340)};
  addEventListener('pointerdown',end,true);setTimeout(end,4000);// whatever happens, the app comes up
  const W=box.clientWidth,H=box.clientHeight,z=Math.min(1.2,W/325),g=mk('g',{},stage(box,W,H));g.style.stroke='var(--acc)';
  const draw=(WAYS[FEEL.packOf('hello',set)]||WAYS.wood)(g,W/2/z+30);g.setAttribute('transform',`translate(0 ${-H*.04}) rotate(${g.hasAttribute('data-flat')?0:-8}) scale(${z})`);draw(0);
  let t0=0;const frame=now=>{if(over)return;const t=(now-t0)/1000;draw(t);if(t>1.45)return end();requestAnimationFrame(frame)};
  // Phones take a moment to get their sound going, so both wait for it, but not for long. Browsers stay silent until the first touch.
  FEEL.ready(set.sound?300:0).then(()=>requestAnimationFrame(now=>{t0=now;FEEL.play('hello',0,set);frame(now)}))}
function start(set,done){const box=D.getElementById('hello');if(box&&R.classList.contains('hello'))run(box,set,done)}
function show(set){D.getElementById('hello')?.remove();const box=D.createElement('div');box.id='hello';box.setAttribute('aria-hidden','true');D.body.prepend(box);R.classList.add('hello');run(box,set)}

function wander(set){if(D.querySelector('.wander'))return;const box=D.createElement('div');box.className='wander';D.body.append(box);const W=innerWidth,H=innerHeight,svg=stage(box,W,H);
  const l=Array.from({length:7},(_,i)=>{const p=mk('path',{d:wave(-W/2-30,W/2+30,(i-3)*H/8+Math.random()*30-15,14+Math.random()*16,70+Math.random()*60),stroke:[...PALS,'#7fcf9b','#ff5c8a','#a98bff'][i%6],'stroke-width':6+Math.random()*7},svg);if(i%2)p.setAttribute('transform','scale(-1 1)');part(p,0,0);return {p,l:p.getTotalLength(),w:i*.12,n:130+Math.random()*140}});
  FEEL.play('hello',0,set);let t0;const fr=now=>{t0??=now;const t=(now-t0)/1000;l.forEach(e=>{const k=clamp((t-e.w)/1.6)*(e.l+e.n);part(e.p,Math.max(0,k-e.n),Math.min(e.l,k))});if(t<2.5)requestAnimationFrame(fr);else box.remove()};requestAnimationFrame(fr)}
window.HELLO={start,show,wander};
})();
