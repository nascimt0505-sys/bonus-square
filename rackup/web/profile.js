/* The You page: level, play style, awards, things to collect, and friends.
   Everything except friends is worked out from the games on this phone. Friends go through account.js. */
(function(){
'use strict';
const K=window.RU.kit,A=window.ART,{$,esc,sheet,closeTop,toast,oops,feel,stag,pstats,ranking,totals,dur}=K,now=()=>Date.now();
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(_){return null}},put=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const DB=()=>window.RU.DB,set=()=>window.RU.set,me=()=>DB().profiles.find(p=>p.me);
const plural=(n,w)=>n+' '+w+(n==1?'':'s');

/* ---------- stats ---------- */
function longestRun(games){const days=[...new Set(games.map(g=>{const d=new Date(g.start);return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)}))].sort((a,b)=>a-b);let best=0,run=0;days.forEach((d,i)=>{run=i&&d==days[i-1]+1?run+1:1;best=Math.max(best,run)});return best}
const monthKey=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};
// Everything the page, the goals and a friend's card need, from one pass over a player's games.
function stats(p){const s=pstats(p),out={...s,gap:0,long:0,bing1:0,owl:false,time:0,places:[0,0,0],bestGame:null,mw:0,mg:0,foes:{},days:longestRun(s.gs)},mon=monthKey();
  let turns=0,large=0,small=0,timed=0,slow=0,fast=0;
  s.gs.forEach(g=>{const i=g.S.pids.indexOf(p.id),t=totals(g),d=dur(g);let b=0;
    if(t[i]==s.best&&s.best&&!out.bestGame)out.bestGame=g;if(new Date(g.start).getHours()<4)out.owl=true;
    g.S.turns.forEach((x,k)=>{if(x.p!=i)return;turns++;if(x.s>=30)large++;if(x.s<10)small++;if(x.bingo)b++;
      const from=k?g.S.turns[k-1].t:g.start,len=x.t-from;if(x.t&&from&&len>4000&&len<15*6e4){timed++;if(len>=15e4)slow++;if(len<=6e4)fast++}});
    out.bing1=Math.max(out.bing1,b);if(!g.S.end)return;
    out.time+=d;out.long=Math.max(out.long,d);const place=t.filter(v=>v>t[i]).length;if(place<3)out.places[place]++;
    const w=ranking(g).w.includes(i),dt=new Date(g.start);if(w)out.gap=Math.max(out.gap,t[i]-Math.max(...t.filter((_,k)=>k!=i),0));
    if(dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')==mon){out.mg++;if(w)out.mw++}
    new Set(g.S.pids).forEach(id=>{if(id==p.id)return;const f=out.foes[id]||(out.foes[id]={g:0,w:0});f.g++;if(t[i]>t[g.S.pids.indexOf(id)])f.w++})});
  const pc=v=>Math.round(Math.max(6,Math.min(100,v*100)));out.turns=turns;
  // Big plays, quick, steady, careful: each from 0 to 100. Without turn times, quick and careful sit in the middle.
  out.style=turns<NEED?null:[pc(large/turns/.4),timed>9?pc(fast/timed*1.3):50,pc(1-small/turns*2),timed>9?pc(slow/timed*2):50];
  return out}
const NEED=20;
const xpOf=s=>s.fin*10+s.w*15+s.bingos*5;
const RANKS=['Newcomer','Tile Turner','Rack Reader','Word Spotter','Hook Finder','Wordsmith','Board Builder','Bonus Hunter','Bingo Master','Triple Threat','Word Wizard','Grandmaster'];
// Level n starts at 25·n·(n−1) points, so each level takes 50 more than the last.
function level(xp){let n=1;while(25*(n+1)*n<=xp)n++;const from=25*n*(n-1),to=25*(n+1)*n;return {n,name:RANKS[Math.min(n,RANKS.length)-1],left:to-xp,part:(xp-from)/(to-from)}}
const TYPES={bc:'Architect',bq:'Rocket',sc:'Gardener',sq:'Metronome'};
const typeOf=v=>v&&(v[0]>=v[2]?'b':'s')+(v[3]>=v[1]?'c':'q');

/* ---------- awards ---------- */
const I=(d,s)=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"${s?` style="width:${s}px;height:${s}px"`:''}>${d}</svg>`;
const G={back:'<path d="M15 5l-7 7 7 7"/>',edit:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',add:'<circle cx="10" cy="8" r="3.5"/><path d="M3.500 20c0-3.300 2.900-6 6.500-6 1.300 0 2.500.3 3.500.9M18 14v6M15 17h6"/>',share:'<path d="M12 15V4M8 7.500L12 4l4 3.500M5 12v7h14v-7"/>',
  win:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3.300 4.700M17 6h3c0 3-1 4.500-3.300 4.700M12 14v3M8.500 20h7"/>',hat:'<path d="M7 16l1-11h8l1 11M3.500 16.500c4 2.500 13 2.500 17 0M7.500 12h9"/>',bingo:'<path d="M12 4l2.400 5 5.600.7-4 3.900 1 5.400-5-2.700L7 19l1-5.400-4-3.900 5.600-.7z"/>',big:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',club:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
  marathon:'<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>',owl:'<path d="M19 14.500A7.500 7.500 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z"/>',fire:'<path d="M12 3c1 4 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 11 8 10 8.500 8c1.500 1 2 2 2 3.500C12 9.500 12.500 6.500 12 3z"/>'};
const AWARDS=[['win','First win','Win a game',s=>s.w>=1],['hat','Hat trick','Win 3 in a row',s=>s.bs>=3],['ten','Ten wins','Win 10 games',s=>s.w>=10],['bingo','Bingo','Score a 50-point bingo',s=>s.bingos>=1],['big','Big turn','Score 70 in one turn',s=>s.big>=70],['club','400 club','Score 400 in a game',s=>s.best>=400],
  ['marathon','Marathon','Finish a 2-hour game',s=>s.long>=72e5],['owl','Night owl','Start a game after midnight',s=>s.owl],['fire','On fire','Play 3 days in a row',s=>s.days>=3]];
const gotOf=s=>AWARDS.filter(a=>a[3](s)).map(a=>a[0]);
const awardGrid=got=>`<div class="aw">${AWARDS.map(([id,n,how])=>{const ok=got.includes(id);return `<div class="${ok?'':'lock'}"><span>${id=='ten'?'<b>10</b>':I(G[id])}</span><b>${n}</b><small>${how}</small></div>`}).join('')}</div>`;
const head=(t,r)=>`<div class="sec"><span class="mono">${t}</span>${r||''}</div>`,note=t=>`<span class="note">${t}</span>`;
const awards=s=>{const got=gotOf(s);return head('Awards',note(`${got.length} of ${AWARDS.length}`))+`<div class="glass awards">${awardGrid(got)}</div>`};

/* ---------- things to collect ---------- */
const free=x=>!x[2];
const COLL={
  avatars:{t:'Avatars',list:()=>A.shown(me()),art:x=>A.face(x[0]),on:()=>me()?.a||'',use(x){const p=me();if(p){p.a=x[0];K.save()}}},
  looks:{t:'Looks',list:()=>[...K.LOOKS.filter(l=>!l[2]).map((l,i)=>['l'+i,l[0],null]),...A.looks],art:x=>{const l=lookOf(x),t=K.THEMES[l[1].theme],a=K.ACCENTS.find(c=>c[0]==l[1].accent),light=document.documentElement.dataset.mode=='light';return `<span class="lk" style="background:${K.pageOf(t,light)}"><i style="background:${a[1]}"></i><i style="background:${light?'#fff':t[4]?'rgba(255,255,255,.14)':t[2]}"></i></span>`},
    on:()=>{const s=set(),x=COLL.looks.list().find(x=>Object.entries(lookOf(x)[1]).every(([k,v])=>s[k]==v));return x?x[0]:''},use(x){Object.assign(set(),lookOf(x)[1]);K.saveSet();K.applyLook()}},
  tiles:{t:'Tiles',sub:'For your awards, your letter tile and Word check',list:()=>A.tiles,art:x=>A.smallTile(x,'Q'),key:'tile'},
  confetti:{t:'Confetti',sub:'For the winner of a game',list:()=>A.confetti,art:x=>confettiArt(x[0]),key:'conf',after(){if(!set().confetti)toast('Confetti is switched off in Settings');K.confetti(['#ff7a3d','#7fcf9b','#5ab8ff','#ffc93d','#ff5c8a'])}},
  crowns:{t:'Crowns',sub:'For the leader during a game',list:()=>A.crowns,art:x=>`<span class="cw">${A.crown(x[0])}</span>`,key:'crownk'},
  sounds:{t:'Sounds',sub:'Tap one to hear it',list:()=>A.sounds,art:x=>soundArt(x[0]),key:'pack',after(){if(!set().sound)toast('Sounds are switched off in Settings');feel('win')}}};
const lookOf=x=>x[0][0]=='l'&&/^l\d+$/.test(x[0])?K.LOOKS[+x[0].slice(1)]:K.LOOKS.find(l=>l[2]==x[0]);
const chosen=c=>c.key?A.pick(c.list(),set()[c.key])[0]:c.on();
function confettiArt(id){const C=id=='gold'?['#ffd35e','#ffe9a8','#e0a92e']:['#ff7a3d','#5fc08a','#5ab8ff','#ffc93d','#ff5c8a','#a98bff'],P=[[11,11,24],[25,6,-18],[38,13,40],[16,24,-35],[32,25,12],[8,35,8],[24,38,-20],[40,36,-28]];
  const one=(c,i)=>id=='dots'?`<circle r="3.600" fill="${c}"/>`:id=='stars'?`<path d="M0-5.500l1.600 3.300 3.700.5-2.700 2.600.6 3.600L0 2.800l-3.200 1.700.6-3.600-2.700-2.600 3.700-.5z" fill="${c}"/>`:id=='ribbon'?`<path d="M-6 0C-3-5 3 5 6 0" fill="none" stroke="${c}" stroke-width="2.600" stroke-linecap="round"/>`:id=='tiles'?`<rect x="-5" y="-5" width="10" height="10" rx="2.500" fill="#f4e6c8"/><text y="3" text-anchor="middle" font-size="8" font-weight="800" fill="#173a29">${'AESTRINO'[i]}</text>`:`<rect x="-4.500" y="-2.500" width="9" height="5" rx="1.500" fill="${c}"/>`;
  return `<svg class="ca" viewBox="0 0 48 44" aria-hidden="true">${P.map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${r})">${one(C[i%C.length],i)}</g>`).join('')}</svg>`}
const WAVES={wood:[8,22,34,18,8],chime:[34,26,18,12,6],retro:[30,30,12,30,30],pluck:[12,34,14,28,10],felt:[10,14,18,14,10],bubble:[6,12,20,28,36],type:[34,8,26,8,34]},HUE={wood:'#5ab8ff',chime:'#a98bff',retro:'#ff5c8a',pluck:'#ffb23d',felt:'#7fcf9b',bubble:'#4fd0d6',type:'#e8c98a'};
const soundArt=id=>`<svg class="ca" viewBox="0 0 48 44" stroke="${HUE[id]}" stroke-width="5" stroke-linecap="${id=='retro'?'butt':'round'}" aria-hidden="true">${WAVES[id].map((h,i)=>`<path d="M${6+i*9} ${22-h/2}v${h}"/>`).join('')}</svg>`;
let ST={p:null,s:null};// this drawing's stats, so one page doesn't count every game many times over
const mine=()=>{const p=me();return p?stats(p):null};
// The developer's account has everything without earning it. Level, awards and stats are not touched.
const has=(x,s)=>free(x)||A.isDev()||!!(s&&x[2][1](s));
const owns=(k,id)=>{const x=COLL[k].list().find(x=>x[0]==id);return !!x&&has(x,mine())};
const earnedFrom=s=>s?Object.entries(COLL).flatMap(([k,c])=>c.list().filter(x=>!free(x)&&has(x,s)).map(x=>k+':'+x[0])):[];
const earned=()=>{const s=mine();return s&&{list:earnedFrom(s),lv:level(xpOf(s)).n}};
// After a game: say what it earned.
function news(had){const s=had&&mine();if(!s)return;const got=earnedFrom(s).filter(k=>!had.list.includes(k)),lv=level(xpOf(s));if(!got.length&&lv.n<=had.lv)return;
  const [k,id]=(got[0]||'').split(':'),x=k&&COLL[k].list().find(x=>x[0]==id);
  setTimeout(()=>{feel('earn');toast(x?`You earned ${x[1]} ${{avatars:'avatar',looks:'look',tiles:'tiles',confetti:'confetti',crowns:'crown',sounds:'sounds'}[k]}${got.length>1?` and ${got.length-1} more`:''}`:`You reached level ${lv.n}, ${lv.name}`,'See',()=>{window.RU.show('players');if(x)go(got.length==1?k:'')})},2600)}

/* ---------- the page ---------- */
let page='',top=0,friend=null,arm=false;
const leaving=()=>{if(page=='friends'&&INV){INV='';dropInvite()}};// an invite is offered once
const reset=()=>{leaving();frSay=found=null;page='';friend=null;arm=false};
function go(k){frSay=found=null;if(!page)top=scrollY;if(k!='friends')leaving();arm=false;page=k;K.face(k?1:-1);K.enter();scrollTo?.(0,k?0:top)}
function back(){if(!page)return false;feel('close');go(page=='friend'?'friends':'');return true}
const sub=(t,r)=>`<header class="hero sub"><button type="button" class="ib" data-yback aria-label="Back">${I(G.back)}</button><h1>${t}</h1>${r?`<span class="note" style="margin-left:auto">${r}</span>`:''}</header>`;
// A person's picture, large. Someone with no picture gets their initial as a letter tile.
const bigAv=p=>p.a&&A.has(p.a)?A.face(p.a,'huge'):p.e?K.avHTML(p.name,K.PAL[p.c%K.PAL.length],p.e,'huge'):A.letter(esc((String(p.name).trim()[0]||'?').toUpperCase()),'huge');
const cardAv=(f,cls)=>K.avHTML(f.username,K.PAL[(f.card?.c||0)%K.PAL.length],f.card?.e||'',cls,f.card?.a||'');
function levelHTML(xp){const l=level(xp);return `<div class="glass lvl"><div><b>Level ${l.n}, ${l.name}</b><span class="note">${l.left} to level ${l.n+1}</span></div><div class="bar" role="img" aria-label="${Math.round(l.part*100)}% of the way to level ${l.n+1}"><i style="width:${Math.max(3,l.part*100).toFixed(1)}%"></i></div></div>`}
function styleHTML(v,turns,who){const you=!who;
  if(!v)return head(you?'How you play':'How they play')+`<div class="glass stylec none"><p class="note">${you?`Play ${plural(NEED-turns,'more turn')} to see your play style.`:'Not enough turns yet to show a play style.'}</p></div>`;
  const X=176,Y=157,R=94,P=[[X,Y-R*v[0]/100],[X+R*v[1]/100,Y],[X,Y+R*v[2]/100],[X-R*v[3]/100,Y]].map(p=>p.map(n=>+n.toFixed(1))),kind=typeOf(v),L=kind[1]=='c',T=kind[0]=='b';
  const dia=k=>`M${X} ${Y-R*k}L${X+R*k} ${Y}L${X} ${Y+R*k}L${X-R*k} ${Y}Z`,a=P[T?0:2],b=P[L?3:1],cx=L?54:298,cy=T?42:274;
  const corner=(k,x,y)=>{const w=TYPES[k].length*7.6+22,on=k==kind,at=x<X?x:x-w;return on?`<g transform="rotate(${(x<X)==(y<Y)?-5:5} ${at+w/2} ${y})"><rect x="${at}" y="${y-13}" width="${w}" height="32" rx="10" fill="var(--te)"/><rect x="${at}" y="${y-17}" width="${w}" height="32" rx="10" fill="var(--tf)"/><text x="${at+w/2}" y="${y+4}" text-anchor="middle" font-size="14" font-weight="800" fill="var(--ti)">${TYPES[k]}</text></g>`
    :`<rect x="${at}" y="${y-14}" width="${w}" height="28" rx="9" fill="none" stroke="var(--edge2)"/><text x="${at+w/2}" y="${y+4.5}" text-anchor="middle" font-size="12.500" font-weight="700" class="q">${TYPES[k]}</text>`};
  const ax=(x,y,an,c,t,s)=>`<text x="${x}" y="${y}" text-anchor="${an}" font-size="14" font-weight="700" fill="var(--s${c})">${t}</text><text x="${x}" y="${y+16}" text-anchor="${an}" font-size="12" font-weight="600" class="q">${s}</text>`;
  return head(you?'How you play':'How they play')+`<div class="glass stylec"><svg viewBox="0 0 352 316" role="img" aria-label="Play style: ${TYPES[kind]}. Big plays ${v[0]}, quick ${v[1]}, steady ${v[2]}, careful ${v[3]}, out of 100.">
    <g fill="none" stroke="var(--edge2)"><path d="${dia(1)}" stroke-width="1.500"/><path d="${dia(.75)}${dia(.5)}${dia(.25)}" stroke-dasharray="3 4"/><path d="M${X} ${Y-R}V${Y+R}M${X-R} ${Y}H${X+R}"/></g>
    <path d="M${(a[0]+b[0])/2} ${(a[1]+b[1])/2}L${cx} ${cy}" stroke="var(--te)" stroke-width="2"/>
    <path d="M${P.map(p=>p.join(' ')).join('L')}Z" fill="var(--acc)" fill-opacity=".34" stroke="var(--acc)" stroke-width="2.500" stroke-linejoin="round"/>
    ${P.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--s${i+1})" stroke="var(--bg2)" stroke-width="2"/>`).join('')}
    ${ax(X,26,'middle',1,'Big plays','30 points or more')}${ax(X,280,'middle',3,'Steady','Few low turns')}${ax(10,153,'start',4,'Careful','Long turns')}${ax(342,153,'end',2,'Quick','Short turns')}
    ${corner('bc',12,34)}${corner('bq',340,34)}${corner('sc',12,284)}${corner('sq',340,284)}</svg></div>`}
const tile=(l,v,u,foot)=>`<div class="glass st"><small>${l}</small><span class="num">${v}${u?`<em>${u}</em>`:''}</span>${foot}</div>`;
const tens=r=>`<span class="tens" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i style="--f:${Math.max(0,Math.min(100,(r-i)*100))}%"></i>`).join('')}</span>`;
const wants=()=>`${FR.asks.length==1?esc(FR.asks[0].username)+' wants':FR.asks.length+' people want'} to be friends`;
function friendRow(){const n=FR?.friends.length||0,asks=FR?.asks.length||0;return `<div class="glass frc"><button type="button" data-ygo="friends">${n?`<span class="avs">${FR.friends.slice(0,3).map(f=>cardAv(f)).join('')}</span>`:''}<span><b>${n?plural(n,'friend'):'Friends'}</b><small${asks?' class="hot"':''}>${asks?wants():n?'See their profiles':'Compare levels and wins'}</small></span></button><button type="button" class="wh" data-ygo="friends">${asks?'See':I(G.add,20)+'Add'}</button></div>`}
function pickMe(){const ps=DB().profiles;return corner2()+`<header class="hero" style="padding-top:12px"><h1>Which player are you?</h1><p>Your level, awards and play style come from that player's games.</p></header>${friendRow()}
  ${ps.length?`<div class="pl" style="margin-top:18px">${ps.slice().sort((a,b)=>pstats(b).gs.length-pstats(a).gs.length).slice(0,12).map(p=>`<button type="button" class="glass pc" data-iam="${p.id}">${K.pAv(p)}<span><b>${esc(p.name)}</b><small>${plural(pstats(p).gs.length,'game')}</small></span><span class="go">›</span></button>`).join('')}</div>`:''}
  ${head(ps.length?'Not in the list?':'Your name')}<form class="addp" id="ymF" style="margin-top:0"><input type="text" id="ymN" maxlength="20" placeholder="Your name" aria-label="Your name" autocomplete="off"><button class="pri">Save</button></form>`}
