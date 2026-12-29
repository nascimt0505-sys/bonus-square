/* Card games: blackjack, and poker against a table of computer players, played with free credits. The rules are in deck.js; this draws the tables and takes turns.
   It borrows the Games page: puzzles.js hands over to it while a table is open. Loaded before app.js, so everything from there is looked up when needed.
   Credits (set.chips) and the last day the daily ones were taken (set.chday) travel with the settings, so they follow an account. An open table stays on this phone. */
(function(){
'use strict';
const D=window.DECK,K=()=>window.RU.kit,S=()=>window.RU.set,$=id=>document.getElementById(id),num=n=>n.toLocaleString();
const DAILY=500,PUZZLE=100,REFILL=200,LOW=50;
const STAKES=[['Small',10,500],['Medium',50,2500],['Big',200,10000]],LEAST=100;// name, big blind, credits you sit down with
const SIZES=[4,6,9];// players at a table, with you
const KEY='ru-cards';let M={v:1,bj:null,bet:50,pk:null};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v==1)M=d}catch(_){}
let on='',raising=0,tip='',tm=0,seen=new Set();

/* ---------- credits ---------- */
const chips=()=>Math.max(0,Math.round(S().chips)||0),today=()=>window.PUZ.today();
function save(){try{localStorage.setItem(KEY,JSON.stringify(M))}catch(_){}}
function add(n){if(!n)return;S().chips=Math.min(1e9,chips()+n);K().saveSet();window.ACCT?.touch(12000)}
const canDaily=()=>S().chday!=today();
const atTable=()=>(M.pk?M.pk.seats[0].stack+(M.pk.over?0:M.pk.seats[0].put):0)+(M.bj&&M.bj.phase!='over'?1:0),canRefill=()=>!canDaily()&&chips()<LOW&&atTable()<LOW&&!(M.bj&&M.bj.phase!='over');
function claim(){if(canDaily()){S().chday=today();add(DAILY);K().feel('earn');K().toast(`+${DAILY} credits`)}else if(canRefill()){add(REFILL);K().feel('add');K().toast(`+${REFILL} credits`)}again()}
// For a puzzle of today that was just solved. Returns how many credits it gave.
function earn(){if(!S().cards)return 0;add(PUZZLE);return PUZZLE}
function wallet(){const w=K().sheet('',{title:'Credits'}),draw=()=>{w.querySelector('.body').innerHTML=`<div class="cw"><b class="cw-n">${num(chips())}</b>${M.pk?`<p class="note">and ${num(M.pk.seats[0].stack)} at the poker table</p>`:''}
    <button type="button" class="big pri" data-cw${canDaily()||canRefill()?'':' disabled'}>${canDaily()?`Get today's ${DAILY}`:canRefill()?`Get ${REFILL} to keep playing`:'More tomorrow'}</button>
    <ul><li><b>${DAILY}</b> free credits every day</li><li><b>${PUZZLE}</b> for each of today's puzzles you solve</li><li><b>${REFILL}</b> whenever you run out</li></ul>
    <p class="note">Credits are just for fun. They can't be bought, sold or swapped for anything.</p></div>`};draw();
  w.addEventListener('click',e=>{if(e.target.closest('[data-cw]')){claim();draw()}})}

/* ---------- drawing ---------- */
const PIP=['M12 2.500C8.500 6.500 4 9.300 4 13.400a4.100 4.100 0 0 0 7 3c-.2 2.200-1 3.900-2.400 5.100h6.800c-1.400-1.200-2.200-2.900-2.400-5.100a4.100 4.100 0 0 0 7-3c0-4.100-4.500-6.900-8-10.900z','M12 21C6 16 3 12.600 3 8.900a4.900 4.900 0 0 1 9-2.700 4.900 4.900 0 0 1 9 2.700C21 12.600 18 16 12 21z','M12 2l7.500 10L12 22 4.500 12z','M12 2.500a4.300 4.300 0 0 1 3.600 6.650 4.300 4.300 0 1 1-2.500 7.100c.2 2.350.9 4.050 2.300 5.250H8.600c1.400-1.200 2.100-2.900 2.300-5.250a4.300 4.300 0 1 1-2.500-7.100A4.300 4.300 0 0 1 12 2.500z'];
const suitSVG=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PIP[s]}"/></svg>`;
let nth=0;
// at names the place on the table, so a card only moves in the first time it is seen there.
function card(c,at,cls=''){const id=at+(c==null?'?':''),fresh=!seen.has(id);seen.add(id);const a=fresh?` new" style="--n:${nth++}`:'';
  return c==null?`<span class="cd back${a}" role="img" aria-label="A card face down"><i></i></span>`:`<span class="cd${D.suit(c)%3?' red':''} ${cls}${a}" role="img" aria-label="${D.label(c)}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}</span>`}
