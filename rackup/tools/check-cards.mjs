// Checks the rules in web/deck.js: hand values, blackjack payouts, and thousands of poker hands in which no credit may appear or vanish.
import '../web/deck.js';
import assert from 'node:assert/strict';
const D=globalThis.DECK,R=Object.fromEntries(D.RANKS.map((r,i)=>[r,i])),c=t=>t.split(' ').map(x=>'shdc'.indexOf(x.at(-1))*13+R[x.slice(0,-1)]);
const nm=t=>D.name(D.best(c(t))),order=['Ah Kd 9s 5c 3h 2d 7c','2h 2d 9s 5c 3h Kd 7c','2h 2d 9s 9c 3h Kd 7c','2h 2d 2s 9c 3h Kd 7c','Ah 2d 3s 4c 5h 9d 9c','6h 2d 3s 4c 5h 9d 9c','2h 9h 4h Kh 5h Ad Ac','2h 2d 2s 9c 9h 9d 7c','2h 2d 2s 2c 9h 9d 9c','Ah 2h 3h 4h 5h 9d 9c','Ah Kh Qh Jh 10h 9h 9c'];
order.map(t=>D.best(c(t))).forEach((v,i,l)=>i&&assert(v>l[i-1],order[i]));
assert.equal(nm(order.at(-1)),'a royal flush');assert.equal(nm(order[4]),'a straight to the five');assert.equal(nm(order[7]),'a full house, nines and twos');assert.equal(nm(order[2]),'two pair, nines and twos');
assert.equal(D.best(c('Ah Kd Qs Jc 9h 3d 2c')),D.best(c('Ad Kh Qc Js 9c 4d 2s')));// only five cards count
assert.equal(nm('Ah Ad Ks Kc 9h 9d 2c'),'two pair, aces and kings');assert(D.best(c('Ah Ad Ks Kc 9h 9d 2c'))>D.best(c('Ah Ad Ks Kc 8h 8d 2c')));
// every five-card hand, counted by kind, against the known numbers
const n=Array(9).fill(0);for(let a=0;a<52;a++)for(let b=a+1;b<52;b++)for(let d=b+1;d<52;d++)for(let e=d+1;e<52;e++)for(let f=e+1;f<52;f++)n[D.kind(D.best([a,b,d,e,f]))]++;
assert.deepEqual(n,[1302540,1098240,123552,54912,10200,5108,3744,624,40]);
/* blackjack: cards come off the end, so list them backwards. The order is you, dealer, you, dealer. */
const bj=(t,moves=[])=>{const B=D.bjDeal(10,c(t).reverse());let paid=10;for(const m of moves)paid+=D.bjPlay(B,m);while(B.phase=='dealer')D.bjDealer(B);return [B.net,B.pay-paid,B.hands.map(h=>h.r).join()]};
assert.deepEqual(bj('As 9h Kd 8c'),[15,15,'bj']);assert.deepEqual(bj('As Ah Kd Kc'),[0,0,'push']);assert.deepEqual(bj('9s Ah Kd Kc'),[-10,-10,'lose']);
assert.deepEqual(bj('9s 10h Kd 8c',['stand']),[10,10,'win']);assert.deepEqual(bj('9s 10h 7d 8c Kd',['hit']),[-10,-10,'lose']);assert.deepEqual(bj('6s 10h 5d 8c Kd',['double']),[20,20,'win']);
assert.deepEqual(bj('8s 10h 8d 7c 3d 10c 10d',['split','double','stand']),[30,30,'win,win']);
assert.deepEqual(bj('As 10h Ad 7c Kd 5c',['split']),[0,0,'win,lose']);// 21 after a split is not a blackjack, and aces get one card
let net=0;const N=100000;for(let i=0;i<N;i++){const B=D.bjDeal(10);while(B.phase=='play')D.bjPlay(B,D.bjTip(B,1e6));while(B.phase=='dealer')D.bjDealer(B);net+=B.net}
const edge=net/N/10;console.log('blackjack, playing by the tips:',(edge*100).toFixed(2)+'% a round');assert(edge>-.02&&edge<.01);
/* poker */
assert.equal(new Set(D.BOTS.map(b=>b.name)).size,12);assert.equal(D.good(...c('As Ah')),0);assert(D.good(...c('Ks Kh'))<.01);assert(D.good(...c('Ah Kh'))<.04);assert(D.good(...c('7h 2d'))>.9);
// Whole evenings at every size of table: no credit may appear or vanish, and the players have to play like people do.
for(const n of [2,4,6,9]){const by={};let hands=0,shows=0,allin=0,potSum=0,flops=0;const t0=Date.now(),N=n==9?700:350;let T;
  for(let h=0;h<N;h++){if(h%40==0){T=D.table([h%80?'You':'Max 2',...D.bots(n-1)],10,500,[500,1500,170][h/40%3]);T.seats[0].out=0}
    if(T.seats[0].stack<10)T.seats[0].stack=500;D.deal(T);assert.equal(new Set(T.seats.map(s=>s.name)).size,n);
    const sum=T.seats.reduce((t,s)=>t+s.stack+s.put,0),was=T.seats.map(s=>s.stack+s.put),did=T.seats.map(()=>0);let k=0,shoved=0;hands++;
    while(!T.over){assert(++k<300);if(T.turn<0){D.step(T);if(T.board.length==3)flops++;continue}const o=D.options(T),i=T.turn,pre=!T.street;assert(o.call>=0&&o.from<=o.to);
      const m=i||h%2?D.think(T):[['fold'],['call'],['call'],o.raise?['raise',o.from+D.int(o.to-o.from+1)]:['call']][D.int(4)];assert(!i||m[0]!='fold'||o.call);assert(m[0]!='raise'||o.raise&&m[1]>=o.from&&m[1]<=o.to);
      if(pre&&(m[0]=='raise'||m[0]=='call'&&o.call))did[i]=Math.max(did[i],m[0]=='raise'?2:1);D.act(T,...m);if(i&&!T.seats[i].stack)shoved=1}
    allin+=shoved;potSum+=T.over.total;if(T.over.shown){shows++;assert.equal(T.board.length,5)}
    assert.equal(T.seats.reduce((t,s)=>t+s.stack,0),sum);assert(T.seats.every(s=>s.stack>=0&&Number.isInteger(s.stack)));
    T.seats.forEach((s,i)=>{if(!i)return;const b=by[s.name]??=[0,0,0,0];b[0]++;b[1]+=did[i]>0;b[2]+=did[i]>1;b[3]+=s.stack-was[i]})}
  const pc=x=>Math.round(x*100)+'%',all=Object.values(by).reduce((a,b)=>a.map((x,i)=>x+b[i]),[0,0,0,0]);
  console.log(`poker, ${n} players: plays ${pc(all[1]/all[0])}, raises ${pc(all[2]/all[0])}, table cards ${pc(flops/hands)}, shown ${pc(shows/hands)}, a bot all in ${pc(allin/hands)}, pot ${(potSum/hands/10).toFixed(1)} blinds, ${Date.now()-t0} ms`);
  if(n==9)console.log(Object.entries(by).map(([k,b])=>`${k} ${pc(b[1]/b[0])}/${pc(b[2]/b[0])} ${(b[3]/b[0]/10).toFixed(2)}`).join(', '));
  assert(allin/hands<.2)}