// The small icons at the top: edit on the left, Stats and Settings on the right.
const corner2=p=>`<div class="ytop">${p?`<button type="button" class="ib" data-prof="${p.id}" aria-label="Edit your player">${I(G.edit)}</button>`:''}<span></span><button type="button" class="ib" data-tabgo="stats" aria-label="Stats">${I('<path d="M5 20V10M12 20V4M19 20v-7"/>')}</button><button type="button" class="ib" data-tabgo="settings" aria-label="Settings">${I('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/>')}</button></div>`;
function main(p){const s=ST.s,acct=window.ACCT?.me,u=acct?.username;let o=[];
  o.push(`${corner2(p)}<header class="yh"><button type="button" class="yav" data-ygo="avatars" aria-label="Change avatar">${bigAv(p)}</button><h1>${esc(p.name)}</h1>${u?`<p class="note">@${esc(u)}</p>`:''}</header>`);
  o.push(levelHTML(xpOf(s)));
  o.push(friendRow());
  o.push(head('Collection')+`<div class="coll">${Object.entries(COLL).map(([k,c])=>{const l=c.list(),on=chosen(c);return `<button type="button" class="glass" data-ygo="${k}"><span class="pic">${c.art(l.find(x=>x[0]==on)||l[0])}</span><b>${c.t}</b><small>${l.filter(x=>has(x,s)).length} / ${l.length}</small></button>`}).join('')}</div>`);
  o.push(styleHTML(s.style,s.turns));
  const g=s.bestGame,foes=g?g.S.players.filter((_,i)=>g.S.pids[i]!=p.id):[],h=s.time/36e5;
  o.cut=o.length;
  o.push(`<div class="tiles4">${tile('Win rate',s.rate,'%',tens(s.rate/10))}${tile('Best game',s.best||'–','',`<small>${foes.length==1?'Against '+esc(foes[0]):foes.length?'Against '+foes.length+' others':'No games yet'}</small>`)}${tile('Best turn',s.big||'–','',`<small>${plural(s.bingos,'bingo')} so far</small>`)}${tile('Time played',h<10?h.toFixed(1):Math.round(h),'h',`<small>${plural(s.fin,'finished game')}</small>`)}</div>`);
  const got=gotOf(s);
  o.push(head('Awards',note(`${got.length} of ${AWARDS.length}`))+`<div class="glass awards"><div class="podium">${[['1st','#ffd35e','#c2952a','win'],['2nd','#d5dae2','#9299a5','time'],['3rd','#e0a070','#a56a3f','time']].map(([t,c,e,w],i)=>`<div><span class="ltile" style="--tf:${c};--te:${e};--ti:#173a29">${t}</span><small>${plural(s.places[i],w)}</small></div>`).join('')}</div>${awardGrid(got)}</div>`);
  const foe=Object.entries(s.foes).map(([id,f])=>({...f,p:K.prof(id)})).filter(f=>f.p).sort((a,b)=>b.g-a.g).slice(0,4);
  o.push(head('People you play with','<button type="button" class="link" data-ygo="players">All players</button>')+(foe.length?`<div class="pl">${foe.map(f=>`<button type="button" class="glass pc foe" data-prof="${f.p.id}">${K.pAv(f.p)}<span><b>${esc(f.p.name)}</b><small>${plural(f.g,'game')}</small></span><small>You beat them ${f.w==1?'once':f.w==2?'twice':f.w?f.w+' times':'0 times'}</small></button>`).join('')}</div>`:`<div class="glass empty"><p class="note">Finish a game and everyone in it shows up here.</p></div>`));
  return o}
