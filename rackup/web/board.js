/* The board you play on: against the computer, or passing one phone around.
   engine.js knows the rules. This file draws the board, moves the tiles and takes turns.
   A game played here is an ordinary saved game with an extra part, g.B = {cells, bag, racks, bots, skips, last, hints}. */
(function(){
'use strict';
const E=window.ENGINE,A=window.ART,$=id=>document.getElementById(id);
const K=()=>window.RU.kit,set=()=>window.RU.set,cur=()=>window.RU.G,esc=s=>K().esc(s);
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BOTS={easy:{name:'Pip',art:'fern',col:'#5fd6a0',label:'Easy',note:'Short, everyday words'},mid:{name:'Robin',art:'blue',col:'#5ab8ff',label:'Medium',note:'Good words, misses some'},hard:{name:'Max',art:'prof',col:'#a98bff',label:'Hard',note:'Knows every word'}};
const SWAP_MIN=7;
const alone=B=>B.bots.filter(b=>!b).length==1,isCpu=g=>!!(g&&g.B&&g.B.bots.some(Boolean));

/* ---------- words ---------- */
let T=null,waiting=[];
// Loads the word list and builds the letter tree, once. how common each word is comes from levels.js.
function ready(cb){if(T)return cb();waiting.push(cb);if(waiting.length>1)return;const fail=()=>{waiting=[];K().oops('The word list did not load. Check your connection and try again.')};
  K().loadWords(list=>{if(!list)return fail();const s=document.createElement('script');s.src='levels.js';s.onerror=fail;
    s.onload=()=>{const b=atob(window.WLEVELS);delete window.WLEVELS;T=E.tree(list,i=>b.charCodeAt(i>>2)>>(i&3)*2&3);const w=waiting;waiting=[];w.forEach(f=>f())};document.head.appendChild(s)})}

/* ---------- starting and saving ---------- */
// Checks the board part of a game that came from somewhere else. Anything odd and it is dropped, leaving the scores.
function tidy(g){if(g.M){const f=rivals(g).filter(x=>/^[\w.]{3,20}$/.test(x)).slice(0,3);if(f.length)g.M=f.length>1?{foes:f}:{foe:f[0]};else delete g.M}const B=g.B;if(!B)return;const n=g.S.players.length,str=(v,re)=>typeof v=='string'&&re.test(v);
  if(!str(B.cells,/^[.A-Za-z]{225}$/)||!str(B.bag,/^[A-Z?]{0,100}$/)||!Array.isArray(B.racks)||B.racks.length!=n||!B.racks.every(r=>str(r,/^[A-Z?]{0,7}$/))||!Array.isArray(B.bots)||B.bots.length!=n){delete g.B;return}
  const int=(v,max)=>Number.isInteger(v)&&v>=0?Math.min(v,max):0;
  g.B={cells:B.cells,bag:B.bag,racks:B.racks.slice(),bots:B.bots.map(b=>BOTS[b]?b:''),skips:int(B.skips,99),hints:int(B.hints,99),last:Array.isArray(B.last)?B.last.filter(i=>Number.isInteger(i)&&i>=0&&i<225).slice(0,7):[]}}
// who: a list of saved player ids and computer levels ({bot:'easy'}), in turn order.
function start(who){const k=K(),ps=who.map(w=>w.bot?null:k.prof(w)),d=E.deal(who.length);
  const g={id:k.uid('g'),start:Date.now(),upd:Date.now(),B:{...d,bots:who.map(w=>w.bot||''),skips:0,hints:0,last:[]},
    S:{players:who.map((w,i)=>w.bot?BOTS[w.bot].name:ps[i].name),pids:who.map(w=>w.bot?'bot-'+w.bot:w),cur:0,turns:[],end:null}};
  if(isCpu(g)){g.S.cols=who.map((w,i)=>w.bot?BOTS[w.bot].col:k.PAL[ps[i].c%k.PAL.length]);g.S.ems=who.map((w,i)=>w.bot?'':ps[i].e||'');g.S.avs=who.map((w,i)=>w.bot?BOTS[w.bot].art:ps[i].a||'')}
  k.addGame(g);k.feel('start');ready(()=>{})}
// The other people in an online game. Games saved before 3.32 name just one.
const rivals=g=>g.M.foes||[g.M.foe];
function again(g){if(g.M)return window.ONLINE.start(rivals(g));const who=g.S.pids.map((id,i)=>g.B.bots[i]?{bot:g.B.bots[i]}:K().prof(id)?id:K().profileFor(g.S.players[i]).id);
  who.push(who.shift());start(who)}// whoever went second starts the next one
// How this player has done against each computer player.
function record(pid){const out={};window.RU.DB.games.forEach(g=>{if(!isCpu(g)||!g.S.end||!g.S.pids.includes(pid))return;const b=g.B.bots.find(Boolean),r=window.RU.ranking(g),me=g.S.pids.indexOf(pid),o=out[b]||(out[b]=[0,0]);if(r.w.length==1)o[r.w[0]==me?0:1]++});return out}

/* ---------- what is on screen but not played yet ---------- */
let U=null;// {id, n, slots:[letters in rack order], pend:[{i,s,ch}], sel, cur, seen, z}
const seat=g=>{const B=g.B;return g.M?g.M.me:alone(B)?B.bots.indexOf(''):g.S.cur};
// How many tiles at the end of the rack have just come out of the bag, so they can slide in.
function dealt(g,slots,me){if(!g.S.turns.length)return slots.length;if(U.me!==me||!U.slots||U.n<0)return 0;const left=[...U.slots];let k=0;while(k<slots.length&&left.includes(slots[k])){left.splice(left.indexOf(slots[k]),1);k++}return slots.length-k}
function sync(g){const n=g.S.turns.length,me=seat(g);
  if(!U||U.id!=g.id)U={id:g.id,n:-1,z:{k:1,x:0,y:0},seen:-1,deal:0,just:-1};
  const slots=[...g.B.racks[me]];
  // Tiles laid out while the computer was thinking stay put, unless its word took a square.
  const keep=U.me===me&&U.slots&&U.slots.join('')==slots.join('');
  if(!keep){U.deal=dealt(g,slots,me);U.slots=slots;U.pend=[];U.sel=-1;U.cur=null;U.groups=null;U.untidy=true}
  else if(U.n!=n&&U.pend.some(p=>g.B.cells[p.i]!='.'))U.pend=[];
  U.me=me;if(U.cur&&g.B.cells[U.cur.i]!='.')U.cur=null;
  if(U.n!=n){U.tip=null;U.fresh=U.n>=0&&n==U.n+1&&g.S.turns[n-1].p!=me;U.n=n}}
const at=i=>U.pend.find(p=>p.i==i),usedSlot=s=>U.pend.some(p=>p.s==s);
const myTurn=g=>!g.S.end&&!(g.M&&window.ONLINE.sending)&&g.S.cur==U.me&&!g.B.bots[g.S.cur];
const covered=g=>!g.M&&!alone(g.B)&&U.seen!=g.S.turns.length;
const saveRack=g=>{const s=g.B.racks[U.me]=U.slots.join('');g.M?window.ONLINE.keepOrder(g.M.id,s):K().store()};
const playable=v=>!!(v&&!v.err&&!v.wait&&!v.bad.length);
function judge(g){if(!U.pend.length)return null;const v=E.read(g.B.cells,U.pend.map(p=>[p.i,p.ch]));if(v.err)return v;
  if(T){v.bad=v.words.filter(w=>!E.has(T,w.w)).map(w=>w.w)}else v.wait=true;return v}
const SAY={line:'Keep your tiles in one straight line.',gap:'There is a gap between your tiles.',middle:'The first word has to cover the middle square.',short:'The first word needs two letters or more.',touch:'Your word has to touch one on the board.',taken:'That square is taken.'};

/* ---------- learning, against the computer ---------- */
const teach=g=>isCpu(g)&&!g.S.end;
// Puts the rack into words it can spell. U.groups holds how long each word is, for the lines under the tiles.
function arrange(g){const r=E.spell(T,U.slots.join('')),order=[],free=[...U.slots.keys()];for(const ch of r.words.map(x=>x.t).join('')+r.rest)order.push(free.splice(free.findIndex(s=>U.slots[s]==ch),1)[0]);
  U.slots=order.map(s=>U.slots[s]);U.pend.forEach(p=>p.s=order.indexOf(p.s));U.sel=-1;U.groups=r.words.map(x=>x.w.length);saveRack(g);return r.words.map(x=>x.w)}
// Does it for new tiles, when that is switched on.
function autoArrange(g){if(!U.untidy||!T||!teach(g)||!set().barr||U.pend.length)return;U.untidy=false;arrange(g)}
const groupOf=s=>{let n=0;for(let k=0;k<(U.groups||[]).length;k++){n+=U.groups[k];if(s<n)return s==n-1?'w w-end':'w'}return ''};
/* The move that Help talks about. It stays the same for the whole turn, so each hint tells more about one word.
   Ordinary words with a meaning come first, as long as they score nearly as well as the best one. */
function tip(g,cb){if(U.tip)return cb(U.tip);ready(()=>{const rack=g.B.racks[U.me],n=U.n;let all=[];for(const know of [e=>e==2||e==3,e=>e!=4]){for(const m of E.moves(T,g.B.cells,rack,know))all.push(...m);if(all.length)break}if(cur()!==g||U.n!=n)return;
  if(!all.length)return K().toast('No word fits. Swapping is your best move.');
  all.sort((a,b)=>b.score-a.score);const top=all[0].score,main=m=>E.read(g.B.cells,m.tiles).words[0],m=all.slice(0,60).find(m=>m.score>=top*.7&&K().meaning(main(m).w))||all[0],w=main(m);
  cb(U.tip={tiles:m.tiles,word:w.w,cells:w.cells,score:m.score})})}
// The rack places holding the tiles of the hint.
function tipSlots(){if(!U.tip?.lift)return [];const free=[...U.slots.keys()].filter(s=>!usedSlot(s));return U.tip.tiles.filter(([i])=>!at(i)).map(([,ch])=>{const c=E.isBlank(ch)?'?':ch,k=free.findIndex(s=>U.slots[s]==c);return k<0?-1:free.splice(k,1)[0]})}
const means=(w,lead)=>{const m=K().meaning(w);return `<b>${lead||esc(w)}</b> `+(m?`${m.pos?`<i>${esc(m.pos)}</i> `:''}${esc(m.text)}`:K().defsIn?'is a word, but it has no meaning listed.':'')};
function clue(t){const m=K().meaning(t.word),n=t.word.length,mine=t.tiles.length,has=n>mine?` Uses ${n-mine} already on the board.`:'';
  return `<b>Clue</b> ${n} letters.${has} `+(m?esc(m.text.replace(new RegExp('\\b'+t.word+'\\w*','gi'),'…')):`It starts with ${t.word[0]}.`)}
// What the line above the tiles teaches right now: the word being spelled, a clue, or the last word played.
function lesson(g,v){if(!T)return {};
  if(v&&!v.err&&!v.wait){if(!v.bad.length)return {w:v.words[0].w,h:v.words.map(x=>means(x.w)).join(' ')};const w=v.bad[0];return {h:E.starts(T,w)?`Some words start with <b>${esc(w)}</b>, so keep going.`:`No word starts with <b>${esc(w)}</b>. Try another letter.`}}
  if(U.tip?.clue)return {h:clue(U.tip)};
  const x=g.S.turns.findLast(x=>x.w);return x?{w:x.w,h:means(x.w)}:{h:'What each word means shows up here.'}}
function help(){const g=cur(),k=K(),left=set().bhelp-g.B.hints,row=(id,t,note,off)=>`<button type="button" id="${id}"${off?' disabled':''}>${t} <small>${note}</small></button>`;if(!myTurn(g))return;
  const w=k.sheet(`<p class="note" style="margin-bottom:10px">Each hint tells you a bit more about the same word.</p><div class="menu">${row('hWhere','Where can I play?','lights up a good spot')}${row('hClue','Give me a clue','what the word means')}${row('hTiles','Which tiles?','lifts the ones you need')}${row('hShow','Show me the word',left>50?'puts it on the board':left>0?left+' left this game':'none left',left<=0)}${row('hSort','Arrange my letters','into words you can spell')}</div>`,{title:'Help'});
  w.addEventListener('click',e=>{const id=e.target.closest('button')?.id;if(!/^h[A-Z]/.test(id||''))return;k.closeTop();if(cur()!==g||!myTurn(g))return;
    if(id=='hSort')return ready(()=>{if(cur()!==g)return;const l=arrange(g);k.feel('mix');redraw();hop();k.toast(l.length?'Your letters spell '+l.join(' and '):'These letters spell no words by themselves')});
    tip(g,t=>{U.pend=[];U.cur=null;U.sel=-1;if(id=='hWhere')t.glow=true;else if(id=='hClue')t.clue=true;else if(id=='hTiles')t.lift=true;else{g.B.hints++;const free=[...U.slots.keys()];t.tiles.forEach(([i,ch])=>{const c=E.isBlank(ch)?'?':ch,s=free.findIndex(s=>U.slots[s]==c);U.pend.push({i,s:free.splice(s,1)[0],ch})});K().store()}
      k.feel('add');if(U.z.k>1)zoomOut();redraw()})})}

/* ---------- drawing ---------- */
const NAME={'3':'triple word','2':'double word',t:'triple letter',d:'double letter'},TAG={'3':'3W','2':'2W',t:'3L',d:'2L'};
const tile=(ch,cls)=>{const b=E.isBlank(ch)||ch=='?';return `<i class="ltile${b?' blank':''}${cls?' '+cls:''}">${ch=='?'?'':ch.toUpperCase()}${b?'':`<sub>${E.val(ch)}</sub>`}</i>`};
const where=i=>`row ${(i/15|0)+1}, column ${i%15+1}`;
function squares(B,live){let o='';const last=new Set(B.last);for(let i=0;i<225;i++){const ch=B.cells[i],p=live&&at(i),q=E.SQ[i],nth=live&&U.fresh&&ch!='.'?B.last.indexOf(i):-1,c=live&&U.cur&&U.cur.i==i;
    const body=ch!='.'?tile(ch,last.has(i)?'last'+(live&&U.fresh?' drop':''):''):p?tile(p.ch,'mine'+(U.just==i?' put':'')):c?`<em class="arrow${U.cur.down?' down':''}">➜</em>`:i==E.MID?'<em>★</em>':q?`<em>${TAG[q]}</em>`:'';
    o+=`<div${live?` data-i="${i}" role="gridcell" aria-label="${where(i)}, ${ch!='.'?ch.toUpperCase():p?'your '+p.ch.toUpperCase():q?NAME[q]:'empty'}"`:''} class="q${q?' q'+q:''}${c?' at':''}${live&&U.tip?.glow&&ch=='.'&&!p&&U.tip.cells.includes(i)?' tip':''}"${nth>0?` style="--d:${nth}"`:''}>${body}</div>`}return o}
const picture=g=>`<div class="bwrap still" role="img" aria-label="The final board"><div class="bd">${squares(g.B)}</div></div>`;
const turnWords=x=>x.quit?'left the game':x.kind=='pass'?'passed':x.w?`played <b>${esc(x.w)}</b> for ${x.s}`:`scored ${x.s}`;
function status(g,v){const S=g.S,B=g.B,x=S.turns[S.turns.length-1];
  if(v){if(v.err)return `<span class="soft">${SAY[v.err]}</span>`;if(v.wait)return '<span class="soft">Loading the word list…</span>';
    if(v.bad.length)return `<b class="no">${esc(v.bad[0])}</b> is not in the word list`;return v.words.map(w=>`<b>${esc(w.w)}</b> <span class="soft">${w.s}</span>`).join(', ')+(v.bingo?' <span class="soft">+50 for all seven</span>':'')}
  if(B.bots[S.cur])return `<span class="soft">${esc(S.players[S.cur])} is thinking<i class="dots"><i></i><i></i><i></i></i></span>`;
  const wait=g.M&&S.cur!=U.me?` <span class="soft">Waiting for ${esc(S.players[S.cur])}.</span>${window.NUDGE?.turn(g)||''}`:'';
  if(g.M&&window.ONLINE.sending)return '<span class="soft">Sending your turn…</span>';
  if(!x&&wait)return wait;
  if(!x)return '<span class="soft">Drag tiles onto the board. The first word covers the star.</span>';
  return `<span class="soft">${x.p==U.me?'You':esc(S.players[x.p])}</span> ${turnWords(x)}${x.bingo?' ★':''}${wait?'.'+wait:''}`}
function strip(g){const S=g.S,t=window.RU.totals(g);return `<div class="bps" data-n="${S.players.length}">${S.players.map((n,i)=>`<div class="bp1${i==S.cur?' on':''}${S.turns.some(x=>x.quit&&x.p==i)?' gone':''}" style="--pc:${K().pcol(g,i)}">${K().gAv(g,i,'sm')}<span>${esc(n)}</span><b class="num" data-cv="${t[i]}" data-ck="${g.id}:${i}">${t[i]}</b></div>`).join('')}</div>`}
function foot(g){const B=g.B,v=judge(g),ok=playable(v);
  if(covered(g)){const x=g.S.turns[g.S.turns.length-1],n=esc(g.S.players[g.S.cur]);
    return `<div class="glass pass" style="--pc:${K().pcol(g,g.S.cur)}">${x?`<p class="note">${esc(g.S.players[x.p])} ${turnWords(x)}.</p>`:''}${K().gAv(g,g.S.cur,'lg')}<b>${x?'Pass the phone to '+n:n+' goes first'}</b><button type="button" class="big pri" id="bShow">Show my tiles</button></div>`}
  const mine=myTurn(g),t=teach(g),helps=t&&set().bhelp>0,les=t&&set().bmean?lesson(g,v):null,up=tipSlots();
  return `<div class="bsay" id="bSay" aria-live="polite"><span>${status(g,v)}</span><small class="num" aria-label="${B.bag.length} tiles left in the bag">${svg('<path d="M7 8h10l2 9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM9 8c0-3-1-4 3-4s3 1 3 4"/>')}${B.bag.length}</small></div>${les?`<button type="button" class="bmean" id="bMean"${les.w?` data-w="${esc(les.w)}"`:' disabled'}><span>${les.h||''}</span></button>`:''}
  <div class="brack" id="bRack">${U.slots.map((ch,s)=>`<button type="button" data-s="${s}"${U.deal?` style="--d:${Math.max(0,s-U.slots.length+U.deal)}"`:''} class="slot${usedSlot(s)?' out':''}${U.sel==s?' sel':''}${up.includes(s)?' up':''} ${groupOf(s)}" aria-label="${ch=='?'?'Blank tile':ch}"${usedSlot(s)?' disabled':''}>${usedSlot(s)?'':tile(ch,s>=U.slots.length-U.deal?'deal':'')}</button>`).join('')}</div>
  <div class="bbtn${helps?' four':''}">${helps?`<button type="button" class="glass" id="bHelp"${mine?'':' disabled'}>Help</button>`:''}${U.pend.length?`<button type="button" class="glass" id="bBack">Take back</button>`:`<button type="button" class="glass" id="bMix">Shuffle</button>`}<button type="button" class="glass" id="bSwap"${mine?'':' disabled'}${helps?' aria-label="Swap or pass">Swap':'>Swap or pass'}</button><button type="button" class="pri" id="bPlay"${ok&&mine?'':' disabled'}>${ok?'Play '+v.score:'Play'}</button></div>`}
function render(box,g){sync(g);autoArrange(g);if(teach(g))K().meaning('a',()=>{if(cur()===g&&K().inGame()&&!D)redraw()});const S=g.S;document.body.style.setProperty('--turn',K().pcol(g,S.cur));
  box.innerHTML=`<div class="gtop"><button type="button" class="ib" id="gBack" aria-label="Back">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><span class="ttl"><span>${g.M?.foes?.length>1?`You and ${g.M.foes.length} friends`:isCpu(g)||g.M?'You and '+esc(S.players[g.M?1-g.M.me:g.B.bots.findIndex(Boolean)]):'Round '+(Math.floor(S.turns.length/S.players.length)+1)}</span></span><button type="button" class="ib" id="gWords">Check word</button><button type="button" class="ib" id="gMenu" aria-label="More options">${svg('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>')}</button></div>
  <div class="gw bgame${teach(g)&&set().bmean?' learn':''}">${strip(g)}<div class="bwrap" id="bWrap"><div class="bd" id="bd" role="grid" aria-label="Board">${squares(g.B,true)}</div></div><div class="bfoot" id="bFoot">${foot(g)}</div></div>`;
  U.fresh=false;U.deal=0;moveZoom(false);K().countUp(box);if(!T)ready(()=>{if(cur()===g&&K().inGame())redraw()});
  if(g.B.bots[S.cur])think(g)}
// Only the parts that change while tiles are being moved about.
function redraw(){const g=cur(),b=$('bd');if(!g||!b)return;autoArrange(g);b.innerHTML=squares(g.B,true);$('bFoot').innerHTML=foot(g);U.just=-1;U.deal=0}

/* ---------- zoom ---------- */
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// x and y are how far the board is pushed left and up, as a share of its own width.
function moveZoom(soft){const b=$('bd'),z=U.z;if(!b)return;z.k=clamp(z.k,1,2.4);z.x=clamp(z.x,0,z.k-1);z.y=clamp(z.y,0,z.k-1);b.classList.toggle('soft',!!soft);b.style.transform=`translate(${-z.x*100}%,${-z.y*100}%) scale(${z.k})`}
function zoomTo(i,k){const c=(i%15+.5)/15,r=((i/15|0)+.5)/15;U.z={k,x:c*k-.5,y:r*k-.5};moveZoom(true)}
const zoomOut=()=>{U.z={k:1,x:0,y:0};moveZoom(true)};

/* ---------- placing tiles ---------- */
function blank(then){const w=K().sheet(`<div class="abc">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>`<button type="button" data-l="${c.toLowerCase()}">${c}</button>`).join('')}</div>`,{title:'Which letter?'});
  w.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){K().closeTop();then(b.dataset.l)}})}
