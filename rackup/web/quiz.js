/* Rare Find and Close Call: two daily quiz games of seven rounds, played with the letter keys.
   Loaded before puzzles.js, which hands over its helpers and adds the games to its list. The facts are in quizdata.js and quizfacts.js. */
window.QUIZ=function(kit){
'use strict';
const {btn,keyboard,finish,press,say,nope,rng,opt,K,words,svg}=kit;
const D=window.QUIZDATA,F=window.QUIZFACTS,ROUNDS=7,now=()=>Date.now(),$=id=>document.getElementById(id),esc=t=>K().esc(t);
const norm=t=>t.normalize('NFD').replace(/[^a-z0-9]/gi,'').toLowerCase(),range=n=>Array.from({length:n},(_,i)=>i);
const names=t=>{const [n,...more]=t.trim().split('=');return {n,all:[n,...more]}};

const memo=f=>{let v;return ()=>v??=f()};

/* ---------- the order in which prompts and questions come up ---------- */
// How long each list was at each update. New ones come up as soon as the older ones run out, and nothing repeats before all have been used.
// Only add a number, never change one, and publish before the list has run out: anything else moves days people have already seen.
const UPDATES={dive:[81,245],divet:[25,53],divew:[50,101],guess:[87,175]};
function dealt(key,all,k,n){const mix=l=>rng(key).mix(l.slice()),z=UPDATES[key];let fresh=mix(all.slice(0,z[0])),used=[],d=n-20814;
  for(let i=1;i<z.length;i++){const days=Math.floor(fresh.length/k);if(d<days)break;d-=days;used=[...used,...fresh.slice(0,days*k)];fresh=[...fresh.slice(days*k),...mix(all.slice(z[i-1],z[i]))]}
  const o=[...fresh,...used];return range(k).map(i=>o[((d*k+i)%o.length+o.length)%o.length])}

/* ---------- finding an answer in a list ---------- */
const index=items=>{const m=new Map();items.forEach(x=>x.all.forEach(a=>{const k=norm(a);if(!m.has(k))m.set(k,x);if(/^the /i.test(a)&&!m.has(k.slice(3)))m.set(k.slice(3),x)}));return m};
const TAIL=/(cheese|tree|dance|pizza|icecream|flavor|sandwich|pasta|flower|dinosaur|river|dog|shaped?|game|movie|state|berries)$/;
function find(m,typed){const v=norm(typed);if(!v)return null;const tries=[v,v.replace(/^(the|an|a)(?=...)/,''),v.replace(/s$/,''),v.replace(/es$/,''),v.replace(/ies$/,'y'),v.replace(/ves$/,'f'),v.replace(/ves$/,'fe'),v+'s',v+'es',v.replace(TAIL,''),v.replace(TAIL,'').replace(/s$/,''),v.replace(/^(mount|mt|lake|my|your|a)(?=...)/,'')];
  for(const t of tries)if(t&&m.has(t))return m.get(t);return null}

/* ---------- autocorrect ---------- */
// How many letters are wrong, missing, extra or swapped. Stops counting above max.
function slips(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p2,p=range(b.length+1);
  for(let i=1;i<=a.length;i++){const r=[i];let low=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]==b[j-1]?0:1));if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])v=Math.min(v,p2[j-2]+1);r.push(v);if(v<low)low=v}if(low>max)return max+1;p2=p;p=r}return p[b.length]}
// Roughly how it sounds, so KYRGISTAN finds Kyrgyzstan and FILIPINES finds Philippines
const sound=t=>t.replace(/^(kn|gn|pn)/,'n').replace(/^wr/,'r').replace(/^ps/,'s').replace(/ph/g,'f').replace(/([aeiou])gh/g,'$1').replace(/gh/g,'g').replace(/sch/g,'sk').replace(/c(?=[eiy])/g,'s').replace(/ck|qu?|c(?!h)/g,'k').replace(/(...)e$/,'$1').replace(/x/g,'ks').replace(/z/g,'s').replace(/g(?=[eiy])/g,'j').replace(/^[aeiouy]+/,'e').replace(/(?!^)[aeiouy]+/g,'a').replace(/(.)\1+/g,'$1');
// How far off a is from b, or 9 if it is too far to be the same word. Longer words may have more mistakes.
function off(a,b,sa=sound(a)){const n=Math.min(a.length,b.length);if(n<4)return 9;const max=n<6?1:n<9?2:3,d=slips(a,b,max+1);if(d>max+1)return 9;if(d&&sa.length>2&&sa==sound(b))return d>1?1.2:.5;return d>max||a[0]!=b[0]&&(d>1||n<6)?9:d}
// Picks from [what, how far off]: one clear winner is the fix, otherwise up to three to choose from.
function pickFix(l){l.sort((a,b)=>a[1]-b[1]);if(!l.length)return {};const near=l.filter(x=>x[1]<l[0][1]+(l[0][1]>1?1:.5));return near.length==1?{fix:near[0][0]}:{maybe:near.slice(0,3).map(x=>x[0])}}
// For a list of answers. Something we know that just isn't an answer here is left alone, so NIGERIA never turns into Niger.
const known=memo(()=>{const o=new Set(),add=m=>{for(const k of m.keys())o.add(k)};for(const f of prompts().values())add(f().m);for(const id in sets())if(id!='tiles')add(mapOf(id));return o});
function correct(m,typed){const v=norm(typed).replace(/^the(?=....)/,'');if(!opt('pzFix')||v.length<4||known().has(v))return {};const best=new Map(),tries=[v,...(v.length>5&&v.endsWith('s')?[v.slice(0,-1)]:[])].map(t=>[t,sound(t)]);
  for(const [k,x] of m)for(const [t,s] of tries){const d=off(t,k,s);if(d<9&&d<(best.get(x)??9))best.set(x,d)}
  const r=pickFix([...best].map(([x,d])=>[x.n,d]));return r.fix&&at(v)>=0?{maybe:[r.fix]}:r}// a real word might be meant, so ask
