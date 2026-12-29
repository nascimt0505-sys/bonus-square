/* Sound and vibration. app.js calls window.FEEL.play(kind, arg) through feel(); nothing else makes a sound or a buzz.
   Everything is made here from tones and short bursts of noise, so there are no audio files.
   One recipe per kind says what is heard and what is felt, on the same clock, so the two always land together.
   Two families: touches (dry, short, like tiles on a wooden table) and moments (tunes, all in D, with a little room around them). */
(function(){
'use strict';
let AC=null,OUT=null,ROOM=null,VOL=null,NOISE=null,sleep=0,T=0,loud=true,B=[],pack='wood',level=1,shift=1,echo=1;
const PITCH={low:-5,mid:0,high:5},ECHO={none:0,mid:1,high:2.4};// PITCH is in semitones
const LOUD={low:.4,mid:.75,high:1.15},FORCE={soft:.6,mid:1,firm:1.5};
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- the sound desk ---------- */
function wire(ctx){AC=ctx;KS.clear();const n=ctx.sampleRate;
  OUT=ctx.createDynamicsCompressor();OUT.threshold.value=-16;OUT.ratio.value=4;OUT.attack.value=.002;OUT.release.value=.12;
  const top=ctx.createBiquadFilter(),low=ctx.createBiquadFilter();top.type='lowpass';top.frequency.value=8500;low.type='highpass';low.frequency.value=90;// phone speakers only rattle below this
  VOL=ctx.createGain();OUT.connect(top);top.connect(low);low.connect(VOL);VOL.connect(ctx.destination);
  NOISE=ctx.createBuffer(1,n,n);const d=NOISE.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  // The room: a second of noise that fades and gets duller, as a real one does.
  const ir=ctx.createBuffer(2,n*1.1|0,n);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let y=0;for(let i=0;i<x.length;i++){const t=i/n,k=.12+.6*Math.exp(-t*5);y+=k*(Math.random()*2-1-y);x[i]=y*Math.exp(-t*5.5)*Math.min(1,t/.012)}}
  ROOM=ctx.createConvolver();ROOM.buffer=ir;const back=ctx.createGain();back.gain.value=.9;ROOM.connect(back);back.connect(OUT)}
// Gets the phone's audio going. Called as a finger lands, so the sound is ready by the time it lifts. It sleeps again after a while.
function wake(){if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch(_){}// on iPhone: mix with music, and follow the silent switch
    wire(new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'}))}
  if(AC.state!='running')AC.resume().catch(()=>{});
  clearTimeout(sleep);sleep=setTimeout(()=>AC.suspend().catch(()=>{}),20000)}
// Runs a source through a volume curve: a quick rise to peak, then a fade that is all but gone after dec seconds.
function shape(src,at,peak,dec,att,room,stop){const g=AC.createGain(),t=T+at;peak*=level;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.setTargetAtTime(0,t+att,dec/4.6);
  src.connect(g);g.connect(OUT);if(room*=echo){const s=AC.createGain();s.gain.value=room;g.connect(s);s.connect(ROOM)}(stop||src).start(t);(stop||src).stop(t+att+dec*1.6)}
function osc(type,f,at,peak,dec,{att=.002,from=0,to=0,room=0}={}){if(!loud)return;const o=AC.createOscillator(),t=T+at;o.type=type;o.frequency.setValueAtTime(from||f,t);if(from)o.frequency.exponentialRampToValueAtTime(f,t+.045);if(to)o.frequency.exponentialRampToValueAtTime(to,t+att+dec);shape(o,at,peak,dec,att,room)}
function puff(f,q,at,peak,dec,{att=.001,to=0,room=0}={}){if(!loud)return;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),t=T+at;s.buffer=NOISE;s.loop=true;s.loopStart=rnd(0,.5);b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);if(to)b.frequency.exponentialRampToValueAtTime(to,t+att+dec);
  s.connect(b);const g={connect:x=>b.connect(x)};shape(g,at,peak,dec,att,room,s)}

