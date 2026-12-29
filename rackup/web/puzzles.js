/* Puzzles: thirteen daily games and a weekly crossword. Everyone gets the same puzzles on the same day, worked out on the phone from the date.
   Each game in GAMES draws itself from its puzzle (never saved) and its state (saved). Loaded before app.js, which calls window.PUZ. */
(function(){
'use strict';
const K=()=>window.RU.kit,$=id=>document.getElementById(id),now=()=>Date.now();
const DAY=864e5,BACK=60;// how many earlier days can be played
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/DAY)};
const dateOf=(n,long)=>new Date(n*DAY).toLocaleDateString(undefined,{timeZone:'UTC',weekday:long?'long':undefined,month:'short',day:'numeric'});
const range=n=>Array.from({length:n},(_,i)=>i),up=s=>s.toUpperCase();

/* ---------- repeatable chance: the same day always gives the same puzzle ---------- */
function rng(text){let a=2166136261;for(const c of text)a=Math.imul(a^c.charCodeAt(0),16777619);
  const f=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  f.int=n=>f()*n|0;f.pick=l=>l[f.int(l.length)];f.mix=l=>{for(let i=l.length-1;i>0;i--){const j=f.int(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};return f}

/* ---------- hand-made puzzles ----------
   Days are day numbers. The weekly crossword counts in weeks, which start on Sunday.
   ADDED says from which day a list has how many entries. New ones come first, then the list goes round. Never change an old line:
   it would move the puzzles of days that people have already played. To add puzzles, put them at the end of the list and add a line. */
const ADDED={fours:[[0,28],[20815,56],[20843,126]],trails:[[0,28],[20815,56],[20843,130]],cross:[[0,28],[20815,56],[20843,118]],midi:[[20814,28],[20842,64]],big:[[2973,6],[2979,14]]};
const weekOf=n=>Math.floor((n-3)/7),slot=(g,n)=>g.week?weekOf(n)*7+3:n;// the day a puzzle belongs to
function handmade(id,n){const l=ADDED[id].filter(a=>a[0]<=n),[from,size]=l.at(-1),first=l.at(-2)?.[1]||0;return PUZHAND[id][(first+n-from)%size]}

/* ---------- saved progress ---------- */
const KEY='ru-puz';let P={v:1,s:{},lv:{}};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.s)P={lv:{},...d}}catch(_){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(P));return true}catch(_){return false}};
// Puzzles too old to open again keep only their result, for the counts and the streak. r is the score, if the game gives one.
const isOld=k=>+k.split(':')[1]<today()-BACK-9,slim=(k,{done,on,ms,r})=>({done,on,ms,r});
Object.entries(P.s).forEach(([k,s])=>{if(isOld(k)){if(s.done)P.s[k]=slim(k,s);else delete P.s[k]}});
const levelOf=g=>g.levels?(P.lv[g.id]??0):0,keyOf=(g,n,l)=>g.id+(l||'')+':'+n;
const stateOf=(g,n,l)=>P.s[keyOf(g,slot(g,n),l??levelOf(g))];
const best=(g,n)=>{const a=range(g.levels?.length||1).map(l=>stateOf(g,n,l)).filter(Boolean);return a.find(s=>s.done==1)||a.find(s=>s.done)||a.find(s=>s.ms)};
function streak(){const on=new Set(Object.values(P.s).filter(s=>s.done).map(s=>s.on));let d=today(),c=0;if(!on.has(d))d--;while(on.has(d)){c++;d--}return c}

/* ---------- the same progress on every phone ----------
   account.js sends what changed and hands over what other phones did. The server keeps the copy that is further along, and so does this. */
const prints=new Map();// a fingerprint of each puzzle, worked out again only after a move
const saved=print=>{const m=new Map();for(const k in P.s){if(!prints.has(k))prints.set(k,print(P.s[k]));m.set(k,prints.get(k))}return m};
const ahead=(a,b)=>!!a.done-!!b.done||(a.done==1)-(b.done==1)||(a.ms||0)-(b.ms||0);
// items: [id, state]. mine(id) tells whether it changed here since it was sent. Returns the ids that changed here, or null if there was no room to save.
function take(items,mine){const moved=new Set();
  for(let [k,d] of items){if(isOld(k)){if(!d.done)continue;d=slim(k,d)}const s=P.s[k],c=s?ahead(s,d):-1;if(c>0||c==0&&mine(k))continue;
    P.s[k]=d;prints.delete(k);moved.add(k)}
  if(moved.size&&!save())return null;
  // The open puzzle went on somewhere else: show it as it is now.
  if(cur&&moved.has(keyOf(cur,slot(cur,day),lvl))){load();if(!$('vPuzzles').hidden)render()}else if(!cur&&moved.size&&!$('vPuzzles').hidden)render();
  return moved}

/* ---------- small helpers ---------- */
const svg=(d,c)=>`<svg class="${c||'ico'}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const clock=ms=>{const s=Math.round((ms||0)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const plural=(n,w)=>n+' '+w+(n==1?'':'s');
const LETTERS={qwerty:['qwertyuiop','asdfghjkl','zxcvbnm'],azerty:['azertyuiop','qsdfghjklm','wxcvbn'],qwertz:['qwertzuiop','asdfghjkl','yxcvbnm'],abc:['abcdefghi','jklmnopqr','stuvwxyz']};
// The letter keys, laid out as chosen in Settings > Keyboard > Layout. key(c) can add a class and other attributes to a letter.
// Classic has three rows, with Enter and Delete around the last one; enter:false leaves Enter out there. Phone has Delete right above Enter and a space bar, greyed out by space:false.
function keyboard({key,space=true,enter=true}={}){const {klay,kent,krows}=K().KB,del=btn('del','⌫','wide',' aria-label="Delete"'),go=btn('enter','Enter','wide'),phone=krows=='phone',e=enter?go:'',[l,r]=phone?['',del]:kent=='right'?[del,e]:[e,del];
  return `<div class="kb${phone?' ph':''}">${LETTERS[klay].map((row,i)=>`<div>${i==2?l:''}${[...row].map(c=>{const [cls,more]=key?.(c)||[];return btn(c,up(c),cls||'k',more)}).join('')}${i==2?r:''}</div>`).join('')}${phone?`<div>${btn('space','Space','wide sp',space?'':' disabled')}${go}</div>`:''}</div>`}
const opt=k=>window.RU.set[k];// a choice from Settings; see OPTS
const say=t=>K().toast(t),nope=t=>K().oops(t);
let WORDS=null,LIST=null;const isWord=w=>WORDS.has(w);
const btn=(k,label,cls,extra)=>`<button type="button" data-k="${k}" class="${cls||'glass'}"${extra||''}>${label}</button>`;
const BACKI='<path d="M15 5l-7 7 7 7"/>';
let anim='';// what changed just now, so only that moves

/* ---------- Hidden Word ---------- */
function marks(g,a){const m=range(5).map(i=>g[i]==a[i]?2:0),left=[...a].filter((c,i)=>!m[i]);return m.map((v,i)=>{if(v)return v;const j=left.indexOf(g[i]);if(j<0)return 0;left.splice(j,1);return 1})}
// The hard rule: a guess has to use everything the earlier ones found out. Says what is missing.
function unused(t,a,old){for(const g of old){const m=marks(g,a),at=m.findIndex((v,i)=>v==2&&t[i]!=g[i]);if(at>=0)return `Keep the ${up(g[at])} in place ${at+1}`;
    for(const c of new Set(g)){const n=m.filter((v,i)=>v&&g[i]==c).length;if([...t].filter(x=>x==c).length<n)return `Use ${n>1?n+' of ':''}the ${up(c)}`}}return ''}
const SAY=['not in the word','in another place','right place'];
const word={id:'word',name:'Hidden Word',sub:'Find it in six guesses',c:'#7fcf9b',words:true,
  icon:'<rect x="3" y="9" width="5" height="6" rx="1.2"/><circle cx="12" cy="12" r="2.900"/><rect x="16" y="9" width="5" height="6" rx="1.200" fill="currentColor"/>',
  make(n){const l=PUZDATA.five.split(' ');return {a:l[n%l.length]}},start:()=>({g:[],t:''}),
  html(p,s){const rows=range(6).map(r=>{const done=r<s.g.length,w=done?s.g[r]:r==s.g.length?s.t:'',m=done?marks(w,p.a):[];
      return `<div class="hw-r${anim=='row'&&r==s.g.length-1?' flip':anim=='bad'&&r==s.g.length?' shake':''}">${range(5).map(i=>`<span class="${done?'m'+m[i]:w[i]?'typed':''}" style="--i:${i}"${done?` aria-label="${up(w[i])}, ${SAY[m[i]]}" role="img"`:''}>${up(w[i]||'')}</span>`).join('')}</div>`}).join('');
    return `<div class="hw">${rows}</div>`},
  pad(p,s){const best={};s.g.forEach(w=>marks(w,p.a).forEach((v,i)=>best[w[i]]=Math.max(best[w[i]]??0,v)));
    return keyboard({space:false,key:c=>best[c]===undefined?null:['m'+best[c],` aria-label="${up(c)}, ${SAY[best[c]]}"`]})},
  press(k,p,s){if(k=='del'){s.t=s.t.slice(0,-1);K().feel('del')}
    else if(/^[a-z]$/.test(k)){if(s.t.length<5){s.t+=k;K().feel('key',Math.min(9,s.t.length))}}
    else if(k=='enter'){if(s.t.length<5){anim='bad';return nope('Not enough letters')}if(!isWord(s.t)){anim='bad';return nope('Not in the word list')}
      const miss=opt('pzHard')&&unused(s.t,p.a,s.g);if(miss){anim='bad';return nope(miss)}
      s.g.push(s.t);s.t='';anim='row';const won=s.g.at(-1)==p.a;K().feel('reveal',marks(s.g.at(-1),p.a));if(won||s.g.length==6)return finish(won?1:2,750)}},
  end:(p,s)=>({t:s.done==1?['First try!','Superb','Great','Nice','Good','Just in time'][s.g.length-1]:'So close',n:`The word was <b>${up(p.a)}</b>.`,def:p.a,
    share:(s.done==1?s.g.length:'X')+'/6\n'+s.g.map(w=>marks(w,p.a).map(v=>['⚫','🔵','🟢'][v]).join('')).join('\n')}),
  help:`<p class="lead">Guess the five-letter word. You have six tries.</p><ul><li><span class="hk m2">A</span> A filled square is the right letter in the right place.</li><li><span class="hk m1">A</span> A blue circle is in the word, but somewhere else.</li><li><span class="hk m0">A</span> A faded letter isn't in the word.</li></ul>`};

/* ---------- Daily Rack ----------
   Seven letters, and one top score to find. The best word so far is kept, so there is no wrong try. */
