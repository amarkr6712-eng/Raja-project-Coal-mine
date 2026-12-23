/* The soundscape. Nothing is recorded: every layer is made live, so it follows the scroll.
   Each section names its mix in data-mix, for example "water:1,wind:.3". */
const Sound=(()=>{
  let ac,out,duckG,beds={},cur={},on=false,timer,noise,plucks=[],step=0,nextPluck=0;
  const LEVEL={wind:.10,rumble:.22,water:.085,road:.12,machine:.13,fire:.12,pad:.17,drip:.12};
  const node=(t,o={})=>{const n=ac['create'+t]();for(const k in o)n[k]&&n[k].setValueAtTime?n[k].value=o[k]:n[k]=o[k];return n};
  const src=(rate=1)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;s.playbackRate.value=rate;s.start(0,Math.random()*3);return s};
  const lfo=(p,f,a)=>{const o=node('Oscillator',{frequency:f}),g=node('Gain',{gain:a});o.connect(g).connect(p);o.start()};
  const bed=n=>{const g=node('Gain',{gain:0});g.connect(duckG);return beds[n]=g};
  function karplus(f,sec=5){const sr=ac.sampleRate,N=Math.round(sr/f),b=ac.createBuffer(1,sr*sec,sr),d=b.getChannelData(0);let last=0;
    for(let i=0;i<N;i++){last=last*.6+(Math.random()*2-1)*.4;d[i]=last}
    for(let i=N;i<d.length;i++)d[i]=(d[i-N]+d[i-N+1])*.4985;
    let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=Math.min(1,(d.length-i)/(sr*1.2))/m;return b}
  function build(){
    ac=new(window.AudioContext||window.webkitAudioContext)();
    noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const comp=node('DynamicsCompressor',{threshold:-18,ratio:4});out=node('Gain',{gain:0});duckG=node('Gain',{gain:1});duckG.connect(out);out.connect(comp).connect(ac.destination);
    // wind: noise through a slowly wandering band
    {const g=bed('wind'),f=node('BiquadFilter',{type:'bandpass',frequency:420,Q:.7}),a=node('Gain',{gain:1});src(.7).connect(f).connect(a).connect(g);lfo(f.frequency,.07,190);lfo(a.gain,.11,.45)}
    // rumble: the ground, felt more than heard
    {const g=bed('rumble'),f=node('BiquadFilter',{type:'lowpass',frequency:95}),a=node('Gain',{gain:1.6});src(.4).connect(f).connect(a).connect(g);lfo(a.gain,.05,.6);const o=node('Oscillator',{frequency:41}),og=node('Gain',{gain:.3});o.connect(og).connect(g);o.start()}
    // water: two bands moving against each other
    {const g=bed('water');for(const[q,fr,l]of[[1.1,780,.23],[2.2,1900,.37]]){const f=node('BiquadFilter',{type:'bandpass',frequency:fr,Q:q}),a=node('Gain',{gain:.8});src().connect(f).connect(a).connect(g);lfo(f.frequency,l,fr*.22);lfo(a.gain,l*1.7,.3)}}
    // road: engines that pass and fade
    {const g=bed('road'),f=node('BiquadFilter',{type:'lowpass',frequency:240}),a=node('Gain',{gain:.8});src(.5).connect(f).connect(a).connect(g);lfo(a.gain,.09,.7);lfo(f.frequency,.09,130)}
    // machine: a slow, distant digger
    {const g=bed('machine'),f=node('BiquadFilter',{type:'lowpass',frequency:150}),a=node('Gain',{gain:.7}),o=node('Oscillator',{type:'sawtooth',frequency:33}),og=node('Gain',{gain:.22});src(.35).connect(f);o.connect(og).connect(f);o.start();f.connect(a).connect(g);lfo(a.gain,.6,.4)}
    // fire: a low roar, with crackles scheduled below
    {const g=bed('fire'),f=node('BiquadFilter',{type:'bandpass',frequency:260,Q:.5}),a=node('Gain',{gain:.9});src(.6).connect(f).connect(a).connect(g);lfo(a.gain,.31,.35)}
    bed('pad');bed('drip');
    plucks=[110,146.8,146.8,73.4].map(f=>karplus(f));
    timer=setInterval(tick,120);
  }
  const shot=(buf,g,to,rate=1,t=ac.currentTime,flt)=>{const s=ac.createBufferSource(),a=node('Gain',{gain:g});s.buffer=buf;s.playbackRate.value=rate;let n=s;if(flt){const f=node('BiquadFilter',flt);n.connect(f);n=f}n.connect(a).connect(to);s.start(t,buf===noise?Math.random()*3:0);return[s,a]};
  function crackle(k){const t=ac.currentTime+Math.random()*.12,[s,a]=shot(noise,0,beds.fire,1,t,{type:'bandpass',frequency:900+Math.random()*3800,Q:2});const v=(.5+Math.random()*3)*k;a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.001,t+.012+Math.random()*.05);s.stop(t+.12)}
  function drop(){const t=ac.currentTime,o=node('Oscillator'),g=node('Gain',{gain:0});const f=700+Math.random()*900;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.8,t+.06);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(beds.drip);o.start(t);o.stop(t+.2)}
  function tick(){if(!on||ac.state!=='running')return;
    if(cur.fire)for(let i=0;i<3;i++)if(Math.random()<.35*cur.fire)crackle(1);
    if(cur.drip&&Math.random()<.07)drop();
    if(cur.pad&&ac.currentTime>nextPluck){shot(plucks[step%4],.8,beds.pad);step++;nextPluck=ac.currentTime+(step%4?1.5:2.4)}}
  function mix(m){const c={};(m||'').split(',').forEach(p=>{const[k,v]=p.split(':');if(k)c[k]=+v});cur=c;if(!ac)return;for(const k in beds)beds[k].gain.setTargetAtTime((c[k]||0)*LEVEL[k]*4,ac.currentTime,1.1)}
  function set(v){on=v;if(v&&!ac)build();if(!ac)return;ac.resume();out.gain.setTargetAtTime(v?.75:0,ac.currentTime,.35);mix(Object.entries(cur).map(e=>e.join(':')).join(','))}
  const duck=v=>ac&&duckG.gain.setTargetAtTime(v?0:1,ac.currentTime,.25);
  // small sounds that answer an action
  function tap(){if(!on||!ac)return;const t=ac.currentTime,o=node('Oscillator'),g=node('Gain',{gain:0});o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(out);o.start(t);o.stop(t+.2);const[s,a]=shot(noise,.18,out,1,t,{type:'highpass',frequency:2400});a.gain.exponentialRampToValueAtTime(.001,t+.03);s.stop(t+.05)}
  function whoomp(){if(!on||!ac)return;const t=ac.currentTime,[s,a]=shot(noise,0,out,.6,t,{type:'lowpass',frequency:420});a.gain.setValueAtTime(.001,t);a.gain.exponentialRampToValueAtTime(.9,t+.12);a.gain.exponentialRampToValueAtTime(.001,t+1.3);s.stop(t+1.4)}
  document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():on&&ac.resume()});
  return{set,mix,duck,tap,whoomp,get on(){return on},get _(){return{ac,out}}};
})();
