// Checks handmade.mjs, lays out the Word Trails boards and writes web/puzhand.js. Usage: node make-handmade.mjs
// Each board has its own seed, so adding to the ends of the lists leaves the earlier ones as they were.
import fs from 'node:fs';
import {fours,trails,cross,midi,big} from './handmade.mjs';
import {clues} from './clues.mjs';
const web=new URL('../web/',import.meta.url),valid=new Set(fs.readFileSync(new URL('words.js',web),'utf8').match(/"([^"]+)"/)[1].split(' '));
const lines=t=>t.trim().split('\n'),bad=[];
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

const F=lines(fours).map((l,i)=>{const g=l.split(' | ').map(x=>{const [t,w]=x.split(': ');return [t,w.split(', ')]}),all=g.flatMap(x=>x[1]);
  if(g.length!=4||g.some(x=>x[1].length!=4)||new Set(all).size!=16)bad.push('fours '+i);return g});

const clue=new Map();lines(clues).forEach(l=>{const k=l.indexOf(': '),w=l.slice(0,k),c=l.slice(k+2);if(k<1||clue.has(w)||new RegExp('\\b'+w+'\\b','i').test(c))bad.push('clue '+l);clue.set(w,c)});
const phrases=[];
const grid=(name,Z,loose)=>(l,i)=>{const [g,a,d]=l.split('; '),rows=g.split(' '),run=r=>r.split('#').filter(w=>w.length>1);
  const down=[...Array(Z).keys()].flatMap(c=>run(rows.map(r=>r[c]).join(''))),across=rows.flatMap(run),all=[...across,...down],A=a?a.split(' / '):across.map(w=>clue.get(w)),D=d?d.split(' / '):down.map(w=>clue.get(w));
  if(rows.length!=Z||rows.some(r=>r.length!=Z)||A.length!=across.length||D.length!=down.length||[...A,...D].some(c=>!c)||new Set(all).size!=all.length||all.some(w=>!valid.has(w)&&!loose))bad.push(`${name} ${i} ${across.length}/${A.length} ${down.length}/${D.length} ${all.filter(w=>!valid.has(w)||!clue.has(w)&&!a)}`);
  if(loose)phrases.push(...all.filter(w=>!valid.has(w)));
  if(process.env.SHOW)console.log(i,across.map((w,k)=>w+' = '+A[k]).join('; '),'||',down.map((w,k)=>w+' = '+D[k]).join('; '));return [rows.join(''),A,D]};
const X=lines(cross).map(grid('cross',5)),M=lines(midi).map(grid('midi',9));
const B=lines(big).map((l,i)=>{const k=l.indexOf(': '),rows=l.slice(k+2).split(' ');// the long answers are phrases, so they aren't in the word list
  if(rows.join('')!=[...rows.join('')].reverse().map((c,j)=>c=='#'?'#':rows.join('')[j]).join(''))bad.push('sunday shape '+i);
  return [...grid('sunday',15,true)(rows.join(' '),i),l.slice(0,k)]});

const W=6,H=8,N=W*H,near=Array.from({length:N},(_,i)=>{const o=[];for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const a=i%W+x,b=(i/W|0)+y;if((x||y)&&a>=0&&b>=0&&a<W&&b<H)o.push(b*W+a)}return o});
const crosses=p=>{const s=new Set();for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],dx=b%W-a%W,dy=(b/W|0)-(a/W|0);if(dx&&dy){const k=[a+dx,a+dy*W].sort((x,y)=>x-y).join();if(s.has(k))return true;s.add(k)}}return false};
function board(clue,span,pool,seed){const r=rng(seed),mix=a=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  for(let t=0;t<20000;t++){const used=new Int8Array(N),tall=span.length>=H&&r()<.35,p=[];
    // the crossing word: from one side to the other
    const ends=i=>tall?i>=N-W:i%W==W-1;let steps=0;
    const walk=(i,k)=>{if(steps++>3000)return false;used[i]=1;p.push(i);if(k==span.length-1){if(ends(i)&&!crosses(p))return true}else for(const n of mix(near[i].slice()))if(!used[n]&&(tall?H-1-(n/W|0):W-1-n%W)<=span.length-2-k&&walk(n,k+1))return true;used[i]=0;p.pop();return false};
    if(!walk(tall?r()*W|0:(1+(r()*(H-2)|0))*W,0))continue;
    // which words fill the rest exactly?
    const left=N-span.length,words=mix(pool.slice()),sets=[];const pick=(i,s,l)=>{if(s==left){sets.push(l);return}if(s>left||i==words.length||sets.length>8)return;pick(i+1,s+words[i].length,[...l,words[i]]);pick(i+1,s,l)};pick(0,0,[]);if(!sets.length)return null;
    const set=sets[r()*sets.length|0],out=[];let n=0;
    const groups=()=>{const seen=new Int8Array(N),o=[];for(let i=0;i<N;i++)if(!used[i]&&!seen[i]){let c=0;const q=[i];seen[i]=1;while(q.length){const a=q.pop();c++;for(const b of near[a])if(!used[b]&&!seen[b]){seen[b]=1;q.push(b)}}o.push(c)}return o};
    const sums=l=>l.reduce((s,w)=>new Set([...s,...[...s].map(x=>x+w.length)]),new Set([0]));
    const fill=rest=>{if(!rest.length)return true;if(n++>1500)return false;const S=sums(rest);if(groups().some(c=>!S.has(c)))return false;
      let at=-1,few=9;for(let i=0;i<N;i++)if(!used[i]){const c=near[i].filter(j=>!used[j]).length;if(c<few){few=c;at=i}}
      for(const w of mix(rest.slice()))for(const rev of mix([0,1])){const q=[];let tries=0;const go=(i,k)=>{used[i]=1;q.push(i);if(k==w.length-1){if(!crosses(q)){const path=rev?q.slice().reverse():q.slice();out.push([w,path]);if(fill(rest.filter(x=>x!=w)))return true;out.pop();if(++tries>14){used[i]=0;q.pop();return false}}}else for(const j of mix(near[i].slice()))if(!used[j]&&tries<=14&&n<=1500&&go(j,k+1))return true;used[i]=0;q.pop();return false};if(go(at,0))return true}
      return false};
    if(fill(set)){const g=Array(N);[[span.toLowerCase(),p],...out].forEach(([w,q])=>q.forEach((i,k)=>g[i]=w[k]));if(g.some(c=>!c))throw Error('hole');return [clue,g.join(''),[[span.toLowerCase(),p],...out.sort((a,b)=>a[0]<b[0]?-1:1)]]}}
  return null}
const T=lines(trails).map((l,i)=>{const [c,s,w]=l.split('; '),pool=w.split(' ');if(pool.some(x=>x.length<4||x.length>11)||new Set(pool).size!=pool.length)bad.push('trail words '+i);const b=board(c,s,pool,1000+i);if(!b)bad.push('trail '+i+' '+s);return b});
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
fs.writeFileSync(new URL('puzhand.js',web),'/* Made by tools/make-handmade.mjs from tools/handmade.mjs. */\nwindow.PUZHAND='+JSON.stringify({fours:F,trails:T,cross:X,midi:M,big:B})+';\n');
console.log(F.length,T.length,X.length,M.length,B.length,T.map(t=>t[2].length).join());
console.log('Not in the word list, so check the spelling:',phrases.join(' '));
