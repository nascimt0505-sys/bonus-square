/* Optional account: sign in with email, Google or Discord, and keep games, players and settings the same on every phone.
   Without an account nothing here talks to the internet. The server is in rackup/server. */
(function(){
'use strict';
const K=window.RU.kit,{$,esc,sheet,closeTop,toast,oops,feel}=K,now=()=>Date.now();
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(_){return false}};
const AKEY='ru-acct',SKEY='ru-sync',PKEY='ru-signin';
const API=window.TEST_API||(location.protocol=='https:'?location.origin:K.WEB_URL.replace(/\/$/,''))+'/api/';
const NAMES={google:'Google',discord:'Discord'};
let me=get(AKEY),state='idle';// state: idle, busy, offline, full, error
const WHY={no_user:'Nobody has that username. Check the spelling.',self:"That's your own username.",already:'You are already friends.',need_username:'Add a username first, so friends can find you.',gone:'That request is no longer there.',too_many_friends:'One of you has too many friends already.',
  bad_login:"That email, username or password isn't right.",bad_password:'Use at least 8 characters for the password.',bad_username:'Use 3 to 20 letters, numbers, dots or underscores for the username.',username_taken:'Someone already has that username. Try another.',email_taken:'That email already has an account. Sign in instead.',bad_email:"That doesn't look like an email address.",bad_code:"That code isn't right. Check it and try again.",code_expired:'That code has run out. Ask for a new one.',too_many:'Too many tries. Wait an hour, then try again.',email_failed:'The email could not be sent. Try again in a minute.',not_ready:'This way to sign in is not switched on yet.',expired:'That sign-in took too long. Try again.',cancelled:'Sign-in was cancelled.',failed:'That sign-in did not work. Try again.',offline:'Could not connect. Check your internet and try again.'};
const why=e=>WHY[e]||'Something went wrong. Try again in a minute.';
async function call(path,body,token,wait){let r;try{r=await fetch(API+path,{method:'POST',signal:wait&&AbortSignal.timeout?.(wait),headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body||{})})}catch(_){throw Error('offline')}
  const d=await r.json().catch(()=>{if(r.ok)throw Error('offline');return {}});if(!r.ok)throw Error(d.error||'server');return d}

/* ---------- saving ----------
   shadow remembers what the server last had: key -> [fingerprint, time], with no fingerprint for deleted things.
   Anything whose fingerprint differs has changed on this phone. Anything missing here was deleted here. */
let shadow={},rev=0,stamp=0,pz={rev:0,items:{}};// pz is the same for puzzles: id -> [fingerprint, time]
function readShadow(){const s=get(SKEY);if(s&&me&&s.of==me.id){shadow=s.items||{};rev=s.rev||0;stamp=s.stamp;pz=s.pz||{rev:0,items:{}}}else{fresh();stamp=0}}
function fresh(){shadow={};rev=0;pz={rev:0,items:{}}}
const writeShadow=()=>{stamp=Math.random();return put(SKEY,{of:me.id,rev,stamp,items:shadow,pz})};
const stable=v=>Array.isArray(v)?'['+v.map(x=>stable(x===undefined?null:x)).join()+']':v&&typeof v=='object'?'{'+Object.keys(v).filter(k=>v[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+stable(v[k])).join()+'}':JSON.stringify(v);
function print(o){const s=stable(o);let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}
  a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return (4294967296*(2097151&b)+(a>>>0)).toString(36)}
// Everything on this phone, as key -> {d, h, u}. Opening a game changes its time but not its fingerprint.
function local(){const m=new Map(),DB=window.RU.DB,add=(k,id,d,u,h)=>m.set(k+':'+id,{k,id,d,u,h:print(h||d)});
  DB.games.forEach(({photo,remote,...g})=>{const {upd,...rest}=g;add('g',g.id,g,upd||1,rest)});
  DB.profiles.forEach(p=>add('p',p.id,p,p.created||1));add('s','set',{...window.RU.set},1);return m}
