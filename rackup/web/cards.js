/* Poker against a table of computer players, played with free credits. The rules are in deck.js; this draws the tables and takes turns, and cardfx.js makes them move.
   It borrows the Games page: puzzles.js hands over to it while a table is open. Loaded before app.js, so everything from there is looked up when needed.
   Credits (set.chips) and the last day the daily ones were taken (set.chday) travel with the settings, so they follow an account. An open table stays on this phone. */
(function(){
'use strict';
const D=window.DECK,K=()=>window.RU.kit,S=()=>window.RU.set,$=id=>document.getElementById(id),num=n=>n.toLocaleString();
const DAILY=500,PUZZLE=100,REFILL=200,LOW=50;
// name, big blind, credits you sit down with, colour, icon. the credits are only where the ruler starts: you can bring any amount, and the blinds follow it (blinds in deck.js). Apps before 3.56 know no other blinds than these.
const STAKES=[['Small',10,500,'#7fcf9b',0],['Medium',50,2500,'#5ab8ff',2],['Big',200,10000,'#a98bff',3],['High',1000,50000,'#ff9d5c',1],['Grand',2000,100000,'#ff7d9c','<path d="M12 3.500l2.500 5.700 6.100.6-4.600 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.600-4.100 6.100-.6z"/>'],['Royal',10000,500000,'#ffc93d','<path d="M4 18.500h16M4.500 15L3.500 7l5 3.500L12 5l3.500 5.500 5-3.500-1 8z"/>']],LEAST=100,FEW=10,MOST=1e8;// you bring at least FEW big blinds, and at most MOST credits; server/poker.js has the same
const SEATS=6;// players at a table, with you
const KEY='ru-cards';let M={v:1,pk:null};
try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.v==1)M=d}catch(_){}
let on='',raising=0,tm=0;const FX=window.CARDFX;

/* ---------- credits ---------- */
const chips=()=>Math.max(0,Math.round(S().chips)||0),today=()=>window.PUZ.today();
function save(){try{localStorage.setItem(KEY,JSON.stringify(M))}catch(_){}}
function add(n){if(!n)return;S().chips=Math.min(1e9,chips()+n);K().saveSet();window.ACCT?.touch(12000)}
const canDaily=()=>S().chday!=today();
const atTable=()=>(M.pk&&!M.pk.tour?M.pk.seats[0].stack+(M.pk.over?0:M.pk.seats[0].put):0),canRefill=()=>!canDaily()&&chips()<LOW&&atTable()<LOW;
function claim(){if(canDaily()){S().chday=today();add(DAILY);K().feel('earn');K().toast(`+${DAILY} credits`)}else if(canRefill()){add(REFILL);K().feel('add');K().toast(`+${REFILL} credits`)}again()}
// For a puzzle of today that was just solved. Returns how many credits it gave.
function earn(){if(!S().cards)return 0;add(PUZZLE);return PUZZLE}
const MORE=1e6,dev=()=>!!window.ACCT?.me?.dev;// the developer's account can add as many as it likes
function wallet(){const w=K().sheet('',{title:'Credits'}),draw=()=>{w.querySelector('.body').innerHTML=`<div class="cw"><b class="cw-n">${num(chips())}</b>${M.pk&&!M.pk.tour?`<p class="note">and ${num(M.pk.seats[0].stack)} at the poker table</p>`:''}
    <button type="button" class="big pri" data-cw${canDaily()||canRefill()?'':' disabled'}>${canDaily()?`Get today's ${DAILY}`:canRefill()?`Get ${REFILL} to keep playing`:'More tomorrow'}</button><button type="button" class="big glass" data-cs>Unlock cards and tables</button>
    ${dev()?`<button type="button" class="big glass" data-cm>Add ${num(MORE)} credits</button>`:''}
    <ul><li><b>${DAILY}</b> free credits every day</li><li><b>${PUZZLE}</b> for each of today's puzzles you solve</li><li><b>${REFILL}</b> whenever you run out</li></ul>
    <p class="note">Credits are just for fun. They can't be bought, sold or swapped for anything.</p></div>`};draw();
  w.addEventListener('click',e=>{if(e.target.closest('[data-cm]')&&dev()){add(MORE);K().feel('earn');again();return draw()}if(e.target.closest('[data-cs]')){K().closeTop();return X2().shop('b')}if(e.target.closest('[data-cw]')){claim();draw()}})}

/* ---------- drawing ---------- */
const PIP=['M12 2.500C8.500 6.500 4 9.300 4 13.400a4.100 4.100 0 0 0 7 3c-.2 2.200-1 3.900-2.400 5.100h6.800c-1.400-1.200-2.200-2.900-2.400-5.100a4.100 4.100 0 0 0 7-3c0-4.100-4.500-6.900-8-10.900z','M12 21C6 16 3 12.600 3 8.900a4.900 4.900 0 0 1 9-2.700 4.900 4.900 0 0 1 9 2.700C21 12.600 18 16 12 21z','M12 2l7.500 10L12 22 4.500 12z','M12 2.500a4.300 4.300 0 0 1 3.600 6.650 4.300 4.300 0 1 1-2.500 7.100c.2 2.350.9 4.050 2.300 5.250H8.600c1.400-1.200 2.100-2.900 2.300-5.250a4.300 4.300 0 1 1-2.500-7.100A4.300 4.300 0 0 1 12 2.500z'];
const suitSVG=s=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PIP[s]}"/></svg>`;
// at names the place on the table, so a card only moves in the first time it is seen there. A card that comes in turning over has its back on it.
function card(c,at,cls=''){if(c==null)return X2().back();const m=FX.card(at)||(cls=='hit'?FX.once('hit'+at,'hop',500,300):'');
  return `<span class="cd u${D.suit(c)} ${cls}${m}" role="img" aria-label="${D.label(c)}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}${m.startsWith(' mv')?X2().back():''}</span>`}