function place(s,i,letter,after){const g=cur();if(g.B.cells[i]!='.'||at(i))return K().feel('err');
  if(U.slots[s]=='?'&&!letter){const id=g.id,n=U.n;return blank(l=>{if(cur()&&cur().id==id&&U.n==n&&!at(i)&&!usedSlot(s)&&cur().B.cells[i]=='.')place(s,i,l,after)})}
  U.pend.push({i,s,ch:letter||U.slots[s]});U.sel=-1;U.just=i;K().feel('place',{sq:E.SQ[i],good:playable(judge(g))});
  if(after)after();else U.cur=null;redraw();if(set().zoomin&&U.z.k==1&&matchMedia('(pointer:coarse)').matches&&$('bWrap').clientWidth<520)zoomTo(i,1.6)}
function takeBack(i){U.pend=U.pend.filter(p=>p.i!=i);K().feel('back');redraw()}
function recall(){if(!U.pend.length)return;K().feel('recall',U.pend.length);U.pend=[];U.cur=null;redraw();if(U.z.k>1)zoomOut()}
// The next empty square along from the marker, or nothing at the edge.
function nextEmpty(i,down,back){const d=(down?15:1)*(back?-1:1),B=cur().B;let k=i;for(;;){const p=down?k/15|0:k%15;if(back?p==0:p==14)return -1;k+=d;if(B.cells[k]=='.'&&!at(k))return k}}
function atCursor(s,letter){const c=U.cur;place(s,c.i,letter,()=>{const n=nextEmpty(c.i,c.down);U.cur=n<0?null:{i:n,down:c.down}})}
function tapSlot(s){if(usedSlot(s))return;if(U.cur)return atCursor(s);U.sel=U.sel==s?-1:s;K().feel('tick');redraw()}
function tapSquare(i){const g=cur();if(at(i))return takeBack(i);if(g.B.cells[i]!='.')return;
  if(U.sel>=0)return place(U.sel,i);
  const c=U.cur;U.cur=!c||c.i!=i?{i,down:false}:c.down?null:{i,down:true};K().feel('tick');redraw()}

