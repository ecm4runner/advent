/* ===== Sledding (Sledding Hill Lodge, Day 11) ===== */
(()=>{
const N=window.NPAV,{$,ls}=N,E=window.NPAV_ELF;
const W=480,H=640,SY=190;
const shell=N.shopShell('sled','Sledding Hill Lodge','Sledding','sledgame');
shell.querySelector('.sbody').innerHTML=`<div class="cwrap">
  <div class="chud" aria-live="polite"><span>Score <b id="dscore">0</b></span><span id="dhearts" aria-label="3 hearts left"></span><span>Best <b id="dbest">0</b></span></div>
  <div class="cstage"><canvas id="dcanvas" width="${W}" height="${H}" aria-label="Sledding game. Steer left and right to dodge trees and rocks."></canvas><div class="cover" id="dover"></div></div>
  <p class="chelp">Steer with your mouse, your finger, or the arrow keys.</p>
</div>`;
const cv=$('dcanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,running=false,keys={l:false,r:false},look={hat:'#d63a35',top:'#2f9e5a',skin:'#f6c9a4'};
const best=()=>ls.get('npav-sled-best',0);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function reset(){
  S={x:W/2,tx:W/2,v:230,dist:0,bonus:0,hearts:3,inv:0,air:0,objs:[],next:120,trail:[],pops:[],moguls:Array.from({length:26},()=>({x:Math.random()*W,y:Math.random()*H,r:8+Math.random()*16})),t:0,over:false,tilt:0};
  try{const st=E.load();look={hat:E.CLOTH[st.hatc]||'#d63a35',top:E.CLOTH[st.topc]||'#2f9e5a',skin:E.SKIN[st.skin]||'#f6c9a4'}}catch(e){}
  hud();
}
const score=()=>Math.floor(S.dist/12)+S.bonus;
function hud(){$('dscore').textContent=score();$('dbest').textContent=best();$('dhearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 22" class="${i<S.hearts?'on':''}"><path d="M12 21L2.5 11.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 9.5 7.5Z"/></svg>`).join('');$('dhearts').setAttribute('aria-label',S.hearts+' hearts left')}
const KINDS={tree:{r:20,w:5},rock:{r:15,w:3},snowman:{r:18,w:2},ramp:{r:26,w:1.2},gift:{r:14,w:1.6},cane:{r:12,w:2}};
function spawn(){
  const lv=Math.min(1,S.dist/12000),n=Math.random()<.35+lv*.4?2:1;
  for(let k=0;k<n;k++){
    const pool=Object.entries(KINDS),tot=pool.reduce((a,[,v])=>a+v.w,0);let r=Math.random()*tot,kind='tree';for(const [k2,v] of pool){r-=v.w;if(r<=0){kind=k2;break}}
    let x,tries=0;do{x=30+Math.random()*(W-60);tries++}while(tries<10&&S.objs.some(o=>o.y>H-60&&Math.abs(o.x-x)<70));
    S.objs.push({kind,x,y:H+40+k*30,hit:false});
  }
  S.next=Math.max(70,150-lv*70)*(.7+Math.random()*.6);
}
/* ---------- drawing ---------- */
function bg(){
  cx.fillStyle='#f4f8fd';cx.fillRect(0,0,W,H);
  S.moguls.forEach(m=>{cx.fillStyle='rgba(170,195,225,.35)';cx.beginPath();cx.ellipse(m.x,m.y,m.r*1.6,m.r*.5,0,0,7);cx.fill();cx.fillStyle='rgba(255,255,255,.9)';cx.beginPath();cx.ellipse(m.x,m.y-m.r*.25,m.r*1.3,m.r*.32,0,0,7);cx.fill()});
  cx.strokeStyle='rgba(150,175,210,.55)';cx.lineWidth=3;[-9,9].forEach(o=>{cx.beginPath();let pen=false;S.trail.forEach(p=>{if(isNaN(p.x)){pen=false;return}pen?cx.lineTo(p.x+o,p.y):cx.moveTo(p.x+o,p.y);pen=true});cx.stroke()});
}
function ln(){cx.lineWidth=2.5;cx.strokeStyle='#2a1a10'}
function tree(x,y){cx.fillStyle='rgba(40,70,110,.2)';cx.beginPath();cx.ellipse(x,y+4,26,7,0,0,7);cx.fill();ln();
  cx.fillStyle='#5a3a2a';cx.fillRect(x-5,y-14,10,16);[[-28,-10,0,-52,'#1d5a40'],[-22,-36,0,-74,'#22684a'],[-16,-58,0,-92,'#287553']].forEach(([a,b,_,t,c])=>{cx.fillStyle=c;cx.beginPath();cx.moveTo(x+a,y+b);cx.lineTo(x,y+t);cx.lineTo(x-a,y+b);cx.closePath();cx.fill();cx.stroke()});
  cx.strokeStyle='#fff';cx.lineWidth=4;cx.lineCap='round';[[-24,-12],[-18,-38],[-12,-60]].forEach(([a,b])=>{cx.beginPath();cx.moveTo(x+a,y+b);cx.quadraticCurveTo(x,y+b-6,x-a,y+b);cx.stroke()})}
function rock(x,y){cx.fillStyle='rgba(40,70,110,.2)';cx.beginPath();cx.ellipse(x,y+4,20,6,0,0,7);cx.fill();ln();cx.fillStyle='#8a8f99';cx.beginPath();cx.moveTo(x-18,y+2);cx.quadraticCurveTo(x-20,y-16,x-4,y-20);cx.quadraticCurveTo(x+16,y-22,x+19,y-4);cx.quadraticCurveTo(x+18,y+4,x-18,y+2);cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.beginPath();cx.ellipse(x-1,y-17,11,4,0,0,7);cx.fill()}
function snowman(x,y){cx.fillStyle='rgba(40,70,110,.2)';cx.beginPath();cx.ellipse(x,y+4,22,6,0,0,7);cx.fill();ln();cx.fillStyle='#fff';[[0,-12,15],[0,-36,11],[0,-54,8]].forEach(([a,b,r])=>{cx.beginPath();cx.arc(x+a,y+b,r,0,7);cx.fill();cx.stroke()});
  cx.fillStyle='#2a1a10';cx.fillRect(x-9,y-64,18,4);cx.fillRect(x-6,y-76,12,13);cx.fillStyle='#f08a24';cx.beginPath();cx.moveTo(x,y-54);cx.lineTo(x+10,y-52);cx.lineTo(x,y-50);cx.fill();cx.fillStyle='#d63a35';cx.fillRect(x-11,y-46,22,4)}
function ramp(x,y){ln();cx.fillStyle='#b07a3a';cx.beginPath();cx.moveTo(x-30,y+6);cx.lineTo(x+30,y+6);cx.lineTo(x+26,y-18);cx.lineTo(x-26,y-18);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#f5c451';for(let k=-22;k<24;k+=12){cx.fillRect(x+k,y-16,5,20)}cx.fillStyle='#fff';cx.fillRect(x-26,y-21,52,5)}
function gift(x,y){cx.save();cx.translate(x,y-12);ln();cx.fillStyle='#2f6ad0';cx.fillRect(-12,-10,24,20);cx.strokeRect(-12,-10,24,20);cx.fillStyle='#f5c451';cx.fillRect(-3,-10,6,20);cx.fillRect(-12,-2,24,5);
  cx.beginPath();cx.ellipse(-5,-13,6,4,-.4,0,7);cx.ellipse(5,-13,6,4,.4,0,7);cx.fill();cx.stroke();cx.restore()}
function cane(x,y){cx.save();cx.translate(x,y-14);cx.rotate(.3);cx.lineCap='round';const p=()=>{cx.beginPath();cx.moveTo(4,16);cx.lineTo(4,-6);cx.arc(-3,-6,7,0,Math.PI,true)};cx.lineWidth=8;cx.strokeStyle='#5a1a14';p();cx.stroke();cx.lineWidth=5;cx.strokeStyle='#fff';p();cx.stroke();cx.setLineDash([4,4]);cx.strokeStyle='#d63a35';p();cx.stroke();cx.setLineDash([]);cx.restore()}
const DRAW={tree,rock,snowman,ramp,gift,cane};
function rider(){
  const lift=S.air>0?Math.sin(Math.min(1,(.9-S.air)/.9)*Math.PI)*30:0,sc=(1+lift/120)*1.3,x=S.x,y=SY;
  cx.fillStyle='rgba(40,70,110,.25)';cx.beginPath();cx.ellipse(x,y+28,32-lift*.3,8-lift*.1,0,0,7);cx.fill();
  if(S.inv>0&&Math.floor(S.inv*10)%2===0)return;
  cx.save();cx.translate(x,y-lift);cx.scale(sc,sc);cx.rotate(S.tilt);ln();
  cx.strokeStyle='#c9962e';cx.lineWidth=4;[-16,16].forEach(o=>{cx.beginPath();cx.moveTo(o,-28);cx.lineTo(o,24);cx.quadraticCurveTo(o,34,o*.6,32);cx.stroke()});
  ln();cx.fillStyle='#d63a35';cx.beginPath();cx.roundRect?cx.roundRect(-20,-24,40,46,8):cx.rect(-20,-24,40,46);cx.fill();cx.stroke();
  cx.strokeStyle='#a52520';cx.lineWidth=2;[-12,-2,8].forEach(v=>{cx.beginPath();cx.moveTo(-18,v);cx.lineTo(18,v);cx.stroke()});
  ln();cx.fillStyle=look.top;cx.beginPath();cx.ellipse(0,-6,16,15,0,0,7);cx.fill();cx.stroke();
  cx.fillStyle=look.skin;[-17,17].forEach(o=>{cx.beginPath();cx.arc(o,4,5,0,7);cx.fill();cx.stroke()});
  cx.beginPath();cx.arc(0,-26,13,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#2a1a10';cx.beginPath();cx.arc(-5,-25,2,0,7);cx.arc(5,-25,2,0,7);cx.fill();cx.beginPath();cx.arc(0,-21,4,.2,Math.PI-.2);cx.stroke();
  cx.fillStyle=look.hat;cx.beginPath();cx.moveTo(-13,-30);cx.quadraticCurveTo(0,-56,14,-50);cx.quadraticCurveTo(6,-44,13,-30);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.fillRect(-14,-34,28,6);cx.strokeRect(-14,-34,28,6);cx.beginPath();cx.arc(15,-50,4,0,7);cx.fill();cx.stroke();
  cx.restore();
}
function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;if(running)update(dt);
  bg();const sorted=S.objs.slice().sort((a,b)=>a.y-b.y);sorted.filter(o=>o.y<SY+20).forEach(o=>DRAW[o.kind](o.x,o.y));rider();sorted.filter(o=>o.y>=SY+20).forEach(o=>DRAW[o.kind](o.x,o.y));
  S.pops.forEach(p=>{cx.globalAlpha=Math.max(p.life,0);cx.font='700 24px Fredoka,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#fff';cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1});
  raf=requestAnimationFrame(frame)}
function update(dt){
  S.t+=dt;S.v=Math.min(560,230+S.t*7);const dy=S.v*dt;S.dist+=dy;
  if(keys.l)S.tx-=440*dt;if(keys.r)S.tx+=440*dt;S.tx=Math.max(26,Math.min(W-26,S.tx));
  const dx=Math.max(-380*dt,Math.min(380*dt,(S.tx-S.x)*Math.min(1,dt*9)));S.x+=dx;S.tilt=Math.max(-.35,Math.min(.35,dx/(dt||1)/900));
  S.inv=Math.max(0,S.inv-dt);const wasAir=S.air>0;S.air=Math.max(0,S.air-dt);
  if(wasAir&&S.air===0){S.bonus+=10;S.pops.push({x:S.x,y:SY-40,txt:'Big air! +10',c:'#2f6ad0',life:1})}
  S.moguls.forEach(m=>{m.y-=dy;if(m.y<-20){m.y=H+20;m.x=Math.random()*W}});
  S.trail.forEach(p=>{if(!isNaN(p.y))p.y-=dy});if(S.air===0)S.trail.push({x:S.x,y:SY+18});S.trail=S.trail.filter(p=>isNaN(p.y)||p.y>-10).slice(-120);
  S.next-=dy;if(S.next<=0)spawn();
  for(const o of S.objs){o.y-=dy;if(o.hit)continue;const k=KINDS[o.kind],ddx=o.x-S.x,ddy=(o.y-10)-SY;
    if(ddx*ddx+ddy*ddy<(k.r+19)**2){
      if(o.kind==='gift'||o.kind==='cane'){o.hit=true;o.gone=true;const p=o.kind==='gift'?5:2;S.bonus+=p;S.pops.push({x:o.x,y:o.y-30,txt:'+'+p,c:o.kind==='gift'?'#2f6ad0':'#d63a35',life:.9})}
      else if(o.kind==='ramp'){if(S.air===0){o.hit=true;S.air=.9;S.trail.push({x:NaN,y:NaN})}}
      else if(S.air===0&&S.inv===0){o.hit=true;S.hearts--;S.inv=1.6;S.t=Math.max(0,S.t-8);S.pops.push({x:S.x,y:SY-40,txt:'Oof!',c:'#d63a35',life:1});if(S.hearts<=0){hud();return gameOver()}}
    }}
  S.objs=S.objs.filter(o=>o.y>-120&&!o.gone);
  S.pops=S.pops.filter(p=>{p.y-=40*dt;p.life-=dt;return p.life>0});
  hud();
}
function overlay(html){const o=$('dover');o.innerHTML=html?`<div class="ccard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus()}
function start(){reset();running=true;overlay('');cv.focus()}
function gameOver(){running=false;S.over=true;const s=score(),b=best(),nb=s>b;if(nb)ls.set('npav-sled-best',s);hud();
  setTimeout(()=>overlay(`<h3>${nb?'New best run!':'Wipeout!'}</h3><p>You sledded <b>${Math.floor(S.dist/12)}</b> meters and scored <b>${s}</b> points.</p><button type="button" class="cbtn" data-go>Sled again</button>`),500)}
function intro(){overlay(`<h3>Sledding</h3><ul class="clegend"><li><canvas data-k="gift" width="44" height="44"></canvas>Present: 5 points</li><li><canvas data-k="cane" width="44" height="44"></canvas>Candy cane: 2 points</li><li><canvas data-k="ramp" width="44" height="44"></canvas>Ramp: jump for 10 points</li><li><canvas data-k="tree" width="44" height="44"></canvas>Trees, rocks, snowmen: ouch!</li></ul><button type="button" class="cbtn" data-go>Start</button>`);
  $('dover').querySelectorAll('canvas[data-k]').forEach(c=>{const keep=cx;cx=c.getContext('2d');const k=c.dataset.k;if(k==='tree'){cx.scale(.42,.42);DRAW.tree(52,102)}else if(k==='ramp'){cx.scale(.65,.65);DRAW.ramp(34,44)}else DRAW[k](22,36);cx=keep})}
$('dover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
const toX=e=>{const r=cv.getBoundingClientRect();return (e.clientX-r.left)/r.width*W};
cv.addEventListener('pointermove',e=>{if(running)S.tx=toX(e)});
cv.addEventListener('pointerdown',e=>{if(running){S.tx=toX(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.tabIndex=0;
const key=(e,v)=>{if(!shell.classList.contains('on'))return;if(e.key==='ArrowLeft'||e.key==='a'){keys.l=v;e.preventDefault()}if(e.key==='ArrowRight'||e.key==='d'){keys.r=v;e.preventDefault()}};
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;overlay(`<h3>Paused</h3><button type="button" class="cbtn" data-resume>Keep sledding</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.sled={_state:()=>S,open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
