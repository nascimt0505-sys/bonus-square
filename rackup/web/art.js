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
  one:dot(50,44,14,'#fff')+dot(52,45,7.5),
  shiny:dot(37,46,8)+dot(63,46,8)+dot(40,43,2.8,'#fff')+dot(66,43,2.8,'#fff'),
  light:dot(37,46,5.5,'#fff')+dot(63,46,5.5,'#fff'),
  top:dot(29,14,14,'#8bd450')+dot(71,14,14,'#8bd450')+dot(29,13,9.5,'#fff')+dot(71,13,9.5,'#fff')+dot(31,14,5)+dot(69,14,5),
  screen:'<rect x="24" y="31" width="52" height="29" rx="9"/><g fill="#7ff0ff"><rect x="34" y="39" width="8" height="13" rx="3"/><rect x="58" y="39" width="8" height="13" rx="3"/></g>',
  almond:'<ellipse cx="35" cy="46" rx="11" ry="7.500" transform="rotate(24 35 46)"/><ellipse cx="65" cy="46" rx="11" ry="7.500" transform="rotate(-24 65 46)"/>'+dot(38,44,2.6,'#fff')+dot(68,44,2.6,'#fff'),
  patch:'<path d="M15 29L85 41" stroke="currentColor" stroke-width="4"/><path d="M52 36l25 4q0 17 -13 16q-12 -1 -12 -20z"/>'+dot(36,48,5.5),
  fierce:dot(38,48,5.5)+dot(62,48,5.5)+line('M29 36l15 6')+line('M71 36l-15 6'),
  stars:'<g fill="#fff"><path d="M37 34l3.500 7.500 8 1-6 5.500 1.600 8L37 52l-7.100 4 1.600-8-6-5.500 8-1z"/><path d="M63 34l3.500 7.500 8 1-6 5.500 1.600 8L63 52l-7.100 4 1.600-8-6-5.500 8-1z"/></g>',
  code:'<g fill="none" stroke="#7dffb0" stroke-width="5.500" stroke-linecap="round" stroke-linejoin="round"><path d="M42 36l-11 10 11 10M58 36l11 10 -11 10"/></g>',
  lashes:dot(37,47,5.5)+dot(63,47,5.5)+line('M30 42l-5 -4M33 39l-3 -5M70 42l5 -4M67 39l3 -5',3)};
const MOUTH={
  smile:line('M38 61q12 11 24 0'),flat:line('M42 64h16'),smirk:line('M42 65q10 2 17 -5'),o:'<ellipse cx="50" cy="66" rx="5.5" ry="6.5"/>',
  grin:'<path d="M36 60h28q-2 15 -14 15t-14 -15z"/>',tongue:'<path d="M37 60h26q-2 13 -13 13t-13 -13z"/><path d="M45 69q5 -5 10 0v5q-5 5 -10 0z" fill="#ff7d92"/>',cat:line('M39 62q5.5 7 11 0q5.5 7 11 0'),
  teeth:line('M38 60q12 9 24 0')+'<path d="M44 64.500h12v6q0 2 -2 2h-8q-2 0 -2 -2z" fill="#fff"/><path d="M50 65v7" stroke="currentColor" stroke-width="1.500"/>',
  muzzle:'<ellipse cx="50" cy="65" rx="17" ry="13" fill="#fff" opacity=".55"/><ellipse cx="50" cy="59" rx="6" ry="4.500"/>'+line('M50 62v5M43 68q3.500 4 7 0q3.500 4 7 0',3.2),
  wide:line('M27 53q23 23 46 0'),
  beak:'<path d="M39 57q11 -8 22 0q-4 12 -11 13q-7 -1 -11 -13z" fill="#ff9a3c"/><path d="M39 57q11 6 22 0" fill="none" stroke="#c96a18" stroke-width="2.500"/>',
  snout:'<ellipse cx="50" cy="62" rx="14.500" ry="10" fill="#f07ba0"/><ellipse cx="45" cy="62" rx="2.600" ry="4"/><ellipse cx="55" cy="62" rx="2.600" ry="4"/>',
  grille:'<rect x="37" y="65" width="26" height="10" rx="4"/><path d="M43.500 65v10M50 65v10M56.500 65v10" stroke="#fff" stroke-width="2" opacity=".7"/>',
  tash:'<path d="M50 57q-6 -6 -13 0q-5 5 -12 0q3 12 14 10q8 -1 11 -6q3 5 11 6q11 2 14 -10q-7 5 -12 0q-7 -6 -13 0z"/>',
  fangs:'<path d="M35 60h30q-2 14 -15 14t-15 -14z"/><path d="M39 60h7l-3.500 7z M54 60h7l-3.500 7z" fill="#fff"/>',
  cursor:'<path d="M37 68h13" stroke="#7dffb0" stroke-width="5.500" stroke-linecap="round"/><rect class="cursor" x="56" y="58.500" width="5.500" height="12.500" rx="1.500" fill="#ffd35e"/>',
  none:''};