const slot='<span class="cd none"></span>';
const btn=(k,l,cls='glass',more='')=>`<button type="button" class="${cls}" data-c="${k}"${more}>${l}</button>`,off=x=>x?'':' disabled';
const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const COIN='<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4"/>';
const GAMES={bj:{name:'Blackjack',icon:'<rect x="4" y="6" width="10" height="14" rx="2"/><path d="M9 4.500l8.500-1a2 2 0 0 1 2.200 1.700l1.100 9.500a2 2 0 0 1-1.700 2.200l-1.600.2M7 16l2-5.500 2 5.500M7.700 14.300h2.600"/>'},
  pk:{name:'Poker',icon:'<path d="M12 3C9 6.800 4.500 9.200 4.500 13a3.800 3.800 0 0 0 6.700 2.500c-.1 2.200-.9 3.900-2.400 5h6.400c-1.500-1.100-2.300-2.800-2.400-5A3.800 3.800 0 0 0 19.500 13C19.500 9.200 15 6.800 12 3z"/>'}};

/* ---------- blackjack ---------- */
const CHIPS=[10,50,100,500];
function bjHTML(){const B=M.bj,over=B?.phase=='over',tot=c=>{const v=D.value(c);return `${v.t}${v.soft&&v.t<21?'<small> or '+(v.t-10)+'</small>':''}`};
  if(!B)return `<div class="cd-t"><div class="cd-d"><div class="cd-l">${card(null,'x0')}${card(null,'x1')}</div></div><p class="cd-say">Get closer to 21 than the dealer<small>Pick your bet to start</small></p></div>`;
  const hide=B.phase=='play',WORD={bj:'Blackjack',win:'Wins',push:'Tie',lose:'Loses'};
  return `<div class="cd-t${B.hands.length>2?' many':''}"><div class="cd-d"><span class="cd-k">Dealer <b>${hide?D.value([B.d[0]]).t:tot(B.d)}</b></span><div class="cd-l">${B.d.map((c,i)=>card(hide&&i==1?null:c,'d'+i)).join('')}</div></div>
    <p class="cd-say" aria-live="polite">${over?bjSay(B):B.phase=='dealer'?'The dealer draws':tip||'&nbsp;'}</p>
    <div class="cd-hs">${B.hands.map((h,i)=>`<div class="cd-h${hide&&i==B.at&&B.hands.length>1?' at':''}${over&&h.r=='lose'?' lost':''}"><div class="cd-l${h.c.length>4?' tight':''}">${h.c.map((c,j)=>card(c,`h${i}.${h.c.length>2||B.hands.length<2?j:j+'s'+B.hands.length}`)).join('')}</div>
      <span class="cd-k"><b>${tot(h.c)}</b> · ${over&&B.hands.length>1?WORD[h.r]:'Bet '+num(h.bet)}</span></div>`).join('')}</div></div>`}
function bjSay(B){const n=num(Math.abs(B.net)),one=B.hands.length==1,h=B.hands[0],d=D.value(B.d).t;
  if(B.net>0)return one&&h.r=='bj'?`Blackjack! You win ${n}`:`You win ${n}${d>21?'<small>The dealer went over 21</small>':''}`;
  if(!B.net)return one?'A tie. You get your bet back':'You break even';
  return `You lose ${n}${B.hands.every(x=>D.value(x.c).t>21)?'<small>Over 21</small>':d==21&&B.d.length==2?'<small>The dealer has blackjack</small>':''}`}