const ALIKE=['ckq','fp','cspz','gj','nkgp','rw','aeiou'];// first letters that can sound the same
// For the word rounds: any word people know that fits. Everyday words win a tie.
function correctWord(typed,ok){const v=norm(typed),s=sound(v),l=[];if(!opt('pzFix')||v.length<4||at(v)>=0)return {};
  words().forEach((w,i)=>{if(Math.abs(w.length-v.length)>2||w[0]!=v[0]&&!(w[1]==v[1]&&w[2]==v[2])&&!(w[0]==v[1]&&w[1]==v[0])&&!ALIKE.some(x=>x.includes(w[0])&&x.includes(v[0])))return;const c=LEVEL?LEVEL.charCodeAt(i>>2)>>(i&3)*2&3:2;if(c!=1&&c!=2)return;const d=off(v,w,s);if(d<3&&ok(w))l.push([w,d+(c==2?0:.6)])});return pickFix(l)}
// Judges what was typed, or what it was meant to be. go(text) judges one answer; look() finds the correction.
function judged(v,go,look){const r=go(v);if(!r.no||r.real)return r;const c=look();if(c.fix){const f=go(c.fix);if(!f.no)return {...f,f:norm(v)}}return c.maybe?{...r,maybe:c.maybe}:r}

/* ---------- facts as tables ---------- */
const rows=t=>t.split('\n').map(l=>l.split(';'));
const countries=memo(()=>rows(D.countries).map(([n,con,r,cap,pop,area,fl])=>({...names(n),con,r:+r,cap:names(cap),pop:+pop*1e6,area:+area*1e3,fl:fl||''})));
const states=memo(()=>rows(D.states).map(([n,r,cap,y,pop])=>({...names(n),r:+r,cap:names(cap),y:+y,pop:+pop*1e6})));
const elements=memo(()=>rows(D.elements).map(([n,r],i)=>({...names(n),r:+r,no:i+1})));
const presidents=memo(()=>rows(D.presidents).map(([n,r,y])=>({...names(n),r:+r,y:+y})));

/* ---------- the seven rounds both games share ---------- */
// Every point is worth 10 metres, down in Rare Find and up in Close Call. s.a holds the rounds played: p points, m metres, w answer, k how good (0 to 5).
const LETTERS_ONLY=/^[a-z0-9]$/,GAME=2;
const metres=a=>a.m??a.p*10,total=s=>s.a.reduce((t,a)=>t+a.p,0),height=(l,top)=>l.reduce((h,a)=>Math.max(0,Math.min(top,h+metres(a))),0);
const left=s=>s.tm?Math.max(0,s.tm*1000-(now()-s.t0)):0,num0=n=>Math.round(n).toLocaleString('en-US');
const kind=a=>a.k??(a.p>=90?5:a.p>=60?4:a.p>=30?3:a.p>0?1:0);// rounds saved before 3.13 have no k
let moved=false;// true for the one drawing in which the scene should travel
const scene=(g,s)=>{const b=height(s.a,g.top),a=s.show&&moved?height(s.a.slice(0,-1),g.top)-(s.a.at(-1).s||0):b,play=!s.done;
  if(moved&&a!=b)setTimeout(()=>count(Math.max(0,a),b));moved=false;
  return view(g,a,b,play||s.done,s.show&&b!=a?b>a==!!g.up?' rise':' sink':'',`<div class="qz-s" role="img" aria-label="Round ${Math.min(s.i+1,ROUNDS)} of ${ROUNDS}">${range(ROUNDS).map(i=>`<i class="${s.a[i]?'k'+kind(s.a[i])+(s.a[i].g?' g':''):play&&i==s.i?'on':''}"></i>`).join('')}</div><div class="qz-h"><b><span id="qzM">${num0(b)}</span> m</b> <small>${g.where}</small></div>`)};
// The sea or sky fills the whole screen, behind everything. On top of it the progress, then a gap where you float; place() lines the two up.
const view=(g,a,b,marks,how,top)=>{const r=rng(g.id);return `<div class="qz-w ${g.up?'up':'down'}" id="qzW" style="--a:${Math.max(0,a)};--b:${b};--top:${g.top}" aria-hidden="true"><div class="qz-cam"><div class="qz-sea qz-wat">${range(60).map(()=>`<i style="left:${r.int(100)}%;top:${r.int(98)}%;--s:${(.5+r()).toFixed(2)}"></i>`).join('')}</div></div>${marks?`<div class="qz-ms"><div class="qz-cam"><div class="qz-sea">${g.marks.map(([m,t])=>`<span style="--m:${m}">${t}<small>${num0(m)} m</small></span>`).join('')}</div></div></div>`:''}<div class="qz-dim"></div></div>
    <div class="qz-top">${top}</div><div class="qz-gap qz-cam ${g.up?'up':'down'}" id="qzGap"><span class="qz-me${how}" style="animation-delay:-${now()%6000}ms">${g.me}</span></div>`};
let eye=null;// how far down the screen you float, from the last drawing
function place(){const w=$('qzW'),p=$('qzGap');if(!w||!p){eye=null;return}const box=$('vPuzzles');box.style.setProperty('--dy','0px');// or the last move would be measured too
  const W=w.getBoundingClientRect(),P=p.getBoundingClientRect(),z=w.offsetHeight/W.height||1,y=(P.top+P.height/2-W.top)*z;
  const v={eye:y,hi:(P.top-W.top)*z,low:(P.bottom-W.top)*z,dy:eye==null?0:eye-y};for(const k in v)box.style.setProperty('--'+k,v[k].toFixed(1)+'px');eye=y}