const LP=()=>window.ENGINE.VAL,ptsOf=w=>[...up(w)].reduce((t,c)=>t+LP()[c],0),tileHTML=c=>`${up(c)}<sub>${LP()[up(c)]}</sub>`;
const rack={id:'rack',name:'Daily Rack',sub:'Seven letters, one best word',c:'#f4c95d',words:true,from:20814,
  icon:'<rect x="4" y="5" width="7" height="8" rx="1.800"/><rect x="13" y="5" width="7" height="8" rx="1.800" fill="currentColor"/><path d="M3 17h18"/>',
  make(n){const [l,max,a]=RACKDATA[(n-this.from)%RACKDATA.length];return {l,max,a:a.split(' ')}},
  start:()=>({o:range(7),t:[],b:'',w:[],h:0}),// o is the order of the tiles, t the ones in the word, b the best word, w every word tried, h how often Help was tapped
  // Help first tells how long the best word is and what it scores, then one letter at a time. The last two letters stay secret.
  hints:s=>s.h||0,canHelp(p,s){return this.hints(s)<p.a[0].length-1},
  hint(p,s){const h=this.hints(s),a=p.a[0];return h?`The best word has ${a.length} letters, for ${p.max} points${h>1?`. It starts with ${up(a.slice(0,h-1))}`:''}`:''},
  word:(p,s)=>s.t.map(i=>p.l[i]).join(''),
  html(p,s){const w=s.done?s.done==1?s.b:p.a[0]:this.word(p,s),h=s.done?0:this.hints(s),a=p.a[0];
    return `<div class="rk-b"><small>${s.done?'The best word':'Your best so far'}</small><b class="${anim=='best'?'pop':''}">${s.done?`${up(w)}, ${p.max}`:s.b?`${up(s.b)}, ${ptsOf(s.b)}`:'Nothing yet'}</b><p class="note${anim=='hint'?' pop':''}" aria-live="polite">${s.done?'':this.hint(p,s)}</p></div>
      <div class="rk-s${anim=='bad'?' shake':''}" aria-live="polite">${range(7).map(i=>w[i]?`<button type="button" class="ltile${anim=='t'+i?' pop':''}" ${s.done?'disabled':`data-k="-${i}" aria-label="Take back ${up(w[i])}"`}>${tileHTML(w[i])}</button>`:h&&i<a.length?`<i class="in">${i<h-1?up(a[i]):''}</i>`:`<i${h?' class="off"':''}></i>`).join('')}</div>
      ${s.done?'':`<div class="rk-r">${s.o.map(i=>s.t.includes(i)?'<i></i>':`<button type="button" class="ltile" data-k="+${i}" aria-label="${up(p.l[i])}, ${ptsOf(p.l[i])}">${tileHTML(p.l[i])}</button>`).join('')}</div>`}`},
  pad(p,s){const w=this.word(p,s);return `<div class="rk-p">${s.t.length?btn('clear','Clear'):btn('mix','Mix')}${btn('hint','Help','glass',this.canHelp(p,s)?'':' disabled')}${btn('enter',w.length>1?`Play ${up(w)} for ${ptsOf(w)}`:'Make a word','pri',w.length>1?'':' disabled')}</div>${s.b||this.hints(s)?btn('stop','Show me the best word','link rk-x'):''}`},
  press(k,p,s){if(k[0]=='+'){const i=+k.slice(1);if(s.t.includes(i))return;s.t.push(i);anim='t'+(s.t.length-1);K().feel('key',s.t.length)}
    else if(k[0]=='-'){s.t.splice(+k.slice(1),1);K().feel('del')}
    else if(k=='del'){if(s.t.pop()!==undefined)K().feel('del')}
    else if(k=='clear'){s.t=[];K().feel('del')}
    else if(k=='mix'){const was=s.o.join();do s.o=rng(String(Math.random())).mix(s.o.slice());while(s.o.join()==was);K().feel('mix')}
    else if(k=='hint'){if(!this.canHelp(p,s))return;s.h=this.hints(s)+1;s.t=[];anim='hint';K().feel('on')}
    else if(k=='stop'){s.t=[];finish(2)}
    else if(k=='enter'){const w=this.word(p,s),v=ptsOf(w);if(w.length<2)return;if(!isWord(w)){anim='bad';return nope('Not in the word list')}
      const top=s.b?ptsOf(s.b):0;if(!s.w.includes(w))s.w.push(w);s.t=[];
      if(v>=p.max){s.b=w;return finish(1)}
      if(v>top){s.b=w;anim='best';K().feel('found',Math.min(9,v-1))}else{K().feel('on');say(`${up(w)} is ${v}. ${v==top?'The same as':'Not more than'} ${up(s.b)}`)}}
    else if(/^[a-z]$/.test(k)){const i=s.o.find(i=>p.l[i]==k&&!s.t.includes(i));if(i!==undefined)return this.press('+'+i,p,s)}},
  end:(p,s)=>s.done==1?{t:'That’s the best one!',n:`Nothing in this rack beats ${p.max} points. You tried ${plural(s.w.length,'word')}${rack.hints(s)?` and used ${plural(s.h,'hint')}`:''}.`,def:s.b,share:`I found the best word, ${p.max} points, in ${s.w.length==1?'one try':s.w.length+' tries'}${rack.hints(s)?` and ${plural(s.h,'hint')}`:''} 🏆`}
    :{t:'Good try',n:`The best word was <b>${up(p.a[0])}</b>.${s.b?` Yours was ${up(s.b)}, for ${ptsOf(s.b)} points.`:''}`,def:p.a[0],share:s.b?`My best word got ${ptsOf(s.b)} of ${p.max} points`:'I had to look at the answer'},
  help:`<p class="lead">Find the word worth the most points.</p><ul><li>Tap letters to make a word, then play it. The small number is what a letter is worth.</li><li>Try as many words as you like. Your best one is kept.</li><li>Stuck? Help tells you how long the best word is, then gives you one letter at a time.</li><li>Some racks have a word that uses all seven letters, and some don't.</li><li>Every Sqiggler gets the same letters, so share your score and compare.</li></ul>`};

/* ---------- Petals ---------- */
const RANKS=[[0,'Seed'],[.08,'Sprout'],[.2,'Leaf'],[.35,'Bud'],[.5,'Opening'],[.7,'Full bloom'],[1,'Every word']];
const petPts=w=>w.length-3+(new Set(w).size==7?10:0);
const petals={id:'petals',name:'Petals',sub:'Make words from seven letters',c:'#f5a3ff',words:true,
  icon:'<circle cx="12" cy="12" r="2.400" fill="currentColor"/><circle cx="12" cy="5.500" r="2.700"/><circle cx="17.700" cy="8.700" r="2.700"/><circle cx="17.700" cy="15.300" r="2.700"/><circle cx="12" cy="18.500" r="2.700"/><circle cx="6.300" cy="15.300" r="2.700"/><circle cx="6.300" cy="8.700" r="2.700"/>',
  make(n){const [l,w]=PUZDATA.petals[n%PUZDATA.petals.length],a=w.split(' ');return {mid:l[0],out:[...l.slice(1)],a:new Set(a),max:a.reduce((t,x)=>t+petPts(x),0)}},
  start:p=>({f:[],x:[],t:'',o:p.out.join('')}),
  // Help picks a word that is still missing, short ones first, and shows its length and one more letter with every tap. With only the last letter
  // left it moves on to another word. Saved: h is how often it was tapped, c the word, n the letters shown, k the words it moved on from.
  left:(p,s)=>[...p.a].filter(w=>!s.f.includes(w)).sort((a,b)=>a.length-b.length),
  hinted:s=>s.c&&!s.f.includes(s.c)?s.c:'',
  canHelp(p,s){const c=this.hinted(s),n=p.a.size-s.f.length;return n>1||n==1&&(!c||s.n<c.length-1)},
  hint(p,s){let c=this.hinted(s);s.h=(s.h||0)+1;
    if(c&&s.n<c.length-1)s.n++;
    else{const l=this.left(p,s);if(c)s.k=[...(s.k||[]),c];let to=l.find(w=>!s.k?.includes(w));if(!to){s.k=[c];to=l.find(w=>w!=c)}s.c=to;s.n=1}
    return `${s.c.length} letters, starting with ${up(s.c.slice(0,s.n))}`},
  pts:s=>s.f.reduce((t,w)=>t+petPts(w),0),
  rank(p,s){const v=this.pts(s)/p.max;return RANKS.findLastIndex(r=>v>=r[0])},
  html(p,s){const r=this.rank(p,s),v=this.pts(s),next=RANKS[r+1],all=[...s.f,...s.x].reverse(),c=this.hinted(s),
      ghost=c&&s.t.length<c.length&&[s.t,c.slice(0,s.n)].some((x,i,l)=>l[1-i].startsWith(x))?[...c].slice(s.t.length).map((x,i)=>`<i>${i+s.t.length<s.n?up(x):'_'}</i>`).join(''):'';// the hinted word, for as long as the typed letters fit it
    return `<div class="pt-top"><div class="row"><b>${RANKS[r][1]}</b><span class="note">${v} points${next?` · ${Math.ceil(next[0]*p.max)-v} to ${next[1]}`:''}</span></div><div class="pt-bar">${RANKS.slice(1).map((x,i)=>`<i class="${r>i?'on':''}"></i>`).join('')}</div>
      <button type="button" class="pt-found" data-k="list"><span>${all.length?all.map(w=>up(w[0])+w.slice(1)).join('  '):'Words you find show up here'}</span><small>${s.f.length} of ${p.a.size}</small></button></div>
    <div class="pt-in${anim=='bad'?' shake':anim=='hint'?' pop':''}${ghost&&c.length>9?' long':''}" aria-live="polite">${s.t||ghost?[...s.t].map(c=>`<span class="${c==p.mid?'mid':''}">${up(c)}</span>`).join('')+ghost:'<span class="note">Tap letters to make a word</span>'}</div>
    <div class="pt${anim=='mix'?' mix':''}">${[...s.o].map((c,i)=>{const a=i*60-90;return `<button type="button" class="petal" data-k="${c}" aria-label="${up(c)}" style="left:${(50+33*Math.cos(a*Math.PI/180)).toFixed(2)}%;top:${(50+33*Math.sin(a*Math.PI/180)).toFixed(2)}%;rotate:${a-45}deg"><span style="rotate:${45-a}deg">${up(c)}</span></button>`}).join('')}<button type="button" class="petal mid" data-k="${p.mid}" aria-label="${up(p.mid)}, needed in every word"><span>${up(p.mid)}</span></button></div>`},
  pad(p,s){return `<div class="three four">${btn('del','Delete')}${btn('mix','Shuffle')}${btn('hint','Help','glass',this.canHelp(p,s)?'':' disabled')}${btn('enter','Enter','pri')}</div>`},
  press(k,p,s){if(k=='hint'){if(!this.canHelp(p,s))return;s.t='';anim='hint';K().feel('on');say(this.hint(p,s))}
    else if(k=='del'){s.t=s.t.slice(0,-1);K().feel('del')}
    else if(k=='mix'){const o=s.o;do s.o=rng(String(Math.random())).mix([...s.o]).join('');while(s.o==o);anim='mix';K().feel('mix')}
    else if(k=='list')this.list(p,s);
    else if(k=='enter'){const w=s.t,bad=t=>{anim='bad';s.t='';nope(t)};if(!w)return;
      if(w.length<4)return bad('Use at least four letters');if(!w.includes(p.mid))return bad(`Every word needs the ${up(p.mid)}`);
      if(s.f.includes(w)||s.x.includes(w))return bad('You already have that one');
      const all=new Set(w).size==7;
      if(!p.a.has(w)){if(!isWord(w))return bad('Not in the word list');s.x.push(w);s.t='';K().feel('on');return say('Rare word! It goes on your list as a bonus')}
      const was=this.rank(p,s);s.f.push(w);s.t='';const r=this.rank(p,s);
      if(r>=5&&!s.done){finish(1);return}
      K().feel(all?'bingo':r>was?'big':'found',petPts(w)-1);say(all?`All seven letters! +${petPts(w)}`:r>was?RANKS[r][1]+'!':'+'+petPts(w))}
    else if(k==p.mid||p.out.includes(k)){if(s.t.length<18){s.t+=k;K().feel('key',Math.min(9,s.t.length))}}},
  list(p,s){const left=[...p.a].filter(w=>!s.f.includes(w)),by={};left.forEach(w=>(by[w[0]]??=[]).push(w.length));let open=false;
    const w=K().sheet('',{title:'Your words'}),draw=()=>{w.querySelector('.body').innerHTML=`<div class="wl">${s.f.slice().sort().map(x=>`<span${new Set(x).size==7?' class="all"':''}>${x}</span>`).join('')||'<p class="note">Nothing yet.</p>'}</div>${s.x.length?`<span class="mono lbl">Rare words, just for fun</span><div class="wl">${s.x.map(x=>`<span>${x}</span>`).join('')}</div>`:''}
      ${left.length?open?`<span class="mono lbl">The words you missed</span><div class="wl">${left.map(x=>`<span>${x}</span>`).join('')}</div>`:!opt('pzPetHint')?`<button type="button" class="big glass" id="pzAll" style="margin-top:14px">${s.done?'Show the rest':'Give up and show the rest'}</button>`:`<span class="mono lbl">Hints for the ${left.length} left</span><div class="wl">${Object.keys(by).sort().map(c=>`<span><b>${up(c)}</b> ${by[c].sort((a,b)=>a-b).join(', ')}</span>`).join('')}</div><p class="note">Each number is the length of a word that starts with that letter.</p><button type="button" class="big glass" id="pzAll" style="margin-top:14px">${s.done?'Show the rest':'Give up and show the rest'}</button>`:''}`};draw();
    w.addEventListener('click',e=>{if(!e.target.closest('#pzAll'))return;open=true;if(!s.done){finish(2);render()}draw()})},
  more:true,
  end(p,s){const r=this.rank(p,s);return {t:s.done==1?RANKS[r][1]+'!':'Good try',n:`You found ${s.f.length} of ${p.a.size} words for ${this.pts(s)} points${s.h?`, with ${plural(s.h,'hint')}`:''}.${s.done==1&&s.f.length<p.a.size?' Keep going if you want them all.':''}`,share:`${RANKS[r][1]}, ${plural(s.f.length,'word')}, ${this.pts(s)} points${s.h?`, ${plural(s.h,'hint')}`:''} 🌸`}},
  help:`<p class="lead">Make as many words as you can from the seven letters.</p><ul><li>Every word needs the middle letter and at least four letters.</li><li>Letters can be used more than once.</li><li>A four-letter word is 1 point, and each extra letter adds 1. Using all seven letters adds 10.</li><li>Reach <b>Full bloom</b> to finish the puzzle, then keep going if you like.</li><li>Stuck? <b>Help</b> picks a word you haven't found and shows how long it is and how it starts. Every tap adds a letter, and then it moves on to another word. Use it as often as you like.</li><li>Tap your word list to see how all the missing words start.</li></ul>`};

