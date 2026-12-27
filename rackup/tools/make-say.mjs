// Makes web/saydata.js: how the words in web/words.js sound, for web/say.js.
// Usage: npm pack cmu-pronouncing-dictionary, unpack it, then: node make-say.mjs <path to package/>
// Words that say.js can work out from another word are left out, to keep the file small.
import fs from 'node:fs';import {createRequire} from 'node:module';import path from 'node:path';import {pathToFileURL} from 'node:url';
const {dictionary}=await import(pathToFileURL(path.resolve(process.argv[2],'index.js'))),web=new URL('../web/',import.meta.url);
const box={exports:{}};new Function('module','window',fs.readFileSync(new URL('say.js',web),'utf8'))(box,undefined);const SAY=box.exports;
const words=fs.readFileSync(new URL('words.js',web),'utf8').match(/["']([a-z ]{99,})["']/)[1].split(' '),real=new Set(words),known=w=>real.has(w);
// By hand: every two-letter word, and short words with Q, X, Z and the like that players look up. After a slash: what the voice should read, where the word alone goes wrong.
const HAND=`aa AH-ah/ah ah;ab AB/ab;ad AD/ad;ae AY/ay;ag AG/ag;ah AH/ah;ai AH-ee/ah ee;al AL/al;am AM/am;an AN/an;ar AR/are;as AZ/as;at AT/at;aw AW/aw;ax AKS/axe;ay EYE/eye;ba BAH/bah;be BEE/be;bi BY/by;bo BOH/bow;by BY/by;da DAH/dah;de DEE/dee;do DOO/do;ed ED/ed;ef EF/eff;eh AY/eh;el EL/el;em EM/em;en EN/en;er UR/er;es ES/ess;et ET/et;ew YOO/ew;ex EKS/ex;fa FAH/fah;fe FAY/fay;gi GHEE/ghee;go GOH/go;ha HAH/hah;he HEE/he;hi HY/hi;hm HM/hmm;ho HOH/ho;id ID/id;if IF/if;in IN/in;is IZ/is;it IT/it;jo JOH/joe;ka KAH/kah;ki KEE/key;la LAH/lah;li LEE/lee;lo LOH/low;ma MAH/ma;me MEE/me;mi MEE/me;mm MM/mmm;mo MOH/mow;mu MYOO/mew;my MY/my;na NAH/nah;ne NAY/nay;no NOH/no;nu NOO/new;od OD/odd;oe OH-ee/oh ee;of UV/of;oh OH/oh;oi OY/oy;ok oh-KAY/okay;om OHM/ohm;on ON/on;op OP/op;or OR/or;os OSS/oss;ow OW/ow;ox OKS/ox;oy OY/oy;pa PAH/pa;pe PAY/pay;pi PY/pie;po POH/poe;qi CHEE/chee;re RAY/ray;sh SHH/shh;si SEE/see;so SOH/so;ta TAH/tah;te TEE/tee;ti TEE/tee;to TOO/to;uh UH/uh;um UM/um;un UN/un;up UP/up;us US/us;ut UT/ut;we WEE/we;wo WOH/woe;xi ZY/zye;xu SOO/sue;ya YAH/yah;ye YEE/ye;yo YOH/yo;za ZAH/zah;
qat KAHT/kaht;qats KAHTS/kahts;suq SOOK/sook;suqs SOOKS/sooks;cwm KOOM/koom;cwms KOOMZ/kooms;crwth KROOTH/krooth;qoph KOHF/kofe;qophs KOHFS/kofes;zax ZAKS/zacks;tranq TRANGK/trank;qanat kah-NAHT/kahnaht;faqir fuh-KEER/fakeer;xebec ZEE-bek/zeebeck;xeric ZEER-ik/zeeric;djinn JIN/jin;djinns JINZ/jins;
aas AH-ahz/ah ahs;abs ABZ/abs;ais AH-eez/ah eez;bis BYZ/buys;bos BOHZ/bows;fas FAHZ/fahs;jos JOHZ/joes;kas KAHZ/kahs;kis KEEZ/keys;las LAHZ/lahs;lis LEEZ/lees;mos MOHZ/moes;mus MYOOZ/mews;nus NOOZ/news;oes OH-eez/oh eez;pas PAHZ/pahs;pes PAYZ/pays;pis PYZ/pies;qis CHEEZ/cheese;res RAYZ/rays;xis ZYZ/zyes;yos YOHZ/yose;zas ZAHZ/zahs;ems EMZ/ems;ens ENZ/ens;els ELZ/els;aba uh-BAH/abbah;ama AH-muh/ahma;agee uh-JEE/a jee;baa BAH/bah;dui DOO-ee/doo ee`;
// The dictionary spells these out as letters or means a name.
const NOT=new Set(['ids']);
const hand=new Map(HAND.split(';').map(x=>x.trim().split(' ')).map(([w,...r])=>[w,r.join(' ').replace(/ /g,'_')]));
for(const w of words)if(w.length==2&&!hand.has(w))throw Error('No pronunciation for '+w);
for(const w of hand.keys())if(!real.has(w))hand.delete(w);
const enc=s=>s.split(' ').map(p=>SAY.CODES[p]||(()=>{throw Error(p)})()).join(''),all=new Map(words.filter(w=>dictionary[w]&&!hand.has(w)&&!NOT.has(w)).map(w=>[w,enc(dictionary[w])]));
// A word is dropped when its shorter relatives give exactly the same sounds.
const text=m=>[...m].map(([w,c])=>w+'|'+c).join(' '),near=s=>s.replace(/[IA]H0/g,'x'),live=new Map(hand);let cut=0,close=0,tried=0;SAY.use(text(live));
// Shorter words first, so anything a word is built from has been decided.
for(const [w,c] of [...all].sort((a,b)=>a[0].length-b[0].length)){const p=SAY.sounds(w,known);if(p){tried++;const s=p.join(' ');if(near(s)==near(dictionary[w]))close++;if(s==dictionary[w]){cut++;continue}}SAY.put(w,c);live.set(w,c)}
const lic='Sounds from the CMU Pronouncing Dictionary. Made by tools/make-say.mjs.\n'+fs.readFileSync(new URL('cmudict-license.txt',import.meta.url),'utf8');
fs.writeFileSync(new URL('saydata.js',web),`/* ${lic} */\nwindow.SAYDATA=${JSON.stringify(text([...live].sort((a,b)=>a[0]<b[0]?-1:1)))};\n`);
const got=words.filter(w=>hand.has(w)||SAY.sounds(w,known)).length;
console.log(`${live.size} words kept, ${cut} left out. Built words matching the dictionary: ${close} of ${tried}. ${got} of ${words.length} words covered.`);