function changes(m){const out=[];
  m.forEach((x,key)=>{const s=shadow[key];if(s&&s[0]===x.h)return;out.push({k:x.k,id:x.id,upd:s?Math.max(x.k=='g'?x.u:now(),s[1]+1):x.u,d:x.d})});
  Object.entries(shadow).forEach(([key,s])=>{if(s[0]&&!m.has(key))out.push({k:key[0],id:key.slice(2),upd:Math.max(now(),s[1]+1),del:true})});return out}
function take(items,before){const DB=window.RU.DB,cur=local(),touched=new Set();
  for(const it of items){const key=it.k+':'+it.id,h=cur.get(key)?.h,was=before.get(key)?.h;
    // Changed on this phone while we were waiting: keep it, and send it next time.
    if(h!==was||(it.del&&K.playing(it.id))){shadow[key]=['',it.upd];continue}
    if(it.del){if(h!==undefined){it.k=='g'?K.forget(it.id):DB.profiles=DB.profiles.filter(p=>p.id!=it.id);touched.add(it.id)}shadow[key]=[null,it.upd];continue}
    let ok=true;
    if(it.k=='s')K.useSettings(it.d);
    else if(it.k=='g'){const g=it.d;ok=K.tidy(g)&&g.id==it.id&&Array.isArray(g.S.pids)&&g.S.pids.length==g.S.players.length&&g.S.pids.every(K.okId);
      if(ok){delete g.photo;delete g.remote;g.upd=it.upd;const o=DB.games.find(x=>x.id==g.id);o?Object.assign(o,g):DB.games.push(g)}}
    else{const p=K.tidyPlayer(it.d,it.id);const i=DB.profiles.findIndex(x=>x.id==it.id);i<0?DB.profiles.push(p):DB.profiles[i]=p}
    shadow[key]=[ok?undefined:null,it.upd];if(ok)touched.add(it.id)}
  // Fingerprints are taken after tidying, so a tidied copy doesn't look like a change.
  const after=local();let any=false;for(const it of items){const key=it.k+':'+it.id,s=shadow[key];if(s[0]===undefined)s[0]=after.get(key)?.h??null;if(after.get(key)?.h!==before.get(key)?.h)any=true}
  return any?touched:null}
/* Puzzles go along in the same call. Nothing is ever deleted, and the copy that is further along wins (see take in puzzles.js). */
const puzzles=()=>window.PUZ.saved(print);
function puzChanges(m){const out=[];for(const [id,h] of m){const s=pz.items[id];if(s&&(s[0]===h||window.PUZ.isOld(id))||!/^[a-z]{2,12}\d?:\d{1,6}$/.test(id))continue;out.push({id,h,upd:s?Math.max(now(),s[1]+1):1})}return out}
function takePuzzles(r,sent,before){const ids=new Set();
  for(const it of r.items){ids.add(it.id);pz.items[it.id]=[print(it.d),it.upd]}
  const at=puzzles(),moved=window.PUZ.take(r.items.map(it=>[it.id,it.d]),id=>at.get(id)!==before.get(id));if(!moved)throw Error('storage');
  // Left out by the server, so don't offer it again until it changes.
  if(!r.more)sent.forEach(x=>{if(!ids.has(x.id))pz.items[x.id]=[x.h,x.upd]});pz.rev=r.rev;return moved.size>0}
// The same person added on two phones becomes one player. Both phones pick the same one, the older.
function joinPlayers(){if($('sheets').children.length&&!$('acctS'))return;const DB=window.RU.DB,by={},to={};
  DB.profiles.slice().sort((a,b)=>(a.created||0)-(b.created||0)||(a.id<b.id?-1:1)).forEach(p=>{const n=p.name.trim().toLowerCase();if(by[n]){to[p.id]=by[n].id;if(p.me)by[n].me=true;if(!by[n].e&&!by[n].a){if(p.e)by[n].e=p.e;if(p.a)by[n].a=p.a}}else by[n]=p});
  let mine=false;Object.values(by).sort((a,b)=>(a.created||0)-(b.created||0)||(a.id<b.id?-1:1)).forEach(p=>{if(p.me){if(mine)delete p.me;mine=true}});
  if(!Object.keys(to).length)return;DB.profiles=DB.profiles.filter(p=>!to[p.id]);DB.games.forEach(g=>{g.S.pids=g.S.pids.map(id=>to[id]||id)})}