function bjPad(){const B=M.bj,c=chips();if(B&&B.phase!='over'){const can=k=>off(D.bjCan(B,k,c)),mine=B.phase=='play';
    return `<div class="cd-2">${btn('hit','Hit','glass',off(mine))}${btn('stand','Stand','glass',off(mine))}</div><div class="cd-3">${btn('double','Double','glass',can('double'))}${btn('split','Split','glass',can('split'))}${btn('tip','Help','glass',off(mine))}</div>`}
  if(c<10)return broke();const b=Math.min(M.bet,c);
  return `<div class="cd-b"><span>Your bet</span><b>${num(b)}</b>${btn('clear','Clear','link',off(b))}</div><div class="cd-4">${CHIPS.map(n=>btn('+'+n,`<span>${n}</span>`,'pchip c'+n,` aria-label="Add ${n} to your bet"${off(b+n<=c)}`)).join('')}</div>${btn('deal',b?B?'Deal again':'Deal':'Add chips to bet','big pri',off(b>=10))}`}
const broke=()=>`<div class="cd-out"><p>${canDaily()?'Your free credits for today are waiting.':canRefill()?'You are out of credits. Here are some more.':'Not enough credits for this one.'}</p>${canDaily()||canRefill()?btn('claim',`Get ${canDaily()?DAILY:REFILL} credits`,'big pri'):btn('wallet','How to get more','big glass')}</div>`;
function settle(){const B=M.bj;if(B.phase!='over'||B.paid)return;B.paid=1;add(B.pay);
  K().feel(B.net>0?B.hands[0].r=='bj'||B.net>=500?'big':'found':B.net?'off':'pass',4);if(B.hands.some(h=>h.r=='bj'))K().confetti(['#ffc93d','#ffffff','#7fcf9b'])}
function bjPress(k){const B=M.bj;tip='';
  if(k[0]=='+'){M.bet=Math.min(chips(),Math.min(M.bet,chips())+ +k.slice(1));K().feel('tick')}
  else if(k=='clear'){M.bet=0;K().feel('del')}
  else if(k=='deal'){if(B&&B.phase!='over')return;const b=M.bet=Math.min(M.bet,chips());if(b<10)return;add(-b);seen=new Set();M.bj=D.bjDeal(b);K().feel('lay',{n:4});settle()}
  else if(!B||B.phase!='play')return;
  else if(k=='tip'){const t=D.bjTip(B,chips());tip={hit:'Best move: Hit',stand:'Best move: Stand',double:'Best move: Double',split:'Best move: Split'}[t];K().feel('on')}
  else if(['hit','stand','double','split'].includes(k)&&D.bjCan(B,k,chips())){const cost=D.bjPlay(B,k);add(-cost);if(k=='stand')K().feel('pass');else K().feel('lay',{n:1});settle()}}

/* ---------- poker ---------- */
const bot=n=>D.BOTS.find(b=>b.name==n)||D.BOTS[0],seg=(k,list,now)=>`<span class="seg" role="group">${list.map(([v,l])=>`<button type="button" data-c="${k}${v}" aria-pressed="${v==now}">${l}</button>`).join('')}</span>`;
// The poker page shows the table on this phone, or one with friends (tables.js).
const net=()=>M.vs=='net',X=()=>window.TABLES,cur=()=>net()?X().T:M.pk,seatMe=()=>net()?X().me:0,mine=()=>{const T=cur();return !!T&&T.turn==seatMe()};
const against=()=>`<div class="pk-o"><span>Play with</span>${seg('vs',[['cpu','Computer'],['net','Friends']],net()?'net':'cpu')}</div>`;
function pkHTML(){if(net())return X().html();const T=M.pk;if(T)return felt(T,0);const size=M.size||9;return `<div class="pk-0"><h2>Texas hold'em</h2><p class="note">Pick a table and how much to bring. You can leave with what you have at any time.</p>
    ${against()}<div class="pk-o"><span>Players</span>${seg('size',SIZES.map(n=>[n,n]),size)}</div><div class="pk-o"><span>Speed</span>${seg('fast',[[0,'Normal'],[1,'Fast']],M.fast?1:0)}</div>
    ${STAKES.map(([n,bb,buy],i)=>{const c=chips(),ok=c>=buy||!i&&c>=LEAST;return `<button type="button" class="glass pk-s" data-c="sit${i}"${off(ok)}><span><b>${n} table</b><small>Blinds ${num(bb/2)} and ${num(bb)}</small></span><span class="pk-v">${num(ok?Math.min(buy,c):buy)}</span></button>`}).join('')}${chips()<LEAST?broke():''}</div>`}
