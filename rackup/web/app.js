/* Sqiggle: a score keeper for Scrabble nights with friends.
   To rename the app, change APP here, the two names in index.html, manifest.webmanifest and android strings.xml. */
(function(){
'use strict';
const APP='Sqiggle',VERSION='3.56';
const WEB_URL='https://sqiggle.vercel.app/',OLD_HOST='rack-up-friends.vercel.app',PAST_HOSTS=['scrabbler-app.vercel.app','playsquiggle.vercel.app','sqiggler.vercel.app'];  // used in invites sent from the Android app
const MIN_PLAYERS=2,MAX_PLAYERS=4;
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const R=document.documentElement;
const now=()=>Date.now();
const uid=p=>p+now().toString(36)+Math.random().toString(36).slice(2,6);

const IC={
  home:'<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="14" width="6.5" height="6" rx="1.8"/><rect x="13.5" y="14" width="6.5" height="6" rx="1.8"/>',
  words:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 16l3-8 3 8M10.2 13h3.6"/>',
  pick:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4"/><circle cx="12" cy="12" r="3"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  photo:'<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  logo:'<rect x="4" y="4" width="16" height="16" rx="4.500"/><path d="M14.800 9.300c-.5-.8-1.500-1.300-2.800-1.300-1.600 0-2.700.8-2.700 2 0 2.800 5.600 1.200 5.600 4 0 1.300-1.200 2-2.900 2-1.300 0-2.400-.5-2.900-1.400"/>',
  look:'<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5-1-1.7-1-2.8 0-.9.7-1.7 1.7-1.7H17a4 4 0 0 0 4-4C21 6.2 17 3 12 3z"/><circle cx="8" cy="10" r=".8"/><circle cx="12.5" cy="7.5" r=".8"/><circle cx="16.5" cy="10" r=".8"/>',
  type:'<path d="M4 18L9 6l5 12M5.7 14h6.6"/><path d="M20 18v-6M20 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',tick:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  screen:'<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9 7h6M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01M15 17h.01"/>',
  games:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  keys:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M7 10h.01M10.300 10h.01M13.700 10h.01M17 10h.01M8.500 14.200h7"/>',
  house:'<path d="M12 7v5l3 2"/><circle cx="12" cy="12" r="8.5"/>',
  sound:'<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  buzz:'<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4.5 9v6M19.5 9v6M2 11v2M22 11v2"/>',
  bell:'<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20a2.200 2.200 0 0 0 4 0"/>'};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const PAL=['#ff7a3d','#5ab8ff','#b6f36b','#ff5c8a','#ffc93d','#a98bff','#4de0c2','#ff9f6b','#7ef0ff','#f5a3ff','#f04f4f','#3fbf6b','#6f8cff','#c96be0','#e2c9a0','#9fb0c3'];
const EMOJI=['','🦊','🐼','🐯','🦁','🐸','🐙','🦄','🐝','🐳','🦉','🐢','🐧','🐨','🦖','🐶','🐱','🐰','🌵','🍀','🌻','🔥','⭐','🌙','🎲','👑','🚀','🎸','🍕','🍩','☕','⚡','💎','🧠','👻','🤖'];
const ACCENTS=[['sage','#7fcf9b','#c8efd3'],['ember','#ff7a3d','#ffb35c'],['rose','#ff5c8a','#ffb08a'],['violet','#a98bff','#ffa8e6'],['sky','#5ab8ff','#a5e4ff'],['mint','#4de0c2','#b6ffd9'],['lime','#b6f36b','#e9ff8f'],['gold','#ffc93d','#fff0a0']];

// each theme has a dark and a light version: [name, dark page, dark panels, light page]
// The first nine are gradients. They add the colours from top to bottom, dark then light, and get see-through tiles (data-bg in app.css).
const THEMES={dusk:['Dusk','#0b0f19','#1d1c24','#e6edf7',['#0b0f19','#14161f 32%','#1f1d23 52%','#30251b 74%','#3d2b17'],['#e6edf7','#efeef2 45%','#f8ead9']],
  lagoon:['Lagoon','#0a0d1d','#17202a','#e7e9f9',['#0a0d1d','#101a2a 34%','#132a33 60%','#17403c'],['#e7e9f9','#e4eff4 48%','#d6efe4']],
  orchid:['Orchid','#0c0e1c','#231b2a','#e8ecfa',['#0c0e1c','#1a172b 34%','#2f1d35 62%','#4a2333'],['#e8ecfa','#f1e8f5 50%','#fbe2e2']],
  aurora:['Aurora','#071018','#12232a','#e3eef8',['#071018','#0b1c25 34%','#10302f 62%','#234430'],['#e3eef8','#e0f3ee 48%','#ecf5d8']],
  tide:['Tide','#070c16','#101f33','#e8eaf8',['#070c16','#0b1a2e 36%','#102c49 66%','#1a4360'],['#e8eaf8','#dfeafa 48%','#d5eef6']],
  nebula:['Nebula','#090a1a','#1e1838','#e6ebfb',['#090a1a','#171432 36%','#291b4b 66%','#402759'],['#e6ebfb','#ebe5fb 50%','#f6e2f4']],
  sunset:['Sunset','#0f1026','#2c1e36','#e9e8fa',['#0f1026','#291b3b 36%','#482839 66%','#5b3727'],['#e9e8fa','#f8e4ee 48%','#fdebcd']],
  ember:['Ember','#100b11','#29171b','#f1eaf1',['#100b11','#22121a 36%','#3b1c1c 66%','#55301a'],['#f1eaf1','#fae6e2 48%','#fce6c8']],
  mist:['Mist','#0d0f12','#1f2329','#f4f5f7',['#0d0f12','#191c21 36%','#272c33 66%','#383f48'],['#f4f5f7','#e9edf1 48%','#dde4ea']],
  get own(){return ownTheme()},
  classic:['Classic','#08080a','#121215','#f3f1ee'],graphite:['Graphite','#17181b','#222428','#fafafb'],forest:['Forest','#0b1a13','#14271d','#e6efe6'],navy:['Navy','#0b1426','#15213a','#e5edf6'],plum:['Plum','#1a0f21','#291a32','#f7e9ee'],walnut:['Walnut','#1d130c','#2c1f15','#f2e6d0'],
  ocean:['Ocean','#06191e','#0d2830','#deeff1'],cherry:['Cherry','#1e0a0f','#30141b','#f8e5e3'],honey:['Honey','#1a1404','#2b220d','#faefcd'],midnight:['Midnight','#000000','#0e0e11','#ffffff']};// these four come with looks that are earned
const FONTS=[['modern','Modern'],['round','Rounded'],['mono','Typewriter']];
// one-tap looks: each sets several of the options below it
const LOOKS=[
  ['Dusk',{theme:'dusk',accent:'sage',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Lagoon',{theme:'lagoon',accent:'mint',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Orchid',{theme:'orchid',accent:'rose',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Aurora',{theme:'aurora',accent:'lime',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Tide',{theme:'tide',accent:'sky',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Nebula',{theme:'nebula',accent:'violet',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Sunset',{theme:'sunset',accent:'gold',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Ember',{theme:'ember',accent:'ember',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Mist',{theme:'mist',accent:'sage',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Classic',{theme:'classic',accent:'sage',font:'modern',numw:'light',corner:'soft',card:'line'}],
  ['Board',{theme:'walnut',accent:'gold',font:'round',numw:'bold',corner:'soft',card:'fill'}],
  ['Night',{theme:'navy',accent:'sky',font:'modern',numw:'light',corner:'round',card:'line'}],
  ['Candy',{theme:'plum',accent:'rose',font:'round',numw:'bold',corner:'round',card:'fill'}],
  ['Garden',{theme:'forest',accent:'lime',font:'modern',numw:'bold',corner:'soft',card:'line'}],
  ['Typewriter',{theme:'graphite',accent:'ember',font:'mono',numw:'light',corner:'square',card:'line'}],
  // earned on the profile page; the last word is the id in art.js
  ['Ocean',{theme:'ocean',accent:'mint',font:'modern',numw:'light',corner:'round',card:'fill'},'ocean'],
  ['Cherry',{theme:'cherry',accent:'rose',font:'modern',numw:'bold',corner:'soft',card:'line'},'cherry'],
  ['Honey',{theme:'honey',accent:'gold',font:'round',numw:'bold',corner:'round',card:'line'},'honey'],
  ['Midnight',{theme:'midnight',accent:'violet',font:'modern',numw:'light',corner:'soft',card:'line'},'midnight']];
// "Your own" gradient: two hues and a strength. Lightness is fixed, so text stays easy to read on any colour.
function hex(h,s,l){const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+f(0)+f(8)+f(4)}
function ownTheme(){const a=Math.abs(int(set.g1))%360,b=Math.abs(int(set.g2))%360,k={soft:.2,mid:.42,rich:.62}[set.grich]??.42;
  // Yellows and greens look brighter than blues at the same lightness, so they are darkened until pale text is easy to read on them.
  const bright=c=>[1,3,5].reduce((t,i,n)=>t+[.2126,.7152,.0722][n]*(parseInt(c.slice(i,i+2),16)/255)**2.2,0);
  const deep=(h,l,top)=>{while(bright(hex(h,k,l))>top)l-=.005;return l};
  return ['Your own',hex(a,k,.065),hex(a,k*.6,.13),hex(a,k,.94),[hex(a,k,.065),hex(a,k*.9,.115)+' 36%',hex(b,k*.85,deep(b,.15,.022))+' 68%',hex(b,k,deep(b,.21,.036))],[hex(a,k+.2,.94),hex(b,k+.2,.94)+' 55%',hex(b,k+.25,.88)]]}
// The colours of a gradient from top to bottom, turned over if that setting is on.
const stops=(t,light)=>{const a=t[light?5:4];return !a||!set.gflip?a:a.map(c=>{const [x,p]=c.split(' ');return p?x+' '+(100-parseInt(p))+'%':x}).reverse()};
// The page colour of a theme, as a CSS background.
const pageOf=(t,light)=>t[4]?`linear-gradient(${stops(t,light).join(',')})`:light?t[3]:t[1];
const myLook=l=>!l[2]||!!window.YOU?.owns('looks',l[2]);
const myTheme=k=>k==set.theme||LOOKS.some(l=>l[1].theme==k&&myLook(l))||!LOOKS.some(l=>l[2]&&l[1].theme==k);

/* ---------- settings ---------- */
const SKEY='ru-set',DBKEY='ru-v1';
const DEF={dv:2,mode:'dark',theme:'dusk',accent:'sage',hue:200,font:'modern',numw:'light',corner:'round',card:'line',size:'m',confetti:true,board:true,crown:true,alerts:true,bingo:true,racks:true,glow:true,motion:'full',lay:'tiles',kp:'m',hand:'right',ko:'phone',timer:0,sound:true,vol:'mid',pitch:'mid',echo:'mid',sn_touch:'same',sn_keys:'same',sn_tiles:'same',sn_score:'same',sn_puzzle:'same',sn_clock:'same',sn_end:'same',sn_hello:'same',intro:true,buzz:true,force:'mid',wake:true,zoomin:true,sq:'soft',tile:'maple',conf:'mix',crownk:'gold',pack:'wood',g1:225,g2:320,grich:'mid',gflip:false,fill:'mid',edge:'auto',space:'mid',keys:'tile',bar:'auto',bhelp:99,barr:false,bmean:true,hcard:'soft',hgame:'own',hword:'own',hpz:'bright',hname:false,hcorner:'auto',cards:true,chips:1000,chday:0,...window.PUZ.defaults};
// Dusk became the default in 2.1. Settings from before that have no dv: if they still had the old default look, they move to Dusk once.
const newLook=o=>{if(o.taps===false)o.sn_touch??='off',o.sn_keys??='off';delete o.taps;// one switch for all touches, until 3.16
  if(!o.dv){o.dv=2;const [d]=LOOKS,c=LOOKS.find(l=>l[0]=='Classic');if(Object.keys(c[1]).every(k=>(o[k]??c[1][k])==c[1][k]))Object.assign(o,d[1]);else o.corner??='soft',o.theme??='classic'}return o};
let set={...DEF};
// The keyboard belongs to this phone, so it is kept apart from the settings that follow an account. kh 0 lets the screen decide the key height.
const KBKEY='ru-kb',KBDEF={kh:0,klift:0,kw:0,kside:'mid',kgap:'mid',kfont:'m',klay:'qwerty',krows:'classic',kent:'left',ktap:true};
let KB={...KBDEF};
try{const o=JSON.parse(localStorage.getItem(KBKEY));if(o)Object.keys(KBDEF).forEach(k=>{if(typeof o[k]==typeof KBDEF[k])KB[k]=o[k]})}catch(e){}
const optOf=k=>k in KBDEF?KB[k]:set[k];
function setOpt(k,v){const def=k in KBDEF?KBDEF:DEF;if(typeof def[k]=='number')v=+v;if(def==KBDEF)KB[k]=v;else set[k]=v}
const saveKB=()=>{try{localStorage.setItem(KBKEY,JSON.stringify(KB))}catch(e){}};
try{const s=JSON.parse(localStorage.getItem(SKEY));if(s){if(s.bhelp===undefined&&s.bhints>=0&&s.bhints!=3)s.bhelp=s.bhints;if(s.pzRareT==30)s.pzRareT=25;Object.assign(set,newLook(s))}}catch(e){}
if(set.lay!=='tiles'&&set.lay!=='list'&&set.lay!=='focus')set.lay='tiles';
const saveSet=()=>{try{localStorage.setItem(SKEY,JSON.stringify(set))}catch(e){}window.ACCT?.touch()};
const LOOK_KEYS=['hcard','hpz','hname','hcorner','sq','fill','space','keys','motion','lay','kp','hand','font','numw','corner','card','size'];
const isLight=()=>set.mode=='light'||(set.mode=='auto'&&!!window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);
// The colour of a card on Home: its own (nothing to set), the accent colour, or one of the accents.
const homeColor=v=>v=='acc'?'var(--acc)':ACCENTS.find(a=>a[0]==v)?.[1]||'';
function applyLook(){const light=isLight(),t=THEMES[set.theme]||THEMES.classic,st=stops(t,light),bg=st?st[0]:light?t[3]:t[1],end=st?st.at(-1):bg,own=set.accent=='custom',css=(k,v)=>v?R.style.setProperty(k,v):R.style.removeProperty(k);
  R.dataset.mode=light?'light':'dark';R.dataset.acc=set.accent;R.dataset.glow=set.glow?'on':'off';LOOK_KEYS.forEach(k=>R.dataset[k]=set[k]);css('--hg',homeColor(set.hgame));css('--hw',homeColor(set.hword));
  const tl=ART.pick(ART.tiles,set.tile);css('--tf',tl[3]);css('--te',tl[4]);css('--ti',tl[5]);
  css('--bg',bg);css('--page',t[4]&&pageOf(t,light));css('--end',end);
  R.dataset.edge=set.edge!='auto'?set.edge:st?'fade':'line';R.dataset.bar=set.bar!='auto'?set.bar:st?'open':'box';R.dataset.bg=t[4]?'grad':'flat';css('--bg2',light?'#ffffff':t[2]);
  css('--acc',own&&`hsl(${+set.hue} ${light?'65% 36%':'72% 68%'})`);css('--acc2',own&&`hsl(${+set.hue} ${light?'60% 62%':'80% 84%'})`);css('--accInk',own&&(light?'#fff':'#0d0d10'));
  const one=KB.kside!='mid',w=one?Math.min(0,KB.kw):+KB.kw,far=46+Math.max(0,KB.kw)/2;R.dataset.krows=KB.krows;css('--khs',KB.kh&&KB.kh+'px');css('--lifts',KB.klift&&KB.klift+'px');css('--kl',(KB.kside=='right'?far:w)+'px');css('--kr',(KB.kside=='left'?far:w)+'px');css('--kg',{low:4,mid:7,high:10}[KB.kgap]+'px');css('--kf',{s:15,m:17,l:22}[KB.kfont]+'px');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',bg);
  try{localStorage.setItem('ru-look',JSON.stringify({css:R.style.cssText,data:{...R.dataset,felt:undefined}}))}catch(_){}// index.html uses this to paint the right look at once
  try{window.Android?.setBars?.(bg,!light);if(st)window.Android?.setPage?.(bg,end)}catch(_){}}
// The colour behind the phone's own bars, for a page with its own look. Without one, the app's.
const bars=(c,end)=>{if(!c)return applyLook();document.querySelector('meta[name=theme-color]')?.setAttribute('content',c);try{window.Android?.setBars?.(c,true);window.Android?.setPage?.(c,end)}catch(_){}};
const motionOK=()=>set.motion!=='reduced'&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- storage ---------- */
let DB={v:2,profiles:[],games:[],curId:null};
function profileFor(name){const k=String(name).trim().toLowerCase();let p=DB.profiles.find(x=>x.name.trim().toLowerCase()==k);
  if(!p){p={id:uid('p'),name:String(name).trim()||'Player',c:DB.profiles.length%PAL.length,e:'',created:now()};DB.profiles.push(p)}return p}
// Checks a game that came from a backup, a link or a friend's phone, and fixes or drops anything odd in it.
const artId=v=>typeof v=='string'&&/^[a-z]{1,12}$/.test(v)?v:'';
const okId=v=>typeof v=='string'&&/^[\w-]{1,60}$/.test(v),int=v=>Number.isFinite(+v)?Math.round(+v):0;
function tidy(g){if(!g||!g.S||!Array.isArray(g.S.players)||!Array.isArray(g.S.turns)||!g.S.players.length||g.S.players.length>8)return false;
  const S=g.S,n=S.players.length;if(!okId(g.id))g.id=uid('g');g.start=int(g.start)||now();g.upd=int(g.upd)||g.start;S.players=S.players.map(x=>String(x).slice(0,40));
  S.turns=S.turns.filter(x=>x&&Number.isInteger(x.p)&&x.p>=0&&x.p<n).map(x=>{const o={p:x.p,kind:x.kind=='pass'?'pass':'play',s:int(x.s),t:int(x.t)};if(x.bingo)o.bingo=1;if(x.quit)o.quit=1;if(typeof x.w=='string'&&/^[A-Z]{2,15}$/.test(x.w))o.w=x.w;return o});
  S.cur=Number.isInteger(S.cur)&&S.cur>=0&&S.cur<n?S.cur:0;S.end=S.end?{adj:S.players.map((_,i)=>int(S.end.adj&&S.end.adj[i]))}:null;if(S.endAt)S.endAt=int(S.endAt);
  if(S.cols)S.cols=S.players.map((_,i)=>/^#[0-9a-f]{6}$/i.test(S.cols[i])?S.cols[i]:PAL[i]);if(S.ems)S.ems=S.players.map((_,i)=>String(S.ems[i]||'').slice(0,16));if(S.avs)S.avs=S.players.map((_,i)=>artId(S.avs[i]));window.BOARD.tidy(g);return true}
function importGame(g){if(g&&g.type&&g.type!='words')return 'skip';  // Bonus Square backups can hold other games
  if(!tidy(g))return false;delete g.type;delete g.cfg;delete g.bk;delete g.photo;// photos stay on the phone that took them
 
  if(!Array.isArray(g.S.pids)||g.S.pids.length!==g.S.players.length||!g.S.pids.every(okId))g.S.pids=g.S.players.map(n=>profileFor(n).id);
  const o=DB.games.find(x=>x.id==g.id);if(!o){DB.games.push(g);return 'add'}if(g.upd>(o.upd||0)){Object.assign(o,g);return 'upd'}return false}
const backupText=()=>'SSK2:'+enc64({profiles:DB.profiles,games:DB.games.map(({photo,...g})=>({type:'words',...g}))});
function readBackup(raw){const d=JSON.parse(decodeURIComponent(escape(atob(raw.trim().replace(/^SSK[12]:/,'')))));return Array.isArray(d)?{profiles:[],games:d}:{profiles:d.profiles||[],games:d.games||[]}}
function restore(d){const n={add:0,upd:0,skip:0},ids={};// ids maps a backup's player to the same-named player already here
  d.profiles.forEach(p=>{if(!p||!okId(p.id)||prof(p.id))return;const name=String(p.name||'Player').slice(0,20),same=DB.profiles.find(x=>x.name.toLowerCase()==name.toLowerCase());
    if(same)ids[p.id]=same.id;else DB.profiles.push({id:p.id,name,c:Math.abs(int(p.c)),e:String(p.e||'').slice(0,16),...(artId(p.a)?{a:p.a}:{}),created:int(p.created),...(p.me&&!DB.profiles.some(x=>x.me)?{me:true}:{})})});
  d.games.forEach(g=>{if(g&&g.S&&Array.isArray(g.S.pids))g.S.pids=g.S.pids.map(id=>ids[id]||id);const r=importGame(g);if(r)n[r]++});save();return n}
function load(){try{const d=JSON.parse(localStorage.getItem(DBKEY));if(d&&Array.isArray(d.games)&&Array.isArray(d.profiles))DB=d}catch(e){}}
const store=()=>{try{localStorage.setItem(DBKEY,JSON.stringify(DB));return true}catch(e){return false}};
let saveT=0;
function save(){if(G&&!G.remote&&G.id){const g=DB.games.find(x=>x.id==G.id);if(g)g.upd=now()}
  store();window.ACCT?.touch();
  if(NET.role=='host'){clearTimeout(saveT);saveT=setTimeout(publishState,120)}}

/* ---------- helpers ---------- */
const prof=id=>DB.profiles.find(p=>p.id==id);
const pcol=(g,i)=>{const p=g&&!g.remote?prof(g.S.pids[i]):null;return p?PAL[p.c%PAL.length]:(g&&g.S.cols?g.S.cols[i]:PAL[i%PAL.length])};
function avHTML(name,color,emoji,cls,art){if(art&&ART.has(art))return `<span class="av t${cls?' '+cls:''}" style="--pc:${color}" aria-hidden="true">${ART.face(art)}</span>`;return `<span class="av${emoji?' e':''}${cls?' '+cls:''}" style="--pc:${color}" aria-hidden="true">${emoji?esc(emoji):esc((String(name).trim()[0]||'?').toUpperCase())}</span>`}
function gAv(g,i,cls){const p=!g.remote?prof(g.S.pids[i]):null;return avHTML(g.S.players[i],pcol(g,i),p?p.e:(g.S.ems?g.S.ems[i]:''),cls,p?p.a:(g.S.avs?g.S.avs[i]:''))}
function pAv(p,cls){return avHTML(p.name,PAL[p.c%PAL.length],p.e,cls,p.a)}
const fmtDate=t=>{const d=new Date(t),n=new Date(),y=new Date(n.getFullYear(),n.getMonth(),n.getDate()-1);
  const day=d.toDateString()==n.toDateString()?'Today':d.toDateString()==y.toDateString()?'Yesterday':d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:d.getFullYear()==n.getFullYear()?undefined:'numeric'});
  return day+', '+d.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'})};
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
function totals(g){const S=g.S,t=S.players.map(()=>0);S.turns.forEach(x=>{t[x.p]+=x.s});
  if(S.end&&Array.isArray(S.end.adj))S.end.adj.forEach((a,i)=>t[i]+=a||0);return t}
function ranking(g){const t=totals(g),o=t.map((_,i)=>i).sort((a,b)=>t[b]-t[a]);return {t,o,best:t[o[0]],w:o.filter(i=>t[i]==t[o[0]])}}
const roundLabel=g=>'Round '+(Math.floor(g.S.turns.length/g.S.players.length)+1);
function dur(g){const e=g.S.endAt||g.upd||g.start;return Math.max(0,Math.min(e-g.start,6*3600e3))}
const fmtDur=ms=>{const m=Math.max(1,Math.round(ms/60000));return m<60?m+'m':Math.floor(m/60)+'h '+(m%60)+'m'};

/* ---------- effects ---------- */
let snT=0,snFn=null;
function toast(t,label,fn){$('snackT').textContent=t;const b=$('snackB');b.hidden=!label;b.textContent=label||'';snFn=fn||null;const s=$('snack'),up=!s.hidden&&!s.classList.contains('bye');s.classList.remove('bye');s.hidden=false;if(up&&motionOK())s.animate?.([{scale:1},{scale:1.03},{scale:1}],{duration:200});clearTimeout(snT);snT=setTimeout(()=>{snFn=null;s.classList.add('bye');snT=setTimeout(()=>{s.hidden=true;s.classList.remove('bye')},180)},label?5500:2400)}
$('snackB').addEventListener('click',()=>{const f=snFn;clearTimeout(snT);$('snack').hidden=true;$('snack').classList.remove('bye');snFn=null;f&&f()});
/* Feedback: every sound and vibration goes through feel(kind). feel.js has a recipe for each kind. */
let pend=false;// true while a press is being handled and nothing has answered it yet
let downAt=0,held=null;// when a key last went down, and the button under the finger
function feel(kind,arg){pend=false;const key=kind=='key'||kind=='del';if(key&&!KB.ktap)return;FEEL.play(kind,arg,set,key&&now()-downAt<900)}
const canBuzz=()=>!!(window.Android?.buzz||navigator.vibrate);// iPhones don't let web pages vibrate
// Keys answer as they go down, like real ones. The rest of the sound comes with the letter or number, as the finger lifts.
addEventListener('pointerdown',e=>{if(set.sound)try{FEEL.wake()}catch(_){}
  const b=e.target.closest?.('button,[role=button]');held=b&&!b.disabled?b:null;
  if(held&&KB.ktap&&/^([a-z0-9.]|del)$/.test(b.dataset.k||'')&&b.closest('#keys,.kb,.su-n,.qz-n,.pt')){downAt=now();FEEL.play('press',0,set)}},true);
// Anything pressable answers with a light tap, unless its own code calls feel() with something better.
addEventListener('click',e=>{if(e.target.closest?.('button,[role=button],a'))pend=true},true);
addEventListener('click',()=>{if(pend)feel('tap');springBack()});
document.addEventListener('touchstart',()=>{},{passive:true});// iPhones only show a button as pressed when the page listens for touches
/* Many buttons are drawn again by their own press, which would cut their movement short. This finds the new one and lets it finish:
   a key springs back up, a switch slides across. */
function springBack(){const b=held;held=null;if(!b||b.isConnected||!motionOK())return;const d=b.dataset,at=[['data-k',d.k],['data-sw',d.sw],['id',b.id],['data-s',d.s]].find(x=>x[1]);if(!at)return;
  const n=[...document.querySelectorAll(`button[${at[0]}="${CSS.escape(at[1])}"]`)].find(x=>x.offsetParent);if(!n||!n.animate)return;
  if(n.classList.contains('tg')){const to=n.getAttribute('aria-checked'),was=b.getAttribute('aria-checked');if(to==was)return;n.setAttribute('aria-checked',was);getComputedStyle(n,'::after').transform;void n.offsetWidth;n.setAttribute('aria-checked',to);return}
  n.animate([{scale:.93},{scale:1.025,offset:.5},{scale:1}],{duration:230,easing:'ease-out'})}
const oops=t=>{toast(t);feel('err')};
// One piece of confetti, drawn around 0,0. r is its size.
const WIGGLY=/^(squig|sqig|wrigg|wigg|snak|worm|eel)/i;// Easter egg: these words can't sit still in Word check
const PIECES={
  mix(x,r,ch){ch=='I'?PIECES.ribbon(x,r):x.fillRect(-r,-r/2,r*2,r)},gold(x,r){x.fillRect(-r,-r/2,r*2,r)},
  dots(x,r){x.beginPath();x.arc(0,0,r*.8,0,7);x.fill()},
  ribbon(x,r){x.beginPath();x.moveTo(-r*2,0);x.bezierCurveTo(-r,-r*1.6,r,r*1.6,r*2,0);x.lineWidth=r*.55;x.strokeStyle=x.fillStyle;x.stroke()},
  stars(x,r){x.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.55:r*1.35,a=i*Math.PI/5;x.lineTo(Math.sin(a)*q,-Math.cos(a)*q)}x.fill()},
  tiles(x,r,ch){const [,,,f,,k]=ART.pick(ART.tiles,set.tile),w=r*2.6;x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(-w/2,-w/2,w,w,w*.25):x.rect(-w/2,-w/2,w,w);x.fill();x.fillStyle=k;x.font=`800 ${w*.66}px Manrope,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(ch,0,w*.04)}};
function confetti(colors){if(!set.confetti||!motionOK())return;const c=$('fx'),x=c.getContext&&c.getContext('2d');if(!x)return;const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;
  const draw=PIECES[set.conf]||PIECES.mix,few=set.conf=='tiles';if(set.conf=='gold')colors=['#ffd35e','#ffe9a8','#e0a92e','#fff6d8'];
  const ps=Array.from({length:few?80:150},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*16*devicePixelRatio,vy:(-Math.random()*16-6)*devicePixelRatio,r:(4+Math.random()*5)*devicePixelRatio,c:colors[Math.random()*colors.length|0],a:Math.random()*6,s:Math.random()*.3-.15,l:'AEIOURSTNLDGBCMP'[Math.random()*16|0]}));
  const run=confetti.n=(confetti.n||0)+1,t0=performance.now();(function fr(t){if(run!=confetti.n)return;const k=(t-t0)/2800;x.clearRect(0,0,W,H);if(k>1)return;
    ps.forEach(p=>{p.vy+=.45*devicePixelRatio;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.a+=p.s;x.save();x.globalAlpha=Math.min(1,Math.max(0,1-k));x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;draw(x,p.r,p.l);x.restore()});requestAnimationFrame(fr)})(t0)}
const PREV={};
function countUp(root){root.querySelectorAll('[data-cv]').forEach(el=>{const k=el.dataset.ck,to=+el.dataset.cv,from=PREV[k];PREV[k]=to;
  if(from===undefined||from===to||!motionOK()){el.textContent=to;return}
  const t0=performance.now(),d=520;(function f(t){const p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=Math.round(from+(to-from)*e);if(p<1)requestAnimationFrame(f)})(t0)})}

/* ---------- screen on ---------- */
let wl=null;function wake(on){on=on&&set.wake;try{window.Android?.keepOn?.(!!on)}catch(_){}
  try{if(on&&!wl&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wl=l;l.addEventListener('release',()=>wl=null)}).catch(()=>{});else if(!on&&wl){wl.release();wl=null}}catch(_){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&view=='game'&&G&&!G.S.end)wake(true)});

/* ---------- state ---------- */
let view='home',G=null,draft='',bingo=false,mode='turn',editI=-1,rackI=0,racks=[],delArm=false;
const NET={role:null,code:null,mq:null,mode:'watch',me:-1,on:false,rg:null,saved:false};

/* ---------- turn timer ---------- */
let tStart=now(),tBuzzed=false,tLeft=0;
function resetTimer(){tStart=now();tBuzzed=false}
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
function timerText(){if(!set.timer||!G)return null;const left=set.timer-Math.floor((now()-tStart)/1000);return left>=0?{t:mmss(left),late:false,left}:{t:'+'+mmss(-left),late:true}}
setInterval(()=>{if(view!='game'||!G||G.S.end||mode!='turn')return;const e=$('tmr');if(!e)return;const x=timerText();if(!x)return;e.textContent=x.t;e.classList.toggle('late',x.late);
  if(!x.late&&x.left!=tLeft&&!document.hidden){tLeft=x.left;if(x.left<=10&&x.left>0){feel('clock',x.left);if(motionOK())e.animate?.([{scale:1.18},{scale:1}],{duration:260,easing:'ease-out'})}}
  if(x.late&&!tBuzzed){tBuzzed=true;feel('time');toast("Time's up for "+G.S.players[G.S.cur])}},500);

/* ---------- views ---------- */
const ORDER=['home','puzzles','players','stats','settings','game'];// left to right, then deeper
const face=d=>R.dataset.dir=d>0?'on':d<0?'back':'';// which way the next screen comes in from
let upTo='players';// where Back goes from Stats and Settings, which open from other pages
function show(v){face(ORDER.indexOf(v)-ORDER.indexOf(view)||(v=='puzzles'?1:0));if((v=='stats'||v=='settings')&&v!=view)upTo=view=='home'?'home':'players';view=v;setPage=openRow=lookTab=setFrom='';R.removeAttribute('data-keyset');window.YOU?.reset();if(v!='game')turnPhone(false);if(v!='puzzles')fullScreen(false);R.dataset.screen=v=='game'?'game':'main';
  ['home','stats','players','settings','game','puzzles'].forEach(k=>{const el=$('v'+k[0].toUpperCase()+k.slice(1));el.hidden=k!=v});
  document.querySelectorAll('#tabs [data-tab]').forEach(b=>b.dataset.tab==(v=='stats'||v=='settings'?'players':v)?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  wake(v=='game'&&!!G&&!G.S.end);render(true);if(v=='game')scrollTo?.(0,0);if(v=='home')popSoon()}
// News from the server can redraw a page while it is still sliding in. --went tells the new copy how long ago the page opened,
// so it carries on from there instead of sliding in again. And a redraw that would change nothing leaves the page alone.
const BIG=window.matchMedia?.('(orientation:landscape) and (min-width:900px) and (min-height:521px)');
const PAGES=['home','stats','players','settings'];
function fill(el,html){const h=html.replace(/foil\d+/g,'foil');if(el.shows===h&&el.firstChild&&!el.entering)return;el.shows=h;el.innerHTML=html}
function render(enter){const el=$('v'+view[0].toUpperCase()+view.slice(1));el.entering=!!enter;if(enter)el.since=now();if(PAGES.includes(view))el.style.setProperty('--went',(enter?0:now()-(el.since||0))+'ms');if(enter){el.classList.add('gin');clearTimeout(render.t);render.t=setTimeout(()=>document.querySelectorAll('.gin').forEach(x=>x.classList.remove('gin')),420)}
  if(view=='home')renderHome();else if(view=='stats')renderStats();else if(view=='players')renderPlayers();else if(view=='settings')renderSettings();else if(view=='puzzles')window.PUZ.render(enter);else renderGame();
  if(enter&&view!='game'){el.classList.remove('in');void el.offsetWidth;el.classList.add('in');scrollTo?.(0,0)}}
$('tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;if(b.dataset.tab=='new')return openSetup();closeSheets();window.PUZ?.reset();feel('tab',ORDER.indexOf(b.dataset.tab));show(b.dataset.tab)});
// Two halves of a page: under each other on a phone, side by side on a wide window (app.css).
const pair=(top,a,b,c='')=>`<div class="w2 ${c}">${[['w2-t',top],['w2-a',a],['w2-b',b]].filter(x=>x[1]).map(([n,h])=>`<div class="${n} stagger">${h}</div>`).join('')}</div>`;
const stag=(html,i)=>/^<\w+[^>]*?\sstyle="/.test(html)?html.replace(/^(<\w+[^>]*?\sstyle=")/,`$1--i:${i};`):html.replace(/^<(\w+)/,`<$1 style="--i:${i}"`);

/* home */
function greeting(){const h=new Date().getHours();return h<5?'Late night game?':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
// An open game as a race: one bar per player, leader first, each as long as their share of the leader's score.
function raceHTML(g){const r=ranking(g);return `<div class="race">${r.o.map(i=>`<span class="lane" style="--c:${pcol(g,i)};--w:${r.best>0?Math.max(0,r.t[i]/r.best*100).toFixed(1):0}%">${gAv(g,i,'sm')}<span class="who">${esc(g.S.players[i])}</span><span class="track"><i></i></span><b class="num">${r.t[i]}</b></span>`).join('')}</div>`}
const gameCard=(g,attr,title,go)=>`<button type="button" class="h-game" ${attr}><span class="h-top"><b>${title}</b><span>${go}</span></span>${raceHTML(g)}</button>`;
/* Today's rack, the open game, and four puzzles. The rest lives on the Games and You pages, so keep this page short. */
function renderHome(){
  // Four blocks: under each other on a phone, side by side on a wide window (app.css).
  const cur=DB.games.find(g=>g.id==DB.curId&&!g.S.end),out=[];let o='',i=0;
  const add=h=>{o+=stag(h,i++)},block=c=>{if(o)out.push(`<div class="${c} stagger">${o}</div>`);o=''},z=window.PUZ.home(),r=z.rack;
  add(`<header class="hero"><h1>${r?r.done==1?'You found the best word':r.done?'The best word was':r.best?'Can you beat your word?':'What’s the best word?':greeting()}</h1></header>`);
  o+=updateBanner(()=>i++);
  if(location.hostname==OLD_HOST)add(`<div class="glass moved"><b>${APP} has a new address</b><p class="note">Take your saved games with you to <span style="white-space:nowrap">${new URL(WEB_URL).host}</span>. They stay here too.</p><button type="button" class="big pri" id="moveBtn">Move my games</button></div>`);
  if(r){add(`<button type="button" class="h-rack" data-puz="rack" aria-label="Today's seven letters">${r.tiles.map(t=>`<i class="ltile">${t}</i>`).join('')}</button>`);
    add(r.done?`<button type="button" class="big glass h-go" data-puz="rack">See how you did</button>`:`<button type="button" class="big pri h-go" data-puz="rack">${r.best?`Beat ${r.best}, ${r.pts} points`:'Play today’s rack'}</button>`)}
  block('h-a');
  const guest=NET.role=='guest'&&NET.rg,live=t=>`<span class="live-dot"></span>${t}`;
  if(guest)add(gameCard(guest,'id="contLive"',guest.S.end?'Game over':esc(guest.S.players[guest.S.cur])+"'s turn",live('Watch')));
  if(cur)add(gameCard(cur,`data-open="${cur.id}"`,esc(cur.S.players[cur.S.cur])+"'s turn",NET.role=='host'&&NET.rg&&NET.rg.id==cur.id?live('Live'):'Continue'));
  if(!cur&&!guest)add(`<button type="button" class="h-game" data-new><span class="h-top"><b>New game</b><span class="h-add">${ico('plus')}</span></span><span class="note">Keep score for your board, or play right here.</span></button>`);
  const onl=window.ONLINE?.home();if(onl)add(onl);
  const asks=window.YOU?.asks();if(asks)add(asks);
  const nudged=window.NUDGE?.home();if(nudged)add(nudged);const seat=window.TABLES?.home();if(seat)add(seat);
  block('h-b');
  if(z.list.length){add(`<div class="sec h-sec"><span>Today’s puzzles</span><button type="button" class="link" data-tabgo="puzzles">${z.left?z.left+' left':'All done'}</button></div>`);
    add(`<div class="h-pz">${z.list.map(g=>`<button type="button" data-puz="${g.id}" class="${g.done?'done':''}" style="--pc:${g.c}" aria-label="${g.name}${g.done?', done':''}">${g.icon}<span>${g.name}</span>${g.done?ico('tick'):''}</button>`).join('')}</div>`)}
  block('h-c');
  const wd=wordOfDay();add(`<button type="button" class="h-word" data-word="${wd.w}"><small>Word of the day</small><b>${wd.w}</b><span>${esc(wd.t[0].toUpperCase()+wd.t.slice(1))}.</span></button>`);
  block('h-d');
  fill($('vHome'),`<div class="h-all">${out.join('')}</div>`)}
function wordOfDay(){const l=window.WORDDATA.trim().split('\n'),d=new Date(),n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)-20815,[w,t]=l[(n%l.length+l.length)%l.length].split('|');return {w,t}}
function gameRow(g){const r=ranking(g),sc=r.o.map(k=>esc(g.S.players[k])+' '+r.t[k]).join(' · ');
  const st=g.S.end?(r.w.length>1?'Tie':esc(g.S.players[r.w[0]])+' won'):'<span style="color:var(--acc)">In progress</span>';
  return `<li class="gi glass"><button type="button" class="open" data-open="${g.id}">${g.S.end?gAv(g,r.w[0]):gAv(g,g.S.cur)}<span class="gtx"><b>${sc}</b><small>${st} · ${fmtDate(g.start)}${g.photo?`<span class="hasph" role="img" aria-label="Has a board photo">${ico('photo')}</span>`:''}</small></span></button><button type="button" class="del" data-del="${g.id}" aria-label="Delete this game">Delete</button></li>`}
function leaderboard(){const wk=now()-7*864e5;
  const calc=since=>{const m={};DB.games.forEach(g=>{if(g.start<since||window.BOARD.isCpu(g))return;const r=g.S.end?ranking(g):null;g.S.pids.forEach((id,i)=>{const p=prof(id);if(!p)return;const x=m[id]||(m[id]={p,w:0,g:0});x.g++;if(r&&r.w.includes(i))x.w++})});return Object.values(m).sort((a,b)=>b.w-a.w||b.g-a.g).slice(0,5)};
  let rows=calc(wk);if(rows.some(r=>r.w))return {week:true,rows};rows=calc(0);return {week:false,rows:rows.some(r=>r.g)?rows:[]}}

/* stats */
function heatmap(games,weeks){const day=864e5,t=new Date();t.setHours(0,0,0,0);const end=t.getTime()+(6-t.getDay())*day,startD=end-(weeks*7-1)*day,cnt={};
  games.forEach(g=>{const k=dayKey(g.start);cnt[k]=(cnt[k]||0)+1});let o='';
  for(let d=startD;d<=end;d+=day){const c=cnt[dayKey(d)]||0;o+=`<i data-l="${Math.min(3,c)}"${d>t.getTime()?' class="fut"':''} title="${new Date(d).toDateString()}: ${c}"></i>`}
  return `<div class="hm" style="grid-template-columns:repeat(${weeks},1fr)">${o}</div>`}
function dayStreak(games){const days=new Set(games.map(g=>dayKey(g.start)));let s=0,d=new Date();d.setHours(12);if(!days.has(dayKey(d)))d=new Date(d.getTime()-864e5);while(days.has(dayKey(d))){s++;d=new Date(d.getTime()-864e5)}return s}
function renderStats(){const gs=DB.games,fin=gs.filter(g=>g.S.end);let o='',i=0;
  const hrs=gs.reduce((a,g)=>a+dur(g),0)/36e5,wins=fin.map(g=>ranking(g).best),avg=wins.length?Math.round(wins.reduce((a,b)=>a+b,0)/wins.length):0;
  const tile=(l,v,s)=>`<div class="glass st"><span class="mono">${l}</span><span class="num">${v}</span><small>${s}</small></div>`;
  o+=stag(`<header class="hero sub"><button type="button" class="ib" data-up aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Stats</h1><p><span class="num">${fin.length}</span> game${fin.length==1?'':'s'} finished</p></header>`,i++);const top=o;o='';
  o+=stag(`<div class="tiles4" style="margin-top:16px">${tile('Played',gs.length,'games in total')}${tile('Time',hrs<10?hrs.toFixed(1):Math.round(hrs),'hours of games')}${tile('Streak',dayStreak(gs),'days in a row')}${tile('Winning score',avg||'–','on average')}</div>`,i++);
  const rec=records();if(rec.length)o+=stag(`<div class="sec"><span class="mono">Records</span></div>`,i++)+stag(`<div class="glass lb rec">${rec.map(r=>`<div class="lbr">${r.av}<span><b>${esc(r.t)}</b><small>${esc(r.who)}</small></span><span class="xp">${esc(r.v)}</span></div>`).join('')}</div>`,i++);
  const lb=leaderboard();if(set.board&&lb.rows.length)o+=stag(`<div class="sec"><span class="mono">${lb.week?'Wins this week':'Wins so far'}</span></div>`,i++)+stag(`<div class="glass lb">${lb.rows.map((r,k)=>`<div class="lbr"><span class="pos">${k+1}</span>${pAv(r.p)}<span><b>${esc(r.p.name)}</b><small>${r.g} game${r.g==1?'':'s'}</small></span><span class="xp">${r.w} win${r.w==1?'':'s'}</span></div>`).join('')}</div>`,i++);
  o+=stag(`<div class="sec"><span class="mono">Last 18 weeks</span></div>`,i++);
  o+=stag(`<div class="glass heat">${heatmap(gs,18)}<div class="hml"><span class="mono">Less</span><span class="mono">More</span></div></div>`,i++);
  const left=o;o=stag(`<div class="sec"><span class="mono">All games</span></div>`,i++);
  const list=gs.slice().sort((a,b)=>b.upd-a.upd);
  o+=list.length?stag(`<ul class="gl">${list.map(g=>gameRow(g)).join('')}</ul>`,i++):stag(`<div class="glass empty"><b>Nothing here yet</b><p class="note">Finished games and their stats show up here.</p></div>`,i++);
  $('vStats').innerHTML=pair(top,left,o)}
function records(){const out=[],best={};
  const top=(k,v,g,i)=>{if(v>0&&(!best[k]||v>best[k].v))best[k]={v,g,i}};
  DB.games.forEach(g=>{if(window.BOARD.isCpu(g))return;g.S.turns.forEach(x=>top('turn',x.s,g,x.p));if(!g.S.end)return;
    const r=ranking(g);top('score',r.best,g,r.w[0]);if(r.w.length==1)top('gap',r.best-r.t[r.o[1]],g,r.w[0])});
  [['score','Highest score',v=>v],['turn','Best single turn',v=>'+'+v],['gap','Biggest win',v=>'by '+v]].forEach(([k,t,f])=>{const b=best[k];if(b)out.push({t,who:b.g.S.players[b.i]+' · '+fmtDate(b.g.start).replace(/, [^,]*$/,''),v:f(b.v),av:gAv(b.g,b.i)})});
  return out}
/* players */
// Games against the computer stay in the history but don't count towards wins, records or levels.
function pstats(p){const gs=DB.games.filter(g=>g.S.pids.includes(p.id)&&!window.BOARD.isCpu(g));let w=0,fin=0,best=0,streak=0,bs=0,bingos=0,big=0;
  gs.slice().sort((a,b)=>a.start-b.start).forEach(g=>{const i=g.S.pids.indexOf(p.id);best=Math.max(best,totals(g)[i]);
    g.S.turns.forEach(x=>{if(x.p==i){big=Math.max(big,x.s);if(x.bingo)bingos++}});
    if(!g.S.end)return;fin++;const r=ranking(g);if(r.w.includes(i)){w++;streak++;bs=Math.max(bs,streak)}else streak=0});
  return {gs,w,fin,best,bs,bingos,big,streak,rate:fin?Math.round(w/fin*100):0}}
// The page itself is in profile.js. This is its list of everyone who has played on this phone.
function renderPlayers(){window.YOU?.render()}
const playerList=()=>DB.profiles.map(p=>({p,st:pstats(p)})).filter(x=>x.st.gs.length||x.p.me||now()-x.p.created<864e5*30).sort((a,b)=>(b.p.me?1:0)-(a.p.me?1:0)||b.st.w-a.st.w||b.st.gs.length-a.st.gs.length);
function playersHTML(){const ps=playerList();return [`<div class="sec"><span class="mono">${ps.length} player${ps.length==1?'':'s'}</span><button type="button" class="link" id="newProf">+ New player</button></div>`,
  ps.length?`<div class="pl">${ps.map(({p,st})=>`<button type="button" class="glass pc" data-prof="${p.id}">${pAv(p)}<span><b>${esc(p.name)}${p.me?'<span class="you">YOU</span>':''}</b><small>${st.gs.length} game${st.gs.length==1?'':'s'} · ${st.w} win${st.w==1?'':'s'}${st.bs>1?' · best streak '+st.bs:''}</small></span><span class="wr"><span class="num">${st.rate}%</span><small style="display:block">win rate</small></span></button>`).join('')}</div>`
    :`<div class="glass empty"><b>No players yet</b><p class="note">Players are saved when you start a game, or add one here.</p></div>`,
  `<p class="fine">${window.ACCT?.me?'Players are saved to your account.':'Players live only on this phone.'} Mark one as you to give them the profile page.</p>`]}
/* settings */
const seg=(k,list)=>`<span class="seg" data-opt="${k}">${list.map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${String(optOf(k))==String(v)}">${l}</button>`).join('')}</span>`;
const tg=(k,label)=>`<button type="button" class="tg" role="switch" data-sw="${k}" aria-checked="${!!optOf(k)}" aria-label="${label}"></button>`;
const swatch=(attr,v,on,style,label)=>`<button type="button" ${attr}="${v}" aria-pressed="${on}" style="${style}" aria-label="${label}"></button>`;
function previewHTML(){const card=(n,v,sub,c,on)=>`<div class="pcard${on?' on':''}" style="--pc:${c}"><span class="top">${avHTML(n,c,'','sm')}<span class="nm">${n}</span>${on?'<span class="tag">Up</span>':''}</span><span class="num sc">${v}</span><span class="sub">${sub}</span></div>`;
  return `<div class="preview" aria-hidden="true"><div class="cards">${card('Ana',214,'Last +36',PAL[1],true)}${card('Ben',187,'Last +22',PAL[0],false)}</div></div>`}
// Settings is a short list of pages. setPage is the page on screen, or '' for the list.
let setPage='',setTop=0;
const HCARDS=[['soft','Soft'],['bright','Bright'],['fade','Fade'],['line','Outline'],['plain','Plain']],HPZ=[['bright','Bright'],['soft','Soft'],['line','Outline'],['one','One colour']];
// A small Home to try the choices on. The last puzzle is a finished one.
function homePreview(){const lane=(n,v,w,c)=>`<div class="lane" style="--c:${c};--w:${w}%">${avHTML(n,c,'','sm')}<span class="who">${n}</span><span class="track"><i></i></span><b class="num">${v}</b></div>`,wd=wordOfDay();
  const pz=window.PUZ.GAMES.filter(g=>g.id!='rack').slice(0,4);
  return `<div class="preview hprev" aria-hidden="true"><div class="h-game"><span class="h-top"><b>Ana's turn</b><span>Continue</span></span><div class="race">${lane('Ana',214,100,PAL[1])}${lane('Ben',187,87,PAL[0])}</div></div>
    <div class="h-pz">${pz.map((g,i)=>`<div class="pz${i==3?' done':''}" style="--pc:${g.c}"><svg class="ico" viewBox="0 0 24 24">${g.icon}</svg><span>${g.name}</span>${i==3?ico('tick'):''}</div>`).join('')}</div>
    <div class="h-word"><small>Word of the day</small><b>${wd.w}</b></div></div>`}
// A row that opens to pick a card's colour. c is the card's own one.
const homeColors=(k,label,c)=>fold(k,label,'',`<i class="dot" style="background:${homeColor(set[k])||c}"></i>`,()=>`<span class="accs hcs">${[['own',c,'Its own colour'],['acc','var(--acc)','Your accent colour'],...ACCENTS.filter(([n])=>n!=set.accent||n==set[k]).map(([n,a])=>[n,a,n])].map(([v,a,n])=>swatch('data-hc',k+':'+v,set[k]==v,`--a1:${a}`,n)).join('')}</span>`);
const SETPAGES={
  looks:['Looks and colours','look',()=>{const l=LOOKS.find(([,o])=>Object.keys(o).every(k=>set[k]==o[k]));return (l?l[0]:'Your own mix')+' · '+{dark:'Dark',light:'Light',auto:'Auto'}[set.mode]}],
  home:['Home cards','home',()=>HCARDS.find(x=>x[0]==set.hcard)[1]+' cards · '+HPZ.find(x=>x[0]==set.hpz)[1]+' puzzles'],
  logo:['App logo','logo',()=>LOGO.get(LOGO.current())[1]],
  style:['Text and tiles','type',()=>FONTS.find(f=>f[0]==set.font)[1]+' font · '+{m:'Normal',l:'Large',xl:'Extra large'}[set.size]+' text'],
  screen:['Screen layout','screen',()=>({tiles:'Tiles',list:'List',focus:'Focus'})[set.lay]+' layout · Crown '+(set.crown?'on':'off')],
  keys:['Keyboard','keys',()=>KEYLAY.find(l=>l[0]==KB.klay)[1]+' · '+(KB.kh?KB.kh+' high':'Fits itself')+(KB.klift?' · Raised':'')],
  games:['Games','games',()=>{const n=window.PUZ.GAMES.filter(g=>window.PUZ.shown(g)).length;return `Board game · ${n} puzzle${n==1?'':'s'}`}],
  rules:['House rules','house',()=>(set.timer?set.timer/60+' min timer':'No timer')+' · '+(set.racks?'Leftover tiles counted':'Leftover tiles skipped')],
  sounds:['Sounds','sound',()=>set.sound?packName(set.pack)+(GROUPS.some(([g])=>set['sn_'+g]!='same')?', with changes':'')+' · '+VOLS.find(v=>v[0]==set.vol)?.[1]:'Off'],
  feel:['Vibration and motion','buzz',()=>(canBuzz()?'Vibration '+(set.buzz?'on':'off')+' · ':'')+(set.motion=='full'?'Full':'Reduced')+' animations'],
  notify:['Notifications','bell',()=>window.PUSH?.sum()||'Off']};
/* Sounds: one set for everything, and any group can have another one or be silent. feel.js says what belongs to each group. */
const VOLS=[['low','Quiet'],['mid','Medium'],['high','Loud']];
const GROUPS=[['touch','Buttons and menus'],['keys','Number and letter keys'],['tiles','Letter tiles'],['score','Scores'],['puzzle','Puzzles'],['clock','Your turn and timer'],['end','Start and end of a game'],['hello','Opening the app']];
const packName=id=>window.ART.pick(window.ART.sounds,id)[1];
const myPacks=()=>window.ART.sounds.filter(x=>!x[2]||x[0]==set.pack||window.YOU?.owns('sounds',x[0])).map(x=>[x[0],x[1]]);
const packList=()=>{const all=myPacks(),left=window.ART.sounds.length-all.length;return fold('pack','Sound set','',packName(set.pack),()=>seg('pack',all)+(left?`<button type="button" class="sr more" id="sPacks"><span><small>${left} more to earn on your You page</small></span><span class="go">›</span></button>`:''))};
const groupRow=([g,label])=>{const k='sn_'+g,v=set[k];return fold(k,label,'',v=='same'?'Same':v=='off'?'Off':packName(v),()=>seg(k,[['same','Same'],...myPacks(),['off','Off']]))};
const srow=(label,note,control)=>`<div class="sr"><span>${label}${note?`<small>${note}</small>`:''}</span>${control}</div>`;
// One line per choice: the name, what it is set to, and the options underneath once it is tapped. One line is open at a time.
let openRow='';
const fold=(k,label,note,value,body)=>`<div class="fold${openRow==k?' open':''}"><button type="button" class="sr" data-fold="${k}" aria-expanded="${openRow==k}"><span>${label}${note?`<small>${note}</small>`:''}</span><span class="val">${value}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></span></button>${openRow==k?`<div class="in">${body()}</div>`:''}</div>`;
const pickrow=(k,label,note,list)=>fold(k,label,note,(list.find(([v])=>String(v)==String(optOf(k)))||list[0])[1],()=>seg(k,list));
const ssec=t=>`<div class="sec"><span class="mono">${t}</span></div>`;
let lookTab='';// 'grad' or 'solid'; empty means the kind that is in use
const onIPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const PAGEHTML={
  looks:()=>{const light=isLight(),look=LOOKS.findIndex(([,o])=>Object.keys(o).every(k=>set[k]==o[k])),grad=lookTab?lookTab=='grad':!!THEMES[set.theme][4];
    const sw=(attr,on,t,col,n)=>`<button type="button" ${attr} aria-pressed="${on}"><span style="background:${pageOf(t,light)}">${col?`<i style="background:${col}"></i>`:''}</span>${n}</button>`,acc=set.accent=='custom'?'var(--acc)':ACCENTS.find(a=>a[0]==set.accent)?.[1];
    return [`<div class="looks">${previewHTML()}
    <div class="segrow">${seg('mode',[['dark','Dark'],['light','Light'],['auto','Auto']])}</div>
    <div class="sec two-tabs" role="group" aria-label="Kind of look"><button type="button" data-ltab="grad" aria-pressed="${grad}">Gradients</button><button type="button" data-ltab="solid" aria-pressed="${!grad}">Solids</button></div>
    <div class="lookg">${LOOKS.map(([n,o,id],k)=>{const t=THEMES[o.theme];return !!t[4]!=grad||(!myLook([n,o,id])&&k!=look)?'':sw(`data-look="${k}"`,k==look,t,ACCENTS.find(x=>x[0]==o.accent)[1],n)}).join('')}${grad?sw('data-theme-k="own"',set.theme=='own',THEMES.own,'','Your own'):''}</div>
    ${grad&&set.theme=='own'?ownHTML():''}
    ${ssec('Adjust')}
    <div class="glass set">${fold('acc','Accent colour','',`<i class="dot" style="background:${acc}"></i>`,()=>`<span class="accs">${ACCENTS.map(([k,a])=>swatch('data-acc',k,set.accent==k,`--a1:${a}`,k)).join('')}</span>
        <label class="hue"><small>Or slide to any colour</small><input type="range" id="hue" min="0" max="359" value="${+set.hue}" aria-label="Accent colour"${set.accent=='custom'?' class="on"':''}></label>`)}
      ${fold('theme','Background','',THEMES[set.theme][0],()=>`<span class="accs bgs">${Object.entries(THEMES).filter(([k])=>myTheme(k)).map(([k,t])=>swatch('data-theme-k',k,set.theme==k,`background:${pageOf(t,light)}`,t[0])).join('')}</span>`)}
      ${THEMES[set.theme][4]?srow('Flip the gradient','',tg('gflip','Flip the gradient')):''}
      ${srow('Background glow','',tg('glow','Background glow'))}</div></div>`]},
  home:()=>[homePreview(),`<div class="glass set">${pickrow('hcard','Card style','',HCARDS)}
      ${set.hcard=='plain'?'':homeColors('hgame','Game card colour','#6d9bff')+homeColors('hword','Word card colour','#f4c95d')}
      ${pickrow('hpz','Puzzle tiles','',HPZ)}
      ${srow('Puzzle names','A wide screen always shows them',tg('hname','Puzzle names'))}
      ${pickrow('hcorner','Corners','',[['auto','Match app'],['square','Square'],['soft','Soft'],['round','Round']])}</div>`,
    `<p class="fine">Tile colours for today's letters are in your collection, on the You page.</p>`],
  logo:()=>{const id=LOGO.current(),stuck=onIPhone&&navigator.standalone;// an iPhone keeps the icon the app was added with
    return [`<div class="glass set one logos" role="group" aria-label="App logo">${LOGO.LOGOS.map(([k,n])=>`<button type="button" data-logo="${k}" aria-pressed="${!stuck&&k==id}"${stuck?' disabled':''}><span>${LOGO.svg(k)}</span>${n}</button>`).join('')}</div>`,
      `<p class="fine">${window.Android?.setLogo?`The icon on your phone changes when you leave the app. It may land in a new spot, so if you can't see it, look in your list of apps.`
      :stuck?`An iPhone keeps the logo an app was added with. To change it, open ${esc(WEB_URL.replace(/^https?:\/\/|\/$/g,''))} in Safari, pick a logo there and add it to your Home Screen again. The new one starts empty, so sign in or make a backup before you delete this one.`
      :onIPhone?'Pick a logo first, then tap Share and Add to Home Screen. An icon you already added keeps its logo.'
      :'This changes the icon on the browser tab, and the one you get if you install the app from here. An icon you already have may keep its logo.'}</p>`]},
  style:()=>[`<div class="looks">${previewHTML()}
    ${ssec('Text')}
    <div class="glass set">${pickrow('font','Font','',FONTS)}
      ${pickrow('size','Text size','',[['m','Normal'],['l','Large'],['xl','Extra large']])}
      ${pickrow('numw','Score numbers','',[['light','Thin'],['bold','Bold']])}</div>
    ${ssec('Tiles')}
    <div class="glass set">${pickrow('fill','See-through','',[['low','Very'],['mid','A little'],['high','Not much']])}
      ${pickrow('edge','Edge','',[['auto','Match look'],['bright','Bright'],['accent','Accent'],['none','None']])}
      ${pickrow('corner','Corners','',[['square','Square'],['soft','Soft'],['round','Round']])}
      ${pickrow('space','Spacing','',[['low','Close'],['mid','Medium'],['high','Roomy']])}
      ${pickrow('card',"Current player's card",'',[['line','Outline'],['fill','Filled']])}</div></div>`],
  screen:()=>[ssec('In a game'),`<div class="glass set">${pickrow('lay','Player layout','',[['tiles','Tiles'],['list','List'],['focus','Focus']])}
      ${srow('Crown on the leader','',tg('crown','Crown on the leader'))}
      ${srow('Keep screen on','',tg('wake','Keep screen on'))}</div>`,
    ssec('Around the app'),`<div class="glass set">${pickrow('bar','Bottom bar','',[['auto','Match look'],['open','No box'],['box','Box']])}
      ${srow('Leaderboard in Stats','',tg('board','Leaderboard in Stats'))}</div>`],
  keys:()=>[ssec('Fit your phone'),`<div class="glass set">${slide('kh','Key height',36,72)}${slide('klift','Raise it',0,80)}${slide('kw','Side space',-10,40)}</div>`,
    ssec('Letter keys'),`<div class="glass set">${pickrow('kside','One hand','',[['left','Left'],['mid','Off'],['right','Right']])}
      ${pickrow('kgap','Gaps between keys','',[['low','Small'],['mid','Medium'],['high','Large']])}
      ${pickrow('kfont','Letter size','',[['s','Small'],['m','Medium'],['l','Large']])}
      ${pickrow('krows','Layout','Phone adds a space bar, with Backspace above Enter',[['classic','Classic'],['phone','Phone']])}
      ${KB.krows=='classic'?pickrow('kent','Enter key','',[['left','Left'],['right','Right']]):''}
      ${pickrow('klay','Letter order','',KEYLAY)}</div>`,
    ssec('Number keys for scores'),`<div class="glass set">${pickrow('kp','Size','',[['s','Small'],['m','Medium'],['l','Large']])}
      ${pickrow('hand','Add button side','',[['right','Right'],['left','Left']])}
      ${pickrow('ko','Key order','',[['phone','1 2 3 on top'],['calc','7 8 9 on top']])}</div>`,
    ssec('Both'),`<div class="glass set">${pickrow('keys','Key style','',[['tile','Tiles'],['line','Outline'],['bare','Plain'],['solid','Solid']])}
      ${srow('Sound and buzz on keys','',tg('ktap','Sound and buzz on keys'))}
      <button type="button" class="sr" id="sKeys"><span>Put the keyboard back<small>Everything on this phone except number keys and style</small></span><span class="go">›</span></button></div>`],
  games:()=>[ssec('Board game'),`<div class="glass set">${pickrow('sq','Bonus squares','',[['soft','Soft'],['bold','Bright'],['mono','Plain']])}
      ${srow('Zoom in when placing','',tg('zoomin','Zoom in when placing'))}
</div>`,
    ssec('Learning, against the computer'),`<div class="glass set">${srow('Arrange my letters','Puts new tiles into words you can spell',tg('barr','Arrange my letters'))}
      ${srow('Show what words mean','As you spell them, and after each turn',tg('bmean','Show what words mean'))}
      ${pickrow('bhelp','Help button','How often it can show you a whole word',[[0,'Off'],[3,'3 times'],[10,'10 times'],[99,'No limit']])}</div>`,
    ssec('All puzzles'),`<div class="glass set">${srow('Clock while playing','',tg('pzClock','Clock while playing'))}${srow('Share results with friends','They see your scores and times, never your answers',tg('pzShare','Share results with friends'))}</div>`,
    ssec('Card games'),`<div class="glass set">${srow('Show poker','On the Games page, with free credits',tg('cards','Show poker'))}</div>`,
    ssec('Each puzzle'),`<div class="glass set">${window.PUZ.GAMES.map(g=>fold('g-'+g.id,g.name,'',window.PUZ.shown(g)?'':'Hidden',()=>`<div class="gopts">${window.PUZ.options(g).map(([k,label,note,,list])=>list?`<div class="sr col"><span>${label}${note?`<small>${note}</small>`:''}</span>${seg(k,list)}</div>`:srow(label,note,tg(k,label))).join('')}</div>`)).join('')}</div>`],
  rules:()=>[`<div class="glass set one">${pickrow('timer','Turn timer','Ticks for the last 10 seconds',[[0,'Off'],[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']])}
      ${srow('+50 bingo key','Off swaps it for a Clear key',tg('bingo','Bingo key'))}
      ${srow('Count leftover tiles','Asks for each rack when a game ends',tg('racks','Count leftover tiles'))}</div>`],
  sounds:()=>[`<div class="glass set one">${srow('Sounds','',tg('sound','Sounds'))}
      ${set.sound?packList()+pickrow('vol','Volume','',VOLS)+pickrow('pitch','Pitch','',[['low','Lower'],['mid','Normal'],['high','Higher']])+pickrow('echo','Echo','',[['none','None'],['mid','Some'],['high','Lots']]):''}</div>`,
    ...set.sound?[ssec('Change just one kind'),`<div class="glass set">${GROUPS.map(groupRow).join('')}</div>`,
      `<div class="glass set" style="margin-top:12px"><button type="button" class="sr" id="sMix"><span>Surprise me<small>Mixes the sets you have</small></span><span class="go">›</span></button>${GROUPS.some(([g])=>set['sn_'+g]!='same')?`<button type="button" class="sr" id="sSame"><span>Use one set for everything</span><span class="go">›</span></button>`:''}</div>`]:[]],
  feel:()=>[ssec('Vibration'),`<div class="glass set">${srow('Vibration',canBuzz()?'':'Not available in this browser',canBuzz()?tg('buzz','Vibration'):'')}
      ${canBuzz()&&set.buzz?pickrow('force','Strength','',[['soft','Gentle'],['mid','Medium'],['firm','Strong']]):''}</div>`,
    ssec('Motion'),`<div class="glass set">${pickrow('motion','Animations','',[['full','Full'],['reduced','Reduced']])}
      ${srow('Squiggle when the app opens','It suits the sounds you picked',tg('intro','Squiggle when the app opens'))}
      ${set.intro&&motionOK()?golink('sHello','See it now'):''}
      ${srow('Confetti for the winner','',tg('confetti','Confetti'))}</div>`],
  notify:()=>window.PUSH.page()};
const KEYLAY=[['qwerty','Qwerty'],['azerty','Azerty'],['qwertz','Qwertz'],['abc','A to Z']];
const slideVal=k=>k=='kh'&&!KB.kh?'Automatic':k!='kh'&&!KB[k]?'Normal':(k!='kh'&&KB[k]>0?'+':'')+KB[k];
const autoKey=()=>{const e=document.querySelector('.kbp button');return e?Math.round(parseFloat(getComputedStyle(e).minHeight)):52};
const slide=(k,label,min,max)=>`<div class="kslide"><label for="s-${k}">${label}</label><output id="o-${k}">${slideVal(k)}</output><input type="range" id="s-${k}" data-kb="${k}" min="${min}" max="${max}" value="${k=='kh'&&!KB.kh?52:KB[k]}"></div>`;
// The keyboard itself, sitting exactly where it does in a puzzle, so each change can be seen and tried at once.
let tryText='';
const keysPreview=()=>`<div class="kbp" aria-label="Try the keyboard"><div class="try" id="tryT">${esc(tryText.toUpperCase())||'<span>Tap the keys to try them</span>'}</div>${window.PUZ.keyboard()}</div>`;
// The controls for "Your own", shown under the gradients while it is on.
const hueRow=(k,label)=>`<label class="hue"><small>${label}</small><input type="range" data-hue="${k}" min="0" max="359" value="${+set[k]}" aria-label="${label}" class="on"></label>`;
const ownHTML=()=>`<div class="glass set own"><div class="sr col">${hueRow('g1','Top colour')}${hueRow('g2','Bottom colour')}</div>
  ${pickrow('grich','Strength','',[['soft','Soft'],['mid','Medium'],['rich','Rich']])}
  <button type="button" class="sr" id="sDice"><span>Surprise me</span><span class="go">›</span></button></div>`;
const golink=(id,label,note)=>`<button type="button" class="sr" id="${id}"><span>${label}${note?`<small>${note}</small>`:''}</span><span class="go">›</span></button>`;
// On a computer the list stays on the left and the open page is beside it.
function renderSettings(still){const big=BIG?.matches,open=setPage||(big?'looks':''),pg=SETPAGES[open];
  const detail=pg&&[`<header class="hero sub"><button type="button" class="ib" id="sBack" aria-label="Back to Settings"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>${pg[0]}</h1></header>`,...PAGEHTML[open]()],list=()=>[
    `<header class="hero sub"><button type="button" class="ib" id="sBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><h1>Settings</h1></header>`,
    window.ACCT?.row(),window.HERE?.row(),
    `<div class="glass set pages">${Object.entries(SETPAGES).map(([k,[t,ic,sum]])=>`<button type="button" class="sr" data-page="${k}"${big&&k==open?' aria-current="true"':''}><i>${ico(ic)}</i><span>${t}<small>${sum()}</small></span><span class="go">›</span></button>`).join('')}</div>`,
    window.Android?.checkUpdate?ssec('Updates')+`<div class="glass set">${golink('sUpdate','Check for updates',AVAIL&&!AVAIL.web?`<span style="color:var(--acc)">Version ${esc(AVAIL.name)} is ready</span>`:`You have version ${VERSION}`)}${srow('Tell me about updates','When you open the app',tg('alerts','Tell me about updates'))}</div>`:'',
    ssec('Games and help'),
    `<div class="glass set">${golink('sShare',`Share ${APP}`,'For Android, iPhone and computers')}${golink('sJoin',"Join a friend's game",'Watch live scores with a code')}${golink('sBackup','Back up or restore','Move games to a new phone')}${golink('sRules','How to play and score')}${golink('sAbout','About and privacy')}${golink('sReset','Reset settings')}</div>`,
    `<p class="fine" id="sVer">${APP} ${VERSION} · made for Sqigglers</p>`];
  const col=(p,s)=>`<div class="stagger${s?' still':''}">`+p.filter(Boolean).map(stag).join('')+`</div>`,keys=open=='keys'?keysPreview():'';
  const at=$('vSettings').querySelector('.s-list')?.scrollTop||0;
  $('vSettings').innerHTML=big?`<div class="s2"><div class="s-list">${col(list(),true)}</div><div class="s-page">${col(detail,still===true)}${keys}</div></div>`:col(detail||list(),still===true)+keys;
  if(big)$('vSettings').querySelector('.s-list').scrollTop=at;
  R.toggleAttribute('data-keyset',open=='keys');if(open=='keys'&&!KB.kh){const e=$('s-kh');if(e)e.value=autoKey()}}
let setFrom='';// where Settings was opened from, when that was an open puzzle
function openSettingsAt(k,row=''){closeSheets();const from=view;if(from=='game')window.BOARD.leave();show('settings');setFrom=from=='puzzles'||(from=='game'&&G)?from:'';goSetPage(k);if(row){openRow=row;renderSettings(true);document.querySelector('.fold.open')?.scrollIntoView({block:'center'})}}
function goSetPage(k){if(!k&&setFrom){const v=setFrom;setFrom='';return show(v)}if(k)setTop=scrollY;face(k?1:-1);setPage=k;tryText='';openRow=lookTab='';render(true);scrollTo?.(0,k?0:setTop)}
// Easter egg: five quick taps on the version
let eggN=0,eggT=0;
$('vSettings').addEventListener('click',e=>{if(e.target.id=='sVer'){eggN=now()-eggT<700?eggN+1:1;eggT=now();if(eggN==5&&motionOK()){eggN=0;HELLO.wander(set)}return}
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,k=b.closest('[data-opt]')?.dataset.opt;
  const open={sShare:openShare,sJoin:openJoin,sBackup:openBackup,sRules:openRules,sAbout:openAbout,sUpdate:()=>openUpdate(),sAcct:()=>window.ACCT.open()}[b.id];if(open)return open()
  if(b.id=='sHello'){pend=false;return HELLO.show(set)}
  if(d.push)return window.PUSH.flip(d.push);
  if(d.page)return goSetPage(d.page);if(b.id=='sBack'){feel('close');return setPage&&(setFrom||!BIG?.matches)?goSetPage(''):show(upTo)}
  if(d.fold){openRow=openRow==d.fold?'':d.fold;renderSettings(true);document.querySelector('.fold.open>.in')?.classList.add('opening');return}
  if(d.logo){if(d.logo!=LOGO.current()){LOGO.use(d.logo);feel('tick');renderSettings(true)}return}
  if(d.ltab){lookTab=d.ltab;return renderSettings(true)}
  if(d.k&&b.closest('.kbp')){if(d.k=='del')tryText=tryText.slice(0,-1);else if(d.k=='enter')tryText='';else if(d.k=='space')tryText+=tryText&&!tryText.endsWith(' ')?' ':'';else tryText=(tryText+d.k).slice(-14);
    feel(d.k=='del'?'del':'key',4);$('tryT').innerHTML=esc(tryText.toUpperCase()).replace(/ $/,'\u00a0')||'<span>Tap the keys to try them</span>';return}
  if(k){setOpt(k,d.v);if(k=='timer')resetTimer();if(k.startsWith('sn_')){pend=false;if(k=='sn_hello'&&set.intro&&motionOK())HELLO.show(set);else FEEL.sample(k.slice(3),set)}else if(/^(pack|vol|pitch|echo|force)$/.test(k))feel('score',{s:24})}
  else if(d.look)Object.assign(set,LOOKS[+d.look][1]);else if(d.themeK)set.theme=d.themeK;else if(d.acc)set.accent=d.acc;else if(d.hc){const [n,v]=d.hc.split(':');set[n]=v}
  else if(b.id=='sDice'){set.g1=Math.random()*360|0;set.g2=(set.g1+40+Math.random()*280|0)%360;feel('tick')}
  else if(d.sw){if(d.sw.startsWith('show')&&set[d.sw]&&window.PUZ.GAMES.filter(g=>window.PUZ.shown(g)).length<2)return oops('Keep at least one puzzle');setOpt(d.sw,!optOf(d.sw));feel(optOf(d.sw)?'on':'off')}
  else if(b.id=='sPacks')return window.YOU.openSounds();
  else if(b.id=='sMix'){const l=myPacks();GROUPS.forEach(([g])=>set['sn_'+g]=l[Math.random()*l.length|0][0]);feel('score',{s:24})}
  else if(b.id=='sSame'){GROUPS.forEach(([g])=>set['sn_'+g]='same');feel('score',{s:24})}
  else if(b.id=='sKeys'){const old=KB;KB={...KBDEF};toast('Keyboard put back','Undo',()=>{KB=old;saveKB();applyLook();render()})}
  else if(b.id=='sReset'){const old=set,oldKB=KB;set={...DEF,...window.CARDS.fresh()};KB={...KBDEF};toast('Settings reset','Undo',()=>{set=old;KB=oldKB;saveSet();saveKB();applyLook();render()})}
  else return;
  saveSet();saveKB();applyLook();renderSettings(true)});
$('vSettings').addEventListener('input',e=>{const s=e.target.dataset.kb;if(s){KB[s]=+e.target.value;$('o-'+s).textContent=slideVal(s);return applyLook()}const h=e.target.dataset.hue;if(h){if((set[h]/15|0)!=(e.target.value/15|0))feel('tick');set[h]=+e.target.value;return applyLook()}if(e.target.id!='hue')return;if((set.hue/15|0)!=(e.target.value/15|0))feel('tick');set.accent='custom';set.hue=+e.target.value;e.target.classList.add('on');applyLook()});
$('vSettings').addEventListener('change',e=>{if(e.target.dataset.kb)return saveKB();if(e.target.id=='hue'||e.target.dataset.hue){saveSet();renderSettings(true)}});
window.matchMedia?.('(prefers-color-scheme: light)').addEventListener?.('change',()=>{applyLook();if(view=='settings')renderSettings(true)});

/* list clicks (home, stats, players) */
let delUndo=null;
document.addEventListener('click',e=>{if(!e.target.closest('#vHome,#vStats,#vPlayers,#vPuzzles'))return;
  if(e.target.closest('[data-up]')){feel('close');return show(upTo)}
  const n=e.target.closest('[data-new]');if(n)return openSetup(n.dataset.new&&{where:'app',vs:n.dataset.new})
  const o=e.target.closest('[data-open]');if(o)return openGame(o.dataset.open)
  const t=e.target.closest('[data-tool]');if(t)return openTool(t.dataset.tool)
  if(e.target.closest('[data-friends]'))return window.YOU.openFriends();
  const wd=e.target.closest('[data-word]');if(wd)return openWords(wd.dataset.word);
  const pu=e.target.closest('[data-puz]');if(pu)return window.PUZ.open(pu.dataset.puz,true);
  const tg_=e.target.closest('[data-tabgo]');if(tg_)return show(tg_.dataset.tabgo);
  const p=e.target.closest('[data-prof]');if(p)return openProfile(p.dataset.prof);
  if(e.target.closest('#vPlayers')&&window.YOU?.click(e))return;
  if(e.target.closest('#newProf'))return openProfile(null);
  if(e.target.closest('#joinBtn'))return openJoin();
  if(e.target.closest('#moveBtn'))return moveOut();
  if(e.target.closest('#uaGo'))return AVAIL.web?location.reload():openUpdate(AVAIL);
  if(e.target.closest('#uaLater')){mark(LATER_KEY);return render()}
  if(e.target.closest('#contLive')){view='game';return show('game')}
  const d=e.target.closest('[data-del]');if(d){const id=d.dataset.del,i=DB.games.findIndex(g=>g.id==id);if(i<0)return;const g=DB.games.splice(i,1)[0],wasCur=DB.curId==id;if(wasCur){DB.curId=null;if(NET.role=='host')stopHost()}save();render();
    feel('drop');toast('Game deleted','Undo',()=>{DB.games.splice(i,0,g);if(wasCur)DB.curId=id;save();render()})}});

/* ---------- game screen ---------- */
const canEdit=()=>G&&!G.remote;
function canEnter(){if(!G)return false;return !G.remote||(NET.mode=='enter'&&NET.me>=0&&NET.me===G.S.cur)}
function heroP(){return mode=='edit'?G.S.turns[editI].p:mode=='rack'?rackI:G.S.cur}
function keysHTML(){const S=G.S;let ord=set.ko=='calc'?['7','8','9','4','5','6','1','2','3']:['1','2','3','4','5','6','7','8','9'];
  if(set.hand=='left')for(let r=0;r<9;r+=3)ord.splice(r,3,...ord.slice(r,r+3).reverse());
  const k=(v,l,cls,extra)=>`<button type="button" data-k="${v}"${cls?` class="${cls}"`:''}${extra||''}>${l}</button>`,d=i=>k(ord[i],ord[i]);
  const del=k('del','⌫','fn',' aria-label="Delete"')+k('0','0');let go,sp,last;
  if(mode=='edit'){go=k('go','Save','go pri');sp=k('rm','Delete','fn');last=del+k('cancel','Cancel','fn wide2')}
  else if(mode=='rack'){go=k('go',rackI==S.players.length-1?'Finish':'Next','go pri');sp=k('back','Back','fn',rackI==0?' disabled':'');last=del+k('cancel','Cancel','fn wide2')}
  else{go=k('go',draft?'Add '+draft:'Add','go pri',draft?'':' disabled');sp=set.bingo?k('b50','+50','fn acc',' aria-label="Add 50 bingo bonus"'):k('clr','Clear','fn',draft?'':' disabled');
    last=del+k('pass','Pass','fn')+k('hist','History','fn',S.turns.length?'':' disabled')}
  return d(0)+d(1)+d(2)+go+d(3)+d(4)+d(5)+d(6)+d(7)+d(8)+sp+last}
/* Sideways scoreboard. WIDE is a phone lying on its side: scores fill the screen and the keypad opens only when needed.
   SIDE is true while the app itself is holding the screen sideways (Game menu), whatever the phone's rotation lock says. */
let WIDE=false,SIDE=false,padOpen=false;
// BIG is a computer or a big tablet on its side: scores on the left, and the keypad always open beside them.
const wideMq=window.matchMedia?.('(orientation:landscape) and (min-width:540px) and (max-height:520px)');
const landMq=window.matchMedia?.('(orientation:landscape) and (min-width:540px)');
function checkWide(){WIDE=!!(wideMq?.matches||BIG?.matches||(SIDE&&landMq?.matches));R.toggleAttribute('data-wide',WIDE);if(view=='game')renderGame()}
wideMq?.addEventListener?.('change',checkWide);landMq?.addEventListener?.('change',checkWide);BIG?.addEventListener?.('change',()=>{checkWide();if(view=='settings')renderSettings(true)});
const canTurn=()=>!!window.Android?.sideways||matchMedia('(pointer:coarse)').matches;
async function turnPhone(on){if(on==SIDE)return;SIDE=on;
  if(window.Android?.sideways){window.Android.sideways(on);checkWide();return}
  if(!on){try{screen.orientation?.unlock?.();if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}return}
  try{await R.requestFullscreen();await screen.orientation.lock('landscape');checkWide()}// only some browsers allow this
  catch(_){SIDE=false;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});if(!WIDE)toast('Turn your phone on its side. Rotation lock has to be off.')}}
// Games that fill the whole screen, without the phone's own bars. Browsers only allow it right after a tap, and iPhones not at all; then the game fills the window.
// bare is for the card tables, which bring their own look.
function fullScreen(on,bare){const was=R.hasAttribute('data-full')||R.hasAttribute('data-bare');R.toggleAttribute('data-full',!!on&&!bare);R.toggleAttribute('data-bare',!!on&&!!bare);
  if(window.Android?.immersive){if(on!=was)window.Android.immersive(on);return}
  if(on){if(!document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)R.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})}
  else if(was&&document.fullscreenElement&&!SIDE)document.exitFullscreen().catch(()=>{})}
// Where a camera hole or notch cuts into the full screen, in page pixels, from the Android app
window.onEdges=(l,t,r,b)=>Object.entries({l,t,r,b}).forEach(([k,v])=>R.style.setProperty('--cut'+k,v+'px'));
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&SIDE&&!window.Android?.sideways){SIDE=false;checkWide()}});

/* The leader wears a crown once everyone has had a turn, unless all players are level. */
const crowned=r=>set.crown&&G.S.turns.length>=G.S.players.length&&r.w.length<G.S.players.length?r.w:[];
const crownHTML=()=>`<i class="crown" aria-hidden="true">${ART.crown(set.crownk)}</i>`;
let LAST=null;// the turn and leader last drawn, so only real changes are animated
function spot(el,root){if(!el)return null;let x=0,y=0,e=el;while(e&&e!==root){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}return {x,y,w:el.offsetWidth,h:el.offsetHeight}}// where el sits inside root, before any animation
const crownSpot=()=>spot(document.querySelector('#cards .crown'),$('cards'));
function animateChanges(lead,from,typed){const old=LAST,turns=G.S.turns,card=i=>document.querySelector(`#cards [data-p="${i}"]`),cur=mode=='turn'?G.S.cur:old&&old.id==G.id?old.p:G.S.cur;
  LAST={id:G.id,p:cur,lead:lead.join(),n:turns.length};if(!old||old.id!=G.id||!motionOK())return;
  if(turns.length==old.n+1){document.querySelector('.lt button,.lt span')?.classList.add('new');flyScore(turns[turns.length-1],typed)}
  if(old.p!=cur){card(cur)?.classList.add('lit');card(old.p)?.classList.add('dim');document.querySelector('.entry span')?.classList.add('next')}
  if(!lead.length||old.lead==LAST.lead)return;setTimeout(()=>feel('lead'),620);
  const real=card(lead[0]).querySelector('.crown'),to=crownSpot();
  if(lead.length>1||!from||old.lead.includes(',')||!real.animate){lead.filter(i=>!old.lead.split(',').includes(String(i))).forEach(i=>card(i).querySelector('.crown').classList.add('pop'));return}
  // one leader to another: the crown hops across
  const fly=real.cloneNode(true),dx=from.x-to.x,dy=from.y-to.y;fly.classList.add('fly');fly.style.left=to.x+'px';fly.style.top=to.y+'px';$('cards').appendChild(fly);real.style.visibility='hidden';
  const turn=' rotate(-14deg)';
  fly.animate([{transform:`translate(${dx}px,${dy}px)`+turn},{transform:`translate(${dx/2}px,${dy/2-30}px) scale(1.7) rotate(8deg)`,offset:.5},{transform:'translate(0,0)'+turn}],{duration:700,easing:'cubic-bezier(.4,0,.3,1)'}).finished.catch(()=>{}).then(()=>{fly.remove();real.style.visibility=''})}
// The points just added float up from the keypad (or from below the card, when a friend sent them) and land on the player's score.
function flyScore(x,from){const box=document.querySelector('.gw'),to=spot(document.querySelector(`#cards [data-p="${x.p}"] .sc`),box);if(!x.s||!to||!box.animate)return;
  const f=document.createElement('span'),n=document.createRange();f.className='num fly-pts';f.textContent='+'+x.s;f.style.setProperty('--pc',pcol(G,x.p));f.setAttribute('aria-hidden','true');box.appendChild(f);
  const sc=document.querySelector(`#cards [data-p="${x.p}"] .sc`),w=f.offsetWidth,h=f.offsetHeight;
  // the number may be narrower than its box, so aim at the text itself
  n.selectNodeContents(sc);const box2=sc.getBoundingClientRect(),txt=n.getBoundingClientRect(),k=box2.width?to.w/box2.width:1,tx=to.x+(txt.left-box2.left+txt.width/2)*k-w/2,ty=to.y+to.h/2-h/2;
  const sx=from?from.x+from.w-w:tx,sy=from?from.y+from.h/2-h/2:ty+90;
  f.animate([{transform:`translate(${sx}px,${sy}px)`,opacity:from?1:0},{transform:`translate(${sx+(tx-sx)*.55}px,${sy+(ty-sy)*.7}px) scale(1.15)`,opacity:1,offset:.6},{transform:`translate(${tx}px,${ty}px) scale(.7)`,opacity:0}],{duration:560,easing:'cubic-bezier(.35,0,.25,1)',fill:'both'}).finished.catch(()=>{}).then(()=>f.remove());
  sc.animate([{transform:'none'},{transform:'scale(1.09)'},{transform:'none'}],{duration:300,delay:430,easing:'ease-out'})}
// The newest turns, just above the keypad. Tapping one opens it for fixing.
function lastTurnsHTML(){const t=G.S.turns,ed=canEdit(),tag=ed?'button':'span';if(!t.length)return '';
  return `<div class="lt">${t.slice(-6).map((x,k,a)=>{const i=t.length-a.length+k,v=x.kind=='pass'?'Pass':'+'+x.s+(x.bingo?' ★':'');return `<${tag}${ed?` type="button" data-fix="${i}" aria-label="Fix ${esc(G.S.players[x.p])}'s turn, ${v}"`:''}>${gAv(G,x.p,'sm')}${v}</${tag}>`}).reverse().join('')}</div>`}
function cardSub(i){if(mode=='rack')return i==rackI?'Counting tiles':racks[i]!=null?'Rack −'+racks[i]:'';
  const l=G.S.turns.filter(x=>x.p==i).pop();if(!l)return 'No turns yet';
  return l.kind=='pass'?'Passed':'Last +'+l.s+(l.bingo?' ★':'')}
function renderGame(){const box=$('vGame');
  if(!G){box.innerHTML=`<div class="view"><div class="glass empty" style="margin-top:40px"><b>No game open</b><button type="button" class="big pri" style="margin-top:14px" data-tabgo2="new">New game</button></div></div>`;return}
  if(G.B&&!G.S.end)return window.BOARD.render(box,G);
  if(G.S.end&&SIDE)turnPhone(false);// the winner screen is an upright one
  const S=G.S,r=ranking(G),p=S.end?-1:heroP(),wide=WIDE&&!S.end,pad=!S.end&&canEnter()&&(!wide||BIG?.matches||padOpen||mode!='turn'),tx=mode=='turn'&&!S.end?timerText():null;
  const title=S.end?'Game over':mode=='rack'?'End of game':mode=='edit'?'Fix a turn':roundLabel(G)+(wide?' · '+esc(S.players[S.cur])+"'s turn":'');
  let o=`<div class="gtop"><button type="button" class="ib" id="gBack" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span class="ttl"><span>${title}</span></span>`;
  if(canEdit()&&!G.B)o+=`<button type="button" class="ib" id="gUndo" aria-label="Undo"${(S.turns.length||S.end)&&mode=='turn'?'':' disabled'}><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button>`;
  if(wide&&!BIG?.matches&&canEnter()&&mode=='turn')o+=`<button type="button" class="ib${pad?'':' pri mine'}" style="--pc:${pcol(G,p)};--on:${inkOn(pcol(G,p))}" id="gPad">${pad?'Hide keypad':'Enter score'}</button>`;
  if(SIDE&&wide)o+=`<button type="button" class="ib" id="gUp" aria-label="Turn back upright"><svg viewBox="0 0 24 24"><rect x="8" y="3" width="8" height="18" rx="2"/><path d="M4 9v6M20 9v6"/></svg></button>`;
  o+=`<button type="button" class="ib" id="gWords">Check word</button><button type="button" class="ib" id="gMenu" aria-label="More options"><svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></button></div><div class="gw${pad?' keyed':''}">`;
  const live=(NET.role=='host'&&NET.rg&&NET.rg.id==G.id)||G.remote;
  if(live)o+=`<button type="button" class="glass netbar" id="gNet"><span><span class="live-dot"${NET.on?'':' style="background:var(--bad)"'}></span>${G.remote?(NET.mode=='enter'&&NET.me>=0?'Live · you are '+esc(S.players[NET.me]):'Watching live'):(NET.mode=='enter'?'Live · everyone enters scores':'Live · friends are watching')}</span><span class="mono">${NET.on?esc(NET.code):'Reconnecting…'}</span></button>`;
  document.body.style.setProperty('--turn',pcol(G,S.end?r.w[0]:p));// the glow behind the game follows the player
  if(S.end){LAST=null;box.innerHTML=o+summaryHTML()+'</div>';countUp(box);if(canEdit())showPhoto(G);return}
  const lead=crowned(r),crownAt=crownSpot(),typed=spot($('eVal'),box.querySelector('.gw')),ch=Math.max(2,...r.t.map(v=>String(v).length));
  o+=`<div class="cards" id="cards" data-n="${S.players.length}" style="--ch:${ch}">`+S.players.map((nm,i)=>{const on=i==p;
    const tag=!on?'':mode=='turn'?(tx?`<span class="tag${tx.late?' late':''}" id="tmr">${tx.t}</span>`:'<span class="tag">Up</span>'):`<span class="tag">${mode=='edit'?'Fixing':'Counting'}</span>`;
    return `<button type="button" class="pcard${on?' on':''}" data-p="${i}" style="--pc:${pcol(G,i)}" aria-label="${esc(nm)}, ${r.t[i]}${lead.includes(i)?', in the lead':''}"><span class="top">${lead.includes(i)?`<span class="avw">${gAv(G,i,'sm')}${crownHTML()}</span>`:gAv(G,i,'sm')}<span class="nm">${esc(nm)}</span>${tag}</span><span class="num sc" data-cv="${r.t[i]}" data-ck="${G.id}:${i}">${r.t[i]}</span><span class="sub">${cardSub(i)}</span></button>`}).join('')+`</div>`;
  if(!canEnter())o+=wide?'':`<div class="glass locked"><b>${NET.mode=='enter'&&NET.me>=0?'Waiting for '+esc(S.players[S.cur]):'Watching live'}</b><p class="note">Scores update by themselves${NET.mode=='enter'?' and your keypad opens on your turn':''}.</p><div class="two" style="margin-top:14px"><button type="button" class="glass" data-tool="words">Word check</button><button type="button" class="glass" id="gLeave">Leave game</button></div>${NET.mode=='enter'&&NET.me<0?'<button type="button" class="big pri" id="gClaim" style="margin-top:10px">Enter my own scores</button>':''}</div>`;
  else if(pad){const lab=mode=='turn'?S.players[p]:mode=='edit'?'Turn '+(editI+1)+', '+S.players[p]:'Tiles left, '+S.players[p];
    const sub=mode=='turn'?(draft?(bingo?'Includes the 50 bingo bonus':'Tap Add to save'):'Type their score'):mode=='edit'?'Type the right score':'Add up their rack. 0 if they went out';
    const v=draft?(mode=='rack'?'−':'+')+draft+(bingo?'★':''):'0';
    const pc=pcol(G,p);
    o+=`<div class="pad" style="--pc:${pc};--on:${inkOn(pc)}">${mode=='turn'&&(!wide||BIG?.matches)?lastTurnsHTML():''}<div class="entry${draft?' typed':''}"><span><b>${esc(lab)}</b><small>${esc(sub)}</small></span><span class="num v" id="eVal">${v}</span></div><div class="keys" id="keys">${keysHTML()}</div></div>`}
  box.innerHTML=o+'</div>';
  const lt=box.querySelector('.lt'),doc=document.scrollingElement;if(lt&&doc.scrollHeight>doc.clientHeight+1)lt.remove();// a full screen has no room to spare
  countUp(box);animateChanges(lead,crownAt,typed)}
function summaryHTML(){const S=G.S,r=ranking(G),wi=r.w[0];let o='<div class="sum stagger">';
  const names=r.w.map(i=>esc(S.players[i])).join(' & '),next=r.o[r.w.length];
  o+=stag(`<div class="win" style="--pc:${pcol(G,wi)}"><span class="mono">${r.w.length>1?"It's a tie":'Winner'}</span>${gAv(G,wi,'lg')}<b>${names}${r.w.length>1||next===undefined?'':' wins by '+(r.best-r.t[next])}</b>${columnsHTML(r)}</div>`,0);
  if(G.B)o+=stag(`<div class="glass fin">${window.BOARD.picture(G)}</div>`,5);else if(canEdit())o+=stag(`<div id="bp" class="glass bp">${photoHTML()}</div>`,5);
  o+=stag(chartHTML(),5);
  const chips=[],bt=S.turns.reduce((b,x)=>x.kind=='play'&&(!b||x.s>b.s)?x:b,null),b=S.turns.filter(x=>x.bingo).length;
  if(bt)chips.push([bt.s,(bt.w||'best turn')+' · '+S.players[bt.p]]);
  chips.push([b,'bingo'+(b==1?'':'s')],[fmtDur(dur(G)),'game time']);
  o+=stag(`<div class="chips3">${chips.map(([a,l])=>`<div class="glass"><span class="num">${esc(a)}</span><small>${esc(l)}</small></div>`).join('')}</div>`,6);
  o+=stag(`<div class="two"><button type="button" class="glass big" id="gShare">Share results</button>${canEdit()?'<button type="button" class="pri big" id="gRematch">Rematch</button>':'<button type="button" class="glass big" id="gLeave">Leave</button>'}</div>`,7);
  o+=stag(`<p class="note" style="text-align:center">${G.B?'Saved to your games.'+(window.BOARD.isCpu(G)?' Games against the computer don\'t change your stats.':''):canEdit()?'Saved to your games. Undo reopens the game.':'A copy is saved in your games.'}</p>`,8);
  return o+'</div>'}
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const inkOn=h=>lum(h)>.18?'#0d0d10':'#fff';// the readable text colour on a player's colour
/* One column per player in finishing order. Heights show the gap to the winner, not the whole score:
   the last column always keeps room for its label, and a gap under 100 points is not stretched to look bigger. */
function columnsHTML(r){const LOW=104,RISE=156,gap=r.best-r.t[r.o[r.o.length-1]],per=RISE/Math.max(gap,100),adj=G.S.end.adj||[],ch=Math.max(3,...r.t.map(v=>String(v).length));
  return `<ol class="cols" style="--n:${r.o.length};--ch:${ch}">${r.o.map((i,k)=>{const c=pcol(G,i),a=adj[i];
    return `<li style="--c:${c};--on:${inkOn(c)};--h:${Math.round(LOW+RISE-(r.best-r.t[i])*per)}px;--k:${k}"><span class="num" data-cv="${r.t[i]}" data-ck="${G.id}:${i}">${r.t[i]}</span><b>${esc(G.S.players[i])}</b>${a?`<small>${a>0?'+':'−'}${Math.abs(a)} tiles</small>`:''}</li>`}).join('')}</ol>`}
function series(g){const S=g.S,t=S.players.map(()=>0),out=S.players.map(()=>[0]),push=()=>out.forEach((s,i)=>s.push(t[i]));
  S.turns.forEach(x=>{t[x.p]+=x.s;push()});
  if(S.end&&S.end.adj&&S.end.adj.some(a=>a)){S.end.adj.forEach((a,i)=>t[i]+=a);push()}
  return out}
function chartHTML(){const ss=series(G),W=320,H=140,len=ss[0].length;if(len<2)return '';const all=ss.flat(),mn=Math.min(...all),mx=Math.max(...all),rg=mx-mn||1;
  const X=i=>i/(len-1)*W,Y=v=>H-(v-mn)/rg*H;
  const lines=ss.map((s,i)=>{const d=s.map((v,k)=>(k?'L':'M')+X(k).toFixed(1)+','+Y(v).toFixed(1)).join('');const c=pcol(G,i);
    return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;animation:draw 1.2s ${.15*i}s cubic-bezier(.3,.6,.2,1) backwards"/><circle cx="${X(len-1)}" cy="${Y(s[len-1])}" r="4" fill="${c}"/>`}).join('');
  return `<div class="glass chart"><span class="mono">Score over time</span><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Score chart"><style>@keyframes draw{from{stroke-dashoffset:1}}</style>${lines}</svg><div class="lg">${G.S.players.map((nm,i)=>`<span><i style="--c:${pcol(G,i)}"></i>${esc(nm)}</span>`).join('')}</div></div>`}

/* game actions */
function openGame(id){const g=DB.games.find(x=>x.id==id);if(!g)return;G=g;DB.curId=g.S.end?DB.curId:id;draft='';bingo=false;mode='turn';resetTimer();closeSheets();save();show('game')}
function newGame(pids,online){const ps=pids.map(prof);const g={id:uid('g'),start:now(),upd:now(),S:{players:ps.map(p=>p.name),pids:pids.slice(),cur:0,turns:[],end:null}};
  DB.games.push(g);DB.curId=g.id;openGame(g.id);feel('start');if(online)setTimeout(()=>openHost(),300)}
function pop(){const v=$('eVal');if(v){v.classList.remove('pop');void v.offsetWidth;v.classList.add('pop')}}
function after(){save();render();if(NET.role=='host')publishState()}
function reopen(g){g.S.end=null;delete g.S.endAt;DB.curId=g.id;resetTimer();after();feel('undo');toast('Game reopened')}
function applyTurn(g,p,s,kind,bg){const S=g.S;if(S.end)return;
  const rec={p,kind,s,t:now()};if(bg&&kind=='play')rec.bingo=1;S.turns.push(rec);S.cur=(p+1)%S.players.length;resetTimer()}
function act(a){// a local or host action; guests send it to the host instead
  if(G.remote){if(!NET.mq||!NET.on){oops('Not connected yet. Try again in a moment.');return}NET.mq.pub(ROOM.topic(NET.code,'act'),{...a,by:NET.me,aid:uid('a')});toast('Sent');return}
  hostApply(G,a)}
function hostApply(g,a){if(a.a!='turn')return;
  if(a.by!==undefined){// from a friend's phone: only their own turn, and only a sensible score
    if(a.by!==a.p||a.p!==g.S.cur||!Number.isInteger(a.s)||a.s<0||a.s>9999)return;a.kind=a.kind=='pass'?'pass':'play';feel('turn')}
  applyTurn(g,a.p,a.s,a.kind,a.bingo);if(g===G&&mode=='turn'){draft='';bingo=false}after()}
function key(k){if(!G||G.S.end||!canEnter())return;const S=G.S,max=mode=='rack'?3:4,full=/^\d$/.test(k)&&draft.length>=max&&draft!='0';if(full){feel('err');const v=$('eVal');v?.classList.remove('shake');void v?.offsetWidth;return v?.classList.add('shake')}if(/^\d$/.test(k))feel('key',+k);else if(k=='del'||k=='clr')feel('del');
  if(/^\d$/.test(k)){padOpen=true;if(draft.length<max)draft=draft=='0'?k:draft+k}
  else if(k=='del'){draft=draft.slice(0,-1);if(!draft)bingo=false}
  else if(k=='clr'){draft='';bingo=false}
  else if(k=='b50'){if(mode!='turn')return;const v=parseInt(draft,10)||0;draft=String(bingo?v-50:v+50);bingo=!bingo;feel(bingo?'on':'off');if(draft=='0')draft=''}
  else if(k=='go'){
    if(mode=='turn'){if(!draft)return;const s=parseInt(draft,10),bg=bingo&&s>=50;feel('score',{s,bingo:bg});draft='';bingo=false;padOpen=false;return act({a:'turn',p:S.cur,s,kind:'play',bingo:bg})}
    if(mode=='edit'){const x=S.turns[editI];x.s=parseInt(draft,10)||0;x.kind=x.s?'play':'pass';if(x.s<50)delete x.bingo;mode='turn';draft='';after();feel('add');toast('Turn '+(editI+1)+' updated');return}
    racks[rackI]=parseInt(draft,10)||0;if(rackI==S.players.length-1)return finishRacks();rackI++;draft=racks[rackI]?String(racks[rackI]):''}
  else if(k=='pass'){feel('pass');draft='';bingo=false;padOpen=false;return act({a:'turn',p:S.cur,s:0,kind:'pass'})}
  else if(k=='hist')return openHist();
  else if(k=='cancel'){mode='turn';draft=''}
  else if(k=='back'){racks[rackI]=parseInt(draft,10)||0;if(rackI>0)rackI--;draft=String(racks[rackI]||'')}
  else if(k=='rm'){if(!delArm){delArm=true;const b=document.querySelector('[data-k=rm]');if(b){b.textContent='Tap again';b.classList.add('warn')}return}
    S.turns.splice(editI,1);S.cur=S.turns.length?(S.turns[S.turns.length-1].p+1)%S.players.length:0;mode='turn';draft='';delArm=false;after();feel('drop');toast('Turn deleted');return}
  delArm=false;renderGame();if(/^\d$/.test(k)||k=='b50')pop()}
function finishRacks(){const S=G.S,v=racks.map(x=>x||0),out=v.map((x,i)=>x===0?i:-1).filter(i=>i>=0),sum=v.reduce((a,b)=>a+b,0),adj=v.map(x=>-x);
  if(out.length==1)adj[out[0]]+=sum;// whoever went out collects everyone else's leftover tiles
  finishGame(adj)}
function finishGame(adj){const had=window.YOU?.earned();G.S.end={adj};G.S.endAt=now();mode='turn';draft='';DB.curId=null;after();window.YOU?.news(had);
  scrollTo?.(0,0);celebrate(G)}
// Did the person holding this phone lose, to the computer or a friend far away? Around one table, somebody always won.
const beaten=(g,w)=>w.length==1&&!!g.B&&(window.BOARD.isCpu(g)?!!g.B.bots[w[0]]:!!g.M&&prof(g.S.pids[w[0]])?.me!==true);
function celebrate(g){setTimeout(()=>{const r=ranking(g);if(beaten(g,r.w))return feel('lose');feel(r.w.length>1?'tie':'win');setTimeout(()=>confetti([pcol(g,r.w[0]),'#fff','#ffc93d']),620)},200)}
function editTurn(i){closeSheets();mode='edit';editI=i;delArm=false;const s=G.S.turns[i].s;draft=s?String(s):'';bingo=false;renderGame()}
$('vGame').addEventListener('click',e=>{if(G&&G.B&&!G.S.end&&window.BOARD.click(e))return;if(!G&&e.target.closest('[data-tabgo2]'))return openSetup();
  const k=e.target.closest('[data-k]');if(k&&!k.disabled)return key(k.dataset.k);
  const t=e.target.closest('[data-tool]');if(t)return openTool(t.dataset.tool);
  const f=e.target.closest('[data-fix]');if(f)return editTurn(+f.dataset.fix);
  const c=e.target.closest('.pcard');if(c){if(canEdit()&&!G.S.end&&mode=='turn'){const p=+c.dataset.p;if(G.S.cur!=p){G.S.cur=p;resetTimer();draft='';bingo=false;after();return}}
    if(WIDE&&!BIG?.matches&&canEnter()&&mode=='turn'&&!padOpen&&+c.dataset.p==G.S.cur){padOpen=true;renderGame()}return}
  const id=(e.target.closest('button')||{}).id;
  if(id=='gBack')return leaveGameView();
  if(id=='gUndo')return undo();
  if(id=='gPad'){padOpen=!padOpen;return renderGame()}
  if(id=='gUp')return turnPhone(false);
  if(id=='gWords')return openWords();
  if(id=='gMenu')return openMenu();
  if(id=='gNet')return G.remote?openJoinInfo():openHost();
  if(id=='gShare')return shareScores();
  if(id=='bpSnap'||id=='bpPick')return askPhoto(G,id=='bpSnap');
  if(id=='bpOpen')return openPhoto(G);
  if(id=='gRematch')return G.B?window.BOARD.again(G):newGame(G.S.pids.filter(prof).length==G.S.pids.length?G.S.pids:G.S.players.map(n=>profileFor(n).id));
  if(id=='gLeave')return leaveRemote();
  if(id=='gClaim')return openClaim()});
function undo(){if(!canEdit()||G.B)return;const S=G.S;if(S.end){reopen(G);return}if(mode!='turn'||!S.turns.length)return;
  const x=S.turns.pop();S.cur=x.p;draft='';bingo=false;resetTimer();after();feel('undo');toast('Undid '+S.players[x.p]+"'s turn")}
function leaveGameView(){feel('close');window.BOARD.leave();padOpen=false;mode='turn';draft='';show('home')}
document.addEventListener('keydown',e=>{if(view!='game'||!G||G.S.end||$('sheets').children.length||e.target.matches?.('input,textarea'))return;if(G.B)return window.BOARD.key(e);
  if(/^\d$/.test(e.key)){e.preventDefault();key(e.key)}else if(e.key=='Backspace'){e.preventDefault();key('del')}else if(e.key=='Enter'&&!e.target.closest?.('button')){e.preventDefault();key('go')}});
/* ---------- share ---------- */
function scoreSheet(g){const S=g.S,r=ranking(g),d=new Date(g.start);
  let s=APP+' · '+d.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric',year:'numeric'})+(S.end?'':' · in progress, '+roundLabel(g).toLowerCase())+'\n\n';
  s+=r.o.map((i,k)=>(S.end&&r.w.includes(i)?'🏆 ':(k+1)+'. ')+S.players[i]+'  '+r.t[i]).join('\n');
  return s+'\n\nScore sheet\n'+S.players.map((n,i)=>n+': '+(S.turns.filter(x=>x.p==i).map(x=>x.kind=='pass'?'–':x.s+(x.bingo?'★':'')).join(', ')||'no turns')+(S.end&&S.end.adj&&S.end.adj[i]?' | racks '+(S.end.adj[i]>0?'+':'')+S.end.adj[i]:'')).join('\n')}
async function shareScores(){const s=scoreSheet(G);if(window.Android?.share){window.Android.share(s);return}
  if(navigator.share){try{await navigator.share({title:APP,text:s});return}catch(e){if(e&&e.name=='AbortError')return}}
  try{await navigator.clipboard.writeText(s);toast('Score sheet copied')}catch(_){toast('Could not share on this device')}}
/* ---------- board photos ----------
   Photos are too big for localStorage, so they live in IndexedDB under the game's id. g.photo is when it was taken. */
let phDB=null;
function photoStore(write,fn){phDB=phDB||new Promise((ok,no)=>{const r=indexedDB.open('ru-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  phDB.catch(()=>{phDB=null});
  return phDB.then(db=>new Promise((ok,no)=>{const t=db.transaction('p',write?'readwrite':'readonly'),q=fn(t.objectStore('p'));t.oncomplete=()=>ok(q.result);t.onabort=t.onerror=()=>no(t.error)}))}
const getPhoto=id=>photoStore(false,s=>s.get(id));
let PH={id:null,url:''};// the photo on screen
function setPhotoUrl(id,blob){if(PH.url)URL.revokeObjectURL(PH.url);PH={id,url:blob?URL.createObjectURL(blob):''}}
function photoHTML(){if(!G.photo)return `<span class="mono">Board photo</span><p class="note">Keep a picture of the final board with this game.</p><div class="two"><button type="button" class="big pri" id="bpSnap">Take photo</button><button type="button" class="glass big" id="bpPick">Choose photo</button></div>`;
  return `<button type="button" id="bpOpen" aria-label="Open the board photo">${PH.id==G.id&&PH.url?`<img src="${PH.url}" alt="The final board">`:''}</button>`}
function drawPhoto(g){const b=$('bp');if(b&&G===g)b.innerHTML=photoHTML()}
async function showPhoto(g){if(!g.photo||(PH.id==g.id&&PH.url))return;let b;try{b=await getPhoto(g.id)}catch(_){return}
  if(b)setPhotoUrl(g.id,b);else{delete g.photo;save()}// the scores can come back from a phone backup without the photo
  drawPhoto(g)}
const PHW_KEY='ru-photo';// the game waiting for a photo: Android can close the app while the camera is open
function askPhoto(g,camera){try{localStorage.setItem(PHW_KEY,g.id)}catch(_){}
  const i=document.createElement('input');i.type='file';i.accept='image/*';if(camera)i.setAttribute('capture','environment');i.hidden=true;
  document.querySelectorAll('.phin').forEach(x=>x.remove());i.className='phin';document.body.appendChild(i);// iPhones drop the answer of an input that is not on the page
  i.addEventListener('change',()=>{const f=i.files[0];i.remove();if(f)savePhoto(g,f)});i.click()}
async function shrink(file){const u=URL.createObjectURL(file),im=new Image();
  try{im.src=u;await im.decode();const k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    return await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('no picture')),'image/jpeg',.82))}finally{URL.revokeObjectURL(u)}}
async function savePhoto(g,file){try{localStorage.removeItem(PHW_KEY)}catch(_){}
  let b;try{b=await shrink(file)}catch(_){oops('That picture could not be opened');return}
  try{await photoStore(true,s=>s.put(b,g.id))}catch(_){oops('Could not save the photo. Your phone may be out of space.');return}
  g.photo=now();setPhotoUrl(g.id,b);save();drawPhoto(g);feel('add');toast('Photo saved with this game')}
function openPhoto(g){if(PH.id!=g.id||!PH.url)return;let arm=false;
  const w=sheet(`<img class="bpfull" src="${PH.url}" alt="The final board"><p class="note" style="margin-top:10px">${esc(g.S.players.map((n,i)=>n+' '+totals(g)[i]).join(' · '))}. ${fmtDate(g.start)}</p>
    <div class="menu" style="margin-top:14px"><button type="button" id="bpShare">Share photo</button><button type="button" id="bpNew">Take a new one</button><button type="button" id="bpOther">Choose another</button><button type="button" id="bpDel" style="color:var(--bad)">Delete photo</button></div>`,{title:'Board photo'});
  w.addEventListener('click',async e=>{const b=e.target.closest('button'),id=b&&b.id;
    if(id=='bpShare')sharePhoto(g);else if(id=='bpNew'||id=='bpOther'){closeTop();askPhoto(g,id=='bpNew')}
    else if(id=='bpDel'){if(!arm){arm=true;b.textContent='Tap again to delete';return}
      try{await photoStore(true,s=>s.delete(g.id))}catch(_){toast('Could not delete the photo');return}
      delete g.photo;setPhotoUrl(null);save();closeTop();drawPhoto(g);feel('drop');toast('Photo deleted')}})}
const asDataUrl=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function sharePhoto(g){try{const b=await getPhoto(g.id);
    if(window.Android?.sharePhoto){window.Android.sharePhoto((await asDataUrl(b)).split(',')[1]);return}
    const f=new File([b],'scrabble-board.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}
    const a=document.createElement('a');a.href=PH.url;a.download=f.name;a.click()}catch(e){if(!e||e.name!='AbortError')toast('Could not share on this device')}}
// The camera's picture, when Android closed the app before it could be handed over.
async function rescuePhoto(){let id=null;try{id=localStorage.getItem(PHW_KEY);localStorage.removeItem(PHW_KEY)}catch(_){}
  const raw=window.Android?.lostPhoto?.(),g=raw&&DB.games.find(x=>x.id==id);if(!g)return;
  if(G!==g||view!='game')openGame(g.id);savePhoto(g,await (await fetch('data:image/jpeg;base64,'+raw)).blob())}
// Photos of deleted games go at the next start, so Undo can still bring one back until then.
function sweepPhotos(all){if((!all&&!DB.games.length)||!window.indexedDB)return;const keep=new Set(DB.games.map(g=>g.id));
  photoStore(false,s=>s.getAllKeys()).then(k=>{const old=k.filter(x=>!keep.has(x));if(old.length)return photoStore(true,s=>{let q;old.forEach(x=>q=s.delete(x));return q})}).catch(()=>{})}
/* ---------- sheets ---------- */
function sheet(html,opts){opts=opts||{};const w=document.createElement('div');w.className='over';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');
  w.innerHTML=`<div class="dlg${opts.cls?' '+opts.cls:''}"><div class="dhead"><h2>${opts.title||''}</h2><button type="button" class="x" data-close aria-label="Close">✕</button></div><div class="body">${html}</div></div>`;
  if(pend)feel('open');$('sheets').appendChild(w);w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-close]')){feel('close');closeTop()}});w.onclose=opts.onclose;return w}
function closeTop(){const s=$('sheets').lastElementChild;if(!s)return;const box=s.firstElementChild,top=box.scrollTop;s.remove();s.onclose&&s.onclose();
  if(!motionOK()||!s.animate)return;
  // It is gone as far as the app is concerned. What slides away is a picture of it, with its ids turned into classes so nothing finds it by mistake.
  s.querySelectorAll('[id]').forEach(e=>{e.classList.add('was-'+e.id);e.removeAttribute('id')});s.classList.add('bye');s.inert=true;document.body.appendChild(s);box.scrollTop=top;setTimeout(()=>s.remove(),210)}
// Pull a sheet down by its top to put it away.
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('#sheets .dhead');if(!h||e.button||e.target.closest('button')||matchMedia('(min-width:700px)').matches)return;const w=h.closest('.over'),box=w.firstElementChild;
  let y=0,v=0,t=e.timeStamp,last=e.clientY;
  const move=m=>{if(m.pointerId!=e.pointerId)return;y=Math.max(0,m.clientY-e.clientY);const dt=m.timeStamp-t;if(dt>0)v=.6*v+.4*(m.clientY-last)/dt;t=m.timeStamp;last=m.clientY;box.style.animation='none';box.style.translate=`0 ${y}px`},
    end=m=>{if(m.pointerId!=e.pointerId)return;removeEventListener('pointermove',move);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);if(!w.isConnected||!y)return;
      if(m.type=='pointerup'&&(y>110||v>.6&&y>24)&&$('sheets').lastElementChild===w){feel('close');return closeTop()}
      box.style.translate='';if(motionOK())box.animate?.([{translate:`0 ${y}px`},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,1.2,.4,1)'})};
  addEventListener('pointermove',move);addEventListener('pointerup',end);addEventListener('pointercancel',end)});
function closeSheets(){while($('sheets').lastElementChild)closeTop()}
document.addEventListener('focusin',e=>{const el=e.target;if(!el.matches?.('input,textarea'))return;const go=()=>{try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}};setTimeout(go,320);setTimeout(go,750)});
window.visualViewport?.addEventListener('resize',()=>{const el=document.activeElement;if(el&&el.matches?.('input,textarea'))try{el.scrollIntoView({block:'center'})}catch(_){}});

/* new game setup */
let SU=null;
// pre: choices already made, such as {where:'app',vs:'cpu'}
function openSetup(pre){closeSheets();const last=DB.games.slice().sort((a,b)=>b.upd-a.upd)[0];
  let pids=last?last.S.pids.filter(prof).slice(0,MAX_PLAYERS):[];if(!pids.length){const me=DB.profiles.find(p=>p.me);if(me)pids=[me.id]}
  const me=DB.profiles.find(p=>p.me)?.id||pids[0]||DB.profiles[0]?.id||null,cpu=last?.B?.bots.find(Boolean);
  SU={pids,online:false,where:last?.B?'app':'table',vs:last?.M?'net':last?.B&&!cpu?'pass':'cpu',foes:[],lv:cpu||'easy',me,...pre};const w=sheet('',{title:'New game'});w.id='setupS';renderSetup();
  w.addEventListener('click',setupClick);w.addEventListener('keydown',e=>{if(e.target.id=='npName'&&e.key=='Enter'){e.preventDefault();addNewName()}})}
function renderSetup(){const w=$('setupS');if(!w)return;const sel=SU.pids.map(prof).filter(Boolean),rest=DB.profiles.filter(p=>!SU.pids.includes(p.id)).map(p=>[p,pstats(p).gs.length]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
  const ok=sel.length>=MIN_PLAYERS,more=sel.length<MAX_PLAYERS;
  const two=(k,o)=>`<div class="pickseg" role="group">${o.map(([v,l])=>`<button type="button" data-su="${k}" data-v="${v}" aria-pressed="${SU[k]==v}">${l}</button>`).join('')}</div>`,app=SU.where=='app';
  const top=two('where',[['table','Keep score'],['app','Play in the app']])+(app?two('vs',[['cpu','Computer'],['net','Online'],['pass','Pass phone']]):'');
  if(app&&SU.vs=='net'){w.querySelector('.body').innerHTML=top+window.ONLINE.setup(SU.foes);return}
  if(app&&SU.vs=='cpu'){w.querySelector('.body').innerHTML=top+cpuSetup();return}
  w.querySelector('.body').innerHTML=top+`<p class="note">${app?`${MIN_PLAYERS} to ${MAX_PLAYERS} people share this phone. Tiles stay hidden between turns.`:`For a real board on the table. ${MIN_PLAYERS} to ${MAX_PLAYERS} players, in turn order.`}</p>
    <div class="sel" style="margin-top:12px">${sel.map((p,i)=>`<div class="selp"><span class="n">${i+1}</span>${pAv(p)}<b>${esc(p.name)}</b><span class="row" style="gap:4px">${i>0?`<button type="button" class="x" data-up="${i}" aria-label="Move ${esc(p.name)} up">↑</button>`:''}<button type="button" class="x" data-rm="${i}" aria-label="Remove ${esc(p.name)}">✕</button></span></div>`).join('')}</div>
    ${more?`<div class="addp"><input type="text" id="npName" maxlength="20" placeholder="New player name" aria-label="New player name" autocomplete="off" enterkeyhint="done"><button type="button" class="glass" id="npAdd">Add</button></div>`:''}
    ${rest.length&&more?`<span class="mono lbl">Saved players</span><div class="pchips">${rest.slice(0,16).map(p=>`<button type="button" data-addp="${p.id}">${pAv(p)}${esc(p.name)}</button>`).join('')}</div>`:''}
    ${sel.length>1?'<div class="row" style="margin-top:12px"><button type="button" class="chip" id="suShuffle">Shuffle order</button></div>':''}
    ${app?'':`<div class="sr" style="margin-top:14px;border-top:1px solid var(--edge)"><span>Share live with friends<small>They join with a code to watch, or enter their own scores</small></span><button type="button" class="tg" role="switch" id="suOnline" aria-checked="${SU.online}" aria-label="Share live with friends"></button></div>`}
    <button type="button" class="big pri" id="suStart" style="margin-top:16px"${ok?'':' disabled'}>Start game</button>`}
function cpuSetup(){const me=prof(SU.me),rec=me?window.BOARD.record(me.id):{};
  return `<div class="foes">${Object.entries(window.BOARD.BOTS).map(([k,b])=>{const r=rec[k];return `<button type="button" data-su="lv" data-v="${k}" aria-pressed="${SU.lv==k}">${avHTML(b.name,b.col,'','',b.art)}<span><b>${b.name} <em>${b.label}</em></b><small>${b.note}</small></span>${r?`<span class="num" aria-label="You ${r[0]}, ${b.name} ${r[1]}">${r[0]}–${r[1]}</span>`:''}</button>`}).join('')}</div>
    ${me?DB.profiles.length>1?`<span class="mono lbl">Playing as</span><div class="pchips">${DB.profiles.slice().sort((a,b)=>(b.id==SU.me)-(a.id==SU.me)).slice(0,8).map(p=>`<button type="button" data-su="me" data-v="${p.id}" aria-pressed="${p.id==SU.me}">${pAv(p)}${esc(p.name)}</button>`).join('')}</div>`:'':`<div class="addp"><input type="text" id="npName" maxlength="20" placeholder="Your name" aria-label="Your name" autocomplete="off" enterkeyhint="done"></div>`}
    <button type="button" class="big pri" id="suStart" style="margin-top:16px">Start game</button>`}
function addNewName(){if(SU.where=='app'&&SU.vs=='cpu')return startSetup();const i=$('npName');const n=(i.value||'').trim();if(!n)return i.focus();const p=profileFor(n);if(SU.pids.includes(p.id))oops(p.name+' is already in');else if(SU.pids.length<MAX_PLAYERS)SU.pids.push(p.id);save();renderSetup();setTimeout(()=>$('npName')?.focus(),30)}
function setupClick(e){const b=e.target.closest('button');if(!b)return;
  if(b.dataset.rm!==undefined)SU.pids.splice(+b.dataset.rm,1);
  else if(b.dataset.up!==undefined){const i=+b.dataset.up;[SU.pids[i-1],SU.pids[i]]=[SU.pids[i],SU.pids[i-1]]}
  else if(b.dataset.addp)SU.pids.push(b.dataset.addp);
  else if(b.id=='suShuffle'){for(let i=SU.pids.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[SU.pids[i],SU.pids[j]]=[SU.pids[j],SU.pids[i]]}toast(prof(SU.pids[0]).name+' goes first')}
  else if(b.id=='npAdd')return addNewName();
  else if(b.id=='suOnline'){SU.online=!SU.online;feel(SU.online?'on':'off')}
  else if(b.dataset.su=='foe')window.ONLINE.pick(SU.foes,b.dataset.v);
  else if(b.dataset.su)SU[b.dataset.su]=b.dataset.v;
  else if(b.id=='suStart')return startSetup();
  else return;renderSetup()}
function startSetup(){const s=SU;if(s.where=='app'&&s.vs=='net')return window.ONLINE.start(s.foes);if(s.where=='app'&&s.vs=='cpu'){if(!prof(s.me)){const i=$('npName'),n=(i?.value||'').trim();if(!n)return i?.focus();const p=profileFor(n);p.me=!DB.profiles.some(x=>x.me);s.me=p.id}
    closeSheets();return window.BOARD.start(Math.random()<.5?[s.me,{bot:s.lv}]:[{bot:s.lv},s.me])}
  closeSheets();return s.where=='app'?window.BOARD.start(s.pids):newGame(s.pids,s.online)}
/* game menu */
function openMenu(){const S=G.S,ed=canEdit()&&!G.B;
  const w=sheet(`<div class="menu">${ed&&S.turns.length?'<button type="button" id="mHist">History <small>tap a turn to fix it</small></button>':''}
    ${ed&&!S.end?`<button type="button" id="mEnd">End game <small>${set.racks?'count leftover tiles':'see the winner'}</small></button>`:''}
    ${!S.end&&canTurn()?`<button type="button" id="mSide">${SIDE?'Turn back upright':'Sideways scoreboard <small>giant scores for the table</small>'}</button>`:''}
    <button type="button" id="mShare">Share scores <small>send the score sheet</small></button>
    ${G.B?'':G.remote?'<button type="button" id="mLeave">Leave live game</button>':`<button type="button" id="mOnline">${NET.role=='host'&&NET.rg&&NET.rg.id==G.id?'Live sharing <small>code '+esc(NET.code)+'</small>':'Share live <small>friends watch on their phones</small>'}</button>`}
    <button type="button" id="mRules">How to play and score</button></div>`,{title:'Game'});
  w.addEventListener('click',ev=>{const id=(ev.target.closest('button')||{}).id;if(!id)return;closeTop();
    if(id=='mHist')openHist();else if(id=='mEnd'){rackI=0;racks=S.players.map(()=>null);draft='';bingo=false;if(set.racks){mode='rack';renderGame()}else finishGame(S.players.map(()=>0))}
    else if(id=='mSide')turnPhone(!SIDE);else if(id=='mShare')shareScores();else if(id=='mOnline')openHost();else if(id=='mLeave')leaveRemote();else if(id=='mRules')openRules()})}
function openHist(){const S=G.S,ed=canEdit()&&!S.end&&!G.B;
  const rows=S.turns.map((x,i)=>`<li data-h="${i}"${ed?' tabindex="0" role="button"':''}><span class="n">${i+1}</span>${gAv(G,x.p,'sm')}<span class="w">${esc(S.players[x.p])}${x.kind=='pass'?' <small>passed</small>':''}</span><span class="s">${x.kind=='pass'?'0':'+'+x.s+(x.bingo?' ★':'')}</span></li>`).reverse().join('')||'<li class="fx">No turns yet.</li>';
  const w=sheet(`<p class="note" style="margin-bottom:10px">${ed?'Tap a turn to change or delete it.':S.end&&canEdit()?'Undo the end of the game to change a turn.':'Latest turn first.'}</p><ul id="hist">${rows}</ul>`,{title:'History'});
  w.addEventListener('click',e=>{const li=e.target.closest('[data-h]');if(li&&ed)editTurn(+li.dataset.h)})}
/* profiles */
function openProfile(id){let p=id?prof(id):null;const isNew=!p;if(isNew){p={id:uid('p'),name:'',c:DB.profiles.length%PAL.length,e:'',created:now()}}
  const w=sheet('',{title:isNew?'New player':'Player'});let arm=false;
  const draw=()=>{const st=window.YOU.stats(p);
    w.querySelector('.body').innerHTML=`<div style="text-align:center">${pAv(p.name?p:{...p,name:'?'},'lg')}</div>
    <span class="mono lbl">Name</span><input type="text" id="pfName" maxlength="20" value="${esc(p.name)}" placeholder="Player name" aria-label="Player name" autocomplete="off">
    <span class="mono lbl">Colour</span><div class="swatches">${PAL.map((c,i)=>`<button type="button" data-c="${i}" style="--c:${c}" aria-label="Colour ${i+1}" aria-pressed="${p.c%PAL.length==i}"></button>`).join('')}</div>
    <span class="mono lbl">Avatar</span><div class="faces">${ART.shown(p).filter(a=>!a[2]||(p.me&&ART.isDev())||a[2][1](st)||p.a==a[0]).map(a=>`<button type="button" data-av="${a[0]}" aria-pressed="${p.a==a[0]}" aria-label="${a[1]}">${ART.face(a[0])}</button>`).join('')}</div><div class="emojis" style="margin-top:8px">${EMOJI.map(em=>`<button type="button" data-em="${em}" aria-pressed="${!p.a&&p.e==em}" aria-label="${em||'Initial'}">${em||'Aa'}</button>`).join('')}</div>
    <div class="addp"><input type="text" id="pfEmoji" maxlength="16" placeholder="Or type any emoji" aria-label="Your own emoji" autocomplete="off" value="${EMOJI.includes(p.e)?'':esc(p.e)}"></div>
    <div class="sr" style="margin-top:12px"><span>This is me<small>Shows first and starts new games</small></span><button type="button" class="tg" role="switch" id="pfMe" aria-checked="${!!p.me}" aria-label="This is me"></button></div>
    ${isNew?'<button type="button" class="big pri" id="pfSave" style="margin-top:14px">Save player</button>':`
    <div class="tiles4" style="margin-top:14px"><div class="glass st"><span class="mono">Games</span><span class="num">${st.gs.length}</span><small>${st.fin} finished</small></div><div class="glass st"><span class="mono">Wins</span><span class="num">${st.w}</span><small>best streak ${st.bs}</small></div><div class="glass st"><span class="mono">Win rate</span><span class="num">${st.rate}%</span><div class="bar"><i style="width:${st.rate}%"></i></div></div><div class="glass st"><span class="mono">Best score</span><span class="num">${st.best||'–'}</span><small>${st.bingos} bingo${st.bingos==1?'':'s'}</small></div></div>
    <span class="mono lbl">Activity</span><div class="glass heat">${heatmap(st.gs,14)}</div>
    ${window.YOU.awards(st)}
    <button type="button" class="glass big" id="pfDel" style="margin-top:16px;color:var(--bad)">${arm?'Tap again to delete':'Delete player'}</button><p class="note" style="margin-top:6px;text-align:center">Deleting keeps their games and scores.</p>`}`};
  draw();
  w.addEventListener('change',e=>{if(e.target.id!='pfEmoji')return;const v=e.target.value.trim(),one=v&&window.Intl?.Segmenter?[...new Intl.Segmenter().segment(v)][0].segment:[...v][0]||'';p.e=one.slice(0,16);delete p.a;if(!isNew)save();const sc=w.querySelector('.dlg').scrollTop;draw();w.querySelector('.dlg').scrollTop=sc;refreshBehind()});
  w.addEventListener('input',e=>{if(e.target.id=='pfName'){p.name=e.target.value;if(!isNew){p.name=p.name.trim()?p.name:p.name;save();refreshBehind()}const av=w.querySelector('.av.lg');if(av&&!p.e&&!p.a)av.textContent=(p.name.trim()[0]||'?').toUpperCase()}});
  w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.close!==undefined)return;
    if(b.dataset.c!==undefined)p.c=+b.dataset.c;else if(b.dataset.em!==undefined){p.e=b.dataset.em;delete p.a}else if(b.dataset.av)p.a=b.dataset.av;
    else if(b.id=='pfMe'){const v=!p.me;DB.profiles.forEach(x=>delete x.me);if(v)p.me=true;feel(v?'on':'off')}
    else if(b.id=='pfSave'){if(!p.name.trim()){oops('Add a name');return}p.name=p.name.trim();const dup=DB.profiles.find(x=>x.name.toLowerCase()==p.name.toLowerCase());if(dup){oops(p.name+' is already a player');return}DB.profiles.push(p);save();closeTop();feel('add');toast('Player added');return refreshBehind()}
    else if(b.id=='pfDel'){if(!arm){arm=true;draw();return}DB.profiles=DB.profiles.filter(x=>x.id!==p.id);save();closeTop();feel('drop');toast('Player deleted');return refreshBehind()}
    else return;
    if(!isNew){if(!p.name.trim())p.name='Player';save()}const sc=w.querySelector('.dlg').scrollTop;draw();w.querySelector('.dlg').scrollTop=sc;refreshBehind()});
  w.onclose=()=>{if(!isNew&&!p.name.trim()){p.name='Player';save()}if(!isNew){DB.games.forEach(g=>{g.S.pids.forEach((id,i)=>{if(id==p.id)g.S.players[i]=p.name})});save()}refreshBehind()}}
function refreshBehind(){if(view!='game')render();else renderGame()}

/* tools */
function openTool(k){if(k=='words')return openWords();
  const base=(DB.games.slice().sort((a,b)=>b.upd-a.upd)[0]?.S.pids.map(prof).filter(Boolean))||[];let sel=new Set((base.length?base:DB.profiles.slice(0,MAX_PLAYERS)).map(p=>p.id));
  const w=sheet('',{title:'Who goes first?'});const draw=()=>{w.querySelector('.body').innerHTML=`<p class="note">Choose who's playing, then pick.</p><div class="pchips" style="margin-top:10px">${DB.profiles.map(p=>`<button type="button" data-tp="${p.id}" aria-pressed="${sel.has(p.id)}" style="${sel.has(p.id)?'background:var(--ink);color:var(--bg)':''}">${pAv(p)}${esc(p.name)}</button>`).join('')||'<p class="note">Add players first, under You.</p>'}</div><div class="pick" id="pk">${[...sel].map(prof).filter(Boolean).map(p=>`<div data-pk="${p.id}">${pAv(p,'sm')}<b>${esc(p.name)}</b></div>`).join('')}</div><button type="button" class="big pri" id="pkGo"${sel.size<2?' disabled':''}>Pick</button>`};draw();
  w.addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(b){sel.has(b.dataset.tp)?sel.delete(b.dataset.tp):sel.add(b.dataset.tp);return draw()}
    const go=e.target.closest('#pkGo');if(!go)return;go.disabled=true;const items=[...w.querySelectorAll('[data-pk]')],win=Math.random()*items.length|0,steps=items.length*3+win;let s=0;
    const step=()=>{if(!w.isConnected)return;items.forEach(x=>x.classList.remove('hl','win'));items[s%items.length].classList.add('hl');
      if(s>=steps||!motionOK()){feel('start');const x=items[win];items.forEach(y=>y.classList.remove('hl'));x.classList.add('hl','win');go.disabled=false;toast(x.querySelector('b').textContent+' goes first!');return}feel('tick');s++;setTimeout(step,50+Math.pow(s/steps,3)*350)};step()})}
/* word check */
const LV={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
let WL=null,WS=null,wlWait=[],DF=null,dfLoading=false,dfWait=null;
// Calls back with the list once it is loaded, or with nothing if it can't be.
function loadWords(cb){if(WL)return cb(WL);wlWait.push(cb);if(wlWait.length>1)return;const done=()=>{const w=wlWait;wlWait=[];w.forEach(f=>f(WL))};
  const s=document.createElement('script');s.src='words.js';s.onload=()=>{WL=window.WORDS.split(' ');WS=new Set(WL);delete window.WORDS;done()};s.onerror=()=>{s.remove();done()};document.head.appendChild(s)}
function loadDefs(){if(DF||dfLoading)return;dfLoading=true;const s=document.createElement('script');s.src='defs.js';s.onload=()=>{DF={d:window.DEFS,r:window.DREFS};delete window.DEFS;delete window.DREFS;if($('dq'))dsearch();dfWait?.();dfWait=null};s.onerror=()=>{dfLoading=false;s.remove()};document.head.appendChild(s)}
function defHTML(q){if(!DF)return '<p class="note">Loading definitions…</p>';const li=a=>'<ol>'+a.map(x=>{const[p,t]=x.includes("|")?x.split("|"):["",x];return `<li>${p?`<span class="pos">${esc(p)}</span>`:''}${esc(t)}</li>`}).join('')+'</ol>';
  if(Object.hasOwn(PLAIN,q))return li([PLAIN[q],...(DF.d[q]||[])]);if(DF.d[q])return li(DF.d[q]);const r=DF.r[q];if(r){const[b,note]=r.split('|');return `<p class="via">${esc(q.toUpperCase())}: ${esc(note)}</p>`+(DF.d[b]?`<p class="note" style="margin:6px 0 2px">${esc(b.toUpperCase())}</p>`+li(DF.d[b]):'')}
  return '<p class="note">No definition available for this word.</p>'}
// Plain meanings for the commonest little words, where the dictionary starts with something odd (IT as computing, ATE as a goddess).
const PLAIN={a:'the word used before one thing: a cat, a house',an:'the word a before a vowel sound: an apple',ate:'had some food; the past of eat',it:'the thing already mentioned',he:'that man or boy',she:'that woman or girl',we:'you and I together',me:'the person speaking',my:'belonging to me',us:'you and me, when something happens to us',him:'that man or boy, when something happens to him',her:'that woman or girl, or belonging to her',his:'belonging to him',its:'belonging to it',our:'belonging to us',you:'the person being spoken to',your:'belonging to you',they:'those people or things',them:'those people or things, when something happens to them',their:'belonging to them',who:'which person',what:'which thing',this:'the one here',that:'the one over there',these:'the ones here',those:'the ones over there',and:'joins two things together: salt and pepper',or:'gives a choice: tea or coffee',but:'however; except',if:'in case something happens',so:'for that reason; very',as:'in the same way; while',at:'in a place or at a time: at home, at noon',by:'near; made or done through someone',in:'inside something',on:'touching the top of something; switched to work',of:'belonging to or made from',off:'away from; not switched on',to:'in the direction of',for:'meant to help or be given to',from:'starting at',with:'together; having',up:'to a higher place',no:'not any; the opposite of yes',not:'makes a sentence say the opposite',now:'at this moment',is:'exists or has a quality; a form of be',am:'the form of be used with I',are:'the form of be used with you, we and they',was:'the past of is',were:'the past of are',be:'to exist or to have a quality',been:'a form of be: I have been there',do:'to carry out an action',does:'carries out an action; a form of do',did:'the past of do',done:'finished',go:'to move from one place to another',goes:'moves from one place to another',gone:'no longer here; a form of go',went:'the past of go',come:'to move toward the speaker',came:'the past of come',make:'to build or create something',made:'built or created; the past of make',have:'to own or hold something',has:'owns or holds something; a form of have',had:'owned or held; the past of have',get:'to receive or fetch something',got:'received or fetched; the past of get',give:'to hand something to someone',take:'to pick up and carry away',see:'to notice with your eyes',saw:'a tool with teeth for cutting wood; also the past of see',say:'to speak words',can:'to be able to; also a metal container for food',will:'is going to; also a paper that says who inherits things',may:'is allowed to; might',let:'to allow',put:'to place something somewhere',run:'to move fast on foot',ran:'moved fast on foot; the past of run',sit:'to rest on your bottom, as on a chair',set:'to put in place; also a group of things that belong together',all:'every one; the whole amount',any:'one or some, no matter which',one:'the number 1',two:'the number 2',ten:'the number 10',new:'made or found a short time ago',old:'having lived or existed for a long time',out:'not inside',over:'above; finished',under:'below',here:'in this place',there:'in that place',then:'at that time; next',when:'at what time',where:'in what place',how:'in what way',why:'for what reason',eat:'to put food in your mouth and swallow it',too:'also; more than enough',very:'to a high degree',some:'an amount that is not exact',more:'a larger amount',than:'used to compare two things: taller than me',like:'to enjoy; similar to',use:'to do something with a tool or thing'};
const ADULT=/\b(sex\w*|copulat\w*|genital\w*|penis|vagina\w*|semen|spermatozoa|orgasm\w*|masturbat\w*|prostitut\w*|erotic\w*|intercourse|obscene|vulgar|offensive|ethnic slur|disparag\w*|derogat\w*|street names?)\b/i;
// One short meaning of a word, for the board game: {pos, text}, or nothing if there is none. ready() is called if it has to load first.
function meaning(word,ready){if(!DF){if(ready){loadDefs();dfWait=ready}return null}const q=word.toLowerCase(),r=DF.r[q];
  const pick=(list,kind)=>{const a=(list||[]).map(x=>x.split('|')),ok=a.filter(x=>!ADULT.test(x[1])),l=ok.length?ok:a,[pos,text]=l.find(x=>x[0]==kind)||l[0]||[];return text?{pos,text:text.replace(/[:;,.\s]+$/,'')}:null};
  if(Object.hasOwn(PLAIN,q))return {pos:'',text:PLAIN[q]};if(DF.d[q])return pick(DF.d[q]);if(!r)return null;
  const [b,note]=r.split('|'),o=Object.hasOwn(PLAIN,b)?{text:PLAIN[b]}:pick(DF.d[b],/^plural/.test(note)?'noun':/^(form|past|-ing)/.test(note)?'verb':/^(more|most|in a way|being)/.test(note)?'adj':'');return {pos:'',text:note+(o?': '+o.text:'')}}
function lower(a,x){let l=0,r=a.length;while(l<r){const m=(l+r)>>1;a[m]<x?l=m+1:r=m}return l}
function chips(arr,max,label){if(!arr.length)return '';return `<span class="mono more">${label} · ${arr.length>max?'first '+max+' of '+arr.length:arr.length}</span>`+arr.slice(0,max).map(w=>`<button type="button" data-w="${w}">${w.toUpperCase()}</button>`).join('')}
const getWords=()=>loadWords(l=>{if(!$('dq'))return;if(!l){$('dres').innerHTML='<span class="note">Could not load the word list.</span>';return}dsearch();loadDefs();window.SAY.load().then(()=>{if($('dq'))dsearch()})});
// How to say the word: a button that says it, and an easy spelling when there is one.
const EAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>';
function sayHTML(q){const S=window.SAY,how=S.spelling(q,w=>WS.has(w)),voice=S.canSpeak();if(!voice&&!how)return '';
  return `<div class="say">${voice?`<button type="button" class="ib" id="dSay" data-say="${q}" aria-label="Say ${q} out loud">${EAR}</button>`:''}<span>${how?`<b>${how}</b><small>Capitals are the strong part.${voice?' Tap twice to hear it slowly.':''}</small>`:S.ready?'<b>Hear it</b><small>No spelling for this one, so the voice is guessing.</small>':'<b>Hear it</b>'}</span></div>`}
function dsearch(){const el=$('dq');if(!el)return;const q=el.value.toLowerCase().replace(/[^a-z?]/g,'').slice(0,15);if(el.value.toLowerCase()!==q)el.value=q.toUpperCase();
  if(!q){$('dres').innerHTML='';$('ddef').innerHTML='';$('dlist').innerHTML='';return}if(!WL){$('dres').innerHTML='<span class="note">Loading word list…</span>';return getWords()}
  if(q.includes('?')){const re=new RegExp('^'+q.replace(/\?/g,'[a-z]')+'$'),m=WL.filter(w=>w.length==q.length&&re.test(w));$('ddef').innerHTML='';$('dres').innerHTML=`<span class="verdict">${m.length?m.length+' match'+(m.length==1?'':'es'):'No matches'}</span>`;$('dlist').innerHTML=chips(m,120,'Matching words');return}
  const ok=WS.has(q),pts=[...q.toUpperCase()].reduce((a,c)=>a+LV[c],0);$('ddef').innerHTML=ok?sayHTML(q)+defHTML(q):'';
  $('dres').innerHTML=`${ok?`<span class="word${WIGGLY.test(q)?' wiggly':''}" aria-hidden="true">${[...q.toUpperCase()].map(c=>`<i class="ltile">${c}<sub>${LV[c]}</sub></i>`).join('')}</span>`:''}<span class="verdict ${ok?'ok':'no'}">${q.toUpperCase()} ${ok?'is a valid word':'is not in the list'}</span>${ok?`<span class="pts">${pts} pts before bonuses</span>`:''}`;
  const i=lower(WL,q),st=[];for(let j=i;j<WL.length&&WL[j].startsWith(q)&&st.length<500;j++)if(WL[j]!==q)st.push(WL[j]);$('dlist').innerHTML=q.length>1?chips(st,60,'Starting with '+q.toUpperCase()):''}
function openWords(word){const w=sheet(`<form id="dictForm" autocomplete="off" role="search"><input type="search" id="dq" placeholder="Type a word" aria-label="Word to check" autocapitalize="characters" spellcheck="false" enterkeyhint="search"></form>
  <p class="note" style="margin:8px 6px 0">Use ? for an unknown letter, like Q?</p><div id="dres" aria-live="polite"></div><div id="ddef"></div><div id="dlist"></div>
  <p class="note" id="dsrc" style="margin-top:16px;font-size:12px">Uses the ENABLE word list (about 168,000 words, free to share), plus newer two-letter words like QI, ZA and OK. It is close to the official North American list but not identical. Definitions come from <a href="https://en-word.net/" target="_blank" rel="noopener">Open English WordNet</a> (CC BY 4.0).</p>`,{title:'📖 Word check'});
  w.querySelector('#dq').addEventListener('input',dsearch);w.querySelector('#dictForm').addEventListener('submit',e=>{e.preventDefault();const q=$('dq').value.toLowerCase();if(WS&&q&&!q.includes('?'))feel(WS.has(q)?'add':'err');$('dq').blur()});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(!b)return;const no=()=>{const n=b.isConnected&&b.parentNode.querySelector('small');if(n)n.textContent='Your phone has no English voice turned on. Look for "text-to-speech" in its settings.'};
    b.classList.remove('on');void b.offsetWidth;b.classList.add('on');window.SAY.speak(b.dataset.say,no)});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b){$('dq').value=b.dataset.w.toUpperCase();dsearch();w.querySelector('.dlg').scrollTop=0}});
  if(word)$('dq').value=word;else setTimeout(()=>$('dq')?.focus(),60);getWords()}

/* rules, about, backup */
function openRules(){sheet(`<div class="rules"><p class="lead">Make words on the board like a crossword. Most points wins.</p>
  <h3>On your turn</h3><ul><li><b>Play a word</b>, then draw back up to 7 tiles.</li><li><b>Swap tiles</b> (only if the bag has 7 or more). You score 0.</li><li><b>Pass</b>. You score 0.</li></ul>
  <h3>Placing a word</h3><ul><li>Tiles go in one straight line and must connect to tiles already on the board.</li><li>The first word covers the centre star, which counts as a double word.</li><li>Every new word you make must be a real word. No names or abbreviations.</li></ul>
  <h3>Scoring</h3><ul><li>Add the tile numbers. Blanks are 0 but can be any letter.</li><li><span class="sq dl">DL</span> doubles a letter, <span class="sq tl">TL</span> triples it. <span class="sq dw">DW</span> doubles the word, <span class="sq tw">TW</span> triples it.</li><li>Bonus squares count only on the turn a tile lands on them.</li><li><b>Bingo:</b> use all 7 tiles for an extra 50. Tap +50.</li></ul>
  <h3>Challenges and the end</h3><ul><li>Challenge a word before the next turn, using Check word. If it's not valid, the player scores 0 (fix it in History).</li><li>The game ends when the bag is empty and someone plays their last tile, or when everyone passes twice. Tap ⋯ then End game and the app does the rack maths.</li></ul>
  <h3>Tile values</h3><div>${[['1','A E I L N O R S T U'],['2','D G'],['3','B C M P'],['4','F H V W Y'],['5','K'],['8','J X'],['10','Q Z'],['0','Blank (2 in the bag)']].map(([a,b])=>`<div class="vrow"><b>${a}</b><span>${b}</span></div>`).join('')}</div></div>`,{title:'How to play and score'})}
function openAbout(){sheet(`<div class="about"><p><b>${APP} ${VERSION}</b>. A score keeper and board game for Scrabble nights with friends, with daily puzzles and card games.</p>
  <p><b>Privacy.</b> No ads and no tracking. You don't need an account, and without one your games and players stay on your phone.</p>
  <p>If you <b>sign in</b>, your games, player names, puzzle progress and settings are saved online so your other phones can have them, along with your username and email address. Your password is stored scrambled, so nobody can read it. If you use Google or Discord, your name and account number there are saved instead. They are stored with Neon, and the site runs on Vercel. Other Sqigglers can't see them, apart from your username: anyone signed in can find it by searching, so friends can add you. Whoever runs Sqiggle could see all of it. If you <b>add a friend</b>, the two of you can see each other's username, picture, level, play style, stats and awards, but not your games or the people you play with. You also see how each other did on the daily puzzles: the score, the time and whether it was solved, never the answers. You can switch that off under Games in Settings. Someone you ask sees your username, picture and level. Friends also see when you have Sqiggle open, unless you turn <b>Online status</b> off in Settings. If you <b>play a friend online</b>, that game is kept online too, and everyone in it sees its board, words and scores, and each other's username, picture and level, but never each other's tiles. <b>Delete account</b> in Settings removes all of it at once.</p>
  <p>If you turn on <b>notifications</b>, they are sent through OneSignal, which gets an id for your phone, its model, language and time zone, the version of the app, and the words of each notification, such as a friend's username and the word they played. It isn't told your name or email address. Nothing goes to OneSignal unless you turn them on.</p>
  <p>If you choose <b>Share live</b> or <b>Join a friend's game</b>, the game's player names and scores go through a free public relay server (HiveMQ or EMQX) under a random 6-letter code, so friends with the code can see them. Board photos are never saved online or sent anywhere unless you share one. The Android app looks for updates on ${new URL(WEB_URL).host} when you open it, which you can turn off in Settings. Nothing else is sent.</p>
  <p><b>Credits.</b> Word list: ENABLE (public domain). The computer players' vocabulary and the common words in puzzles come from SCOWL, copyright 2000-2016 by Kevin Atkinson, used with permission and provided as is without warranty. Definitions: Open English WordNet (CC BY 4.0). Pronunciations: CMU Pronouncing Dictionary, copyright 1993-2015 Carnegie Mellon University, used under its open licence, which comes with the app in saydata.js. Fonts: Manrope and JetBrains Mono (SIL Open Font License).</p>
  <p class="note">Scrabble® is a trademark of Hasbro, Inc. in the US and Canada and of Mattel elsewhere. ${APP} is an unofficial fan-made app and is not affiliated with or endorsed by them.</p></div>`,{title:'About'})}
const enc64=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
function openBackup(){const text=backupText;
  const w=sheet(`<p class="note">${window.ACCT?.me?'Your games are saved to your account. For an extra copy, make a backup':'Your games live only on this phone unless you sign in. Copy a backup'} and keep it somewhere safe, like a note or an email to yourself. To restore, paste a backup and tap Restore. Restoring adds games and never deletes any. Scrabble games from a Bonus Square backup work too. Board photos are not part of a backup.</p>
  <textarea id="bkText" rows="5" spellcheck="false" aria-label="Backup text" style="margin-top:12px">${text()}</textarea><p id="bkMsg" class="note" aria-live="polite" style="margin-top:8px">${DB.games.length} game${DB.games.length==1?'':'s'} and ${DB.profiles.length} player${DB.profiles.length==1?'':'s'} in this backup.</p>
  <div class="acts"><button type="button" class="glass" id="bkCopy">Copy backup</button><button type="button" class="pri" id="bkRestore">Restore</button></div>`,{title:'Back up or restore'});
  w.addEventListener('click',async e=>{const t=w.querySelector('#bkText'),m=w.querySelector('#bkMsg');
    if(e.target.closest('#bkCopy')){t.value=text();try{await navigator.clipboard.writeText(t.value);m.textContent='Copied. Paste it somewhere safe.'}catch(_){t.focus();t.select();m.textContent=document.execCommand('copy')?'Copied. Paste it somewhere safe.':'Select the text above and copy it.'}}
    if(e.target.closest('#bkRestore')){try{const n=restore(readBackup(t.value));m.textContent=`Restored ${n.add} new game${n.add==1?'':'s'}${n.upd?', updated '+n.upd:''}${n.skip?`. Left out ${n.skip} that ${n.skip==1?"isn't":"aren't"} Scrabble`:''}.`;feel('add');refreshBehind()}catch(_){feel('err');m.textContent='That text is not a valid backup.'}}})}
/* ---------- updates inside the Android app ---------- */
const UPD_WHY={network:'Could not reach the update site. Check your internet and try again.',file:'The download did not arrive in one piece. Try again in a minute.',storage:'Your phone needs more free space for this update.',settings:"Could not open Android's settings. Allow installs from this app there, then try again."};
const UPD_KEY='ru-update';// set while the person is on Android's "allow installs" screen, which can restart the app
const updWait=v=>{try{if(v===undefined)return now()-(+localStorage.getItem(UPD_KEY)||0)<6e5;v?localStorage.setItem(UPD_KEY,now()):localStorage.removeItem(UPD_KEY)}catch(_){return false}};
/* Update alerts: on opening the app, and again when coming back to it after a few hours, look for a new version. A popup tells people about it, and a card stays on Home. */
let AVAIL=null,lastLook=0,UP=null;// AVAIL is the new version, or {web:true} when the website has one waiting
const LATER_KEY='ru-later',LOOK_GAP=6*36e5,LATER_GAP=3*864e5,POP_KEY='ru-popped',POP_GAP=20*36e5;
function lookForUpdate(){if(!window.Android?.checkUpdate||!set.alerts||$('updB')||now()-lastLook<LOOK_GAP)return;lastLook=now();window.Android.checkUpdate()}
const seen=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},mark=k=>{try{localStorage.setItem(k,JSON.stringify({code:AVAIL.code||0,at:now()}))}catch(_){}};
const snoozed=()=>{const l=seen(LATER_KEY);return !AVAIL.web&&!!l&&l.code==AVAIL.code&&now()-l.at<LATER_GAP};
// The popup waits for a quiet moment on Home, so it never lands on a game, a puzzle or an open sheet. Some days bring several
// versions, so it shows about once a day at most, and the same version comes back only after three days.
let popT=0;
function popSoon(ms){clearTimeout(popT);if(AVAIL)popT=setTimeout(popUpdate,ms||900)}
function popUpdate(){if(!AVAIL||view!='home'||(!AVAIL.web&&!set.alerts)||snoozed())return;
  const p=seen(POP_KEY),ago=p?now()-p.at:Infinity;if(ago<POP_GAP||(!AVAIL.web&&p&&p.code==AVAIL.code&&ago<LATER_GAP))return;
  if($('sheets').children.length||R.classList.contains('hello')||document.hidden)return popSoon(1500);
  mark(POP_KEY);openUpdate(AVAIL,true)}
