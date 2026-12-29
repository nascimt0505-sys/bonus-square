/* Phone notifications, sent through OneSignal: a friend played, someone wants to be friends or to play,
   new daily puzzles, a new version.
   Nothing is loaded or sent until someone turns one on. The Android app has OneSignal inside (Push.java); in a browser its script
   is fetched then. The server keeps this phone's id with the sign-in and sends what friends do (server/push.js). The daily puzzles and
   new versions need no account: the phone is only marked as wanting them, with a tag at OneSignal. The switches stay on this phone. */
(function(){
'use strict';
const APP_ID='b8719664-0fe7-402a-93f9-57d3abfdf65c';// OneSignal's public id for Sqiggle, the same as in server/push.js
const K=window.RU.kit,{esc,toast,oops,feel}=K,KEY='ru-push',A=window.Android?.pushOn?window.Android:null;
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(_){return {}}};
let S=get();if(S.friend&&S.nudge===undefined)S.nudge=true;S.tags||=S.marked?{daily:'1'}:{};delete S.marked;// from before 3.37
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}};
let phone={id:'',allowed:false},busy='';
const me=()=>window.ACCT?.me,iPhone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
// '' when this phone can do it, or the reason it can't.
function cant(){if(!APP_ID)return 'Notifications are not switched on yet.';if(A)return '';if(window.Android)return 'Update the app to get notifications.';
  if(iPhone&&!installed())return 'On an iPhone, add Sqiggle to your Home Screen first, then open it from there.';
  if(!('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window))return 'This browser can not show notifications.';
  if(location.origin+'/'!=K.WEB_URL&&!window.TEST_PUSH)return `Notifications only work at ${esc(new URL(K.WEB_URL).host)}.`;return ''}
const FREE=['daily','update'];// the kinds that need no account
const wants=()=>!!(S.daily||S.update||(me()&&(S.turn||S.friend||S.nudge)));
const on=k=>!!S[k]&&phone.allowed&&(FREE.includes(k)||!!me());
// Only the Android app has to be told of a new version: a browser gets it by itself. The tag says which one this phone has (3.37 is 3037).
const canUpdate=!!A?.checkUpdate,number=()=>{const [a,b]=K.VERSION.split('.').map(Number);return String(a*1000+b)};

/* ---------- OneSignal in a browser ---------- */
let sdk;
const load=()=>sdk||=new Promise((ok,no)=>{const s=document.createElement('script');s.src=window.TEST_PUSH||'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';s.onerror=()=>{sdk=null;s.remove();no(Error('offline'))};
  (window.OneSignalDeferred=window.OneSignalDeferred||[]).push(async O=>{try{await O.init({appId:APP_ID,serviceWorkerPath:'push/OneSignalSDKWorker.js',serviceWorkerParam:{scope:'/push/'}});
      O.User.PushSubscription.addEventListener('change',()=>told({id:O.User.PushSubscription.id||'',allowed:Notification.permission=='granted'}));
      O.Notifications.addEventListener('foregroundWillDisplay',e=>{e.preventDefault();news()});ok(O)}catch(e){sdk=null;no(e)}});
  document.head.append(s)});
async function start(ask){
  if(A)return A.pushOn(APP_ID,!!ask);// the answer comes back through onPush
  // Safari only asks straight after a tap, so this comes before anything is fetched.
  if(ask&&Notification.permission!='granted')await Notification.requestPermission();
  if(Notification.permission!='granted')return told({id:'',allowed:false});
  const O=await load();if(ask||!O.User.PushSubscription.optedIn)await O.User.PushSubscription.optIn();told({id:O.User.PushSubscription.id||'',allowed:true})}
async function stop(){if(A)return A.pushOff();if(sdk)(await sdk).User.PushSubscription.optOut()}
async function tag(k,v){if(A)return A.pushTag(k,v);const O=await load();v?O.User.addTag(k,v):O.User.removeTag(k)}
function tags(){for(const [k,v] of [['daily',S.daily?'1':''],['update',S.update&&canUpdate?number():'']])if((S.tags[k]||'')!=v){S.tags[k]=v;keep();tag(k,v).catch(()=>{})}}

/* ---------- this phone ---------- */
let sent='';
async function tellServer(){const a=me(),id=phone.id;if(!a||!id)return;const b={sub:id,turn:on('turn'),friend:on('friend'),nudge:on('nudge')},key=JSON.stringify([a.id,b]);if(key==sent)return;
  sent=key;try{await window.ACCT.api('push',b)}catch(e){if(sent==key)sent=''}}
function told(p){const was=busy;phone={id:p.id||'',allowed:!!p.allowed};
  if(was&&(p.asked||!A)){busy='';if(!phone.allowed){S[was]=false;keep();feel('err');toast(A||iPhone?"Allow notifications for Sqiggle in your phone's settings first":'Allow notifications for this site in your browser first')}}
  tellServer();if(phone.allowed)tags();draw()}
window.onPush=told;
const draw=()=>{if(document.querySelector('[data-push]')&&!document.querySelector('#vSettings[hidden]'))window.RU.kit.settingsAgain()};
async function flip(k,v=!on(k)){if(cant())return;S[k]=v;S.asked=true;keep();feel(v?'on':'off');
  if(v&&!phone.allowed){busy=k;try{await start(true)}catch(e){busy='';S[k]=false;keep();oops('Could not turn on notifications. Check your internet and try again.')}}
  else if(v&&!phone.id)start(false).catch?.(()=>{});
  else if(!wants()){await tellServer();tags();stop()}
  else{tellServer();tags()}
  draw()}

/* ---------- opening one ---------- */
function open(what){const [k,id]=String(what).split(':');K.closeSheets();
  if(k=='match'&&/^[\w-]{36}$/.test(id))window.ONLINE.openLater(id);else if(k=='poker'&&/^[\w-]{36}$/.test(id))window.TABLES.open();else if(k=='friends')window.YOU.openFriends();else if(k=='puzzles')window.RU.show('puzzles');
  else if(k=='play'&&/^[\w.]{3,20}$/.test(id)){window.RU.show('home');window.NUDGE.play(id)}else if(k=='update'&&canUpdate){window.RU.show('home');K.openUpdate()}}
function look(){const n=A?.pushOpened?.();if(n)return open(n);
  const m=/^#open=([\w:.-]{1,60})$/.exec(location.hash);if(m){history.replaceState?.(null,'',location.pathname+location.search);open(m[1])}}
// One arrived while the app is open: it isn't shown, and the page fetches the news itself.
function news(){window.ONLINE?.refresh();window.YOU?.fresh?.()}
window.onPushNews=news;window.onPushOpened=look;

const row=(k,t,n)=>`<div class="sr"><span>${t}<small>${n}</small></span><button type="button" class="tg" role="switch" data-push="${k}" aria-checked="${on(k)}" aria-label="${t}"></button></div>`;
window.PUSH={flip,cant,
  sum(){const c=cant();if(c)return 'Off';const l=[['turn','Your turn'],['friend','Friends'],['nudge','Nudges'],['daily','Daily puzzles'],['update','New versions']].filter(([k])=>on(k)).map(x=>x[1]);return l.length>3?l.length+' kinds on':l.length?l.join(' · '):'Off'},
  page(){const c=cant();if(c)return [`<p class="note">${c}</p>`];
    return [`<div class="glass set">${me()?row('turn','Your turn','A friend played, or your game ended')+row('friend','Friends','Someone wants to be friends, or said yes')+row('nudge','Nudges','A friend wants to play, or is waiting for you'):K.golink('sAcct','Sign in for games and friends','Notifications about them need your account')}${row('daily','Daily puzzles','Every morning at 9')}${canUpdate?row('update','New versions','At noon, when there is one to install'):''}</div>`,`<p class="note" style="margin-top:12px">These reach you even with Sqiggle closed.</p>`]},
  // After the first move against a friend, or the first friend request, once.
  offer(k='turn'){if(S.asked||cant()||on(k))return;S.asked=true;keep();toast(k=='turn'?'Want to know when they play back?':'Want to know when they answer?','Notify me',()=>{S.turn=S.friend=S.nudge=true;flip(k,true)})},
  signedIn(){sent='';if(wants())start(false)?.catch?.(()=>{})},
  // The server forgets the phone together with the sign-in.
  signedOut(){sent='';if(!S.daily&&!S.update&&(S.turn||S.friend||S.nudge))stop()?.catch?.(()=>{})}};
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();look();if(A&&wants())A.pushOn(APP_ID,false)};
addEventListener('hashchange',look);
if(!cant()&&wants()&&(A||Notification.permission=='granted'))start(false)?.catch?.(()=>{});
look();
})();