// Resolves once sound is playing, or after ms if this browser won't play any before the first touch.
function ready(ms){if(!ms)return Promise.resolve();try{wake()}catch(_){return Promise.resolve()}
  return new Promise(ok=>{const t=setTimeout(ok,ms),go=()=>{if(AC.state=='running'){clearTimeout(t);ok()}};AC.addEventListener('statechange',go);go()})}
/* ---------- the instruments ----------
   One for each sound set, listed as sounds in art.js. A new set needs a line in knock, a line in tone and, if it is too loud or quiet, a number in FIT. */
// One tile touching something. f is how small and hard it sounds. No two are quite the same, so fast taps never sound like a machine.
function knock(at,f,vol,hard=.5){f*=rnd(.965,1.035)*shift;vol*=rnd(.88,1.08);
  if(pack=='chime'){osc('sine',f*2.1,at,vol*.6,.11);osc('sine',f*5.6,at,vol*.18,.05);puff(6500,1,at,vol*hard*.5,.008);return}
  if(pack=='retro')return osc('square',f*.9,at,vol*.3,.03,{to:f*.6});
  if(pack=='felt'){osc('sine',f*.5,at,vol*1.15,.07,{att:.004});return puff(f*1.3,.8,at,vol*hard*.9,.022,{att:.003})}
  if(pack=='bubble')return osc('sine',f*1.5,at,vol,.06,{from:f*.6});
  if(pack=='type'){puff(f*4.2,1.6,at,vol*(1.4+hard),.01);puff(f*2,2.2,at+.006,vol*1.5,.028);return osc('triangle',f*.6,at,vol*.45,.03)}
  if(pack=='pluck'){osc('triangle',f*.55,at,vol*1.1,.06,{to:f*.45});puff(f*2.4,.9,at,vol*hard,.02);return}
  osc('sine',f,at,vol,.055);osc('sine',f*2.57,at,vol*.42,.028);osc('sine',f*.49,at,vol*.5,.075);puff(f*4.6,.9,at,vol*hard*1.9,.014)}
const hz=n=>440*Math.pow(2,(n-69)/12);// n is a MIDI note number: 60 is middle C
const KS=new Map();// plucked strings are worked out once for each note
function string(n){if(KS.has(n))return KS.get(n);const f=hz(n),r=AC.sampleRate,p=Math.round(r/f),b=AC.createBuffer(1,r*1.1|0,r),x=b.getChannelData(0);let y=0;
  for(let i=0;i<p;i++){y+=.55*(Math.random()*2-1-y);x[i]=y}for(let i=p+1;i<x.length;i++)x[i]=.498*(x[i-p]+x[i-p-1]);const o={b,k:f*(p+.5)/r};KS.set(n,o);return o}
// One note. len is roughly how long it rings, room how much of it goes out into the room.
function tone(n,at,vol,len=.3,room=0){const f=hz(n)*shift;if(!loud)return;
  if(pack=='chime'){osc('sine',f,at,vol*.8,len*2,{room});osc('sine',f*1.004,at,vol*.3,len*2.2,{room});osc('sine',f*2.76,at,vol*.26,len*1.1,{room});osc('sine',f*5.4,at,vol*.1,len*.5);return}
  if(pack=='retro'){osc('square',f,at,vol*.32,len*.9,{room:room*.4});return osc('triangle',f/2,at,vol*.4,len*.7)}
  if(pack=='felt'){osc('triangle',f,at,vol*.75,len*1.7,{att:.012,room});osc('sine',f/2,at,vol*.35,len*1.4,{att:.012});return puff(500,.8,at,vol*.3,.02,{att:.004})}// a piano with felt on its hammers
  if(pack=='bubble'){osc('sine',f,at,vol,len*.8,{from:f*.55,room});return osc('sine',f*2,at+.03,vol*.16,len*.35,{from:f*1.2,room})}
  if(pack=='type'){const b=n<80?f*2:f;puff(3400,1.6,at,vol*1.1,.01);osc('sine',b,at,vol*.55,len*1.3,{room});return osc('sine',b*2.71,at,vol*.16,len*.6,{room})}// the little bell at the end of a line
  if(pack=='pluck'){const s=AC.createBufferSource(),o=string(n);s.buffer=o.b;s.playbackRate.value=o.k*shift;return shape(s,at,vol*1.5,len*2.6,.001,room)}
  // a marimba bar: the note, two overtones that die quickly, and the soft bump of the mallet
  osc('sine',f,at,vol,len*1.25,{room});osc('sine',f*3.98,at,vol*.24,len*.3,{room});osc('sine',f*9.8,at,vol*.05,.03);puff(Math.min(f*3,5000),.9,at,vol*.4,.012)}