function updateBanner(n){if(!AVAIL||(!AVAIL.web&&!set.alerts))return '';
  if(snoozed())return '';
  const notes=Array.isArray(AVAIL.notes)?AVAIL.notes.join('. '):'';
  return stag(`<div class="glass moved" id="updAlert"><b>${AVAIL.web?`A new version of ${APP} is ready`:`Version ${esc(AVAIL.name)} is ready`}</b><p class="note">${AVAIL.web?'Reload to use it. Your games stay.':(notes?esc(notes)+'. ':'')+'Your games stay.'}</p>${AVAIL.web?'<button type="button" class="big pri" id="uaGo">Reload</button>':'<div class="two"><button type="button" class="glass big" id="uaLater">Later</button><button type="button" class="big pri" id="uaGo">Update</button></div>'}</div>`,n())}
function setAvail(v){const had=AVAIL&&AVAIL.code;AVAIL=v;if((v&&v.code)!==had||(v&&v.web)){if(view=='home'||(view=='settings'&&!$('sheets').children.length))render()}popSoon()}
function openUpdate(known,pop){if($('updB'))return;updWait(false);UP=known?{...known,state:known.web?'web':'available',pop}:{state:'checking'};sheet('<div id="updB" aria-live="polite"></div>',{title:'Update '+APP}).addEventListener('click',e=>{const id=(e.target.closest('button')||{}).id;
    if(id=='upLater'){if(!AVAIL?.web)mark(LATER_KEY);closeTop();if(view=='home')render()}else if(id=='upReload')location.reload();
    else if(id=='upGo')startUpdate();else if(id=='upRetry'){UP={state:'checking'};drawUpdate();window.Android.checkUpdate()}else if(id=='upAllow'){updWait(true);window.Android.allowInstalls()}});
  drawUpdate();if(!known)window.Android.checkUpdate()}
