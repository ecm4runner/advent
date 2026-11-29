/* ===== Snowball Fight (Lookout Tower, Day 20) — pop-up target gallery ===== */
(()=>{
const N=window.NPAV,{$,ls}=N,E=window.NPAV_ELF;
const W=480,H=640,TIME=60;
const MODES={easy:{label:'Easy',gap:.8,up:[1.6,2.4],max:3,deer:.12,santa:.05,thr:.22,fly:1.05,splat:80},
             hard:{label:'Hard',gap:.5,up:[.9,1.4],max:4,deer:.2,santa:.04,thr:.42,fly:.8,splat:110}};
/* slots: x, fort top y, scale, row (0 back, 1 middle, 2 front) */
const SLOTS=[[95,300,.55,0],[240,292,.55,0],[385,300,.55,0],[135,420,.78,1],[345,420,.78,1],[95,560,1,2],[385,560,1,2]];
const PTS=[15,10,5],DEER=['Dasher','Dancer','Prancer','Vixen','Comet','Cupid','Donner','Blitzen','Rudolph'];
const shell=N.shopShell('snowball','Lookout Tower','Snowball Fight','snowfight');
shell.querySelector('.sbody').innerHTML=`<div class="fwrap">
  <div class="xseg" role="group" aria-label="Difficulty">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-fm="${k}">${m.label}</button>`).join('')}</div>
  <div class="fhud" aria-live="polite"><span>Score <b id="fscore">0</b></span><span>Time <b id="ftime">${TIME}</b></span><span>Best <b id="fbest">0</b></span></div>
  <div class="fstage"><canvas id="fcanvas" width="${W}" height="${H}" aria-label="Snowball Fight. Tap or click the elves to hit them with snowballs. Keys 1 to 7 throw at each spot."></canvas><div class="fover" id="fover"></div></div>
  <p class="fhelp">Tap or click to throw. Keys 1–7 throw at each fort.</p>