const btn=(k,l,cls='glass',more='')=>`<button type="button" class="${cls}" data-c="${k}"${more}>${l}</button>`,off=x=>x?'':' disabled';
const svg=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const COIN='<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4.500"/><path d="M12 3.500v4M12 16.500v4M3.500 12h4M16.500 12h4"/>';
const short=FX.num;// for the table, where there is little room
const GAMES={pk:{name:'Poker',icon:'<path d="M12 3C9 6.800 4.500 9.200 4.500 13a3.800 3.800 0 0 0 6.700 2.500c-.1 2.200-.9 3.900-2.400 5h6.400c-1.500-1.100-2.300-2.800-2.400-5A3.800 3.800 0 0 0 19.500 13C19.500 9.200 15 6.800 12 3z"/>'}};

const broke=()=>`<div class="cd-out"><p>${canDaily()?'Your free credits for today are waiting.':canRefill()?'You are out of credits. Here are some more.':'Not enough credits for this one.'}</p>${canDaily()||canRefill()?btn('claim',`Get ${canDaily()?DAILY:REFILL} credits`,'big pri'):btn('wallet','How to get more','big glass')}</div>`;

/* ---------- how much to bring ---------- */
// A pile of n chips in the colour of the table (--pc). loose: one more, on its way.
const pile=(n,loose)=>{const chip=(y,x=0)=>`<g transform="translate(${x} ${y})"><path class="s" d="M4 20v9c0 7 14 12 32 12s32-5 32-12v-9z"/><path class="e" d="M16 30.500v8M36 34v7M56 30.500v8"/><ellipse class="t" cx="36" cy="20" rx="32" ry="13"/><ellipse class="i" cx="36" cy="20" rx="21" ry="8"/></g>`;
  return `<svg class="by-c" viewBox="0 0 72 96" aria-hidden="true">${[...Array(n)].map((_,i)=>chip(53-i*9,i%2?1.500:-1)).join('')}${loose?`<g transform="rotate(-24 36 20)">${chip(-2,4)}</g>`:''}</svg>`};
// The marks stand closer together towards the ends, like on a wheel seen from the front.
const MARKS=[...Array(29)].map((_,i)=>{const a=(i/14-1)*1.15;return `<i${i%2?'':' class="l"'} style="left:${(50+50*Math.sin(a)/Math.sin(1.15)).toFixed(2)}%;opacity:${(.35+.65*Math.cos(a)).toFixed(2)}"></i>`}).join('');
// The slider is even in steps of times, not of plus, so that small and large amounts are both easy to hit. A tap on the number types one.
const sizeOf=n=>STAKES.filter(s=>s[2]<=n).at(-1)||STAKES[0];// the table that an amount belongs to
// start: the amount it opens with. fixed: the big blind of a table that is already there; without it the blinds follow the amount.
function buyIn(start,go,yes='Buy in',fixed){const lo=fixed?fixed*FEW:LEAST,hi=Math.min(chips(),MOST);if(hi<lo)return K().toast(`You need ${num(lo)} credits for that`);
  const fit=v=>Math.max(lo,Math.min(hi,Math.round(v)||lo)),nice=v=>{const s=10**Math.max(0,Math.floor(Math.log10(v))-1);return Math.round(v/s)*s};
  let n=fit(start),tall=0;const w=K().sheet(`<p class="by-h">You have <b>${num(chips())}</b> credits</p><div class="by-m"><span class="by-p"></span><span><input type="text" inputmode="numeric" autocomplete="off" class="by-n" aria-label="Credits to bring"><small class="by-e" aria-live="polite"></small></span></div>
    <div class="by-r">${MARKS}<u></u><input type="range" min="0" max="1000" aria-label="How much to bring"${hi>lo?'':' disabled'}></div><button type="button" class="big pri" data-go>${yes}</button>`,{title:'Buy-in',cls:'by'});
  const t=w.querySelector('.by-n'),r=w.querySelector('[type=range]'),b=w.querySelector('[data-go]'),e=w.querySelector('.by-e');
  const show=typed=>{const ok=n>=lo&&n<=hi,x=hi>lo?Math.log(fit(n)/lo)/Math.log(hi/lo):1,h=2+Math.round(x*4);const bb=fixed||D.blinds(n);if(!typed)t.value=num(n);w.style.setProperty('--pc',sizeOf(fixed?start:n)[3]);t.style.width=Math.max(2,t.value.length)*.6+'em';r.value=x*1000;r.parentNode.style.setProperty('--at',x);b.disabled=!ok;
    if(h!=tall)w.querySelector('.by-p').innerHTML=pile(tall=h);e.textContent=ok?`Blinds ${num(bb/2)} and ${num(bb)}`:n<lo?`At least ${num(lo)}`:`At most ${num(hi)}`;r.setAttribute('aria-valuetext',num(n))};show();
  r.addEventListener('input',()=>{const x=r.value/1000,was=n;n=x<=0?lo:x>=1?hi:fit(nice(lo*(hi/lo)**x));if(n!=was)K().feel('pkSlide',x);show()});
  t.addEventListener('focus',()=>t.select());t.addEventListener('input',()=>{const d=t.value.replace(/\D/g,'').slice(0,10);n=+d;t.value=d?num(n):'';show(true)});
  const done=()=>{if(b.disabled)return;delete M.buy;if(!fixed)M.bring=n;save();K().closeTop();go(n)};t.addEventListener('keydown',ev=>{if(ev.key=='Enter'){ev.preventDefault();done()}});b.addEventListener('click',done)}
// More credits from what you have besides the table, between two hands or once you have folded.
const canMore=T=>{const s=T?.seats[seatMe()];return !!s&&!T.tour&&(!!T.over||!T.n||s.fold)};
function more(){const T=M.pk;if(!canMore(T))return;buyIn(T.buy,n=>{if(M.pk!=T||!canMore(T)||n>chips())return;add(-n);const me=T.seats[0],bb=D.blinds(me.stack+=n);
  // With a lot more in front of you the blinds go up too, and the computer players bring more.
  if(bb>T.bb){T.up=bb;T.buy=me.stack}K().feel('earn');save();again()},'Add to your stack',T.bb)}