function collection(k){const c=COLL[k],l=c.list(),s=ST.s,on=chosen(c),all=l.filter(x=>has(x,s)||x[0]==on),only=k=='avatars'?all.filter(x=>x[10]):[],yes=all.filter(x=>!only.includes(x)),no=l.filter(x=>!all.includes(x)),p=me(),cur=l.find(x=>x[0]==on),picks=xs=>`<div class="coll pickc">${xs.map(x=>`<button type="button" class="glass" data-use="${x[0]}" aria-pressed="${x[0]==on}"><span class="pic">${c.art(x)}</span><b>${x[1]}</b></button>`).join('')}</div>`;
  return [sub(c.t,`${l.filter(x=>has(x,s)).length} / ${l.length}`),
    `<div class="show ${k}">${k=='avatars'?bigAv(p):cur?c.art(cur):''}<b>${cur?cur[1]:k=='looks'?'Your own mix':k=='avatars'?esc(p.name):''}</b>${c.sub?`<p class="note">${c.sub}</p>`:''}</div>`,
    only.length?head('Only you have this')+picks(only):'',head('Yours'),picks(yes),
    k=='avatars'?`<button type="button" class="glass big" data-prof="${p.id}" style="margin-top:10px">Use an emoji or your initial</button>`:'',
    no.length?head('Still to earn')+`<div class="coll locked2">${no.map(x=>`<div class="glass"><span class="pic">${c.art(x)}</span><b>${x[1]}</b><small>${x[2][0]}</small></div>`).join('')}</div>`:'']}