</div>`;
const cv=$('fcanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,running=false,mode=ls.get('npav-snow-mode','easy'),look={hat:'#d63a35',top:'#2f9e5a'};
const M=()=>MODES[mode],best=()=>ls.get('npav-snowfight-best-'+mode,0),R=(a,b)=>a+Math.random()*(b-a);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
const HATS=['#d63a35','#2f9e5a','#2f6ad0','#8a5cd6','#f08a24','#f28bb4'];
function reset(){
  try{const st=E.load();look={hat:E.CLOTH[st.hatc]||'#d63a35',top:E.CLOTH[st.topc]||'#2f9e5a'}}catch(e){}
  S={t:TIME,score:0,shots:0,hits:0,blocks:0,santa:0,oops:0,spawn:.6,cool:0,arm:0,
     slots:SLOTS.map(([x,y,s,row])=>({x,y,s,row,st:'down',rise:0,timer:0,kind:'elf'})),
     balls:[],inc:[],splats:[],puffs:[],pops:[],
     flakes:Array.from({length:45},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.8,v:R(14,32)}))};
  hud()}
function hud(){$('fscore').textContent=S.score;$('ftime').textContent=Math.ceil(S.t);$('fbest').textContent=best();
  shell.querySelectorAll('[data-fm]').forEach(b=>b.classList.toggle('on',b.dataset.fm===mode))}
/* ---------- drawing ---------- */
function bgDraw(){
  let g=cx.createLinearGradient(0,0,0,260);g.addColorStop(0,'#1d3566');g.addColorStop(1,'#7fa6d6');cx.fillStyle=g;cx.fillRect(0,0,W,260);
  cx.fillStyle='rgba(255,255,255,.85)';[[60,40],[150,70],[330,30],[420,80],[260,55],[30,120],[450,140]].forEach(([x,y])=>{cx.beginPath();cx.arc(x,y,1.6,0,7);cx.fill()});
  // lookout tower
  cx.save();cx.translate(240,0);cx.fillStyle='#6b4a32';cx.fillRect(-26,110,52,140);cx.fillStyle='#8b5a3c';cx.fillRect(-40,96,80,22);
  cx.fillStyle='#d63a35';cx.beginPath();cx.moveTo(-48,98);cx.lineTo(0,52);cx.lineTo(48,98);cx.fill();cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-48,98);cx.lineTo(0,52);cx.lineTo(48,98);cx.lineTo(40,92);cx.lineTo(0,62);cx.lineTo(-40,92);cx.fill();
  cx.fillStyle='#f5c451';cx.fillRect(-12,130,24,24);cx.fillStyle='#4a2f1e';cx.fillRect(-1,130,2,24);cx.fillRect(-12,141,24,2);cx.restore();
  // distant trees and ground
  for(let i=0;i<9;i++){const x=i*58+10,h=40+(i%3)*12;cx.fillStyle='#2c6a4f';cx.beginPath();cx.moveTo(x,250-h);cx.lineTo(x-16,252);cx.lineTo(x+16,252);cx.fill()}
  g=cx.createLinearGradient(0,240,0,H);g.addColorStop(0,'#e4eef9');g.addColorStop(1,'#ffffff');cx.fillStyle=g;
  cx.beginPath();cx.moveTo(0,250);cx.quadraticCurveTo(W/2,232,W,250);cx.lineTo(W,H);cx.lineTo(0,H);cx.fill();
}
function fort(x,y,s){cx.save();cx.translate(x,y);cx.scale(s,s);
  cx.fillStyle='#f7fbff';cx.strokeStyle='#a9bfd8';cx.lineWidth=3;
  cx.beginPath();cx.moveTo(-82,80);cx.lineTo(-78,6);cx.quadraticCurveTo(-76,-4,-60,-4);cx.lineTo(60,-4);cx.quadraticCurveTo(76,-4,78,6);cx.lineTo(82,80);cx.closePath();cx.fill();cx.stroke();
  cx.strokeStyle='#cddbea';cx.lineWidth=2;for(let r=0;r<3;r++){const yy=18+r*22;cx.beginPath();cx.moveTo(-79,yy);cx.lineTo(79,yy);cx.stroke();for(let c=-80+(r%2)*20;c<80;c+=40){cx.beginPath();cx.moveTo(c,yy-22);cx.lineTo(c,yy);cx.stroke()}}
  cx.fillStyle='#fff';cx.beginPath();cx.ellipse(-30,-4,28,7,0,0,7);cx.ellipse(30,-5,32,7,0,0,7);cx.fill();cx.restore()}
function elf(hat,top,o){
  cx.fillStyle=top;cx.strokeStyle='#2a1a10';cx.lineWidth=2.5;cx.beginPath();cx.roundRect(-30,16,60,60,16);cx.fill();cx.stroke();
  cx.fillStyle='#f6c9a4';[-1,1].forEach(d=>{cx.beginPath();cx.moveTo(d*20,-6);cx.lineTo(d*40,-16);cx.lineTo(d*22,8);cx.closePath();cx.fill();cx.stroke()});
  cx.beginPath();cx.arc(0,0,24,0,7);cx.fill();cx.stroke();
  face(o);
  cx.fillStyle=hat;cx.beginPath();cx.moveTo(-25,-10);cx.quadraticCurveTo(-18,-46,22,-60);cx.quadraticCurveTo(6,-36,25,-10);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.roundRect(-27,-15,54,10,5);cx.fill();cx.stroke();cx.beginPath();cx.arc(22,-60,6,0,7);cx.fill();cx.stroke();
  if(o.wind>0){cx.fillStyle='#f6c9a4';cx.beginPath();cx.arc(34,-6-o.wind*22,7,0,7);cx.fill();cx.stroke();cx.fillStyle='#fff';cx.beginPath();cx.arc(36,-18-o.wind*22,10,0,7);cx.fill();cx.stroke()}}
function face(o){cx.fillStyle='#2a1a10';cx.strokeStyle='#2a1a10';
  if(o.hit){cx.lineWidth=2;[-8,8].forEach(x=>{cx.beginPath();cx.moveTo(x-3,-5);cx.lineTo(x+3,1);cx.moveTo(x+3,-5);cx.lineTo(x-3,1);cx.stroke()});cx.beginPath();cx.arc(0,11,4,0,7);cx.stroke()}
  else{[-8,8].forEach(x=>{cx.beginPath();cx.arc(x,-2,3,0,7);cx.fill()});cx.lineWidth=2;cx.beginPath();cx.arc(0,6,7,.2,Math.PI-.2);cx.stroke()}
  cx.fillStyle='rgba(240,120,120,.45)';[-14,14].forEach(x=>{cx.beginPath();cx.arc(x,6,4,0,7);cx.fill()});cx.lineWidth=2.5}
function deer(o){cx.strokeStyle='#5a3a22';cx.lineWidth=4;cx.lineCap='round';
  [-1,1].forEach(d=>{cx.beginPath();cx.moveTo(d*10,-20);cx.lineTo(d*22,-50);cx.moveTo(d*16,-34);cx.lineTo(d*32,-40);cx.moveTo(d*20,-44);cx.lineTo(d*12,-58);cx.stroke()});
  cx.lineWidth=2.5;cx.strokeStyle='#2a1a10';cx.fillStyle='#9a6a42';cx.beginPath();cx.roundRect(-28,16,56,60,16);cx.fill();cx.stroke();
  [-1,1].forEach(d=>{cx.beginPath();cx.ellipse(d*26,-10,12,6,d*.5,0,7);cx.fill();cx.stroke()});
  cx.beginPath();cx.ellipse(0,0,22,26,0,0,7);cx.fill();cx.stroke();cx.fillStyle='#e8cfae';cx.beginPath();cx.ellipse(0,14,13,11,0,0,7);cx.fill();
  cx.fillStyle=o.red?'#e0302a':'#2a1a10';cx.beginPath();cx.arc(0,9,6,0,7);cx.fill();
  cx.fillStyle='#2a1a10';if(o.hit){cx.lineWidth=2;[-8,8].forEach(x=>{cx.beginPath();cx.moveTo(x-3,-9);cx.lineTo(x+3,-3);cx.moveTo(x+3,-9);cx.lineTo(x-3,-3);cx.stroke()})}else[-8,8].forEach(x=>{cx.beginPath();cx.arc(x,-6,3,0,7);cx.fill()})}
function santa(o){cx.fillStyle='#d63a35';cx.strokeStyle='#2a1a10';cx.lineWidth=2.5;cx.beginPath();cx.roundRect(-34,16,68,60,18);cx.fill();cx.stroke();
  cx.fillStyle='#f6c9a4';cx.beginPath();cx.arc(0,-2,22,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.moveTo(-24,0);cx.quadraticCurveTo(-26,40,0,44);cx.quadraticCurveTo(26,40,24,0);cx.quadraticCurveTo(0,16,-24,0);cx.fill();cx.stroke();
  cx.fillStyle='#2a1a10';if(o.hit){cx.lineWidth=2;[-8,8].forEach(x=>{cx.beginPath();cx.arc(x,-6,4,Math.PI,0);cx.stroke()})}else[-8,8].forEach(x=>{cx.beginPath();cx.arc(x,-6,3,0,7);cx.fill()});
  cx.fillStyle='#f0a0a0';cx.beginPath();cx.arc(0,2,4,0,7);cx.fill();
  cx.fillStyle='#d63a35';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(-24,-14);cx.quadraticCurveTo(0,-56,34,-34);cx.quadraticCurveTo(14,-34,24,-14);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.roundRect(-27,-20,54,11,5);cx.fill();cx.stroke();cx.beginPath();cx.arc(34,-34,6,0,7);cx.fill();cx.stroke()}
function headY(sl){return sl.y+34*sl.s-sl.rise*74*sl.s}
function target(sl){if(sl.rise<=0)return;cx.save();cx.translate(sl.x,headY(sl));cx.scale(sl.s,sl.s);
  const o={hit:sl.st==='hit',wind:sl.wind>0?Math.min(1,(.5-sl.wind)/.5+.2):0,red:sl.red};
  if(sl.kind==='deer')deer(o);else if(sl.kind==='santa')santa(o);else elf(sl.hat,sl.top,o);
  if(o.hit){cx.fillStyle='rgba(255,255,255,.95)';sl.splat.forEach(([a,b,r])=>{cx.beginPath();cx.arc(a,b,r,0,7);cx.fill()})}
  cx.restore()}
function ball(x,y,r){cx.fillStyle='#fff';cx.strokeStyle='#9fb6d0';cx.lineWidth=Math.max(1,r/8);cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.stroke();cx.fillStyle='rgba(160,190,220,.5)';cx.beginPath();cx.arc(x+r*.25,y+r*.3,r*.45,0,7);cx.fill()}
function hand(){const lift=S.arm>0?S.arm/.2:0;cx.save();cx.translate(W/2+20,H+40-lift*40);
  cx.fillStyle=look.top;cx.strokeStyle='#2a1a10';cx.lineWidth=3;cx.beginPath();cx.roundRect(-26,0,52,80,14);cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.roundRect(-30,-6,60,16,8);cx.fill();cx.stroke();
  cx.fillStyle=look.hat;cx.beginPath();cx.ellipse(0,-30,28,30,0,0,7);cx.fill();cx.stroke();cx.beginPath();cx.ellipse(-26,-30,10,16,-.5,0,7);cx.fill();cx.stroke();
  if(S.cool<=0)ball(0,-58,16);cx.restore()}
function draw(){
  bgDraw();
  for(const row of [0,1,2]){S.slots.filter(s=>s.row===row).forEach(target);S.slots.filter(s=>s.row===row).forEach(s=>fort(s.x,s.y,s.s))}
  S.puffs.forEach(p=>{cx.fillStyle=`rgba(255,255,255,${p.life/p.max})`;p.bits.forEach(b=>{cx.beginPath();cx.arc(p.x+b[0]*(1-p.life/p.max+.3),p.y+b[1]*(1-p.life/p.max+.3),b[2]*p.sc,0,7);cx.fill()})});
  S.inc.forEach(b=>{const e=b.t/b.dur,k=e*e;ball(b.x0+(b.x1-b.x0)*k,b.y0+(b.y1-b.y0)*k-Math.sin(e*Math.PI)*40,b.r0+(46-b.r0)*k)});
  S.balls.forEach(b=>{const e=b.t/b.dur;ball(b.x0+(b.x1-b.x0)*e,b.y0+(b.y1-b.y0)*e-Math.sin(e*Math.PI)*90,16+(16*b.sc-16)*e)});
  hand();
  S.flakes.forEach(f=>{cx.fillStyle='rgba(255,255,255,.85)';cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill()});
  S.splats.forEach(s=>{const a=Math.min(1,s.life/.8)*.96;cx.fillStyle=`rgba(255,255,255,${a})`;cx.strokeStyle=`rgba(170,195,225,${a})`;cx.lineWidth=3;
    cx.fillStyle=`rgba(140,170,210,${a*.7})`;cx.beginPath();s.lobes.forEach(([dx,dy,r])=>{cx.moveTo(s.x+dx+r+3,s.y+dy+4);cx.arc(s.x+dx+3,s.y+dy+4,r,0,7)});cx.fill();cx.fillStyle=`rgba(255,255,255,${a})`;cx.beginPath();s.lobes.forEach(([dx,dy,r])=>{cx.moveTo(s.x+dx+r,s.y+dy);cx.arc(s.x+dx,s.y+dy,r,0,7)});cx.fill();
    s.drips.forEach(([dx,len])=>{cx.beginPath();cx.roundRect(s.x+dx-5,s.y,10,len*(1-s.life/s.max)+20,5);cx.fill()})});
  S.pops.forEach(p=>{cx.font=`700 ${p.big?30:24}px Fredoka,sans-serif`;cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#fff';cx.globalAlpha=Math.min(1,p.life*2);cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1});
}
/* ---------- game logic ---------- */
function pop(x,y,txt,c,big){S.pops.push({x,y,txt,c,big,life:1})}
function puff(x,y,sc){S.puffs.push({x,y,sc,life:.45,max:.45,bits:Array.from({length:8},()=>[R(-26,26)*sc,R(-20,14)*sc,R(5,10)])})}
function spawn(){
  const m=M(),up=S.slots.filter(s=>s.st!=='down').length;if(up>=m.max)return;
  const free=S.slots.filter(s=>s.st==='down');if(!free.length)return;const sl=free[Math.floor(Math.random()*free.length)];
  const r=Math.random();sl.kind=r<m.santa?'santa':r<m.santa+m.deer?'deer':'elf';
  sl.hat=HATS[Math.floor(Math.random()*HATS.length)];sl.top=HATS[Math.floor(Math.random()*HATS.length)];sl.red=Math.random()<.2;
  sl.st='rising';sl.rise=0;sl.timer=sl.kind==='santa'?R(.8,1.1):R(...m.up)*(sl.kind==='deer'?1.2:1);
  sl.wind=sl.kind==='elf'&&Math.random()<m.thr?R(.3,Math.max(.35,sl.timer-.6)):0;sl.windT=sl.wind;
}
function throwAt(x,y){
  if(!running||S.cool>0)return;S.cool=.2;S.arm=.2;S.shots++;
  let sc=1;const sl=S.slots.reduce((a,s)=>Math.abs(s.y-y)<Math.abs(a.y-y)?s:a,S.slots[0]);sc=y<260?.5:Math.max(.5,Math.min(1,sl.s));
  S.balls.push({x0:W/2+20,y0:H-40,x1:x,y1:y,t:0,dur:.28,sc})}
function land(b){
  const x=b.x1,y=b.y1;
  for(const i of S.inc){const e=i.t/i.dur,k=e*e,ix=i.x0+(i.x1-i.x0)*k,iy=i.y0+(i.y1-i.y0)*k-Math.sin(e*Math.PI)*40,r=i.r0+(46-i.r0)*k;
    if(Math.hypot(ix-x,iy-y)<r+20){i.dead=true;S.blocks++;S.hits++;S.score+=5;puff(ix,iy,1.2);pop(ix,iy-20,'Blocked! +5','#2f6ad0');return}}
  const order=[...S.slots].sort((a,b)=>b.row-a.row);
  for(const sl of order){if(sl.st==='down'||sl.st==='hit'||sl.rise<.35)continue;const hy=headY(sl),dx=x-sl.x,dy=y-hy;
    if(Math.abs(dx)<36*sl.s&&dy>-46*sl.s&&dy<30*sl.s){
      sl.st='hit';sl.timer=.6;sl.wind=0;sl.splat=Array.from({length:5},()=>[R(-12,12)+dx/sl.s*.4,R(-12,8)+dy/sl.s*.4,R(6,11)]);puff(x,y,sl.s);
      if(sl.kind==='deer'){S.score=Math.max(0,S.score-10);S.oops++;pop(sl.x,hy-50*sl.s,`Sorry, ${DEER[Math.floor(Math.random()*DEER.length)]}! −10`,'#b8262b')}
      else if(sl.kind==='santa'){S.score+=25;S.hits++;S.santa++;pop(sl.x,hy-50*sl.s,'Ho ho ho! +25','#d63a35',true)}
      else{const p=PTS[sl.row];S.score+=p;S.hits++;pop(sl.x,hy-50*sl.s,'+'+p,'#1f7a4c')}
      return}}
  puff(x,y,y<260?.5:.9)}
function update(dt){
  const m=M();S.t-=dt;if(S.t<=0){S.t=0;hud();return end()}
  S.cool=Math.max(0,S.cool-dt);S.arm=Math.max(0,S.arm-dt);
  S.spawn-=dt;if(S.spawn<=0){spawn();S.spawn=m.gap*R(.7,1.3)*(1-.25*(1-S.t/TIME))}
  for(const sl of S.slots){
    if(sl.st==='rising'){sl.rise=Math.min(1,sl.rise+dt/.18);if(sl.rise>=1)sl.st='up'}
    else if(sl.st==='up'){sl.timer-=dt;
      if(sl.wind>0){sl.wind-=dt;if(sl.wind<=0){sl.wind=0;const hy=headY(sl);S.inc.push({x0:sl.x+30*sl.s,y0:hy-20*sl.s,x1:R(90,W-90),y1:R(230,H-180),t:0,dur:m.fly,r0:9*sl.s});sl.timer=Math.max(sl.timer,.45)}}
      if(sl.timer<=0)sl.st='sinking'}
    else if(sl.st==='hit'){sl.timer-=dt;if(sl.timer<=0)sl.st='sinking'}
    else if(sl.st==='sinking'){sl.rise=Math.max(0,sl.rise-dt/.22);if(sl.rise<=0)sl.st='down'}}
  S.balls.forEach(b=>{b.t+=dt;if(b.t>=b.dur){b.dead=true;land(b)}});S.balls=S.balls.filter(b=>!b.dead);
  S.inc.forEach(b=>{if(b.dead)return;b.t+=dt;if(b.t>=b.dur){b.dead=true;const r=m.splat;
    S.splats.push({x:b.x1,y:b.y1,life:2.6,max:2.6,lobes:[[0,0,r*.55],...Array.from({length:9},(_,k)=>{const a=k/9*6.28+R(-.3,.3),d=r*R(.35,.6);return[Math.cos(a)*d,Math.sin(a)*d,r*R(.18,.32)]})],drips:Array.from({length:3},()=>[R(-r*.4,r*.4),R(30,70)])});
    pop(b.x1,b.y1-r*.7,'Splat!','#2f6ad0')}});S.inc=S.inc.filter(b=>!b.dead);
  S.splats.forEach(s=>s.life-=dt);S.splats=S.splats.filter(s=>s.life>0);
  S.puffs.forEach(p=>p.life-=dt);S.puffs=S.puffs.filter(p=>p.life>0);
  S.pops.forEach(p=>{p.y-=36*dt;p.life-=dt*.9});S.pops=S.pops.filter(p=>p.life>0);
  hud()}
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  S.flakes.forEach(f=>{f.y+=f.v*dt;f.x+=Math.sin((t/1000+f.r)*1.3)*.25;if(f.y>H){f.y=-4;f.x=Math.random()*W}});
  if(running)update(dt);draw();raf=requestAnimationFrame(frame)}
function overlay(html){const o=$('fover');o.innerHTML=html?`<div class="fcard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus({preventScroll:true})}
function intro(){overlay(`<h3>Snowball Fight!</h3><p class="fsub">${M().label} · ${TIME} seconds</p><ul class="flegend">
  <li><span class="fi">🧝</span><span>Elves: <b>5</b> up close, <b>10</b> in the middle, <b>15</b> far away</span></li>
  <li><span class="fi">🎅</span><span>Santa pops up for just a second: <b>+25</b></span></li>
  <li><span class="fi">🦌</span><span>Don't hit the reindeer! <b>−10</b></span></li>
  <li><span class="fi">❄️</span><span>Elves throw back! Hit their snowball to block it, or it splats your screen.</span></li></ul>
  <button type="button" class="fbtn" data-go>Start</button>`)}