// How many of the others sit on the left, across the top and on the right. They go around clockwise, starting on your left.
const AROUND=[[0,0,0],[0,1,0],[1,0,1],[1,1,1],[1,2,1],[2,1,2],[2,2,2],[2,3,2],[3,2,3]];
const SHORT={'Three of a kind':'3 of a kind','Four of a kind':'4 of a kind'},dealer='<i class="pk-d" title="Dealer">D</i>';
// The table as the player in seat me sees it. Cards nobody may see are null.
function felt(T,me){const n=T.seats.length,o=T.over,my=T.seats[me],dealt=T.n>0&&!!T.board;
  const seat=i=>{const s=T.seats[i],b=s.hum?{art:s.card?.a,e:s.card?.e||'',col:K().PAL[(s.card?.c||0)%K().PAL.length]}:bot(s.name),show=o?.shown&&!s.fold,k=(i-me+n)%n;
    return `<button type="button" class="pk-p${s.fold&&dealt||s.gone?' fold':''}${T.turn==i?' at':''}${o?.won[i]?' won':''}" data-c="who${i}" style="order:${k}"><span class="pk-f">${show?`<span class="cd-l">${s.c.map((c,j)=>card(c,`p${i}.${j}`)).join('')}</span>`:K().avHTML(s.name,b.col,b.e||'','',b.art)+(dealt&&!s.fold?'<i class="pk-h"></i>':'')}${T.btn==i&&dealt?dealer:''}</span>
      <b>${K().esc(s.name)}</b><span class="pk-c">${num(s.stack)}</span><small>${T.turn==i?'Thinking':s.away&&s.fold?'Away':SHORT[s.say]||s.say||'&nbsp;'}</small></button>`};
  const [l,t]=AROUND[n-1],at=[...Array(n-1)].map((_,k)=>(me+1+k)%n).map(seat),now=dealt&&!my.fold&&my.c[0]!=null?T.board.length?D.name(D.best([...my.c,...T.board])):D.pairName(my.c):'';
  return `<div class="cd-t pk n${n}${raising&&T.turn==me?' up':''}"><div class="pk-t"><div class="pk-lf">${at.slice(0,l).reverse().join('')}</div><div class="pk-tp">${at.slice(l,l+t).join('')}</div><div class="pk-rt">${at.slice(l+t).join('')}</div>
      <div class="pk-m"><span class="cd-k">${o||!dealt?'&nbsp;':`Pot <b>${num(D.pot(T))}</b>`}</span><div class="cd-l">${[0,1,2,3,4].map(i=>T.board?.[i]!=null?card(T.board[i],'b'+i):slot).join('')}</div>
        <p class="cd-say" aria-live="polite">${T.note||(o?pkSay(T,me):T.turn==me?D.options(T).call?`${num(D.options(T).call)} to call`:'Your turn':'&nbsp;')}</p></div></div>
    <div class="pk-me${my.fold&&dealt?' fold':''}${T.turn==me?' at':''}${o?.won[me]?' won':''}"><div class="cd-l">${my.c.length?my.c.map((c,j)=>card(c,'m'+j)).join(''):slot+slot}</div>
      <div class="pk-i"><b>You${T.btn==me&&dealt?dealer:''}</b><span class="pk-c">${num(my.stack)}</span><small>${my.fold&&my.c.length?'You folded':now?now[0].toUpperCase()+now.slice(1):''}</small>${my.say&&!my.fold&&!o?`<small>${my.say}</small>`:''}</div></div></div>`}
function pkSay(T,me){const {won,shown,val}=T.over,w=won.map((n,i)=>n?i:-1).filter(i=>i>=0),i=w[0];
  if(w.length>1)return w.map(j=>`${j!=me?K().esc(T.seats[j].name):'You'}: ${num(won[j])}`).join(', ')+`<small>The pot is shared</small>`;
  return `${i!=me?K().esc(T.seats[i].name)+' wins':'You win'} ${num(won[i])}<small>${shown?'With '+D.name(val[i]):'Everyone else folded'}</small>`}