/* ---------- friends ---------- */
const FKEY='ru-friends',IKEY='ru-invite';
let FR=null,frAt=0,frBusy=null,frErr='',frSay=null;// frSay: what came of adding someone, shown under the box
const loadFr=()=>{const f=get(FKEY);FR=f&&window.ACCT?.me&&f.of==window.ACCT.me.id?f:null};
const newsKey=()=>FR?.asks.map(f=>f.id)+'|'+window.NUDGE?.key();
const keep=r=>{const had=newsKey();FR={of:window.ACCT.me.id,friends:r.friends||[],asks:r.asks||[],sent:r.sent||[]};frAt=now();frErr='';put(FKEY,FR);dot();K.setupAgain();window.TABLES?.friends();if(newsKey()!=had)K.homeAgain();window.NUDGE?.news()};
// A mark on the You tab while someone waits for an answer.
const dot=()=>document.querySelector('[data-tab=players]')?.toggleAttribute('data-dot',!!FR?.asks.length);
const redraw=()=>{if(K.inView()&&(!page||page=='friends'||page=='friend')){const v=$('frN')?.value,f=document.activeElement?.id=='frN';K.render();if(v&&$('frN')){$('frN').value=v}if(f)$('frN')?.focus()}};
// A press waits for a request that is already under way. News that nobody asked for doesn't.
async function ask(path,body,done,fail){const who=window.ACCT?.me;if(!who||(frBusy&&!done))return;while(frBusy)await frBusy;
  if(window.ACCT.me!==who)return;let free;frBusy=new Promise(r=>free=r);
  try{const r=await window.ACCT.api(path,body);if(window.ACCT.me!==who)return;keep(r);if(friend)friend=FR.friends.find(f=>f.id==friend.id)||null;done?.(r)}
  catch(e){frErr=e.message;fail?fail(e):done&&oops(e.message)}finally{frBusy=null;free();redraw()}}