const EXTRA={
  crown:'<path d="M31 17l-3 -19 12 8 10 -13 10 13 12 -8 -3 19z" fill="#ffc93d"/>',
  leaf:'<path d="M50 16q-2 -9 2 -15" stroke="#3f8f5b" stroke-width="4" fill="none"/><path d="M52 4q5 -14 22 -11q-3 15 -22 11z" fill="#6fc787"/>',
  ears:'<path d="M19 24l1 -24 21 14z M81 24l-1 -24 -21 14z" fill="#ffc65c"/><path d="M25 17l1 -9 8 6z M75 17l-1 -9 -8 6z" fill="#fff" opacity=".45"/>',
  phones:'<path d="M13 48q0 -44 37 -44t37 44" fill="none" stroke="#f3f1ee" stroke-width="6"/><g fill="#f3f1ee"><rect x="6" y="38" width="13" height="25" rx="6.5"/><rect x="81" y="38" width="13" height="25" rx="6.5"/></g>',
  hat:'<path d="M28 15q0 -21 22 -21t22 21z" fill="#5a4cc2"/><rect x="24" y="11" width="52" height="9" rx="4.5" fill="#cfc7ff"/><circle cx="50" cy="-8" r="6" fill="#cfc7ff"/>',
  horns:'<path d="M22 22q-13 -8 -9 -22q6 11 21 13z M78 22q13 -8 9 -22q-6 11 -21 13z" fill="#fff3d8"/>',
  bolt:'<path d="M53 -10l-15 18h11l-4 13 16 -19h-11z" fill="#ffe27a"/>',
  bow:'<path d="M50 13l-18 -10v20z M50 13l18 -10v20z" fill="#ff5c8a"/><circle cx="50" cy="13" r="5" fill="#ffc2d2"/>',
  bunny:'<g fill="#f3e9f2"><ellipse cx="34" cy="4" rx="9.500" ry="18" transform="rotate(-8 34 4)"/><ellipse cx="66" cy="4" rx="9.500" ry="18" transform="rotate(8 66 4)"/></g><g fill="#ffa9c4"><ellipse cx="34" cy="5" rx="4.500" ry="12" transform="rotate(-8 34 5)"/><ellipse cx="66" cy="5" rx="4.500" ry="12" transform="rotate(8 66 5)"/></g>',
  bear:dot(23,17,12,'#b57f52')+dot(77,17,12,'#b57f52')+dot(23,17,6,'#e3b58c')+dot(77,17,6,'#e3b58c'),
  panda:dot(23,16,12,'#2b2f38')+dot(77,16,12,'#2b2f38'),
  pig:'<path d="M17 25l1 -23q15 1 21 13z M83 25l-1 -23q-15 1 -21 13z" fill="#f07ba0"/>',
  fox:'<path d="M18 26l-1 -30 25 18z M82 26l1 -30 -25 18z" fill="#f08a4b"/><path d="M22 11l-1 -9 9 7z M78 11l1 -9 -9 7z" fill="#3a2a2a"/>',
  tuft:'<path d="M50 15q-13 -5 -11 -17q8 3 10 9q0 -11 6 -16q4 9 0 16q5 -4 11 -3q-4 11 -16 11z" fill="#ffb52e"/>',
  aerial:'<path d="M50 14V-1" stroke="#7f8a99" stroke-width="4"/><circle cx="50" cy="-5" r="7" fill="#ff6b6b"/><g fill="#7f8a99"><rect x="7" y="39" width="8" height="20" rx="3"/><rect x="85" y="39" width="8" height="20" rx="3"/></g>',
  flower:'<g fill="#fff">'+[0,60,120,180,240,300].map(a=>`<ellipse cx="74" cy="6" rx="5" ry="7.500" transform="rotate(${a} 74 14)"/>`).join('')+'</g><circle cx="74" cy="14" r="5.500" fill="#ffc93d"/>',
  cap:'<path d="M22 21q0 -26 28 -26t28 26z" fill="#ef5350"/><path d="M50 14h38q8 0 8 7H50z" fill="#c23b39"/><circle cx="50" cy="-5" r="4" fill="#c23b39"/>',
  party:'<path d="M50 -13L31 17q19 7 38 0z" fill="#ff5c8a"/><path d="M44 -3l14 5M38 6l27 9" stroke="#ffe27a" stroke-width="4.500"/><circle cx="50" cy="-10" r="6" fill="#7ff0ff"/>',
  bandana:'<path d="M14 32q0 -19 19 -19h34q19 0 19 19q-36 -9 -72 0z" fill="#d9475a"/><path d="M85 27l13 -7 -3 11 4 9z" fill="#b03344"/>'+dot(32,20,2.8,'#fff')+dot(50,18,2.8,'#fff')+dot(68,20,2.8,'#fff'),
  chef:'<path d="M30 20V8q-12 -2 -9 -12q4 -8 13 -5q5 -6 16 -5q11 -1 16 5q9 -3 13 5q3 10 -9 12v12z" fill="#fff"/><path d="M30 13h40v7H30z" fill="#d9dde3"/>',
  wizard:'<path d="M58 -14L29 15h42z" fill="#4b3fb0"/><ellipse cx="50" cy="16" rx="37" ry="6.500" fill="#372d8c"/><path d="M52 -2l1.600 3.400 3.700.5-2.700 2.600.7 3.700L52 6.400l-3.300 1.800.7-3.700-2.700-2.600 3.700-.5z" fill="#ffe27a"/>',
  feelers:'<path d="M36 15Q34 3 26 -3M64 15Q66 3 74 -3" fill="none" stroke="#5aa845" stroke-width="4"/>'+dot(25,-5,6.5,'#d8ff8f')+dot(75,-5,6.5,'#d8ff8f'),
  knot:'<path d="M14 32h72v-10H14z" fill="#e5484d"/><path d="M84 27l14 -8 -2 10 3 9 -14 -4z" fill="#b8323a"/>',
  horn:'<path d="M50 -14l-8 30h16z" fill="#ffd86b"/><path d="M46.500 1l8 3M44.500 8l11 4" stroke="#d9a52c" stroke-width="2.500"/><path d="M18 24l1 -19 15 10z M82 24l-1 -19 -15 10z" fill="#e9dcff"/>',
  spikes:'<path d="M27 17l6 -19 10 15 7 -24 7 24 10 -15 6 19z" fill="#ffb23d"/>',
  halo:'<ellipse cx="50" cy="0" rx="23" ry="7" fill="none" stroke="#ffd95e" stroke-width="5"/>',
  cowboy:'<path d="M5 9q14 13 45 13t45 -13q-3 17 -45 17T5 9z" fill="#8a5a37"/><path d="M28 17q1 -28 11 -28q6 0 11 4q5 -4 11 -4q10 0 11 28q-22 6 -44 0z" fill="#a9713f"/><path d="M28 13q22 6 44 0v6q-22 6 -44 0z" fill="#5c3a21"/>',
  topper:'<path d="M30 14l-2 -27h44l-2 27z" fill="#2b2f38"/><path d="M29.500 5h41l-.6 8H30.100z" fill="#d9475a"/><rect x="19" y="12" width="62" height="7.500" rx="3.700" fill="#2b2f38"/>',
  suds:'<path d="M31 17l-3 -19 12 8 10 -13 10 13 12 -8 -3 19z" fill="#ffc93d"/><g fill="#ff5c8a"><circle cx="50" cy="10" r="3"/></g><g fill="#7fd4ff" fill-opacity=".38" stroke="#c9f3ff" stroke-width="1.800"><circle class="sud" cx="10" cy="30" r="7"/><circle class="sud s2" cx="92" cy="20" r="8.500"/><circle class="sud s3" cx="88" cy="2" r="4"/><circle class="sud s2" cx="15" cy="8" r="4.500"/></g>',
  helmet:'<rect x="7" y="4" width="86" height="87" rx="30" fill="none" stroke="#f3f5f8" stroke-width="7"/><path d="M22 22q8 -9 20 -9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/><circle cx="50" cy="0" r="6" fill="#ff7a3d"/>'};
