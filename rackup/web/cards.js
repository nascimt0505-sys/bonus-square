/* Poker against a table of computer players, played with free credits. The rules are in deck.js; this draws the tables and takes turns, and cardfx.js makes them move.
   It borrows the Games page: puzzles.js hands over to it while a table is open. Loaded before app.js, so everything from there is looked up when needed.
   Credits (set.chips) and the last day the daily ones were taken (set.chday) travel with the settings, so they follow an account. An open table stays on this phone. */
(function(){
'use strict';
const D=window.DECK,K=()=>window.RU.kit,S=()=>window.RU.set,$=id=>document.getElementById(id),num=n=>n.toLocaleString();
const DAILY=500,PUZZLE=100,REFILL=200,LOW=50;
// name, big blind, credits you sit down with, colour, icon. server/poker.js has the same blinds and credits. Tables may be added at the end, but keep them as they are: a table is known by its big blind.
const STAKES=[['Small',10,500,'#7fcf9b',0],['Medium',50,2500,'#5ab8ff',2],['Big',200,10000,'#a98bff',3],['High',1000,50000,'#ff9d5c',1],['Grand',2000,100000,'#ff7d9c','<path d="M12 3.500l2.500 5.700 6.100.6-4.600 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.600-4.100 6.100-.6z"/>'],['Royal',10000,500000,'#ffc93d','<path d="M4 18.500h16M4.500 15L3.500 7l5 3.500L12 5l3.500 5.500 5-3.500-1 8z"/>']],LEAST=100;
const SEATS=6;// players at a table, with you
const KEY='ru-cards';let M={v:1,pk:null};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v==1)M=d}catch(_){}
let on='',raising=0,tm=0;const FX=window.CARDFX;

/* ---------- credits ---------- */
const chips=()=>Math.max(0,Math.round(S().chips)||0),today=()=>window.PUZ.today();
function save(){try{localStorage.setItem(KEY,JSON.stringify(M))}catch(_){}}
function add(n){if(!n)return;S().chips=Math.min(1e9,chips()+n);K().saveSet();window.ACCT?.touch(12000)}
const canDaily=()=>S().chday!=today();
const atTable=()=>(M.pk?M.pk.seats[0].stack+(M.pk.over?0:M.pk.seats[0].put):0),canRefill=()=>!canDaily()&&chips()<LOW&&atTable()<LOW;
function claim(){if(canDaily()){S().chday=today();add(DAILY);K().feel('earn');K().toast(`+${DAILY} credits`)}else if(canRefill()){add(REFILL);K().feel('add');K().toast(`+${REFILL} credits`)}again()}
// For a puzzle of today that was just solved. Returns how many credits it gave.
function earn(){if(!S().cards)return 0;add(PUZZLE);return PUZZLE}
const MORE=1e6,dev=()=>!!window.ACCT?.me?.dev;// the developer's account can add as many as it likes
function wallet(){const w=K().sheet('',{title:'Credits'}),draw=()=>{w.querySelector('.body').innerHTML=`<div class="cw"><b class="cw-n">${num(chips())}</b>${M.pk?`<p class="note">and ${num(M.pk.seats[0].stack)} at the poker table</p>`:''}
    <button type="button" class="big pri" data-cw${canDaily()||canRefill()?'':' disabled'}>${canDaily()?`Get today's ${DAILY}`:canRefill()?`Get ${REFILL} to keep playing`:'More tomorrow'}</button><button type="button" class="big glass" data-cs>Unlock cards and tables</button>
    ${dev()?`<button type="button" class="big glass" data-cm>Add ${num(MORE)} credits</button>`:''}
    <ul><li><b>${DAILY}</b> free credits every day</li><li><b>${PUZZLE}</b> for each of today's puzzles you solve</li><li><b>${REFILL}</b> whenever you run out</li></ul>
    <p class="note">Credits are just for fun. They can't be bought, sold or swapped for anything.</p></div>`};draw();
  w.addEventListener('click',e=>{if(e.target.closest('[data-cm]')&&dev()){add(MORE);K().feel('earn');again();return draw()}if(e.target.closest('[data-cs]')){K().closeTop();return X2().shop('b')}if(e.target.closest('[data-cw]')){claim();draw()}})}

/* ---------- drawing ---------- */
const PIP=['M12 2.500C8.500 6.500 4 9.300 4 13.400a4.100 4.100 0 0 0 7 3c-.2 2.200-1 3.900-2.400 5.100h6.800c-1.400-1.200-2.200-2.900-2.400-5.100a4.100 4.100 0 0 0 7-3c0-4.100-4.500-6.900-8-10.900z','M12 21C6 16 3 12.600 3 8.900a4.900 4.900 0 0 1 9-2.700 4.900 4.900 0 0 1 9 2.700C21 12.600 18 16 12 21z','M12 2l7.500 10L12 22 4.500 12z','M12 2.500a4.300 4.300 0 0 1 3.600 6.650 4.300 4.300 0 1 1-2.500 7.100c.2 2.350.9 4.050 2.300 5.250H8.600c1.400-1.200 2.100-2.900 2.300-5.250a4.300 4.300 0 1 1-2.500-7.100A4.300 4.300 0 0 1 12 2.500z'];
const suitSVG=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PIP[s]}"/></svg>`;
// at names the place on the table, so a card only moves in the first time it is seen there. A card that comes in turning over has its back on it.
function card(c,at,cls=''){if(c==null)return X2().back();const m=FX.card(at)||(cls=='hit'?FX.once('hit'+at,'hop',500,300):'');
  return `<span class="cd u${D.suit(c)} ${cls}${m}" role="img" aria-label="${D.label(c)}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}${m.startsWith(' mv')?X2().back():''}</span>`}