/* Fingers and mouse. One pointer moves a tile, or the board when it is zoomed. Two pinch. */
let D=null,tap={t:0,i:-1},pts=new Map(),pinch=null;
const cellAt=(x,y)=>{const e=document.elementFromPoint(x,y)?.closest?.('#bd [data-i]');return e?+e.dataset.i:-1};
function lift(d,e){d.moved=true;d.g=document.createElement('div');d.g.className='ghost';d.g.innerHTML=tile(d.ch);
  const w=$('bWrap').getBoundingClientRect().width/15;d.g.style.setProperty('--gs',clamp(w*1.35,34,58)+'px');document.documentElement.appendChild(d.g);d.el?.classList.add('gone');K().feel('lift')}
const point=(d,e)=>[e.clientX,e.clientY-(e.pointerType=='mouse'?0:38)];
function drag(d,e){const [x,y]=point(d,e);d.g.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%)`;const i=cellAt(x,y);if(i!==d.over){document.querySelector('.q.aim')?.classList.remove('aim');d.over=i;const g=cur();if(i>=0&&g.B.cells[i]=='.'&&(!at(i)||at(i).i==d.from)){document.querySelector(`#bd [data-i="${i}"]`).classList.add('aim');if(E.SQ[i])K().feel('hover')}}}
function dropGhost(){if(D?.g)D.g.remove();document.querySelector('.q.aim')?.classList.remove('aim');document.querySelectorAll('.gone').forEach(x=>x.classList.remove('gone'));D=null}
function down(e){const g=cur();if(!g||!g.B||g.S.end||!K().inGame()||!U)return;
  const wrap=e.target.closest('#bWrap'),slot=e.target.closest('[data-s]');if(!wrap&&!slot)return;if(e.button>0)return;
  if(wrap){pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size==2){dropGhost();const [a,b]=[...pts.values()],r=wrap.getBoundingClientRect();pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,k:U.z.k,r,cx:((a[0]+b[0])/2-r.left)/r.width+U.z.x,cy:((a[1]+b[1])/2-r.top)/r.height+U.z.y};return}}
  if(D||covered(g))return;const o={id:e.pointerId,x:e.clientX,y:e.clientY};
  if(slot){const s=+slot.dataset.s;if(usedSlot(s))return;D={...o,s,ch:U.slots[s],el:slot.firstElementChild}}
  else{const c=e.target.closest('[data-i]'),i=c?+c.dataset.i:-1,p=at(i);D=p?{...o,s:p.s,ch:p.ch,from:i,el:c.firstElementChild,i}:{...o,pan:true,i,zx:U.z.x,zy:U.z.y,w:wrap.getBoundingClientRect().width}}}