const refresh=force=>{if(window.ACCT?.me&&(force||now()-frAt>6e4)){frAt=now();ask('friends',{})}};
// The small card friends see. It leaves out the names of the people you play with.
function card(){const p=me();if(!p)return null;const s=stats(p);return {c:p.c%K.PAL.length,e:p.e||'',a:p.a||'',t:s.style?typeOf(s.style):'',xp:xpOf(s),games:s.gs.length,wins:s.w,fin:s.fin,best:s.best,big:s.big,bingos:s.bingos,style:s.style,got:gotOf(s),m:monthKey(),mw:s.mw,mg:s.mg}}
let sent='';
async function sendCard(){refresh();const a=window.ACCT?.me,c=a&&card();if(!c)return;const k=a.id+JSON.stringify(c);if(k==sent)return;const was=sent;sent=k;try{await window.ACCT.api('card',{card:c})}catch(_){if(sent==k)sent=was}}
const lvl=f=>f.card?`Level ${level(f.card.xp).n}${TYPES[f.card.t]?', '+TYPES[f.card.t]:''}`:'No games yet';
const H=()=>window.HERE;// who is online, in presence.js
function friends(){const a=window.ACCT?.me,inv=INV,o=[sub('Friends')];
  if(!a){o.push(`<div class="glass empty" style="margin-top:18px"><b>${inv?esc(inv)+' invited you':'Sign in to add friends'}</b><p class="note">Friends see each other's level, play style, stats and awards. You need a free account so they can find you.</p><button type="button" class="big pri" data-fr="signin" style="margin-top:16px">Sign in or create an account</button></div>`);return o}
  if(!a.username){o.push(`<div class="glass empty" style="margin-top:18px"><b>Pick a username</b><p class="note">Friends use it to find you.</p><button type="button" class="big pri" data-fr="name" style="margin-top:16px">Add a username</button></div>`);return o}
  o.push(`<form id="frF"><div class="sec" style="margin-top:20px"><label class="mono" for="frN">Find people by username</label></div><div class="addp" style="margin-top:0"><input type="text" id="frN" maxlength="200" aria-describedby="frS" placeholder="Type part of a username" autocapitalize="none" autocomplete="off" spellcheck="false" enterkeyhint="send" value="${esc(inv||'')}"><button class="pri">Add</button></div><p class="note" id="frS" role="status">${sayHTML()}</p></form><div id="frR" aria-live="polite">${foundHTML()}</div>`);
  o.push(`<button type="button" class="glass inv" data-fr="share"><span><b>Share your invite link</b><small>Your username is ${esc(a.username)}</small></span>${I(G.share)}</button>`);
  if(frErr&&!FR)o.push(`<div class="glass empty" style="margin-top:14px"><p class="note" role="alert">${esc(frErr)}</p><button type="button" class="link" data-fr="again">Try again</button></div>`);
  if(!FR){if(!frErr)o.push('<p class="note" style="margin-top:20px;text-align:center">Loading your friends…</p>');return o}
  if(FR.asks.length)o.push(head('Wants to be friends')+`<div class="pl">${FR.asks.map(f=>`<div class="glass pc ask">${cardAv(f)}<span><b>${esc(f.username)}</b><small>${lvl(f)}</small></span><span class="row"><button type="button" class="link" data-fr="no" data-id="${f.id}" aria-label="Not now, ${esc(f.username)}">Not now</button><button type="button" class="wh" data-fr="yes" data-id="${f.id}" aria-label="Accept ${esc(f.username)}">Accept</button></span></div>`).join('')}</div>`);
  o.push(head('Your friends')+(FR.friends.length?`<div class="pl">${FR.friends.map(f=>`<button type="button" class="glass pc${H()?.cls(f.id)||''}" data-friend="${f.id}" ${H()?.mark(f.id)||''}><span class="hw">${cardAv(f)}</span><span><b>${esc(f.username)}</b><small>${H()?.word('Online · ')||''}${lvl(f)}</small></span><span class="go">›</span></button>`).join('')}</div>`:`<div class="glass empty"><p class="note">No friends yet. Add one by username, or send your link.</p></div>`)+(FR.friends.length?H()?.off()||'':''));
  if(FR.sent.length)o.push(head('Waiting for an answer')+`<div class="pl">${FR.sent.map(f=>`<div class="glass pc ask">${cardAv(f)}<span><b>${esc(f.username)}</b><small>Request sent</small></span><button type="button" class="link" data-fr="no" data-id="${f.id}" aria-label="Take back the request to ${esc(f.username)}">Take back</button></div>`).join('')}</div>`);
  if(FR.friends.length){const c=card(),m=monthKey(),rows=[...FR.friends,...(c?[{username:a.username,card:c,you:true}]:[])].map(f=>({f,w:f.card?.m==m?f.card.mw:0})).sort((x,y)=>y.w-x.w||x.f.username.localeCompare(y.f.username)),max=Math.max(1,rows[0].w);
    o.push(head('Wins this month')+`<div class="glass mon">${rows.map(({f,w})=>`<div>${cardAv(f,'sm')}<b>${esc(f.username)}</b><span class="track"><i class="${f.you?'me':''}" style="width:${w/max*100}%"></i></span><span class="note">${w}</span></div>`).join('')}</div>`)}
  return o}
