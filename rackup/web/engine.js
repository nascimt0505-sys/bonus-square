/* The board game's rules: board, bag, scoring, and finding moves. No page code in here, so it can be tested and used by itself.
   A board is a string of 225 characters: "." is empty, "A" a tile, "a" a blank standing for that letter. Racks and the bag use A-Z and "?". */
(function(root){
'use strict';
const N=15,MID=112,RACK=7,BONUS=50;
const VAL={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
const COUNT='E12A9I9O8N6R6T6L4S4U4D4G3B2C2M2P2F2H2V2W2Y2K1J1X1Q1Z1?2';
const FULL=COUNT.replace(/(\D)(\d+)/g,(_,c,n)=>c.repeat(+n));
/* Our own layout of bonus squares. One corner is written out and mirrored eight ways. 3 = triple word, 2 = double word, t = triple letter, d = double letter. */
const BONUSES={'0,2':'3','1,1':'2','5,5':'2','2,7':'2','7,7':'2','3,3':'t','1,4':'t','3,6':'d','0,7':'d','2,5':'d','5,7':'d'};
const SQ=Array.from({length:225},(_,i)=>{const r=Math.min(i/N|0,14-(i/N|0)),c=Math.min(i%N,14-i%N);return BONUSES[Math.min(r,c)+','+Math.max(r,c)]||''});
const EMPTY='.'.repeat(225),isBlank=ch=>ch>='a'&&ch<='z',val=ch=>VAL[ch]||0;// a lower-case letter is a blank, worth nothing

function shuffle(s,rnd){const a=[...s];rnd=rnd||Math.random;for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a.join('')}
function deal(n,rnd){let bag=shuffle(FULL,rnd);const racks=[];for(let i=0;i<n;i++){racks.push(bag.slice(0,RACK));bag=bag.slice(RACK)}return {cells:EMPTY,bag,racks}}
// Takes the tiles used off a rack. Returns null if the rack doesn't hold them.
function without(rack,used){let r=rack;for(const ch of used){const c=isBlank(ch)?'?':ch,i=r.indexOf(c);if(i<0)return null;r=r.slice(0,i)+r.slice(i+1)}return r}
const put=(cells,tiles)=>{const a=[...cells];tiles.forEach(([i,ch])=>a[i]=ch);return a.join('')};

/* Reads a placement: tiles is [[square, letter], …]. Says why it can't be played, or gives the words it makes and the score.
   Whether they are real words is checked by the caller. */
function read(cells,tiles){
  if(!tiles.length)return {err:'none'};
  if(tiles.some(([i])=>cells[i]!='.'))return {err:'taken'};
  const rows=new Set(tiles.map(([i])=>i/N|0)),cols=new Set(tiles.map(([i])=>i%N));
  if(rows.size>1&&cols.size>1)return {err:'line'};
  const b=put(cells,tiles),mine=new Set(tiles.map(([i])=>i)),first=cells==EMPTY;
  const run=(i,step)=>{const pos=p=>step==1?p%N:p/N|0;let a=i;while(pos(a)>0&&b[a-step]!='.')a-=step;const out=[a];while(pos(a)<14&&b[a+step]!='.'){a+=step;out.push(a)}return out};
  const step=tiles.length>1?(rows.size==1?1:N):run(tiles[0][0],1).length>1?1:N,main=run(tiles[0][0],step);
  if(!tiles.every(([i])=>main.includes(i)))return {err:'gap'};
  if(first&&!mine.has(MID))return {err:'middle'};
  if(first&&tiles.length<2)return {err:'short'};
  const runs=[main,...tiles.map(([i])=>run(i,step==1?N:1))].filter(r=>r.length>1);
  if(!first&&runs.every(r=>r.every(i=>mine.has(i))))return {err:'touch'};
  const words=runs.map(r=>{let s=0,m=1;r.forEach(i=>{const q=mine.has(i)?SQ[i]:'';s+=val(b[i])*(q=='d'?2:q=='t'?3:1);if(q=='2'||q=='3')m*=+q});return {w:r.map(i=>b[i]).join('').toUpperCase(),s:s*m,cells:r}});
  const bingo=tiles.length==RACK;
  return {words,bingo,score:words.reduce((a,w)=>a+w.s,0)+(bingo?BONUS:0)}}

/* The word list as a tree of letters in flat arrays, built once from the sorted list. grade(i) says how common word i is. */
function tree(list,grade){const max=list.reduce((a,w)=>a+w.length,0)>>1,L=new Uint8Array(max),E=new Uint8Array(max),K=new Int32Array(max),X=new Int32Array(max);
  let n=1,prev='';const path=[0];// node 0 is the start; K = first child, X = next letter beside this one, E = 1 + grade when a word ends here
  for(let q=0;q<list.length;q++){const w=list[q];let k=0;while(k<prev.length&&prev[k]==w[k])k++;
    for(let d=k;d<w.length;d++){const p=path[d],me=n++;L[me]=w.charCodeAt(d)-97;if(d==k&&k<prev.length)X[path[d+1]]=me;else K[p]=me;path[d+1]=me}
    E[path[w.length]]=1+(grade?grade(q):0);prev=w;path.length=w.length+1}
  return {L:L.slice(0,n),E:E.slice(0,n),K:K.slice(0,n),X:X.slice(0,n)}}
const step=(T,node,l)=>{let c=T.K[node];while(c&&T.L[c]!=l)c=T.X[c];return c};
const has=(T,w)=>{let n=0;for(const ch of w.toLowerCase()){n=step(T,n,ch.charCodeAt(0)-97);if(!n)return false}return T.E[n]>0};

/* Every legal move, one line of the board at a time so a phone can draw between lines.
   Lines 0-14 are rows, 15-29 columns. allow(end) can leave out words a player shouldn't know. */
function* moves(T,cells,rack,allow){
  const ok=allow||(()=>true),cnt=new Int8Array(27);for(const ch of rack)cnt[ch=='?'?26:ch.charCodeAt(0)-65]++;
  const first=cells==EMPTY,V=Object.values(VAL);
  for(let line=0;line<30;line++){const down=line>14,at=p=>down?p*N+line-15:line*N+p,side=down?1:N,out=[];
    const row=[],blank=[],anchor=[],cross=[],cs=[];
    for(let p=0;p<N;p++){const i=at(p),ch=cells[i];row[p]=ch=='.'?-1:ch.toLowerCase().charCodeAt(0)-97;blank[p]=isBlank(ch)}
    for(let p=0;p<N;p++){const i=at(p);cross[p]=-1;cs[p]=0;anchor[p]=false;if(row[p]>=0)continue;
      const pos=down?i%N:i/N|0;let a=i,k=pos,up='',dn='';while(k>0&&cells[a-side]!='.'){a-=side;k--;up=cells[a]+up}a=i;k=pos;while(k<14&&cells[a+side]!='.'){a+=side;k++;dn+=cells[a]}
      if(up||dn){let m=0,n=0;for(const ch of up.toLowerCase()){n=step(T,n,ch.charCodeAt(0)-97);if(!n)break}
        if(n||!up)for(let c=T.K[n];c;c=T.X[c]){let z=c;for(const ch of dn.toLowerCase()){z=step(T,z,ch.charCodeAt(0)-97);if(!z)break}if(z&&T.E[z]&&ok(T.E[z]))m|=1<<T.L[c]}
        cross[p]=m;for(const ch of up+dn)cs[p]+=val(ch)}
      anchor[p]=first?i==MID:!!(up||dn||(p>0&&row[p-1]>=0)||(p<14&&row[p+1]>=0))}
    const used=[];// [place in line, letter, is blank]
    const finish=(end,start)=>{if(!used.length||(first&&used.length<2))return;let s=0,m=1,extra=0;const b={};used.forEach(u=>b[u[0]]=u);
      for(let p=start;p<end;p++){const u=b[p];if(!u){s+=blank[p]?0:V[row[p]];continue}
        const v=u[2]?0:V[u[1]],q=SQ[at(p)],lm=q=='d'?2:q=='t'?3:1,wm=q=='2'?2:q=='3'?3:1;s+=v*lm;m*=wm;if(cross[p]!=-1)extra+=(cs[p]+v*lm)*wm}
      out.push({tiles:used.map(u=>[at(u[0]),String.fromCharCode(u[1]+(u[2]?97:65))]),score:s*m+extra+(used.length==RACK?BONUS:0),n:end-start})};
    // Lays letters rightwards from place p. lim keeps the word from starting on an earlier anchor's ground, so nothing is found twice.
    const right=(p,node,start,hit)=>{if((p==N||row[p]<0)&&hit&&T.E[node]&&ok(T.E[node]))finish(p,start);if(p==N)return;
      if(row[p]>=0){const c=step(T,node,row[p]);if(c)right(p+1,c,start,true);return}
      for(let c=T.K[node];c;c=T.X[c]){const l=T.L[c];if(!(cross[p]>>l&1))continue;
        for(const z of [l,26]){if(!cnt[z])continue;cnt[z]--;used.push([p,l,z==26]);right(p+1,c,start,hit||anchor[p]);used.pop();cnt[z]++}}};
    let last=-1;
    for(let p=0;p<N;p++){if(!anchor[p])continue;
      // every start between the last anchor and this one, where the squares before p are empty and touch nothing
      if(p>0&&row[p-1]>=0){let s=p;while(s>0&&row[s-1]>=0)s--;right(s,0,s,false)}
      else for(let s=p;s>last&&(s==p||row[s]<0)&&p-s<RACK;s--){if(s>0&&row[s-1]>=0){break}right2(s,p)}
      last=p}
    function right2(s,p){const go=(q,node)=>{if(q==p)return right(p,node,s,false);
        for(let c=T.K[node];c;c=T.X[c]){const l=T.L[c];if(!(cross[q]>>l&1))continue;for(const z of [l,26]){if(!cnt[z])continue;cnt[z]--;used.push([q,l,z==26]);go(q+1,c);used.pop();cnt[z]++}}};go(s,0)}
    yield out}}

/* Computer players. What is left on the rack matters as much as the points, so the hard one counts that too. */
const KEEP={'?':22,S:7,E:3,R:2,A:1,N:1,T:1,I:0,L:0,D:0,O:-1,H:0,C:0,M:0,P:-1,G:-2,B:-2,K:-1,F:-2,Y:-1,X:2,Z:3,W:-4,J:-3,U:-3,V:-6,Q:-9};
function leave(rack){let s=0,v=0;const seen={};for(const ch of rack){s+=KEEP[ch];if(seen[ch])s-=3*seen[ch];seen[ch]=(seen[ch]||0)+1;if('AEIOU'.includes(ch))v++}
  const c=rack.length-v-(seen['?']||0);if(rack.length)s-=Math.max(0,Math.abs(v-c)-1)*2;if(seen.Q&&seen.U)s+=8;return s}
const LEVELS={easy:{know:e=>e==3},mid:{know:e=>e==3||e==2},hard:{know:e=>e!=4}};// grades: 0 rare, 1 known, 2 everyday, 3 never played by the computer (E is 1 more)
function choose(level,all,rack,bagSize,rnd){rnd=rnd||Math.random;if(!all.length)return null;
  if(level=='hard'){let best=null,bv=-1e9;for(const m of all){const left=without(rack,m.tiles.map(t=>t[1]).join(''));
      const v=m.score+(bagSize?leave(left):left?-[...left].reduce((a,c)=>a+val(c),0)*2:30);if(v>bv){bv=v;best=m}}return best}
  const s=all.slice().sort((a,b)=>a.score-b.score),top=s[s.length-1].score;
  // Easy likes short words of around a third of the best score; medium lands a little under the best.
  const aim=level=='easy'?top*(.25+rnd()*.3):top*(.62+rnd()*.3),fit=s.filter(m=>level!='easy'||m.n<=6),pool=fit.length?fit:s;
  const near=pool.slice().sort((a,b)=>Math.abs(a.score-aim)-Math.abs(b.score-aim)).slice(0,6);return near[rnd()*near.length|0]}
// Which tiles a stuck computer player swaps: it keeps the useful ones.
function swapPick(rack){return [...rack].sort((a,b)=>KEEP[b]-KEEP[a]).slice(2).join('')}

// Whether any word goes on from these letters.
const starts=(T,w)=>{let n=0;for(const ch of w.toLowerCase()){n=step(T,n,ch.charCodeAt(0)-97);if(!n)return false}return !!T.K[n]};
/* Sorts a rack into words it can spell by itself: long and well-known ones first, then more from what is left.
   Gives the words, each with the tiles it uses, and the tiles left over. */
function spell(T,rack){const memo=new Map(),abc=s=>[...s].sort().join('');
  const best=r=>{if(memo.has(r))return memo.get(r);const cnt=new Int8Array(27),found=new Map();for(const ch of r)cnt[ch=='?'?26:ch.charCodeAt(0)-65]++;
    const go=(node,w,t)=>{for(let c=T.K[node];c;c=T.X[c]){const l=T.L[c],ch=String.fromCharCode(l+65);
        for(const z of cnt[l]?[l]:[26]){if(!cnt[z])continue;cnt[z]--;const w2=w+ch,t2=t+(z==26?'?':ch),e=T.E[c];if(e&&e!=4&&w2.length>1&&!found.has(w2))found.set(w2,{w:w2,t:t2,e});go(c,w2,t2);cnt[z]++}}};
    go(0,'','');let top={v:0,words:[]};
    for(const x of found.values()){const v=2*x.w.length**2+[0,-30,3,8][x.e]-(x.t.includes('?')?4:0),rest=best(abc(without(r,x.t)));if(v+rest.v>top.v)top={v:v+rest.v,words:[x,...rest.words]}}
    memo.set(r,top);return top};
  const words=best(abc(rack)).words.slice().sort((a,b)=>b.w.length-a.w.length);return {words:words.map(({w,t})=>({w,t})),rest:abc(without(rack,words.map(x=>x.t).join('')))}}

/* Leftover tiles at the end. Everyone loses their own; whoever went out also gains what the others held. */
function leftovers(racks){const v=racks.map(r=>[...r].reduce((a,c)=>a+val(c),0)),sum=v.reduce((a,b)=>a+b,0),out=racks.findIndex(r=>!r.length);return v.map((x,i)=>i==out?sum:x?-x:0)}
const api={N,MID,RACK,VAL,FULL,SQ,EMPTY,isBlank,val,shuffle,deal,without,put,read,tree,has,moves,choose,swapPick,starts,spell,leftovers,LEVELS};
if(typeof module=='object')module.exports=api;else root.ENGINE=api;
})(typeof window=='object'?window:globalThis);
