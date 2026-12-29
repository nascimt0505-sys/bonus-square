/* Which friends have Sqiggle open right now. While the app is on screen it tells the server so once a minute, and the
   answer says which friends did the same. Someone who switches it off isn't seen, and sees nobody. */
(function(){
'use strict';
const K=window.RU.kit,{oops,feel}=K,now=()=>Date.now(),KEY='ru-here';
const GAP=window.TEST_API?700:6e4,OLD=window.TEST_API?4e3:15e4;// how often to ask, and when an answer is too old to believe
let on=new Set(),last=0,timer=0,turn=0,hide=false;
const me=()=>window.ACCT?.me;
const load=()=>{let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(_){}hide=!!(s&&me()&&s.of==me().id&&s.hide)};
const keep=()=>{try{me()?localStorage.setItem(KEY,JSON.stringify({of:me().id,hide})):localStorage.removeItem(KEY)}catch(_){}};
const is=id=>!hide&&on.has(id);
// Marks what is already on the page, so nothing is drawn again or jumps.
const paint=()=>{document.querySelectorAll('[data-here]').forEach(e=>e.classList.toggle('here',is(e.dataset.here)));const n=document.getElementById('hereOff');if(n)n.hidden=!hide;
  document.querySelectorAll('[data-hereset]').forEach(b=>b.setAttribute('aria-checked',!hide))};
async function send(body){const who=me(),n=++turn,r=await window.ACCT.api('online',{big:1,...body});if(me()!==who||n!=turn)return;hide=!!r.hide;on=new Set(r.online);last=now();keep();paint();window.TABLES?.heard(r.asks)}
async function ping(){clearTimeout(timer);if(!me()||document.visibilityState=='hidden')return;
  if(on.size&&now()-last>OLD){on.clear();paint()}
  try{await send()}catch(_){if(now()-last>OLD){on.clear();paint()}}
  clearTimeout(timer);if(me()&&document.visibilityState!='hidden')timer=setTimeout(ping,GAP)}
// Out of sight: gone at once, without waiting for the last sign of life to get old.
const away=()=>{clearTimeout(timer);if(me()&&!hide){turn++;window.ACCT.api('online',{away:true}).catch(()=>{})}};
let busy=false;
async function flip(){if(busy||!me())return;busy=true;const to=!hide;hide=to;paint();feel(to?'off':'on');
  try{await send({hide:to})}catch(e){hide=!to;paint();oops(e.message)}busy=false}
window.HERE={is,
  // For a row or heading about one friend, and the word that shows only while they are online.
  mark:id=>`data-here="${id}"`,cls:id=>is(id)?' here':'',word:s=>`<span class="here-t">${s}</span>`,
  off:()=>`<p class="note" id="hereOff" style="margin-top:8px"${hide?'':' hidden'}>Your online status is off, so you can’t see who’s online. You can turn it on in Settings.</p>`,
  row:()=>me()?`<div class="glass set"><div class="sr"><span>Online status<small>Friends see when you have Sqiggle open, and you see them. Off hides both.</small></span><button type="button" class="tg" role="switch" data-hereset aria-checked="${!hide}" aria-label="Online status"></button></div></div>`:'',
  signedIn(){load();ping()},signedOut(){on.clear();hide=false;keep();clearTimeout(timer);paint()}};
document.addEventListener('click',e=>{if(e.target.closest?.('[data-hereset]'))flip()});
document.addEventListener('visibilitychange',()=>document.visibilityState=='visible'?ping():away());addEventListener('online',ping);
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();ping()};
load();paint();ping();
if(document.querySelector('#vSettings:not([hidden])'))K.settingsAgain();
})();