const chord=(l,at,vol,len,room)=>l.forEach((n,i)=>tone(n,at+i*.012,vol,len,room));
const air=(at,len,f,to,vol)=>puff(f,.7,at,vol,len*.7,{att:len*.3,to});// something light moving past

/* ---------- vibration ---------- */
// tick, low, click and thud, from lightest to heaviest. at is in seconds, s from 0 to 1.
const bump=(at,kind,s)=>B.push([Math.round(at*1000),kind,s]);
const MS={tick:9,low:13,click:16,thud:42};
function buzz(force){if(!B.length)return;const l=B.sort((a,b)=>a[0]-b[0]).map(([t,k,s])=>[t,k,Math.min(1,s*(FORCE[force]||1))]);
  if(window.Android?.buzz)return window.Android.buzz(l.map(x=>`${x[1]}:${x[0]}:${Math.round(x[2]*100)}`).join(','));
  // Browsers can only switch the motor on and off, so a stronger bump is a longer one.
  const p=[];let end=0;for(const [t,k,s] of l){const on=Math.max(6,Math.round(MS[k]*(.55+s*.75)));if(!p.length){if(t)p.push(0,t)}else{if(t-end<12)continue;p.push(t-end)}p.push(on);end=t+on}
  navigator.vibrate?.(p)}

/* ---------- the recipes ---------- */
const STEP=[62,64,66,69,71,74,76,78,81,83,86,88,90,93,95];// five notes to the octave, so anything played together fits
const LAND=.43;// when flying points reach the player's score, see flyScore in app.js
const rattle=(at,n,gap,vol)=>{for(let i=0;i<n;i++)knock(at+i*gap+rnd(0,gap*.5),rnd(700,1250),vol*rnd(.6,1.1),.6)};
// Points going onto a score: a run that climbs while they fly and lands when they do. More points, a longer run and a fuller landing.
function score({s=0,bingo,draw=0}={}){const big=bingo||s>=40,k=bingo?7:s<10?2:s<20?3:s<30?4:5,gap=bingo?.055:.07,t0=LAND-(k-1)*gap;let end=LAND+.12;
  knock(0,760,.16);bump(0,'click',.45);
  for(let i=0;i<k-1;i++){const t=t0+i*gap;if(bingo)knock(t,600+i*110,.17,.8);tone(STEP[(big?1:3)+i],t,.09+i*.012,.2,.12);if(t>.04)bump(t,'tick',.2+i*.08)}
  if(!big){tone(STEP[2+k],LAND,.17,.42,.3);tone(STEP[2+k]-12,LAND,.08,.4,.2);bump(LAND,'click',.5+k*.08)}
  else{chord(bingo?[50,62,69,74,78,81]:[62,69,74,78],LAND,bingo?.12:.115,bingo?.95:.7,.5);bump(LAND,'thud',bingo?1:.75);
    const sp=bingo?[86,90,93,98]:[86,90];sp.forEach((n,i)=>{tone(n,LAND+.13+i*.075,.055,.5,.6);bump(LAND+.13+i*.075,'tick',.35)});end+=sp.length*.075}
  // new tiles coming out of the bag
  for(let i=0;i<draw;i++)knock(end+.08+i*.05,rnd(850,1150),.07,.5)}