/* ---------- your numbers ---------- */
// The totals are in the settings (ckn, see decks.js) and follow an account. The last hands (M.log) stay on this phone.
function told(T,me){const s=T.seats[me],o=T.over;if(!s.c?.length||s.c[0]==null)return;const n=o.won[me],k=T.board.length==5&&!s.fold?D.kind(D.best([...s.c,...T.board])):-1;
  (M.log=M.log||[]).unshift({c:s.c,b:T.board,n:n-s.put,tour:T.tour?1:0,t:s.fold?'Folded':k>=0&&o.shown?HAND(k):n?'Everyone folded':'',bb:T.bb});M.log.length=Math.min(M.log.length,20);
  X2().played(T.tour?0:n,n>0);X2().won(n,o.shown?k:0);save()}
function stats(){const g=S().ckn||{},mini=c=>`<span class="cd${D.suit(c)%3?' red':''}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}</span>`,l=M.log||[],box=(a,t)=>`<div><b>${a}</b><small>${t}</small></div>`;
  K().sheet(`<div class="st-g">${box(num(g.n||0),'Hands played')}${box(g.n?Math.round((g.x||0)/g.n*100)+'%':'0%','Hands won')}${box(short(g.r||0,true),'Biggest pot')}${box(g.k?HAND(g.k):'None yet','Best winning hand')}${g.t?box(num(g.t),'Tournaments')+box(num(g.tw||0),'Tournaments won'):''}</div>
    <p class="mono lbl">Last hands</p>${l.length?`<ul class="st-l">${l.map(h=>`<li><span class="cd-l">${h.c.map(mini).join('')}</span><span class="cd-l b">${h.b.map(mini).join('')}</span><span class="st-n"><b${h.n>0?' class="w"':''}>${h.n>0?'+':h.n<0?'−':''}${short(Math.abs(h.n),true)}</b><small>${[h.t,h.tour?'Tournament':''].filter(x=>x).join(', ')}</small></span></li>`).join('')}</ul>`:'<p class="note">Play a hand and it shows up here.</p>'}`,{title:'Your poker',cls:'st'})}

/* ---------- poker ---------- */
const bot=n=>D.BOTS.find(b=>b.name==n)||D.BOTS[0],seg=(k,list,now)=>`<span class="seg" role="group">${list.map(([v,l])=>`<button type="button" data-c="${k}${v}" aria-pressed="${v==now}">${l}</button>`).join('')}</span>`;
// The poker page shows the table on this phone, or one with friends (tables.js).
const net=()=>M.vs=='net',X=()=>window.TABLES,cur=()=>net()?X().T:M.pk,seatMe=()=>net()?X().me:0,mine=()=>{const T=cur();return !!T&&T.turn==seatMe()};
const against=()=>`<div class="pk-o"><span>Play with</span>${seg('vs',[['cpu','Computer'],['net','Friends']],net()?'net':'cpu')}</div>`;
function pkHTML(){if(net())return X().html();const T=M.pk;if(T)return felt(T,0);return `<div class="pk-0">${purse()}${against()}
    <div class="pk-o"><span>Game</span>${seg('mode',[['cash','Cash'],['tour','Tournament']],M.mode||'cash')}</div>
    ${M.mode=='tour'?tours():`<div class="sec"><span class="mono">Tables</span><span class="mono">Buy-in</span></div>
    <div class="glass pz-g">${STAKES.map(([n,bb,buy,col,ic],i)=>{const c=chips(),ok=c>=buy||!i&&c>=LEAST;return `<button type="button" class="pz-c" data-c="sit${i}" style="--pc:${col}"${off(ok)}><span class="pz-i">${typeof ic=='number'?suitSVG(ic):svg(ic)}</span><span class="pz-n"><b>${n}</b><small>Blinds ${num(bb/2)} and ${num(bb)}</small></span><span class="pz-s">${num(buy)}</span></button>`}).join('')}</div>`}${chips()<LEAST?broke():''}${btn('stats','Stats and last hands','link')}</div>`}
// Tournaments against the computer: the same six sizes, but what you pay is fixed and only the places count (deck.js).
const PLACE=['','1st','2nd','3rd','4th','5th','6th'],first=fee=>Math.round(fee*SEATS*D.PAYS[0]),second=fee=>Math.round(fee*SEATS*D.PAYS[1]);
const tours=()=>`<div class="sec"><span class="mono">Tournaments</span><span class="mono">Buy-in</span></div>
    <div class="glass pz-g">${STAKES.map(([n,,fee,col,ic],i)=>`<button type="button" class="pz-c" data-c="tour${i}" style="--pc:${col}"${off(chips()>=fee)}><span class="pz-i">${typeof ic=='number'?suitSVG(ic):svg(ic)}</span><span class="pz-n"><b>${n}</b><small>First place wins ${num(first(fee))}</small></span><span class="pz-s">${num(fee)}</span></button>`).join('')}</div>`;
function enter(i){const [n,,fee,col]=STAKES[i],w=K().sheet(`${pile(4)}<h3>${n} tournament</h3><p>${SEATS} players start with ${num(D.TOUR.chips)} chips each. The blinds go up every ${D.TOUR.hands} hands, and you play until your chips are gone.</p><div class="to-p"><div><b>${num(first(fee))}</b><small>1st place</small></div><div><b>${num(second(fee))}</b><small>2nd place</small></div></div><button type="button" class="big pri" data-y>Buy in for ${num(fee)}</button>`,{title:`${n} tournament`,cls:'by lv'});w.style.setProperty('--pc',col);
  w.querySelector('[data-y]').addEventListener('click',()=>{K().closeTop();if(M.pk||chips()<fee)return;add(-fee);M.pk=D.tour(['You',...D.bots(SEATS-1)],fee);M.pk.tour.i=i;deal();K().feel('start');save();again()})}
