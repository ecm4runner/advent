/* ===== Reindeer Flying (Flight School, Day 23) — hold to climb, fly through hoops, dodge storm clouds ===== */
(()=>{
const N=window.NPAV,{$,ls}=N,E=window.NPAV_ELF;
const W=640,H=480,GROUND=440,PX=150;
const MODES={easy:{label:'Easy',sp:[150,230],gap:[130,110],cloud:.35,up:-780,grav:620,max:300,groundHurts:false},
             hard:{label:'Hard',sp:[210,330],gap:[100,78],cloud:.6,up:-900,grav:760,max:360,groundHurts:true}};
const shell=N.shopShell('flying','Flight School','Reindeer Flying','flygame');
shell.querySelector('.sbody').innerHTML=`<div class="rwrap">
  <div class="xseg" role="group" aria-label="Difficulty">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-rm="${k}">${m.label}</button>`).join('')}</div>
  <div class="rhud" aria-live="polite"><span>Score <b id="rscore">0</b></span><span id="rhearts" aria-label="Hearts"></span><span>Best <b id="rbest">0</b></span></div>
  <div class="rstage"><canvas id="rcanvas" width="${W}" height="${H}" aria-label="Reindeer Flying. Hold down to fly up, let go to glide down."></canvas><div class="rover" id="rover"></div></div>
  <p class="rhelp">Hold to fly up, let go to glide down. Space bar or ↑ works too.</p>