// Markings on the tile itself, under the face.
const MARK={
  blush:'<g fill="#ff7d9b" opacity=".5"><ellipse cx="25" cy="59" rx="6" ry="4"/><ellipse cx="75" cy="59" rx="6" ry="4"/></g>',
  penguin:'<path d="M50 38q-7 -13 -19 -9q-12 5 -10 21q2 28 29 28t29 -28q2 -16 -10 -21q-12 -4 -19 9z" fill="#fff"/>',
  panda:'<g fill="#2b2f38"><ellipse cx="35" cy="46" rx="11" ry="13" transform="rotate(22 35 46)"/><ellipse cx="65" cy="46" rx="11" ry="13" transform="rotate(-22 65 46)"/></g>',
  fox:'<path d="M14 50q22 1 36 17q14 -16 36 -17v16q0 19 -19 19H33q-19 0 -19 -19z" fill="#fff" opacity=".9"/>'+dot(50,62,5),
  ninja:'<path d="M14 34h72v25H14z" fill="#f6d3b0"/>',
  scales:'<g fill="none" stroke="#a8323a" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M20 66q4 5 8 0M72 66q4 5 8 0M44 26q6 6 12 0"/></g>',
  screen:'<rect x="19.500" y="18.500" width="61" height="61" rx="14" fill="#171a2b"/>',
  mane:'<path d="M50 13q-20 2 -25 22q-8 -1 -11 7V32q0 -19 19 -19z" fill="#ff9ed2"/><path d="M50 13q-11 4 -15 14q-6 0 -9 5q2 -15 24 -19z" fill="#9adcff"/>'};