// Paid as soon as your place is known, and only once.
function finished(T){const p=T.seats[0].place;if(!p||T.tour.paid)return;T.tour.paid=1;add(D.prize(T,p));const g=S().ckn={...(S().ckn||{})};g.t=(g.t||0)+1;if(p==1)g.tw=(g.tw||0)+1;K().saveSet()}
const X2=()=>window.DECKS,purse=()=>`<div class="of-n"><div><span>Your credits</span><b>${num(chips())}</b></div>${btn('wallet',svg('<path d="M12 5v14M5 12h14"/>'),'glass',' aria-label="Get credits"')}${btn('shop',svg('<rect x="8.500" y="5" width="11" height="15.500" rx="2.500"/><path d="M5.500 17.500L4 6.700A2 2 0 0 1 5.700 4.400L13 3.300"/>')+'Customize')}</div>`;
const SLOT='<span class="cd slot" aria-hidden="true"></span>';
const dealer='<i class="pk-d" title="Dealer">D</i>',dealtIn=T=>T.n>0&&!!T.board,EYE=svg('<path d="M3 12c2.500-4 5.500-6 9-6s6.500 2 9 6c-2.500 4-5.500 6-9 6s-6.500-2-9-6z"/><circle cx="12" cy="12" r="2.600"/>');
// What someone just did shows over their face for a moment. was: what each seat said last, and since when.
const FLASH=1300;let was={id:0,s:[]};
function flash(T,me){const id=T.bb+'.'+T.seats.length+T.seats.map(s=>s.name),fresh=was.id!=id,l=T.seats.map(s=>[T.n,T.board?.length,s.say].join()),w=T.seats.map(s=>/^(Fold|Check|Call|Raise|Bet|All in)/.exec(s.say)?.[0]),ch=l.map((k,i)=>!fresh&&i!=me&&w[i]&&was.s[i]?.[0]!=k),many=ch.filter(x=>x).length>1;
  was={id,s:l.map((k,i)=>ch[i]&&!many?[k,Date.now()]:!fresh&&was.s[i]?.[0]==k?was.s[i]:[k,0])};return was.s.map(([,t],i)=>w[i]&&Date.now()-t<FLASH?[w[i],Date.now()-t]:null)}
// After a showdown: who has the best hand, and which cards it is made of.
function shown(T){const o=T.over;if(!o?.shown)return null;const top=Math.max(...o.val),win=o.val.map((v,i)=>v==top?i:-1).filter(i=>i>=0),use=new Set();
  for(const i of win){const c=[...T.seats[i].c,...T.board];out:for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){const f=c.filter((_,k)=>k!=a&&k!=b);if(D.best(f)==top){f.forEach(x=>use.add(x));break out}}}
  return {win,use,name:HAND(D.kind(top))}}
// The table as the player in seat me sees it: the others in a row across the top, in the order they play after you, then the table cards
// and the pot. Cards nobody may see are null. The buttons and your own cards come below it (hand).
function felt(T,me){const n=T.seats.length,o=T.over,dealt=dealtIn(T),fl=flash(T,me),sh=shown(T);
  const seat=i=>{const s=T.seats[i],b=s.hum?{art:s.card?.a,e:s.card?.e||'',col:K().PAL[(s.card?.c||0)%K().PAL.length]}:bot(s.name),won=o?.won[i],f=fl[i],see=o&&s.c?.[0]!=null&&(o.shown&&!s.fold||T.peek?.includes(i)),hid=o&&!see&&s.c?.[0]!=null;
    const tag=see?`<span class="cd-l">${s.c.map((c,j)=>card(c,`p${i}.${j}`)).join('')}</span>`:hid?EYE:s.bet&&!o?`<em>${short(s.bet)}</em>`:s.place&&s.place>1?`<small>${PLACE[s.place]}</small>`:s.away&&s.fold?'<small>Away</small>':['Sits down','Left'].includes(s.say)?`<small>${s.say}</small>`:'';
    return `<button type="button" class="of-p${s.fold&&dealt||s.gone||o&&!won?' fold':''}${T.turn==i?' at':''}${won?' won':''}" data-seat="${i}" data-c="${hid?'peek':'who'}${i}"${hid?` aria-label="See what ${K().esc(s.name)} had"`:''}><span class="of-f${f?' fl':''}"${f?` style="--d:${-f[1]}ms"`:''}>${K().avHTML(s.name,b.col,b.e||'','',b.art)}${f?`<i class="of-w">${f[0]}</i>`:''}${T.btn==i&&dealt?dealer:''}</span>
      <b>${K().esc(s.name)}</b><span data-st>${short(s.stack)}</span><span class="of-t">${tag}</span></button>`};
  const pl=T.tour&&T.seats[me].place,say=pl?`${pl==1?'You win the tournament':`You finished ${PLACE[pl]}`}<small>${D.prize(T,pl)?`${num(D.prize(T,pl))} credits are yours`:'The first two places win credits'}</small>`:T.note||(o?(sh?`<span class="of-h${FX.once('name','pop',T.seats.filter(s=>!s.fold).length*130+300,600)}">${sh.name}</span>`:'')+`<span class="of-sr">${pkSay(T,me)}</span>`:early()?'You will check or fold<small>Tap your cards to undo</small>':T.turn==me&&!M.swiped&&!raising&&X2().lay('h')=='on'?'Swipe your cards up to fold':'');
  return `<div class="of n${n}${n>6?' two':''}${raising&&T.turn==me?' up':''}"><div class="of-ps">${[...Array(n-1)].map((_,k)=>seat((me+1+k)%n)).join('')}</div>
    <div class="of-m"><div class="cd-l">${[0,1,2,3,4].map(i=>T.board?.[i]!=null?card(T.board[i],'b'+i,sh?sh.use.has(T.board[i])?'hit':'no':''):SLOT).join('')}</div>
      <div class="of-l"><div class="cd-say" aria-live="polite">${say}${T.bar?'<i class="pk-bar" id="pkBar"></i>':''}</div><b class="of-pot" aria-label="Pot">${dealt&&pot(T)?short(pot(T)):''}</b></div></div></div>`}