function startUpdate(){if(!window.Android.canInstall()){UP={...UP,state:'allow'};return drawUpdate()}UP={...UP,state:'downloading',percent:0};drawUpdate();window.Android.installUpdate()}
function drawUpdate(){const b=$('updB');if(!b||!UP)return;const s=UP.state,btn=(id,l)=>`<button type="button" class="big pri" id="${id}" style="margin-top:16px">${l}</button>`,p=t=>`<p class="note">${t}</p>`,
    ask=(id,l)=>UP.pop?`<div class="two" style="margin-top:16px"><button type="button" class="glass big" id="upLater">Later</button><button type="button" class="big pri" id="${id}">${l}</button></div>`:btn(id,l);
  b.innerHTML=s=='checking'?p('Checking for a new version…')
    :s=='current'?`<p class="lead"><b>You're up to date</b></p>`+p(`Version ${VERSION} is the newest.`)
    :s=='available'||s=='cancelled'?`<p class="lead"><b>Version ${esc(UP.name)} is ready</b></p>`+(Array.isArray(UP.notes)?`<ul class="note upn">${UP.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'')+p(`You have ${VERSION}. The download is ${(UP.size/1048576).toFixed(1)} MB, and your games stay.`)+ask('upGo','Update now')
    :s=='web'?`<p class="lead"><b>A new version is ready</b></p>`+p('Reload to use it. Your games stay.')+ask('upReload','Reload')
    :s=='allow'?`<p class="lead"><b>One thing to allow first</b></p>`+p(`Android needs your OK before ${APP} can install its own updates. Turn on “Allow from this source”, then come back here. You only do this once.`)+btn('upAllow','Open Android settings')
    :s=='downloading'?`<p class="lead"><b>Downloading… ${UP.percent|0}%</b></p><div class="upbar"><i style="width:${UP.percent|0}%"></i></div>`
    :s=='installing'?p('Getting the update ready…')
    :s=='confirm'?`<p class="lead"><b>Tap Update when Android asks</b></p>`+p(`${APP} closes to finish. Open it again afterwards.`)+btn('upGo','Ask me again')
    :`<p class="lead"><b>That didn't work</b></p>`+p(UPD_WHY[UP.why]||'Android could not install the update. Your app and games are unchanged.')+btn('upRetry','Try again')}
window.onAppUpdate=m=>{if(m.state=='available')setAvail(m);else if(m.state=='current')setAvail(null);else if(m.state=='error'&&!$('updB'))lastLook=now()-LOOK_GAP+6e5;// offline: try again in ten minutes
  if(!$('updB')||!UP)return;const auto=UP.auto&&m.state=='available';UP={...UP,...m,auto:false};auto?startUpdate():drawUpdate()};
window.onAppResume=()=>{lookForUpdate();if(!window.Android?.canInstall||!updWait()||!window.Android.canInstall())return;
  updWait(false);if($('updB')&&UP&&UP.name)return startUpdate();if(!$('updB')){openUpdate();UP.auto=true}};

/* ---------- moving games from the old web address ---------- */
function moveOut(){const u=WEB_URL+'#move='+backupText();if(u.length>1.5e6){toast('Too many games for a link. Use the backup instead.');return openBackup()}location.href=u}
function openMoveIn(raw){let d;try{d=readBackup(decodeURIComponent(raw))}catch(_){toast('That link did not hold any games');return}
  const g=d.games.length,w=sheet(`<p class="note">Add ${g} saved game${g==1?'':'s'} and ${d.profiles.length} player${d.profiles.length==1?'':'s'} to ${APP} here? Nothing already here is removed.</p><button type="button" class="big pri" id="mvGo" style="margin-top:16px">Add my games</button>`,{title:'Bring your games over'});
  w.addEventListener('click',e=>{if(!e.target.closest('#mvGo'))return;const n=restore(d);closeTop();show('home');toast(n.add?n.add+' game'+(n.add==1?'':'s')+' added':'Your games were already here')})}

/* ---------- online play ---------- */
function publishState(){if(NET.role!='host'||!NET.mq)return;const g=DB.games.find(x=>x.id==NET.rg.id);if(!g)return;
  const cols=g.S.pids.map((id,i)=>pcol(g,i)),ems=g.S.pids.map(id=>(prof(id)||{}).e||''),avs=g.S.pids.map(id=>(prof(id)||{}).a||'');
  NET.mq.pub(ROOM.topic(NET.code,'state'),{v:1,at:now(),mode:NET.mode,g:{id:g.id,start:g.start,upd:g.upd,S:{...g.S,cols,ems,avs}}},true)}
function startHost(m){const g=G;if(!g||g.remote)return;stopNet();NET.role='host';NET.code=ROOM.makeCode();NET.mode=m;NET.rg={id:g.id};NET.saved=false;
  NET.seen=new Set();NET.mq=ROOM.open(NET.code,(topic,msg)=>{if(!msg||!topic.endsWith('/act'))return;if(msg.aid){if(NET.seen.has(msg.aid))return;NET.seen.add(msg.aid)}const gg=DB.games.find(x=>x.id==NET.rg.id);if(!gg||NET.mode!='enter')return;hostApply(gg,msg)},
    on=>{NET.on=on;if(on){NET.mq.sub(ROOM.topic(NET.code,'act'));publishState()}if(view=='game')renderGame()});render()}
function stopNet(){if(NET.mq){if(NET.role=='host')NET.mq.pub(ROOM.topic(NET.code,'state'),null,true);const m=NET.mq;setTimeout(()=>m.close(),150)}
  NET.role=null;NET.mq=null;NET.code=null;NET.on=false;NET.rg=null;NET.me=-1}
function stopHost(){stopNet();if(view=='game'||view=='home')render()}
function netInfoHTML(){if(!NET.mq||!NET.mq.info)return '';return `<div class="glass" style="padding:10px 14px;margin-top:12px"><span class="mono">Connection</span>${NET.mq.info().map(x=>`<div class="row" style="justify-content:space-between;font-size:13px;margin-top:6px"><span>${esc(x.name)} relay</span><span style="color:${x.open?'var(--good)':'var(--mute)'}">${x.open?'Connected':x.err?esc(x.err):'Connecting…'}</span></div>`).join('')}${!NET.on&&NET.mq.info().every(x=>x.err)?'<p class="note" style="margin-top:8px">Check this phone has internet. Some school or work Wi-Fi blocks these relays, so try mobile data.</p>':''}</div>`}
function joinLink(){return (location.hostname=='localhost'?location.origin+location.pathname:WEB_URL)+'#join='+NET.code}
function openHost(){const hosting=NET.role=='host'&&NET.rg&&NET.rg.id==G.id;
  const w=sheet('',{title:'🔗 Share live'});const draw=()=>{const h=NET.role=='host'&&NET.rg&&NET.rg.id==G.id;
    w.querySelector('.body').innerHTML=h?`<p class="note">Friends open the link, or tap <b>Join a friend's game</b> in ${APP} and type this code. No sign-up needed.</p><div class="code">${esc(NET.code)}</div>
      <p class="note" style="text-align:center;margin-bottom:12px">${NET.on?'<span class="live-dot"></span>Live now':'Connecting…'}</p>
      <span class="mono lbl">What friends can do</span><span class="seg" id="hm"><button type="button" data-hm="watch" aria-pressed="${NET.mode=='watch'}">Watch the scores</button><button type="button" data-hm="enter" aria-pressed="${NET.mode=='enter'}">Enter their own scores</button></span>
      <div class="two" style="margin-top:16px"><button type="button" class="glass big" id="hShare">Send invite</button><button type="button" class="glass big" id="hCopy">Copy code</button></div>
      ${netInfoHTML()}<button type="button" class="link" id="hStop" style="margin:14px auto 0;display:block;color:var(--bad)">Stop sharing</button>`
    :`<p class="note">Show this game's scoreboard live on your friends' phones, iPhone or Android, from a link or a code. Your phone stays the scoreboard, so keep ${APP} open while you play.</p>
      <span class="mono lbl">What friends can do</span><span class="seg" id="hm"><button type="button" data-hm="watch" aria-pressed="${NET.mode!='enter'}">Watch the scores</button><button type="button" data-hm="enter" aria-pressed="${NET.mode=='enter'}">Enter their own scores</button></span>
      <p class="note" style="margin-top:12px">Player names and scores go through a free public relay under a random code. Anyone with the code can see them.</p>
      <button type="button" class="big pri" id="hStart" style="margin-top:16px">Start sharing</button>`};
  if(!hosting)NET.mode='watch';draw();let lastI='';const iv=setInterval(()=>{if(!w.isConnected)return clearInterval(iv);const k=NET.on+JSON.stringify(NET.mq&&NET.mq.info?NET.mq.info():'');if(NET.role=='host'&&k!==lastI){lastI=k;draw()}},1000);
  w.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
    if(b.dataset.hm){NET.mode=b.dataset.hm;if(NET.role=='host')publishState();draw()}
    else if(b.id=='hStart'){startHost(NET.mode);draw()}
    else if(b.id=='hStop'){stopHost();closeTop();toast('Stopped sharing')}
    else if(b.id=='hCopy'){try{await navigator.clipboard.writeText(NET.code);toast('Code copied')}catch(_){toast('Code: '+NET.code)}}
    else if(b.id=='hShare'){const t='Join my '+APP+' game to see the live scores. Code: '+NET.code+'\nIn the Android app: tap Join a game and type the code.\nAny other phone: '+joinLink();
      if(window.Android?.share)window.Android.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else{try{await navigator.clipboard.writeText(t);toast('Invite copied')}catch(_){}}}})}