function move(e){if(pts.has(e.pointerId))pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pinch&&pts.size==2){const [a,b]=[...pts.values()],k=clamp(pinch.k*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,1,2.4),q=k/pinch.k;U.z={k,x:pinch.cx*q-((a[0]+b[0])/2-pinch.r.left)/pinch.r.width,y:pinch.cy*q-((a[1]+b[1])/2-pinch.r.top)/pinch.r.height};moveZoom(false);return}
  if(!D||D.id!=e.pointerId)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;
  if(!D.moved){if(Math.hypot(dx,dy)<7)return;if(D.pan){D.moved=true}else lift(D,e)}
  if(D.pan){U.z.x=D.zx-dx/D.w;U.z.y=D.zy-dy/D.w;moveZoom(false)}else drag(D,e)}
function up(e){pts.delete(e.pointerId);if(pinch){if(pts.size<2)pinch=null;if(U&&U.z.k<1.12)zoomOut();D=null;return}
  if(!D||D.id!=e.pointerId)return;const d=D,g=cur();if(e.type=='pointercancel'||!g||!g.B||!U){dropGhost();return}
  if(!d.moved){dropGhost();if(d.s!==undefined&&d.from===undefined)return tapSlot(d.s);if(d.i<0)return;
    // a quick second tap on the same square zooms in or out instead
    if(e.timeStamp-tap.t<300&&tap.i==d.i&&d.pan&&U.sel<0){tap.t=0;U.cur=tap.cur;redraw();return U.z.k>1?zoomOut():zoomTo(d.i,1.8)}
    tap={t:d.pan&&U.sel<0?e.timeStamp:0,i:d.i,cur:U.cur};return tapSquare(d.i)}
  if(d.pan){dropGhost();return}
  const [x,y]=point(d,e),i=cellAt(x,y),free=i>=0&&g.B.cells[i]=='.'&&(!at(i)||i==d.from),rack=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#bRack');dropGhost();
  if(rack&&!free){if(d.from!==undefined)U.pend=U.pend.filter(p=>p.i!=d.from);const bs=[...rack.querySelectorAll('[data-s]')];
    let to=bs.findIndex(b=>{const r=b.getBoundingClientRect();return e.clientX<r.left+r.width/2});if(to<0)to=bs.length;reorder(d.s,to>d.s?to-1:to);K().feel('back');saveRack(g);return redraw()}
  if(d.from!==undefined){U.pend=U.pend.filter(p=>p.i!=d.from);if(free)return place(d.s,i,E.isBlank(d.ch)&&i==d.from?d.ch:undefined);K().feel('back');return redraw()}
  if(free)place(d.s,i);else redraw()}