// Your two cards, and what you have next to them. A tap there shows your chances.
function hand(T,me){const my=T.seats[me],dealt=dealtIn(T)&&my.c.length,o=T.over,now=dealt&&!my.fold&&my.c[0]!=null?T.board.length?HAND(D.kind(D.best([...my.c,...T.board]))):my.c[0]%13==my.c[1]%13?'Pair':'High card':my.fold&&dealt?'Folded':'You',p=window.RU.DB.profiles.find(x=>x.me);
  const can=able(),gone=dealt&&(my.fold||early()),lost=o?.shown&&!o.won[me],sh=shown(T);
  return `<div class="of-my${gone?' fold':''}${lost?' lost':''}${T.turn==me?' at':''}${can?' can':''}${o?.won[me]?' won':''}"><div class="cd-l">${dealt?my.c.map((c,j)=>card(c,'m'+j,sh?.win.includes(me)&&sh.use.has(c)?'hit':'')).join(''):SLOT+SLOT}</div>
    <button type="button" class="of-me" data-c="odds" aria-label="${now}, ${num(my.stack)} credits. ${M.odds?'Hide':'Show'} your chances">${M.odds&&live(T,me)?chances(T,me):`<small>${now}</small><span class="of-f">${p?K().avHTML(p.name,K().PAL[p.c%K().PAL.length],p.e,'',p.a):K().avHTML('You','#d9d4ca','','','sunny')}${T.btn==me&&dealt?dealer:''}</span><b data-st>${short(my.stack)}</b>`}</button></div>`}
const HAND=k=>D.HANDS[k];
// Your chances, worked out from your own cards and the table's only: how often you win, and the hand you most often end up with.
const live=(T,me)=>dealtIn(T)&&T.seats[me].c.length&&T.seats[me].c[0]!=null&&!T.seats[me].fold&&!T.over;let last=['',''];
function chances(T,me){const c=T.seats[me].c,n=T.seats.filter((s,i)=>i!=me&&!s.fold).length,key=[...c,'',...T.board,'',n].join();
  if(last[0]!=key){const w=Math.round(D.odds(c,T.board,n,1500)*100),e=D.ends(c,T.board,1500),k=e.indexOf(Math.max(...e));
    last=[key,`<small>Win</small><b class="${w<20?'lo':w<45?'mid':w<60?'':'hi'}">${w}%</b><small>${HAND(k)}</small><b>${Math.round(e[k]*100)}%</b>`]}
  return last[1]}
function pkSay(T,me){const {won,shown,val}=T.over,w=won.map((n,i)=>n?i:-1).filter(i=>i>=0),i=w[0];
  if(w.length>1)return w.map(j=>`${j!=me?K().esc(T.seats[j].name):'You'}: ${num(won[j])}`).join(', ')+`<small>The pot is shared</small>`;
  return `${i!=me?K().esc(T.seats[i].name)+' wins':'You win'} ${num(won[i])}<small>${shown?'With '+D.name(val[i]):'Everyone else folded'}</small>`}
const round=v=>{const T=cur(),o=D.options(T),h=T.bb/2;return Math.max(o.from,Math.min(o.to,v>=o.to?o.to:Math.round(v/h)*h))};
const UP=svg('<path d="M12 19V5M6 11l6-6 6 6"/>'),at=o=>o.to>o.from?(raising-o.from)/(o.to-o.from):1;
const goLabel=T=>raising>=D.options(T).to?`All in, ${num(raising)}`:`${T.cur?'Raise to':'Bet'} ${num(raising)}`;
function pkPad(){if(net())return X().pad();const T=M.pk;if(!T)return '';const me=T.seats[0];
  if(T.over&&T.tour)return me.place?`<div class="cd-2 l">${btn('leave','Leave')}${btn('again','New tournament','pri')}</div>`:wide('next','Next hand');
  if(T.over)return me.stack<T.bb?`<div class="cd-2 l">${btn('leave','Leave')}${btn('more',chips()<T.bb*FEW?'Out of credits':'Bring more','pri',off(chips()>=T.bb*FEW))}</div>`:wide('next','Next hand');
  if(me.fold)return wide('skip','Skip hand');
  return T.turn==0?turnPad(T):dimPad(T,0)}
const wide=(k,l,on=true)=>`<div class="of-a w${on?'':' dim'}">${btn(k,l,'glass',off(on))}</div>`;
// The buttons while it is somebody else's turn: what you could do as things stand.
function dimPad(T,me){const s=T.seats[me];if(!s.stack)return wide('x','All-in',false);const call=Math.min(s.stack,T.cur-s.bet),to=Math.min(s.bet+s.stack,T.cur+T.min);
  return `<div class="of-a dim">${btn('x',call?call>=s.stack?'All-in':`Call ${short(call)}`:'Check','glass',' disabled')}${btn('x',`${T.cur?'Raise':'Bet'} ${short(to)}`,'glass',' disabled')}${btn('x',UP,'glass',' disabled aria-label="Choose how much"')}</div>`}
// The line above the buttons: what you have put in during this round.
const myBet=(T,me)=>raising&&T.turn==me?'':`<div class="of-b">${T.seats[me].bet&&!T.over?`<em>${short(T.seats[me].bet)}</em>`:''}</div>`;
function turnPad(T){const o=D.options(T),p=D.pot(T);
  if(raising&&o.raise){const to=x=>round(T.cur+(p+o.call)*x);return `<div class="of-r" style="--at:${at(o)}"><span>${UP}<b id="pkN">${short(raising)}</b></span><input type="range" id="pkR" min="${o.from}" max="${o.to}" value="${raising}" aria-label="How much to bet">${btn('raise',UP,'pri',` id="pkGo" aria-label="${goLabel(T)}"`)}</div>
    <div class="of-a r">${[['1/2 Pot',to(.5)],['Pot',to(1)],['All-in',o.to]].map(([l,v])=>btn('='+v,l)).join('')}${btn('noraise',svg('<path d="M6 6l12 12M18 6L6 18"/>'),'glass',' aria-label="Back"')}</div>`}
  const min=o.raise?o.from>=o.to?'All-in':`${T.cur?'Raise':'Bet'} ${short(o.from)}`:'Raise';
  return `<div class="of-a">${btn('fold','Fold','of-x')}${btn('call',o.call?o.call>=T.seats[T.turn].stack?'All-in':`Call ${short(o.call)}`:'Check')}${btn('min',min,'glass',off(o.raise))}${btn('up',UP,'glass',` aria-label="Choose how much"${off(o.raise)}`)}</div>`}