</div>`;
const cv=$('rcanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,running=false,hold=false,mode=ls.get('npav-fly-mode','easy'),look={hat:'#d63a35',top:'#2f9e5a',skin:'#f6c9a4'};
const M=()=>MODES[mode],best=()=>ls.get('npav-fly-best-'+mode,0),R=(a,b)=>a+Math.random()*(b-a);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function reset(){
  try{const st=E.load();look={hat:E.CLOTH[st.hatc]||'#d63a35',top:E.CLOTH[st.topc]||'#2f9e5a',skin:E.SKIN[st.skin]||'#f6c9a4'}}catch(e){}
  S={y:H*.45,vy:0,hearts:3,score:0,hoops:0,streak:0,dist:0,t:0,inv:0,next:1.2,objs:[],pops:[],sparks:[],trail:[],bgx:0,
     stars:Array.from({length:60},()=>({x:Math.random()*W,y:Math.random()*300,r:Math.random()*1.4+.4,tw:Math.random()*6})),
     houses:Array.from({length:9},(_,i)=>({x:i*90,h:R(40,80),w:R(56,80),c:['#5a2f3a','#3d4f6e','#4a3a5e','#2f4a44'][i%4]}))};
  hud()}
function hud(){$('rscore').textContent=S.score;$('rbest').textContent=best();
  $('rhearts').innerHTML=[0,1,2].map(i=>`<span class="rh${i<S.hearts?'':' off'}">♥</span>`).join('');$('rhearts').setAttribute('aria-label',S.hearts+' hearts left');
  shell.querySelectorAll('[data-rm]').forEach(b=>b.classList.toggle('on',b.dataset.rm===mode))}
const speed=()=>{const m=M(),k=Math.min(1,S.t/90);return m.sp[0]+(m.sp[1]-m.sp[0])*k};
const gap=()=>{const m=M(),k=Math.min(1,S.t/90);return m.gap[0]+(m.gap[1]-m.gap[0])*k};
/* ---------- drawing ---------- */
function bg(){
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0e1a3d');g.addColorStop(.7,'#2c3f7a');g.addColorStop(1,'#5a6fae');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  S.stars.forEach(s=>{cx.globalAlpha=.5+.5*Math.sin(S.t*2+s.tw);cx.fillStyle='#fff';cx.beginPath();cx.arc((s.x-S.bgx*.05%W+W)%W,s.y,s.r,0,7);cx.fill()});cx.globalAlpha=1;
  cx.fillStyle='#fdf4d0';cx.beginPath();cx.arc(540,80,34,0,7);cx.fill();cx.fillStyle='#0e1a3d';cx.globalAlpha=.25;cx.beginPath();cx.arc(528,72,7,0,7);cx.arc(552,92,5,0,7);cx.fill();cx.globalAlpha=1;
  // far hills
  cx.fillStyle='#3a4f8a';cx.beginPath();cx.moveTo(0,H);for(let x=0;x<=W;x+=20){const wx=x+S.bgx*.15;cx.lineTo(x,370-Math.sin(wx/90)*22-Math.sin(wx/37)*8)}cx.lineTo(W,H);cx.fill();
  // village houses
  S.houses.forEach(h=>{const x=((h.x-S.bgx*.45)%810+810)%810-90,top=GROUND-h.h;cx.fillStyle=h.c;cx.fillRect(x,top,h.w,h.h);
    cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x-6,top+2);cx.lineTo(x+h.w/2,top-26);cx.lineTo(x+h.w+6,top+2);cx.fill();
    cx.fillStyle='#ffd95a';cx.fillRect(x+10,top+14,12,12);cx.fillRect(x+h.w-22,top+14,12,12);cx.fillStyle='#6b3a2a';cx.fillRect(x+h.w-18,top-26,10,18)});
  cx.fillStyle='#f4f8ff';cx.fillRect(0,GROUND,W,H-GROUND);cx.fillStyle='#d8e4f5';for(let x=0;x<W+40;x+=40){const wx=((x-S.bgx)%40+40)%40;cx.beginPath();cx.ellipse(x-wx,GROUND+3,22,5,0,0,7);cx.fill()}}
function hoopBack(o){cx.save();cx.translate(o.x,o.y);cx.lineWidth=9;cx.strokeStyle=o.done?'rgba(245,196,81,.35)':'#b8860b';cx.beginPath();cx.ellipse(0,0,16,o.g/2,0,Math.PI/2,Math.PI*1.5);cx.stroke();cx.restore()}
function hoopFront(o){cx.save();cx.translate(o.x,o.y);cx.lineWidth=9;cx.strokeStyle=o.done?'rgba(255,217,90,.45)':'#ffd95a';cx.shadowColor='#ffd95a';cx.shadowBlur=o.done?0:12;cx.beginPath();cx.ellipse(0,0,16,o.g/2,0,-Math.PI/2,Math.PI/2);cx.stroke();cx.shadowBlur=0;
  const cols=['#ff5a4e','#4cc26a','#4ea4ff','#fff'];for(let i=0;i<8;i++){const a=-Math.PI/2+i/7*Math.PI;cx.fillStyle=cols[i%4];cx.beginPath();cx.arc(Math.cos(a)*16,Math.sin(a)*o.g/2,3.5,0,7);cx.fill()}
  if(o.big){cx.fillStyle='#fff';cx.font='700 14px Fredoka,sans-serif';cx.textAlign='center';cx.fillText('★',0,-o.g/2-10)}cx.restore()}
function cloud(o){cx.save();cx.translate(o.x,o.y);const s=o.r/40;cx.scale(s,s);
  cx.fillStyle='#4a4f66';[[-26,6,24],[0,-8,30],[26,4,24],[8,12,22],[-10,14,20]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(a,b,r,0,7);cx.fill()});
  cx.fillStyle='#5f6580';[[-18,-2,16],[4,-14,18]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(a,b,r,0,7);cx.fill()});
  if(Math.sin(S.t*9+o.x*.05)>.6){cx.fillStyle='#ffe66b';cx.beginPath();cx.moveTo(-2,24);cx.lineTo(-12,46);cx.lineTo(-2,44);cx.lineTo(-8,64);cx.lineTo(10,38);cx.lineTo(0,40);cx.lineTo(6,24);cx.fill()}
  cx.fillStyle='#fff';[-10,10].forEach(x=>{cx.beginPath();cx.arc(x,0,4,0,7);cx.fill()});cx.strokeStyle='#fff';cx.lineWidth=2.5;cx.beginPath();cx.moveTo(-16,-8);cx.lineTo(-5,-4);cx.moveTo(16,-8);cx.lineTo(5,-4);cx.stroke();
  cx.restore()}
function carrot(o){cx.save();cx.translate(o.x,o.y+Math.sin(S.t*4+o.x)*4);cx.rotate(-.6);cx.fillStyle='#f08a24';cx.strokeStyle='#8a4010';cx.lineWidth=2;
  cx.beginPath();cx.moveTo(-6,-10);cx.quadraticCurveTo(0,-14,6,-10);cx.lineTo(0,18);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#2f9e5a';cx.beginPath();cx.ellipse(-4,-16,3,7,-.4,0,7);cx.ellipse(4,-16,3,7,.4,0,7);cx.fill();cx.restore()}
function deer(){const y=S.y,tilt=Math.max(-.45,Math.min(.45,S.vy/600)),run=S.t*14;
  if(S.inv>0&&Math.floor(S.inv*10)%2)return;
  cx.save();cx.translate(PX,y);cx.rotate(tilt);
  const leg=(x,ph)=>{const a=Math.sin(run+ph)*.6;cx.save();cx.translate(x,10);cx.rotate(a);cx.fillStyle='#7a4f2e';cx.fillRect(-3,0,6,22);cx.fillStyle='#3a2414';cx.fillRect(-3,20,6,5);cx.restore()};
  leg(-20,0);leg(12,Math.PI);
  cx.fillStyle='#9a6a42';cx.strokeStyle='#3a2414';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(0,0,34,16,0,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#e8cfae';cx.beginPath();cx.ellipse(-30,-4,7,6,0,0,7);cx.fill();
  leg(-26,Math.PI);leg(18,0);
  // harness
  cx.fillStyle='#d63a35';cx.fillRect(14,-14,7,28);cx.fillStyle='#f5c451';[[17,-8],[17,2],[17,10]].forEach(([a,b])=>{cx.beginPath();cx.arc(a,b,3,0,7);cx.fill()});
  // neck + head
  cx.fillStyle='#9a6a42';cx.beginPath();cx.moveTo(22,-10);cx.lineTo(36,-32);cx.lineTo(46,-26);cx.lineTo(34,4);cx.closePath();cx.fill();cx.stroke();
  cx.beginPath();cx.ellipse(46,-32,15,10,.35,0,7);cx.fill();cx.stroke();
  cx.strokeStyle='#5a3a22';cx.lineWidth=3.5;cx.lineCap='round';cx.beginPath();cx.moveTo(40,-40);cx.lineTo(34,-60);cx.moveTo(37,-50);cx.lineTo(26,-56);cx.moveTo(35,-56);cx.lineTo(40,-66);cx.moveTo(44,-41);cx.lineTo(48,-60);cx.moveTo(47,-52);cx.lineTo(56,-58);cx.stroke();
  cx.fillStyle='#9a6a42';cx.strokeStyle='#3a2414';cx.lineWidth=2;cx.beginPath();cx.ellipse(36,-40,7,4,-.6,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#2a1a10';cx.beginPath();cx.arc(48,-36,2.6,0,7);cx.fill();
  cx.fillStyle='#e0302a';cx.shadowColor='#ff4a3a';cx.shadowBlur=10;cx.beginPath();cx.arc(60,-27,5,0,7);cx.fill();cx.shadowBlur=0;
  // elf rider
  cx.fillStyle=look.top;cx.strokeStyle='#2a1a10';cx.lineWidth=2;cx.beginPath();cx.roundRect(-10,-38,20,26,6);cx.fill();cx.stroke();
  cx.fillStyle=look.skin;cx.beginPath();cx.arc(2,-46,10,0,7);cx.fill();cx.stroke();
  cx.beginPath();cx.moveTo(-6,-50);cx.lineTo(-14,-56);cx.lineTo(-7,-45);cx.fill();
  cx.fillStyle='#2a1a10';cx.beginPath();cx.arc(6,-47,1.8,0,7);cx.fill();
  cx.fillStyle=look.hat;cx.beginPath();cx.moveTo(-9,-52);cx.quadraticCurveTo(-14,-68-Math.sin(run/3)*3,-28,-66-Math.sin(run/3)*4);cx.quadraticCurveTo(-14,-62,11,-52);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.arc(-28,-66-Math.sin(run/3)*4,4,0,7);cx.fill();cx.fillRect(-10,-55,22,5);
  cx.fillStyle=look.skin;cx.beginPath();cx.arc(14,-28,4,0,7);cx.fill();
  cx.restore()}
function draw(){
  bg();
  S.objs.filter(o=>o.k==='hoop').forEach(hoopBack);
  S.trail.forEach(t=>{cx.fillStyle=`rgba(255,240,170,${t.l*.6})`;cx.beginPath();cx.arc(t.x,t.y,t.l*4,0,7);cx.fill()});
  S.objs.forEach(o=>{if(o.k==='cloud')cloud(o);else if(o.k==='carrot'&&!o.done)carrot(o)});
  deer();
  S.objs.filter(o=>o.k==='hoop').forEach(hoopFront);
  S.sparks.forEach(p=>{cx.fillStyle=p.c;cx.globalAlpha=p.l;cx.beginPath();cx.arc(p.x,p.y,3,0,7);cx.fill()});cx.globalAlpha=1;
  S.pops.forEach(p=>{cx.font=`700 ${p.big?28:22}px Fredoka,sans-serif`;cx.textAlign='center';cx.globalAlpha=Math.min(1,p.l*2);cx.lineWidth=5;cx.strokeStyle='#0e1a3d';cx.strokeText(p.t,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.t,p.x,p.y);cx.globalAlpha=1});
}
/* ---------- logic ---------- */
function pop(x,y,t,c,big){S.pops.push({x,y,t,c,big,l:1})}
function burst(x,y,n,cols){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=R(60,180);S.sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:cols[i%cols.length]})}}
function spawn(){const g=gap(),m=M();
  const y=R(70+g/2,GROUND-50-g/2),big=Math.random()<.15;S.objs.push({k:'hoop',x:W+40,y,g:big?g*.8:g,big});
  if(Math.random()<m.cloud){const cy=y>H/2?R(60,y-g/2-60):R(y+g/2+60,GROUND-50);if(cy>40&&cy<GROUND-30)S.objs.push({k:'cloud',x:W+40+R(140,220),y:cy,r:R(34,46)})}
  if(Math.random()<.18)S.objs.push({k:'carrot',x:W+40+R(90,160),y:R(80,GROUND-60)});
  S.next=R(1.25,1.7)*(190/speed())*1.2}
function hurt(why){if(S.inv>0)return;S.hearts--;S.inv=1.6;S.streak=0;pop(PX,S.y-50,why,'#ff8b8b');hud();if(S.hearts<=0)end()}
function update(dt){
  const m=M(),sp=speed();S.t+=dt;S.dist+=sp*dt;S.bgx+=sp*dt;
  S.vy+=(hold?m.up:m.grav)*dt;S.vy=Math.max(-m.max,Math.min(m.max,S.vy));S.y+=S.vy*dt;
  if(S.y<40){S.y=40;S.vy=Math.max(0,S.vy)}
  if(S.y>GROUND-24){S.y=GROUND-24;if(m.groundHurts&&S.inv<=0){hurt('Bump!');S.vy=-320}else S.vy=Math.min(0,-S.vy*.4)}
  S.inv=Math.max(0,S.inv-dt);
  S.next-=dt;if(S.next<=0)spawn();
  if(Math.random()<.6)S.trail.push({x:PX-30,y:S.y+4,l:1});S.trail.forEach(t=>{t.x-=sp*dt;t.l-=dt*1.6});S.trail=S.trail.filter(t=>t.l>0);
  for(const o of S.objs){const px=o.x;o.x-=sp*dt;
    if(o.k==='hoop'&&!o.done&&px>=PX&&o.x<PX){o.done=true;
      if(Math.abs(S.y-o.y)<o.g/2-12){S.hoops++;S.streak++;const pts=(o.big?25:10)+(S.streak>=3?5:0);S.score+=pts;pop(o.x,o.y-o.g/2-18,(S.streak>=3?`${S.streak} in a row! `:'')+'+'+pts,o.big?'#ffd95a':'#fff',o.big);burst(o.x,o.y,14,['#ffd95a','#fff','#ff5a4e','#4cc26a'])}
      else{S.streak=0;pop(o.x,o.y,'Missed!','#c9d4f0')}}
    if(o.k==='hoop'&&Math.abs(o.x-PX)<14&&Math.abs(Math.abs(S.y-o.y)-o.g/2)<10&&S.inv<=0){S.vy=(S.y<o.y?-1:1)*120}
    if(o.k==='cloud'&&Math.hypot(o.x-PX-10,o.y-S.y)<o.r+16)hurt('Zap!');
    if(o.k==='carrot'&&!o.done&&Math.hypot(o.x-PX-30,o.y-S.y)<28){o.done=true;if(S.hearts<3){S.hearts++;pop(o.x,o.y-20,'+1 ♥','#ff8bc4')}else{S.score+=5;pop(o.x,o.y-20,'Yum! +5','#f5a04a')}burst(o.x,o.y,10,['#f08a24','#2f9e5a'])}}
  S.objs=S.objs.filter(o=>o.x>-80);
  S.sparks.forEach(p=>{p.x+=p.vx*dt-sp*dt*.5;p.y+=p.vy*dt;p.l-=dt*1.4});S.sparks=S.sparks.filter(p=>p.l>0);
  S.pops.forEach(p=>{p.y-=30*dt;p.l-=dt*.8});S.pops=S.pops.filter(p=>p.l>0);
  hud()}
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;if(running)update(dt);else S.t+=dt*.3;draw();raf=requestAnimationFrame(frame)}
function overlay(html){const o=$('rover');o.innerHTML=html?`<div class="rcard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus({preventScroll:true})}
function intro(){overlay(`<h3>Flight School</h3><p class="rsub">${M().label}</p><ul class="rlegend">
  <li><span class="ri">👆</span><span><b>Hold</b> to fly up, <b>let go</b> to glide down</span></li>
  <li><span class="ri">⭕</span><span>Fly through the golden hoops: <b>+10</b>. Star hoops: <b>+25</b></span></li>
  <li><span class="ri">⛈️</span><span>Stay away from the storm clouds!</span></li>
  <li><span class="ri">🥕</span><span>Carrots give back a heart</span></li>${M().groundHurts?'<li><span class="ri">❄️</span><span>Don\'t bump the ground!</span></li>':''}</ul>
  <p class="rshort"><b>Hold</b> to fly up · hoops <b>+10</b> · dodge storm clouds ⛈️ · 🥕 = ♥</p>
  <button type="button" class="rbtn" data-go>Take off!</button>`)}
