/* Rare Find and Close Call: two daily quiz games of seven rounds, played with the letter keys.
   Loaded before puzzles.js, which hands over its helpers and adds the games to its list. The facts are in quizdata.js and quizfacts.js. */
window.QUIZ=function(kit){
'use strict';
const {btn,keyboard,finish,press,say,nope,rng,opt,K,words,svg}=kit;
const D=window.QUIZDATA,F=window.QUIZFACTS,ROUNDS=7,now=()=>Date.now(),$=id=>document.getElementById(id),esc=t=>K().esc(t);
const norm=t=>t.normalize('NFD').replace(/[^a-z0-9]/gi,'').toLowerCase(),range=n=>Array.from({length:n},(_,i)=>i);
const names=t=>{const [n,...more]=t.trim().split('=');return {n,all:[n,...more]}};

const memo=f=>{let v;return ()=>v??=f()};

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
const LETTERS_ONLY=/^[a-z0-9]$/;
const total=s=>s.a.reduce((t,a)=>t+a.p,0),left=s=>s.tm?Math.max(0,s.tm*1000-(now()-s.t0)):0;
const step=(s,cls)=>`<div class="qz-s" role="img" aria-label="Round ${Math.min(s.i+1,ROUNDS)} of ${ROUNDS}">${range(ROUNDS).map(i=>`<i class="${s.a[i]?'p'+cls(s.a[i].p):i==s.i?'on':''}"></i>`).join('')}<b>${total(s)}</b></div>`;
const grade=p=>p>=90?4:p>=60?3:p>=30?2:p>0?1:0;
const quiz=g=>({letters:true,digits:true,from:20814,...g,
  start(p){return {i:-1,tm:0,t0:0,v:'',a:[],show:false,q:p.q}},
  html(p,s){
    if(s.done)return `<div class="qz"><div class="qz-r">${s.a.map((a,i)=>`<div><i class="qz-d p${grade(a.p)}">${a.p}</i><span><small>${esc(g.ask(s.q[i]))}</small><b>${a.w?esc(a.w):'No answer'}${a.v?` <em>${esc(a.v)}</em>`:''}</b></span></div>`).join('')}</div></div>`;
    if(s.i<0)return `<div class="qz qz-0"><span class="qz-i">${svg(g.icon)}</span><h2>${g.lead}</h2><p class="note">${g.intro}${opt(g.timer)?` The timer gives you ${opt(g.timer)} seconds for each.`:''}</p></div>`;
    const a=s.a[s.i],q=s.q[s.i];
    return `<div class="qz">${step(s,grade)}<div class="qz-t"${s.tm&&!s.show?'':' hidden'}><i id="qzBar"></i></div><p class="qz-q">${g.title(q)}</p>${s.show?`<div class="qz-a pop"><i class="qz-d p${grade(a.p)}">${a.p}</i><div><b>${a.w?esc(a.w):s.late?'Out of time':'Skipped'}</b><span>${esc(a.note)}</span>${a.f?`<small>Fixed from ${esc(a.f).toUpperCase()}</small>`:''}</div></div>${a.more?`<p class="note qz-m">${a.more}</p>`:''}`
      :`<div class="qz-v" id="qzV" aria-live="polite">${esc(s.v).toUpperCase()||'<span>'+(g.numeric(q)?'Type a number':'Type your answer')+'</span>'}${g.unit(q)?`<small>${g.unit(q)}</small>`:''}</div><div class="qz-c">${(s.m||g.chips(q,s.v)).map(x=>`<button type="button" class="glass" data-k="pick:${esc(x)}">${esc(x)}</button>`).join('')}</div>`}</div>`},
  pad(p,s){const sec=opt(g.timer);
    if(s.i<0)return `<div class="acts qz-go">${sec?btn('free','No timer')+btn('go','Start with timer','pri'):btn('go','Start','pri')}</div>`;
    if(s.show)return `<div class="acts">${btn('next',s.i==ROUNDS-1?'See your result':'Next','pri')}</div>`;
    return (g.numeric(s.q[s.i])?`<div class="qz-n">${[1,2,3,4,5,6,7,8,9,'.',0].map(k=>btn(k,k)).join('')}${btn('del','⌫','glass',' aria-label="Delete"')}</div><div class="acts">${btn('skip','Skip')}${btn('enter','Enter','pri')}</div>`:`${keyboard({enter:true})}<button type="button" class="link fs-g" data-k="skip">Skip this one</button>`)},
  press(k,p,s){
    if(s.i<0){if(k=='go'||k=='enter'||k=='free'){s.tm=k=='free'?0:opt(g.timer);s.i=0;s.t0=now();K().feel('on');return}return false}
    if(s.show){if(k!='next'&&k!='enter')return false;s.show=false;s.late=false;s.v='';s.i++;s.t0=now();if(s.i==ROUNDS)return finish(1);K().feel('tick');return}
    delete s.m;const q=s.q[s.i],lock=r=>{s.a.push(r);s.show=true;s.v='';K().feel(r.p>=60?'big':r.p?'add':'undo')};
    if(k=='time'){if(!s.tm||left(s)>0)return false;const r=s.v&&g.judge(q,s.v);s.late=!r||!!r.no;return lock(r&&!r.no?r:{p:0,...g.miss(q)})}
    if(k=='skip')return lock({p:0,...g.miss(q)});
    if(k=='del'){s.v=s.v.slice(0,-1);K().feel('del');return}
    if(k.startsWith('pick:')||k=='enter'){const v=k=='enter'?s.v:k.slice(5);if(!v)return nope(g.numeric(q)?'Type a number first':'Type an answer first');const r=g.judge(q,v);if(r.no){s.m=r.maybe;return nope(!r.maybe?r.no:r.maybe.length>1?'Did you mean one of these?':'Did you mean this?')}return lock(r)}
    if(g.numeric(q)?/^[0-9.]$/.test(k):LETTERS_ONLY.test(k)){if(s.v.length>=28||k=='.'&&s.v.includes('.'))return false;s.v+=k;K().feel('key',4);return}
    return false},
  end(p,s){const t=total(s),b=s.a.filter(a=>a.p>=90).length;return {t:t>=560?'Brilliant':t>=420?'Great round':t>=250?'Nicely done':'Good try',n:`You scored ${t} of ${ROUNDS*100}${b?`, with ${b} ${b==1?g.best:g.bests}`:''}.`,
    share:`${t} of ${ROUNDS*100}\n${s.a.map(a=>['⬜','🟫','🟧','🟨','🟩'][grade(a.p)]).join('')}`}}});
// The clock. When the time is up, whatever is typed counts if it fits.
setInterval(()=>{const b=$('qzBar'),P=window.PUZ,s=P?.state;if(!b||!P.playing||$('vPuzzles').hidden||!s?.tm||s.show||s.done)return;const l=left(s);b.style.width=l/s.tm/10+'%';b.classList.toggle('low',l<8000);if(!l)press('time')},200);

/* ---------- Rare Find ---------- */
const RARE=['','Common','Less common','Rare','Very rare'],RP=[0,25,50,75,100];
const prompts=memo(()=>{const o=new Map(),add=(t,l)=>o.set(t,memo(()=>{const it=l();return {it,m:index(it)}})),C=countries,caps=(f)=>()=>C().filter(f).map(c=>({...c.cap,r:c.r}));
  D.lists.split('\n').forEach(l=>{const i=l.indexOf(' | ');add(l.slice(0,i),()=>l.slice(i+3).split('; ').flatMap((t,r)=>t.split(', ').map(x=>({...names(x),r:r+1}))))});
  for(const c of ['Africa','Asia','Europe','North America','South America','Oceania'])add('A country in '+c,()=>C().filter(x=>x.con==c));
  add('An island country',()=>C().filter(x=>x.fl=='I'));add('A country with no coast',()=>C().filter(x=>x.fl=='L'));
  for(const c of 'SMBC')add('A country that starts with '+c,()=>C().filter(x=>x.all.some(n=>n[0].toUpperCase()==c&&n.length>3)));
  add('A country that ends in A',()=>C().filter(x=>/a$/.test(x.n)));add('A country whose name has five letters or fewer',()=>C().filter(x=>x.n.length<6));
  add('A capital city in Europe',caps(x=>x.con=='Europe'));add('A capital city in Asia',caps(x=>x.con=='Asia'));add('A capital city in Africa',caps(x=>x.con=='Africa'));add('A capital city in the Americas',caps(x=>/America/.test(x.con)));
  add('A US state',states);add('A US state capital',()=>states().map(s=>({...s.cap,r:s.r})));add('A US state that ends in A',()=>states().filter(s=>/a$/.test(s.n)));add('A US state that starts with M or N',()=>states().filter(s=>/^[MN]/.test(s.n)));
  add('A chemical element',elements);add('An element that does not end in -IUM',()=>elements().filter(e=>!/ium$/.test(e.n)));add('A US president',presidents);
  return o});
const WORDQ=D.words.split('\n').map(l=>{const i=l.indexOf('|');return {t:l.slice(0,i),re:l.slice(i+1)}});
let LEVEL=null;// from the file the board game uses: 0 hardly known, 1 less common, 2 everyday, 3 rude
const loadLevels=cb=>{if(LEVEL)return cb();const s=document.createElement('script');s.src='levels.js';s.onload=()=>{LEVEL=atob(window.WLEVELS);delete window.WLEVELS;cb()};s.onerror=()=>cb(1);document.head.appendChild(s)};
const at=w=>{const l=words();let a=0,b=l.length-1;while(a<=b){const m=a+b>>1;if(l[m]==w)return m;l[m]<w?a=m+1:b=m-1}return -1};
const level=(i,w)=>{const l=LEVEL?LEVEL.charCodeAt(i>>2)>>(i&3)*2&3:2;return l==0?4:l==1?3:l==2&&w.length>7?2:1};// 1 is a short everyday word, 4 is one that few people know
const fits=re=>re=='PAL'?w=>w.length>2&&w==[...w].reverse().join(''):(r=>w=>w.length>2&&r.test(w))(new RegExp(re));
const pickBy=(q,n)=>{const r=rng('ex:'+q);return l=>r.mix(l.slice()).slice(0,n)};
function samples(q){const x=prompts().get(q),show=l=>l.map(w=>esc(w)).join(', ');
  if(x){const it=x().it,l=pickBy(q,4)(it.filter(i=>i.r==4)),e=l.length?l:pickBy(q,4)(it.filter(i=>i.r==3));return e.length?`Rare ones: <b>${show(e.map(i=>i.n))}</b>`:''}
  const w=WORDQ.find(w=>w.t==q);if(!w)return '';const ok=fits(w.re),l=[[],[]];words().forEach((x,i)=>{const v=x.length<10?level(i,x):0;if(v>2&&ok(x))l[v-3].push(x)});const e=l.flatMap(pickBy(q,2));return e.length?`Rare ones: <b>${show(e)}</b>`:''}
const rare=quiz({id:'rare',name:'Rare Find',sub:'Name something nobody else would',c:'#5fd0a8',words:true,timer:'pzRareT',best:'very rare answer',bests:'very rare answers',
  icon:'<path d="M7 4.500h10l4 5.500-9 10L3 10z"/><path d="M3 10h18M9 10l3 10 3-10-3-5.500z"/>',
  lead:'Seven prompts. Think past the obvious.',intro:'Give one answer to each. The fewer people would think of it, the more it scores: 25, 50, 75 or 100.',
  prepare:loadLevels,ask:q=>q,title:q=>esc(q),numeric:()=>false,unit:()=>'',chips:()=>[],miss:q=>({note:'No points this time',more:samples(q)}),
  judge(q,v){const x=prompts().get(q);if(x)return judged(v,v=>{const hit=find(x().m,v);return hit?{w:hit.n,p:RP[hit.r],note:RARE[hit.r],more:samples(q)}:{no:'Not on our list. Try another'}},()=>correct(x().m,v));
    const ok=fits(WORDQ.find(w=>w.t==q).re);return judged(v,v=>{const t=norm(v),i=at(t);if(i<0)return {no:'Not in the word list'};if(!ok(t))return {no:'That word does not fit',real:true};const r=level(i,t);return {w:t,p:RP[r],note:RARE[r],more:samples(q)}},()=>correctWord(v,ok))},
  // Three everyday prompts, two on places and facts, two on words, in an order that only repeats once all have been used
  make(n){const deal=(l,k,key)=>{const o=rng(key).mix(l.slice());return range(k).map(i=>o[((n-20814)*k+i)%o.length])},all=[...prompts().keys()],own=D.lists.split('\n').length,l=deal(all.slice(0,own),3,'rare'),t=deal(all.slice(own),2,'raret'),b=deal(WORDQ.map(w=>w.t),2,'rarew');return {q:[l[0],t[0],b[0],l[1],t[1],b[1],l[2]]}},
  help:'<p class="lead">Seven prompts, one answer each. The rarer your answer, the more it scores.</p><ul><li>An answer most people would say scores 25. One that hardly anyone would think of scores 100.</li><li>We rank the answers ourselves, so it is our guess at what is rare. In the two word rounds, unusual words score most.</li><li>If an answer is not on the list, you can try another until the time is up.</li><li>Spelling mistakes are fixed for you. If we are not sure what you meant, you get a few to pick from.</li><li>You can change or turn off the timer in Game settings.</li></ul>'});

/* ---------- Close Call ---------- */
const big=v=>v>=1e9?+(v/1e9).toPrecision(3)+' billion':v>=1e6?+(v/1e6).toPrecision(3)+' million':v>=1e4?Math.round(+v.toPrecision(3)).toLocaleString('en-US'):Math.round(v).toLocaleString('en-US'),small=v=>v>=100?big(v):String(+v.toPrecision(2));
const exact=v=>Number.isInteger(v)?v.toLocaleString('en-US'):String(v);
const SHOW={m:v=>`${exact(Math.round(v*3.28084))} ft (${exact(Math.round(v))} m)`,km:v=>`${exact(Math.round(v*.621371))} miles (${exact(Math.round(v))} km)`,kg:v=>`${small(v*2.20462)} lb (${small(v)} kg)`,'km/h':v=>`${small(v*.621371)} mph (${small(v)} km/h)`,kcal:v=>v+' calories',
  year:v=>v<0?-v+' BC':String(v),people:v=>big(v)+' people',area:v=>`${v<1e4?small(v*.386102):big(v*.386102)} sq miles (${v<1e4?small(v):big(v)} sq km)`,no:v=>String(v),pts:v=>v+' points'};
const TILE={a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10},tiles=w=>[...w].reduce((t,c)=>t+TILE[c],0);
const sets=memo(()=>{const o={},add=(id,ask,unit,k,items)=>o[id]={id,ask,unit,k,items:memo(items)};
  F.sets.split('\n').forEach(l=>{const [id,ask,unit,k,list]=l.split('|');add(id,ask,unit,k,()=>[...list.matchAll(/(.+?):(-?\d[\d.]*)(?:, |$)/g)].map(x=>({...names(x[1]),val:+x[2]})))});
  add('cpop','a country whose population is','people','x4',()=>countries().map(c=>({...c,val:c.pop})));add('carea','a country whose area is','area','x4',()=>countries().map(c=>({...c,val:c.area})));
  add('spop','a US state whose population is','people','x3',()=>states().map(c=>({...c,val:c.pop})));add('syear','a US state that joined the Union in','year','y60',()=>states().map(c=>({...c,val:c.y})));
  add('elem','an element whose atomic number is','no','y25',()=>elements().map(c=>({...c,val:c.no})));add('pres','a US president who took office in','year','y60',()=>presidents().map(c=>({...c,val:c.y})));
  o.tiles={id:'tiles',ask:'a word whose Scrabble letters add up to',unit:'pts',k:'y10'};return o});
const lookup={},mapOf=id=>lookup[id]??=index(sets()[id].items());
const GUESS=F.guess.split('\n').map(l=>{const [t,v,u,k]=l.split('|');return {t,v:+v,u,k}}),guessOf=q=>GUESS.find(g=>g.t==q.g);
function points(k,v,t){if(v==t)return 100;const n=+k.slice(1),off=k[0]=='y'?Math.abs(v-t)/n:v>0&&t>0?Math.abs(Math.log(v/t))/Math.log(n):1;return k[0]=='x'&&off*Math.log(n)<.01?100:Math.max(0,Math.min(99,Math.round(100*(1-off))))}
const closest=q=>{const S=sets()[q.s];if(!S.items)return '';let b=null;S.items().forEach(x=>{const d=S.k[0]=='y'?Math.abs(x.val-q.t):Math.abs(Math.log(x.val/q.t));if(!b||d<b[0])b=[d,x]});return `Closest: <b>${esc(b[1].n)}</b>, ${SHOW[S.unit](b[1].val)}`};
const unitOf=g=>g.u?' '+g.u:'',num=(g,v)=>g.k[0]=='y'?String(v):exact(v)+unitOf(g);
const close=quiz({id:'close',name:'Close Call',sub:'Hit the number as closely as you can',c:'#ff9d5c',words:true,timer:'pzCloseT',best:'bullseye',bests:'bullseyes',
  icon:'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.800"/><circle cx="12" cy="12" r="1.400" fill="currentColor"/>',
  lead:'Seven numbers. How close can you get?',intro:'Five times, name something real that matches the number. Twice, guess the number yourself. A perfect hit scores 100.',
  ask:q=>q.g||`${sets()[q.s].ask} ${SHOW[sets()[q.s].unit](q.t)}`.replace(/^./,c=>c.toUpperCase()),title:q=>q.g?esc(q.g):`Name ${sets()[q.s].ask}<b class="qz-b">${SHOW[sets()[q.s].unit](q.t)}</b>`,
  numeric:q=>!!q.g,unit:q=>q.g?guessOf(q)?.u||'':'',
  chips(q,v){const t=norm(v);if(q.g||!t||q.s=='tiles')return [];const l=[];for(const p of [k=>k.startsWith(t),k=>t.length>2&&k.includes(t)])for(const [k,x] of mapOf(q.s))if(l.length<3&&p(k)&&!l.includes(x.n))l.push(x.n);
    // Nothing starts like that, so look for names that nearly do
    if(!l.length&&t.length>3&&opt('pzFix')){const s=sound(t);[...mapOf(q.s)].map(([k,x])=>[x.n,Math.min(...[-1,0,1].map(d=>off(t,k.slice(0,t.length+d),s)))]).filter(x=>x[1]<3).sort((a,b)=>a[1]-b[1]).forEach(([n])=>{if(l.length<3&&!l.includes(n))l.push(n)})}return l},
  miss(q){if(q.g){const g=guessOf(q);return {note:'The answer is '+num(g,g.v),more:''}}return {note:'No points this time',more:closest(q)}},
  judge(q,v){if(q.g){const g=guessOf(q),x=parseFloat(v);if(!isFinite(x))return {no:'Type a number first'};return {w:num(g,x),v:x==g.v?'':'answer '+num(g,g.v),p:points(g.k,x,g.v),note:'The answer is '+num(g,g.v)}}
    const S=sets()[q.s];if(q.s=='tiles')return judged(v,v=>{const w=norm(v);if(at(w)<0)return {no:'Not in the word list'};const x=tiles(w);return {w,v:SHOW.pts(x),p:points(S.k,x,q.t),note:`${x} points. The target was ${q.t}`}},()=>correctWord(v,()=>true));
    return judged(v,v=>{const x=find(mapOf(q.s),v);if(!x)return {no:'Not on our list. Try another'};return {w:x.n,v:SHOW[S.unit](x.val),p:points(S.k,x.val,q.t),note:SHOW[S.unit](x.val),more:closest(q)}},()=>correct(mapOf(q.s),v))},
  // Every kind of question comes up once before any comes back
  make(n){const ids=Object.keys(sets()),per=ids.length/5,d=n-20814,cyc=Math.floor(d/per),o=rng('close:'+cyc).mix(ids.slice()),r=rng('closeday:'+n),a=range(5).map(i=>{const s=o[(d-cyc*per)*5+i],S=sets()[s];
      if(s=='tiles')return {s,t:9+r.int(18)};const l=S.items(),x=r.pick(l),yr=S.k[0]=='y';return {s,t:yr?x.val:S.unit=='kcal'?x.val:+(x.val*(.93+r()*.14)).toPrecision(x.val>=1000&&S.unit!='people'?3:2)}}),
    g=rng('guess').mix(GUESS.map(x=>x.t)),two=range(2).map(i=>({g:g[(d*2+i)%g.length]}));return {q:[a[0],a[1],two[0],a[2],a[3],two[1],a[4]]}},
  help:'<p class="lead">Seven rounds. Get as close to each number as you can.</p><ul><li>Five rounds give you a number and ask for something real that matches it, like a mountain of that height. Type a few letters and pick from the list, or press Enter.</li><li>Two rounds ask you to guess the number yourself.</li><li>A perfect hit scores 100. The further off you are, the less you score.</li><li>Sizes, speeds and populations are rounded, and sources differ a little.</li><li>You can change or turn off the timer in Game settings.</li></ul>'});
const T=[[0,'Off'],[30,'30 s'],[45,'45 s'],[60,'60 s']];
const FIX=['pzFix','Autocorrect','Fixes your spelling. Same for both quiz games',true];
return {games:[rare,close],opts:{rare:[['pzRareT','Time for each prompt','',30,T],FIX],close:[['pzCloseT','Time for each round','',30,T],FIX]},prompts,sets,GUESS,WORDQ,find,index,norm,fits,level,points,correct,correctWord}};
