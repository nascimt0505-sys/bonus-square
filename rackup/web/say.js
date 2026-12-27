/* How to say a word: an easy spelling like KAM-ee-oh, and saying it out loud.
   The sounds are in saydata.js, one character each, and load the first time they are needed.
   Words that aren't in there are built from ones that are: CAMEOS from CAMEO, REPLAYED from PLAY. */
(function(root){
'use strict';
// The order matters: tools/make-say.mjs writes these characters and this file reads them. Vowels come in three: unstressed, main stress, light stress.
const CONS=['B','CH','D','DH','F','G','HH','JH','K','L','M','N','NG','P','R','S','SH','T','TH','V','W','Y','Z','ZH'],VOW=['AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'];
const CODES={},NAMES={};let at=40;const add=n=>{while(at==47||at==92||at==96||at==124)at++;const c=String.fromCharCode(at++);CODES[n]=c;NAMES[c]=n};
CONS.forEach(add);VOW.forEach(v=>[0,1,2].forEach(s=>add(v+s)));
const isV=p=>/\d$/.test(p);
let D=null;// word -> characters, or a ready-made "SPELLING/what to tell the voice"
const use=text=>{D=new Map();text.split(' ').forEach(x=>{const i=x.indexOf('|');D.set(x.slice(0,i),x.slice(i+1))})};
const put=(w,c)=>D.set(w,c);

/* ---------- building words from other words ---------- */
const VOICELESS=['P','T','K','F','TH'],HISS=['S','Z','SH','ZH','CH','JH'];
const ends={s:p=>{const l=p.at(-1);return [...p,...(HISS.includes(l)?['IH0','Z']:VOICELESS.includes(l)?['S']:['Z'])]},
  d:p=>{const l=p.at(-1);return [...p,...(l=='T'||l=='D'?['IH0','D']:VOICELESS.includes(l)||HISS.includes(l)&&!['Z','ZH','JH'].includes(l)?['T']:['D'])]}};
// L at the end of a word joins what follows: SIMPLE, SIMPLY; GENTLE, GENTLER.
const join=(p,more)=>/^(AH0)$/.test(p.at(-2))&&p.at(-1)=='L'&&more[0]=='L'?[...p.slice(0,-1),...more]:[...p,...more];
const TAILS=[['ingly',['IH0','NG','L','IY0'],1],['ing',['IH0','NG'],1],['ers',['ER0','Z'],1],['er',['ER0'],1],['est',['IH0','S','T'],1],['iness',['IY0','N','AH0','S'],2],['ness',['N','AH0','S']],['less',['L','AH0','S']],['fully',['F','AH0','L','IY0']],['ful',['F','AH0','L']],['ily',['AH0','L','IY0'],2],['ly',['L','IY0']],['able',['AH0','B','AH0','L'],1],['ish',['IH0','SH'],1],['like',['L','AY2','K']],['ship',['SH','IH2','P']],['hood',['HH','UH2','D']],['ment',['M','AH0','N','T']]];
const HEADS=[['counter',['K','AW2','N','T','ER0']],['super',['S','UW2','P','ER0']],['under',['AH2','N','D','ER0']],['inter',['IH2','N','T','ER0']],['multi',['M','AH2','L','T','IY0']],['over',['OW2','V','ER0']],['anti',['AE2','N','T','IY0']],['semi',['S','EH2','M','IY0']],['fore',['F','AO2','R']],['out',['AW2','T']],['non',['N','AA2','N']],['mis',['M','IH2','S']],['dis',['D','IH2','S']],['pre',['P','R','IY2']],['sub',['S','AH2','B']],['un',['AH2','N']],['re',['R','IY2']]];
// Finds the sounds of a word. known says whether something is a real word, so FATHER doesn't come from FATH.
function sounds(w,known,deep=0){const raw=D.get(w);if(raw!==undefined)return raw.includes('/')?null:[...raw].map(c=>NAMES[c]);if(deep>3||w.length<4)return null;
  const from=(...list)=>{for(const b of list)if(b.length>1&&known(b)){const p=sounds(b,known,deep+1);if(p)return p}return null},undouble=b=>/([^aeiou])\1$/.test(b)?[b.slice(0,-1)]:[];let p;
  if(/[^s]s$/.test(w)&&!/(us|is)$/.test(w)&&(p=from(w.slice(0,-1),...(/ies$/.test(w)?[w.slice(0,-3)+'y']:/(s|x|z|ch|sh|o)es$/.test(w)?[w.slice(0,-2)]:[]))))return ends.s(p);
  if(/ed$/.test(w)&&(p=from(...(/ied$/.test(w)?[w.slice(0,-3)+'y']:[]),w.slice(0,-1),w.slice(0,-2),...undouble(w.slice(0,-2)))))return ends.d(p);
  for(const [t,more,kind] of TAILS){if(!w.endsWith(t))continue;const b=w.slice(0,-t.length);
    if(kind==2){if(p=from(b+'y'))return [...(p.at(-1)=='IY0'?p.slice(0,-1):p),...more]}
    else if(p=from(...(kind==1?[...undouble(b),b,b+'e',...(b.endsWith('i')?[b.slice(0,-1)+'y']:[])]:t=='ly'&&/[^aeiou]$/.test(b)?[b,b+'le']:[b])))return join(p,more)}
  for(const [h,first] of HEADS)if(w.startsWith(h)&&w.length>h.length+2&&(p=from(w.slice(h.length))))return [...first,...p];
  return null}

/* ---------- the easy spelling ---------- */
const ONSET2='PL PR PY BL BR BY TR TW DR DW KL KR KW KY GL GR GW FL FR FY VY THR THW SHR HHY MY SP ST SK SM SN SW SL SF NY'.split(' '),ONSET3='SPL SPR STR SKR SKW SPY SKY'.split(' ');
const starts=c=>c.length<2||(c.length==2?ONSET2:c.length==3?ONSET3:[]).includes(c.join(''))&&!c.includes('NG');
const C={B:'b',CH:'ch',D:'d',DH:'th',F:'f',G:'g',HH:'h',JH:'j',K:'k',L:'l',M:'m',N:'n',NG:'ng',P:'p',R:'r',S:'s',SH:'sh',T:'t',TH:'th',V:'v',W:'w',Y:'y',Z:'z',ZH:'zh'};
const OPEN={AA:'ah',AE:'a',AH:'uh',AO:'aw',AW:'ow',AY:'y',EH:'eh',ER:'ur',EY:'ay',IH:'ih',IY:'ee',OW:'oh',OY:'oy',UH:'oo',UW:'oo'},SHUT={...OPEN,AA:'o',EH:'e',IH:'i'},BEFORE_R={AA:'ar',AO:'or',EH:'air',IH:'eer',IY:'eer',UH:'oor',AE:'ar',OW:'or',UW:'oor'},LAX=['AE','EH','IH','AH','UH'];
// first is how many sounds belong to a beginning like OUT- or MIS-, which stays apart: out-RUN, not ow-TRUN.
function respell(p,first=0){const syl=[...first?cut(p.slice(0,first)):[],...cut(p.slice(first))];
  return syl.map(s=>{let v,e=s.end;if(e[0]=='R'&&BEFORE_R[s.v]){v=BEFORE_R[s.v];e=e.slice(1)}else v=(e.length?SHUT:OPEN)[s.v];
    if(s.v=='AH'&&s.st&&e.length)v='u';if(s.v=='AY'&&!s.on.length)v='eye';
    let a=s.on.map(c=>C[c]).join(''),z=e.map(c=>C[c]).join('');if(a.endsWith('g')&&/^[ei]/.test(v))a+='h';if(z=='s')z='ss';
    const t=a+v+z;return s.st==1||syl.length==1?t.toUpperCase():t}).join('-')}
// Cuts a row of sounds into syllables.
function cut(p){const syl=[];let on=[];
  for(let i=0;i<p.length;){if(!isV(p[i])){on.push(p[i++]);continue}
    const s={on,v:p[i].slice(0,-1),st:+p[i].slice(-1),end:[]};syl.push(s);let j=++i;while(j<p.length&&!isV(p[j]))j++;const mid=p.slice(i,j);i=j;on=[];
    if(j==p.length){s.end=mid;break}
    let k=0;while(k<mid.length&&!starts(mid.slice(k)))k++;if(mid[0]=='NG')k=Math.max(k,1);
    if(!k&&mid.length&&(LAX.includes(s.v)&&s.st||mid[0]=='R'&&BEFORE_R[s.v]))k=1;// a short vowel keeps the next sound: KAM-ee-oh
    s.end=mid.slice(0,k);on=mid.slice(k)}
  if(on.length&&syl.length)syl.at(-1).end.push(...on);return syl}
const bare=p=>p.replace(/\d/,''),headOf=(w,p,known)=>{const h=HEADS.find(([h,f])=>w.startsWith(h)&&w.length>h.length+2&&known(w.slice(h.length))&&f.every((x,i)=>p[i]&&bare(p[i])==bare(x)));return h&&p.slice(h[1].length).some(isV)?h[1].length:0};

/* ---------- on the page ---------- */
let loading=null;
const load=()=>loading||(loading=new Promise(ok=>{const s=document.createElement('script');s.src='saydata.js';s.onload=()=>{use(root.SAYDATA);delete root.SAYDATA;ok(true)};s.onerror=()=>{s.remove();loading=null;ok(false)};document.head.appendChild(s)}));
// The easy spelling, or '' if it isn't known.
function spelling(word,known){if(!D)return '';const w=word.toLowerCase(),raw=D.get(w);if(raw?.includes('/'))return raw.split('/')[0].replace(/_/g,' ');const p=sounds(w,known);return p?respell(p,headOf(w,p,known)):''}
const canSpeak=()=>!!(root.Android?.say||root.speechSynthesis&&root.SpeechSynthesisUtterance);
let last='',when=0;
// Says a word. The second tap in a row says it slowly.
function speak(word,fail){const w=word.toLowerCase(),slow=last==w&&Date.now()-when<8000;last=slow?'':w;when=Date.now();const text=D?.get(w)?.split('/')[1]?.replace(/_/g,' ')||w,rate=slow?.5:.9;
  if(root.Android?.say){root.onNoVoice=fail;root.Android.say(text,rate);return slow}
  const S=root.speechSynthesis,u=new root.SpeechSynthesisUtterance(text),v=S.getVoices().filter(v=>/^en/i.test(v.lang));u.lang='en-US';const best=v.find(x=>/^en[-_]US/i.test(x.lang)&&x.localService)||v.find(x=>/^en[-_]US/i.test(x.lang))||v[0];if(best)u.voice=best;u.rate=rate;
  u.onerror=e=>{if(!/interrupted|canceled/.test(e.error))fail()};S.cancel();S.speak(u);return slow}
const api={CODES,use,put,sounds,respell,spelling,load,speak,canSpeak,get ready(){return !!D}};
if(typeof module=='object')module.exports=api;else root.SAY=api;
})(typeof window=='object'?window:globalThis);