const round=v=>{const T=cur(),o=D.options(T),h=T.bb/2;return Math.max(o.from,Math.min(o.to,v>=o.to?o.to:Math.round(v/h)*h))};
const goLabel=T=>raising>=D.options(T).to?`All in, ${num(raising)}`:`${T.cur?'Raise to':'Bet'} ${num(raising)}`;
function pkPad(){if(net())return X().pad();const T=M.pk;if(!T)return '';const me=T.seats[0];
  if(T.over)return me.stack<T.bb?`<p class="cd-n">You are out of credits at this table.</p>${btn('leave','Leave the table','big pri')}`:`<div class="cd-2 l">${btn('leave','Leave')}${btn('next','Next hand','pri')}</div>`;
  if(T.turn!=0)return `<div class="cd-3">${btn('leave','Leave')}${btn('speed','Faster','glass',` aria-pressed="${!!M.fast}"`)}${me.fold?btn('skip','Next hand','pri'):btn('auto','Check or fold','glass',` aria-pressed="${!!T.auto}"${off(me.stack)}`)}</div>`;
  return turnPad(T)}
function turnPad(T){const o=D.options(T),p=D.pot(T);
  if(raising&&o.raise){const to=x=>round(T.cur+(p+o.call)*x);return `<div class="pk-r"><input type="range" id="pkR" min="${o.from}" max="${o.to}" value="${raising}" aria-label="How much to bet"><div class="cd-4">${[['Least',o.from],['Half pot',to(.5)],['Pot',to(1)],['All in',o.to]].map(([l,v])=>btn('='+v,l)).join('')}</div></div>
    <div class="cd-2 l">${btn('noraise','Back')}${btn('raise',goLabel(T),'pri',' id="pkGo"')}</div>`}
  return `<div class="cd-3">${btn('fold','Fold')}${btn('call',o.call?`Call ${num(o.call)}`:'Check','pri')}${btn('up',T.cur?'Raise':'Bet','glass',off(o.raise))}</div>`}
function pkEnd(){const T=M.pk;if(!T.over||T.told)return;T.told=1;const w=T.over.won[0];K().feel(w?w>=T.bb*20?'big':'found':'pass',5);if(w&&T.over.shown&&D.kind(T.over.val[0])>5)K().confetti(['#ffc93d','#ffffff','#a98bff'])}
function deal(){const T=M.pk;seen=new Set();raising=0;D.deal(T);delete T.told;T.auto=0;K().feel('lay',{n:4})}
function sayMove(T,i){const s=T.seats[i].say;K().feel(s=='Fold'?'back':s=='Check'?'tick':'place',{})}
// Plays the rest of the hand at once, for someone who folded.
function skip(){const T=M.pk;for(let n=0;!T.over&&n<400;n++)T.turn<0?D.step(T):D.act(T,...D.think(T))}
const left=n=>K().toast(n?`You left with ${num(n)} credits`:'You left the table');
function leave(){const T=M.pk,me=T.seats[0],go=()=>{const n=me.stack;M.pk=null;raising=0;add(n);left(n)};
  if(T.over||me.fold)return go();sure(me,()=>{if(M.pk==T){go();save();again()}})}
function sure(me,yes){const w=K().sheet(`<p>You are in the middle of a hand. If you leave now you lose the ${num(me.put)} you put in the pot.</p><div class="cd-2">${btn('x','Stay')}${btn('y','Leave','pri')}</div>`,{title:'Leave the table?'});
  w.addEventListener('click',e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(!k)return;K().closeTop();if(k=='y')yes()})}