// Sends friends to get.html, which offers the Android download or the iPhone Home Screen steps.
const GET_URL=WEB_URL+'get';
function openShare(){const w=sheet(`<div class="getapp"><img src="get-qr.png" width="190" height="190" alt="A code that opens the download page"><p class="note">A friend next to you can scan this with their camera.</p>
  <button type="button" class="big pri" id="shSend">Send the link</button><a class="big glass" id="shOpen" href="${GET_URL}" target="_blank" rel="noopener">Open the page</a></div>`,{title:`Share ${APP}`});
  w.addEventListener('click',async e=>{if(!e.target.closest('#shSend'))return;const t=`Get ${APP}: a board game, daily puzzles and a Scrabble score keeper, free for Android and iPhone.\n${GET_URL}`;
    if(window.Android?.share)return window.Android.share(t);
    if(navigator.share)try{return await navigator.share({text:t})}catch(x){if(x&&x.name=='AbortError')return}
    try{await navigator.clipboard.writeText(t);toast('Link copied')}catch(_){oops('Could not copy. The link is '+GET_URL)}})}
function openJoin(code){const w=sheet(`<p class="note">Type the 6-letter code from the phone keeping score.</p><input type="text" class="codein" id="jc" maxlength="6" value="${esc(code||'')}" autocapitalize="characters" autocomplete="off" spellcheck="false" aria-label="Game code" style="margin-top:12px">
  <button type="button" class="big pri" id="jGo" style="margin-top:14px">Join</button><p class="note" style="margin-top:12px">You'll see the live scores and can use Word check. If the host lets everyone enter scores, you pick which player you are.</p>`,{title:"🔗 Join a friend's game"});
  const i=w.querySelector('#jc');i.addEventListener('input',()=>{i.value=ROOM.clean(i.value)});i.addEventListener('keydown',e=>{if(e.key=='Enter')w.querySelector('#jGo').click()});
  w.addEventListener('click',e=>{if(!e.target.closest('#jGo'))return;const c=ROOM.clean(i.value);if(c.length!=6){oops('Codes have 6 letters');return}closeTop();join(c)});if(!code)setTimeout(()=>i.focus(),80)}