const btn=(k,l,cls='glass',more='')=>`<button type="button" class="${cls}" data-c="${k}"${more}>${l}</button>`,off=x=>x?'':' disabled';
const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const COIN='<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4"/>';
const short=FX.num;// for the table, where there is little room
const GAMES={pk:{name:'Poker',icon:'<path d="M12 3C9 6.800 4.500 9.200 4.500 13a3.800 3.800 0 0 0 6.700 2.500c-.1 2.200-.9 3.900-2.400 5h6.400c-1.500-1.100-2.300-2.800-2.400-5A3.800 3.800 0 0 0 19.500 13C19.500 9.200 15 6.800 12 3z"/>'}};

const broke=()=>`<div class="cd-out"><p>${canDaily()?'Your free credits for today are waiting.':canRefill()?'You are out of credits. Here are some more.':'Not enough credits for this one.'}</p>${canDaily()||canRefill()?btn('claim',`Get ${canDaily()?DAILY:REFILL} credits`,'big pri'):btn('wallet','How to get more','big glass')}</div>`;

/* ---------- poker ---------- */
const bot=n=>D.BOTS.find(b=>b.name==n)||D.BOTS[0],seg=(k,list,now)=>`<span class="seg" role="group">${list.map(([v,l])=>`<button type="button" data-c="${k}${v}" aria-pressed="${v==now}">${l}</button>`).join('')}</span>`;
// The poker page shows the table on this phone, or one with friends (tables.js).
const net=()=>M.vs=='net',X=()=>window.TABLES,cur=()=>net()?X().T:M.pk,seatMe=()=>net()?X().me:0,mine=()=>{const T=cur();return !!T&&T.turn==seatMe()};
const against=()=>`<div class="pk-o"><span>Play with</span>${seg('vs',[['cpu','Computer'],['net','Friends']],net()?'net':'cpu')}</div>`;
function pkHTML(){if(net())return X().html();const T=M.pk;if(T)return felt(T,0);return `<div class="pk-0">${purse()}${against()}
    <div class="sec"><span class="mono">Tables</span><span class="mono">You bring</span></div>
    <div class="glass pz-g">${STAKES.map(([n,bb,buy,col,ic],i)=>{const c=chips(),ok=c>=buy||!i&&c>=LEAST;return `<button type="button" class="pz-c" data-c="sit${i}" style="--pc:${col}"${off(ok)}><span class="pz-i">${typeof ic=='number'?suitSVG(ic):svg(ic)}</span><span class="pz-n"><b>${n}</b><small>Blinds ${num(bb/2)} and ${num(bb)}</small></span><span class="pz-s">${num(ok?Math.min(buy,c):buy)}</span></button>`}).join('')}</div>${chips()<LEAST?broke():''}</div>`}