function reorder(a,b){if(a==b)return;const order=U.slots.map((_,i)=>i),[m]=order.splice(a,1);order.splice(b,0,m);U.slots=order.map(i=>U.slots[i]);U.pend.forEach(p=>p.s=order.indexOf(p.s));U.sel=-1;U.groups=null}
function mix(){const order=[...U.slots.keys()];for(let i=order.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[order[i],order[j]]=[order[j],order[i]]}
  U.slots=order.map(i=>U.slots[i]);U.sel=-1;U.groups=null;K().feel('mix');saveRack(cur());redraw();hop()}
const hop=()=>document.querySelectorAll('#bRack .ltile').forEach((t,i)=>{t.classList.add('hop');t.style.animationDelay=i*26+'ms'});

/* ---------- turns ---------- */
function commit(g,m){if(g.M)return window.ONLINE.move(g,m&&m.tiles?{do:'play',tiles:m.tiles}:m&&m.swap?{do:'swap',tiles:m.swap}:{do:'pass'},m&&m.tiles?()=>{U.pend=[];U.cur=null;U.z={k:1,x:0,y:0}}:null);// m: {tiles, score, words, bingo}, or {swap:'letters'}, or nothing for a pass
  const B=g.B,S=g.S,p=S.cur;let rack=B.racks[p];
  if(m&&m.tiles){B.cells=E.put(B.cells,m.tiles);B.last=m.tiles.map(t=>t[0]);rack=E.without(rack,m.tiles.map(t=>t[1]).join(''));const n=E.RACK-rack.length;rack+=B.bag.slice(0,n);B.bag=B.bag.slice(n);B.skips=0}
  else{if(m&&m.swap){rack=E.without(rack,m.swap);const n=m.swap.length;rack+=B.bag.slice(0,n);B.bag=E.shuffle(B.bag.slice(n)+m.swap)}B.skips++;B.last=[]}
  B.racks[p]=rack;S.turns.push(m&&m.tiles?{p,kind:'play',s:m.score,t:Date.now(),w:m.words[0].w,...(m.bingo?{bingo:1}:{})}:{p,kind:'pass',s:0,t:Date.now()});
  S.cur=(p+1)%S.players.length;
  if(!rack.length||B.skips>=S.players.length*2)return finish(g);
  K().after()}