/* ---------- Sudoku ---------- */
const PEERS=range(81).map(i=>{const r=i/9|0,c=i%9;return range(81).filter(j=>j!=i&&((j/9|0)==r||j%9==c||((j/27|0)==(i/27|0)&&(j%9/3|0)==(c/3|0))))});
const UNITS=[...range(9).map(r=>range(9).map(c=>r*9+c)),...range(9).map(c=>range(9).map(r=>r*9+c)),...range(9).map(b=>range(9).map(k=>(b/3|0)*27+(b%3)*3+(k/3|0)*9+k%3))];
const cand=(g,i)=>{let m=511;for(const j of PEERS[i])if(g[j])m&=~(1<<g[j]-1);return m},bits=m=>{let c=0;while(m){m&=m-1;c++}return c};
// Counts answers, stopping at two. With r it fills the grid in a random order instead.
function solve(g,max,r){let at=-1,m=0,few=10;for(let i=0;i<81;i++)if(!g[i]){const c=cand(g,i),n=bits(c);if(!n)return 0;if(n<few){few=n;at=i;m=c;if(n==1)break}}
  if(at<0)return 1;let n=0;const v=range(9).filter(k=>m>>k&1);if(r)r.mix(v);for(const k of v){g[at]=k+1;n+=solve(g,max-n,r);if(n>=max){if(!r)g[at]=0;return n}}g[at]=0;return n}
// Can it be solved without guessing? Level 0 uses only cells with one choice left; level 1 also looks for a number's only place.
function logic(q,lv){const g=q.slice();for(;;){let hit=false;for(let i=0;i<81;i++)if(!g[i]){const c=cand(g,i);if(bits(c)==1){g[i]=Math.log2(c)+1;hit=true}}
    if(!hit&&lv)for(const u of UNITS)for(let k=0;k<9;k++){if(u.some(i=>g[i]==k+1))continue;const at=u.filter(i=>!g[i]&&cand(g,i)>>k&1);if(at.length==1){g[at[0]]=k+1;hit=true}}
    if(!hit)return g.every(Boolean)}}
function makeSudoku(seed,lv){const r=rng(seed),a=Array(81).fill(0);solve(a,1,r);const q=a.slice(),want=[40,32,25][lv];let n=81;
  for(const i of r.mix(range(41))){const j=80-i,was=[q[i],q[j]],cut=i==j?1:2;if(n-cut<want)continue;q[i]=q[j]=0;if(lv<2?logic(q,lv):solve(q.slice(),2)==1)n-=cut;else [q[i],q[j]]=was}
  return {q,a}}
let sel=-1,note=false,past=[];
const sudoku={id:'sudoku',name:'Sudoku',sub:'One to nine, no repeats',c:'#ffc93d',levels:['Easy','Medium','Hard'],
  icon:'<rect x="3.500" y="3.500" width="17" height="17" rx="2.500"/><path d="M9.200 3.500v17M14.800 3.500v17M3.500 9.200h17M3.500 14.800h17"/>',
  make:(n,l)=>makeSudoku('sudoku'+l+':'+n,l),start:p=>({g:p.q.slice(),n:{},bad:[]}),open(){sel=-1;note=false;past=[]},
  html(p,s){const v=sel>=0?s.g[sel]:0,near=sel>=0?new Set(PEERS[sel]):null;
    return `<div class="su" role="grid">${s.g.map((x,i)=>{const c=[p.q[i]?'fix':'',i==sel?'psel':opt('pzSuLines')&&near?.has(i)?'near':'',opt('pzSuSame')&&v&&x==v&&i!=sel?'same':'',x&&(opt('pzSuClash')&&PEERS[i].some(j=>s.g[j]==x)||opt('pzSuWrong')&&x!=p.a[i])||s.bad.includes(i)?'bad':'',i%3==2&&i%9<8?'br':'',(i/9|0)%3==2&&i<72?'bb':'',anim=='c'+i?'pop':''].filter(Boolean).join(' ');
      return `<button type="button" class="${c}" data-k="c${i}" aria-label="Row ${(i/9|0)+1}, column ${i%9+1}, ${x||'empty'}">${x||(s.n[i]?`<small>${range(9).map(k=>`<i>${s.n[i]>>k&1?k+1:''}</i>`).join('')}</small>`:'')}</button>`}).join('')}</div>`},
  pad(p,s){return `<div class="su-t">${btn('undo','Undo','glass',past.length?'':' disabled')}${btn('erase','Erase')}${btn('note','Notes','glass',` aria-pressed="${note}"`)}${btn('check','Check')}</div><div class="su-n">${range(9).map(k=>{const left=9-s.g.filter(x=>x==k+1).length;return btn(k+1,`${k+1}<small>${left>0&&opt('pzSuLeft')?left:''}</small>`,'glass',left>0?'':' disabled')}).join('')}</div>`},
  press(k,p,s){const keep=()=>{past.push([s.g.slice(),{...s.n}]);if(past.length>200)past.shift();s.bad=[]};
    if(k[0]=='c'&&k!='check'){sel=+k.slice(1);K().feel('tick');return}
    if(k=='note'){note=!note;K().feel(note?'on':'off');return}
    if(k=='undo'){const o=past.pop();if(o){[s.g,s.n]=o;s.bad=[];K().feel('undo')}return}
    if(k=='check'){s.bad=range(81).filter(i=>s.g[i]&&s.g[i]!=p.a[i]);return s.bad.length?nope(plural(s.bad.length,'mistake')+' marked in red'):(K().feel('on'),say('No mistakes so far'))}
    if(k=='erase'||k=='del'||k=='0'){if(sel<0||p.q[sel])return;keep();s.g[sel]=0;delete s.n[sel];K().feel('del');return}
    if(/^[1-9]$/.test(k)){if(sel<0)return say('Tap a square first');if(p.q[sel])return;const v=+k;keep();
      if(note){s.g[sel]=0;s.n[sel]=(s.n[sel]||0)^1<<v-1;K().feel('tick');return}
      if(s.g[sel]==v){s.g[sel]=0;K().feel('del');return}
      s.g[sel]=v;delete s.n[sel];if(opt('pzSuTidy'))PEERS[sel].forEach(j=>{if(s.n[j])s.n[j]&=~(1<<v-1)});anim='c'+sel;
      if(s.g.every((x,i)=>x==p.a[i])){sel=-1;return finish(1)}K().feel('key',v)}},
  arrow(d){if(sel<0)sel=40;else{const r=(sel/9|0)+d[1],c=sel%9+d[0];if(r>=0&&r<9&&c>=0&&c<9)sel=r*9+c}},
  end:(p,s)=>({t:'Solved',n:`${sudoku.levels[lvl]} in ${clock(s.ms)}.`,share:`${sudoku.levels[lvl]}, ${clock(s.ms)} 🔢`}),
  help:`<p class="lead">Fill the grid with the numbers 1 to 9.</p><ul><li>Each row, each column and each 3 by 3 box has every number once.</li><li>Tap a square, then a number. Tap the same number again to clear it.</li><li><b>Notes</b> lets you pencil in small numbers.</li><li><b>Check</b> marks any mistakes in red.</li><li>Every puzzle has one answer. Easy and Medium never need guessing.</li></ul>`};