const X2=()=>window.DECKS,purse=()=>`<div class="of-n"><div><span>Your credits</span><b>${num(chips())}</b></div>${btn('wallet',svg('<path d="M12 5v14M5 12h14"/>'),'glass',' aria-label="Get credits"')}${btn('shop',svg('<rect x="8.500" y="5" width="11" height="15.500" rx="2.500"/><path d="M5.500 17.500L4 6.700A2 2 0 0 1 5.700 4.400L13 3.300"/>')+'Customize')}</div>`;
const SLOT='<span class="cd slot" aria-hidden="true"></span>';
const dealer='<i class="pk-d" title="Dealer">D</i>',dealtIn=T=>T.n>0&&!!T.board,EYE=svg('<path d="M3 12c2.500-4 5.500-6 9-6s6.500 2 9 6c-2.500 4-5.500 6-9 6s-6.500-2-9-6z"/><circle cx="12" cy="12" r="2.600"/>');
// What someone just did shows over their face for a moment. was: what each seat said last, and since when.
const FLASH=1300;let was={id:0,s:[]};
function flash(T,me){const id=T.bb+'.'+T.seats.length+T.seats.map(s=>s.name),fresh=was.id!=id,l=T.seats.map(s=>[T.n,T.board?.length,s.say].join()),w=T.seats.map(s=>/^(Fold|Check|Call|Raise|Bet|All in)/.exec(s.say)?.[0]),ch=l.map((k,i)=>!fresh&&i!=me&&w[i]&&was.s[i]?.[0]!=k),many=ch.filter(x=>x).length>1;
  was={id,s:l.map((k,i)=>ch[i]&&!many?[k,Date.now()]:!fresh&&was.s[i]?.[0]==k?was.s[i]:[k,0])};return was.s.map(([,t],i)=>w[i]&&Date.now()-t<FLASH?[w[i],Date.now()-t]:null)}
// After a showdown: who has the best hand, and which cards it is made of.
function shown(T){const o=T.over;if(!o?.shown)return null;const top=Math.max(...o.val),win=o.val.map((v,i)=>v==top?i:-1).filter(i=>i>=0),use=new Set();
  for(const i of win){const c=[...T.seats[i].c,...T.board];out:for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){const f=c.filter((_,k)=>k!=a&&k!=b);if(D.best(f)==top){f.forEach(x=>use.add(x));break out}}}
  return {win,use,name:HAND(D.kind(top))}}
// The table as the player in seat me sees it: the others in a row across the top, in the order they play after you, then the table cards
// and the pot. Cards nobody may see are null. The buttons and your own cards come below it (hand).
function felt(T,me){const n=T.seats.length,o=T.over,dealt=dealtIn(T),fl=flash(T,me),sh=shown(T);
  const seat=i=>{const s=T.seats[i],b=s.hum?{art:s.card?.a,e:s.card?.e||'',col:K().PAL[(s.card?.c||0)%K().PAL.length]}:bot(s.name),won=o?.won[i],f=fl[i],see=o&&s.c?.[0]!=null&&(o.shown&&!s.fold||T.peek?.includes(i)),hid=o&&!see&&s.c?.[0]!=null;
    const tag=see?`<span class="cd-l">${s.c.map((c,j)=>card(c,`p${i}.${j}`)).join('')}</span>`:hid?EYE:s.bet&&!o?`<em>${short(s.bet)}</em>`:s.away&&s.fold?'<small>Away</small>':['Sits down','Left'].includes(s.say)?`<small>${s.say}</small>`:'';
    return `<button type="button" class="of-p${s.fold&&dealt||s.gone||o&&!won?' fold':''}${T.turn==i?' at':''}${won?' won':''}" data-seat="${i}" data-c="${hid?'peek':'who'}${i}"${hid?` aria-label="See what ${K().esc(s.name)} had"`:''}><span class="of-f${f?' fl':''}"${f?` style="--d:${-f[1]}ms"`:''}>${K().avHTML(s.name,b.col,b.e||'','',b.art)}${f?`<i class="of-w">${f[0]}</i>`:''}${T.btn==i&&dealt?dealer:''}</span>
      <b>${K().esc(s.name)}</b><span data-st>${short(s.stack)}</span><span class="of-t">${tag}</span></button>`};
  const say=T.note||(o?(sh?`<span class="of-h${FX.once('name','pop',T.seats.filter(s=>!s.fold).length*130+300,600)}">${sh.name}</span>`:'')+`<span class="of-sr">${pkSay(T,me)}</span>`:early()?'You will check or fold<small>Tap your cards to undo</small>':T.turn==me&&!M.swiped&&!raising&&X2().lay('h')=='on'?'Swipe your cards up to fold':'');
  return `<div class="of n${n}${n>6?' two':''}${raising&&T.turn==me?' up':''}"><div class="of-ps">${[...Array(n-1)].map((_,k)=>seat((me+1+k)%n)).join('')}</div>
    <div class="of-m"><div class="cd-l">${[0,1,2,3,4].map(i=>T.board?.[i]!=null?card(T.board[i],'b'+i,sh?sh.use.has(T.board[i])?'hit':'no':''):SLOT).join('')}</div>
      <div class="of-l"><div class="cd-say" aria-live="polite">${say}${T.bar?'<i class="pk-bar" id="pkBar"></i>':''}</div><b class="of-pot" aria-label="Pot">${dealt&&pot(T)?short(pot(T)):''}</b></div></div></div>`}