function who(s){const b=bot(s.name);K().sheet(`<div class="pk-w">${K().avHTML(b.name,b.col,'','',b.art)}<p>${b.about}</p></div>`,{title:b.name})}
// Someone who asked to check or fold ahead of time does so when it is their turn.
function ahead(){const T=M.pk;if(!T.auto||T.turn!=0||T.over)return;T.auto=0;D.act(T,D.options(T).call?'fold':'call');sayMove(T,0)}
const turnPress=new Set(['up','noraise','fold','call','raise']);
function pkPress(k){if(k.startsWith('vs')){M.vs=k.slice(2);raising=0;K().feel('tick');if(net())X().look();return}if(net()&&!turnPress.has(k)&&k[0]!='=')return X().press(k);const T=cur();
  if(k.startsWith('sit')){if(T)return;const [,bb,buy]=STAKES[+k[3]],n=Math.min(buy,chips());if(n<(+k[3]?buy:LEAST))return;add(-n);const P=M.pk=D.table(['You',...D.bots((M.size||9)-1)],bb,buy,n);
    P.seats.forEach((s,i)=>{if(i)s.stack=Math.round(buy*(.5+D.int(100)/80)/bb)*bb});return deal()}// they have been playing for a while
  if(k.startsWith('size')){M.size=+k.slice(4);return K().feel('tick')}
  if(k.startsWith('fast')){M.fast=+k.slice(4);return K().feel('tick')}
  if(!T)return;
  if(k=='speed'){M.fast=M.fast?0:1;return K().feel(M.fast?'on':'off')}
  if(k.startsWith('who'))return who(T.seats[+k.slice(3)]);
  if(k=='auto'){if(T.turn!=0&&!T.over){T.auto=T.auto?0:1;K().feel(T.auto?'on':'off')}return}
  if(k=='leave')return leave();
  if(k=='next'){if(T.over&&T.seats[0].stack>=T.bb)deal();return}
  if(k=='skip'){if(!T.seats[0].fold)return;skip();if(T.seats[0].stack>=T.bb)deal();return}
  if(!mine())return;const o=D.options(T);
  if(k=='up'){if(o.raise){raising=round(Math.max(o.from,T.cur+(T.cur?0:D.pot(T)/2)));K().feel('open')}}
  else if(k=='noraise'){raising=0;K().feel('close')}
  else if(k[0]=='='){raising=round(+k.slice(1));K().feel('tick')}
  else if(k=='fold'||k=='call'||k=='raise'&&raising){const to=raising;raising=0;if(net())return X().act(k,to);D.act(T,k,to);sayMove(T,0)}}

/* ---------- the open table ---------- */
const HELP={bj:`<p class="lead">Get closer to 21 than the dealer without going over.</p><ul><li>Number cards count as they are, picture cards are 10, and an ace is 1 or 11.</li><li><b>Hit</b> takes a card. <b>Stand</b> keeps what you have.</li><li><b>Double</b> doubles your bet for exactly one more card.</li><li><b>Split</b> turns two cards of the same value into two hands, each with its own bet.</li><li>The dealer draws up to 16 and stops at 17.</li><li>An ace with a 10 or a picture card is a blackjack and pays 3 to 2.</li><li>Not sure? <b>Help</b> tells you the best move.</li></ul>`,
  pk:()=>`<p class="lead">Make the best five cards from your two and the five on the table, or get everyone else to fold.</p><ul><li>There are four rounds of betting: before the table cards, after the first three, after the fourth, and after the fifth.</li><li><b>Check</b> passes without betting. <b>Call</b> matches the bet, <b>Raise</b> puts in more, and <b>Fold</b> gives up the hand.</li><li>Two players have to put in the blinds before each hand. <b>D</b> marks the dealer, and it moves on every time.</li><li><b>Check or fold</b> decides ahead of your turn: you check if that is free, and fold if not.</li><li>With friends, you have 30 seconds for each turn. Miss two and you sit out until you come back.</li><li>The computer players all play differently. Tap one to see how. They never see your cards.</li></ul><p class="mono lbl">Hands, best first</p><ol class="pk-l">${[...D.HANDS].reverse().map((n,i)=>`<li><span>${n}</span><span class="cd-l">${[[47,46,45,44,43],[11,24,37,50,3],[10,23,36,7,20],[25,22,19,16,13],[8,20,45,5,17],[6,19,32,37,1],[12,25,8,21,30],[9,22,38,17,2],[12,23,33,6,40]][i].map(c=>`<span class="cd${D.suit(c)%3?' red':''}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}</span>`).join('')}</span></li>`).join('')}</ol>`};
function render(el,enter){nth=0;const g=GAMES[on];
  el.innerHTML=`<div class="gtop pz-t"><button type="button" class="ib" data-c="back" aria-label="Back to games">${svg('<path d="M15 5l-7 7 7 7"/>')}</button><div class="ttl">${g.name}${on=='pk'&&cur()?`<small>${num(cur().bb/2)}/${num(cur().bb)}</small>`:''}</div><button type="button" class="ib cd-w" data-c="wallet" aria-label="${num(chips())} credits">${svg(COIN)}${num(chips())}</button><button type="button" class="ib" data-c="help" aria-label="How to play">?</button></div>
    <div class="pz-w cards g-${on}"><div class="pz-b">${on=='bj'?bjHTML():pkHTML()}</div><div class="pz-p">${on=='bj'?bjPad():pkPad()}</div></div>`;
  if(enter)scrollTo?.(0,0);arm()}