const clink=(t,vol)=>{osc('sine',rnd(2500,3400)*shift,t,vol*.6,.045);osc('sine',rnd(4300,5200)*shift,t,vol*.3,.03);puff(5200,1.2,t,vol*.7,.01)};// a poker chip on another
const PK={
  card(t,k){puff(2600+k*900,.8,t,.12,.05,{to:900});bump(t,'tick',.3+k*.45)},
  flip(t){puff(3200,.9,t,.16,.04);knock(t+.05,900,.12,.6);bump(t+.05,'click',.8)},
  slam(t,s=.6){knock(t,360,.2+s*.16,1);osc('sine',150,t,.12+s*.16,.16,{to:80});puff(1800,.6,t,.14*s,.07,{room:.4});bump(t,'thud',s);if(s>.7)bump(t+.08,'click',.5)},
  chips(t,n=3){n=Math.min(9,n);for(let i=0;i<n;i++){clink(t+i*.034+rnd(0,.01),.06+n*.004);if(i<6)bump(t+i*.034,i==n-1?'click':'tick',.35+n*.05)}},
  fold(t){air(t,.26,1900,380,.09);bump(t,'low',.6);bump(t+.07,'low',.4);bump(t+.14,'tick',.25)},
  check(t){knock(t,430,.24,.7);knock(t+.11,430,.2,.7);bump(t,'click',.6);bump(t+.11,'click',.5)},
  turn(t){tone(78,t,.09,.22,.3);tone(83,t+.09,.1,.34,.4);bump(t,'click',.75);bump(t+.09,'click',1)},
  pop(t,k){for(let i=0;i<=Math.min(4,k);i++){tone(STEP[2+k+i]||95,t+i*.05,.08,.28,.4);bump(t+i*.05,'tick',.4+i*.12)}},
  heart(t,s){osc('sine',72,t,.34*s,.16,{from:120});osc('sine',64,t+.15,.26*s,.18,{from:100});knock(t,190,.2*s,.1);bump(t,'thud',s);bump(t+.15,'low',s)},
  // a quarter of a second of build-up, then it hits
  all(t){air(t,.26,300,3200,.12);for(let i=0;i<6;i++)bump(t+i*.038,'tick',.2+i*.13);const h=t+.25;chord([38,50,57,62,69],h,.13,1.1,.6);osc('sine',95,h,.4,.4,{to:42});puff(900,.5,h,.3,.3,{to:200,room:.6});bump(h,'thud',1);bump(h+.07,'thud',1);bump(h+.15,'thud',.75);bump(h+.24,'click',.6);bump(h+.32,'tick',.4);[86,90,93].forEach((n,i)=>tone(n,h+.1+i*.06,.05,.6,.7))},
  // chips coming home, one after the other
  count(t,[n,gap]){for(let i=0;i<n;i++){clink(t+i*gap,.06+i*.002);if(i<14)bump(t+i*gap,'tick',.3+i*.045)}},
  win(t,k){const up=[62,66,69,74,78].slice(0,2+k);up.forEach((n,i)=>{tone(n,t+i*.06,.1,.25,.2);bump(t+i*.06,'click',.4+i*.12)});const h=t+up.length*.06;chord(k>1?[50,62,69,74,78,81]:[62,69,74],h,k>1?.12:.1,.5+k*.3,.5);bump(h,'thud',.5+k*.17);
    if(k>1)[86,90,93,98].forEach((n,i)=>{tone(n,h+.12+i*.07,.055,.6,.7);bump(h+.14+i*.07,'tick',.5)});if(k>2){for(let i=0;i<3;i++)bump(h+.5+i*.17,'thud',1-i*.2);chord([62,74,81,86],h+.5,.09,1.2,.7)}},
  lose(t){[66,64,59].forEach((n,i)=>tone(n,t+i*.14,.08,.3,.3));bump(t,'low',.9);bump(t+.14,'low',.7);bump(t+.28,'thud',.4)}};