function start(){reset();running=true;overlay('');last=performance.now()}
function end(){running=false;const b=best(),nb=S.score>b;if(nb)ls.set('npav-snowfight-best-'+mode,S.score);hud();
  const acc=S.shots?Math.round(S.hits/S.shots*100):0;
  setTimeout(()=>overlay(`<h3>${nb?'New best!':'Time\'s up!'}</h3><p class="fbig">${S.score} <small>points</small></p>
   <ul class="fstats"><li>Hits <b>${S.hits}</b> of ${S.shots} throws (${acc}%)</li><li>Snowballs blocked <b>${S.blocks}</b></li>${S.santa?`<li>You got Santa <b>${S.santa}</b> time${S.santa>1?'s':''}! 🎅</li>`:''}${S.oops?`<li>Oops, reindeer hit <b>${S.oops}</b></li>`:''}</ul>
   <button type="button" class="fbtn" data-go>Play again</button>`),400)}
$('fover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
cv.addEventListener('pointerdown',e=>{if(!running)return;e.preventDefault();const[x,y]=pt(e);throwAt(x,y)});
cv.tabIndex=0;
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||!running||e.repeat)return;const n=+e.key;if(n>=1&&n<=7){e.preventDefault();const sl=S.slots[n-1];throwAt(sl.x,sl.st==='down'?sl.y:headY(sl))}});
shell.querySelectorAll('[data-fm]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.fm;ls.set('npav-snow-mode',mode);running=false;reset();intro()}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;overlay(`<h3>Paused</h3><button type="button" class="fbtn" data-resume>Keep throwing</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.snowball={_state:()=>S,_throw:throwAt,_run:v=>{running=v},open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
