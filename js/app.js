{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),M=f=>`media/${f}.jpg`;
const FULL='polygon(0% 0%,50% 0%,100% 0%,100% 100%,50% 100%,0% 100%)';
gsap.registerPlugin(ScrollTrigger,SplitText);
history.scrollRestoration='manual';

/* ================= Build the repeated parts ================= */
// stops with a film share one arrival scene. data-n names the stop when it is not simply the next one
$$('.arr').forEach((el,i)=>{const n=+el.dataset.n||i+1,s=STOPS[n-1],fi=FILMS.findIndex(x=>x[1]===s.f);el.style.cssText=`--g:${s.g};--i:${s.i}`;
  el.innerHTML=`<div class="stick"><div class="pn" aria-hidden="true"><b>${s.n}</b><em lang="hi">${s.hi}</em></div><div class="chunk"><video data-v="${s.f}" muted loop playsinline preload="none" poster="media/art/${s.f}-frame.jpg"></video></div><div class="cap"><p>Stop ${n}, ${s.n}</p><h2>${s.h}</h2><button class="play" data-film="${fi}"><i></i><span>Play this film<small>${FILMS[fi][2]}, with its own sound</small></span></button></div></div>`});
$('#open video').poster='media/art/00-cold-open-frame.jpg';
$('#row').innerHTML=ROAD.map((r,i)=>`<figure data-f="03-road-${i+1}" data-c1="${r[0]}, Kenduadih Road"></figure>`).join('');

// photographs: every one opens larger. Files marked .opt show only once they exist in media/
const shots=[];
$$('figure[data-f],figure[data-video]').forEach(f=>{f.classList.add('ph');const c=f.dataset.c1||'';
  if(f.dataset.video){const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'metadata'});v.onloadeddata=()=>{f.classList.add('ok');vio.observe(v);ScrollTrigger.refresh()};v.src=`media/${f.dataset.video}.mp4`;f.append(v);return}
  const b=document.createElement('button');b.setAttribute('aria-label','Enlarge photograph: '+c);const im=new Image();im.alt=c;im.decoding='async';
  if(f.dataset.pos)im.style.setProperty('--p',f.dataset.pos);
  if(f.classList.contains('opt')){im.onload=()=>{f.classList.add('ok');add();ScrollTrigger.refresh()}}else{im.loading='lazy';add()}
  im.src=M(f.dataset.f);b.append(im);f.append(b);const cap=document.createElement('figcaption');cap.textContent=c;f.append(cap);
  function add(){shots.push({f,src:M(f.dataset.f),c});b.onclick=()=>openShot(shots.findIndex(s=>s.f===f))}});