function join(code){stopNet();NET.lastAt=0;NET.role='guest';NET.code=code;NET.rg=null;NET.saved=false;NET.me=-1;let first=true;
  toast('Connecting…');
  NET.mq=ROOM.open(code,(topic,msg)=>{if(!topic.endsWith('/state'))return;
      if(!msg||!msg.g){if(NET.rg){toast('The host stopped sharing');NET.rg.ended=true}return}
      if(!tidy(msg.g))return;if(msg.at&&NET.lastAt&&msg.at<NET.lastAt)return;if(msg.at&&msg.at===NET.lastAt&&NET.rg)return;NET.lastAt=msg.at||0;const g={...msg.g,remote:true};const pm=NET.mode;NET.mode=msg.mode||'watch';const askClaim=!first&&pm!='enter'&&NET.mode=='enter'&&NET.me<0&&!g.S.end;const prev=NET.rg,prevEnd=prev&&prev.S.end;NET.rg=g;
      if(view=='game'&&G&&G.remote&&g.S.end&&!prevEnd)celebrate(g);
      else if(prev&&!g.S.end&&NET.mode=='enter'&&NET.me>=0&&g.S.cur==NET.me&&prev.S.cur!=NET.me)feel('turn');
      if(g.S.end&&!NET.saved){NET.saved=true;const copy=JSON.parse(JSON.stringify(msg.g));copy.id='r-'+copy.id;delete copy.remote;copy.S.pids=copy.S.players.map(n=>profileFor(n).id);delete copy.S.cols;delete copy.S.ems;delete copy.S.avs;importGame(copy);save()}
      G=g;if(first){first=false;view='game';closeSheets();show('game');if(NET.mode=='enter')setTimeout(openClaim,400)}else if(view=='game')renderGame();else if(view=='home')render();if(askClaim){toast('The host lets everyone enter scores');setTimeout(openClaim,300)}},
    on=>{NET.on=on;if(on){NET.mq.sub(ROOM.topic(code,'state'))}if(view=='game')renderGame()});
  setTimeout(()=>{if(NET.role=='guest'&&NET.code==code&&!NET.rg){if(NET.on)oops('No game found with that code. Check it, and that the host tapped Start sharing.');else{feel('err');toast('Could not reach the live relays. Check your internet.','Details',openJoinInfo)}}},9000)}