function friendPage(){const f=friend,c=f.card,o=[sub('')];
  o.push(`<header class="yh">${`<span class="yav">${bigAv({name:f.username,c:c?.c||0,e:c?.e||'',a:c?.a||''})}</span>`}<h1>${esc(f.username)}</h1>${H()?`<p class="note${H().cls(f.id)}" ${H().mark(f.id)}>${H().word('Online now')}</p>`:''}</header>`);
  if(!c)o.push('<div class="glass empty"><p class="note">Their profile appears after they pick which player they are in their app.</p></div>');
  else{const r=c.fin?Math.round(c.wins/c.fin*100):0;o.push(levelHTML(c.xp),styleHTML(c.style,0,f.username));o.cut=o.length;o.push(
    `<div class="tiles4">${tile('Win rate',r,'%',tens(r/10))}${tile('Best game',c.best||'–','',`<small>${plural(c.wins,'win')}</small>`)}${tile('Best turn',c.big||'–','',`<small>${plural(c.bingos,'bingo')}</small>`)}${tile('Games',c.games,'',`<small>${c.fin} finished</small>`)}</div>`,
    head('Awards',note(`${c.got.length} of ${AWARDS.length}`))+`<div class="glass awards">${awardGrid(c.got)}</div>`)}
  o.push(`<div style="margin-top:18px">${window.NUDGE.friend(f)}</div>`);
  o.push(`<button type="button" class="glass big" data-fr="drop" style="margin-top:18px;color:var(--bad)">${arm?'Tap again to remove':'Remove friend'}</button>`);return o}
