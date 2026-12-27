// Makes web/puzdata.js: the answers for the word puzzles, in a fixed shuffled order, one per day.
// Usage: npm pack wordlist-english, unpack it, then: node make-puzzles.mjs <path to package/>
// Running it again with other settings changes which puzzle falls on which day, so only add to the ends of the lists once people are playing.
import fs from 'node:fs';
const src=process.argv[2],web=new URL('../web/',import.meta.url),read=n=>JSON.parse(fs.readFileSync(`${src}/${n}.json`));
const valid=new Set(fs.readFileSync(new URL('words.js',web),'utf8').match(/"([^"]+)"/)[1].split(' '));
const NO=/(nigg|fuck|shit|cunt|bitch|whore|slut|rape|rapi|dyke|fag|spic\b|kike|wog|coon|tits|titty|boob|penis|vagin|porn|anal\b|anus|arse|semen|sperm|orgasm|nude|erotic|nazi|negro|gypsy|retard|cripple|slave|suicid|murder|incest|molest|bastard|damn|piss|crap|wank|dildo|pussy|cock|dick|prick|queer|homo\b|lynch|massacre|genocid|abort|heroin|cocaine|lesbian|pubic|genital|condom|sex)/;
const tier=(...ns)=>new Set(ns.flatMap(n=>[...read('english-words-'+n),...read('american-words-'+n),...read('canadian-words-'+n)]).filter(w=>/^[a-z]+$/.test(w)&&valid.has(w)&&!NO.test(w)));
const easy=tier(10,20,35),known=tier(10,20,35,40,50);
let seed=20261227;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=w=>[...new Set(w)].sort().join('');

// Hidden Word: common five-letter words, without plain plurals and past tenses.
const five=mix([...easy].filter(w=>w.length==5&&!(w.endsWith('s')&&!w.endsWith('ss')&&(valid.has(w.slice(0,-1))||valid.has(w.slice(0,-2))))&&!(w.endsWith('ed')&&valid.has(w.slice(0,-2)))&&!(w.endsWith('ed')&&valid.has(w.slice(0,-1)))));

// Petals: seven letters from a common word, the first letter is the middle one.
const bags=new Map();for(const w of easy){const u=uniq(w);if(u.length==7&&!u.includes('s'))bags.set(u,(bags.get(u)||0)+1)}
const kn=[...known].filter(w=>w.length>3).map(w=>[w,uniq(w)]),petals=[];
for(const bag of mix([...bags.keys()])){const fit=kn.filter(([,u])=>[...u].every(c=>bag.includes(c)));
  const mid=mix([...bag]).find(c=>{const n=fit.filter(([,u])=>u.includes(c)).length;return n>=20&&n<=42});if(!mid)continue;
  petals.push([mid+mix([...bag].filter(c=>c!=mid)).join(''),fit.filter(([,u])=>u.includes(mid)).map(x=>x[0]).sort().join(' ')]);if(petals.length==366)break}

// Four Sides: two common words that chain and use twelve different letters, seated so no step stays on one side.
const by={};for(const w of easy)if(w.length>4&&w.length<11&&!/(.)\1/.test(w))(by[w[0]]??=[]).push(w);
const seat=(a,b)=>{const L=[...new Set(a+b)],no={};L.forEach(c=>no[c]=new Set());for(const w of [a,b])for(let i=1;i<w.length;i++){no[w[i]].add(w[i-1]);no[w[i-1]].add(w[i])}
  const at={},n=[0,0,0,0];L.sort((x,y)=>no[y].size-no[x].size);const go=i=>{if(i==12)return true;for(const s of mix([0,1,2,3])){if(n[s]>2||[...no[L[i]]].some(c=>at[c]===s))continue;at[L[i]]=s;n[s]++;if(go(i+1))return true;delete at[L[i]];n[s]--}return false};
  return go(0)?[0,1,2,3].map(s=>mix(L.filter(c=>at[c]==s)).join('')).join(''):null};
const sides=[],used=new Set(),firsts=mix(Object.values(by).flat());
for(const a of firsts){if(used.has(a))continue;const b=mix((by[a.at(-1)]||[]).slice()).find(b=>!used.has(b)&&new Set(a+b).size==12);if(!b)continue;const s=seat(a,b);if(!s)continue;used.add(a);used.add(b);sides.push([s,a+' '+b]);if(sides.length==366)break}

fs.writeFileSync(new URL('puzdata.js',web),'/* Made by tools/make-puzzles.mjs. Common words are from SCOWL (see About). */\nwindow.PUZDATA='+JSON.stringify({five:five.join(' '),petals,sides})+';\n');
console.log(five.length,petals.length,sides.length,five.slice(0,25).join(' '),petals[0],petals[1],sides.slice(0,6));