function finish(g){U=null;K().finishGame(E.leftovers(g.B.racks))}
function play(){const g=cur(),v=judge(g);if(!v||v.err||v.wait||v.bad.length||!myTurn(g))return;const tiles=U.pend.map(p=>[p.i,p.ch]);
  K().feel('score',{s:v.score,bingo:v.bingo,draw:g.M?0:Math.min(tiles.length,g.B.bag.length)});if(g.M)return commit(g,{tiles});U.pend=[];U.cur=null;U.z={k:1,x:0,y:0};commit(g,{tiles,...v})}
let job=0;
function think(g){const n=g.S.turns.length,mine=++job,live=()=>mine==job&&cur()===g&&K().inGame()&&!g.S.end&&g.S.turns.length==n,t0=Date.now();
  ready(()=>{if(!live())return;const lv=g.B.bots[g.S.cur],rack=g.B.racks[g.S.cur],it=E.moves(T,g.B.cells,rack,E.LEVELS[lv].know),all=[];
    const go=()=>{if(!live())return;const t=performance.now();for(;;){const s=it.next();if(s.done)break;all.push(...s.value);if(performance.now()-t>12)return setTimeout(go,0)}// a few lines at a time keeps the screen smooth
      const m=E.choose(lv,all,rack,g.B.bag.length);setTimeout(()=>{if(!live()||D)return live()&&think(g);const name=g.S.players[g.S.cur];
        if(m){const v=E.read(g.B.cells,m.tiles);K().feel('lay',{n:m.tiles.length,bingo:v.bingo});return commit(g,{tiles:m.tiles,...v})}
        const sw=g.B.bag.length>=SWAP_MIN?E.swapPick(rack):'';K().feel('pass');commit(g,sw?{swap:sw}:null);K().toast(sw?`${name} swapped ${sw.length} tiles`:`${name} passed`)},Math.max(0,900-(Date.now()-t0)))};go()})}