// Your two cards, and what you have next to them. A tap there shows your chances.
function hand(T,me){const my=T.seats[me],dealt=dealtIn(T)&&my.c.length,o=T.over,now=dealt&&!my.fold&&my.c[0]!=null?T.board.length?HAND(D.kind(D.best([...my.c,...T.board]))):my.c[0]%13==my.c[1]%13?'Pair':'High card':my.fold&&dealt?'Folded':'You',p=window.RU.DB.profiles.find(x=>x.me);
  const can=able(),gone=dealt&&(my.fold||early()),lost=o?.shown&&!o.won[me],sh=shown(T);
  return `<div class="of-my${gone?' fold':''}${lost?' lost':''}${T.turn==me?' at':''}${can?' can':''}${o?.won[me]?' won':''}"><div class="cd-l">${dealt?my.c.map((c,j)=>card(c,'m'+j,sh?.win.includes(me)&&sh.use.has(c)?'hit':'')).join(''):SLOT+SLOT}</div>
    <button type="button" class="of-me" data-c="odds" aria-label="${now}, ${num(my.stack)} credits. ${M.odds?'Hide':'Show'} your chances">${M.odds&&live(T,me)?chances(T,me):`<small>${now}</small><span class="of-f">${p?K().avHTML(p.name,K().PAL[p.c%K().PAL.length],p.e,'',p.a):K().avHTML('You','#d9d4ca','','','sunny')}${T.btn==me&&dealt?dealer:''}</span><b data-st>${short(my.stack)}</b>`}</button></div>`}
const HAND=k=>D.HANDS[k];
// Your chances, worked out from your own cards and the table's only: how often you win, and the hand you most often end up with.
const live=(T,me)=>dealtIn(T)&&T.seats[me].c.length&&T.seats[me].c[0]!=null&&!T.seats[me].fold&&!T.over;let last=['',''];
function chances(T,me){const c=T.seats[me].c,n=T.seats.filter((s,i)=>i!=me&&!s.fold).length,key=[...c,'',...T.board,'',n].join();
  if(last[0]!=key){const w=Math.round(D.odds(c,T.board,n,1500)*100),e=D.ends(c,T.board,1500),k=e.indexOf(Math.max(...e));
    last=[key,`<small>Win</small><b class="${w<20?'lo':w<45?'mid':w<60?'':'hi'}">${w}%</b><small>${HAND(k)}</small><b>${Math.round(e[k]*100)}%</b>`]}
  return last[1]}
function pkSay(T,me){const {won,shown,val}=T.over,w=won.map((n,i)=>n?i:-1).filter(i=>i>=0),i=w[0];
  if(w.length>1)return w.map(j=>`${j!=me?K().esc(T.seats[j].name):'You'}: ${num(won[j])}`).join(', ')+`<small>The pot is shared</small>`;
  return `${i!=me?K().esc(T.seats[i].name)+' wins':'You win'} ${num(won[i])}<small>${shown?'With '+D.name(val[i]):'Everyone else folded'}</small>`}
const round=v=>{const T=cur(),o=D.options(T),h=T.bb/2;return Math.max(o.from,Math.min(o.to,v>=o.to?o.to:Math.round(v/h)*h))};
const UP=svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),at=o=>o.to>o.from?(raising-o.from)/(o.to-o.from):1;
const goLabel=T=>raising>=D.options(T).to?`All in, ${num(raising)}`:`${T.cur?'Raise to':'Bet'} ${num(raising)}`;
function pkPad(){if(net())return X().pad();const T=M.pk;if(!T)return '';const me=T.seats[0];
  if(T.over)return me.stack<T.bb?`<p class="cd-n">You are out of credits at this table.</p>${btn('leave','Leave the table','big pri')}`:wide('next','Next hand');
  if(me.fold)return wide('skip','Skip hand');
  return T.turn==0?turnPad(T):dimPad(T,0)}