window.addEventListener?.('resize',()=>{if($('qzW')){place();$('vPuzzles').style.setProperty('--dy','0px')}});
// The number runs along while the scene travels
function count(a,b){if(document.documentElement.dataset.motion=='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const t0=performance.now(),f=t=>{const e=$('qzM');if(!e)return;const x=Math.min(1,(t-t0)/1300),y=1-(1-x)**3;e.textContent=num0(a+(b-a)*y);if(x<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const quiz=g=>({letters:true,digits:true,full:true,from:20814,...g,shown:place,open(){eye=null},
  start(p){return {i:-1,tm:0,t0:0,v:'',a:[],show:false,q:p.q,gold:p.gold,n:GAME}},
  html(p,s){
    if(!s.done&&s.n!=GAME)Object.assign(s,{i:-1,a:[],show:false,v:'',q:p.q,gold:p.gold,n:GAME});// a round begun under the old rules starts again
    if(s.done)return `<div class="qz">${scene(g,s)}<div class="qz-r">${s.a.map((a,i)=>`<details><summary><i class="qz-d k${kind(a)}">${a.p}</i><span><small>${esc(g.ask(s.q[i]))}</small><b>${a.w?esc(a.w):'No answer'}${a.v?` <em>${esc(a.v)}</em>`:''}</b></span>${svg('<path d="M6 9.500l6 6 6-6"/>')}</summary><p>${g.reveal(s.q[i],a)}</p></details>`).join('')}</div></div>`;
    if(s.i<0)return `<div class="qz qz-0">${view(g,0,0,false,'','')}<h2>${g.lead}</h2><p class="note">${g.intro}</p></div>`;
    const a=s.a[s.i],q=s.q[s.i];
    return `<div class="qz${s.show?' shown':''}">${scene(g,s)}<div class="qz-t"${s.tm&&!s.show?'':' hidden'}><i id="qzBar"></i></div><p class="qz-q">${g.title(q)}</p>${s.show?`<div class="qz-a pop k${kind(a)}"><i class="qz-d k${kind(a)}">${a.p?'+'+a.p:0}</i><div><em>${a.t}</em><b>${a.w?esc(a.w):s.late?'Out of time':'Skipped'}</b><span>${esc(a.note)}</span>${a.f?`<small>Fixed from ${esc(a.f).toUpperCase()}</small>`:''}</div></div>${g.after(q,a)}`
      :`<div class="qz-v" id="qzV" aria-live="polite">${g.numeric(q)?typed(s.v):esc(s.v).toUpperCase().replace(/ $/,'\u00a0')}${s.v?'':'<span>'+(g.numeric(q)?'Type a number':'Type your answer')+'</span>'}${g.unit(q)?`<small>${g.unit(q)}</small>`:''}</div><div class="qz-c">${(s.m||g.chips(q,s.v)).map(x=>`<button type="button" class="glass" data-k="pick:${esc(x)}">${esc(x)}</button>`).join('')}</div>`}</div>`},
  pad(p,s){
    if(s.i<0)return `<div class="acts qz-go">${btn('go',g.go,'pri')}</div>`;
    if(s.show)return `<div class="acts">${btn('next',s.i==ROUNDS-1?g.last:g.next,'pri')}</div>`;
    return g.numeric(s.q[s.i])?`<div class="qz-n">${(K().KB.krows=='phone'?'1 2 3 k 4 5 6 m 7 8 9 del . 0 b':'1 2 3 del 4 5 6 k 7 8 9 m . 0 b').split(' ').map(k=>k=='del'?btn(k,'⌫','glass',' aria-label="Delete"'):SUFFIX[k]?btn(k,k.toUpperCase(),'glass sf',` aria-label="${SUFFIX[k][1]}"`):btn(k,k)).join('')}${btn('enter',g.enter,'pri')}</div><button type="button" class="link fs-g" data-k="skip">Skip and see the answer</button>`
      :`${keyboard()}<button type="button" class="link fs-g" data-k="skip">Skip this one</button>`},
  press(k,p,s){
    if(s.i<0){if(k=='go'||k=='enter'){s.tm=opt(g.timer);s.i=0;s.t0=now();K().fullScreen(true);K().feel('on');return}return false}
    if(s.show){if(k!='next'&&k!='enter')return false;s.show=false;s.late=false;s.v='';s.i++;s.t0=now();if(s.i==ROUNDS)return finish(1);K().feel('tick');return}
    delete s.m;const q=s.q[s.i],lock=r=>{r=g.land(r,s);s.a.push(r);s.show=moved=true;s.v='';r.p?K().feel('found',Math.min(8,Math.round(r.p/12))):K().feel('pass')};
    if(k=='time'){if(!s.tm||left(s)>0)return false;const r=s.v&&g.judge(q,s.v);s.late=!r||!!r.no;return lock(r&&!r.no?r:{p:0,...g.miss(q)})}
    if(k=='skip')return lock({p:0,...g.miss(q)});
    if(k=='del'){s.v=s.v.slice(0,-1);K().feel('del');return}
    if(k.startsWith('pick:')||k=='enter'){const v=k=='enter'?s.v:k.slice(5);if(!v)return nope(g.numeric(q)?'Type a number first':'Type an answer first');const r=g.judge(q,v);if(r.no){s.m=r.maybe;return nope(!r.maybe?r.no:r.maybe.length>1?'Did you mean one of these?':'Did you mean this?')}return lock(r)}
    if(k=='space'){if(g.numeric(q)||!s.v||s.v.endsWith(' ')||s.v.length>=28)return false;s.v+=' ';K().feel('key',4);return}
    if(g.numeric(q)?/^[0-9.kmb]$/.test(k):LETTERS_ONLY.test(k)){if(s.v.length>=28||g.numeric(q)&&(/[kmb]$/.test(s.v)||k=='.'&&s.v.includes('.')||SUFFIX[k]&&!s.v||s.v.length>13))return false;s.v+=k;K().feel('key',4);return}
    return false},
  end(p,s){const h=height(s.a,g.top),t=total(s);return {t:g.rank(h),n:`You ${g.up?'climbed to':'reached'} ${num0(h)} m with ${t} points.${g.extra(s,h)}`,
    share:`${g.up?'✈️':'🤿'} ${num0(h)} m\n${s.a.map(a=>['⚫','🟤','🟠','🟡','🟢','💎'][kind(a)]+(a.g?'⭐':'')).join('')}`}}});