/* ---------- Domino Fit ---------- */
const DIR=[[1,0],[0,1],[-1,0],[0,-1]],REG=['#ff8a65','#5ab8ff','#b6e36b','#f5a3ff','#ffc93d','#4de0c2'];
const ok=(c,v)=>{const t=v.reduce((a,b)=>a+b,0);return c[0]=='='?v.every(x=>x==v[0]):c[0]=='≠'?new Set(v).size==v.length:c[0]=='<'?t<c[1]:c[0]=='>'?t>c[1]:t==c[1]};
function makeFit(seed,lv){const r=rng(seed),N=[5,8,12][lv],W=[4,5,6][lv],H=[4,5,6][lv];
  for(;;){// grow a shape out of dominoes laid side by side
    const at=new Map(),doms=[],id=(x,y)=>x+','+y,free=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&!at.has(id(x,y));
    const lay=(x,y,d)=>{const e=[x+DIR[d][0],y+DIR[d][1]];if(!free(x,y)||!free(...e))return false;at.set(id(x,y),doms.length);at.set(id(...e),doms.length);doms.push([[x,y],e]);return true};
    lay(r.int(W-1),r.int(H),0);for(let t=0;doms.length<N&&t<600;t++){const [x,y]=r.pick(r.pick(doms)),d=r.pick(DIR);lay(x+d[0],y+d[1],r.int(4))}
    if(doms.length<N)continue;
    const cells=[...at.keys()].map(k=>k.split(',').map(Number)),reg=new Map(),regs=[];
    for(const c of r.mix(cells.slice())){if(reg.has(id(...c)))continue;const size=r.pick([[1,2,2,3],[1,2,2,3,3],[1,2,2,3,3,4,5]][lv]),g=[c];reg.set(id(...c),regs.length);
      while(g.length<size){const o=g.flatMap(([x,y])=>DIR.map(([a,b])=>[x+a,y+b])).filter(c=>at.has(id(...c))&&!reg.has(id(...c)));if(!o.length)break;const n=r.pick(o);reg.set(id(...n),regs.length);g.push(n)}regs.push(g)}
    if(regs.filter(g=>g.length==1).length>N*.6)continue;
    let val,sets;for(let t=0;t<400&&!sets;t++){val=new Map();regs.forEach(g=>{const same=g.length>1&&r()<.4,v=r.int(7);g.forEach(c=>val.set(id(...c),same?v:r.int(7)))});
      const s=doms.map(d=>d.map(c=>val.get(id(...c)))),k=new Set(s.map(([a,b])=>Math.min(a,b)*7+Math.max(a,b)));if(k.size==N)sets=s}
    if(!sets)continue;
    const rules=regs.map(g=>{const v=g.map(c=>val.get(id(...c))),t=v.reduce((a,b)=>a+b,0),q=r();
      if(v.length>1&&ok(['='],v))return ['='];if(v.length>2&&ok(['≠'],v)&&q<.45)return ['≠'];if(v.length==1&&q<.45)return null;
      if(q>.86&&t>1)return ['>',t-1-r.int(Math.min(2,t-1))];if(q>.74&&t<v.length*6)return ['<',t+1+r.int(2)];return ['+',t]});
    if(rules.filter(x=>!x).length>N*.4)continue;
    // Neighbouring areas get different colours.
    const col=[];regs.forEach((g,i)=>{const no=new Set(g.flatMap(([x,y])=>DIR.map(([a,b])=>reg.get(id(x+a,y+b)))).filter(j=>j!==undefined&&j<i).map(j=>col[j]));col[i]=r.mix(range(6)).find(c=>!no.has(c))??0});
    const x0=Math.min(...cells.map(c=>c[0])),y0=Math.min(...cells.map(c=>c[1])),mv=([x,y])=>[x-x0,y-y0],order=r.mix(range(N));
    return {W:Math.max(...cells.map(c=>c[0]))-x0+1,H:Math.max(...cells.map(c=>c[1]))-y0+1,cells:new Map(cells.map(c=>[id(...mv(c)),reg.get(id(...c))])),regs:regs.map((g,i)=>({g:g.map(mv),rule:rules[i],col:col[i]})),
      doms:order.map(i=>r()<.5?sets[i]:sets[i].slice().reverse()),answer:order.map(i=>doms[i].map(mv))}}}
const PIPS=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
const half=n=>`<span class="hf">${range(9).map(i=>`<i${PIPS[n].includes(i)?' class="o"':''}></i>`).join('')}</span>`;
const ends=(x,y,r)=>[[x,y],[x+DIR[r][0],y+DIR[r][1]]];
const domHTML=(i,d,r,cls,st)=>`<button type="button" class="dom ${r%2?'v':''} ${cls||''}" data-dom="${i}" style="${st||''}" aria-label="Domino ${d[0]} and ${d[1]}">${r>1?half(d[1])+half(d[0]):half(d[0])+half(d[1])}</button>`;
const filled=(p,s)=>{const m=new Map();s.p.forEach((q,i)=>{if(q)ends(q[0],q[1],s.r[i]).forEach((c,h)=>m.set(c.join(),p.doms[i][h]))});return m};
const fit={id:'fit',name:'Domino Fit',sub:'Place every domino by the rules',c:'#5ab8ff',levels:['Easy','Medium','Hard'],
  icon:'<rect x="4" y="7" width="16" height="10" rx="2.500"/><path d="M12 7v10"/><circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="14.700" cy="9.700" r=".8" fill="currentColor"/><circle cx="17.300" cy="14.300" r=".8" fill="currentColor"/>',
  make:(n,l)=>makeFit('fit'+l+':'+n,l),start:p=>({p:p.doms.map(()=>null),r:p.doms.map(()=>0)}),
  html(p,s){const m=filled(p,s);
    const cells=[...p.cells].map(([k,g])=>{const [x,y]=k.split(',').map(Number),same=(a,b)=>p.cells.get((x+a)+','+(y+b))===g,R=p.regs[g];
      return `<div class="fc${same(1,0)?'':' er'}${same(-1,0)?'':' el'}${same(0,1)?'':' eb'}${same(0,-1)?'':' et'}${R.rule?'':' any'}" data-c="${k}" style="left:calc(var(--c)*${x});top:calc(var(--c)*${y});--rc:${REG[R.col]}"></div>`}).join('');
    const tags=p.regs.map(R=>{if(!R.rule)return '';const v=R.g.map(c=>m.get(c.join())),full=v.every(x=>x!==undefined),good=full&&ok(R.rule,v),[x,y]=R.g.reduce((a,c)=>c[1]>a[1]||(c[1]==a[1]&&c[0]>a[0])?c:a);
      return `<span class="ft${full?good?' good':' wrong':''}" style="left:calc(var(--c)*${x+1});top:calc(var(--c)*${y+1});--rc:${REG[R.col]}">${R.rule[0]=='+'?R.rule[1]:R.rule.join('')}</span>`}).join('');
    const put=s.p.map((q,i)=>{if(!q)return '';const e=ends(q[0],q[1],s.r[i]);return domHTML(i,p.doms[i],s.r[i],'on'+(anim=='d'+i?' pop':''),`left:calc(var(--c)*${Math.min(e[0][0],e[1][0])});top:calc(var(--c)*${Math.min(e[0][1],e[1][1])})`)}).join('');
    return `<div class="fb" id="fb" style="--w:${p.W};--h:${p.H}">${cells}${put}${tags}</div>`},
  pad:(p,s)=>`<div class="tray" style="--n:${p.doms.length>8?6:4}">${p.doms.map((d,i)=>`<div>${s.p[i]?'':domHTML(i,d,s.r[i])}</div>`).join('')}</div><div class="row fit-f"><span class="note">Drag to the board. Tap to turn.</span>${btn('clear','Clear','glass',s.p.some(Boolean)?'':' disabled')}</div>`,
  press(k,p,s){if(k=='clear'){s.p.fill(null);K().feel('undo')}},
  tap(i,p,s){if(s.p[i]){s.p[i]=null;K().feel('del')}else{s.r[i]=(s.r[i]+1)%4;K().feel('tick')}},
  fits(p,s,i,x,y){const m=new Set(s.p.flatMap((q,j)=>q&&j!=i?ends(q[0],q[1],s.r[j]).map(String):[]));return ends(x,y,s.r[i]).every(c=>p.cells.has(c.join())&&!m.has(c.join()))},
  // x,y is the top left square under the domino
  drop(i,x,y,p,s,out){const r=s.r[i],ax=r==2?x+1:x,ay=r==3?y+1:y;
    if(out){if(s.p[i])K().feel('del');s.p[i]=null;return}
    if(!this.fits(p,s,i,ax,ay)){K().feel('err');return}
    s.p[i]=[ax,ay];anim='d'+i;if(s.p.every(Boolean)){const m=filled(p,s);if(p.regs.every(R=>!R.rule||ok(R.rule,R.g.map(c=>m.get(c.join())))))return finish(1);nope('All placed, but some rules are broken');return}K().feel('place')},
  end:(p,s)=>({t:'It fits!',n:`${fit.levels[lvl]} in ${clock(s.ms)}.`,share:`${fit.levels[lvl]}, ${clock(s.ms)} 🁫`}),
  help:`<p class="lead">Place every domino so each coloured area follows its rule.</p><ul><li><b>A number</b>: the dots in that area add up to it.</li><li><b>=</b> all halves in the area are the same.</li><li><b>≠</b> all halves in the area are different.</li><li><b>&gt; or &lt;</b> the dots add up to more or less than the number.</li><li>Grey areas can hold anything.</li></ul><p>Drag a domino to the board. Tap one in the tray to turn it, or tap one on the board to take it back.</p>`};

/* ---------- Four Sides ---------- */
const spot=i=>{const s=i/3|0,t=[20,50,80][i%3];return [[t,4],[96,t],[t,96],[4,t]][s]};
const sides={id:'sides',name:'Four Sides',sub:'Link words around the box',c:'#ff7a6b',words:true,
  icon:'<rect x="4.500" y="4.500" width="15" height="15" rx="1.500"/><path d="M8.500 4.500L19.500 11 11 19.500 4.500 9.500"/>',
  make(n){const [l,a]=PUZDATA.sides[n%PUZDATA.sides.length];return {l:[...l],a:a.split(' ')}},start:()=>({w:[],t:''}),
  html(p,s){const pos=c=>spot(p.l.indexOf(c)),line=w=>[...w].map(c=>pos(c).join()).join(' '),used=new Set([...s.w.join(''),...s.t]),last=s.t.at(-1);
    return `<div class="fs-in${anim=='bad'?' shake':''}" aria-live="polite">${s.t?up(s.t):s.done?'':'<span class="note">Tap a letter to start</span>'}</div><p class="fs-w">${s.w.map(up).join(' – ')||'&nbsp;'}</p>
      <div class="fs"><svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="2"/>${s.w.map(w=>`<polyline class="old" points="${line(w)}"/>`).join('')}${s.t.length>1?`<polyline points="${line(s.t)}"/>`:''}</svg>
      ${p.l.map((c,i)=>{const [x,y]=spot(i);return `<button type="button" data-k="${c}" class="${used.has(c)?'used':''} ${c==last?'last':''}" style="left:${x}%;top:${y}%"${used.has(c)?` aria-label="${up(c)}, used"`:''}>${up(c)}</button>`}).join('')}</div>`},
  pad:(p,s)=>`<div class="three">${btn('del','Delete')}${btn('again','Start over','glass',s.w.length||s.t?'':' disabled')}${btn('enter','Enter','pri')}</div><button type="button" class="link fs-g" data-k="give">Show an answer</button>`,
  press(k,p,s){const head=()=>s.w.length?s.w.at(-1).at(-1):'';
    if(k=='del'){if(s.t.length>1||(s.t&&!s.w.length))s.t=s.t.slice(0,-1);else if(s.w.length)s.t=s.w.pop();K().feel('del')}
    else if(k=='again'){s.w=[];s.t='';K().feel('undo')}
    else if(k=='give'){if(!s.arm){s.arm=1;return say('Tap again to give up and see an answer')}finish(2)}
    else if(k=='enter'){const w=s.t;if(w.length<3){anim='bad';return nope('Use at least three letters')}if(!isWord(w)){anim='bad';return nope('Not in the word list')}if(s.w.includes(w)){anim='bad';return nope('You already used that one')}
      s.w.push(w);s.t='';if(new Set(s.w.join('')).size==12)return finish(1);s.t=head();K().feel('add')}
    else if(p.l.includes(k)){const last=s.t.at(-1);if(last&&(p.l.indexOf(last)/3|0)==(p.l.indexOf(k)/3|0))return nope(last==k?"A letter can't repeat right away":'The next letter must be on another side');if(s.t.length<20){s.t+=k;K().feel('key',Math.min(9,s.t.length))}}},
  end:(p,s)=>({t:s.done==1?s.w.length<3?'Brilliant':s.w.length<5?'Well done':'All linked':'Here is one way',n:(s.done==1?`All 12 letters in ${plural(s.w.length,'word')}. `:'')+(s.done==1&&s.w.length<3?'':`One answer in two words: <b>${p.a.map(up).join(' – ')}</b>.`),share:s.done==1?`${plural(s.w.length,'word')} 🟥`:'Not this time 🟥'}),
  help:`<p class="lead">Use all twelve letters in as few words as you can.</p><ul><li>Each letter must come from a different side than the one before it.</li><li>The next word starts with the last letter of the word before.</li><li>Words need at least three letters. You can use a letter more than once.</li><li>Every box can be done in two words. Four or fewer is very good.</li></ul>`};

