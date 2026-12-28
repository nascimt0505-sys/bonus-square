// Makes web/rackdata.js: seven letters a day for the Daily Rack, with the most points they can make and the words that make it.
// Usage: node tools/make-racks.mjs. About half the racks hold a seven-letter word, so nobody can count on one being there.
// Running it again with other settings changes which rack falls on which day: once people are playing, only add to the end.
import fs from 'node:fs';
const web=new URL('../web/',import.meta.url),read=(f,re)=>fs.readFileSync(new URL(f,web),'utf8').match(re)[1];
const words=read('words.js',/"([^"]+)"/).split(' '),lv=Buffer.from(read('levels.js',/"([^"]+)"/),'base64');
const NO=/(nigg|fuck|shit|cunt|bitch|whore|slut|rape|rapi|dyke|fag|spic\b|kike|wog|coon|tits|titty|boob|penis|vagin|porn|anal\b|anus|arse|semen|sperm|orgasm|nude|erotic|nazi|negro|gypsy|retard|cripple|slave|suicid|murder|incest|molest|bastard|damn|piss|crap|wank|dildo|pussy|cock|dick|prick|queer|homo\b|lynch|massacre|genocid|abort|heroin|cocaine|lesbian|pubic|genital|condom|sex)/;
const V={a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10},pts=w=>[...w].reduce((t,c)=>t+V[c],0);
const level=i=>lv[i>>2]>>(i%4)*2&3,known=new Set(words.filter((w,i)=>level(i)==2&&!NO.test(w)));
let seed=20261228;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const key=w=>[...w].sort().join(''),by=new Map();for(const w of words)if(w.length>1&&w.length<8){const k=key(w);by.has(k)?by.get(k).push(w):by.set(k,[w])}
// Every word the letters can make, best first.
const all=r=>{const s=[...r].sort(),seen=new Set(),out=[];for(let m=1;m<128;m++){const k=s.filter((_,i)=>m>>i&1).join('');if(seen.has(k))continue;seen.add(k);out.push(...by.get(k)||[])}return out.map(w=>[w,pts(w)]).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length)};
const BAG='E12A9I9O8N6R6T6L4S4U4D4G3B2C2M2P2F2H2V2W2Y2K1J1X1Q1Z1'.replace(/(\D)(\d+)/g,(_,c,n)=>c.repeat(+n)).toLowerCase();
const racks=[],used=new Set(),sevens=mix([...known].filter(w=>w.length==7&&!w.endsWith('s')&&!w.endsWith('ed')&&!w.endsWith('ing')&&!(w.endsWith('er')&&known.has(w.slice(0,-1)))));
let full=false;const next=()=>full=rnd()<.5;
while(racks.length<366){const r=full?sevens.pop():mix([...BAG]).slice(0,7).join(''),k=key(r);if(used.has(k)||/(.)\1\1/.test(k))continue;
  const l=all(r);if(!l.length)continue;const max=l[0][1],top=l.filter(x=>x[1]==max).map(x=>x[0]),best=top.filter(w=>known.has(w));
  // The answer has to be a word people know, there have to be plenty of others, and a rack without a seven has to have a good long one.
  if(!best.length||l.some(([w])=>NO.test(w)&&known.has(w))||l.filter(([w])=>known.has(w)).length<12||!full&&(best[0].length<5||max<10))continue;
  let m;do m=mix([...r]).join('');while(by.get(k)?.includes(m)||NO.test(m));used.add(k);racks.push([m,max,[...best,...top.filter(w=>!best.includes(w))].join(' ')]);next()}
fs.writeFileSync(new URL('rackdata.js',web),'/* Made by tools/make-racks.mjs: letters, the most points, the words that make it. */\nwindow.RACKDATA='+JSON.stringify(racks)+';\n');
console.log(racks.length,racks.filter(r=>r[2].split(' ')[0].length==7).length,racks.slice(0,30).map(r=>r.join(' ')).join('\n'));