// Numbers can be typed as 2500, 2.5K or 1.2M
const SUFFIX={k:[1e3,'thousand'],m:[1e6,'million'],b:[1e9,'billion']},typed=v=>{const m=v.match(/^([\d.]*)([kmb]?)$/);if(!m)return esc(v);const [a,b]=m[1].split('.');return (a?(+a).toLocaleString('en-US'):'0'.slice(v?0:1))+(b!=null?'.'+b:'')+(m[2]?' '+SUFFIX[m[2]][1]:'')};
const number=v=>parseFloat(v)*(SUFFIX[v.slice(-1)]?.[0]||1);
// The clock. When the time is up, whatever is typed counts if it fits. In Close Call the plane loses height while you think.
let beep=0;
setInterval(()=>{const b=$('qzBar'),P=window.PUZ,s=P?.state;if(!b||!P.playing||$('vPuzzles').hidden||!s?.tm||s.show||s.done)return;const l=left(s),sec=Math.ceil(l/1000);b.style.width=l/s.tm/10+'%';b.classList.toggle('low',l<6000);
  if(sec<=5&&sec>0&&sec!=beep)K().feel('clock',sec);beep=sec;
  if(s.gold!=null){const h=Math.max(0,height(s.a,1e4)-sunk(s));$('qzM').textContent=num0(h);$('qzW').style.setProperty('--b',h)}
  if(!l)press('time')},200);
const sunk=s=>s.tm?Math.round(Math.min(s.tm*1000-3000,Math.max(0,now()-s.t0-3000))/1000*4):0;// 4 metres a second after the first 3 seconds

/* ---------- Rare Find ---------- */
// How rare an answer is: 1 to 4 from the lists, 1.5 only sounds clever, 5 is the one we picked as the best
const TIER={1:['Shallow',10,1],1.5:['Too clever',15,2],2:['Going deeper',30,3],3:['Rare',60,4],4:['Deep find',85,4],5:['Treasure',100,5]};
const GEMS=new Map(D.gems.split('\n').map(l=>{const [t,gem,clever]=l.split('|');return [t,{gem:names(gem),clever:(clever||'').split(', ').filter(Boolean).map(names)}]}));
// Lists written as "@animals B" gather everything that starts with that letter from the lists named here.
const GROUPS={animals:['A dog breed','A bird','A sea creature','An insect','A mammal found in Africa','An animal native to Australia','A reptile','A dinosaur','A fish','A cat breed or wild cat','An animal with horns or antlers','An animal people keep as a pet',"An animal that's active at night",'An extinct animal, not a dinosaur'],
  food:['A fruit','A vegetable','A kind of cheese','A kind of pasta','A breakfast food','A spice or herb','A soup or stew','A dessert',"A country's traditional or national dish",'A pizza topping'],wear:['A piece of clothing','A hat or something worn on the head','A kind of shoe or footwear'],
  house:['Something you find in a kitchen','Something you find in a bathroom','Something you find in a bedroom','Something you find in a living room','Something you find in a garage','A piece of furniture','A tool'],
  people:['A cartoon character','A Harry Potter character','A Star Wars character','A Lord of the Rings or Hobbit character','A Marvel superhero or villain','A DC superhero or villain','A Simpsons character','A Nintendo character','A Sesame Street or Muppet character','A famous fictional dog, cat or other animal'],
  jobs:['A job','A kind of doctor or health worker'],games:['A board game','A card game','A video game','A party game or playground game'],plants:['A tree','A flower'],sports:['A sport in the Olympics','A martial art or fighting style','An extreme or unusual sport']};
const tiers=t=>t.split('; ').flatMap((t,r)=>t.split(', ').map(x=>({...names(x),r:r+1})));
function starting(o,group,c){const m=new Map(),out=[];const extra=D.more.split('\n').find(l=>l.startsWith(group+' | '));for(const l of [tiers(extra.slice(group.length+3)),...GROUPS[group].map(t=>o.get(t)().it)])for(const x of l){const all=x.all.filter(a=>a[0].toUpperCase()==c),r=Math.min(4,Math.floor(x.r));if(!all.length)continue;const y=all.map(a=>m.get(norm(a))).find(Boolean);
  if(y){y.r=Math.min(y.r,r);all.forEach(a=>{if(!m.has(norm(a))){m.set(norm(a),y);y.all.push(a)}})}else{const z={n:all[0],all,r};out.push(z);all.forEach(a=>m.set(norm(a),z))}}return out}