const R={
  /* touches */
  tap(){knock(0,820,.12);bump(0,'tick',.4)},
  tab(i=0){knock(0,600+i*70,.15,.4);bump(0,'click',.32)},
  press(){knock(0,700,.15,.6);bump(0,'tick',.5)},// a key going down
  key(d=4,half){if(!half)R.press();tone(STEP[d],0,.085,.2)},// and its note as it comes up. The digits climb the scale
  del(_,half){if(!half){knock(0,500,.15,.4);bump(0,'low',.5)}air(0,.09,1500,600,.03)},
  tick(){knock(0,1250,.1,.4);bump(0,'tick',.35)},
  open(){air(0,.17,450,1900,.05);knock(.01,560,.09,.3);bump(0,'tick',.45)},
  close(){air(0,.15,1700,450,.045);knock(.09,470,.08,.3);bump(.08,'tick',.32)},
  on(){knock(0,820,.13);knock(.05,1230,.14);bump(0,'tick',.35);bump(.05,'click',.6)},
  off(){knock(0,1100,.12);knock(.05,680,.12);bump(0,'tick',.45)},
  lift(){knock(0,1500,.08,.3);air(0,.08,900,1900,.02);bump(0,'tick',.5)},
  hover(){bump(0,'low',.32)},// a held tile passing over a bonus square: felt, not heard
  // a tile put on the board. sq is the kind of bonus square, good says that it finished a word
  place({sq,good}={}){knock(0,610,.27,.95);bump(0,'click',.75);const n={d:74,t:78,2:81,3:86}[sq];if(n){tone(n,.035,.075,.4,.35);bump(.06,'tick',.35)}if(good){tone(81,.1,.05,.3,.3);tone(86,.16,.055,.4,.4);bump(.15,'tick',.4)}},
  back(){knock(0,880,.13,.4);air(0,.1,1500,700,.03);bump(0,'low',.5)},
  recall(n=3){n=Math.min(7,n);for(let i=0;i<n;i++){knock(i*.038,1050-i*70,.12,.5);bump(i*.038,'tick',.5-i*.04)}},
  mix(){rattle(0,8,.026,.13);for(let i=0;i<4;i++)bump(i*.045,'tick',rnd(.2,.5))},
  draw(n=7){air(0,.2,700,1300,.035);for(let i=0;i<n;i++){knock(.12+i*.05,rnd(850,1150),.12,.5);bump(.12+i*.05,'tick',.28)}},
  lay({n=1,bingo}={}){for(let i=0;i<n;i++){knock(.12+i*.08,560+i*12,.24,.9);bump(.12+i*.08,'click',.5)}if(bingo){chord([62,69,74,78],.2+n*.08,.1,.7,.5);bump(.2+n*.08,'thud',.7)}},
  clock(left=9){const hot=left<=3;knock(0,left%2?1650:1350,hot?.17:.1,.5);bump(0,hot?'click':'tick',hot?.6:.3)},
  // pulling your cards up to fold, and the slider that sets a bet: tighter and higher the further it goes
  pkPull(k=0){knock(0,500+k*700,.05+k*.05,.4);bump(0,'tick',.25+k*.6)},
  pkArm(){knock(0,1300,.16,.7);bump(0,'click',1);bump(.05,'tick',.6)},
  pkSlide(k=0){knock(0,700+k*1100,.08+k*.05,.5);bump(0,k>.66?'click':'tick',.3+k*.6)},
  pkTop(){knock(0,420,.25,.9);tone(86,.02,.09,.3,.3);bump(0,'thud',1);bump(.09,'click',.8);bump(.16,'click',.5)},
  /* poker: a list of [what, when, how much], see cardfx.js */
  pk(l=[]){l.forEach(([k,t,x])=>PK[k](t,x))},
  err(){[0,.11].forEach((t,i)=>{knock(t,330-i*40,.2,.5);osc('triangle',185-i*12,t,.09,.12);bump(t,'low',.85-i*.15)})},// a soft "nuh-uh", in time with the shake
  /* moments */
  add(){tone(69,0,.12,.2,.15);tone(74,.075,.15,.36,.3);bump(0,'tick',.4);bump(.075,'click',.6)},
  score,big:()=>score({s:40}),bingo:()=>score({s:60,bingo:true}),
  found(n=0){n=Math.max(0,Math.min(8,Math.round(n)));[0,2,4].forEach((d,i)=>{tone(STEP[n+d],i*.065,.11+i*.02,.32,.3);bump(i*.065,i==2?'click':'tick',.35+i*.18)})},
  // letters turning over one by one: a dull knock for a miss, a note for a near miss, a climbing one for a hit
  reveal(m=[]){let up=3;m.forEach((v,i)=>{const t=.12+i*.11;knock(t,v?760:430,v?.12:.16,.5);if(v==1)tone(66,t,.07,.22,.1);if(v==2)tone(STEP[up++],t,.12,.34,.25);bump(t,v==2?'click':'tick',[.25,.45,.65][v])})},
  pass(){air(0,.22,900,420,.045);tone(66,.02,.08,.22,.15);tone(62,.12,.08,.32,.2);bump(0,'tick',.4)},
  undo(){air(0,.18,600,1700,.04);tone(71,0,.07,.13);tone(66,.06,.08,.2,.1);bump(0,'tick',.45);bump(.07,'tick',.3)},
  drop(){air(0,.16,1200,300,.05);knock(.1,270,.26,.5);osc('sine',150,.1,.16,.14,{to:90});bump(.1,'thud',.5)},
  start(){rattle(0,9,.034,.12);for(let i=0;i<5;i++)bump(i*.055,'tick',rnd(.2,.45));[62,69,74].forEach((n,i)=>tone(n,.34+i*.085,.12,.5,.4));tone(78,.34+3*.085,.13,.8,.5);bump(.6,'click',.7)},
  turn(n=0){for(let i=0;i<Math.min(7,n);i++){knock(.12+i*.08,560+i*12,.2,.9);bump(.12+i*.08,'tick',.4)}const t=n?.25+Math.min(7,n)*.08:0;[74,78,81].forEach((m,i)=>tone(m,t+i*.11,.11,.5,.45));bump(t,'click',.8);bump(t+.22,'click',.6)},
  time(){[0,.17,.42,.59].forEach((t,i)=>{tone(i%2?74:78,t,.14,.3,.2);bump(t,'thud',i%2?.7:.9)})},
  lead(){[81,86,93].forEach((n,i)=>tone(n,i*.06,.06,.45,.6));bump(0,'tick',.5);bump(.12,'click',.45)},
  earn(){[78,83,86,90].forEach((n,i)=>{tone(n,i*.08,.08,.5,.6);bump(i*.08,'tick',.3+i*.1)})},
  solved(){[62,66,69,74].forEach((n,i)=>{tone(n,i*.08,.11,.25,.2);bump(i*.08,'tick',.25+i*.1)});chord([62,69,74,81],.34,.11,.9,.5);bump(.34,'thud',.8);[86,90].forEach((n,i)=>tone(n,.5+i*.09,.05,.6,.7))},
  // the opening. One tune for each way of drawing it, timed to WAYS in hello.js
  hello(){({
    chime(){air(0,.75,500,1500,.02);[74,81,86].forEach((n,i)=>tone(n,.8+i*.17,.075-i*.015,.8,.8));bump(.8,'tick',.5);bump(.97,'tick',.3)},
    felt(){[50,57,62,66].forEach((n,i)=>tone(n,.05+i*.26,.075,1,.6));bump(.83,'low',.5)},
    bubble(){for(let i=0;i<9;i++){tone(STEP[i],.08+i*.06,.035,.14,.3);if(i%2)bump(.08+i*.06,'tick',.2)}tone(74,.9,.07,.8,.6);tone(81,.93,.035,.8,.6);bump(.9,'click',.35)},
    type(){for(let i=0;i<5;i++){knock(.1+i*.15,640+i*30,.15,.7);bump(.1+i*.15,'click',.4)}osc('sine',hz(90)*shift,.95,.05,1.1,{room:.6});osc('sine',hz(90)*2.71*shift,.95,.012,.5)},
    retro(){for(let i=0;i<5;i++)tone(STEP[i],.06+i*.156,.05,.1,.1);tone(74,.86,.075,.4,.4);tone(81,.86,.04,.4,.4);bump(.06,'tick',.3);bump(.86,'click',.4)},
    pluck(){tone(50,0,.1,.9,.4);bump(0,'click',.4);[62,69,74].forEach((n,i)=>tone(n,.68+i*.09,.07,.8,.6));bump(.86,'tick',.35)}
  }[pack]||(()=>{air(0,.75,380,1100,.03);tone(62,.42,.05,.9,.5);tone(69,.6,.06,.9,.6);tone(74,.8,.09,1.2,.7);tone(78,.82,.035,1.2,.8);bump(.8,'click',.4)}))()},
  // the columns climb, then everything lands together with the confetti, see celebrate in app.js
  win(){[62,64,66,69,71,74].forEach((n,i)=>{knock(i*.1,520+i*60,.1,.6);tone(n,i*.1,.09+i*.012,.22,.15);bump(i*.1,'tick',.22+i*.09)});chord([50,62,69,74,78,81],.62,.115,1.3,.55);bump(.62,'thud',1);[86,90,93,98].forEach((n,i)=>{tone(n,.78+i*.08,.055,.7,.7);bump(.95+i*.08,'tick',.4)})},
  tie(){[62,69,64,71].forEach((n,i)=>{tone(n,i*.14,.1,.25,.2);bump(i*.14,'tick',.4)});chord([62,69,71,76],.62,.1,1.1,.5);bump(.62,'click',.9)},
  lose(){[74,71,69].forEach((n,i)=>tone(n,i*.17,.09,.35,.35));chord([57,62,66],.54,.09,1.1,.5);bump(0,'low',.5);bump(.54,'low',.8)}};
