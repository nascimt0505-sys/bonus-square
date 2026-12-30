/* The rules of Texas hold'em. No page code, so it runs in Node too (tools/check-cards.mjs).
   A card is a number from 0 to 51: the rank is c%13 (0 is a two, 12 an ace) and the suit c/13. Tables are plain objects, so they can be saved. */
(function(root){
'use strict';
const RANKS=['2','3','4','5','6','7','8','9','10','J','Q','K','A'],ONE=['two','three','four','five','six','seven','eight','nine','ten','jack','queen','king','ace'],MANY=ONE.map(n=>n=='six'?'sixes':n+'s'),SUITS=['spades','hearts','diamonds','clubs'];
const rank=c=>c%13,suit=c=>c/13|0,label=c=>ONE[rank(c)]+' of '+SUITS[suit(c)];
// Real chance, not the repeatable kind the puzzles use. Numbers that would favour the low cards are thrown away.
const box=new Uint32Array(256);let at=256;
function int(n){const top=4294967296-4294967296%n;let v;do{if(at>255){root.crypto.getRandomValues(box);at=0}v=box[at++]}while(v>=top);return v%n}
function shuffled(packs=1){const d=Array.from({length:52*packs},(_,i)=>i%52);for(let i=d.length-1;i>0;i--){const j=int(i+1);[d[i],d[j]]=[d[j],d[i]]}return d}

/* ---------- poker hands ----------
   best() gives any five to seven cards a number; the higher one wins, and equal ones share. */
const HANDS=['High card','Pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'];
function run(m){for(let h=12;h>3;h--)if((m>>h-4&31)==31)return h;return (m&4111)==4111?3:-1}// 4111 is an ace and two to five
function best(cards){const n=Array(13).fill(0),s=[0,0,0,0],by=[0,0,0,0];let m=0;for(const c of cards){const r=c%13,u=c/13|0;n[r]++;s[u]++;by[u]|=1<<r;m|=1<<r}
  const pack=(k,l)=>{let v=k;for(let i=0;i<5;i++)v=v*13+(l[i]??0);return v},f=s.findIndex(x=>x>4);
  if(f>=0){const h=run(by[f]);if(h>=0)return pack(8,[h])}
  const four=n.lastIndexOf(4),high=(skip,k)=>{const l=[];for(let r=12;r>=0&&l.length<k;r--)if(n[r]&&!skip.includes(r))l.push(r);return l};
  if(four>=0)return pack(7,[four,...high([four],1)]);
  const tr=[],pr=[];for(let r=12;r>=0;r--){if(n[r]==3)tr.push(r);else if(n[r]==2)pr.push(r)}
  if(tr.length&&(tr.length>1||pr.length))return pack(6,[tr[0],Math.max(tr[1]??-1,pr[0]??-1)]);
  if(f>=0){const l=[];for(let r=12;l.length<5;r--)if(by[f]>>r&1)l.push(r);return pack(5,l)}
  const h=run(m);if(h>=0)return pack(4,[h]);
  if(tr.length)return pack(3,[tr[0],...high(tr,2)]);
  if(pr.length>1)return pack(2,[pr[0],pr[1],...high(pr.slice(0,2),1)]);
  if(pr.length)return pack(1,[pr[0],...high(pr,3)]);
  return pack(0,high([],5))}
const kind=v=>Math.floor(v/371293);// 13 to the fifth
function name(v){const k=kind(v),a=Math.floor(v/28561)%13,b=Math.floor(v/2197)%13;
  return [`${ONE[a]} high`,`a pair of ${MANY[a]}`,`two pair, ${MANY[a]} and ${MANY[b]}`,`three ${MANY[a]}`,`a straight to the ${ONE[a]}`,`a flush, ${ONE[a]} high`,`a full house, ${MANY[a]} and ${MANY[b]}`,`four ${MANY[a]}`,a==12?'a royal flush':`a straight flush to the ${ONE[a]}`][k]}
// What two cards are called before the others come
const pairName=([a,b])=>rank(a)==rank(b)?name(best([a,b])):[a,b].sort((x,y)=>rank(y)-rank(x)).map(c=>ONE[rank(c)]).join(' and ')+(suit(a)==suit(b)?', same suit':'');

/* ---------- a poker table ----------
   seats[0] is you. bet is what someone put in this round of betting, put in the whole hand. turn is -1 when nobody has to act: then step() goes on. */
const inHand=T=>T.seats.filter(s=>!s.fold);
function next(T,i,ok){for(let k=1;k<=T.seats.length;k++){const j=(i+k)%T.seats.length;if(ok(T.seats[j]))return j}return -1}
function pay(T,s,n){n=Math.min(n,s.stack);s.stack-=n;s.bet+=n;s.put+=n;return n}
const pot=T=>T.seats.reduce((t,s)=>t+s.put,0);
function table(names,bb,buy,mine){return {v:1,bb,buy,btn:int(names.length),n:0,over:null,turn:-1,seats:names.map((n,i)=>({name:n,stack:i?buy:mine,c:[],bet:0,put:0,fold:true,say:''}))}}
// n computer players picked at random, none of them in taken
const bots=(n,taken=[])=>{const l=BOTS.map(b=>b.name).filter(b=>!taken.includes(b)),o=[];while(o.length<n&&l.length)o.push(l.splice(int(l.length),1)[0]);return o};
// The big blind for what someone brings: 50 to 100 of them make up the amount, and half of one is always a whole number.
const STEPS=[2,4,6,...[1,10,100,1e3,1e4,1e5,1e6].flatMap(x=>[10*x,20*x,30*x,50*x])],blinds=buy=>STEPS.reduce((a,x)=>x*50<=buy?x:a,STEPS[0]);
/* A tournament is a table with tour set: everyone starts with the same chips, the blinds go up every few hands, and whoever has nothing left is out.
   place says where someone finished. The chips are not credits: only the places are worth something, see PAYS. */
const TOUR={chips:1500,hands:6,blinds:[20,30,50,80,120,200,300,500,800,1200,2000,3000]},PAYS=[.65,.35];
const level=n=>TOUR.blinds[Math.min(TOUR.blinds.length-1,Math.floor(n/TOUR.hands))];
function tour(names,fee){const T=table(names,TOUR.blinds[0],TOUR.chips,TOUR.chips);T.tour={fee};return T}
const prize=(T,place)=>Math.round(T.tour.fee*T.seats.length*(PAYS[place-1]||0));
// After a hand: who is out. Of two who go out together, the one who had more left to lose finishes higher.
function fall(T){const l=T.seats.filter(s=>!s.stack&&!s.place).sort((a,b)=>b.put-a.put),up=T.seats.filter(s=>s.stack);l.forEach((s,i)=>s.place=up.length+1+i);if(up.length==1)up[0].place=1}
// A seat with out set gets no cards. A computer player who is broke gets up, and somebody else sits down.
function deal(T,deck=shuffled()){if(T.tour){T.bb=level(T.n);T.seats.forEach(s=>s.out=s.stack?0:1)}
  T.seats.forEach((s,i)=>{let say='';if(!T.tour&&(T.net?s.bot:i)&&s.stack<T.bb){s.name=bots(1,T.seats.map(x=>x.name))[0]||s.name;s.stack=T.buy;say='Sits down'}
    Object.assign(s,{c:[],bet:0,put:0,fold:!!s.out,acted:false,say,w:1})});
  const here=s=>!s.out;T.n++;T.deck=deck;T.board=[];T.street=0;T.over=null;T.raises=0;T.btn=next(T,T.btn,here);
  for(let r=0;r<2;r++)for(let k=1;k<=T.seats.length;k++){const s=T.seats[(T.btn+k)%T.seats.length];if(!s.out)s.c.push(deck.pop())}
  const two=T.seats.filter(here).length==2,sb=two?T.btn:next(T,T.btn,here),bb=next(T,sb,here);
  pay(T,T.seats[sb],T.bb/2);pay(T,T.seats[bb],T.bb);T.seats[sb].say='Blind '+T.seats[sb].bet.toLocaleString();T.seats[bb].say='Blind '+T.seats[bb].bet.toLocaleString();T.cur=T.bb;T.min=T.bb;pass(T,bb)}
const waits=T=>s=>!s.fold&&s.stack>0&&(!s.acted||s.bet<T.cur);
function pass(T,from){if(inHand(T).length<2){T.turn=-1;return}const j=next(T,from,waits(T));
  // Someone who has nobody left to bet against doesn't have to act, once they have matched the bet.
  T.turn=j>=0&&T.seats[j].bet>=T.cur&&inHand(T).filter(s=>s.stack>0).length<2?-1:j}
// What the player to act may do. from and to are what their bet would become, not what they add.
function options(T){const s=T.seats[T.turn],top=s.bet+s.stack,call=Math.min(s.stack,T.cur-s.bet),others=inHand(T).some(o=>o!=s&&o.stack>0);
  return {call,raise:!s.acted&&top>T.cur&&others,from:Math.min(top,T.cur+T.min),to:top}}
function act(T,k,to){const i=T.turn,s=T.seats[i],o=options(T);
  if(k=='fold'){s.fold=true;s.say='Fold'}
  else if(k=='raise'&&o.raise){to=Math.max(o.from,Math.min(o.to,Math.round(to)));const by=to-T.cur,first=T.cur==0;pay(T,s,to-s.bet);
    // An all-in smaller than a full raise has to be matched, but doesn't let people who already acted raise again.
    if(by>=T.min){T.min=by;T.seats.forEach(x=>{if(x!=s)x.acted=false})}T.cur=to;T.raises++;s.say=s.stack?(first?'Bet ':'Raise ')+to.toLocaleString():'All in'}
  else{const n=pay(T,s,o.call);s.say=!n?'Check':s.stack?'Call '+n.toLocaleString():'All in'}
  // How many of all starting hands someone would still be here with, which is what the computer players go by.
  if(!T.street)s.w=Math.min(s.w||1,k=='raise'?T.raises>1?.07:.24:o.call?T.raises>1?.09:T.raises?.26:.5:1);
  s.acted=true;pass(T,i)}
// Goes on when a round of betting is over: the next cards, or the end of the hand.
function step(T){if(T.over||T.turn>=0)return;
  if(inHand(T).length<2||T.street==3)return finish(T);
  T.street++;T.seats.forEach(s=>{s.bet=0;s.acted=false;if(!s.fold&&s.stack)s.say=''});T.cur=0;T.min=T.bb;T.raises=0;
  for(let i=0;i<(T.street==1?3:1);i++)T.board.push(T.deck.pop());pass(T,T.btn)}
// Shares out what everyone put in. Someone who is all in can only win as much from each player as they put in themselves.
// Only someone who left the table can have folded with the highest bet, and what they put in stays.
function finish(T){const l=inHand(T),shown=l.length>1,won=T.seats.map(()=>0),puts=T.seats.map(s=>s.put).sort((a,b)=>b-a);let back=0;
  const top=T.seats.find(s=>s.put==puts[0]&&!s.fold);if(top&&puts[0]>puts[1]){back=puts[0]-puts[1];top.put-=back;top.stack+=back}
  const total=pot(T),val=T.seats.map(s=>s.fold||!shown?0:best([...s.c,...T.board]));
  let from=0;for(const cap of [...new Set(l.map(s=>s.put))].sort((a,b)=>a-b)){const last=cap==Math.max(...l.map(s=>s.put)),part=T.seats.reduce((t,s)=>t+Math.max(0,Math.min(s.put,last?Infinity:cap)-from),0);
    const can=T.seats.map((s,i)=>i).filter(i=>!T.seats[i].fold&&T.seats[i].put>=cap),b=Math.max(...can.map(i=>val[i])),w=can.filter(i=>val[i]==b).sort((x,y)=>(x-T.btn-1+9*T.seats.length)%T.seats.length-(y-T.btn-1+9*T.seats.length)%T.seats.length);
    w.forEach((i,k)=>won[i]+=Math.floor(part/w.length)+(k<part%w.length?1:0));from=cap}
  won.forEach((n,i)=>{const s=T.seats[i];s.stack+=n;s.bet=0;s.say=n?'Wins '+n.toLocaleString():s.fold?s.say:shown?HANDS[kind(val[i])]:''});
  T.over={won,shown,total,val};T.turn=-1;T.deck=[];if(T.tour)fall(T)}

/* ---------- the computer players ----------
   They see only their own two cards and the table. Before the table cards they go by how good their two cards are among all pairs of cards;
   after that they play the hand out many times against cards the others would likely have come this far with.
   play and raise: the share of hands they call or raise with at a table of nine. bluff: how often they bet with nothing. calls: how much too easily they call. */
const BOTS=[['Pip','fern','#5fd6a0',.34,.09,.04,.06,'Likes to see the cards. Comes along with almost anything.'],['Robin','blue','#5ab8ff',.15,.09,.04,-.03,'Careful. Waits for good cards and gives up without them.'],['Max','prof','#a98bff',.21,.17,.17,0,'Bluffs. A big bet from Max can mean nothing at all.'],
  ['Rusty','rusty','#ff9d5c',.2,.12,.11,0,'Sly. Raises when you least expect it.'],['Bruno','bruno','#c98d5a',.29,.08,.02,.1,'Stubborn. Hardly ever folds, so don\'t bother bluffing.'],['Lily','lily','#9ddc62',.19,.13,.08,0,'Plays a bit of everything, and plays it well.'],
  ['Waddle','waddle','#7f93c4',.1,.07,.02,-.04,'Folds nearly every hand. If Waddle raises, look out.'],['Peep','peep','#ffdc4d',.23,.07,.03,-.08,'Easily scared. Big bets send Peep away.'],['Widget','widget','#b4c0cf',.18,.14,.07,-.01,'Works out the chances before every move.'],
  ['Ace','ace','#ffbf86',.28,.22,.14,.02,'Loves to raise, with or without the cards.'],['Truffle','truffle','#ff9dbb',.31,.11,.05,.07,'Here for fun. Calls a lot and hopes for luck.'],['Kit','kit','#ffc65c',.22,.15,.12,-.02,'Quick to grab a pot that nobody seems to want.']]
  .map(([name,art,col,play,raise,bluff,calls,about])=>({name,art,col,play,raise,bluff,calls,about}));
const PLAIN={play:.2,raise:.12,bluff:.07,calls:0};
// Where two cards stand among all 1,326 pairs of cards: 0 is a pair of aces, close to 1 is a seven and a two. Points as in Bill Chen's formula.
let ranks=null;const spot=(a,b)=>{const x=Math.max(rank(a),rank(b)),y=Math.min(rank(a),rank(b));return x*26+y*2+(suit(a)==suit(b)?1:0)};
function good(a,b){if(!ranks){const by=new Map(),pts=(x,y,same)=>{const v=[1,1.5,2,2.5,3,3.5,4,4.5,5,6,7,8,10][x],g=x-y-1;if(x==y)return Math.max(5,v*2)+x/100;return v+(same?2:0)-(g<1?0:g<2?1:g<3?2:g<4?4:5)+(g<2&&x<10?1:0)+x/100+y/1000};
    for(let i=0;i<52;i++)for(let j=0;j<i;j++){const k=spot(i,j),o=by.get(k);if(o)o.n++;else{const x=Math.max(i%13,j%13),y=Math.min(i%13,j%13);by.set(k,{n:1,p:pts(x,y,k&1)})}}
    let t=0;ranks=[];for(const [k,o] of [...by].sort((p,q)=>q[1].p-p[1].p)){ranks[k]=t/1326;t+=o.n}}
  return ranks[spot(a,b)]}
// How often these two cards win. rivals is a number, or for each rival the share of hands they would have come this far with.
function odds(mine,board,rivals,n=260){const wide=typeof rivals=='number'?Array(rivals).fill(1):rivals,used=new Set([...mine,...board]),rest=[];for(let c=0;c<52;c++)if(!used.has(c))rest.push(c);let w=0;
  for(let t=0;t<n;t++){let k=0;const draw=()=>{const j=k+(Math.random()*(rest.length-k)|0);[rest[k],rest[j]]=[rest[j],rest[k]];return rest[k++]};
    const hands=wide.map(x=>{let a=draw(),b=draw();for(let y=0;x<1&&y<9&&good(a,b)>x;y++){k-=2;a=draw();b=draw()}return [a,b]}),b=board.slice();while(b.length<5)b.push(draw());
    const me=best([...mine,...b]);let same=1,lost=false;for(const h of hands){const v=best([...h,...b]);if(v>me){lost=true;break}if(v==me)same++}if(!lost)w+=1/same}return w/n}
// How often two cards end up as each kind of hand.
function ends(mine,board,n=2000){const used=new Set([...mine,...board]),rest=[],o=Array(9).fill(0);for(let c=0;c<52;c++)if(!used.has(c))rest.push(c);const need=5-board.length,runs=need?n:1;
  for(let t=0;t<runs;t++){for(let k=0;k<need;k++){const j=k+(Math.random()*(rest.length-k)|0);[rest[k],rest[j]]=[rest[j],rest[k]]}o[kind(best([...mine,...board,...rest.slice(0,need)]))]+=1/runs}return o}
function think(T){const i=T.turn,s=T.seats[i],q=BOTS.find(b=>b.name==s.name)||PLAIN,o=options(T),r=Math.random,p=pot(T),all=s.bet+s.stack,deep=all/T.bb;
  const to=x=>{const h=T.bb/2,v=Math.max(o.from,Math.round(x/h)*h);return ['raise',v>all*.75?o.to:v]},quit=o.call?['fold']:['call'],big=o.call>=s.stack*.4;
  if(!T.street){const g=good(...s.c),n=T.seats.filter(x=>!x.out).length,after=T.seats.filter((x,j)=>j!=i&&!x.fold&&!x.acted).length;
    // Fewer players, or fewer still to come, make more hands worth playing.
    const room=1+(9-n)*.13+(after<4?(4-after)*.12:0),limps=T.seats.filter(x=>!x.fold&&x.bet==T.bb).length-1;
    if(deep<9)return g<(T.raises?.1:.17)*room?o.raise?['raise',o.to]:['call']:!o.call||o.call<=T.bb/2&&!T.raises&&g<.6?['call']:quit;
    if(!T.raises){if(o.raise&&(g<q.raise*room||after<3&&limps<1&&r()<q.bluff))return r()<.88?to(T.bb*(2.2+r()*1.1+Math.max(0,limps))):['call'];
      return !o.call||g<q.play*room+(o.call<T.bb?.15:0)?['call']:quit}
    if(T.raises<2&&!big){if(o.raise&&(g<.025+q.raise*.2||g<.3&&r()<q.bluff*.25))return to(T.cur*(2.6+r()*.7)+Math.max(0,p-T.cur*2)*.4);
      const dear=o.call/T.bb;return g<(q.play*.62+q.calls*.5)*Math.sqrt(room)*(dear>6?.45:dear>4?.75:1)+(o.call/(p+o.call)<.24?.16:0)?['call']:quit}
    if(g<.012&&o.raise)return to(T.cur*2.4);return g<(big?.035:.055)+Math.max(0,q.calls)*.25+(o.call/(p+o.call)<.2?.08:0)?['call']:quit}
  const foes=T.seats.filter((x,j)=>j!=i&&!x.fold),n=foes.length,e=odds(s.c,T.board,foes.map(x=>x.w||1),200)+(r()-.5)*.06,fair=1/(n+1),value=fair+(1-fair)*.24,rich=x=>T.cur+(p+o.call)*x;
  if(!o.call){if(o.raise&&(e>value&&r()<.72||r()<q.bluff*2/(n+1)))return to(rich(e>.8?[.5,.66,.75][r()*3|0]:[.33,.5,.6][r()*3|0]));return ['call']}
  // Someone who bets big rarely has nothing, so a big bet makes the same cards worth less.
  const size=o.call/Math.max(p-o.call,1),x=e-Math.min(.12,.12*size)-(T.raises>1?.07:0)+q.calls,price=o.call/(p+o.call);
  if(o.raise&&!big&&T.raises<3&&(x>.74&&r()<.6||x>.88||T.raises<2&&r()<q.bluff*.3/n)){const m=to(rich(.6+r()*.25));if(m[1]<o.to||x>.8)return m}
  if(big)return x>Math.max(price+.05,.5)?['call']:quit;
  return x>price+.03&&(T.street<3||x>fair*.6)?['call']:quit}

root.DECK={RANKS,HANDS,rank,suit,label,int,shuffled,best,kind,name,pairName,BOTS,bots,good,table,blinds,tour,TOUR,PAYS,prize,level,deal,options,act,step,think,pot,odds,ends};
})(typeof window=='undefined'?globalThis:window);