const avatars=[// id, name, goal, colour, edge, eyes, mouth, extra, letter points, marking
  ['sunny','Sunny',null,'#f4e6c8','#cbb78c','big','smile','',1],
  ['fern','Fern',null,'#8fd6a6','#5fa677','dot','smile','leaf',2],
  ['blue','Blue',null,'#7cc4ff','#4d93cc','sleep','flat','',4],
  ['peach','Peach',null,'#ffab85','#d07a54','happy','grin','',3],
  ['kit','Kit',null,'#ffc65c','#cf9530','dot','cat','ears',5],
  ['prof','Prof',null,'#d9d4ca','#a59f92','specs','smirk','',8],
  ['bun','Bun',null,'#f3e9f2','#bfaebd','shiny','teeth','bunny',3,'blush'],
  ['bruno','Bruno',null,'#b57f52','#855834','dot','muzzle','bear',3],
  ['lily','Lily',null,'#8bd450','#5f9c2f','top','wide','',4,'blush'],
  ['waddle','Waddle',null,'#46557a','#2c3753','dot','beak','',4,'penguin'],
  ['bamboo','Bamboo',null,'#f5f4f0','#bfbcb3','light','muzzle','panda',3,'panda'],
  ['truffle','Truffle',null,'#ffb0c8','#d47f9a','happy','snout','pig',1],
  ['rusty','Rusty',null,'#f08a4b','#b95f28','dot','none','fox',4,'fox'],
  ['peep','Peep',null,'#ffe066','#d3ac2c','shiny','beak','tuft',3,'blush'],
  ['widget','Widget',null,'#c3ccd8','#8b96a5','screen','grille','aerial',8],
  ['daisy','Daisy',null,'#c9b2ff','#9478d6','lashes','smile','flower',2,'blush'],
  ['ace','Ace',null,'#ffcf9f','#cf9560','wink','grin','cap',1],
  ['boo','Boo',null,'#e8f1ff','#a9b9d6','shiny','o','',3,'blush'],
  ['royal','Royal',['Win 25 games',s=>s.w>=25],'#f4e6c8','#cbb78c','happy','smile','crown',10],
  ['tempo','Tempo',['Play 50 games',s=>s.fin>=50],'#c3a9ff','#8f74cf','shades','smirk','phones',4],
  ['snooze','Snooze',['Finish a 2-hour game',s=>s.long>=72e5],'#8fb7e8','#5f86b6','sleep','o','hat',8],
  ['imp','Imp',['Win by 100',s=>s.gap>=100],'#ff7d73','#c94f47','wink','tongue','horns',4],
  ['zap','Zap',['Score 100 in one turn',s=>s.big>=100],'#5ad8c4','#33a392','one','grin','bolt',10],
  ['dot','Dot',['Play 2 bingos in one game',s=>s.bing1>=2],'#ffb7d2','#cf7f9e','happy','cat','bow',2],
  ['party','Fizz',['Play 5 games',s=>s.fin>=5],'#7fe0d0','#48a899','happy','tongue','party',4,'blush'],
  ['captain','Captain',['Win 5 games',s=>s.w>=5],'#f1c9a0','#c1916a','patch','smirk','bandana',3],
  ['basil','Basil',['Play 5 different people',s=>Object.keys(s.foes).length>=5],'#ffd9b8','#cfa47e','dot','tash','chef',3],
  ['dusty','Dusty',['Score 85 in one turn',s=>s.big>=85],'#e9b872','#b5853f','fierce','smirk','cowboy',2],
  ['sparkle','Sparkle',['Score 400 in a game',s=>s.best>=400],'#f4ecff','#bfaee0','lashes','smile','horn',10,'mane'],
  ['shadow','Shadow',['Win 5 in a row',s=>s.bs>=5],'#3b3f5c','#23263b','fierce','none','knot',8,'ninja'],
  ['ember','Ember',['Play 5 days in a row',s=>s.days>=5],'#f0645a','#b23c36','fierce','fangs','spikes',5,'scales'],
  ['orbit','Orbit',['Play for 10 hours in all',s=>s.time>=36e6],'#a5e65a','#6fa832','almond','smile','feelers',10],
  ['merlin','Merlin',['Play 25 bingos',s=>s.bingos>=25],'#cdd6ff','#939fd6','specs','tash','wizard',10],
  ['halo','Halo',['Play 100 games',s=>s.fin>=100],'#fff6d6','#d3c48e','happy','smile','halo',1,'blush'],
  ['duke','Duke',['Win 50 games',s=>s.w>=50],'#d9b48f','#a5805b','wink','tash','topper',10],
  ['cosmo','Cosmo',['Win 100 games',s=>s.w>=100],'#8fa8ff','#5f76cc','stars','grin','helmet',10],
  // The developer's own. It only shows for an account the server has marked, and the server takes it off anyone else's card.
  ['bubbles','Bubbles',['Make the app',()=>isDev()],'','','code','cursor','suds','∞','screen',true]];