function pkEnd(){const T=M.pk;if(!T.over||T.told)return;T.told=1;told(T,0);if(T.tour)finished(T)}
// They have been playing for a while, so not everyone has the same.
function sitDown(bb,buy,mine){const P=M.pk=D.table(['You',...D.bots(SEATS-1)],bb,buy,mine);P.seats.forEach((s,i)=>{if(i)s.stack=about(buy,bb)})}
const about=(buy,bb)=>Math.round(buy*(.5+D.int(100)/80)/bb)*bb;
function deal(){let T=M.pk;if(T.seats.length!=SEATS){sitDown(T.bb,T.buy,T.seats[0].stack);T=M.pk}// a table from before 3.48
  if(T.up){T.bb=T.up;delete T.up;T.seats.forEach((s,i)=>{if(i)s.stack=Math.max(s.stack,about(T.buy,T.bb))})}
  delete T.peek;raising=0;D.deal(T);delete T.told;T.auto=0}
// Plays the rest of the hand at once, for someone who folded.
function skip(){const T=M.pk;for(let n=0;!T.over&&n<400;n++)T.turn<0?D.step(T):D.act(T,...D.think(T));pkEnd()}
const left=n=>K().toast(n?`You left with ${num(n)} credits`:'You left the table');
function leave(){const T=M.pk,me=T.seats[0],go=()=>{M.pk=null;raising=0;if(T.tour)return;const n=me.stack;add(n);left(n)};
  if(T.tour&&me.place){go();save();return again()}
  sure(me,()=>{if(M.pk==T){go();save();again()}},!T.over&&!me.fold&&me.put>0,T.tour&&`You give up the tournament, and the ${num(T.tour.fee)} credits you paid for it.`)}
const stakeAt=T=>T?.tour?STAKES[T.tour.i]:sizeOf(T?.buy||0);
function sure(me,yes,live,say){const T=cur(),w=K().sheet(`${pile(3,1)}<h3>Are you sure?</h3><p>${say||(me.stack?`Your ${num(me.stack)} credits go back to your balance.`:'You have no credits left at this table.')}${live&&!say?` The ${num(me.put)} you put in this hand ${me.put==1?'stays':'stay'} in the pot.`:''}</p><button type="button" class="big pri" data-c="y">Leave the table</button><button type="button" class="big" data-c="x">Stay</button>`,{title:'Leave the table',cls:'by lv'});
  w.style.setProperty('--pc',stakeAt(T)[3]);w.addEventListener('click',e=>{const k=e.target.closest('[data-c]')?.dataset.c;if(!k)return;K().closeTop();if(k=='y')yes()})}
function who(s){const b=bot(s.name);K().sheet(`<div class="pk-w">${K().avHTML(b.name,b.col,'','',b.art)}<p>${b.about}</p></div>`,{title:b.name})}
// Someone who asked to check or fold ahead of time does so when it is their turn.
function ahead(){const T=M.pk;if(!T.auto||T.turn!=0||T.over)return;T.auto=0;D.act(T,D.options(T).call?'fold':'call')}
const turnPress=new Set(['odds','min','up','noraise','fold','call','raise']);
function pkPress(k){if(k.startsWith('vs')){M.vs=k.slice(2);raising=0;K().feel('tick');if(net())X().look();return}if(net()&&!turnPress.has(k)&&k[0]!='=')return X().press(k);const T=cur();
  if(k.startsWith('mode')){M.mode=k.slice(4);return K().feel('tick')}
  if(k.startsWith('tour')){if(!T)enter(+k[4]);return}
  if(k=='again'){if(!T?.tour||!T.seats[0].place)return;M.pk=null;M.mode='tour';if(chips()>=T.tour.fee)enter(T.tour.i);return}
  if(k.startsWith('sit')){if(!T)buyIn(STAKES[+k[3]][2],n=>{if(M.pk||n>chips())return;add(-n);sitDown(D.blinds(n),n,n);deal();save();again()});return}
  if(!T)return;
  if(k.startsWith('peek')){if(T.over)(T.peek=T.peek||[]).push(+k.slice(4));return K().feel('tick')}
  if(k.startsWith('who'))return who(T.seats[+k.slice(3)]);
  if(k=='auto'){if(T.turn!=0&&!T.over){T.auto=T.auto?0:1;K().feel(T.auto?'on':'off')}return}
  if(k=='leave')return leave();if(k=='more')return more();
  if(k=='next'){if(T.over&&(T.tour?!T.seats[0].place:T.seats[0].stack>=T.bb))deal();return}
  if(k=='skip'){if(!T.seats[0].fold)return;skip();if(T.tour?!T.seats[0].place:T.seats[0].stack>=T.bb)deal();return}
  if(k=='odds'){M.odds=!M.odds;K().feel('tick');if(M.odds&&!live(T,seatMe()))K().toast('Your chances show here during a hand');return}
  if(!mine())return;const o=D.options(T);if(k=='min'){if(!o.raise)return;raising=o.from;k='raise'}
  if(k=='up'){if(o.raise){raising=round(Math.max(o.from,T.cur+(T.cur?0:D.pot(T)/2)));K().feel('open')}}
  else if(k=='noraise'){raising=0;K().feel('close')}
  else if(k[0]=='='){raising=round(+k.slice(1));K().feel('tick')}
  else if(k=='fold'||k=='call'||k=='raise'&&raising){const to=raising;raising=0;if(net())return X().act(k,to);D.act(T,k,to)}}