const prompts=memo(()=>{const o=new Map(),C=countries,caps=(f)=>()=>C().filter(f).map(c=>({...c.cap,r:c.r}));
  const add=(t,l)=>o.set(t,memo(()=>{const it=l().map(x=>({...x})),m=index(it),G=GEMS.get(t),mark=(x,r)=>{let y=find(m,x.n);if(!y){y=x;it.push(x)}y.r=r;x.all.forEach(a=>{const k=norm(a);if(!m.has(k))m.set(k,y)});return y};if(G){G.clever.forEach(x=>mark(x,1.5));mark(G.gem,5).n=G.gem.n}return {it,m}}));
  D.lists.split('\n').forEach(l=>{const i=l.indexOf(' | '),b=l.slice(i+3);add(l.slice(0,i),b[0]=='@'?()=>starting(o,...b.slice(1).split(' ')):()=>tiers(b))});
  for(const c of ['Africa','Asia','Europe','North America','South America','Oceania'])add('A country in '+c,()=>C().filter(x=>x.con==c));
  add('An island country',()=>C().filter(x=>x.fl=='I'));add('A country with no coast',()=>C().filter(x=>x.fl=='L'));
  for(const c of 'SMBC')add('A country that starts with '+c,()=>C().filter(x=>x.all.some(n=>n[0].toUpperCase()==c&&n.length>3)));
  add('A country that ends in A',()=>C().filter(x=>/a$/.test(x.n)));add('A country whose name has five letters or fewer',()=>C().filter(x=>x.n.length<6));
  add('A capital city in Europe',caps(x=>x.con=='Europe'));add('A capital city in Asia',caps(x=>x.con=='Asia'));add('A capital city in Africa',caps(x=>x.con=='Africa'));add('A capital city in the Americas',caps(x=>/America/.test(x.con)));
  add('A US state',states);add('A US state capital',()=>states().map(s=>({...s.cap,r:s.r})));add('A US state that ends in A',()=>states().filter(s=>/a$/.test(s.n)));add('A US state that starts with M or N',()=>states().filter(s=>/^[MN]/.test(s.n)));
  add('A chemical element',elements);add('An element that does not end in -IUM',()=>elements().filter(e=>!/ium$/.test(e.n)));add('A US president',presidents);
  // Added January 2027. New ones go below these, and their number goes into UPDATES.
  const on=(l,t,f)=>add(t,()=>l().filter(f)),starts=c=>x=>c.includes(x.n.replace(/^The /,'')[0]),cap=f=>()=>C().map(c=>({...c.cap,r:c.r,fl:c.fl})).filter(f),two=x=>/[ -]/.test(x.n);
  on(C,'A country that starts with A or E',starts('AE'));on(C,'A country that starts with G, H or I',starts('GHI'));on(C,'A country that starts with L or N',starts('LN'));on(C,'A country that starts with P or T',starts('PT'));
  on(C,'A country with more than one word in its name',two);on(C,'A country with a double letter in its name',x=>/([a-z])\1/i.test(x.n));on(C,'A country with more than 50 million people',x=>x.pop>5e7);on(C,'A country with fewer than one million people',x=>x.pop<1e6);
  on(C,'A country smaller than Belgium',x=>x.area<30500);on(C,'A country bigger than Spain',x=>x.area>506000);on(C,'A country that ends in N',x=>/n$/.test(x.n));
  for(const [t,c] of [['B','B'],['M, N or O','MNO'],['S or T','ST'],['A or C','AC']])add('A capital city that starts with '+t,cap(starts(c)));add('A capital city on an island',cap(x=>x.fl=='I'&&x.n!='Canberra'||/^(Copenhagen|Malabo|Banjul)$/.test(x.n)));
  on(states,'A US state with two words in its name',two);on(states,'A US state that starts with I, O or W',starts('IOW'));on(states,'A US state that ends in E, O or S',x=>/[eos]$/.test(x.n));on(states,'A US state with fewer than two million people',x=>x.pop<2e6);
  const sc=()=>states().map(s=>({...s.cap,r:s.r}));on(sc,'A US state capital with more than one word in its name',two);on(sc,'A US state capital that starts with A, B or C',starts('ABC'));
  on(elements,'A chemical element that starts with C',starts('C'));on(elements,'A chemical element that starts with A or B',starts('AB'));on(elements,'A chemical element that starts with S or T',starts('ST'));
  on(presidents,'A US president before 1900',x=>x.y<1900);on(presidents,'A US president since 1900',x=>x.y>=1900);on(elements,'A chemical element from the first 36, up to krypton',x=>x.no<37);
  return o});
const WORDQ=D.words.split('\n').map(l=>{const i=l.indexOf('|');return {t:l.slice(0,i),re:l.slice(i+1)}});
let LEVEL=null;// from the file the board game uses: 0 hardly known, 1 less common, 2 everyday, 3 rude
const loadLevels=cb=>{if(LEVEL)return cb();const s=document.createElement('script');s.src='levels.js';s.onload=()=>{LEVEL=atob(window.WLEVELS);delete window.WLEVELS;cb()};s.onerror=()=>cb(1);document.head.appendChild(s)};
const at=w=>{const l=words();let a=0,b=l.length-1;while(a<=b){const m=a+b>>1;if(l[m]==w)return m;l[m]<w?a=m+1:b=m-1}return -1};
const level=(i,w)=>{const l=LEVEL?LEVEL.charCodeAt(i>>2)>>(i&3)*2&3:2;return l==0?4:l==1?3:l==2&&w.length>7?2:1};// 1 is a short everyday word, 4 is one that few people know
const fits=re=>re=='PAL'?w=>w.length>2&&w==[...w].reverse().join(''):(r=>w=>w.length>2&&r.test(w))(new RegExp(re));
const pickBy=(q,n)=>{const r=rng('ex:'+q);return l=>r.mix(l.slice()).slice(0,n)};
// What else would have scored well. Only shown after the last round, so friends can compare first.
function best(q){const show=l=>`<b>${l.map(esc).join(', ')}</b>`,x=prompts().get(q);
  if(x){const it=x().it,l=pickBy(q,5)(it.filter(i=>i.r==4)),d=l.length?l:pickBy(q,4)(it.filter(i=>i.r==3)),gem=it.find(i=>i.r==5),c=it.filter(i=>i.r==1.5);return `${gem?`The treasure: ${show([gem.n])}<br>`:''}Deep finds: ${show(d.map(i=>i.n))}${c.length?`<br>Too clever: ${show(c.map(i=>i.n))}`:''}`}
  const w=WORDQ.find(w=>w.t==q);if(!w||!LEVEL)return '';const ok=fits(w.re),l=[[],[]];words().forEach((x,i)=>{const v=x.length<10?level(i,x):0;if(v>2&&ok(x))l[v-3].push(x)});return `Deep finds: ${show(l.flatMap(pickBy(q,3)))}`}
