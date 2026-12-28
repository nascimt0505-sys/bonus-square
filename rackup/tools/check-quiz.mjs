/* Checks the prompts and facts behind Rare Find and Close Call. Run: node rackup/tools/check-quiz.mjs */
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const web=new URL('../web/',import.meta.url),read=f=>readFileSync(new URL(f,web),'utf8'),win={},nil=()=>{};
const box=vm.createContext({window:win,document:{getElementById:nil},setInterval:nil,atob,console});
for(const f of ['quizdata.js','quizfacts.js','quiz.js'])vm.runInContext(read(f),box);
const src=read('puzzles.js'),rng=vm.runInContext('('+src.match(/function rng\([\s\S]*?\n(?=\S)/)[0]+')',box);
const Q=win.QUIZ({btn:nil,keyboard:nil,finish:nil,press:nil,say:nil,nope:nil,rng,opt:()=>30,K:()=>({esc:x=>x}),svg:nil,words:()=>[]});
const bad=[],need=(ok,t)=>ok||bad.push(t);
for(const t of Q.GEMS.keys())need(Q.prompts().has(t),`No prompt called ${t}`);
for(const [t,f] of Q.prompts()){const {it,m}=f(),n=new Map();need(Q.GEMS.has(t),`${t}: no best answer`);it.forEach(x=>{need(x.r>=1&&x.r<=5,`${t}: ${x.n} has no level`);need(!n.has(Q.norm(x.n)),`${t}: ${x.n} is listed twice`);n.set(Q.norm(x.n),1);need(Q.find(m,x.n)==x||Q.find(m,x.n)?.n==x.n,`${t}: ${x.n} finds ${Q.find(m,x.n)?.n}`)});need(it.length>=8,`${t}: only ${it.length} answers`)}
for(const S of Object.values(Q.sets())){if(!S.items)continue;const l=S.items(),seen=new Set();l.forEach(x=>{need(Number.isFinite(x.val)&&(S.k[0]=='y'||x.val>0),`${S.id}: ${x.n} has no value`);need(!seen.has(Q.norm(x.n)),`${S.id}: ${x.n} is listed twice`);seen.add(Q.norm(x.n))});need(l.length>=12,`${S.id}: only ${l.length}`)}
for(const g of Q.GUESS)need(g.t.endsWith('?')&&Number.isFinite(g.v)&&/^[xy]$/.test(g.k),'Question: '+g.t);
for(const w of Q.WORDQ)try{Q.fits(w.re)}catch{bad.push('Pattern: '+w.t)}
for(const g of Q.games)for(let n=20814,seen=new Set();n<21180;n++){const p=g.make(n);need(g.id=='rare'||p.gold>1&&p.gold<7,`${g.id} day ${n} golden round`);need(p.q.length==7&&p.q.every(Boolean),`${g.id} day ${n}`);need(new Set(p.q.map(x=>JSON.stringify(x))).size==7,`${g.id} day ${n} repeats a round`)}
console.log(bad.length?bad.join('\n'):'All good',`\n${Q.prompts().size} prompts, ${Q.WORDQ.length} word prompts, ${Object.keys(Q.sets()).length} kinds of number, ${Q.GUESS.length} questions`);
if(bad.length)process.exit(1);