/* ---------- the open table ---------- */
const HELP={pk:()=>`<p class="lead">Make the best five cards from your two and the five on the table, or get everyone else to fold.</p><ul><li>There are four rounds of betting: before the table cards, after the first three, after the fourth, and after the fifth.</li><li><b>Check</b> passes without betting. <b>Call</b> matches the bet, <b>Raise</b> puts in more, and folding gives up the hand.</li><li>You choose how many credits you bring to a table, from 100 up to all you have. The more you bring, the higher the blinds. The computer players bring about as much as you.</li><li><b>Swipe your cards up</b> to fold.</li><li>Two players have to put in the blinds before each hand. <b>D</b> marks the dealer, and it moves on every time.</li><li>Swipe them up before your turn, and you check if that is free, or fold if not. A tap on them takes it back.</li><li>After a hand against the computer, tap an eye to see what someone had.</li><li>In a <b>tournament</b> everyone pays the same and starts with the same chips. The blinds keep going up, and the last two players left win credits.</li><li>With friends, you have 30 seconds for each turn. Miss two and you sit out until you come back.</li><li>The computer players all play differently. Tap one to see how. They never see your cards.</li><li><b>Customize</b> changes what the table shows, and has card backs, cards and tables. Some cost credits, some you earn by winning hands.</li><li>Tap the box next to your cards to see your chances of winning.</li></ul><p class="mono lbl">Hands, best first</p><ol class="pk-l">${[...D.HANDS].reverse().map((n,i)=>`<li><span>${n}</span><span class="cd-l">${[[47,46,45,44,43],[11,24,37,50,3],[10,23,36,7,20],[25,22,19,16,13],[8,20,45,5,17],[6,19,32,37,1],[12,25,8,21,30],[9,22,38,17,2],[12,23,33,6,40]][i].map(c=>`<span class="cd${D.suit(c)%3?' red':''}"><b>${D.RANKS[D.rank(c)]}</b>${suitSVG(D.suit(c))}</span>`).join('')}</span></li>`).join('')}</ol>`};
function render(el,enter){const g=GAMES[on],tb=cur();const R=document.documentElement;if(R.hasAttribute('data-bare'))R.dataset.bare=tb?'table':'';if(tb){FX.unit(tb.bb);FX.before(tb,!net()&&M.fast)}else FX.gone();if(enter||!document.documentElement.hasAttribute('data-felt'))X2().wear(true);
  const end=tb?`<div class="ttl">${tb.tour?`Blinds ${num(tb.bb/2)} and ${num(tb.bb)}`:''}</div><button type="button" class="ib" data-c="menu" aria-label="Table menu">${svg('<circle cx="5.500" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18.500" cy="12" r="1"/>')}</button>`:`<div class="ttl">${g.name}</div><button type="button" class="ib cd-w" data-c="wallet" aria-label="${num(chips())} credits">${svg(COIN)}${num(chips())}</button><button type="button" class="ib" data-c="help" aria-label="How to play">?</button>`;
  el.innerHTML=`<div class="gtop pz-t"><button type="button" class="ib" data-c="back" aria-label="Back to games">${svg('<path d="M15 5l-7 7 7 7"/>')}</button>${end}</div>
    <div class="pz-w cards g-${on}${tb?' tbl':''}${X2().cls()}"><div class="pz-b">${pkHTML()}</div><div class="pz-p">${tb?myBet(tb,seatMe()):''}${pkPad()}</div>${tb?hand(tb,seatMe()):''}</div>`;
  if(enter)scrollTo?.(0,0);if(tb)FX.see(tb,seatMe(),el);arm()}
// What the computer players do comes a moment later, so it can be followed.
function arm(){clearTimeout(tm);const T=M.pk;let ms=0;
  if(on=='pk'&&!net()&&T&&!T.over&&T.turn!=0)ms=(T.turn>0?1150+Math.random()*750:T.board.length<5&&T.seats.filter(s=>!s.fold&&s.stack).length<2?1500:1050)*(T.seats[0].fold?.6:1)*[1,.45,1.5][M.fast||0];
  if(ms)tm=setTimeout(go,Math.max(ms,FX.left()))}