const isDev=()=>!!window.ACCT?.me?.dev;
// The avatars to show a player: the secret one is left out for everyone but the developer.
const shown=p=>avatars.filter(a=>!a[10]||(p?.me&&isDev()));
const box=(inner,cls,top)=>`<svg class="tileart ${cls||''}" viewBox="0 ${top?-14:-5} 100 114" aria-hidden="true">${inner}</svg>`;
const body=(c,e)=>`<rect x="14" y="19" width="72" height="72" rx="19" fill="${e}"/><rect x="14" y="13" width="72" height="72" rx="19" fill="${c}"/>`;
const pts=(n,col)=>`<text x="76" y="80" text-anchor="end" font-size="11" font-weight="800"${col?` fill="${col}"`:''}>${n}</text>`;
// A rainbow tile. Each drawing gets its own id, because a gradient stops working when the drawing it sits in is hidden.
let foils=0;const foil=()=>{const id='foil'+(++foils);return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ab8"/><stop offset=".3" stop-color="#ffd35e"/><stop offset=".55" stop-color="#6ff0b0"/><stop offset=".8" stop-color="#5ab8ff"/><stop offset="1" stop-color="#b58cff"/></linearGradient></defs>${body(`url(#${id})`,'#6a4fc0')}`};
const PALE=['waddle','shadow','bubbles'];// dark tiles need a light number
const face=(id,cls)=>{const a=avatars.find(x=>x[0]==id);return a?box(`<g class="tilt" fill="currentColor" style="color:${INK}">${a[10]?foil():body(a[3],a[4])}${MARK[a[9]]||''}${EXTRA[a[7]]||''}${EYES[a[5]]}${MOUTH[a[6]]}${pts(a[8],PALE.includes(a[0])?'#dfe4f5':'')}</g>`,cls,a[7]):''};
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
window.ART={isDev,avatars,shown,tiles,confetti,crowns,sounds,looks,face,letter,pick,crown,smallTile,has:id=>avatars.some(a=>a[0]==id)};
})();
