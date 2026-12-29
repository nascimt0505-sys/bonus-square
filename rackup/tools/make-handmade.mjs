// Checks handmade.mjs, lays out the Word Trails boards and writes web/puzhand.js. Usage: node make-handmade.mjs
// A Word Trails board that is already in web/puzhand.js stays as it is, and so do its words: people's progress is a list of the words they found.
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
// Four letters in a square have two slanted lines between them, and only one of the two may be used on a board. That way no two trails ever cross.
// slant gives each square of four a number, or -1 for a straight line.
const slant=(a,b)=>{const d=Math.abs(a-b);return d==1||d==W?-1:Math.min(a,b)-(d==W-1?1:0)};
const tangled=words=>{const s=new Set();return words.some(([,q])=>q.some((b,i)=>{const k=i?slant(q[i-1],b):-1;if(k<0)return false;if(s.has(k))return true;s.add(k)}))};
// Lays a board out for exactly these words: first the one that names the theme, from one side to the other, then the rest around it.
function layout(clue,span,set,r,rounds){const mix=a=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  for(let t=0;t<rounds;t++){const used=new Int8Array(N),cut=new Int8Array(N),tall=span.length>=H&&r()<.35,p=[],out=[];let n=0,steps=0;
    const free=(i,j)=>{const k=slant(i,j);return !used[j]&&(k<0||!cut[k])},mark=(i,j,v)=>{const k=slant(i,j);if(k>=0)cut[k]=v},from=i=>mix(near[i].filter(j=>free(i,j)));
    const walk=(i,k)=>{if(steps++>3000)return false;used[i]=1;p.push(i);if(k==span.length-1){if(tall?i>=N-W:i%W==W-1)return true}
      else for(const j of from(i))if((tall?H-1-(j/W|0):W-1-j%W)<=span.length-2-k){mark(i,j,1);if(walk(j,k+1))return true;mark(i,j,0)}used[i]=0;p.pop();return false};
    if(!walk(tall?r()*W|0:(1+(r()*(H-2)|0))*W,0))continue;
    // The letters that are left fall apart into islands. Each has to be the size of some of the words together.
    const groups=()=>{const seen=new Int8Array(N),o=[];for(let i=0;i<N;i++)if(!used[i]&&!seen[i]){let c=0;const q=[i];seen[i]=1;while(q.length){const a=q.pop();c++;for(const b of near[a])if(!seen[b]&&free(a,b)){seen[b]=1;q.push(b)}}o.push(c)}return o};
    const sums=l=>l.reduce((s,w)=>new Set([...s,...[...s].map(x=>x+w.length)]),new Set([0]));
    const fill=rest=>{if(!rest.length)return true;if(n++>600)return false;const S=sums(rest);if(groups().some(c=>!S.has(c)))return false;
      let at=-1,few=9;for(let i=0;i<N;i++)if(!used[i]){const c=near[i].filter(j=>free(i,j)).length;if(c<few){few=c;at=i}}
      for(const w of mix(rest.slice()))for(const rev of mix([0,1])){const q=[];let tries=0;
        const go=(i,k)=>{used[i]=1;q.push(i);if(k==w.length-1){out.push([w,rev?q.slice().reverse():q.slice()]);if(fill(rest.filter(x=>x!=w)))return true;out.pop();tries++}
          else for(const j of from(i)){if(tries>14||n>600)break;mark(i,j,1);if(go(j,k+1))return true;mark(i,j,0)}used[i]=0;q.pop();return false};
        if(go(at,0))return true}
      return false};
    if(fill(set)){const g=Array(N),all=[[span.toLowerCase(),p],...out.sort((a,b)=>a[0]<b[0]?-1:1)];all.forEach(([w,q])=>q.forEach((i,k)=>g[i]=w[k]));if(g.some(c=>!c)||tangled(all))throw Error('board '+clue);return [clue,g.join(''),all]}}
  return null}
// which words fill the board exactly?
function board(clue,span,pool,seed,old){const r=rng(seed);if(old){if(!tangled(old[2]))return old;return layout(clue,span,old[2].slice(1).map(x=>x[0]),r,40000)}
  const left=N-span.length,sets=[],pick=(i,s,l)=>{if(s==left){sets.push(l);return}if(s>left||i==pool.length)return;pick(i+1,s+pool[i].length,[...l,pool[i]]);pick(i+1,s,l)};pick(0,0,[]);
  for(let k=0;k<60&&sets.length;k++){const b=layout(clue,span,sets.splice(r()*sets.length|0,1)[0],r,700);if(b)return b}return null}
globalThis.window={};await import(new URL('puzhand.js',web));const made=new Map(window.PUZHAND.trails.map(t=>[t[0]+t[2][0][0],t]));
const T=lines(trails).map((l,i)=>{const [c,s,w]=l.split('; '),pool=w.split(' ');if(pool.some(x=>x.length<4||x.length>11)||new Set(pool).size!=pool.length)bad.push('trail words '+i);const b=board(c,s,pool,1000+i,made.get(c+s.toLowerCase()));if(!b)bad.push('trail '+i+' '+s);return b});
if(bad.length){console.error(bad.join('\n'));process.exit(1)}
fs.writeFileSync(new URL('puzhand.js',web),'/* Made by tools/make-handmade.mjs from tools/handmade.mjs. */\nwindow.PUZHAND='+JSON.stringify({fours:F,trails:T,cross:X,midi:M,big:B})+';\n');
console.log(F.length,T.length,X.length,M.length,B.length,T.map(t=>t[2].length).join());
console.log('Not in the word list, so check the spelling:',phrases.join(' '));