/* ---------- sheets ---------- */
function openSwap(){const g=cur();if(!myTurn(g))return;U.pend=[];redraw();const can=g.B.bag.length>=SWAP_MIN,pick=new Set(),k=K(),n=U.n;
  const w=k.sheet('',{title:'Swap or pass'}),draw=()=>{w.querySelector('.body').innerHTML=`<p class="note">${can?'Tap the tiles to trade for new ones. It uses your turn and scores 0.':'Swapping needs 7 or more tiles in the bag, so you can only pass.'}</p>
    ${can?`<div class="brack pickr">${U.slots.map((ch,s)=>`<button type="button" class="slot${pick.has(s)?' sel':''}" data-x="${s}" aria-pressed="${pick.has(s)}" aria-label="${ch=='?'?'Blank tile':ch}">${tile(ch)}</button>`).join('')}</div><button type="button" class="big pri" id="xGo"${pick.size?'':' disabled'}>${pick.size?`Swap ${pick.size} tile${pick.size==1?'':'s'}`:'Swap'}</button>`:''}
    <button type="button" class="big glass" id="xPass" style="margin-top:10px">Pass this turn</button>`};draw();
  w.addEventListener('click',e=>{const b=e.target.closest('[data-x]');if(b){const s=+b.dataset.x;pick.has(s)?pick.delete(s):pick.add(s);k.feel('tick');return draw()}
    const id=e.target.closest('button')?.id;if(id!='xGo'&&id!='xPass')return;if(cur()!==g||g.S.turns.length!=n)return k.closeTop();const sw=[...pick].map(s=>U.slots[s]).join('');k.closeTop();k.feel(id=='xGo'?'draw':'pass',sw.length);commit(g,id=='xGo'?{swap:sw}:null)})}
function menu(){const g=cur(),k=K(),cpu=isCpu(g);let arm='';
  const w=k.sheet(`<div class="menu">${cpu?'<button type="button" id="mLearn">Learning settings <small>meanings, arranging, help</small></button>':''}
    <button type="button" id="mHist"${g.S.turns.length?'':' disabled'}>Words played</button><button type="button" id="mLeft"${covered(g)?' disabled':''}>Tiles still to come</button><button type="button" id="mRules">How to play and score</button>${g.M?.foes?.length>1?`${window.ONLINE.quiet(g)?`<button type="button" id="mSkip" data-do="end">Go on without ${esc(g.S.players[g.S.cur])} <small>no turn from them in a week</small></button>`:''}<button type="button" id="mEnd" data-do="resign">Leave this game <small>the others play on</small></button>`:g.M?window.ONLINE.quiet(g)?'<button type="button" id="mEnd" data-do="end">End this game <small>no turn from them in a week</small></button>':'<button type="button" id="mEnd" data-do="resign">Give up <small>they win</small></button>':'<button type="button" id="mEnd">End this game <small>leftover tiles come off</small></button>'}</div>`,{title:'Game'});
  w.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.id)return;if((b.id=='mEnd'||b.id=='mSkip')&&arm!=b.id){arm=b.id;b.firstChild.textContent=b.id=='mSkip'?'Tap again to go on ':b.dataset.do!='resign'?'Tap again to end it ':g.M.foes?.length>1?'Tap again to leave ':'Tap again to give up ';return}
    const id=b.id;k.closeTop();if(id=='mLearn')k.openSettingsAt('games');else if(id=='mHist')history(g);else if(id=='mLeft')unseen(g);else if(id=='mRules')k.openRules();else if(id!='mEnd'&&id!='mSkip')return;else if(g.M)window.ONLINE.move(g,{do:b.dataset.do},()=>{U.pend=[]});else if(cur()===g&&!g.S.end){job++;finish(g)}})}