/* ---------- Layers ---------- */
const PALS=[['#1f3a4d','#f2c14e','#e4572e','#76b39d','#f7f1e1','#8f6bb3'],['#3b2340','#ff9b71','#ffd6a5','#6fb7c8','#e84a7a','#c9e4a8'],['#123c36','#f4d35e','#ee964b','#9ad4c4','#faf0ca','#f0667a'],['#22264b','#ff8fa3','#8ecae6','#ffc857','#e6e2f5','#5fbf8f']];
const ART3=[// six shapes for each layer: back, ring, middle
  [c=>`<path d="M0 0H50L0 50zM100 100H50L100 50z" fill="${c}"/>`,c=>`<path d="M100 0H50L100 50zM0 100H50L0 50z" fill="${c}"/>`,c=>`<path d="M0 0H100V22H0zM0 78H100V100H0z" fill="${c}"/>`,c=>`<path d="M0 0H22V100H0zM78 0H100V100H78z" fill="${c}"/>`,c=>`<path d="M0 0H34A34 34 0 0 1 0 34zM100 0V34A34 34 0 0 1 66 0zM100 100H66A34 34 0 0 1 100 66zM0 100V66A34 34 0 0 1 34 100z" fill="${c}"/>`,c=>`<path d="M50 0L100 50 50 100 0 50z" fill="${c}"/>`],
  [c=>`<circle cx="50" cy="50" r="31" fill="none" stroke="${c}" stroke-width="7"/>`,c=>`<rect x="22" y="22" width="56" height="56" fill="none" stroke="${c}" stroke-width="7"/>`,c=>`<path d="M50 14L86 50 50 86 14 50z" fill="none" stroke="${c}" stroke-width="7"/>`,c=>`<path d="M50 16V84M16 50H84" stroke="${c}" stroke-width="9"/>`,c=>`<path d="M26 26L74 74M74 26L26 74" stroke="${c}" stroke-width="9"/>`,c=>`<path d="M50 16L82 74H18z" fill="none" stroke="${c}" stroke-width="7"/>`],
  [c=>`<circle cx="50" cy="50" r="13" fill="${c}"/>`,c=>`<rect x="38" y="38" width="24" height="24" fill="${c}"/>`,c=>`<path d="M50 34L66 50 50 66 34 50z" fill="${c}"/>`,c=>`<path d="M36 50A14 14 0 0 1 64 50z" fill="${c}"/><path d="M36 54H64V60H36z" fill="${c}"/>`,c=>`<path d="M50 34L64 62H36z" fill="${c}"/>`,c=>`<circle cx="50" cy="50" r="11" fill="none" stroke="${c}" stroke-width="6"/>`]];
const layers={id:'layers',name:'Layers',sub:'Match shapes and clear the board',c:'#b6f36b',
  icon:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4l8 8-8 8-8-8z"/><circle cx="12" cy="12" r="2.200" fill="currentColor"/>',
  make(n){const r=rng('layers:'+n),pal=r.pick(PALS),deck=()=>r.mix([6,6,6,4,4,4].flatMap((k,i)=>Array(k).fill(i))),l=[deck(),deck(),deck()];
    const tint=range(3).map(()=>r.mix(range(5)));return {pal,t:range(30).map(i=>l.map(d=>d[i])),tint}},
  start:p=>({t:p.t.map(x=>x.slice()),at:-1,run:0,top:0}),
  html(p,s){return `<div class="ly-top"><span><b class="num">${s.run}</b><small>in a row</small></span><span><b class="num">${s.top}</b><small>best run</small></span><span><b class="num">${s.t.flat().filter(x=>x>=0).length}</b><small>shapes left</small></span></div>
    <div class="ly" style="--lb:${p.pal[0]}">${s.t.map((t,i)=>{const gone=t.every(x=>x<0);return `<button type="button" data-k="t${i}" class="${i==s.at?'psel':''}${gone?' gone':''}${anim=='t'+i?' shake':''}"${gone?' disabled':''} aria-label="Tile ${i+1}${gone?', empty':': '+t.map((x,k)=>x<0?'':['back','ring','middle'][k]+' '+(x+1)).filter(Boolean).join(', ')}"><svg viewBox="0 0 100 100">${t.map((x,k)=>x<0?'':ART3[k][x](p.pal[1+(p.tint[k][x%5])])).join('')}</svg></button>`}).join('')}</div>`},
  pad:(p,s)=>`<p class="note" style="text-align:center">${s.at<0?s.run?'That tile is empty, so pick any tile to go on.':'Pick any tile to start.':'Now tap a tile that shares a shape with it.'}</p><button type="button" class="link fs-g" data-k="again">Start over</button>`,
  press(k,p,s){if(k=='again'){Object.assign(s,this.start(p));K().feel('undo');return}
    const i=+k.slice(1);if(!(i>=0)||s.t[i].every(x=>x<0))return;
    if(s.at<0||s.at==i){s.at=s.at==i&&!s.run?-1:i;K().feel('tick');return}
    const a=s.t[s.at],b=s.t[i],hit=range(3).filter(j=>a[j]>=0&&a[j]==b[j]);
    if(!hit.length){s.run=0;anim='t'+i;s.at=i;K().feel('err');return}
    hit.forEach(j=>a[j]=b[j]=-1);s.run++;s.top=Math.max(s.top,s.run);s.at=b.every(x=>x<0)?-1:i;
    if(s.t.flat().every(x=>x<0)){return finish(1)}K().feel('key',Math.min(9,s.run))},
  end:(p,s)=>({t:s.run==s.top?'Board cleared':'Cleared',n:`Your best run was ${s.top} in a row.`,share:`Best run ${s.top} 🔷`}),
  help:`<p class="lead">Clear every shape from the board.</p><ul><li>Each tile has up to three shapes stacked on it. Tap one tile, then another that shares a shape. The shared shapes disappear.</li><li>You carry on from the second tile. If it's now empty, pick any tile.</li><li>A tap with nothing in common ends your run. Try to clear the board in one long run.</li></ul>`};

/* ---------- Fours ---------- */
const FC=['#4de0c2','#5ab8ff','#ffb35c','#ff8ab8'],MISS=4;
const fours={id:'fours',name:'Fours',sub:'Sort 16 words into four groups',c:'#4de0c2',
  icon:'<rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2" fill="currentColor"/>',
  make(n){const g=handmade('fours',n);return {g,o:rng('fours:'+n).mix(g.flatMap(x=>x[1]))}},
  start:p=>({o:p.o.slice(),f:[],s:[],t:[]}),
  miss:(p,s)=>s.t.filter(t=>!p.g.some(g=>g[1].every(w=>t.includes(w)))).length,
  html(p,s){const bars=[...s.f,...(s.done?range(4).filter(i=>!s.f.includes(i)):[])],left=s.done?[]:s.o.filter(w=>!s.f.some(i=>p.g[i][1].includes(w)));
    return `<div class="fo">${bars.map(i=>`<div class="fo-b${anim=='g'+i?' pop':''}" style="--gc:${FC[i]}"><b>${p.g[i][0]}</b><span>${p.g[i][1].join(', ')}</span></div>`).join('')}<div class="fo-g${anim=='bad'?' shake':''}">${left.map(w=>`<button type="button" data-k="w:${w}" aria-pressed="${s.s.includes(w)}" class="${Math.max(...w.split(' ').map(x=>x.length))>8?'xs':w.length>6?'sm':''}">${w}</button>`).join('')}</div></div>`},
  pad(p,s){const m=MISS-this.miss(p,s);return `<p class="note fo-m" aria-label="${plural(m,'mistake')} left">Mistakes left ${range(MISS).map(i=>`<i class="${i<m?'on':''}"></i>`).join('')}</p><div class="three">${btn('mix','Shuffle')}${btn('clear','Clear','glass',s.s.length?'':' disabled')}${btn('enter','Submit','pri',s.s.length==4?'':' disabled')}</div>`},
  press(k,p,s){if(k=='mix'){rng(String(Math.random())).mix(s.o);K().feel('mix')}
    else if(k=='clear'){s.s=[];K().feel('del')}
    else if(k.startsWith('w:')){const w=k.slice(2),i=s.s.indexOf(w);if(i>=0){s.s.splice(i,1);K().feel('del')}else if(s.s.length<4){s.s.push(w);K().feel('key',s.s.length)}}
    else if(k=='enter'&&s.s.length==4){const t=s.s.slice().sort();if(s.t.some(x=>x.join()==t.join()))return nope('You already tried those four');s.t.push(t);
      const n=p.g.map(g=>g[1].filter(w=>t.includes(w)).length),i=n.indexOf(4);
      if(i>=0){s.f.push(i);s.s=[];anim='g'+i;if(s.f.length==4)return finish(1);K().feel('found',s.f.length*2);return}
      anim='bad';if(this.miss(p,s)>=MISS){s.s=[];return finish(2)}nope(n.includes(3)&&opt('pzNear')?'So close! Three of those go together':'Those four do not go together')}},
  end(p,s){const m=this.miss(p,s);return {t:s.done==1?['Perfect','Excellent','Well done','Phew'][m]:'Out of tries',n:s.done==1?m?`Solved with ${plural(m,'mistake')}.`:'Solved without a mistake.':`You found ${s.f.length} of the 4 groups.`,
    share:(s.done==1?m?plural(m,'mistake'):'no mistakes':`${s.f.length} of 4 groups`)+'\n'+s.t.map(t=>t.map(w=>['🟢','🔵','🟠','🟣'][p.g.findIndex(g=>g[1].includes(w))]).sort().join('')).join('\n')}},
  help:`<p class="lead">Find four groups of four words that belong together.</p><ul><li>Tap four words, then Submit.</li><li>Some words seem to fit in two places, but there is only one way to sort them all.</li><li>You can make three mistakes. The fourth ends the puzzle.</li><li>A line like <b>Silver ___</b> means each word can go in the gap.</li></ul>`};

