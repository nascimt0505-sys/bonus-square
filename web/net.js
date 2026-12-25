/* Bonus Square online play.
   A tiny MQTT 3.1.1 client over WebSocket (QoS 0 only), used to share a live
   scoreboard through a free public broker. No account is needed. Only the game
   (player names and scores) is sent, under a random room code. */
(function(){
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
function str(s){const b=enc.encode(s);return [b.length>>8,b.length&255,...b]}
function len(n){const o=[];do{let d=n%128;n=Math.floor(n/128);if(n>0)d|=128;o.push(d)}while(n>0);return o}
function pkt(type,body){return new Uint8Array([type,...len(body.length),...body])}

class Mqtt{
  constructor(url,name){this.url=url;this.name=name;this.err='';this.ws=null;this.subs=new Set();this.on={};this.buf=new Uint8Array(0);this.pid=1;this.bi=0;this.open=false;this.closed=false}
  emit(e,...a){(this.on[e]||[]).forEach(f=>{try{f(...a)}catch(err){console.error(err)}})}
  listen(e,f){(this.on[e]=this.on[e]||[]).push(f)}
  connect(){
    if(this.closed)return;
    const url=this.url;this.tries=(this.tries||0)+1;
    let ws;try{ws=new WebSocket(url,'mqtt')}catch(e){return this.retry()}
    ws.binaryType='arraybuffer';this.ws=ws;
    const id='bs-'+Math.random().toString(36).slice(2,12);
    ws.onopen=()=>{ws.send(pkt(0x10,[...str('MQTT'),4,0x02,0,45,...str(id)]))};
    ws.onmessage=e=>this.data(new Uint8Array(e.data));
    ws.onclose=e=>{const was=this.open;this.open=false;clearInterval(this.ping);if(!was&&!this.err)this.err='could not connect'+(e&&e.code?' ('+e.code+')':'');this.emit('status',false);this.retry()};
    ws.onerror=()=>{if(!this.open)this.err='could not connect';try{ws.close()}catch(_){}};
    clearTimeout(this.ct);this.ct=setTimeout(()=>{if(!this.open&&ws.readyState!==1){this.err='timed out';try{ws.close()}catch(_){}}},10000);
  }
  retry(){if(this.closed)return;clearTimeout(this.rt);this.rt=setTimeout(()=>this.connect(),Math.min(15000,1500*(this.tries||1)))}
  data(chunk){
    const b=new Uint8Array(this.buf.length+chunk.length);b.set(this.buf);b.set(chunk,this.buf.length);this.buf=b;
    while(this.buf.length>=2){
      let m=1,v=0,i=1,d;do{if(i>=this.buf.length)return;d=this.buf[i++];v+=(d&127)*m;m*=128}while(d&128);
      if(this.buf.length<i+v)return;
      const type=this.buf[0],body=this.buf.slice(i,i+v);this.buf=this.buf.slice(i+v);
      this.handle(type,body)}
  }
  handle(type,b){
    const t=type>>4;
    if(t==2){if(b[1]!==0){this.err='refused ('+b[1]+')';this.ws.close();return}this.open=true;this.err='';this.emit('status',true);
      this.subs.forEach(s=>this.sendSub(s));clearInterval(this.ping);this.ping=setInterval(()=>{try{this.ws.send(new Uint8Array([0xC0,0]))}catch(_){}},25000)}
    else if(t==3){const tl=(b[0]<<8)|b[1],topic=dec.decode(b.slice(2,2+tl));let p=2+tl;if((type>>1)&3)p+=2;
      let msg=null;try{msg=b.length>p?JSON.parse(dec.decode(b.slice(p))):null}catch(_){}
      this.emit('msg',topic,msg)}
  }
  sendSub(topic){if(!this.open)return;const id=this.pid++&0xffff||1;this.ws.send(pkt(0x82,[id>>8,id&255,...str(topic),0]))}
  sub(topic){this.subs.add(topic);this.sendSub(topic)}
  pub(topic,obj,retain){if(!this.open)return false;const body=[...str(topic),...(obj==null?[]:enc.encode(JSON.stringify(obj)))];this.ws.send(pkt(0x30|(retain?1:0),body));return true}
  close(){this.closed=true;clearInterval(this.ping);clearTimeout(this.rt);try{this.ws&&this.ws.send(new Uint8Array([0xE0,0]));this.ws&&this.ws.close()}catch(_){}}
}

const ALPHA='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const BS_NET={
  makeCode(){let s='';const r=crypto.getRandomValues(new Uint8Array(6));r.forEach(x=>s+=ALPHA[x%ALPHA.length]);return s},
  clean(c){return String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)},
  topic(code,part){return 'bonussquare/v1/'+code+'/'+part},
  // Both phones connect to every relay at once, so they always meet even if one relay is down.
  open(code,onMsg,onStatus){const list=window.BS_BROKERS?window.BS_BROKERS.map((u,i)=>[u,'Test '+(i+1)]):window.BS_BROKER?[[window.BS_BROKER,'Test']]:BROKERS.map((u,i)=>[u,['HiveMQ','EMQX'][i]]);
    const ms=list.map(([u,n])=>new Mqtt(u,n));let last=null;
    const st=()=>{const on=ms.some(m=>m.open);if(on!==last){last=on;onStatus(on)}else if(!on)onStatus(false)};
    ms.forEach(m=>{m.listen('msg',onMsg);m.listen('status',st);m.connect()});
    return {get open(){return ms.some(m=>m.open)},sub:t=>ms.forEach(m=>m.sub(t)),pub:(t,o,r)=>ms.map(m=>m.pub(t,o,r)).some(Boolean),close:()=>ms.forEach(m=>m.close()),
      info:()=>ms.map(m=>({name:m.name,open:m.open,err:m.err,tries:m.tries||0}))}},
};
window.BS_NET=BS_NET;
})();