const land=r=>({t:'Nothing landed',k:0,...r,m:r.p*10});
const rare=quiz({id:'rare',name:'Rare Find',sub:'The rarer your answer, the deeper you dive',c:'#5fd0a8',words:true,timer:'pzRareT',top:7000,where:'deep',
  icon:'<path d="M7 4.500h10l4 5.500-9 10L3 10z"/><path d="M3 10h18M9 10l3 10 3-10-3-5.500z"/>',
  me:'<svg viewBox="0 0 48 48" aria-hidden="true"><path class="ray" d="M31 27l17 9v10L30 32z"/><path d="M20 13h7v-5h5" class="ln"/><path d="M7 27c0-7 6-12 15-12h4c8 0 13 5 13 12s-5 12-13 12h-4C13 39 7 34 7 27z"/><path d="M7 27L1 20v14z"/><circle class="eye" cx="29" cy="26" r="5.500"/></svg>',
  marks:[[93,'Statue of Liberty'],[330,'Eiffel Tower'],[828,'Burj Khalifa'],[1642,'Lake Baikal, the deepest lake'],[2212,'The deepest known cave'],[3700,'The average ocean floor'],[4478,'Matterhorn, upside down'],[5895,'Kilimanjaro, upside down'],[6961,'Aconcagua, upside down']],
  lead:'How deep can you dive?',intro:'Seven prompts, 25 seconds each. Name one thing for each. The rarer your answer, the deeper you go.',go:'Dive in',next:'Go deeper',last:'Back to the surface',enter:'Enter',
  prepare:loadLevels,ask:q=>q,title:q=>'Name '+esc(q.replace(/^(A|An|Something)\b/,x=>x.toLowerCase())),numeric:()=>false,unit:()=>'',chips:()=>[],miss:()=>({note:'0 m deeper'}),land,after:()=>'',reveal:best,
  judge(q,v){const got=(w,r)=>{const [t,p,k]=TIER[r];return {w,p,t,k,note:`${num0(p*10)} m deeper`}},x=prompts().get(q);
    if(x)return judged(v,v=>{const hit=find(x().m,v);return hit?got(hit.n,hit.r):{no:'Not on our list. Try again'}},()=>correct(x().m,v));
    const ok=fits(WORDQ.find(w=>w.t==q).re);return judged(v,v=>{const t=norm(v),i=at(t);if(i<0)return {no:'Not in the word list'};if(!ok(t))return {no:'That word does not fit',real:true};const r=level(i,t);return got(t,r==4&&t.length>8?5:r)},()=>correctWord(v,ok))},
  // Five everyday prompts, one on places and facts and one on words, in an order that only repeats once all have been used
  make(n){const all=[...prompts().keys()],own=D.lists.split('\n').length,l=dealt('dive',all.slice(0,own),5,n),t=dealt('divet',all.slice(own),1,n),b=dealt('divew',WORDQ.map(w=>w.t),1,n);return {q:[l[0],l[1],t[0],l[2],b[0],l[3],l[4]]}},
  rank:h=>h>=5000?'Into the abyss':h>=3500?'A deep dive':h>=1800?'Nicely done':'A paddle',extra:s=>{const n=s.a.filter(a=>kind(a)==5).length;return n?` You found ${n==1?'a treasure':n+' treasures'}.`:' Tap a prompt to see what was hiding deeper.'},
  help:`<p class="lead">Seven prompts, one answer each, 25 seconds a time. Rarer answers take you deeper.</p><ul>${[1,1.5,2,3,4,5].map(r=>`<li><b>${TIER[r][0]}</b>: ${TIER[r][1]} points, ${num0(TIER[r][1]*10)} m</li>`).join('')}</ul><ul><li>Your first accepted answer counts. If an answer is not on the list, try another until the time is up.</li><li>Too clever answers are the ones many people pick because they sound rare.</li><li>Every prompt has one treasure. You see it after the last round, when you tap a prompt.</li><li>We rank the answers ourselves, by how likely people are to think of them. In the word round, unusual words score most.</li><li>Small spelling mistakes are fixed for you.</li><li>You can change or turn off the timer in Game settings.</li></ul>`});

/* ---------- Close Call ---------- */
const big=v=>v>=1e9?+(v/1e9).toPrecision(3)+' billion':v>=1e6?+(v/1e6).toPrecision(3)+' million':v>=1e4?Math.round(+v.toPrecision(3)).toLocaleString('en-US'):Math.round(v).toLocaleString('en-US'),small=v=>v>=100?big(v):String(+v.toPrecision(2));
const exact=v=>Number.isInteger(v)?v.toLocaleString('en-US'):String(v),too=(a,b)=>`${a} (${b})`;
const SHOW={m:v=>too(exact(Math.round(v))+' m',exact(Math.round(v*3.28084))+' ft'),km:v=>too(exact(Math.round(v))+' km',exact(Math.round(v*.621371))+' miles'),kg:v=>too(small(v)+' kg',small(v*2.20462)+' lb'),'km/h':v=>too(small(v)+' km/h',small(v*.621371)+' mph'),kcal:v=>v+' calories',min:v=>v+' minutes',seats:v=>exact(v)+' seats',
  year:v=>v<0?-v+' BC':String(v),people:v=>big(v)+' people',area:v=>too((v<1e4?small(v):big(v))+' sq km',(v<1e4?small(v*.386102):big(v*.386102))+' sq miles'),no:v=>String(v),pts:v=>v+' points'};
// Something to picture the number by
const SIZES={m:[[660,330,'Eiffel Towers stacked'],[90,4.4,'double-decker buses stacked']],km:[[25000,12742,'times as wide as Earth'],[85,42.2,'marathons']],kg:[[11000,5500,'elephants'],[140,70,'people'],[9,4.5,'house cats'],[.3,.15,'apples']],'km/h':[[10,5,'times walking pace']],kcal:[[104,52,'times an apple']],
  people:[[56e5,279e4,'times Toronto'],[4e4,19800,'full hockey arenas']],area:[[1.4e6,696e3,'times Texas'],[11320,5660,'times Prince Edward Island'],[118,59,'times Manhattan']],min:[[44,22,'episodes of Friends']],seats:[[39600,19800,'full hockey arenas']]};