const wide=(k,l,on=true)=>`<div class="of-a w${on?'':' dim'}">${btn(k,l,'glass',off(on))}</div>`;
// The buttons while it is somebody else's turn: what you could do as things stand.
function dimPad(T,me){const s=T.seats[me];if(!s.stack)return wide('x','All-in',false);const call=Math.min(s.stack,T.cur-s.bet),to=Math.min(s.bet+s.stack,T.cur+T.min);
  return `<div class="of-a dim">${btn('x',call?call>=s.stack?'All-in':`Call ${short(call)}`:'Check','glass',' disabled')}${btn('x',`${T.cur?'Raise':'Bet'} ${short(to)}`,'glass',' disabled')}${btn('x',UP,'glass',' disabled aria-label="Choose how much"')}</div>`}
// The line above the buttons: what you have put in during this round.
const myBet=(T,me)=>raising&&T.turn==me?'':`<div class="of-b">${T.seats[me].bet&&!T.over?`<em>${short(T.seats[me].bet)}</em>`:''}</div>`;
function turnPad(T){const o=D.options(T),p=D.pot(T);
  if(raising&&o.raise){const to=x=>round(T.cur+(p+o.call)*x);return `<div class="of-r" style="--at:${at(o)}"><span>${UP}<b id="pkN">${short(raising)}</b></span><input type="range" id="pkR" min="${o.from}" max="${o.to}" value="${raising}" aria-label="How much to bet">${btn('raise',UP,'pri',` id="pkGo" aria-label="${goLabel(T)}"`)}</div>
    <div class="of-a r">${[['1/2 Pot',to(.5)],['Pot',to(1)],['All-in',o.to]].map(([l,v])=>btn('='+v,l)).join('')}${btn('noraise',svg('<path d="M6 6l12 12M18 6L6 18"/>'),'glass',' aria-label="Back"')}</div>`}
  const min=o.raise?o.from>=o.to?'All-in':`${T.cur?'Raise':'Bet'} ${short(o.from)}`:'Raise';
  return `<div class="of-a">${btn('fold','Fold','of-x')}${btn('call',o.call?o.call>=T.seats[T.turn].stack?'All-in':`Call ${short(o.call)}`:'Check')}${btn('min',min,'glass',off(o.raise))}${btn('up',UP,'glass',` aria-label="Choose how much"${off(o.raise)}`)}</div>`}
function pkEnd(){const T=M.pk;if(!T.over||T.told)return;T.told=1;const w=T.over.won[0];X2().won(w,T.over.shown?D.kind(T.over.val[0]):0)}
// They have been playing for a while, so not everyone has the same.
function sitDown(bb,buy,mine){const P=M.pk=D.table(['You',...D.bots(SEATS-1)],bb,buy,mine);P.seats.forEach((s,i)=>{if(i)s.stack=Math.round(buy*(.5+D.int(100)/80)/bb)*bb})}
function deal(){let T=M.pk;if(T.seats.length!=SEATS){sitDown(T.bb,T.buy,T.seats[0].stack);T=M.pk}// a table from before 3.48
  delete T.peek;raising=0;D.deal(T);delete T.told;T.auto=0}
// Plays the rest of the hand at once, for someone who folded.
function skip(){const T=M.pk;for(let n=0;!T.over&&n<400;n++)T.turn<0?D.step(T):D.act(T,...D.think(T))}
const left=n=>K().toast(n?`You left with ${num(n)} credits`:'You left the table');
function leave(){const T=M.pk,me=T.seats[0],go=()=>{const n=me.stack;M.pk=null;raising=0;add(n);left(n)};
  if(T.over||me.fold)return go();sure(me,()=>{if(M.pk==T){go();save();again()}})}
function sure(me,yes){const w=K().sheet(`<p>You are in the middle of a hand. If you leave now you lose the ${num(me.put)} you put in the pot.</p><div class="cd-2">${btn('x','Stay')}${btn('y','Leave','pri')}</div>`,{title:'Leave the table?'});
  w.addEventListener('click',e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(!k)return;K().closeTop();if(k=='y')yes()})}
