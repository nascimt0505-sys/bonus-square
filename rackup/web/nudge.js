/* Nudges: "want to play?" to a friend, and "it's your turn" to whoever an online game is waiting for. The server decides who may
   be nudged and how often (nudge() in server/index.js). This file draws the buttons and remembers what was sent, on this phone. */
(function(){
'use strict';
const K=window.RU.kit,{esc,toast,oops,feel}=K,KEY='ru-nudge',now=()=>Date.now(),HOUR=36e5,AGAIN=4*HOUR,me=()=>window.ACCT?.me;
const WHY={nudged:'You nudged them not long ago. Give them a few hours.',too_soon:'They only just got their turn. Try again in an hour.',not_friends:'You need to be friends first.',gone:'That game is over.',your_turn:'It’s your turn in that game now.',too_many:'That’s a lot of nudges for one day. Try again tomorrow.'};
// sent: who was nudged and when. seen: the last nudge from each friend that was answered or put away.
const get=()=>{const a=me();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&a&&s.of==a.id)return s}catch(_){}return {of:a?.id,sent:{},seen:{}}};
const put=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(_){}};
const did=u=>now()-(get().sent[u]||0)<AGAIN;
async function send(u,game){const a=me();if(!a||did(u))return;const s=get(),was=s.sent[u];s.sent[u]=now();put(s);paint();
  try{await window.ACCT.api('nudge',game?{id:game}:{username:u});feel('on');toast(`You nudged ${u}`)}
  catch(e){if(me()!==a)return;if(e.code!='nudged'){const s=get();if(was)s.sent[u]=was;else delete s.sent[u];put(s)}oops(WHY[e.code]||e.message);paint()}}
const paint=()=>document.querySelectorAll('[data-nudge]').forEach(b=>{const d=did(b.dataset.nudge);b.disabled=d;b.textContent=d?'Nudged':b.dataset.label});
const button=(u,game,cls,text)=>`<button type="button" class="${cls}" data-nudge="${esc(u)}"${game?` data-game="${game}"`:''} data-label="${esc(text)}"${did(u)?' disabled':''}>${did(u)?'Nudged':text}</button>`;
// The friends who want to play, newest first. The server stops telling once a game between you has started.
const waiting=()=>{const s=get();return (window.YOU?.friends(true)||[]).filter(f=>f.nudge&&f.nudge>(s.seen[f.username]||0)).sort((a,b)=>b.nudge-a.nudge)};
function answer(u){const f=(window.YOU?.friends(true)||[]).find(f=>f.username==u);if(f?.nudge){const s=get();s.seen[u]=f.nudge;put(s)}}
function play(u){answer(u);window.RU.openSetup({where:'app',vs:'net',foes:[u]})}
let told=0;
window.NUDGE={play,
  // On a friend's page. In a game where they have had their turn for an hour, it is about that game.
  friend(f){const id=window.ONLINE?.slow(f.username);return button(f.username,id,'glass big',id?'Nudge them, it’s their turn':'Nudge to play')},
  // On the board, next to "Waiting for".
  turn(g){const id=g.M.id;return id&&window.ONLINE.slow(g.S.players[g.S.cur],id)?' '+button(g.S.players[g.S.cur],id,'link','Nudge'):''},
  home(){const l=waiting();if(!l.length)return '';const u=esc(l[0].username);
    return `<div class="glass inv nud"><button type="button" data-nplay="${u}"><b>${u} wants to play</b><small>${l.length>1?`So ${l.length==2?'does':'do'} ${l.length==2?esc(l[1].username):l.length-1+' others'}`:'Tap to start a game'}</small></button><button type="button" class="link" data-nlater="${u}" aria-label="Not now, ${u}">Not now</button></div>`},
  key:()=>waiting().map(f=>f.username+f.nudge).join(),
  // A nudge that comes in while the app is open.
  news(){const f=waiting()[0];if(!f||f.nudge<=told||now()-f.nudge>12e4)return;told=f.nudge;toast(`${f.username} wants to play`,'Play',()=>play(f.username))}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-nudge],[data-nplay],[data-nlater]');if(!b)return;const d=b.dataset;
  if(d.nudge)send(d.nudge,d.game);else if(d.nplay){feel('open');play(d.nplay)}else{feel('close');answer(d.nlater);K.homeAgain()}});
})();