function openClaim(){if(!G||!G.remote)return;const w=sheet(`<p class="note" style="margin-bottom:12px">Pick yourself so you can enter your own scores, or just watch.</p><div class="menu">${G.S.players.map((n,i)=>`<button type="button" data-me="${i}"><span class="row">${gAv(G,i,'sm')}${esc(n)}</span><small>${NET.me==i?'you':''}</small></button>`).join('')}<button type="button" data-me="-1">Just watch</button></div>`,{title:'Which player are you?'});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-me]');if(!b)return;NET.me=+b.dataset.me;closeTop();renderGame()})}
function openJoinInfo(){const w=sheet(`<div class="code">${esc(NET.code)}</div><p class="note" style="text-align:center">${NET.on?'<span class="live-dot"></span>Connected':'Reconnecting…'} · ${NET.mode=='enter'?'everyone enters scores':'watching'}</p>${netInfoHTML()}<div class="menu" style="margin-top:14px">${NET.mode=='enter'?'<button type="button" id="jiMe">Change which player I am</button>':''}<button type="button" id="jiW">Word check</button><button type="button" id="jiL" style="color:var(--bad)">Leave live game</button></div>`,{title:'Live game'});
  w.addEventListener('click',e=>{const id=(e.target.closest('button')||{}).id;if(id=='jiMe'){closeTop();openClaim()}else if(id=='jiW'){closeTop();openWords()}else if(id=='jiL'){closeTop();leaveRemote()}})}