function history(g){const S=g.S,w=K().sheet(`<p class="note" style="margin-bottom:10px">Tap a word to see what it means.</p><ul id="hist">${S.turns.map((x,i)=>`<li${x.w?` data-w="${esc(x.w)}" tabindex="0" role="button"`:''}><span class="n">${i+1}</span>${K().gAv(g,x.p,'sm')}<span class="w">${x.w?esc(x.w):x.quit?'<small>Left the game</small>':x.kind=='pass'?'<small>Swapped or passed</small>':''}</span><span class="s">${x.kind=='pass'?'0':'+'+x.s+(x.bingo?' ★':'')}</span></li>`).reverse().join('')}</ul>`,{title:'Words played'});
  w.addEventListener('click',e=>{const li=e.target.closest('[data-w]');if(li)K().openWords(li.dataset.w)})}
// Everything you can't see: the bag and the other racks together, so it gives nothing away.
function unseen(g){const c={};[...E.FULL].forEach(ch=>c[ch]=(c[ch]||0)+1);[...g.B.cells.replace(/\./g,''),...g.B.racks[U.me]].forEach(ch=>c[E.isBlank(ch)?'?':ch]--);const n=Object.values(c).reduce((a,b)=>a+b,0);
  K().sheet(`<p class="note">${n} tiles you can't see: ${g.B.bag.length} in the bag, the rest on other racks.</p><div class="left">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ?'].map(ch=>`<span class="${c[ch]?'':'none'}">${tile(ch)}<b class="num">${c[ch]||0}</b></span>`).join('')}</div>`,{title:'Tiles still to come'})}

/* ---------- buttons and keys ---------- */
function click(e){const id=e.target.closest('button')?.id,g=cur();
  if(id=='gMenu'){menu();return true}
  if(id=='bShow'){U.seen=g.S.turns.length;U.deal=U.slots.length;K().feel('draw',U.deal);redraw();return true}
  if(id=='bPlay'){play();return true}if(id=='bBack'){recall();return true}if(id=='bMix'){mix();return true}if(id=='bSwap'){openSwap();return true}if(id=='bHelp'){help();return true}if(id=='bMean'){K().openWords(e.target.closest('button').dataset.w);return true}
  const s=e.target.closest('#bRack [data-s]');if(s){if(!e.detail)tapSlot(+s.dataset.s);return true}// a real tap was handled when the finger lifted; this is a keyboard or screen reader
  return false}
function key(e){const g=cur();if(!U||covered(g)||e.ctrlKey||e.metaKey||e.altKey)return;const c=U.cur;
  if(/^[a-z]$/i.test(e.key)&&c){const L=e.key.toUpperCase();let s=U.slots.findIndex((ch,i)=>ch==L&&!usedSlot(i)),b;if(s<0){s=U.slots.findIndex((ch,i)=>ch=='?'&&!usedSlot(i));b=L.toLowerCase()}e.preventDefault();return s<0?K().feel('err'):atCursor(s,b)}
  if(e.key=='Backspace'&&U.pend.length){e.preventDefault();const p=U.pend[U.pend.length-1];U.pend.pop();if(c)U.cur={i:p.i,down:c.down};K().feel('back');return redraw()}
  if(e.key=='Enter'&&!e.target.closest?.('button')){e.preventDefault();return play()}
  const a={ArrowLeft:-1,ArrowRight:1,ArrowUp:-15,ArrowDown:15}[e.key];if(a){e.preventDefault();const i=c?c.i:E.MID-a,dn=Math.abs(a)==15;if(dn?i+a<0||i+a>224:(i/15|0)!=((i+a)/15|0))return;U.cur={i:i+a,down:dn};redraw()}
  else if(e.key==' '&&c){e.preventDefault();U.cur={i:c.i,down:!c.down};redraw()}}
document.addEventListener('pointerdown',down);document.addEventListener('pointermove',move);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
// Back: put loose tiles back first, then leave.
const back=()=>{if(U&&cur()?.B&&U.id==cur().id&&(U.pend.length||U.z.k>1)){recall();zoomOut();return true}return false};
window.BOARD={holding:()=>!!D,render,click,key,back,start,again,tidy,picture,record,isCpu,BOTS,leave(){job++;dropGhost();pts.clear();pinch=null;if(U){U.seen=-1;U.pend=[];U.sel=-1;U.cur=null}},get U(){return U}};
})();