const picture=(u,v)=>{if(u=='year'){const y=new Date().getFullYear()-v;return y>1?`${num0(y)} years ago`:''}const x=SIZES[u]?.find(x=>v>=x[0]);if(!x)return '';const n=v/x[1];return `≈ ${n<10?+n.toFixed(1):num0(n)} ${x[2]}`};
const CATS={mountain:'Mountains',building:'Buildings',river:'Rivers',movie:'Movies',animal:'Animal weights',speed:'Animal speeds',planet:'Space',person:'Birth years',event:'History',food:'Food',book:'Books',invention:'Inventions',song:'Songs',runtime:'Running times',city:'Cities',stadium:'Stadiums',company:'Companies',island:'Islands',show:'TV shows',cpop:'Countries',carea:'Countries',spop:'US states',syear:'US states',elem:'Elements',pres:'US presidents',tiles:'Words'};
const sets=memo(()=>{const o={},add=(id,ask,unit,k,items)=>o[id]={id,ask,unit,k,items:memo(items)};
  F.sets.split('\n').forEach(l=>{const [id,ask,unit,k,list]=l.split('|');add(id,ask,unit,k,()=>[...list.matchAll(/(.+?):(-?\d[\d.]*)(?:, |$)/g)].map(x=>({...names(x[1]),val:+x[2]})))});
  add('cpop','a country whose population is','people','x',()=>countries().map(c=>({...c,val:c.pop})));add('carea','a country whose area is','area','x',()=>countries().map(c=>({...c,val:c.area})));
  add('spop','a US state whose population is','people','x',()=>states().map(c=>({...c,val:c.pop})));add('syear','a US state that joined the Union in','year','y',()=>states().map(c=>({...c,val:c.y})));
  add('elem','an element whose atomic number is','no','x',()=>elements().map(c=>({...c,val:c.no})));add('pres','a US president who took office in','year','y',()=>presidents().map(c=>({...c,val:c.y})));
  o.tiles={id:'tiles',ask:'a word whose Scrabble letters add up to',unit:'pts',k:'x'};return o});// tiles: only in days begun before 3.13
const lookup={},mapOf=id=>lookup[id]??=index(sets()[id].items());
const GUESS=F.guess.split('\n').map(l=>{const [t,v,u,k]=l.split('|');return {t,v:+v,u,k}}),guessOf=q=>GUESS.find(g=>g.t==q.g);
// 0 to 100 by closeness, on a scale where twice the target is as far off as half of it. Years go by how many years off. k is the band.
const BAND=['Miss','','Cold','Warm','Close','Spot on'];
function points(yr,v,t){const d=yr?Math.abs(v-t):v>0&&t>0?Math.abs(Math.log(v/t)):99,hit=yr?!d:d<=.01,p=hit&&!yr&&d?Math.max(99,Math.round(100*Math.exp(-1.5*d))):Math.round(100*Math.exp((yr?-.046:-1.5)*d));
  return {p,k:hit?5:(yr?d<=3:d<=Math.log(1.1)+1e-9)?4:(yr?d<=9:d<=Math.log(1.35)+1e-9)?3:(yr?d<=22:d<=Math.log(2)+1e-9)?2:0}}
const gap=(yr,v,t)=>{if(v==t)return 'Exactly right';if(yr){const d=Math.abs(v-t);return `${d} year${d==1?'':'s'} too ${v>t?'late':'early'}`}const r=v/t;return r>=2?`${+r.toFixed(1)} times too much`:r<=.5?`${+(1/r).toFixed(1)} times too little`:`${+(Math.abs(r-1)*100).toPrecision(2)}% ${r>1?'over':'under'}`};
const isYear=q=>(q.g?guessOf(q)?.k:sets()[q.s].k)[0]=='y';
const unitOf=g=>g.u?' '+g.u:'',num=(g,v)=>g.k[0]=='y'?String(v):exact(v)+unitOf(g);
function nearest(q){const S=sets()[q.s];if(!S.items)return '';const yr=isYear(q),l=S.items().map(x=>[yr?Math.abs(x.val-q.t):Math.abs(Math.log(x.val/q.t)),x]).sort((a,b)=>a[0]-b[0]).slice(0,3);
  return `<span class="qz-b3">${l.map(([,x],i)=>`<span><i>${i?'Close':'Best'}</i><b>${esc(x.n)}</b>${SHOW[S.unit](x.val)}</span>`).join('')}</span>`}