function leaveRemote(){stopNet();G=null;closeSheets();show('home');toast('Left the live game')}

/* ---------- back button and boot ---------- */
window.backPress=()=>{if($('sheets').children.length){feel('close');closeTop();return 1}
  if(view=='game'&&G&&G.B&&!G.S.end){if(window.BOARD.back())return 1;window.BOARD.leave()}
  if(view=='game'&&G&&!G.S.end&&mode!='turn'){feel('close');mode='turn';draft='';renderGame();return 1}
  if(view=='settings'&&setPage&&(setFrom||!BIG?.matches)){feel('close');goSetPage('');return 1}
  if(view=='game'&&padOpen&&WIDE&&!BIG?.matches){feel('close');padOpen=false;renderGame();return 1}
  if(view=='game'&&SIDE){feel('close');turnPhone(false);return 1}
  if(view=='players'&&window.YOU?.back())return 1;
  if(view=='puzzles'&&window.PUZ.back())return 1;
  if(view!='home'){feel('close');show(view=='stats'||view=='settings'?upTo:'home');return 1}return 0};
addEventListener('keydown',e=>{if(e.key=='Escape')window.backPress()});
function boot(){checkWide();applyLook();load();const hash=location.hash||'';
  // Someone new on the old web address goes straight to the new one; anyone with saved games gets a button on Home.
  if(location.hostname==OLD_HOST&&!DB.games.length&&!DB.profiles.length&&!matchMedia('(display-mode: standalone)').matches)return location.replace(WEB_URL+hash);
  // The addresses before this one still work in full for anyone who has used them. Someone new goes to the current one.
  if(PAST_HOSTS.includes(location.hostname)&&!hash.startsWith('#signin')&&!['ru-set','ru-puz','ru-acct','ru-signin','ru-matches'].some(k=>localStorage.getItem(k))&&!DB.games.length&&!DB.profiles.length&&!matchMedia('(display-mode: standalone)').matches)return location.replace(WEB_URL+hash);
  const cur=DB.games.find(g=>g.id==DB.curId&&!g.S.end);if(cur)G=cur;
  const m=/[#&]join=([A-Za-z0-9]{6})/.exec(hash);
  show(cur?'game':'home');
  if(hash.startsWith('#move=')){history.replaceState?.(null,'',location.pathname);openMoveIn(hash.slice(6))}
  if(m){history.replaceState?.(null,'',location.pathname+location.search);openJoin(ROOM.clean(m[1]))}
  // An invite to be friends. profile.js opens it once sign-in is ready.
  const fr=/^#friend=([\w.]{3,20})$/.exec(hash);if(fr){history.replaceState?.(null,'',location.pathname+location.search);try{localStorage.setItem('ru-invite',fr[1])}catch(_){}}
  window.onAppResume();
  rescuePhoto();sweepPhotos();
  if('serviceWorker' in navigator&&location.protocol=='https:'){const sw=navigator.serviceWorker,had=!!sw.controller;let look=now();
    sw.register('sw.js').then(reg=>document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&now()-look>LOOK_GAP){look=now();reg.update().catch(()=>{})}})).catch(()=>{});
    if(had)sw.addEventListener('controllerchange',()=>setAvail({web:true}))}}// a new version took over behind this page