// a seat with nobody in it gets no cards and is passed over
for(let h=0;h<200;h++){const T=D.table(['A','B','C','E','F'],10,500,500);T.net=1;T.seats[1].out=T.seats[3].out=1;T.btn=h%5;D.deal(T);assert(!T.seats[1].c.length&&!T.seats[3].c.length&&T.seats[0].c.length==2);
  while(!T.over){assert(T.turn!=1&&T.turn!=3);T.turn<0?D.step(T):D.act(T,...D.think(T))}assert.deepEqual([T.seats[1].stack,T.seats[3].stack],[500,500])}
const names=['You','Pip','Robin','Max'];
// side pots: the short stack can only win what it matched
{const T=D.table(names,10,500,30);T.btn=2;T.seats.forEach((s,i)=>s.stack=[30,100,300,300][i]);
  // the button moves to Max (3), so cards go to You, Pip, Robin, Max
  D.deal(T,c('As Ks 7d 2c Ad Kd 8d 3c 4h 9h Jc 5c Qh').reverse());assert.equal(T.turn,2);// after the blinds (You small, Pip big)
  D.act(T,'raise',300);D.act(T,'call');D.act(T,'call');D.act(T,'call');while(!T.over)D.step(T);
  assert.deepEqual(T.seats.map(s=>s.stack),[120,210,400,0])}
console.log('all good');