// Drawing the table again under a finger would lose the tap, so it waits until the finger is up.
let held=0;addEventListener('pointerdown',()=>held=Date.now());for(const e of ['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>held=0,30));
function go(){if(!on||$('vPuzzles').hidden)return;if(sw||held&&Date.now()-held<1500){tm=setTimeout(go,60);return}
  const T=M.pk;if(T.turn>0)D.act(T,...D.think(T));else{D.step(T);pkEnd()}
  ahead();save();again()}
function again(){if(!$('vPuzzles').hidden)window.PUZ.render()}
// Swipe your two cards up to fold. They follow the finger and leave a faint copy behind; let go early and they come back.
let sw=null;const FAR=84;
function swipe(d,go){const {el,z}=sw,k=Math.min(1,Math.max(0,-d/FAR)),c=el.querySelectorAll('.cd');el.style.translate=`0 ${d/z}px`;el.style.opacity=go?0:1-.4*k;if(c[1]){c[0].style.rotate=-3*k+'deg';c[1].style.rotate=3*k+'deg'}}
document.addEventListener('pointerdown',e=>{const el=!sw&&!e.button&&on=='pk'&&able()&&e.target.closest?.('#vPuzzles .of-my.can .cd-l:not(.gh)');if(!el)return;e.preventDefault();
  const g=el.cloneNode(true);g.classList.add('gh');g.setAttribute('aria-hidden','true');g.style.cssText='';g.querySelectorAll('.cd').forEach(c=>c.style.cssText='');g.style.left=el.offsetLeft+'px';g.style.top=el.offsetTop+'px';el.before(g);el.classList.add('sw');
  sw={el,g,id:e.pointerId,y:e.clientY,last:e.clientY,t:e.timeStamp,v:0,d:0,far:false,z:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--z'))||1};try{el.setPointerCapture(e.pointerId)}catch(_){}});
document.addEventListener('pointermove',e=>{if(!sw||e.pointerId!=sw.id)return;const d=e.clientY-sw.y,dt=e.timeStamp-sw.t;if(dt>0)sw.v=.5*sw.v+.5*(e.clientY-sw.last)/dt;sw.last=e.clientY;sw.t=e.timeStamp;sw.d=d<0?d:Math.min(12,d*.25);swipe(sw.d);const n=Math.min(9,-sw.d/11|0);if(n!=sw.n){if(n>(sw.n||0)&&!sw.far)K().feel('pkPull',n/9);sw.n=n}
  const far=sw.d<-FAR;if(far!=sw.far){sw.far=far;K().feel(far?'pkArm':'tick')}});
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,e=>{if(!sw||e.pointerId!=sw.id)return;const {el,g,d,v}=sw,ok=n=='pointerup'&&el.isConnected&&able()&&!early()&&(d<-FAR&&v<.3||d<-24&&v<-.35);
  if(n=='pointerup'&&Math.abs(d)<6){if(early()){sw=null;press('auto');return}K().toast('Swipe your cards up to fold')}el.classList.remove('sw');
  if(ok){swipe(d-150,1);M.swiped=1;sw=null;setTimeout(()=>{if(on=='pk'&&able()&&!early())press(mine()?'fold':'auto');else if(on)again()},130)}
  else{swipe(0);sw=null;setTimeout(()=>g.remove(),200)}});
// Someone who still has cards can swipe them away: on their turn that folds, before it they check or fold when it comes.
const pot=T=>T.over?T.over.total:D.pot(T)-T.seats.reduce((t,s)=>t+s.bet,0);
const early=()=>{const T=cur();return !!(T&&(net()?X().auto:T.auto)&&!mine()&&!T.over)},able=()=>{const T=cur(),me=seatMe();return !!T&&live(T,me)&&(mine()||T.seats[me].stack>0)};
function menu(){const T=cur(),row=(k,l,n='')=>`<button type="button" class="glass" data-m="${k}"><b>${l}</b>${n?`<small>${n}</small>`:''}</button>`,w=K().sheet('',{title:`${stakeAt(T)[0]} ${T.tour?'tournament':'table'}`,cls:'mn'});
  const draw=()=>{w.querySelector('.body').innerHTML=`<p class="note">Blinds ${num(T.bb/2)} and ${num(T.bb)}.${T.tour?` They go up after hand ${(Math.floor((T.n-1)/D.TOUR.hands)+1)*D.TOUR.hands}, and this is hand ${T.n}. First place wins ${num(D.prize(T,1))} credits, second ${num(D.prize(T,2))}.`:''}</p><div class="of-n2">${net()?row('ask','Invite friends'):''}${T.tour?'':row('more','Bring more to the table',canMore(T)?'':'After this hand')}${row('wallet','Get credits',num(chips()))}${row('stats','Stats and last hands')}${row('shop','Customize')}${row('help','How to play')}${row('leave','Leave the table')}</div>`};draw();
  w.addEventListener('click',e=>{const k=e.target.closest('[data-m]')?.dataset.m;if(!k||k=='more'&&!canMore(cur()))return;K().closeTop();press(k)})}
function press(k){FX.tap();if(k=='menu')return menu();if(k=='back')return back();if(k=='wallet')return wallet();if(k=='shop')return X2().shop();if(k=='claim')return claim();if(k=='stats')return stats();
  if(k=='help'){const h=HELP[on];K().sheet(`<div class="rules">${typeof h=='string'?h:h()}</div>`,{title:GAMES[on].name});return}
  pkPress(k);save();again()}
document.addEventListener('click',e=>{const h=e.target.closest?.('#vPuzzles [data-cards]');if(h){const k=h.dataset.cards;return k=='wallet'?wallet():k=='pk'?open(k):window.SPINS.open(k)};
  if(!on)return;const b=e.target.closest?.('#vPuzzles [data-c]');if(b&&!b.disabled)press(b.dataset.c)});
document.addEventListener('input',e=>{if(e.target.id!='pkR'||!mine())return;const T=cur(),o=D.options(T),v=round(+e.target.value),was=Math.round(at(o)*24);if(v==raising)return;raising=v;const x=at(o),r=e.target.parentNode;
  if(v>=o.to)K().feel('pkTop');else if(Math.round(x*24)!=was)K().feel('pkSlide',x);$('pkN').textContent=short(v);$('pkGo').setAttribute('aria-label',goLabel(T));r.style.setProperty('--at',x)});
// Cards already on the table when it is opened just lie there.
function open(id){on=id;raising=0;FX.open();
  // Blackjack was here until 3.48. A bet that was still on its table goes back.
  if('bj' in M){const B=M.bj;if(B&&B.phase!='over')add(B.hands.reduce((t,h)=>t+h.bet,0));delete M.bj;delete M.bet;save()}
  if(net())X().look();window.RU.show('puzzles')}
function quit(){on='';FX.clear();X2().wear(false);clearTimeout(tm);X()?.quiet()}
function back(){if(!on)return false;K().feel('close');K().face(-1);quit();window.PUZ.render(true);return true}
// The two tiles on the Games page
function hub(){if(!S().cards)return '';const gift=canDaily()||canRefill(),tile=(k,i,l,cls='')=>`<button type="button" class="tool${cls}" data-cards="${k}">${svg(i)}<span>${l}</span></button>`;
  return `<div class="tools ways four">${tile('pk',GAMES.pk.icon,'Poker')}${tile('reels','<rect x="3.500" y="5" width="17" height="14" rx="3"/><path d="M9.200 5v14M14.800 5v14"/>','Reels')}${tile('wheel','<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M3.500 12h17M6 6l12 12M18 6L6 18"/>',window.SPINS.ready()?'Free spin':'Wheel',window.SPINS.ready()?' gift':'')}${tile('wallet',COIN,gift?`Get ${canDaily()?DAILY:REFILL} free`:short(chips(),true),gift?' gift':'')}</div>`}
window.CARDS={get on(){return !!on},open,render,back,quit,hub,earn,PIP,fresh:()=>({chips:chips(),chday:S().chday,ck:S().ck,ckown:S().ckown,ckn:S().ckn}),get table(){return M},
  // For tables.js, which draws the tables with friends with the same pieces.
  ui:{table:cur,bring:()=>M.bring||STAKES[0][2],buyIn,told,FEW,speed(v){if(v!=null){M.fast=v;save()}return M.fast||0},STAKES,LEAST,wide,dimPad,chips,add,num,btn,off,seg,against,purse,felt,turnPad,broke,sure,left,again,bot,who,net,held:()=>sw||held&&Date.now()-held<1500,on:()=>on=='pk',
    calm(){raising=0},switchTo(v){M.vs=v;save()}}};
})();
