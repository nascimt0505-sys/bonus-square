/* The app logos to choose from. This is the only place they are drawn: Settings shows them from here, and tools/make-logos.mjs
   makes the Android icons, the web icons and their manifests from the same shapes. Run it after changing one.
   Never remove or rename an id that was released: on Android each is a separate way into the app, and a phone that uses it would lose its icon.
   Drawn around 0,0 on 108 x 108 like an Android icon: phones show the middle 72 and may cut that to a circle, so keep art within 33 of the centre. */
(function(){
'use strict';
const S='M-29 24C-23 36-13 42 1 42C19 42 31 34 31 20C31 5 15 1 0-3C-15-7-28-11-28-23C-28-36-16-43 0-43C12-43 22-38 27-29';// the same S as in hello.js
const box=(w,r)=>{const a=w/2,b=a-r;return `M${-b} ${-a}H${b}A${r} ${r} 0 0 1 ${a} ${-b}V${b}A${r} ${r} 0 0 1 ${b} ${a}H${-b}A${r} ${r} 0 0 1 ${-a} ${b}V${-b}A${r} ${r} 0 0 1 ${-b} ${-a}Z`};
const dot=(x,y,r)=>`M${x-r} ${y}A${r} ${r} 0 1 1 ${x+r} ${y}A${r} ${r} 0 1 1 ${x-r} ${y}Z`;
const fill=(d,c)=>({d,f:c}),line=(d,c,w)=>({d,s:c,w});
// A group: turn, size, place, shapes
const at=(r,k,x,y,...p)=>({r,k,x,y,p});
const tile=(face,ink,edge,r=-8,w=46,x=0,y=0)=>[edge&&at(r,1,x,y+1.8,fill(box(w,w*.21),edge)),at(r,1,x,y,fill(box(w,w*.21),face)),at(r,w*.0076,x,y,line(S,ink,19.5))].filter(Boolean);
const bare=(c,w=20,k=.46)=>at(-8,k,0,0,line(S,c,w));
const wave=(n,len,a)=>{let d=`M${-n*len/2} 0`;for(let i=0;i<n;i++){const x=-n*len/2+i*len,s=i%2?1:-1;d+=`C${x+len*.36} ${s*a} ${x+len*.64} ${s*a} ${x+len} 0`}return d};
// id, name, background (one colour, or top and bottom), art
const LOGOS=[
 ['tile','Classic','#1f4a35',tile('#f4e7ca','#183a2a')],
 ['bare','Just the S','#101416',[bare('#7fcf9b')]],
 ['paper','Paper','#f6efe0',[bare('#1f4a35')]],
 ['midnight','Midnight','#0b0d12',tile('#23262f','#ffc46b')],
 ['sky','Sky',['#5fb4f2','#2f7fd0'],tile('#ffffff','#2a6fb8')],
 ['sunset','Sunset',['#ffb067','#e0527c'],[bare('#fff6ea')]],
 ['retro','Retro','#2a2140',[at(-8,.44,0,0,line(S,'#ff7a59',31),line(S,'#ffd166',19),line(S,'#4fc3b0',8))]],
 ['squiggle','Squiggle','#ff8562',[at(-14,1,0,0,line(wave(3,17.5,16),'#fff3e2',9))]],
 ['board','Board','#234f3c',[...[[0,-1,'#e58a7b'],[0,1,'#e58a7b'],[-1,0,'#86b9dd'],[1,0,'#86b9dd'],[-1,-1,'#2f6a51'],[1,-1,'#2f6a51'],[-1,1,'#2f6a51'],[1,1,'#2f6a51']].map(([x,y,c])=>at(0,1,x*33,y*33,fill(box(30,4),c))),...tile('#f4e7ca','#183a2a','',0,31)]],
 ['stack','Stack','#33254f',[at(17,1,5,-3,fill(box(39,8),'#ff8f70')),at(5,1,2,-1,fill(box(39,8),'#ffd166')),...tile('#fbf3e2','#33254f','',-8,39,-2,2)]],
 ['smile','Smile','#f3b63f',[at(-8,1,0,0,fill(box(46,9.6),'#fff6e3'),fill(dot(-9,-6,3.2),'#3b2a14'),fill(dot(9,-6,3.2),'#3b2a14'),line('M-10 5C-9.500 11-1.500 11 0 6C1.500 11 9.500 11 10 5','#3b2a14',3.4))]],
 ['wood','Wood',['#5a3822','#3f2616'],[at(-8,1,0,1.8,fill(box(46,9.6),'#2a180d')),at(-8,1,0,0,fill(box(46,9.6),'#dcae74'),...[[-16,1.5],[-7,-1.5],[3,1.5],[13,-1.5]].map(([y,b])=>line(`M-22.300 ${y}C-12 ${y+b*2} 8 ${y-b*2} 22.300 ${y+b}`,'#cd9c60',1.1))),at(-8,.35,0,0,line(S,'#4a2c18',19.5))]],
];
const get=id=>LOGOS.find(l=>l[0]==id)||LOGOS[0];
let made=0;
// view is how much to show: 72 is what a phone shows, 108 is everything
function svg(id,view=72){const [,,bg,art]=get(id),g=Array.isArray(bg)?`lg${made++}`:'',h=view/2;
  return `<svg viewBox="${-h} ${-h} ${view} ${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g?`<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="-36" x2="0" y2="36"><stop stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient></defs>`:''}<path d="M-54-54H54V54H-54Z" fill="${g?`url(#${g})`:bg}"/>${art.map(a=>`<g transform="translate(${a.x} ${a.y}) rotate(${a.r}) scale(${a.k})">${a.p.map(p=>`<path d="${p.d}" fill="${p.f||'none'}"${p.s?` stroke="${p.s}" stroke-width="${p.w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`).join('')}</g>`).join('')}</svg>`}

/* Which one is in use. It belongs to this phone, so it doesn't follow an account. Android remembers it itself; a browser keeps it here
   and offers it as the tab's icon and as the icon to install or add to the Home Screen. */
const KEY='ru-logo',D=globalThis.document;
const current=()=>{let id;try{id=globalThis.Android?.logo?.()||localStorage.getItem(KEY)}catch(e){}return get(id)[0]};
function links(id){const f=id=='tile'?'icon-192.png':`logo-${id}-192.png`,set=(r,h)=>D.querySelector(`link[rel="${r}"]`)?.setAttribute('href',h);set('icon',f);set('apple-touch-icon',f);set('manifest',id=='tile'?'manifest.webmanifest':`logo-${id}.webmanifest`)}
function use(id){id=get(id)[0];if(globalThis.Android?.setLogo)return Android.setLogo(id);try{localStorage.setItem(KEY,id)}catch(e){}links(id)}
if(D&&!globalThis.Android&&current()!='tile')links(current());
globalThis.LOGO={LOGOS,get,svg,current,use};
})();