const sayHTML=()=>frSay?`<span class="${frSay.bad?'bad':'ok'}">${esc(frSay.t)}</span>`:'';
const say=(t,bad)=>{frSay=t?{t,bad}:null;const p=$('frS');if(p)p.innerHTML=sayHTML()};
// Search as you type. found: what the server knows for the text in the box.
let found=null,findT=0;const seen={};
const showFound=()=>{const b=$('frR');if(b)b.innerHTML=foundHTML()};
function foundHTML(){if(!found)return '';if(!found.names.length)return `<p class="note" style="margin-top:8px">${found.err?esc(found.err):`No username has “${esc(found.q)}” in it.`}</p>`;
  const is=(l,n)=>FR?.[l].find(f=>f.username==n);
  return `<div class="pl" style="margin-top:10px">${found.names.map(n=>{const f=is('friends',n),k=is('asks',n);return `<div class="glass pc ask">${cardAv(f||k||{username:n})}<span><b>${esc(n)}</b>${f?'<small>Your friend</small>':k?'<small>Wants to be friends</small>':is('sent',n)?'<small>Request sent</small>':''}</span>${f||is('sent',n)?'':k?`<button type="button" class="wh" data-fr="yes" data-id="${k.id}" aria-label="Accept ${esc(n)}">Accept</button>`:`<button type="button" class="wh" data-fr="add" data-n="${esc(n)}" aria-label="Add ${esc(n)}">Add</button>`}</div>`}).join('')}</div>${found.more?'<p class="note" style="margin-top:8px">There are more. Keep typing to narrow it down.</p>':''}`}
function find(typed){clearTimeout(findT);const q=typed.trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z0-9_.]{2,20}$/.test(q)){found=null;return showFound()}
  const box=()=>($('frN')?.value||'').trim().replace(/^@/,'').toLowerCase()==q;
  const use=r=>{if(box()){found={q,...r};showFound()}};
  if(seen[q]&&now()-seen[q].at<6e4)return use(seen[q].r);
  findT=setTimeout(async()=>{const who=window.ACCT?.me;if(!who)return;try{const r=await window.ACCT.api('friends/find',{q});if(window.ACCT.me!==who)return;seen[q]={at:now(),r};use(r)}catch(e){use({names:[],err:e.message})}},250)}