/* ---------- Word Trails ---------- */
const trailXY=i=>[(i%6+.5)*100/6,((i/6|0)+.5)*100/6],nextTo=(a,b)=>a!=b&&Math.abs(a%6-b%6)<2&&Math.abs((a/6|0)-(b/6|0))<2;
const trails={id:'trails',name:'Word Trails',sub:'Trace hidden words on a theme',c:'#a98bff',words:true,
  icon:'<path d="M5 18L10 7l4 9 5-10"/><circle cx="5" cy="18" r="2" fill="currentColor"/><circle cx="19" cy="6" r="2" fill="currentColor"/>',
  make(n){const [t,l,w]=handmade('trails',n);return {t,l:[...l],w}},start:()=>({f:[],x:[],p:[],u:0,h:''}),
  html(p,s){const own={};s.f.forEach(w=>{const i=p.w.findIndex(x=>x[0]==w);p.w[i][1].forEach(c=>own[c]=i?'f':'key')});if(s.done)p.w.forEach(([w,q],i)=>{if(!s.f.includes(w))q.forEach(c=>own[c]='miss')});
    const hint=s.h?p.w.find(x=>x[0]==s.h)[1]:[],line=(q,c)=>`<polyline class="${c}" points="${q.map(i=>trailXY(i).map(v=>v.toFixed(1)).join()).join(' ')}"/>`;
    return `<div class="tr-top"><span class="mono">Theme</span><b>${p.t}</b><span class="note">${s.f.length} of ${p.w.length} found</span></div>${s.done?'':`<div class="tr-in${anim=='bad'?' shake':''}" id="trIn" aria-live="polite">${s.p.map(i=>up(p.l[i])).join('')||'&nbsp;'}</div>`}
      <div class="tr" id="tr"><svg viewBox="0 0 100 133.333" aria-hidden="true">${p.w.map(([w,q],i)=>s.f.includes(w)?line(q,i?'':'key'):s.done?line(q,'miss'):'').join('')}<polyline class="cur" id="trCur" points="${s.p.map(i=>trailXY(i).join()).join(' ')}"/></svg>${p.l.map((c,i)=>`<button type="button" data-k="l${i}" class="${own[i]||''}${s.p.includes(i)?' psel':''}${hint.includes(i)?' hint':''}"${own[i]?' disabled':''}>${up(c)}</button>`).join('')}</div>`},
  pad(p,s){const NEXT=opt('pzTrailN'),n=Math.floor(s.x.length/NEXT)-s.u;return `<div class="three">${btn('clear','Clear','glass',s.p.length?'':' disabled')}${btn('hint',n>0?'Hint':`Hint <small>${s.x.length%NEXT}/${NEXT}</small>`,'glass',n>0&&!s.h?'':' disabled')}${btn('enter','Enter','pri',s.p.length?'':' disabled')}</div><button type="button" class="link fs-g" data-k="give">Show the answer</button>`},
  step(i,p,s){const q=s.p,at=q.indexOf(i);if(p.w.some(([w,c])=>s.f.includes(w)&&c.includes(i)))return false;
    if(at>=0){if(at==q.length-1)return false;q.length=at+1}else if(!q.length||nextTo(q.at(-1),i))q.push(i);else s.p=[i];K().feel('key',Math.min(9,s.p.length));return true},
  paint(p,s){document.querySelectorAll('#tr button').forEach((b,i)=>b.classList.toggle('psel',s.p.includes(i)));$('trCur').setAttribute('points',s.p.map(i=>trailXY(i).join()).join(' '));$('trIn').textContent=s.p.map(i=>up(p.l[i])).join('')},
  press(k,p,s){if(k[0]=='l'){const i=+k.slice(1);if(s.p.length>1&&s.p.at(-1)==i)return this.enter(p,s);if(s.p.length==1&&s.p[0]==i){s.p=[];K().feel('del');return}this.step(i,p,s)}
    else if(k=='clear'){s.p=[];K().feel('del')}else if(k=='del'){s.p.pop();K().feel('del')}else if(k=='enter')this.enter(p,s);
    else if(k=='hint'){const w=p.w.slice(1).find(x=>!s.f.includes(x[0]))||p.w[0];s.u++;s.h=w[0];K().feel('on')}
    else if(k=='give'){if(!s.arm){s.arm=1;return say('Tap again to give up and see the answer')}s.p=[];s.h='';finish(2)}},
  enter(p,s){const w=s.p.map(i=>p.l[i]).join('');if(!w)return;s.p=[];const i=p.w.findIndex(x=>x[0]==w);
    if(i>=0){s.f.push(w);if(s.h==w)s.h='';if(s.f.length==p.w.length)return finish(1);K().feel(i?'found':'bingo',s.f.length);if(!i)say('You found the word that names the theme!');return}
    anim='bad';if(w.length<4)return nope('Use at least four letters');if(!isWord(w))return nope('Not in the word list');if(s.x.includes(w))return nope('You already have that one');
    anim='';s.x.push(w);K().feel('on');const NEXT=opt('pzTrailN'),n=s.x.length%NEXT;say(n?`Not on the theme. ${NEXT-n} more for a hint`:'Not on the theme, but you earned a hint')},
  end:(p,s)=>({t:s.done==1?s.u?'All found':'All found, no hints':'Next time',n:`The theme was <b>${up(p.w[0][0])}</b>.`,share:`“${p.t}” ${s.done==1?'found all '+p.w.length:s.f.length+' of '+p.w.length}, ${s.u?plural(s.u,'hint'):'no hints'}\n${s.f.map(w=>w==p.w[0][0]?'⭐':'🟣').join('')}`}),
  help:`<p class="lead">Find all the words that fit the theme.</p><ul><li>Drag through letters that touch, in any direction, to spell a word. You can also tap them one by one, then tap the last letter again.</li><li>Every letter on the board belongs to exactly one word, and the trails never cross.</li><li>One special word names the theme and goes from one side of the board to the other. It turns gold.</li><li>Other words of four letters or more count toward hints. A few of them earn one.</li></ul>`};
/* Dragging across the letters. The board isn't redrawn until the finger lifts. */
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('#tr [data-k]');if(!b||dragging||cur!=trails||st.done||e.button)return;
  const i0=+b.dataset.k.slice(1),r=$('tr').getBoundingClientRect(),c=r.width/6;let on=false,last=i0;
  const at=(x,y)=>{const a=Math.floor((x-r.left)/c),d=Math.floor((y-r.top)/c);if(a<0||d<0||a>5||d>7)return -1;return Math.hypot(x-r.left-(a+.5)*c,y-r.top-(d+.5)*c)<c*.43?d*6+a:-1},// the gaps between letters don't count, so slanted moves are easy
    move=ev=>{if(ev.pointerId!=e.pointerId)return;const i=at(ev.clientX,ev.clientY);if(i<0||i==last)return;if(!on){on=dragging=true;st.p=[];trails.step(i0,pz,st)}last=i;
      if(st.p.includes(i)||!st.p.length||nextTo(st.p.at(-1),i)){trails.step(i,pz,st);trails.paint(pz,st)}},
    stop=ev=>{if(ev.pointerId!=e.pointerId)return;removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop);if(!on)return;dragging=false;anim='';
      if(ev.type=='pointercancel')st.p=[];else if(opt('pzTrailLift'))trails.enter(pz,st);keep();render();anim=''};
  addEventListener('pointermove',move);addEventListener('pointerup',stop);addEventListener('pointercancel',stop)});

/* ---------- the crosswords: Quick Cross and Midi, Z squares wide ---------- */
let cc=0,down=false,zoom=false;
const crossword=(Z,{more,...about})=>({letters:true,...about,
  make(n){const [a,A,D,title]=handmade(about.id,about.week?weekOf(n):n),w=[],num={};let k=0,ai=0,di=0;
    for(let i=0;i<Z*Z;i++){if(a[i]=='#')continue;const l=i%Z==0||a[i-1]=='#',t=i<Z||a[i-Z]=='#',run=s=>{const o=[];for(let j=i;j<Z*Z&&a[j]!='#'&&(s==Z||(j/Z|0)==(i/Z|0));j+=s)o.push(j);return o},x=l?run(1):[],y=t?run(Z):[];
      if(x.length>1||y.length>1)num[i]=++k;if(x.length>1)w.push({n:k,d:false,c:x,t:A[ai++]});if(y.length>1)w.push({n:k,d:true,c:y})}
    // Down clues are written column by column.
    w.filter(x=>x.d).sort((x,y)=>x.c[0]%Z-y.c[0]%Z).forEach(x=>x.t=D[di++]);return {a,num,title,w:[...w.filter(x=>!x.d),...w.filter(x=>x.d)]}},
  start:()=>({g:Array(Z*Z).fill(''),bad:[],u:0}),open(){zoom=!!about.week&&opt('pzBigZoom');cc=[...pz.a].findIndex(c=>c!='#');down=false},
  word(p){return p.w.find(x=>x.d==down&&x.c.includes(cc))||p.w.find(x=>x.c.includes(cc))},
  html(p,s){const w=this.word(p);return `<div class="cx-w${zoom&&about.week?' zoom':''}"><div class="cx" style="--z:${Z}">${[...p.a].map((c,i)=>c=='#'?'<span></span>':`<button type="button" data-k="@${i}" class="${s.done?'':i==cc?'psel':w.c.includes(i)?'near':''}${s.bad.includes(i)||(opt('pzCxWrong')&&s.g[i]&&s.g[i]!=c)?' bad':''}${anim=='c'+i?' pop':''}" aria-label="Row ${(i/Z|0)+1}, column ${i%Z+1}, ${up(s.g[i])||'empty'}">${p.num[i]?`<small>${p.num[i]}</small>`:''}${up(s.g[i])}</button>`).join('')}</div></div>
      ${s.done?'':`<div class="cx-c"><button type="button" class="ib" data-k="prev" aria-label="Previous clue">${svg(BACKI)}</button><button type="button" class="cx-t" data-k="turn"><b>${w.n} ${w.d?'down':'across'}</b><span>${K().esc(w.t)}</span></button><button type="button" class="ib" data-k="next" aria-label="Next clue">${svg('<path d="M9 5l7 7-7 7"/>')}</button></div>`}`},
  // A big board can be zoomed. It then follows the square you are on.
  shown(){const w=document.querySelector('.cx-w.zoom'),b=w?.querySelector('.psel');if(b){w.scrollLeft=b.offsetLeft+b.offsetWidth/2-w.clientWidth/2;w.scrollTop=b.offsetTop+b.offsetHeight/2-w.clientHeight/2}},
  pad:()=>`<div class="row cx-f">${about.week?btn('zoom',zoom?'Zoom out':'Zoom in')+btn('clues','Clues'):''}${btn('check','Check')}${btn('show',about.week?'Show letter':'Show a letter')}</div>${keyboard({enter:false})}`,
  pick(i){const w=pz.w[i];down=w.d;cc=w.c.find(c=>!st.g[c])??w.c[0]},
  go(p,s,d){const w=this.word(p),i=(p.w.indexOf(w)+d+p.w.length)%p.w.length,n=p.w[i];down=n.d;cc=n.c.find(c=>!s.g[c])??n.c[0]},
  put(p,s,v){s.g[cc]=v;s.bad=s.bad.filter(i=>i!=cc);anim='c'+cc;const w=this.word(p),i=w.c.indexOf(cc);
    if([...p.a].every((c,j)=>c=='#'||s.g[j]==c))return finish(1);
    if([...p.a].every((c,j)=>c=='#'||s.g[j]))nope('Full, but something is not right yet');
    const n=[...w.c.slice(i+1),...w.c.slice(0,i)].find(c=>!s.g[c]);if(!opt('pzCxSkip')&&w.c[i+1]!==undefined)cc=w.c[i+1];else if(n!==undefined)cc=n;else if(w.c[i+1]!==undefined)cc=w.c[i+1];else if(opt('pzCxNext')&&s.g.filter(Boolean).length<[...p.a].filter(c=>c!='#').length)this.go(p,s,1)},
  press(k,p,s){if(k[0]=='@'){const i=+k.slice(1);if(i==cc)down=!down;else cc=i;down=this.word(p).d;K().feel('tick')}
    else if(k=='zoom'){zoom=!zoom;K().feel('tick')}
    else if(k=='clues'){K().sheet([false,true].map(d=>`<h3>${d?'Down':'Across'}</h3><div class="cx-l">${p.w.map((w,i)=>w.d!=d?'':`<button type="button" data-clue="${i}" class="${w.c.every(c=>s.g[c])?'ok':''}"><b>${w.n}</b><span>${K().esc(w.t)}</span></button>`).join('')}</div>`).join(''),{title:p.title||about.name});return false}
    else if(k=='turn'||k=='space'){down=!down;down=this.word(p).d;K().feel('tick')}
    else if(k=='prev'||k=='next'||k=='enter'){this.go(p,s,k=='prev'?-1:1);K().feel('tick')}
    else if(k=='del'){const w=this.word(p),i=w.c.indexOf(cc);if(!s.g[cc]&&i)cc=w.c[i-1];s.g[cc]='';s.bad=s.bad.filter(j=>j!=cc);K().feel('del')}
    else if(k=='check'){s.bad=range(Z*Z).filter(i=>s.g[i]&&s.g[i]!=p.a[i]);return s.bad.length?nope(plural(s.bad.length,'letter')+' to fix, in red'):(K().feel('on'),say('No mistakes so far'))}
    else if(k=='show'){if(s.g[cc]==p.a[cc])cc=this.word(p).c.find(c=>s.g[c]!=p.a[c])??cc;if(s.g[cc]==p.a[cc])return say('This word is already right');s.u++;K().feel('on');this.put(p,s,p.a[cc])}
    else if(/^[a-z]$/.test(k)){K().feel('key',4);this.put(p,s,k)}},
  arrow(d){const go=(d[1]!=0);if(go!=down&&pz.w.some(x=>x.d==go&&x.c.includes(cc))){down=go;return}for(let x=cc%Z+d[0],y=(cc/Z|0)+d[1];x>=0&&y>=0&&x<Z&&y<Z;x+=d[0],y+=d[1])if(pz.a[y*Z+x]!='#'){cc=y*Z+x;return}},
  end:(p,s)=>({t:'Finished',n:`${clock(s.ms)}${s.u?`, with ${plural(s.u,'letter')} shown`:' and no help'}.`,share:`${clock(s.ms)}${s.u?`, ${plural(s.u,'letter')} shown`:''} ✏️`}),
  help:`<p class="lead">Fill in the crossword.</p><ul><li>Tap a square to see its clue. Tap it again, or tap the clue, to switch between across and down.</li><li>The arrows go to the next or previous clue.</li><li><b>Check</b> marks wrong letters in red. <b>Show a letter</b> fills in the square you are on.</li>${more||''}</ul>`});