// What the dealer and the computer players do comes a moment later, so it can be followed.
function arm(){clearTimeout(tm);const T=M.pk,B=M.bj;let ms=0;
  if(on=='bj'&&B?.phase=='dealer')ms=B.d.length==2&&!seen.has('wait')?(seen.add('wait'),550):800;
  else if(on=='pk'&&!net()&&T&&!T.over&&T.turn!=0)ms=(T.turn>0?(650+Math.random()*450)*(T.seats.length>6?.62:T.seats.length>4?.8:1):T.board.length<5&&T.seats.filter(s=>!s.fold&&s.stack).length<2?1100:750)*(T.seats[0].fold?.55:1)*(M.fast?.4:1);
  if(ms)tm=setTimeout(go,ms)}
// Drawing the table again under a finger would lose the tap, so it waits until the finger is up.
let held=0;addEventListener('pointerdown',()=>held=Date.now());for(const e of ['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>held=0,30));
function go(){if(!on||$('vPuzzles').hidden)return;if(held&&Date.now()-held<1500){tm=setTimeout(go,60);return}
  if(on=='bj'){const n=M.bj.d.length;D.bjDealer(M.bj);if(M.bj.d.length>n)K().feel('lay',{n:1});settle()}
  else{const T=M.pk,i=T.turn;if(i>0){D.act(T,...D.think(T));sayMove(T,i)}else{const n=T.board.length;D.step(T);if(T.board.length>n)K().feel('lay',{n:T.board.length-n});pkEnd()}
    ahead()}
  save();again()}
function again(){if(!$('vPuzzles').hidden)window.PUZ.render()}
function press(k){if(k=='back')return back();if(k=='wallet')return wallet();if(k=='claim')return claim();
  if(k=='help'){const h=HELP[on];K().sheet(`<div class="rules">${typeof h=='string'?h:h()}</div>`,{title:GAMES[on].name});return}
  (on=='bj'?bjPress:pkPress)(k);save();again()}
document.addEventListener('click',e=>{const h=e.target.closest?.('#vPuzzles [data-cards]');if(h)return h.dataset.cards=='wallet'?wallet():open(h.dataset.cards);
  if(!on)return;const b=e.target.closest?.('#vPuzzles [data-c]');if(b&&!b.disabled)press(b.dataset.c)});
document.addEventListener('input',e=>{if(e.target.id!='pkR'||!mine())return;const v=round(+e.target.value);if(v!=raising)K().feel('hover');raising=v;$('pkGo').textContent=goLabel(cur())});
// Cards already on the table when it is opened just lie there.
function open(id){on=id;raising=0;tip='';seen=new Set(['wait']);const B=M.bj,T=M.pk;if(B){B.d.forEach((_,i)=>{seen.add('d'+i);seen.add('d'+i+'?')})}
  if(id=='pk'&&net())X().look();window.RU.show('puzzles')}
function quit(){on='';clearTimeout(tm);X()?.quiet()}
function back(){if(!on)return false;K().feel('close');K().face(-1);quit();window.PUZ.render(true);return true}
// The three tiles on the Games page
function hub(){if(!S().cards)return '';const gift=canDaily()||canRefill(),tile=(k,i,l,cls='')=>`<button type="button" class="tool${cls}" data-cards="${k}">${svg(i)}<span>${l}</span></button>`;
  return `<div class="tools ways">${tile('pk',GAMES.pk.icon,'Poker')}${tile('bj',GAMES.bj.icon,'Blackjack')}${tile('wallet',COIN,gift?`Get ${canDaily()?DAILY:REFILL} free`:num(chips()),gift?' gift':'')}</div>`}
window.CARDS={get on(){return !!on},open,render,back,quit,hub,earn,fresh:()=>({chips:chips(),chday:S().chday}),get table(){return M},
  // For tables.js, which draws the tables with friends with the same pieces.
  ui:{STAKES,LEAST,SIZES,chips,add,num,btn,off,seg,against,felt,turnPad,broke,sure,left,again,bot,who,sayMove,net,held:()=>held&&Date.now()-held<1500,on:()=>on=='pk',
    calm(){raising=0},clear(){seen=new Set()},switchTo(v){M.vs=v;save()}}};
})();