// drawn scenes: one stack of frames, moved like a camera, with live weather, fire and smoke on top
const pics={};
$$('.pic').forEach(mkPic);
function mkPic(el){const k=el.dataset.scene,c=SCENES[k];el.innerHTML=c.frames.map((f,i)=>`<img src="media/art/${f}.webp" alt="" decoding="async"${i?' style="opacity:0"':''}>`).join('')+(k==='y1894'?'<img class="wheel" src="media/art/wheel.webp" alt="">':'')+'<canvas></canvas>';
  const o=pics[k]={el,c,im:$$('img:not(.wheel)',el),st:0,s:0,look(s){this.s=s;const P=el.parentElement,W=P.clientWidth,H=P.clientHeight;if(!W)return;const n=c.steps.length,i=Math.min(n-1,Math.floor(s)),t=s-i,a=c.steps[i],b=c.steps[Math.min(n-1,i+1)],m=(q)=>a[q]+(b[q]-a[q])*t,tall=W/H<1.05,z=Math.max(W/c.w,H/c.h)*(tall?1+(m('s')-1)*.35:m('s')),w=c.w*z,h=c.h*z;
    const x=clamp(W*(tall?.5:n>1?.58:.7)-m('x')*w,W-w,0),y=clamp(H*.47-m('y')*h,H-h,0);el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${z.toFixed(4)})`;
    this.im.forEach((im,j)=>{im.style.opacity=j<=a.f?1:j===b.f?t:0});this.st=a.f+(b.f-a.f)*t}};
  if(k==='y1894'){el.style.setProperty('--wx',META.wheel[0]*100+'%');el.style.setProperty('--wy',META.wheel[1]*100+'%');el.style.setProperty('--ww',META.wr*c.w+'px')}
  el.style.width=c.w+'px';el.style.height=c.h+'px';new ResizeObserver(()=>o.look(o.s)).observe(el.parentElement)}
$('#track').innerHTML=EVENTS.map((e,i)=>`<article class="pl ${e.kind} ${e.sc||''}${e.fire?' burning':''}" style="--g:${e.g};--i:${e.i}">${e.kind==='photo'?`<div class="shot2"><img src="${M(e.f)}" alt="${e.c}" style="--p:${e.pos}"></div><p class="cp">${e.c}</p>`:`<div class="art"><div class="pic" data-scene="${e.sc}" role="img" aria-label="${e.sc==='fires'?'Model landscape at dusk with seventy small fires':'Model of an early colliery with a winding tower, engine house, chimney and coal tubs'}"></div></div><p class="cp">${e.sc==='fires'?'Illustration: one flame for each fire':'Illustration'}</p>`}<h3 class="yr">${e.y}</h3><p class="tx">${e.t}<sup data-c="${e.s}"></sup></p></article>`).join('');
$$('#track .pic').forEach(mkPic);
const Y0=1894,Y1=2025,pos=y=>(y-Y0)/(Y1-Y0);
$('#ruler').innerHTML=`<div><i class="base"></i><i class="burn"></i>${EVENTS.map((e,i)=>`<button tabindex="-1" data-i="${i}" style="left:${pos(e.y)*100}%"${e.y===1971?' class="a"':''}>${e.y===1972||e.y===2021?'':e.y===1971?'1971–72':e.y===2025?'2021–25':e.y}</button>`).join('')}<i class="mk"></i></div>`;

$('#stops').innerHTML=STOPS.map((s,i)=>`<li style="--x:${s.x};--y:${s.y}"><button data-to="#stop-${i+1}"><i style="--im:url('../${M(s.th)}')"></i><u>${s.n}</u><small>${s.h}</small></button></li>`).join('');
$$('#stops i').forEach((n,i)=>n.style.setProperty('--im',`url("${new URL(M(STOPS[i].th),document.baseURI)}")`));
$('#cvs').innerHTML=CONV.map(([k,n,w,d],i)=>`<button class="cv" data-i="${i}" aria-label="Play the conversation: ${n}, ${d}"><span class="cvf"><img src="${M('int-'+k+'-poster')}" alt="" loading="lazy"><video src="media/int-${k}-loop.mp4" muted loop playsinline preload="none" aria-hidden="true"></video><span class="play"><i></i><span>Play<small>${d}</small></span></span></span><strong>${n}</strong><span>${w}</span></button>`).join('');
$('#vials').innerHTML=Array.from({length:15},(_,i)=>`<i style="--n:${i}"></i>`).join('');
$('#ug').innerHTML=Array.from({length:79},(_,i)=>`<img src="media/art/house-${i<6?'yellow':'blue'}.webp" alt="" style="--n:${i}">`).join('');
$$('.ppl').forEach(p=>p.innerHTML=Array.from({length:+p.dataset.n},(_,i)=>`<svg viewBox="0 0 40 90" aria-hidden="true" style="--n:${i}"><circle cx="20" cy="12" r="11"/><path d="M4 30q16-10 32 0l3 32h-7l-3 28H11L8 62H1z"/></svg>`).join(''));
$('#rows').innerHTML=LEDGER.map(([y,t,s,r,q])=>`<div class="lr"><b>${y}</b><p><small>Promised or reported</small>${t}<sup data-c="${s}"></sup></p><p class="r"><small>What residents and critics say</small>${r}<sup data-c="${q}"></sup></p></div>`).join('');
$('#srcl').innerHTML=SOURCES.map(([t,u])=>`<li>${t} <a href="${u}" target="_blank" rel="noopener">Open source</a></li>`).join('');
$('#links').innerHTML=LINKS.map(([a,b])=>`<line data-a="${a}" data-b="${b}" x1="${NODES[a].x}" y1="${NODES[a].y}" x2="${NODES[b].x}" y2="${NODES[b].y}"/>`).join('');
$('#nodes').innerHTML=NODES.map((n,i)=>`<button data-i="${i}" style="--x:${n.x};--y:${n.y}"><i></i>${n.n}</button>`).join('');
$$('#nodes i').forEach((n,i)=>n.style.setProperty('--im',`url("${new URL(M(NODES[i].f),document.baseURI)}")`));
$$('sup[data-c]').forEach(s=>{const t=s.previousSibling;if(t&&t.nodeType===3){const m=t.data.match(/\S+$/);if(m){t.data=t.data.slice(0,-m[0].length);const n=document.createElement('span');n.style.whiteSpace='nowrap';s.before(n);n.append(m[0],s)}}});
$$('sup[data-c]').forEach(s=>s.innerHTML=`<button aria-label="Show source ${s.dataset.c}">${s.dataset.c}</button>`);

/* ================= Moving around, and always a way back ================= */
let lenis=null,saved=null,started=false;
if(!RM&&matchMedia('(pointer:fine)').matches){lenis=new Lenis({lerp:.085,wheelMultiplier:1});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);lenis.stop()}
const goY=(y,smooth)=>{if(lenis){lenis.resize();lenis.scrollTo(y,smooth?{duration:1.1,force:true}:{immediate:true,force:true})}else scrollTo({top:y,behavior:smooth&&!RM?'smooth':'instant'});if(!smooth)ScrollTrigger.update()};
const topOf=el=>el.getBoundingClientRect().top+scrollY;
const setSaved=v=>{saved=v;$('#back').hidden=v===null};
const jump=(sel,keep=true)=>{const from=scrollY;closeAll();const el=$(sel);let y=topOf(el);if(el.dataset.stop&&$('.arr',el))y+=innerHeight*.95;goY(y);if(keep)setSaved(from)};
$('#back').onclick=()=>{const y=saved;setSaved(null);goY(y);Sound.tap()};
const dlgs=$$('dialog'),closeAll=()=>dlgs.forEach(d=>d.open&&d.close());
const show=d=>{d.showModal();d.scrollTop=0;lenis&&lenis.stop();document.documentElement.style.overflow='hidden'};
dlgs.forEach(d=>{d.addEventListener('close',()=>{document.documentElement.style.overflow='';if(started)lenis&&lenis.start();if(d.id==='cine'){$('#cvid').replaceChildren();Sound.duck(false)}});
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()})});

// sources open over the story, so nobody loses their place
document.addEventListener('click',e=>{const c=e.target.closest('sup[data-c]');if(!c)return;const n=+c.dataset.c,[t,u]=SOURCES[n-1];$('#citeN').textContent='Source '+n;$('#citeT').textContent=t;$('#citeL').href=u;show($('#cite'))});
$('#citeAll').onclick=()=>jump('#src');

// chapters
const chs=$$('[data-ch],[data-stop]').map(s=>({s,t:s.dataset.stop?`${s.dataset.stop}. ${STOPS[s.dataset.stop-1].n}`:s.dataset.ch}));
$('#chs').innerHTML=chs.map((c,i)=>`<li${c.s.dataset.stop?' class="s"':''}><button data-i="${i}">${c.t}</button></li>`).join('');
$('#chs').onclick=e=>{const b=e.target.closest('button');if(b)jump('#'+chs[+b.dataset.i].s.id)};
$('#menuBtn').onclick=$('#end2').onclick=()=>{Sound.tap();show($('#menu'))};
$('#stops').onclick=e=>{const b=e.target.closest('button');if(b)jump(b.dataset.to)};

// start screen
const gate=$('#gate'),story=$('#story');story.inert=true;let gone=false;
function begin(sound,y){gone=true;setSound(sound);Sound.tap();gate.classList.add('off');gate.inert=true;story.inert=false;document.body.classList.remove('locked');started=true;ScrollTrigger.refresh();if(lenis){lenis.start()}if(y!=null)goY(y);frame()}
$$('#gate [data-go]').forEach(b=>b.onclick=()=>{setSaved(null);begin(b.dataset.go==='1',0)});
function toGate(){closeAll();place.y=scrollY;$('#resume').hidden=scrollY<innerHeight*.5;gate.inert=false;story.inert=true;gate.classList.remove('off');document.body.classList.add('locked');started=false;lenis&&lenis.stop();Sound.mix('wind:.8,pad:1');$('#gate .btn:not([hidden])').focus({preventScroll:true})}
$('#home').onclick=$('#toStart').onclick=toGate;$('#again').onclick=()=>{toGate();$('#resume').hidden=true};
$('#resume').onclick=()=>{let y=place.y;if(y==null&&place.id&&$('#'+place.id))y=topOf($('#'+place.id))+(place.o||0)*innerHeight;begin(place.sound??Sound.on,y)};

function setSound(v){Sound.set(v);const b=$('#snd');b.setAttribute('aria-pressed',v);$('span',b).textContent=v?'Sound on':'Sound off'}
$('#snd').onclick=()=>{setSound(!Sound.on);Sound.tap()};

/* The reader's place and sound choice are saved to their own private record, where that is available.
   Without it the page works the same, it just always starts at the beginning. */
const place={};let rec=null,wt=0;
(async()=>{try{if(!window.claude?.use)return;const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;const r=db.doc(`data/users/${id}/place`),s=await r.get();if(s.exists){Object.assign(place,s.data());if(place.id&&!gone){delete place.y;$('#resume').hidden=false}}rec=r}catch{}})();
function savePlace(){if(!rec||!started)return;clearTimeout(wt);wt=setTimeout(()=>{const m=innerHeight/2,s=$$('main>section').filter(x=>x.getBoundingClientRect().top<=m).pop();if(!s)return;rec.set({id:s.id,o:+((scrollY-topOf(s))/innerHeight).toFixed(2),sound:Sound.on}).catch(()=>{})},2500)}

// previous and next stop
$$('#dock button').forEach(b=>b.onclick=()=>{const n=curStop+ +b.dataset.d;if(n>=1&&n<=7){Sound.tap();const el=$('#stop-'+n);let y=topOf(el);if($('.arr',el))y+=innerHeight*.95;goY(y)}});

/* ================= Photo viewer and conversations ================= */
let si=0;const openShot=i=>{const L=order();si=(i+L.length)%L.length;const s=L[si];$('#bimg').src=s.src;$('#bimg').alt=s.c;$('#bcap').textContent=s.c;if(!$('#box').open)show($('#box'))};
const order=()=>shots;$('#bprev').onclick=()=>openShot(si-1);$('#bnext').onclick=()=>openShot(si+1);
$('#box').addEventListener('keydown',e=>{if(e.key==='ArrowLeft')openShot(si-1);if(e.key==='ArrowRight')openShot(si+1)});
let ci=0;const openConv=i=>{film=-1;ci=i;const[k,n,w,d]=CONV[i],x=CONV[(i+1)%3];$('#cname').textContent=n;$('#cmeta').textContent=w+', '+d;$('#cnext span').textContent='Next conversation: '+x[1];const v=document.createElement('video');Object.assign(v,{src:`media/int-${k}-full.mp4`,poster:M(`int-${k}-poster`),controls:true,playsInline:true});$('#cvid').replaceChildren(v);Sound.duck(true);if(!$('#cine').open)show($('#cine'));v.play().catch(()=>{})};
$$('.cv').forEach(c=>c.onclick=()=>openConv(+c.dataset.i));$('#cnext').onclick=()=>film>=0?openFilm((film+1)%FILMS.length):openConv((ci+1)%3);
let film=-1;const openFilm=i=>{film=i;const[n,f,d]=FILMS[i];$('#cname').textContent=n;$('#cmeta').textContent=d+', recorded sound';$('#cnext span').textContent='Next film: '+FILMS[(i+1)%FILMS.length][0];const v=document.createElement('video');Object.assign(v,{src:`media/${f}.mp4`,poster:`media/art/${f}-frame.jpg`,controls:true,playsInline:true});$('#cvid').replaceChildren(v);Sound.duck(true);if(!$('#cine').open)show($('#cine'));v.play().catch(()=>{})};
$$('[data-film]').forEach(b=>b.onclick=()=>{Sound.tap();openFilm(+b.dataset.film)});

/* ================= One landscape ================= */
const pick=i=>{$('.net').classList.toggle('pick1',i>=0);$$('#nodes button').forEach((b,j)=>b.classList.toggle('on',i<0||j===i||LINKS.some(l=>l.includes(i)&&l.includes(j)&&i!==j)));$$('#links line').forEach(l=>l.classList.toggle('on',i<0||+l.dataset.a===i||+l.dataset.b===i));const a=$('#nact');a.replaceChildren();
  if(i<0){$('#ntext').textContent='Land, air, water, green cover and people are one system. Damage to one reaches the others.';return}
  const n=NODES[i];$('#ntext').textContent=n.t;const b=document.createElement('button');b.className='btn sm';b.innerHTML=`<span>Go back to ${n.w}</span>`;b.onclick=()=>jump(n.to);a.append(b)};
$$('#nodes button').forEach((b,i)=>b.onclick=()=>pick(i));$('#all').onclick=()=>pick(-1);

/* ================= Films: load near the screen, play only on it ================= */
const vio=new IntersectionObserver(es=>es.forEach(({target:v,isIntersecting:on})=>{if(on){if(v.dataset.v){v.src=`media/${v.dataset.v}.mp4`;delete v.dataset.v}if(!RM)v.play().catch(()=>{})}else v.pause()}),{rootMargin:'25% 0px'});
$$('video[data-v]').forEach(v=>vio.observe(v));
const lio=new IntersectionObserver(es=>es.forEach(({target:c,isIntersecting:on})=>{const v=$('video',c);if(on&&!RM)v.play().then(()=>c.classList.add('live')).catch(()=>{});else v.pause()}),{threshold:.4});$$('.cv').forEach(c=>lio.observe(c));
// your own epilogue film takes over when it is added to media/
[['#epiv','17-epilogue']].forEach(([s,f])=>{const v=$(s);v.preload='metadata';v.onloadeddata=()=>{v.hidden=false;vio.observe(v)};v.src=`media/${f}.mp4`});

/* ================= Particles ================= */
function field(cv,n,mk,draw,{lighter}={}){if(!cv)return;const c=cv.getContext('2d');let W=0,H=0,P=[],on=false,d=1;
  const size=()=>{d=Math.min(devicePixelRatio||1,1.5);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=W*d;cv.height=H*d;P=Array.from({length:typeof n==='function'?n(W):n},(_,i)=>mk(W,H,true,i));if(RM||!on)paint()};
  const paint=()=>{c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation=lighter?'lighter':'source-over';P.forEach((p,i)=>{if(draw(c,p,W,H)===false)P[i]=mk(W,H)});c.globalAlpha=1};
  const loop=()=>{if(!on)return;paint();requestAnimationFrame(loop)};new ResizeObserver(size).observe(cv);
  new IntersectionObserver(e=>{const w=on;on=e[0].isIntersecting&&!RM;if(on&&!w)loop()}).observe(cv)}
const R=(a,b)=>a+Math.random()*(b-a);
field($('#gdust'),w=>w<700?40:90,(W,H,i)=>({x:i?R(0,W):-20,y:R(H*.3,H),r:R(.8,3.6),v:R(.25,1.2),k:R(0,6),a:R(.2,.75)}),(c,p,W)=>{p.k+=.012;p.x+=p.v;p.y+=Math.sin(p.k)*.3-.08;c.globalAlpha=p.a*(.6+.4*Math.sin(p.k*2));c.fillStyle='#ffe2ad';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();return p.x<W+20});
$$('.sparks').forEach(cv=>field(cv,w=>w<700?36:80,(W,H,i)=>({x:R(0,W),y:i?R(0,H):H+10,r:R(.8,2.8),v:R(.6,2.4),k:R(0,6)}),(c,p,W,H)=>{p.k+=.05;p.y-=p.v;p.x+=Math.sin(p.k)*.8;c.globalAlpha=clamp(p.y/H)*(.5+.5*Math.sin(p.k*3));c.fillStyle='#ffb04a';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();return p.y>-10},{lighter:true}));
field($('.dustc'),w=>w<700?30:70,(W,H)=>({x:R(0,W),y:R(0,H),r:R(.6,2.4),k:R(0,6),a:R(.15,.6)}),(c,p,W,H)=>{p.k+=.01;p.x+=Math.sin(p.k)*.25;p.y-=.18;if(p.y<0)p.y=H;const d=Math.hypot(p.x-W/2,p.y-H/2)/(Math.min(W,H)*.62);c.globalAlpha=p.a*Math.max(0,1-d);c.fillStyle='#ffe0a0';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()});
/* live effects, drawn in the picture's own coordinates so they stay attached to it */
{const soft=(col)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,col+'1)');g.addColorStop(.35,col+'.45)');g.addColorStop(1,col+'0)');x.fillStyle=g;x.fillRect(0,0,128,128);return c},W=soft('rgba(236,230,222,'),D=soft('rgba(90,78,70,'),F=soft('rgba(255,140,40,');
 const puff=(L,em,n,rise,sz)=>{for(const[i,e]of em.entries())while(L.filter(p=>p.e===i).length<n)L.push({e:i,x:e[0],y:e[1],l:Math.random(),v:R(.0028,.0052),d:R(-1,1),s:R(.7,1.3),r:R(0,6)});return L.forEach(p=>{p.l+=p.v;if(p.l>1){p.l=0;p.d=R(-1,1)}})};
 const smoke=(c,L,em,op,rise,sz,tex,wind=.35)=>{for(const p of L){const e=em[p.e];if(!e)continue;const l=p.l,s=sz*(.35+l*1.5)*p.s;c.globalAlpha=op*Math.sin(Math.min(1,l*1.25)*Math.PI)*(1-l*.35);c.drawImage(tex,e[0]+p.d*sz*.25*l+rise*wind*l*l-s/2,e[1]-rise*l-s/2,s,s)}};
 const S={},fxs={
  water(c,o,t,w,h){const k=clamp(1.35-o.s*.45);if(!S.r)S.r=Array.from({length:420},()=>({x:R(-.05,1.1),y:R(0,1),v:R(.012,.02),l:R(14,34),z:R(.35,1)}));c.strokeStyle='#eaf5fb';c.lineCap='round';for(const p of S.r){p.y+=p.v;p.x-=p.v*.16;if(p.y>1.02){p.y=-.03;p.x=R(-.02,1.14)}c.globalAlpha=.5*p.z*k;c.lineWidth=1.1+p.z;c.beginPath();c.moveTo(p.x*w,p.y*h);c.lineTo(p.x*w+p.l*.16*p.z,p.y*h-p.l*p.z);c.stroke()}
   if(o.s>.4){if(!S.fl)S.fl=Array.from({length:60},()=>({t:Math.random(),o:R(-1,1),v:R(.0016,.0032)}));c.fillStyle='#ffe3c0';for(const p of S.fl){p.t=(p.t+p.v)%1;const q=FLOW,i=p.t*(q.length-1),a=q[i|0],b=q[Math.min(q.length-1,(i|0)+1)],f=i%1;c.globalAlpha=clamp((o.s-.4)*2)*.55*Math.sin(p.t*3.14);c.beginPath();c.ellipse((a[0]+(b[0]-a[0])*f)*w+p.o*(6+26*p.t),(a[1]+(b[1]-a[1])*f)*h+p.o*(2+7*p.t),7,1.7,.35,0,7);c.fill()}}},
  bench(c,o,t,w,h){const e=[[.575*w,.52*h]];S.b=S.b||[];puff(S.b,e,16);smoke(c,S.b,e,.15,110,130,W,.9)},
  burn(c,o,t,w,h){const s=o.s;
   if(s>.35&&s<2.6){const k=Math.sin(clamp((s-.35)/2.25)*Math.PI);if(!S.a)S.a=Array.from({length:70},()=>({t:Math.random(),o:R(-1,1),v:R(.003,.006)}));c.fillStyle='#e6f6ff';for(const p of S.a){p.t=(p.t+p.v)%1;const x=(-.02+p.t*.29)*w,y=(.555+p.o*.035*(1-p.t*.4)+.012*Math.sin(p.t*9+p.o*4))*h;c.globalAlpha=k*.7*Math.sin(p.t*3.14);c.beginPath();c.ellipse(x,y,17,.9,0,0,7);c.fill()}}
   const hot=clamp((o.st-.2)/.8);if(hot>0){c.globalCompositeOperation='lighter';const a=clamp(o.st-1),n=1+Math.round(a*4);for(let i=0;i<7;i++){const x=.27+i*.095;if(i>n+1)break;const f=.5+.3*Math.sin(t*2.1+i*2)+.2*Math.sin(t*5.3+i*5);c.globalAlpha=hot*(i>1?a:1)*.3*f;c.drawImage(F,x*w-150,.565*h-90,300,180)}c.globalCompositeOperation='source-over'}
   const cr=clamp(o.st-2.35);if(cr>0){const e=[[.437*w,.27*h],[.62*w,.27*h],[.53*w,.27*h]];S.s=S.s||[];puff(S.s,e,30);smoke(c,S.s,e,.2*cr,300,190,W,.6);c.globalCompositeOperation='lighter';if(!S.k)S.k=Array.from({length:34},()=>({l:Math.random(),i:Math.random()*2|0,d:R(-1,1),v:R(.005,.012)}));for(const p of S.k){p.l=(p.l+p.v)%1;c.globalAlpha=cr*(1-p.l);c.fillStyle='#ffb04a';c.beginPath();c.arc(e[p.i][0]+p.d*46*p.l+8*Math.sin(p.l*9+p.d*6),e[p.i][1]-p.l*190,1.9,0,7);c.fill()}c.globalCompositeOperation='source-over'}},
  y1894(c,o,t,w,h){const e=[[META.smoke[0]*w,META.smoke[1]*h]];S.y=S.y||[];puff(S.y,e,40);smoke(c,S.y,e,.36,190,190,W,.8)},
  fires(c,o,t,w,h){c.globalCompositeOperation='lighter';META.fires.forEach(([x,y,q],i)=>{const f=.62+.24*Math.sin(t*3.1+i*1.7)+.14*Math.sin(t*7.7+i*3.1),s=q*h*3.4*(.85+.25*f);c.globalAlpha=.42*f;c.drawImage(F,x*w-s/2,y*h-s*.55,s,s)});c.globalCompositeOperation='source-over';const e=META.fires.filter((_,i)=>i%9===0).map(f=>[f[0]*w,f[1]*h-10]);S.f=S.f||[];puff(S.f,e,4);smoke(c,S.f,e,.13,110,90,W,.6)}};
 for(const k in pics){const o=pics[k],cv=$('canvas',o.el),c=cv.getContext('2d');cv.width=o.c.w;cv.height=o.c.h;let on=false;const loop=()=>{if(!on)return;c.globalAlpha=1;c.clearRect(0,0,cv.width,cv.height);fxs[k](c,o,performance.now()/1000,cv.width,cv.height);requestAnimationFrame(loop)};new IntersectionObserver(e=>{const w=on;on=e[0].isIntersecting&&!RM;if(on&&!w)loop()}).observe(o.el.parentElement)}}
$$('.boxes canvas').forEach(cv=>{const hot=+cv.dataset.n>100;field(cv,+cv.dataset.n,(W,H)=>({x:R(6,W-6),y:R(6,H-6),r:Math.max(2.4,W/170)*R(.8,1.25),a:R(-.35,.35),b:R(-.35,.35)}),(c,p,W,H)=>{p.x+=p.a;p.y+=p.b;if(p.x<5||p.x>W-5)p.a*=-1;if(p.y<5||p.y>H-5)p.b*=-1;c.globalAlpha=1;c.fillStyle=hot?'#c42a08':'#17120f';c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill()})});

/* ================= Scroll scenes ================= */
const scrub=(trigger,o={})=>({trigger,start:'top top',end:'bottom bottom',scrub:RM?true:.5,...o});
const prog=(sel,o={})=>{const el=typeof sel==='string'?$(sel):sel;ScrollTrigger.create({trigger:el,start:'top 80%',end:'bottom 60%',...o,onUpdate:s=>el.style.setProperty('--p',s.progress.toFixed(4))})};
function scenes(){
  // cold open: a lump of coal becomes the whole screen, then three lines take turns
  const o=gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub('#open')});
  gsap.set('#open .l1,#open .l2,#open .l3',{autoAlpha:0});
  o.to('#open .chunk',{clipPath:FULL,duration:2.2,ease:'power1.inOut'},0).to('#open video',{yPercent:-9,duration:10},0);
  [['.l1',2.2],['.l2',5]].forEach(([s,t])=>o.fromTo('#open '+s,{autoAlpha:0,y:90},{autoAlpha:1,y:0,duration:.6,ease:'power2.out'},t).to('#open '+s,{autoAlpha:0,y:-90,duration:.5,ease:'power2.in'},t+2.2));
  const t3=new SplitText('#open .l3 h2',{type:'chars'});o.set('#open .l3',{autoAlpha:1},7.7).from(t3.chars,{yPercent:130,opacity:0,stagger:.06,duration:.7,ease:'power3.out'},7.7).from('#open .l3 p',{opacity:0,duration:.5},8.6);

  // the question: each word arrives thin and gains weight
  const heavy=(sel,trig,opt)=>{const w=new SplitText(sel,{type:'words'}).words;gsap.fromTo(w,{opacity:.14,fontWeight:200},{opacity:1,fontWeight:780,stagger:.5,duration:1,ease:'none',scrollTrigger:scrub(trig,opt)})};
  heavy('#q .ask','#q',{start:'top 40%',end:'bottom 115%'});heavy('#epi .ask','#epi',{start:'top 10%',end:'bottom 115%'});

  // act titles act out their own word
  $$('.act').forEach(a=>{const c=new SplitText($('h2',a),{type:'chars'}).chars,st=scrub(a,{start:'top 65%',end:'bottom 90%'});gsap.fromTo($('.hi',a),{yPercent:26},{yPercent:-26,ease:'none',scrollTrigger:scrub(a,{start:'top bottom',end:'bottom top'})});
    if(a.dataset.act==='seam')gsap.fromTo(c,{scaleY:.06,opacity:.3,transformOrigin:'50% 100%'},{scaleY:1,opacity:1,stagger:.12,duration:1,ease:'power2.out',scrollTrigger:st});
    if(a.dataset.act==='ground'){const d=[0,.05,.02,0,.1,.32,.2,.42,.26,.12];gsap.to(c,{y:i=>innerHeight*(d[i%10]||.08),rotate:i=>[0,2,-1,0,-5,9,-7,12,-6,3][i%10],ease:'power1.in',scrollTrigger:scrub(a,{start:'top 5%',end:'bottom 85%'})})}
    if(a.dataset.act==='cost')gsap.fromTo(c,{fontWeight:800},{fontWeight:100,stagger:.1,duration:1,ease:'none',scrollTrigger:scrub(a,{start:'top 5%',end:'bottom 90%'})})});

  // the descent: the lamp takes over as daylight goes, notes slide out from the shaft and stay with you
  {const de=$('#descent');gsap.fromTo(de,{'--lamp':0},{'--lamp':1,ease:'none',scrollTrigger:scrub('.soil',{start:'top 75%',end:'bottom 60%'})});
   $$('.lay .card,.follow').forEach(c=>{const l=c.parentElement,d=c.classList.contains('r')?1:-1;const t=gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub(l,{start:'top 62%',end:'bottom 45%',scrub:RM?true:.8})});t.fromTo(c,{autoAlpha:0,x:d*-90,'--ln':0},{autoAlpha:1,x:0,'--ln':1,duration:.2,ease:'power3.out'},0).to(c,{duration:.62},.2);if(!c.matches('.follow'))t.to(c,{autoAlpha:0,x:d*50,'--ln':0,duration:.16,ease:'power2.in'},.84)});
   $$('.lay>b').forEach(b=>gsap.fromTo(b,{y:120},{y:-120,ease:'none',scrollTrigger:scrub(b,{start:'top bottom',end:'bottom top',scrub:RM?true:.8})}))}

  // timeline: sideways on wide screens, a stack of sheets on tall ones
  const mm=gsap.matchMedia();
  mm.add('(min-aspect-ratio:11/10)',()=>{const tr=$('#track'),pl=$$('.pl'),n=pl.length,rl=$('#ruler'),bt=$$('button',rl);let last=-1;
    const hold=1.35,total=n-1; // each year rests on screen before it moves on
    const ease=p=>{const x=p*total,i=Math.floor(x),f=x-i,h=.13;return(i+(f<h?0:f>1-h?1:gsap.parseEase('sine.inOut')((f-h)/(1-2*h))))/total||0};
    const q={p:0};
    let tw=null;const PI=pl.map(e=>$('.shot2 img,.art',e)),YR=pl.map(e=>$('.yr',e)),TX=pl.map(e=>$('.tx',e));const paint=p=>{const x=p*total;pl.forEach((e,i)=>{const d=clamp(i-x,-1,1),out=d<0;e.style.visibility=d>=1||d<=-1?'hidden':'visible';e.style.transform=`translate3d(${(out?d*28:d*100).toFixed(3)}%,0,0)`;e.style.setProperty('--dim',out?(-d*.6).toFixed(3):0);const im=PI[i];if(im)im.style.transform=`translate3d(${(-d*(out?3:16)).toFixed(2)}%,0,0) scale(${(1.02+.1*Math.abs(d)).toFixed(4)})`;YR[i].style.transform=`translate3d(${(d*(out?-6:38)).toFixed(2)}%,0,0)`;TX[i].style.transform=`translate3d(${(d*innerWidth*(out?.05:.3)).toFixed(1)}px,0,0)`;TX[i].style.opacity=clamp(1-Math.abs(d)*1.7)});
      const i=Math.min(n-1,Math.floor(x)),f=x-i,a=pos(EVENTS[i].y),b=pos((EVENTS[i+1]||EVENTS[i]).y);rl.style.setProperty('--r',a+(b-a)*f);const k=Math.round(x);if(k!==last){last=k;bt.forEach((q,j)=>q.classList.toggle('on',j===k||(k===3&&j===2)||(k===5&&j===6)));if(EVENTS[k].fire&&tw&&tw.scrollTrigger.isActive)Sound.whoomp()}};
    tr.classList.add('deck');paint(0);tw=gsap.to(q,{p:1,ease:'none',onUpdate:()=>paint(ease(q.p)),scrollTrigger:scrub('#tl',{scrub:RM?true:.75})});const st=tw.scrollTrigger;bt.forEach((b,i)=>b.onclick=()=>goY(st.start+(st.end-st.start)*(i/total),true));
    const rs=()=>paint(ease(q.p));addEventListener('resize',rs);return()=>{removeEventListener('resize',rs);tr.classList.remove('deck');[...pl,...PI,...YR,...TX].forEach(e=>e&&(e.style.transform=e.style.opacity=e.style.visibility=''))}});

  // arrivals
  $$('.arr').forEach(a=>{const c=new SplitText($('h2',a),{type:'words,chars'}).chars,t=gsap.timeline({defaults:{ease:'none'},scrollTrigger:scrub(a,{start:'top 25%'})});
    t.fromTo($('.pn b',a),{xPercent:0},{xPercent:-14,duration:4},0).fromTo($('.pn em',a),{xPercent:0},{xPercent:14,duration:4},0).to($('.chunk',a),{clipPath:FULL,duration:2.4,ease:'power1.inOut'},.5).to($('video',a),{yPercent:-9,duration:6},0).from($('.cap p',a),{opacity:0,y:30,duration:.5},2.6).from(c,{yPercent:110,opacity:0,stagger:.05,duration:.6,ease:'power3.out'},2.7).to({}, {duration:.9})});

  // words fill in as they are read
  $$('[data-t=ink]').forEach(p=>{const w=new SplitText(p,{type:'words'}).words;gsap.fromTo(w,{opacity:.16},{opacity:1,stagger:.4,duration:1,ease:'none',scrollTrigger:scrub(p,{start:'top 84%',end:'bottom 46%'})})});
  // headings come up out of the ground, line by line
  if(!RM)$$('[data-t=rise]').forEach(h=>SplitText.create(h,{type:'lines',mask:'lines',linesClass:'ln',autoSplit:true,onSplit:s=>gsap.from(s.lines,{yPercent:115,rotate:2.5,transformOrigin:'0 100%',duration:1.1,stagger:.11,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 86%',once:true}})}));
  // photographs drift inside their frames
  if(!RM)$$('.ph').forEach(f=>{const i=$('img,video',f);if(f.closest('#row'))return;gsap.fromTo(i,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:scrub(f,{start:'top bottom',end:'bottom top'})});if(f.closest('.essay'))gsap.from($('button',f),{clipPath:'polygon(0% 100%,100% 100%,100% 100%,0% 100%)',duration:1.2,ease:'expo.inOut',scrollTrigger:{trigger:f,start:'top 96%',once:true}})});

  // explainers: the camera, the picture and the words all follow the same smoothed scroll
  $$('.xp').forEach(x=>{const o=pics[x.id],stp=$('.steps',x),cards=$$('.card',stp),n=cards.length;$('.stage',x).append(stp);x.style.height=(n*115+60)+'svh';const seg=document.createElement('div');seg.className='seg';seg.innerHTML='<i></i>'.repeat(n);stp.prepend(seg);const sg=$$('i',seg),q={p:0};
    const h=.3,ez=gsap.parseEase('sine.inOut');const paint=()=>{const v=q.p*n,i=Math.min(n-1,Math.floor(v)),f=v-i,t=i<n-1?ez(clamp((f-(1-h*1.5))/(h*1.5))):0;o.look(i+t);cards.forEach((c,j)=>{const a=j===i?1-clamp(t*2.4):j===i+1?clamp(t*2.4-1.4):0;c.style.opacity=a;c.style.visibility=a>.01?'visible':'hidden';c.style.transform=`translate3d(0,${j===i?-26*(1-a):26*(1-a)}px,0)`});sg.forEach((b,j)=>b.style.setProperty('--f',clamp(v-j).toFixed(3)))};
    gsap.to(q,{p:1,ease:'none',onUpdate:paint,scrollTrigger:scrub(x,{scrub:RM?true:.8})});paint();x._paint=paint});
  ['y1894','fires'].forEach(k=>pics[k].look(0));

  // road photographs
  mm.add('(min-aspect-ratio:1/1)',()=>{const r=$('#row');gsap.to(r,{x:()=>-(r.scrollWidth-innerWidth),ease:'none',scrollTrigger:scrub('#strip',{invalidateOnRefresh:true})})});

  // toward the fire
  gsap.fromTo(new SplitText('.heat h2',{type:'words,chars'}).chars,{fontWeight:100,color:'#17120f',y:30},{fontWeight:800,color:'#fff',y:0,stagger:.2,duration:1.4,ease:'none',scrollTrigger:scrub('.heat',{start:'top 20%',end:'bottom 105%'})});

  // three days on the road
  {const f=$$('.facts p'),bk=$('.bike .stick'),rid=$('.rider'),hl=$('.hills'),sun=$('.sun'),mo=$('.moon'),rd=$('.road'),tint=$('.tint'),stars=$('.stars'),sky=gsap.utils.interpolate(['#0b3350','#0d3f63','#0d3f63','#c9512a','#1f7ba8','#1f7ba8','#b83a2a','#0b3350']);
   const ride=s=>{const p=s.progress,d=p*2.999,day=d%1,w=bk.clientWidth,h=bk.clientHeight;bk.style.background=sky(day);const a=clamp((day-.32)/.6);gsap.set(sun,{x:w*(.5+.62*a),y:h*(.72-Math.sin(a*Math.PI)*.62)});const m=((day+.12)%1)/.42;gsap.set(mo,{x:w*(1.06-m*.3),y:h*(.26-Math.sin(clamp(m)*Math.PI)*.16)});
     hl.style.backgroundPositionX=-p*w*2.1+'px';rd.style.backgroundPositionX=-p*w*6.2+'px';const fr=Math.floor(p*w*6.2/(rid.clientWidth*.058))%12;rid.style.backgroundPositionX=(fr/11*100)+'%';tint.style.background=sky(day);const n8=clamp(1-Math.sin(clamp((day-.22)/.72)*Math.PI)*2.2);tint.style.opacity=.18+.42*n8;stars.style.opacity=mo.style.opacity=n8;
     const n=f.length,x=p*n,i=Math.min(n-1,Math.floor(x));f.forEach((e,j)=>{const k=x-j,o=j===i?clamp(Math.min(k*6,j===n-1?1:(1-k)*6)):0;e.style.opacity=o;e.style.transform=`translateY(${(1-o)*(k<.5?40:-40)}px)`;e.style.pointerEvents=o>.5?'auto':'none'})};{const q={p:0};gsap.to(q,{p:1,ease:'none',onUpdate:()=>ride({progress:q.p}),scrollTrigger:scrub('.bike',{scrub:RM?true:.6})});ride({progress:0})}}

  prog('#route .map',{start:'top 85%',end:'bottom 70%'});prog('#chowk',{start:'top 60%',end:'bottom bottom'});
  {const e=$('.rd');ScrollTrigger.create({trigger:e,start:'top 85%',end:'top 30%',scrub:true,onUpdate:s=>{e.style.setProperty('--p',s.progress.toFixed(3));$('#km').textContent=Math.round(s.progress*20)}})}
  if(!RM)$$('#chowk p').forEach(p=>gsap.from(p,{opacity:0,duration:1.4,scrollTrigger:{trigger:p,start:'top 74%',once:true}}));
  if(!RM)gsap.from('.lr:not(.h) b',{xPercent:-30,opacity:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'#rows',start:'top 75%',once:true}});
  // figures count up once
  if(!RM)$$('[data-count]').forEach(b=>{const n=+b.dataset.count,v={n:0};ScrollTrigger.create({trigger:b,start:'top 88%',once:true,onEnter:()=>gsap.to(v,{n,duration:1.6,ease:'power2.out',onUpdate:()=>b.textContent=Math.round(v.n).toLocaleString('en-IN')})})});
}
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.3});$$('#vials,#ug,.ppl,.circ').forEach(e=>rio.observe(e));

/* ================= What the page knows about where you are ================= */
let curStop=0,mixNow='',tick=false,onCh=-1;const box=new Map(),lis=$$('#chs li');
const measure=()=>{box.clear();$$('[data-mix],[data-stop],[data-ch]').forEach(s=>{const t=topOf(s);box.set(s,[t,t+s.offsetHeight])})};
const mixers=$$('[data-mix]'),stops=$$('[data-stop]');ScrollTrigger.addEventListener('refresh',measure);
function frame(){tick=false;if(!started)return;if(!box.size)measure();const m=scrollY+innerHeight*.5,H=document.documentElement.scrollHeight-innerHeight,T=s=>box.get(s)[0],inside=s=>{const b=box.get(s);return b[0]<m&&b[1]>m};$('#line').style.setProperty('--w',clamp(scrollY/H).toFixed(4));
  let c=0;stops.forEach(s=>{if(T(s)<m)c=+s.dataset.stop});const inII=T(stops[0])<m&&T($('#act3'))>m;
  if(c&&c!==curStop){curStop=c;$('#dockN').textContent=`${c} of 7`;$('#dockT').textContent=STOPS[c-1].n;const[a,b]=$$('#dock button');a.disabled=c<2;b.disabled=c>6}document.body.classList.toggle('docked',inII);
  const q=mixers.filter(inside).pop(),w=q?q.dataset.mix:'wind:.3';if(w!==mixNow){mixNow=w;Sound.mix(w)}
  let on=-1;chs.forEach((x,i)=>{if(T(x.s)<=m)on=i});if(on!==onCh){onCh=on;lis.forEach((l,i)=>l.classList.toggle('on',i===on))}
  if(saved!==null&&Math.abs(scrollY-saved)<innerHeight*.4)setSaved(null);savePlace()}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});addEventListener('resize',()=>frame());
Sound.mix('wind:.8,pad:1');

(document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{scenes();ScrollTrigger.refresh();document.body.dataset.ready=1;
  if(!RM){const w=new SplitText('#gate h1 span',{type:'chars'}).chars;gsap.from(w,{yPercent:70,opacity:0,fontWeight:200,duration:1.5,stagger:.07,ease:'expo.out'});gsap.from('#gate .foot>*',{y:36,opacity:0,duration:1,stagger:.12,delay:.5,ease:'power3.out',clearProps:'transform,opacity'});
    if(matchMedia('(pointer:fine)').matches)gate.addEventListener('pointermove',e=>{const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;gsap.to('#gate .g0,#gate .g1',{x:-x*18,y:-y*10,scale:1.03,duration:1.2,overwrite:'auto'});gsap.to('#gate h1',{x:x*26,y:y*12,duration:1.2,overwrite:'auto'})})}});
}