const cross=crossword(5,{id:'cross',name:'Quick Cross',sub:'A small crossword',c:'#ff9f6b',
  icon:'<rect x="4" y="4" width="16" height="16" rx="2.500"/><path d="M12 4v16M4 12h16"/><path d="M4.500 12.500h7v7H6.500a2 2 0 0 1-2-2z" fill="currentColor"/>'});
const midi=crossword(9,{id:'midi',name:'Midi Cross',sub:'A longer crossword',c:'#ffd166',from:20814,
  icon:'<rect x="3.500" y="3.500" width="17" height="17" rx="2.500"/><path d="M9.200 3.500v17M14.800 3.500v17M3.500 9.200h17M3.500 14.800h17"/><path d="M9.200 9.200h5.600v5.600H9.200zM14.800 3.500h3.200a2.500 2.500 0 0 1 2.500 2.500v3.200h-5.700zM3.500 14.800h5.700v5.700H6a2.500 2.500 0 0 1-2.500-2.500z" fill="currentColor"/>'});

const big=crossword(15,{id:'big',name:'Sunday Cross',sub:'Full size, a new one every week',c:'#ff8f8f',from:20814,week:true,
  more:'<li>Each one has a theme that ties the three longest answers together. It is named at the top.</li><li><b>Zoom in</b> makes the squares bigger, and <b>Clues</b> lists them all. You have all week.</li>',
  icon:'<rect x="3.500" y="3.500" width="17" height="17" rx="2.500"/><path d="M7.700 3.500v17M12 3.500v17M16.300 3.500v17M3.500 7.700h17M3.500 12h17M3.500 16.300h17"/><path d="M7.700 7.700H12V12H7.700zM12 12h4.300v4.300H12zM16.300 3.500h1.700a2.500 2.500 0 0 1 2.500 2.500v1.700h-4.200zM3.500 16.300h4.200v4.200H6a2.500 2.500 0 0 1-2.500-2.500z" fill="currentColor"/>'});
/* ---------- Rare Find and Close Call, from quiz.js ---------- */
const quiz=window.QUIZ({btn,keyboard,finish:h=>finish(h),press:k=>press(k),say,nope,rng,opt,K,svg,words:()=>LIST}),[rare,close]=quiz.games;

/* ---------- choices in Settings ----------
   For each game: [setting, name, small print, what it starts as, choices]. Without choices it is an on/off switch. opt(setting) reads it.
   Add a line here and the switch appears by itself under Settings > Games. */
const CX=[['pzCxSkip','Skip filled squares','',true],['pzCxNext','Go on to the next clue','When a word is full',true],['pzCxWrong','Show mistakes as you type','',false]],SAMEX='Same in every crossword';
const OPTS={
  word:[['pzHard','Hard mode','Each guess must use what you found',false],['pzMark','Colours','',"match",[['match','Match look'],['strong','High contrast']]]],
  petals:[['pzPetHint','Hints in your word list','First letters and lengths',true]],
  trails:[['pzTrailLift','Check when you let go','Off waits for Enter',true],['pzTrailN','Extra words for a hint','',3,[[1,'1'],[2,'2'],[3,'3'],[5,'5']]]],
  sudoku:[['pzSuLines','Light up the row and column','',true],['pzSuSame','Light up the same number','',true],['pzSuClash','Show clashes in red','',true],['pzSuWrong','Show every mistake at once','',false],['pzSuTidy','Clear used notes for you','',true],['pzSuLeft','Show how many are left','',true]],
  fit:[['pzFitLift','Float above your finger','While you drag',true],['pzDom','Domino colour','','light',[['light','Light'],['dark','Dark']]]],
  fours:[['pzNear','Say when three fit','',true]],
  ...quiz.opts,cross:CX,midi:CX,big:[['pzBigZoom','Start zoomed in','',false],...CX]};
const showKey=g=>'show'+g.id[0].toUpperCase()+g.id.slice(1),shown=g=>window.RU.set[showKey(g)]!==false;
const options=g=>[...(OPTS[g.id]||[]).map(o=>CX.includes(o)?[o[0],o[1],o[2]||SAMEX,...o.slice(3)]:o),[showKey(g),'Show this puzzle','On the Games page',true]];
const GAMES=[rack,word,rare,close,fours,petals,trails,cross,midi,sudoku,fit,sides,layers,big],gamesOn=n=>GAMES.filter(g=>!(g.from>n)&&shown(g)),dailyOn=n=>gamesOn(n).filter(g=>!g.week);// a game added later isn't on the days before it

/* ---------- the open puzzle ---------- */
let cur=null,atHome=false,day=today(),lvl=0,pz=null,st=null,seen=0,dayNow=today(),fresh=false,dragging=false;
function load(){lvl=levelOf(cur);pz=cur.make(day,lvl);st=stateOf(cur,day)||cur.start(pz);cur.open?.();seen=now();fresh=false;
  if(st.done&&st.r==null){grade();if(st.r!=null){prints.delete(keyOf(cur,slot(cur,day),lvl));save();window.ACCT?.touch(1500)}}}// finished before friends could compare
// If another level of this puzzle is half finished, maybe from another phone, that is the one to open.
function goOn(){if(!cur.levels||stateOf(cur,day))return;const l=range(cur.levels.length).find(l=>{const s=stateOf(cur,day,l);return s&&!s.done});if(l!==undefined)P.lv[cur.id]=l}
// Opened from Home, a puzzle goes back there.
function open(id,home,level){const g=GAMES.find(x=>x.id==id);if(!g)return;const go=()=>{window.CARDS.quit();if(home){reset();atHome=true}cur=g;if(level===undefined)goOn();load();window.RU.show('puzzles')};
  const ready=()=>g.prepare?g.prepare(bad=>bad?nope('Could not load the word list'):go()):go();
  if(!g.words||WORDS)return ready();say('Loading the word list…');K().loadWords(w=>{if(w){LIST=w;WORDS=new Set(w);$('snack').hidden=true;ready()}else nope('Could not load the word list')})}
function keep(){const t=now();if(!st.done||!st.ms)st.ms=(st.ms||0)+Math.min(t-seen,6e4);seen=t;grade();const k=keyOf(cur,slot(cur,day),lvl);P.s[k]=st;prints.delete(k);save();window.ACCT?.touch(fresh?1500:15000)}
// The score friends see, as one number. See compare.js.
function grade(){const r=st.done?window.VS?.score(cur.id,pz,st):null;if(r!=null)st.r=r}
// wait is how long the last move still needs to be seen, in ms, before the ending starts.
let won=0;// credits for the puzzle that was just solved
function finish(how,wait=0){won=how==1&&day==today()?window.CARDS.earn():0;st.done=how;st.on=today();fresh=true;keep();const c=cur.c,g=cur;
  setTimeout(()=>{if(cur==g)K().feel(how==1?'solved':'lose')},wait);if(how==1)setTimeout(()=>{if(cur==g)K().confetti([c,'#ffffff','#ffc93d'])},wait+340)}
function press(k){if(!cur)return;if(st.done&&!(cur.more&&st.done==1)&&k!='list')return;anim='';if(cur.press(k,pz,st)===false)return;keep();render();anim=''}
function result(){const e=cur.end(pz,st),l=gamesOn(day),i=l.indexOf(cur),next=[...l.slice(i+1),...l.slice(0,i)].find(g=>!best(g,day)?.done);
  return `<div class="glass pz-end${fresh?' in':''}" role="status"><b>${e.t}</b><p class="note">${e.n}</p>${fresh&&won?`<p class="note">+${won} credits for poker</p>`:''}${e.def?`<button type="button" class="link" data-pz="def" data-w="${e.def}">What does it mean?</button>`:''}<div class="acts">${`<button type="button" class="glass" data-pz="share">Share</button>`}${next?`<button type="button" class="pri" data-pz="go" data-id="${next.id}">Next: ${next.name}</button>`:`<button type="button" class="pri" data-pz="hub">All puzzles</button>`}</div><div id="pzVs">${window.VS?.under()||''}</div></div>`}
async function share(){const t=`Sqiggle ${cur.name}, ${dateOf(slot(cur,day))}: ${cur.end(pz,st).share}`;
  if(window.Android?.share)return window.Android.share(t);
  if(navigator.share)try{return await navigator.share({text:t})}catch(e){if(e.name=='AbortError')return}
  try{await navigator.clipboard.writeText(t);say('Copied. Paste it to a friend')}catch(_){nope('Could not copy it')}}