function who(s){const b=bot(s.name);K().sheet(`<div class="pk-w">${K().avHTML(b.name,b.col,'','',b.art)}<p>${b.about}</p></div>`,{title:b.name})}
// Someone who asked to check or fold ahead of time does so when it is their turn.
function ahead(){const T=M.pk;if(!T.auto||T.turn!=0||T.over)return;T.auto=0;D.act(T,D.options(T).call?'fold':'call')}
const turnPress=new Set(['odds','min','up','noraise','fold','call','raise']);
function pkPress(k){if(k.startsWith('vs')){M.vs=k.slice(2);raising=0;K().feel('tick');if(net())X().look();return}if(net()&&!turnPress.has(k)&&k[0]!='=')return X().press(k);const T=cur();
  if(k.startsWith('sit')){if(T)return;const [,bb,buy]=STAKES[+k[3]],n=Math.min(buy,chips());if(n<(+k[3]?buy:LEAST))return;add(-n);sitDown(bb,buy,n);return deal()}
  if(!T)return;
  if(k.startsWith('peek')){if(T.over)(T.peek=T.peek||[]).push(+k.slice(4));return K().feel('tick')}
  if(k.startsWith('who'))return who(T.seats[+k.slice(3)]);
  if(k=='auto'){if(T.turn!=0&&!T.over){T.auto=T.auto?0:1;K().feel(T.auto?'on':'off')}return}
  if(k=='leave')return leave();
  if(k=='next'){if(T.over&&T.seats[0].stack>=T.bb)deal();return}
  if(k=='skip'){if(!T.seats[0].fold)return;skip();if(T.seats[0].stack>=T.bb)deal();return}
  if(k=='odds'){M.odds=!M.odds;K().feel('tick');if(M.odds&&!live(T,seatMe()))K().toast('Your chances show here during a hand');return}
  if(!mine())return;const o=D.options(T);if(k=='min'){if(!o.raise)return;raising=o.from;k='raise'}
  if(k=='up'){if(o.raise){raising=round(Math.max(o.from,T.cur+(T.cur?0:D.pot(T)/2)));K().feel('open')}}
  else if(k=='noraise'){raising=0;K().feel('close')}
  else if(k[0]=='='){raising=round(+k.slice(1));K().feel('tick')}
  else if(k=='fold'||k=='call'||k=='raise'&&raising){const to=raising;raising=0;if(net())return X().act(k,to);D.act(T,k,to)}}

/* ---------- the open table ---------- */
const HELP={pk:()=>`<p class="lead">Make the best five cards from your two and the five on the table, or get everyone else to fold.</p><ul><li>There are four rounds of betting: before the table cards, after the first three, after the fourth, and after the fifth.</li><li><b>Check</b> passes without betting. <b>Call</b> matches the bet, <b>Raise</b> puts in more, and folding gives up the hand.</li><li><b>Swipe your cards up</b> to fold.</li><li>Two players have to put in the blinds before each hand. <b>D</b> marks the dealer, and it moves on every time.</li><li>Swipe them up before your turn, and you check if that is free, or fold if not. A tap on them takes it back.</li><li>After a hand against the computer, tap an eye to see what someone had.</li><li>With friends, you have 30 seconds for each turn. Miss two and you sit out until you come back.</li><li>The computer players all play differently. Tap one to see how. They never see your cards.</li><li><b>Customize</b> changes what the table shows, and has card backs, cards and tables. Some cost credits, some you earn by winning hands.</li><li>Tap the box next to your cards to see your chances of winning.</li></ul><p class="mono lbl">Hands, best first</p><ol class="pk-l">${[...D.HANDS].reverse().map((n,i)=>`<li><span>${n}</span><span class="cd-l">${[[47,46,45,44,43],[11,24,37,50,3],[10,23,36,7,20],[25,22,19,16,13],[8,20,45,5,17],[6,19,32,37,1],[12,25,8,21,30],[9,22,38,17,2],[12,23,33,6,40]][i].map(c=>`<span class="cd${D.suit(c)%3?' red':''}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}</span>`).join('')}</span></li>`).join('')}</ol>`};
function render(el,enter){const g=GAMES[on],tb=cur();const R=document.documentElement;if(R.hasAttribute('data-bare'))R.dataset.bare=tb?'table':'';if(tb){FX.unit(tb.bb);FX.before(tb,!net()&&M.fast)}else FX.gone();if(enter||!document.documentElement.hasAttribute('data-felt'))X2().wear(true);
  const end=tb?`<div class="ttl"></div><button type="button" class="ib" data-c="menu" aria-label="Table menu">${svg('<circle cx="5.500" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18.500" cy="12" r="1"/>')}</button>`:`<div class="ttl">${g.name}</div><button type="button" class="ib cd-w" data-c="wallet" aria-label="${num(chips())} credits">${svg(COIN)}${num(chips())}</button><button type="button" class="ib" data-c="help" aria-label="How to play">?</button>`;
  el.innerHTML=`<div class="gtop pz-t"><button type="button" class="ib" data-c="back" aria-label="Back to games">${svg('<path d="M15 5l-7 7 7 7"/>')}</button>${end}</div>
    <div class="pz-w cards g-${on}${tb?' tbl':''}${X2().cls()}"><div class="pz-b">${pkHTML()}</div><div class="pz-p">${tb?myBet(tb,seatMe()):''}${pkPad()}</div>${tb?hand(tb,seatMe()):''}</div>`;
  if(enter)scrollTo?.(0,0);if(tb)FX.see(tb,seatMe(),el);arm()}