let running=null,again=false,timer=0;
const touch=(wait=4000)=>{if(!me)return;clearTimeout(timer);timer=setTimeout(sync,window.TEST_API?150:wait)};
function sync(){if(!me)return Promise.resolve(false);if(running){again=true;return running}clearTimeout(timer);
  return running=run().finally(()=>{running=null;paint();if(again){again=false;touch()}})}
async function run(){const who=me;state='busy';paint();
  try{const s=get(SKEY);
    // Another tab saved, or this phone's games were wiped: compare everything afresh rather than take a gap for a delete.
    if(!s||s.of!=me.id||s.stamp!==stamp||(!window.RU.DB.games.length&&!window.RU.DB.profiles.length&&Object.keys(shadow).some(k=>k!='s:set'&&shadow[k][0])))fresh();
    if(!puzzles().size)pz={rev:0,items:{}};
    let news=false,puz=false,more=true,moved=new Set(),rounds=0;
    while(more){const before=local(),out=changes(before);let size=0,n=0;while(n<out.length&&n<150&&size<1.5e6)size+=JSON.stringify(out[n++]).length;
      const pb=puzzles(),pout=puzChanges(pb),ps=[];for(let i=0,b=0;i<pout.length&&i<150&&b<1e6;i++){const d=window.PUZ.get(pout[i].id);b+=JSON.stringify(d).length;ps.push({...pout[i],d})}
      const r=await call('sync',{since:rev,items:out.slice(0,n),puz:{since:pz.rev,items:ps.map(({id,upd,d})=>({id,upd,d}))}},who.token);if(me!==who)return false;
      if(r.puz&&takePuzzles(r.puz,ps,pb))puz=true;
      (take(r.items,before)||[]).forEach(id=>moved.add(id));rev=r.rev;if(!r.more&&n==out.length)joinPlayers();
      if(!K.store())throw Error('storage');writeShadow();
      if(r.dev&&!me.dev)news=true;Object.assign(me,{email:r.email,name:r.name,username:r.username,dev:!!r.dev});
      more=(r.more||changes(local()).length>0||r.puz&&(r.puz.more||puzChanges(puzzles()).length>0))&&++rounds<80}
    me.at=now();put(AKEY,me);state='idle';if(moved.size||news)K.refresh(moved);else if(puz)K.homeAgain();if(news)setTimeout(()=>window.YOU?.secret(),2600);window.YOU?.sendCard();return true}
  catch(e){if(me!==who)return false;const m=e.message;
    if(m=='signed_out'){drop();toast('You were signed out. Your games are still on this phone.');K.refresh(new Set());return false}
    state=m=='offline'?'offline':m=='full'||m=='storage'?'full':'error';if(state=='error')console.error(e);return false}}
function drop(){window.YOU?.signedOut();me=null;window.ONLINE?.signedOut();window.PUSH?.signedOut();window.HERE?.signedOut();window.TABLES?.signedOut();put(AKEY,null);put(SKEY,null);fresh();state='idle'}

/* ---------- signing in ---------- */
async function signedIn(r){me={token:r.token,email:r.email,name:r.name,username:r.username,id:Math.random().toString(36).slice(2)};put(AKEY,me);put(SKEY,null);readShadow();writeShadow();feel('add');while($('acctS'))closeTop();
  const n=window.RU.DB.games.length;K.refresh(new Set());toast('Signed in. Saving your games…');window.YOU?.signedIn();window.ONLINE?.signedIn();window.PUSH?.signedIn();window.TABLES?.signedIn();window.HERE?.signedIn();
  if(await sync()){const m=window.RU.DB.games.length;toast(m>n?`Signed in. ${m-n} saved game${m-n==1?'':'s'} added to this phone.`:'Signed in. Your games are saved online.')}}
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
async function leaveFor(p){const secret=b64(crypto.getRandomValues(new Uint8Array(32)));
  const claim=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(secret))));
  put(PKEY,{secret,at:now()});location.href=API+`auth/start/${p}?claim=${claim}&to=${window.Android?.signInResult?'app':'web'}`}