/* ---------- screens ---------- */
const TICK='<path d="M5 12.500l4.500 4.500L19 7.500"/>';
const doneCount=n=>dailyOn(n).filter(g=>best(g,n)?.done).length;
function hub(){const d=doneCount(day),s=streak(),t=today();
  const way=(v,t,d)=>`<button type="button" class="tool" data-new="${v}">${svg(d)}<span>${t}</span></button>`;
  return [`<header class="hero"><h1>Games</h1></header>`,
    `<div class="sec"><span class="mono">Board game</span></div>`,
    `<div class="tools ways">${way('cpu','Computer','<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9.500 13v.01M14.500 13v.01M9.500 16h5"/>')}${way('net','Friend online','<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c0-3.200 2.400-5 5.500-5s5.500 1.800 5.500 5M16 6.500a5 5 0 0 1 0 5M18.700 4.500a8.500 8.500 0 0 1 0 9"/>')}${way('pass','Pass the phone','<rect x="8" y="3" width="8" height="14" rx="2"/><path d="M4 16c1 3 4 5 8 5s7-2 8-5M20 16l.5 3M20 16l-3 .8"/>')}</div>`,
    `<div class="sec"><span class="mono">For the table</span></div>`,
    `<div class="tools ways">${[['data-tool="words"','book','Word check'],['data-tool="pick"','pick',"Who's first"],['id="joinBtn"','link','Join a game']].map(([a,i,l])=>`<button type="button" class="tool" ${a}>${K().ico(i)}<span>${l}</span></button>`).join('')}</div>`,
    ...(window.RU.set.cards?[`<div class="sec"><span class="mono">Card games</span></div>`,window.CARDS.hub()]:[]),
    `<div class="sec pz-h"><span><span class="mono">${day==t?"Today's puzzles":day==t-1?"Yesterday's puzzles":'Puzzles, '+dateOf(day)}</span><small>${d} of ${dailyOn(day).length} done${s?` · ${s}-day streak`:''}</small></span><span class="pz-d"><button type="button" class="ib" data-pz="day" data-d="-1" aria-label="Earlier day"${day<=t-BACK?' disabled':''}>${svg(BACKI)}</button><button type="button" class="ib" data-pz="day" data-d="1" aria-label="Later day"${day>=t?' disabled':''}>${svg('<path d="M9 5l7 7-7 7"/>')}</button></span></div>`,
    `<div id="vsCard">${window.VS?.card(day)||''}</div>`,
    `<div class="glass pz-g">${gamesOn(day).map(g=>{const b=best(g,day);return `<button type="button" class="pz-c" data-pz="go" data-id="${g.id}" style="--pc:${g.c}"><span class="pz-i">${svg(g.icon)}</span><span class="pz-n"><b>${g.name}</b><small>${g.sub}</small></span><span class="pz-s${b?.done==1?' ok':''}">${b?.done==1?svg(TICK)+'Done':b?.done?'Finished':b?'Continue':'Play'}</span></button>`}).join('')}</div>`,
    `<p class="fine">New puzzles every day, and the last ${BACK} days stay open. They work without internet, and every Sqiggler gets the same ones. These are Sqiggle's own puzzles, not from any newspaper.</p>`]}
// The clock in the title, for people who want it. It stops counting a minute after the last tap, as the saved time does.
const tick=()=>opt('pzClock')&&(st.ms||!st.done)?' · '+clock((st.ms||0)+(st.done?0:Math.min(now()-seen,6e4))):'';
setInterval(()=>{if(cur&&!st.done&&!$('vPuzzles').hidden&&$('pzT'))$('pzT').textContent=tick()},1000);
function playHTML(){const lv=cur.levels?`<div class="seg pz-l">${cur.levels.map((n,i)=>`<button type="button" data-pz="lv" data-l="${i}" aria-pressed="${i==lvl}">${n}${stateOf(cur,day,i)?.done==1?' ✓':''}</button>`).join('')}</div>`:'';
  return `<div class="gtop pz-t"><button type="button" class="ib" data-pz="back" aria-label="Back to games">${svg(BACKI)}</button><div class="ttl">${cur.name}<small>${pz.title||dateOf(day)}<span id="pzT">${tick()}</span></small></div><button type="button" class="ib" data-pz="help" aria-label="How to play">?</button></div>
    <div class="pz-w g-${cur.id}${st.done?' over-now':''}${opt('pzMark')=='strong'?' strong':''}${opt('pzDom')=='dark'?' dark-dom':''}" style="--pc:${cur.c}">${lv}<div class="pz-b">${cur.html(pz,st)}</div><div class="pz-p">${st.done?result():''}${!st.done||(cur.more&&st.done==1)?cur.pad(pz,st):''}</div></div>`}
function render(enter){if(dragging)return;const el=$('vPuzzles');if(window.CARDS.on){document.documentElement.dataset.screen='puzzle';if(enter||!document.documentElement.hasAttribute('data-bare'))K().fullScreen(true,true);return window.CARDS.render(el,enter)}const act=document.activeElement?.closest?.('#vPuzzles [data-k]')?.dataset.k;
  if(today()!=dayNow){if(day==dayNow&&!cur)day=today();dayNow=today()}
  document.documentElement.dataset.screen=cur?'puzzle':'main';K().fullScreen(!!cur?.full);
  if(cur){el.innerHTML=playHTML();if(enter)scrollTo?.(0,0)}else{const h=hub().map(K().stag),part=(c,a,b)=>`<div class="${c} stagger${enter?'':' still'}">${h.slice(a,b).join('')}</div>`;el.innerHTML=`<div class="w2 hub">${part('w2-t',0,1)+part('w2-a',1,3)+part('w2-b',3,5)+part('w2-t',5)}</div>`}
  cur?.shown?.();fresh=false;if(act)el.querySelector(`[data-k="${act}"]`)?.focus({preventScroll:true})}
function reset(){window.CARDS.quit();cur=null;atHome=false;day=today()}
function back(){if(window.CARDS.back())return true;if(!cur)return false;K().feel('close');window.ACCT?.touch(1500);if(atHome){reset();window.RU.show('home');return true}K().face(-1);cur=null;render(true);return true}
function help(){const w=K().sheet(`<div class="rules pz-help${opt('pzMark')=='strong'?' strong':''}">${cur.help}</div><div class="pz-sets">${btn('games','Game settings')}${btn('keys','Keyboard')}</div>`,{title:cur.name}),id=cur.id;
  w.addEventListener('click',e=>{const k=e.target.closest('.pz-sets [data-k]')?.dataset.k;if(k)K().openSettingsAt(k,k=='games'?'g-'+id:'')})}
document.addEventListener('click',e=>{const q=e.target.closest?.('[data-clue]');if(q&&cur?.pick&&!st.done){cur.pick(+q.dataset.clue);K().closeSheets();return render()}
  const b=e.target.closest?.('#vPuzzles [data-pz]');
  if(b){const d=b.dataset;
    if(d.pz=='go')return open(d.id);if(d.pz=='back')return back();if(d.pz=='hub'){cur=null;atHome=false;return render(true)}if(d.pz=='help')return help();if(d.pz=='share')return share();
    if(d.pz=='def'){window.RU.openTool('words');const q=$('dq');q.value=up(d.w);q.dispatchEvent(new Event('input'));return}
    if(d.pz=='day'){day=Math.max(today()-BACK,Math.min(today(),day+ +d.d));return render()}
    if(d.pz=='lv'){P.lv[cur.id]=+d.l;save();load();return render()}return}
  const k=e.target.closest?.('#vPuzzles [data-k]');if(k)return press(k.dataset.k);
  const m=e.target.closest?.('#vPuzzles [data-dom]');if(m&&!e.detail&&cur==fit&&!st.done){fit.tap(+m.dataset.dom,pz,st);keep();render()}});
document.addEventListener('keydown',e=>{if(!cur||$('vPuzzles').hidden||$('sheets').children.length||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
  const d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[k];if(d&&cur.arrow){e.preventDefault();cur.arrow(d);return render()}
  if(k=='Enter'){if(cur.words||cur.letters){e.preventDefault();press('enter')}}else if(k=='Backspace'){e.preventDefault();press('del')}
  else if(k==' '){if(cur.letters&&!e.target.closest?.('button,a,summary')){e.preventDefault();press('space')}}// on a button, Space presses that button
  else if(cur.digits?/^[a-zA-Z0-9.]$/.test(k):(cur.words&&cur!=trails)||cur.letters?/^[a-zA-Z]$/.test(k):cur==sudoku&&/^[0-9]$/.test(k))press(k.toLowerCase())});

/* Dragging a domino. Body zoom (large text) scales the page, so the ghost's moves are divided by it. */
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('#vPuzzles [data-dom]');if(!b||dragging||cur!=fit||st.done||e.button)return;
  const i=+b.dataset.dom,x0=e.clientX,y0=e.clientY,bd=$('fb'),box=()=>bd.getBoundingClientRect(),cell=box().width/pz.W,zoom=box().width/bd.offsetWidth,r=st.r[i],w=(r%2?1:2)*cell,h=(r%2?2:1)*cell;let g=null,at=null;
  const place=(x,y)=>{// a finger hides the domino, so it floats a little above
      const lift=e.pointerType=='touch'&&opt('pzFitLift')?cell*.7:0,l=x-w/2,t=y-h/2-lift;g.style.transform=`translate(${l/zoom}px,${t/zoom}px)`;
      const q=box();at=[Math.round((l-q.left)/cell),Math.round((t-q.top)/cell)];const ax=r==2?at[0]+1:at[0],ay=r==3?at[1]+1:at[1],good=fit.fits(pz,st,i,ax,ay);
      bd.querySelectorAll('.tgt').forEach(c=>c.classList.remove('tgt'));if(good)ends(ax,ay,r).forEach(c=>bd.querySelector(`[data-c="${c.join()}"]`).classList.add('tgt'))},
    move=ev=>{if(ev.pointerId!=e.pointerId)return;if(!g){if(Math.hypot(ev.clientX-x0,ev.clientY-y0)<7)return;dragging=true;g=b.cloneNode(true);g.className='dom ghost'+(r%2?' v':'');g.removeAttribute('data-dom');g.style.cssText=`--c:${cell/zoom}px`;$('vPuzzles').appendChild(g);b.classList.add('away')}
      ev.preventDefault();place(ev.clientX,ev.clientY)},
    stop=ev=>{if(ev.pointerId!=e.pointerId)return;removeEventListener('pointermove',move);removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop);dragging=false;anim='';
      if(ev.type=='pointercancel'){g?.remove();return render()}
      if(!g)fit.tap(i,pz,st);else{const out=at[0]<-1||at[1]<-1||at[0]>pz.W||at[1]>pz.H||(at[1]>=pz.H);g.remove();fit.drop(i,at[0],at[1],pz,st,out)}
      keep();render();anim=''};
  addEventListener('pointermove',move,{passive:false});addEventListener('pointerup',stop);addEventListener('pointercancel',stop)});

/* ---------- on Home: today's rack, and four puzzles to go on with ---------- */
function home(){const t=today(),l=dailyOn(t),left=l.filter(g=>!best(g,t)?.done),rest=[...left,...l.filter(g=>!left.includes(g))].filter(g=>g!=rack),o={left:left.length,streak:streak()};
  o.list=rest.slice(0,4).map(g=>({id:g.id,name:g.name,c:g.c,icon:svg(g.icon),done:!left.includes(g)}));
  if(l.includes(rack)){const p=rack.make(t),s=stateOf(rack,t)||rack.start(),w=s.done?s.done==1?s.b:p.a[0]:s.o.map(i=>p.l[i]).join('');o.rack={tiles:[...w].map(tileHTML),done:s.done,best:s.b&&up(s.b),pts:s.b?ptsOf(s.b):0,max:p.max}}
  return o}
// For compare.js: what you finished on a day, one line for each puzzle and level.
const results=n=>gamesOn(n).flatMap(g=>range(g.levels?.length||1).map(l=>{const s=stateOf(g,n,l);let you=null;
  if(s?.done){you={done:s.done,ms:s.ms,r:s.r};if(s.r==null)you.r=window.VS.score(g.id,g.make(g.week?slot(g,n):n,l),s)}
  return {g,n:slot(g,n),l,level:g.levels?.[l],you}}));
window.PUZ={results,today,weekSlot:n=>slot(big,n),openAt(id,n,l){day=n;const g=GAMES.find(x=>x.id==id);if(g.levels){P.lv[id]=l;save()}open(id,false,l)},get day(){return day},get open_(){return cur&&{id:cur.id,day,n:slot(cur,day),lvl,pz,st}},saved,take,isOld,get(k){return P.s[k]},clear(){P.s={};prints.clear();save();if(cur)load()},quiz,home,defaults:Object.fromEntries([['pzClock',false],['pzShare',true],...GAMES.flatMap(g=>options(g).map(o=>[o[0],o[3]]))]),options,shown,keyboard,render,back,reset,open,GAMES,rng,streak,get state(){return st},get puzzle(){return pz},get playing(){return !!cur}};
})();