function start(){reset();running=true;hold=false;overlay('');last=performance.now()}
function end(){running=false;hold=false;const b=best(),nb=S.score>b;if(nb)ls.set('npav-fly-best-'+mode,S.score);hud();
  setTimeout(()=>overlay(`<h3>${nb?'New best!':'Landed!'}</h3><p class="rbig">${S.score} <small>points</small></p><ul class="rstats"><li>Hoops flown through <b>${S.hoops}</b></li><li>Distance <b>${Math.round(S.dist/40)}</b> reindeer lengths</li></ul><button type="button" class="rbtn" data-go>Fly again</button>`),500)}
$('rover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
cv.addEventListener('pointerdown',e=>{e.preventDefault();hold=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>cv.addEventListener(ev,()=>hold=false));
addEventListener('keydown',e=>{if(!shell.classList.contains('on'))return;if((e.key===' '||e.key==='ArrowUp')&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();hold=true}});
addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp')hold=false});
addEventListener('blur',()=>hold=false);
shell.querySelectorAll('[data-rm]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.rm;ls.set('npav-fly-mode',mode);running=false;reset();intro()}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;hold=false;overlay(`<h3>Paused</h3><button type="button" class="rbtn" data-resume>Keep flying</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;hold=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.flying={_S:()=>S,_hold:v=>{hold=v},open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