/* What account.js needs. */
const kit={get KB(){return KB},openSettingsAt,meaning,get defsIn(){return !!DF},uid,gAv,pcol,countUp,loadWords,openWords,openRules,after,finishGame,inGame:()=>view=='game',addGame(g){DB.games.push(g);DB.curId=g.id;openGame(g.id)},openGame,closeSheets,openUpdate,VERSION,
  // for online.js: show a game that isn't one of the saved ones, or draw things again after news
  swap(g){const same=G&&G.id==g.id;if(!same)closeSheets();G=g;mode='turn';view=='game'?renderGame():show('game')},
  finished(g,had){closeSheets();G=g;mode='turn';show('game');window.YOU?.news(had);celebrate(g)},
  boardAgain(){if(view=='game'&&G?.M&&!G.S.end)renderGame()},home(){closeSheets();G=null;show('home')},setupAgain(){if($('setupS'))renderSetup()},
  homeAgain(){if(view=='home'){render()}},
  $,bars,fullScreen,esc,sheet,closeTop,toast,oops,feel,face,tidy,okId,store,golink,WEB_URL,OLD_HOST,settingsAgain:()=>renderSettings(true),
  playing:id=>!!(G&&!G.remote&&G.id==id&&view=='game'&&!G.S.end)||(NET.role=='host'&&NET.rg?.id==id),
  forget(id){DB.games=DB.games.filter(g=>g.id!=id);if(DB.curId==id)DB.curId=null;if(G&&!G.remote&&G.id==id){G=null;if(view=='game'){closeSheets();show('home')}}},
  clear(){if(NET.role=='host')stopNet();DB={v:2,profiles:[],games:[],curId:null};if(G&&!G.remote){G=null;if(view=='game')show('home')}store();sweepPhotos(true)},
  pair,PAL,LOOKS,THEMES,ACCENTS,pageOf,pstats,totals,ranking,dur,dayStreak,prof,avHTML,pAv,stag,ico,playersHTML,confetti,save,saveSet,applyLook,fill,render:()=>render(),enter:()=>render(true),inView:()=>view=='players',openProfile,profileFor,
  tidyPlayer:(p,id)=>({id,name:String(p.name||'Player').slice(0,20),c:Math.abs(int(p.c)),e:String(p.e||'').slice(0,16),...(artId(p.a)?{a:p.a}:{}),created:int(p.created),...(p.me===true?{me:true}:{})}),
  useSettings(o){newLook(o);if(o.pzRareT==30)o.pzRareT=25;Object.keys(DEF).forEach(k=>{const v=o[k];if(typeof v!=typeof DEF[k]||(typeof v=='string'&&!/^[a-z]{1,12}$/.test(v))||(k=='theme'&&!THEMES[v])||(k=='font'&&!FONTS.some(f=>f[0]==v)))return;set[k]=v});
    try{localStorage.setItem(SKEY,JSON.stringify(set))}catch(e){}applyLook()},
  // Redraws after games arrive from another phone. If the open game changed, drop the half-typed score, since it may belong to a turn already played.
  refresh(ids){if(G&&!G.remote&&ids.has(G.id)&&mode!='turn'||G&&ids.has(G.id)&&draft){mode='turn';draft='';bingo=false}refreshBehind();if(NET.role=='host'&&ids.has(NET.rg?.id))publishState()}};
window.RU={kit,get DB(){return DB},get G(){return G},openGame,NET,get set(){return set},key,act,show,openSetup,openTool,openHost,join,startHost,newGame,ranking,totals};
boot();HELLO.start(set,()=>{if(view=='home')render(true)});
})();