// Touches are heard all the time, so they sit well under the moments. Square waves need a lift to match the rest.
const levelOf=kind=>(TOUCH.has(kind)?.55:1)*(FIT[pack]||1);
const FIT={retro:1.6,pluck:1.2,type:1.6};
const TOUCH=new Set(['tap','tab','press','key','del','tick','open','close','on','off','lift','back']);
// The groups that can each have their own sound set in Settings > Sounds. A kind in none of them belongs to touch.
const GROUPS={keys:['press','key','del'],tiles:['lift','hover','place','back','recall','mix','draw','lay','pk','pkPull','pkArm','pkSlide','pkTop'],score:['add','score','big','bingo','pass','undo','drop','lead','earn'],puzzle:['found','reveal','solved'],clock:['clock','time','turn'],hello:['hello'],end:['start','win','tie','lose']};
const groupOf={};for(const g in GROUPS)GROUPS[g].forEach(k=>groupOf[k]=g);
const TRY={touch:['on'],keys:['key'],tiles:['lay',{n:4}],score:['score',{s:24}],puzzle:['solved'],clock:['turn'],end:['win'],hello:['hello']};
// set is the app's settings. half says the key's knock was already heard as it went down.
// The sound set a kind uses, or '' when it is silent
function packOf(kind,set){const own=set['sn_'+(groupOf[kind]||'touch')];return !set.sound||own=='off'?'':own&&own!='same'?own:set.pack}
function play(kind,arg,set,half){const r=R[kind];if(!r)return;B=[];const own=packOf(kind,set);loud=!!own;pack=own||set.pack;shift=2**((PITCH[set.pitch]||0)/12);echo=ECHO[set.echo]??1;level=levelOf(kind);
  if(loud)try{wake();if(kind=='hello'&&AC.state!='running')loud=false;// it would come out late, on top of the first touch
    VOL.gain.value=LOUD[set.vol]||LOUD.mid;T=AC.currentTime+.004}catch(_){loud=false}
  try{r(arg,half);if(set.buzz)buzz(set.force)}catch(_){}}
// Lets someone hear what a group sounds like now. The number keys play a few notes in a row.
function sample(g,set){if(g=='keys')return [2,4,5,7].forEach((d,i)=>setTimeout(()=>play('key',d,set),i*130));play(TRY[g][0],TRY[g][1],set)}
window.FEEL={play,packOf,wake,ready,sample,kinds:Object.keys(R),
  // for tools/listen: draws one sound into any audio context
  draw(ctx,kind,arg,p='wood',at=0){wire(ctx);shift=echo=1;VOL.gain.value=LOUD.mid;pack=p;level=levelOf(kind);loud=true;T=at;B=[];R[kind](arg);return B}};
})();
