/* Artwork and the list of things to collect: letter-tile characters, looks, tiles, confetti, crowns and sounds.
   Anything without a goal is free. A goal is [what to do, test], and the test gets the person's stats from profile.js. */
(function(){
'use strict';
const INK='#173a29',line=(d,w=4.5)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/>`,dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}"${f?` fill="${f}"`:''}/>`;
const EYES={
  dot:dot(38,46,5.5)+dot(62,46,5.5),
  big:dot(37,45,10,'#fff')+dot(63,45,10,'#fff')+dot(39,46,5.5)+dot(61,46,5.5),
  sleep:line('M31 45q7 7 14 0')+line('M55 45q7 7 14 0'),
  happy:line('M31 49q7 -10 14 0')+line('M55 49q7 -10 14 0'),
  wink:dot(38,46,5.5)+line('M55 47h14'),
  specs:dot(38,46,4)+dot(62,46,4)+'<g fill="none" stroke="currentColor" stroke-width="4"><circle cx="37" cy="46" r="11"/><circle cx="63" cy="46" r="11"/><path d="M48 46h4"/></g>',
  shades:'<path d="M25 39h50v5q-2 13 -13 13q-9 0 -12 -10q-3 10 -12 10q-11 0 -13 -13z"/>',
  one:dot(50,44,14,'#fff')+dot(52,45,7.5)};
const MOUTH={
  smile:line('M38 61q12 11 24 0'),flat:line('M42 64h16'),smirk:line('M42 65q10 2 17 -5'),o:'<ellipse cx="50" cy="66" rx="5.5" ry="6.5"/>',
  grin:'<path d="M36 60h28q-2 15 -14 15t-14 -15z"/>',tongue:'<path d="M37 60h26q-2 13 -13 13t-13 -13z"/><path d="M45 69q5 -5 10 0v5q-5 5 -10 0z" fill="#ff7d92"/>',cat:line('M39 62q5.5 7 11 0q5.5 7 11 0')};
const EXTRA={
  crown:'<path d="M31 17l-3 -19 12 8 10 -13 10 13 12 -8 -3 19z" fill="#ffc93d"/>',
  leaf:'<path d="M50 16q-2 -9 2 -15" stroke="#3f8f5b" stroke-width="4" fill="none"/><path d="M52 4q5 -14 22 -11q-3 15 -22 11z" fill="#6fc787"/>',
  ears:'<path d="M19 24l1 -24 21 14z M81 24l-1 -24 -21 14z" fill="#ffc65c"/><path d="M25 17l1 -9 8 6z M75 17l-1 -9 -8 6z" fill="#fff" opacity=".45"/>',
  phones:'<path d="M13 48q0 -44 37 -44t37 44" fill="none" stroke="#f3f1ee" stroke-width="6"/><g fill="#f3f1ee"><rect x="6" y="38" width="13" height="25" rx="6.5"/><rect x="81" y="38" width="13" height="25" rx="6.5"/></g>',
  hat:'<path d="M28 15q0 -21 22 -21t22 21z" fill="#5a4cc2"/><rect x="24" y="11" width="52" height="9" rx="4.5" fill="#cfc7ff"/><circle cx="50" cy="-8" r="6" fill="#cfc7ff"/>',
  horns:'<path d="M22 22q-13 -8 -9 -22q6 11 21 13z M78 22q13 -8 9 -22q-6 11 -21 13z" fill="#fff3d8"/>',
  bolt:'<path d="M53 -10l-15 18h11l-4 13 16 -19h-11z" fill="#ffe27a"/>',
  bow:'<path d="M50 13l-18 -10v20z M50 13l18 -10v20z" fill="#ff5c8a"/><circle cx="50" cy="13" r="5" fill="#ffc2d2"/>'};
const avatars=[// id, name, goal, colour, edge, eyes, mouth, extra, letter points
  ['sunny','Sunny',null,'#f4e6c8','#cbb78c','big','smile','',1],
  ['fern','Fern',null,'#8fd6a6','#5fa677','dot','smile','leaf',2],
  ['blue','Blue',null,'#7cc4ff','#4d93cc','sleep','flat','',4],
  ['peach','Peach',null,'#ffab85','#d07a54','happy','grin','',3],
  ['kit','Kit',null,'#ffc65c','#cf9530','dot','cat','ears',5],
  ['prof','Prof',null,'#d9d4ca','#a59f92','specs','smirk','',8],
  ['royal','Royal',['Win 25 games',s=>s.w>=25],'#f4e6c8','#cbb78c','happy','smile','crown',10],
  ['tempo','Tempo',['Play 50 games',s=>s.fin>=50],'#c3a9ff','#8f74cf','shades','smirk','phones',4],
  ['snooze','Snooze',['Finish a 2-hour game',s=>s.long>=72e5],'#8fb7e8','#5f86b6','sleep','o','hat',8],
  ['imp','Imp',['Win by 100',s=>s.gap>=100],'#ff7d73','#c94f47','wink','tongue','horns',4],
  ['zap','Zap',['Score 100 in one turn',s=>s.big>=100],'#5ad8c4','#33a392','one','grin','bolt',10],
  ['dot','Dot',['Play 2 bingos in one game',s=>s.bing1>=2],'#ffb7d2','#cf7f9e','happy','cat','bow',2]];
const box=(inner,cls,top)=>`<svg class="tileart ${cls||''}" viewBox="0 ${top?-14:-5} 100 114" aria-hidden="true">${inner}</svg>`;
const body=(c,e)=>`<rect x="14" y="19" width="72" height="72" rx="19" fill="${e}"/><rect x="14" y="13" width="72" height="72" rx="19" fill="${c}"/>`;
const pts=(n,col)=>`<text x="76" y="80" text-anchor="end" font-size="11" font-weight="800"${col?` fill="${col}"`:''}>${n}</text>`;
const face=(id,cls)=>{const a=avatars.find(x=>x[0]==id);return a?box(`<g class="tilt" fill="currentColor" style="color:${INK}">${body(a[3],a[4])}${EXTRA[a[7]]||''}${EYES[a[5]]}${MOUTH[a[6]]}${pts(a[8])}</g>`,cls,a[7]):''};
const VALUE={A:1,B:3,C:3,D:2,E:1,F:4,G:2,H:4,I:1,J:8,K:5,L:1,M:3,N:1,O:1,P:3,Q:10,R:1,S:1,T:1,U:1,V:4,W:4,X:8,Y:4,Z:10};
const letter=(ch,cls)=>box(`<g class="tilt" fill="var(--ti)"><rect x="14" y="19" width="72" height="72" rx="19" fill="var(--te)"/><rect x="14" y="13" width="72" height="72" rx="19" fill="var(--tf)"/><text x="50" y="66" text-anchor="middle" font-size="46" font-weight="800">${ch}</text>${VALUE[ch]?pts(VALUE[ch]):''}</g>`,cls);

const tiles=[// id, name, goal, face, edge, letter
  ['maple','Maple',null,'#f4e6c8','#cbb78c','#173a29'],['ivory','Ivory',null,'#f5f4f0','#bfbcb3','#26262a'],
  ['walnut','Walnut',['Play 10 games',s=>s.fin>=10],'#8a5a37','#5c3a21','#fff1dc'],['jade','Jade',['Win 5 games',s=>s.w>=5],'#4fb286','#2f7d5b','#04231a'],
  ['ruby','Ruby',['Play 10 bingos',s=>s.bingos>=10],'#d9475a','#9c2b3b','#fff'],['frost','Frost',['Score 300 in a game',s=>s.best>=300],'#bfe3ff','#84b2d6','#12324a'],
  ['night','Night',['Start a game after midnight',s=>s.owl],'#3b3f5c','#23263b','#f2e9ff'],['gold','Gold',['Score 450 in a game',s=>s.best>=450],'#ffd35e','#c2952a','#3a2a00']];
const confetti=[['mix','Classic',null],['dots','Dots',['Win 3 games',s=>s.w>=3]],['tiles','Letters',['Play 20 games',s=>s.fin>=20]],['stars','Stars',['Win 3 in a row',s=>s.bs>=3]],['ribbon','Ribbons',['Win by 50',s=>s.gap>=50]],['gold','All gold',['Win 50 games',s=>s.w>=50]]];
const PEAKS='<path d="M2.5 4.5l5 4L12 2l4.5 6.5 5-4L19.5 16h-15z"/>';
const crowns=[// id, name, goal, colour, shape
  ['gold','Gold',null,'#ffc93d',PEAKS],['rose','Rose',['Win 3 games',s=>s.w>=3],'#ff8fb0',PEAKS],['ice','Ice',['Score 70 in one turn',s=>s.big>=70],'#9adcff',PEAKS],['jade','Jade',['Win 15 games',s=>s.w>=15],'#5fd6a0',PEAKS],
  ['star','Star',['Win 5 in a row',s=>s.bs>=5],'#ffe27a','<path d="M12 0l2.700 5.600 6.100.8-4.500 4.300 1.200 6.100L12 13.800 6.500 16.800l1.200-6.100L3.200 6.400l6.100-.8z"/>'],
  ['flame','Flame',['Play 3 days in a row',s=>s.days>=3],'#ff8a3d','<path d="M12 0c1.200 3.800 6 5.200 6 10.200a6 6 0 0 1-12 0C6 7.600 7.600 6.800 8.200 4.600c1.500.8 2 1.900 2 3.100C12 6.200 12.700 3 12 0z"/>']];
const sounds=[['wood','Wooden',null],['felt','Soft',null],['bubble','Bubbles',null],['type','Typewriter',null],['chime','Chimes',['Play 5 bingos',s=>s.bingos>=5]],['retro','Arcade',['Play 25 games',s=>s.fin>=25]],['pluck','Strings',['Win 10 games',s=>s.w>=10]]];
// The looks everyone has are in app.js. These are the extra ones.
const looks=[['ocean','Ocean',['Play 10 games',s=>s.fin>=10]],['cherry','Cherry',['Win 10 games',s=>s.w>=10]],['honey','Honey',['Play 10 bingos',s=>s.bingos>=10]],['midnight','Midnight',['Play 3 days in a row',s=>s.days>=3]]];
const pick=(list,id)=>list.find(x=>x[0]==id)||list[0];
const crown=id=>{const c=pick(crowns,id);return `<svg viewBox="0 0 24 18" style="fill:${c[3]}">${c[4]}</svg>`};
const smallTile=(t,ch)=>`<span class="ltile" style="--tf:${t[3]};--te:${t[4]};--ti:${t[5]}">${ch}</span>`;
window.ART={avatars,tiles,confetti,crowns,sounds,looks,face,letter,pick,crown,smallTile,has:id=>avatars.some(a=>a[0]==id)};
})();