// What the computer players do comes a moment later, so it can be followed.
function arm(){clearTimeout(tm);const T=M.pk;let ms=0;
  if(on=='pk'&&!net()&&T&&!T.over&&T.turn!=0)ms=(T.turn>0?1150+Math.random()*750:T.board.length<5&&T.seats.filter(s=>!s.fold&&s.stack).length<2?1500:1050)*(T.seats[0].fold?.6:1)*[1,.45,1.5][M.fast||0];
  if(ms)tm=setTimeout(go,Math.max(ms,FX.left()))}
// Drawing the table again under a finger would lose the tap, so it waits until the finger is up.
let held=0;addEventListener('pointerdown',()=>held=Date.now());for(const e of ['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>held=0,30));
function go(){if(!on||$('vPuzzles').hidden)return;if(sw||held&&Date.now()-held<1500){tm=setTimeout(go,60);return}
  const T=M.pk;if(T.turn>0)D.act(T,...D.think(T));else{D.step(T);pkEnd()}
  ahead();save();again()}
function again(){if(!$('vPuzzles').hidden)window.PUZ.render()}
// Swipe your two cards up to fold. They follow the finger and leave a faint copy behind; let go early and they come back.
let sw=null;const FAR=84;
function swipe(d,go){const {el,z}=sw,k=Math.min(1,Math.max(0,-d/FAR)),c=el.querySelectorAll('.cd');el.style.translate=`0 ${d/z}px`;el.style.opacity=go?0:1-.4*k;if(c[1]){c[0].style.rotate=-3*k+'deg';c[1].style.rotate=3*k+'deg'}}
document.addEventListener('pointerdown',e=>{const el=!sw&&!e.button&&on=='pk'&&able()&&e.target.closest?.('#vPuzzles .of-my.can .cd-l:not(.gh)');if(!el)return;e.preventDefault();
  const g=el.cloneNode(true);g.classList.add('gh');g.setAttribute('aria-hidden','true');g.style.cssText='';g.querySelectorAll('.cd').forEach(c=>c.style.cssText='');g.style.left=el.offsetLeft+'px';g.style.top=el.offsetTop+'px';el.before(g);el.classList.add('sw');
  sw={el,g,id:e.pointerId,y:e.clientY,last:e.clientY,t:e.timeStamp,v:0,d:0,far:false,z:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1};try{el.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{if(!sw||e.pointerId!=sw.id)return;const d=e.clientY-sw.y,dt=e.timeStamp-sw.t;if(dt>0)sw.v=.5*sw.v+.5*(e.clientY-sw.last)/dt;sw.last=e.clientY;sw.t=e.timeStamp;sw.d=d<0?d:Math.min(12,d*.25);swipe(sw.d);const n=Math.min(9,-sw.d/11|0);if(n!=sw.n){if(n>(sw.n||0)&&!sw.far)K().feel('pkPull',n/9);sw.n=n}
  const far=sw.d<-FAR;if(far!=sw.far){sw.far=far;K().feel(far?'pkArm':'tick')}});
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,e=>{if(!sw||e.pointerId!=sw.id)return;const {el,g,d,v}=sw,ok=n=='pointerup'&&el.isConnected&&able()&&!early()&&(d<-FAR&&v<.3||d<-24&&v<-.35);
  if(n=='pointerup'&&Math.abs(d)<6){if(early()){sw=null;press('auto');return}K().toast('Swipe your cards up to fold')}el.classList.remove('sw');
  if(ok){swipe(d-150,1);M.swiped=1;sw=null;setTimeout(()=>{if(on=='pk'&&able()&&!early())press(mine()?'fold':'auto');else if(on)again()},130)}
  else{swipe(0);sw=null;setTimeout(()=>g.remove(),200)}});
// Someone who still has cards can swipe them away: on their turn that folds, before it they check or fold when it comes.
const pot=T=>T.over?T.over.total:D.pot(T)-T.seats.reduce((t,s)=>t+s.bet,0);
const early=()=>{const T=cur();return !!(T&&(net()?X().auto:T.auto)&&!mine()&&!T.over)},able=()=>{const T=cur(),me=seatMe();return !!T&&live(T,me)&&(mine()||T.seats[me].stack>0)};
function menu(){const T=cur(),i=STAKES.findIndex(s=>s[1]==T.bb),row=(k,l,n='')=>`<button type="button" class="glass" data-m="${k}"><b>${l}</b>${n?`<small>${n}</small>`:''}</button>`,w=K().sheet('',{title:`${STAKES[i]?.[0]||''} table`,cls:'mn'});
  const draw=()=>{w.querySelector('.body').innerHTML=`<p class="note">Blinds ${num(T.bb/2)} and ${num(T.bb)}.</p><div class="of-n2">${net()?row('ask','Invite friends'):''}${row('wallet','Get credits',num(chips()))}${row('shop','Customize')}${row('help','How to play')}${row('leave','Leave the table')}</div>`};draw();
  w.addEventListener('click',e=>{const k=e.target.closest('[data-m]')?.dataset.m;if(!k)return;K().closeTop();press(k)})}
function press(k){FX.tap();if(k=='menu')return menu();if(k=='back')return back();if(k=='wallet')return wallet();if(k=='shop')return X2().shop();if(k=='claim')return claim();
  if(k=='help'){const h=HELP[on];K().sheet(`<div class="rules">${typeof h=='string'?h:h()}</div>`,{title:GAMES[on].name});return}
  pkPress(k);save();again()}
document.addEventListener('click',e=>{const h=e.target.closest?.('#vPuzzles [data-cards]');if(h)return h.dataset.cards=='wallet'?wallet():open(h.dataset.cards);
  if(!on)return;const b=e.target.closest?.('#vPuzzles [data-c]');if(b&&!b.disabled)press(b.dataset.c)});
document.addEventListener('input',e=>{if(e.target.id!='pkR'||!mine())return;const T=cur(),o=D.options(T),v=round(+e.target.value),was=Math.round(at(o)*24);if(v==raising)return;raising=v;const x=at(o),r=e.target.parentNode;
  if(v>=o.to)K().feel('pkTop');else if(Math.round(x*24)!=was)K().feel('pkSlide',x);$('pkN').textContent=short(v);$('pkGo').setAttribute('aria-label',goLabel(T));r.style.setProperty('--at',x)});
// Cards already on the table when it is opened just lie there.
function open(id){on=id;raising=0;FX.open();
  // Blackjack was here until 3.48. A bet that was still on its table goes back.
  if('bj' in M){const B=M.bj;if(B&&B.phase!='over')add(B.hands.reduce((t,h)=>t+h.bet,0));delete M.bj;delete M.bet;save()}
  if(net())X().look();window.RU.show('puzzles')}
function quit(){on='';FX.clear();X2().wear(false);clearTimeout(tm);X()?.quiet()}
function back(){if(!on)return false;K().feel('close');K().face(-1);quit();window.PUZ.render(true);return true}
// The two tiles on the Games page
function hub(){if(!S().cards)return '';const gift=canDaily()||canRefill(),tile=(k,i,l,cls='')=>`<button type="button" class="tool${cls}" data-cards="${k}">${svg(i)}<span>${l}</span></button>`;
  return `<div class="tools ways two">${tile('pk',GAMES.pk.icon,'Poker')}${tile('wallet',COIN,gift?`Get ${canDaily()?DAILY:REFILL} free`:num(chips()),gift?' gift':'')}</div>`}
window.CARDS={get on(){return !!on},open,render,back,quit,hub,earn,PIP,fresh:()=>({chips:chips(),chday:S().chday,ck:S().ck,ckown:S().ckown,ckn:S().ckn}),get table(){return M},
  // For tables.js, which draws the tables with friends with the same pieces.
  ui:{table:cur,speed(v){if(v!=null){M.fast=v;save()}return M.fast||0},STAKES,LEAST,wide,dimPad,chips,add,num,btn,off,seg,against,purse,felt,turnPad,broke,sure,left,again,bot,who,net,held:()=>sw||held&&Date.now()-held<1500,on:()=>on=='pk',
    calm(){raising=0},switchTo(v){M.vs=v;save()}}};
})();