const answer=q=>{const g=guessOf(q);return g?`The answer is <b>${num(g,g.v)}</b>`:''};
const close=quiz({id:'close',name:'Close Call',sub:'Get close to the number and climb',c:'#ff9d5c',words:true,timer:'pzCloseT',top:1e4,up:true,where:'up',
  icon:'<path d="M21 4L3 11.500l6 2.500 2.500 6z"/><path d="M21 4L9 14"/>',
  me:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M46 9L3 23l12 6z"/><path class="fold" d="M46 9L15 29l2 12 6-8z"/><path d="M46 9L23 33l12 6z"/></svg>',
  marks:[[0,'Runway'],[330,'Eiffel Tower'],[828,'Burj Khalifa'],[2500,'Clouds'],[3776,'Mount Fuji'],[4806,'Mont Blanc'],[5895,'Kilimanjaro'],[6961,'Aconcagua'],[8849,'Mount Everest'],[9500,'Cruising height']],
  lead:'How high can you fly?',intro:'Seven rounds, 30 seconds each. Name the thing closest to each number, or guess the number. Closer answers climb higher.',go:'Take off',next:'Next round',last:'Land',enter:'Enter',
  ask:q=>q.g||`${sets()[q.s].ask} ${SHOW[sets()[q.s].unit](q.t)}`.replace(/^./,c=>c.toUpperCase()),
  title:q=>{if(q.g)return `<small class="qz-k">Your best guess</small>${esc(q.g)}`;const S=sets()[q.s],pic=picture(S.unit,q.t);return `<small class="qz-k">${CATS[q.s]||''}</small>Name ${S.ask.replace(/( in| from around)?$/,' closest to')}<b class="qz-b">${SHOW[S.unit](q.t).replace(/ \((.*)\)/,' <small>$1</small>')}</b>${pic?`<small class="qz-p">${pic}</small>`:''}`},
  numeric:q=>!!q.g,unit:q=>q.g?guessOf(q)?.u||'':'',
  chips(q,v){const t=norm(v);if(q.g||!t||!sets()[q.s].items)return [];const l=[];for(const p of [k=>k.startsWith(t),k=>t.length>2&&k.includes(t)])for(const [k,x] of mapOf(q.s))if(l.length<3&&p(k)&&!l.includes(x.n))l.push(x.n);
    // Nothing starts like that, so look for names that nearly do
    if(!l.length&&t.length>3&&opt('pzFix')){const s=sound(t);[...mapOf(q.s)].map(([k,x])=>[x.n,Math.min(...[-1,0,1].map(d=>off(t,k.slice(0,t.length+d),s)))]).filter(x=>x[1]<3).sort((a,b)=>a[1]-b[1]).forEach(([n])=>{if(l.length<3&&!l.includes(n))l.push(n)})}return l},
  miss:q=>({note:'No height gained'}),
  // Points, bonus and the hidden golden round, then what thinking cost
  land(r,s){const gold=s.i==s.gold,k=r.k||0,b=k==5?25:0,p=((r.p||0)+b)*(gold?2:1),lost=sunk(s);return {...r,t:BAND[k],p,b,g:gold,s:lost,m:p*10-lost,k:k||(p?1:0)}},
  after(q,a){const l=a.b?[['Spot on bonus','25 points']]:[];l.push(['Climbed',`+${num0(a.p*10)} m`]);if(a.s)l.push(['Lost while thinking',`−${a.s} m`]);
    return `${a.g?'<p class="qz-g pop">Golden round! Your points count double.</p>':''}<div class="qz-l">${l.map(([t,v])=>`<span>${t}<b>${v}</b></span>`).join('')}</div><div class="qz-m">${this.reveal(q)}</div>`},
  reveal:q=>q.g?answer(q):nearest(q),
  judge(q,v){const yr=isYear(q);if(q.g){const g=guessOf(q),x=typeof v=='number'?v:number(v);if(!isFinite(x))return {no:'Type a number first'};return {w:num(g,x),...points(yr,x,g.v),note:gap(yr,x,g.v)}}
    const S=sets()[q.s];if(!S.items)return {no:'Not on our list. Try again'};
    return judged(v,v=>{const x=find(mapOf(q.s),v);if(!x)return {no:'Not on our list. Try again'};return {w:x.n,v:SHOW[S.unit](x.val),...points(yr,x.val,q.t),note:`${SHOW[S.unit](x.val)}. ${gap(yr,x.val,q.t)}`}},()=>correct(mapOf(q.s),v))},
  // Every kind of number comes up once in five days. The target is always a real one, so a perfect answer exists. Two rounds are guesses and one, never the first two, is golden.
  make(n){const ids=Object.keys(sets()).filter(x=>x!='tiles'),per=Math.floor(ids.length/5),d=n-20814,cyc=Math.floor(d/per),o=rng('fly:'+cyc).mix(ids.slice()),r=rng('flyday:'+n),q=range(5).map(i=>{const s=o[(d-cyc*per)*5+i];return {s,t:r.pick(sets()[s].items()).val}}),
    g=dealt('guess',GUESS.map(x=>x.t),2,n),x=1+r.int(3),y=x+2+r.int(5-x);q.splice(x,0,{g:g[0]});q.splice(y,0,{g:g[1]});return {q,gold:2+r.int(5)}},
  rank:h=>h>=8849?'Above Everest':h>=6000?'Flying high':h>=3500?'Above the clouds':h>=1500?'Good climb':'Low flight',extra:s=>{const n=s.a.filter(a=>kind(a)==5).length;return n?` ${n==1?'One answer was':n+' answers were'} spot on.`:''},
  help:'<p class="lead">Seven rounds of 30 seconds. The closer you get to the number, the higher you climb.</p><ul><li>Five rounds give you a number. Name the real thing closest to it. Type a few letters and pick from the list, or press Enter.</li><li>In two rounds you guess the number yourself. 2500, 2.5K and 1.2M all work.</li><li>Every point is 10 m. Twice the number is as far off as half of it. For years, it goes by how many years you are off.</li><li><b>Spot on</b> (within 1%, or the exact year): 100 points and 25 extra</li><li><b>Close</b> (within about 10%): 87 or more</li><li><b>Warm</b> (within about a third): 64 or more</li><li><b>Cold</b> (up to double or half): 35 or more</li><li>After 3 seconds the plane loses 4 m for every second you think. If time runs out you lose 108 m.</li><li>One round each day is golden and counts double. You only find out after you answer.</li><li>Numbers are rounded, and sources differ a little.</li><li>You can change or turn off the timer in Game settings. Without it, the plane does not sink.</li></ul>'});
const T=[25,45,60],T2=[30,45,60],times=l=>[[0,'Off'],...l.map(x=>[x,x+' s'])];
const FIX=['pzFix','Autocorrect','Fixes your spelling. Same for both quiz games',true];
return {UPDATES,games:[rare,close],opts:{rare:[['pzRareT','Time for each prompt','',25,times(T)],FIX],close:[['pzCloseT','Time for each round','',30,times(T2)],FIX]},prompts,sets,GUESS,WORDQ,GEMS,find,index,norm,fits,level,points,correct,correctWord}};