// Adds someone by username. A pasted invite link works too.
function addFriend(typed){const n=(/#friend=([\w.]{3,20})/.exec(typed)?.[1]||typed).replace(/^@/,'').trim(),bad=t=>{say(t,true);feel('err')},where='Their username is on their Friends page, under Share your invite link.';
  if(/.@./.test(n))return bad('That looks like an email address. '+where);
  const pick=`Nobody is called exactly “${n}”. Tap Add next to the right person below.`;
  if(/^[\w.]{1,2}$/.test(n))return bad(found?.names.length?pick:'Type at least 3 letters of their username.');
  if(!/^[A-Za-z0-9_.]{3,20}$/.test(n))return bad('That isn’t a username. It has 3 to 20 letters or numbers and no spaces, and can differ from their name. '+where);
  const was=FR?.friends.length||0;clearTimeout(findT);say('Adding '+n+'…');
  ask('friends/add',{username:n},r=>{INV='';dropInvite();if($('frN'))$('frN').value='';found=null;feel('add');say(r.friends.length>was?`You and ${n} are friends now.`:`Request sent to ${n}. You’ll be friends once they accept it.`);window.PUSH?.offer('friend')},
    e=>bad(e.code=='no_user'?found?.names.length?pick:`Nobody has the username “${n}”. ${where}`:e.message))}
let INV='';
function openInvite(){const v=INV||localInvite();if(!v)return false;if(window.ACCT?.me)dropInvite();window.RU.show('players');INV=v;go('friends');return true}
function localInvite(){try{const v=localStorage.getItem(IKEY);return v&&/^[\w.]{3,20}$/.test(v)?v:''}catch(_){return ''}}
const dropInvite=()=>{try{localStorage.removeItem(IKEY)}catch(_){}};
async function shareInvite(){const u=window.ACCT.me.username,t=`Add me on Sqiggle. My username is ${u}\n${K.WEB_URL}#friend=${u}`;
  if(window.Android?.share)window.Android.share(t);else if(navigator.share)navigator.share({text:t}).catch(()=>{});else try{await navigator.clipboard.writeText(t);toast('Invite copied')}catch(_){toast('Your username is '+u)}}

function render(){const p=me();let o;
  if(!p&&page!='friends'&&page!='friend'&&page!='players')page='';
  if(page=='friend'&&!friend)page='friends';
  ST=p?{p,s:page=='friends'||page=='friend'||page=='players'?null:stats(p)}:{p:null,s:null};
  if(page=='friends')o=friends();else if(page=='friend')o=friendPage();else if(page=='players')o=[sub('Players'),...K.playersHTML()];else if(!p)o=[pickMe()];else o=page?collection(page):main(p);
  const h=o.map((x,i)=>x&&stag(x,i)),part=(a,b)=>h.slice(a,b).filter(Boolean).join('');
  K.fill($('vPlayers'),o.cut?K.pair('',part(0,o.cut),part(o.cut)):`<div class="w1 stagger">${part(0)}</div>`);
  if(!page||page=='friends')refresh()}
const quiet=()=>K.render();

// Presses on this page. app.js handles the shared ones, such as opening a player.
function click(e){const b=e.target.closest('button');if(!b)return false;const d=b.dataset;
  if('yback' in d)back();
  else if(d.ygo)go(d.ygo);
  else if(d.iam){DB().profiles.forEach(x=>delete x.me);K.prof(d.iam).me=true;K.save();feel('on');K.enter()}
  else if(d.use){const c=COLL[page],x=c.list().find(x=>x[0]==d.use);if(!x)return true;if(c.key){set()[c.key]=x[0];K.saveSet();K.applyLook()}else c.use(x);if(page!='sounds')feel('on');c.after?.();quiet()}
  else if(d.friend){friend=FR.friends.find(f=>f.id==d.friend);if(friend)go('friend')}
  else if(d.fr){const id=d.id;
    if(d.fr=='signin')window.ACCT.open();else if(d.fr=='name')window.ACCT.addName();else if(d.fr=='share')shareInvite();else if(d.fr=='again'){frErr='';refresh(true);quiet()}
    else if(d.fr=='yes')ask('friends/accept',{id},()=>{feel('add');toast('You are friends now')});
    else if(d.fr=='add')addFriend(d.n);
    else if(d.fr=='no')ask('friends/remove',{id},()=>feel('drop'));
    else if(d.fr=='drop'){if(!arm){arm=true;quiet();return true}const f=friend;arm=false;ask('friends/remove',{id:f.id},()=>{feel('drop');toast(f.username+' removed');go('friends')})}}
  else return false;
  return true}
$('vPlayers').addEventListener('submit',e=>{e.preventDefault();
  if(e.target.id=='ymF'){const n=$('ymN').value.trim();if(!n)return $('ymN').focus();const p=K.profileFor(n);DB().profiles.forEach(x=>delete x.me);p.me=true;K.save();feel('add');K.enter()}
  else if(e.target.id=='frF'){const n=$('frN').value.trim();if(!n)return $('frN').focus();addFriend(n)}});
$('vPlayers').addEventListener('input',e=>{if(e.target.id!='frN')return;if(frSay)say('');find(e.target.value)});

window.YOU={fresh(){frAt=0;refresh()},openSounds(){window.RU.show('players');go('sounds')},friends(quiet){if(!quiet)refresh();return FR?FR.friends:null},face:f=>cardAv(f,'sm'),openFriends(){window.RU.show('players');go('friends')},
  // For Home: the people waiting for an answer.
  asks:()=>FR?.asks.length?`<button type="button" class="glass inv" data-friends><span><b>${wants()}</b><small>Tap to answer</small></span><span class="go">›</span></button>`:'',render,reset,back,secret:()=>toast('You have a secret avatar','See',()=>{window.RU.show('players');if(me())go('avatars')}),click,stats,awards,owns,earned,news,sendCard,
  signedIn(){loadFr();dot();frAt=0;if(!openInvite())redraw()},
  signedOut(){FR=null;frAt=0;frErr='';frSay=found=null;sent='';for(const k in seen)delete seen[k];friend=null;put(FKEY,null);dot();if(page=='friend')page='friends'},
  // account.js has loaded: show who is waiting, and open an invite link.
  start(){loadFr();dot();if((window.RU.G&&!window.RU.G.S.end)||!openInvite())redraw()}};
})();