// Back from Google or Discord, with "code=…" or "error=…".
async function comeBack(q){const p=get(PKEY),v=new URLSearchParams(q);put(PKEY,null);if(me)return;if(v.get('error'))return oops(why(v.get('error')));
  if(!p||now()-p.at>6e5)return oops(why('expired'));toast('Signing you in…');
  try{await signedIn(await call('auth/finish',{code:v.get('code'),secret:p.secret}))}catch(e){oops(why(e.message))}}
function lookForReturn(){const n=window.Android?.signInResult?.();if(n)return comeBack(n);
  if(location.hash.startsWith('#signin?')){const q=location.hash.slice(8);history.replaceState?.(null,'',location.pathname);comeBack(q)}}

const ago=t=>{const m=Math.floor((now()-t)/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.floor(m/60)+' h ago':new Date(t).toLocaleDateString()};
const status=()=>state=='busy'?'Saving…':state=='offline'?'Offline. Will save when you are back online':state=='full'?'Out of space. New games are not being saved online':state=='error'?'Could not save. Will try again':me.at?'Saved '+ago(me.at):'Not saved yet';
const label=()=>me.username||me.email||me.name||'Signed in';
function row(){return location.hostname==K.OLD_HOST?'':`<div class="glass set">${K.golink('sAcct',me?esc(label()):'Sign in',me?`<span id="acSt">${status()}</span>`:'Keep your games and puzzles if you change phones')}</div>`}
function paint(){const a=$('acSt'),b=$('acSt2');if(me){if(a)a.textContent=status();if(b)b.textContent=status()}}
function open(){return me?openAccount():openSignIn()}
const field=(id,name,type,extra)=>`<label class="fld"><span class="mono lbl">${name}</span><input type="${type}" id="${id}" ${extra}></label>`;
function openSignIn(){const w=sheet('<div id="acctS"></div>',{title:'Sign in'}),box=w.querySelector('#acctS');let on=null,email='',step='in',busy=false,msg='';
  const link=(id,l)=>`<button type="button" class="link" id="${id}" style="margin:14px auto 0;display:block">${l}</button>`;
  const send=(l,b)=>`<p class="note" role="alert" style="margin-top:8px;color:var(--bad)">${esc(msg)}</p><button class="big pri" style="margin-top:10px"${busy?' disabled':''}>${busy?b:l}</button>`;
  const intro='<p class="note">Your games, players, puzzles and settings are saved to your account, so they follow you to a new phone. What is already here is added to it. The app works the same without one.</p>';
  const others=()=>Object.keys(NAMES).filter(p=>on[p]).map(p=>`<button type="button" class="big glass" id="ac-${p}" style="margin-top:10px">Continue with ${NAMES[p]}</button>`).join('');
  const forms={
    in:()=>intro+others()+`<form>${field('acLogin','Email or username','text','autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="190"')}${field('acPass','Password','password','autocomplete="current-password" maxlength="200"')}${send('Sign in','Signing in…')}</form>${link('acGoUp','New here? Create an account')}${on.email?link('acGoMail','Email me a sign-in code instead'):''}`,
    up:()=>intro+others()+`<form>${field('acUser','Username','text','autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20"')}${field('acEmail','Email','email','autocomplete="email" inputmode="email" maxlength="190"')}${field('acPass','Password','password','autocomplete="new-password" maxlength="200" placeholder="At least 8 characters"')}
      <p class="note" style="margin-top:10px">${on.email?'':'There is no way to reset a forgotten password yet, so keep it somewhere safe.'}</p>${send('Create account','Creating…')}</form>${link('acGoIn','I already have an account')}`,
    mail:()=>`<p class="note">We email you a 6-digit code. This also works if you forgot your password. If this is your first code, your old password stops working and your other phones need to sign in again.</p><form>${field('acEmail','Email','email','autocomplete="email" inputmode="email" maxlength="190"')}${send('Email me a code','Sending…')}</form>${link('acGoIn','Use a password')}`,
    code:()=>`<p class="note">We sent a 6-digit code to <b>${esc(email)}</b>. If you can't see it, look in your spam folder.</p><form><input type="text" class="codein" id="acCode" inputmode="numeric" autocomplete="one-time-code" maxlength="7" aria-label="Code from the email" style="margin-top:14px">${send('Sign in','Checking…')}</form>${link('acGoMail','Get a new code')}`};
  // Redrawing keeps what was typed.
  const draw=()=>{const had={};box.querySelectorAll('input').forEach(i=>had[i.id]=i.value);w.querySelector('h2').textContent=step=='up'?'Create an account':'Sign in';
    box.innerHTML=on===null?`${intro}<p class="note" style="margin-top:14px">${msg?esc(msg):'Connecting…'}</p>`:!on.password?`${intro}<p class="note" style="margin-top:14px">Sign-in is not switched on yet. Try again later.</p>`:forms[step]();
    box.querySelectorAll('input').forEach(i=>{if(had[i.id]!==undefined)i.value=had[i.id]});if(step=='code')$('acCode').focus()};
  const to=s=>{step=s;msg='';draw()},v=id=>$(id).value.trim();
  const go=async fn=>{busy=true;msg='';draw();try{await fn()}catch(e){msg=why(e.message);feel('err')}busy=false;if(box.isConnected)draw()};
  draw();call('status').then(r=>{on=r},e=>{msg=why(e.message)}).then(draw);
  w.addEventListener('submit',e=>{e.preventDefault();if(busy)return;const pw=$('acPass')?.value;
    if(step=='in'){const login=v('acLogin');go(async()=>signedIn(await call('auth/password',{login,password:pw})))}
    else if(step=='up'){const b={username:v('acUser'),email:v('acEmail'),password:pw};go(async()=>signedIn(await call('auth/signup',b)))}
    else if(step=='mail'){email=v('acEmail');go(async()=>{await call('auth/email',{email});step='code'})}
    else{const code=v('acCode');go(async()=>signedIn(await call('auth/verify',{email,code})))}});
  w.addEventListener('click',e=>{const id=(e.target.closest('button')||{}).id||'';if(busy)return;const s={acGoIn:'in',acGoUp:'up',acGoMail:'mail'}[id];if(s)to(s);else if(id.startsWith('ac-'))leaveFor(id.slice(3))})}
function openAccount(wantName){const w=sheet('<div id="acctS"></div>',{title:'Your account'}),box=w.querySelector('#acctS');let ask='',msg='',busy=false;
  const n=()=>window.RU.DB.games.length,photos=()=>window.RU.DB.games.filter(g=>g.photo).length;
  const draw=()=>{box.innerHTML=ask=='out'?`<p class="note">Your online copy stays, and you can sign in again any time. Should your games and puzzles stay on this phone too?</p><p class="note" role="alert" style="color:var(--bad)">${esc(msg)}</p>
      <button type="button" class="big pri" id="aoKeep" style="margin-top:14px"${busy?' disabled':''}>Sign out and keep them here</button><button type="button" class="glass big" id="aoClear" style="margin-top:10px;color:var(--bad)"${busy?' disabled':''}>Sign out and remove them</button>${photos()?`<p class="note" style="margin-top:8px">Removing them also deletes ${photos()} board photo${photos()==1?'':'s'}, which ${photos()==1?'is':'are'} only on this phone.</p>`:''}`
    :ask=='del'?`<p class="note">This deletes your account and everything saved online, for good. Your other phones are signed out. Games already on a phone stay there.</p><p class="note" role="alert" style="color:var(--bad)">${esc(msg)}</p><button type="button" class="glass big" id="adGo" style="margin-top:14px;color:var(--bad)"${busy?' disabled':''}>${busy?'Deleting…':'Delete my account'}</button><button type="button" class="big pri" id="acBack" style="margin-top:10px">Keep my account</button>`
    :`<div class="glass set"><div class="sr"><span>${esc(label())}<small id="acSt2">${status()}</small></span></div>${me.username&&me.email?`<div class="sr"><span>Email<small>${esc(me.email)}</small></span></div>`:''}${K.golink('acName',me.username?'Change username':'Add a username')}</div><p class="note" style="margin-top:12px">${n()} game${n()==1?'':'s'}, your players, your puzzles and your settings are kept the same on every phone where you sign in. Board photos stay on the phone that took them.</p>
      <button type="button" class="big pri" id="acNow" style="margin-top:14px">Save now</button><button type="button" class="glass big" id="acOut" style="margin-top:10px">Sign out</button><button type="button" class="link" id="acDel" style="margin:16px auto 0;display:block;color:var(--bad)">Delete account</button>`};
  const name=()=>{const old=me.username||'',s=sheet(`<form id="auF">${field('auN','Username','text',`autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" value="${esc(old)}"`)}<p class="note" style="margin-top:8px">3 to 20 letters, numbers, dots or underscores. You can sign in with it instead of your email if your account has a password.</p><p class="note" id="auM" role="alert" style="color:var(--bad)"></p><button class="big pri" style="margin-top:10px">Save username</button></form>`,{title:old?'Change username':'Add a username'});
    s.addEventListener('submit',async e=>{e.preventDefault();const b=s.querySelector('.pri');if(b.disabled)return;b.disabled=true;try{const r=await call('username',{username:s.querySelector('#auN').value},me.token);me.username=r.username;put(AKEY,me);closeTop();feel('add');toast('Username saved');if(box.isConnected)draw();K.refresh(new Set())}catch(x){b.disabled=false;s.querySelector('#auM').textContent=why(x.message);feel('err')}})};
  if(wantName)name();draw();
  const out=async clear=>{busy=true;msg='';draw();
    if(clear&&!await sync()){busy=false;msg='Your latest games are not saved online yet, so nothing was removed. Check your internet and try again.';return draw()}
    const t=me?.token;drop();if(t)call('signout',{},t).catch(()=>{});if(clear){K.clear();window.PUZ.clear()}closeTop();K.refresh(new Set());toast(clear?'Signed out. Games and puzzles removed from this phone.':'Signed out')};
  w.addEventListener('click',async e=>{const id=(e.target.closest('button')||{}).id;if(!id||busy)return;
    if(id=='acNow')sync();else if(id=='acName')name();else if(id=='acOut'){ask='out';draw()}else if(id=='acDel'){ask='del';draw()}else if(id=='acBack'){ask='';msg='';draw()}
    else if(id=='aoKeep')out(false);else if(id=='aoClear')out(true);
    else if(id=='adGo'){busy=true;draw();try{await call('delete-account',{},me.token);drop();closeTop();K.refresh(new Set());toast('Account deleted. Your games are still on this phone.')}catch(x){busy=false;msg=why(x.message);draw()}}})}

// Calls for friends, made as the signed-in person.
async function api(path,body){const who=me;try{return await call(path,body,who?.token,2e4)}catch(e){if(e.message=='signed_out'&&me===who&&me){drop();K.refresh(new Set())}throw Object.assign(Error(why(e.message)),{code:e.message})}}
window.ACCT={touch,row,open,sync,api,addName:()=>openAccount(true),get me(){return me},get state(){return state}};
readShadow();
const resume=window.onAppResume;window.onAppResume=()=>{resume?.();lookForReturn();if(me)sync()};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&!window.Android)me&&sync();else if(document.visibilityState=='hidden'&&me&&(changes(local()).length||puzChanges(puzzles()).length))sync()});
addEventListener('online',()=>me&&sync());addEventListener('hashchange',lookForReturn);
lookForReturn();if(me)sync();window.YOU?.start();
if(document.querySelector('#vSettings:not([hidden])'))K.refresh(new Set());
})();
