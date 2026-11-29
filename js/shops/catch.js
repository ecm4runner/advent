/* ===== Candy Catch (Candy Cane Shop, Day 5) ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const W=480,H=640,GROUND=590;
const shell=N.shopShell('catch','Candy Cane Shop','Candy Catch','catchgame');
shell.querySelector('.sbody').innerHTML=`<div class="cwrap">
  <div class="chud" aria-live="polite"><span>Score <b id="cscore">0</b></span><span id="chearts" aria-label="3 hearts left"></span><span>Best <b id="cbest">0</b></span></div>
  <div class="cstage"><canvas id="ccanvas" width="${W}" height="${H}" aria-label="Candy Catch game. Move the basket to catch candy and avoid coal."></canvas>
    <div class="cover" id="cover"></div></div>
  <p class="chelp">Move with your mouse, your finger, or the arrow keys.</p>
</div>`;
const cv=$('ccanvas');let cx=cv.getContext('2d');
let S,raf=0,last=0,keys={left:false,right:false},running=false;
const best=()=>ls.get('npav-catch-best',0);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function reset(){S={x:W/2,tx:W/2,items:[],pops:[],score:0,hearts:3,t:0,spawn:.6,over:false,hit:0,flakes:Array.from({length:40},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+1,v:Math.random()*20+15}))};hud()}
function hud(){$('cscore').textContent=S.score;$('cbest').textContent=best();$('chearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 22" class="${i<S.hearts?'on':''}"><path d="M12 21L2.5 11.5A5.5 5.5 0 0 1 12 4a5.5 5.5 0 0 1 9.5 7.5Z"/></svg>`).join('');$('chearts').setAttribute('aria-label',S.hearts+' hearts left')}
const level=()=>1+Math.floor(S.score/15);
function spawn(){
  const lv=level(),r=Math.random(),coal=Math.min(.14+lv*.025,.32);
  const kind=r<coal?'coal':r<coal+.06?'star':Math.random()<.55?'cane':'mint';
  S.items.push({kind,x:30+Math.random()*(W-60),y:-30,v:(150+lv*22)*(.85+Math.random()*.3),rot:Math.random()*6,spin:(Math.random()-.5)*3});
}
/* ---------- drawing ---------- */
function bg(){
  for(let x=0;x<W;x+=40){cx.fillStyle=(x/40)%2?'#fff3f6':'#ffd9e4';cx.fillRect(x,0,40,H)}
  cx.fillStyle='rgba(255,255,255,.5)';cx.fillRect(0,0,W,H);
  cx.fillStyle='#b8262b';cx.beginPath();for(let x=0;x<=W;x+=40){cx.moveTo(x,0);cx.arc(x+20,0,20,0,Math.PI)}cx.fill();
  cx.fillStyle='#fff';S.flakes.forEach(f=>{cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill()});
  cx.fillStyle='#eef4fb';cx.beginPath();cx.moveTo(0,GROUND);cx.quadraticCurveTo(W/2,GROUND-26,W,GROUND);cx.lineTo(W,H);cx.lineTo(0,H);cx.fill();
}
function cane(x,y,s,a){cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(s,s);cx.lineCap='round';
  const path=()=>{cx.beginPath();cx.moveTo(6,26);cx.lineTo(6,-12);cx.arc(-4,-12,10,0,Math.PI,true)};
  cx.lineWidth=11;cx.strokeStyle='#5a1a14';path();cx.stroke();cx.lineWidth=8;cx.strokeStyle='#fff';path();cx.stroke();
  cx.setLineDash([6,6]);cx.strokeStyle='#d63a35';path();cx.stroke();cx.setLineDash([]);cx.restore()}
function mint(x,y,s,a){cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(s,s);
  cx.fillStyle='#fff';cx.strokeStyle='#5a1a14';cx.lineWidth=2.5;cx.beginPath();cx.arc(0,0,15,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#d63a35';for(let k=0;k<6;k++){cx.beginPath();cx.moveTo(0,0);cx.arc(0,0,13.5,k*Math.PI/3,k*Math.PI/3+Math.PI/6);cx.fill()}
  cx.fillStyle='#fff';cx.beginPath();cx.arc(0,0,3,0,7);cx.fill();
  cx.strokeStyle='#5a1a14';[[-1,1],[1,1]].forEach(([d])=>{cx.beginPath();cx.moveTo(d*15,0);cx.lineTo(d*23,-6);cx.lineTo(d*23,6);cx.closePath();cx.fillStyle='#fff';cx.fill();cx.stroke()});cx.restore()}
function star(x,y,s,a){cx.save();cx.translate(x,y);cx.rotate(a*.3);cx.scale(s,s);cx.shadowColor='#ffd36b';cx.shadowBlur=16;
  cx.fillStyle='#f5c451';cx.strokeStyle='#8a5a10';cx.lineWidth=2.5;cx.beginPath();for(let k=0;k<10;k++){const r=k%2?8:19,t=-Math.PI/2+k*Math.PI/5;cx.lineTo(r*Math.cos(t),r*Math.sin(t))}cx.closePath();cx.fill();cx.shadowBlur=0;cx.stroke();cx.restore()}
function coal(x,y,s,a){cx.save();cx.translate(x,y);cx.rotate(a);cx.scale(s,s);cx.fillStyle='#2b2b30';cx.strokeStyle='#0d0d10';cx.lineWidth=2.5;
  cx.beginPath();[[-16,-4],[-8,-15],[6,-14],[17,-3],[12,12],[-4,15],[-15,8]].forEach(([px,py],i)=>i?cx.lineTo(px,py):cx.moveTo(px,py));cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#55555e';cx.beginPath();cx.arc(-4,-5,3,0,7);cx.arc(6,4,2,0,7);cx.fill();cx.restore()}
const DRAW={cane,mint,star,coal};
function elf(x){
  const y=GROUND+4,hurt=S.hit>0&&Math.floor(S.hit*10)%2===0;cx.save();cx.translate(x,y);if(hurt)cx.globalAlpha=.45;
  cx.fillStyle='rgba(40,70,110,.2)';cx.beginPath();cx.ellipse(0,4,52,8,0,0,7);cx.fill();
  cx.lineWidth=2.5;cx.strokeStyle='#2a1a10';
  cx.fillStyle='#d63a35';[-12,12].forEach(d=>{cx.fillRect(d-7,-36,14,34);cx.strokeRect(d-7,-36,14,34)});
  cx.fillStyle='#2f9e5a';[-1,1].forEach(d=>{cx.beginPath();cx.moveTo(d*5,-4);cx.lineTo(d*20,-4);cx.quadraticCurveTo(d*34,-4,d*32,-14);cx.lineTo(d*5,-10);cx.closePath();cx.fill();cx.stroke()});
  cx.fillStyle='#2f9e5a';cx.beginPath();cx.moveTo(-22,-80);cx.lineTo(22,-80);cx.lineTo(28,-34);cx.lineTo(-28,-34);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#ffd9b8';cx.beginPath();cx.arc(0,-98,19,0,7);cx.fill();cx.stroke();
  [[-1],[1]].forEach(([d])=>{cx.beginPath();cx.moveTo(d*16,-102);cx.lineTo(d*30,-112);cx.lineTo(d*17,-92);cx.closePath();cx.fill();cx.stroke()});
  cx.fillStyle='#2a1a10';cx.beginPath();cx.arc(-7,-100,2.6,0,7);cx.arc(7,-100,2.6,0,7);cx.fill();
  cx.beginPath();cx.arc(0,-94,7,.2,Math.PI-.2);cx.stroke();
  cx.fillStyle='#d63a35';cx.beginPath();cx.moveTo(-20,-110);cx.quadraticCurveTo(-4,-150,26,-140);cx.quadraticCurveTo(10,-132,18,-112);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#f5c451';cx.beginPath();cx.arc(27,-140,6,0,7);cx.fill();cx.stroke();
  cx.fillStyle='#fff';cx.fillRect(-21,-114,40,8);cx.strokeRect(-21,-114,40,8);
  // basket held up front
  cx.fillStyle='#b07a3a';cx.beginPath();cx.moveTo(-46,-62);cx.lineTo(46,-62);cx.lineTo(36,-28);cx.lineTo(-36,-28);cx.closePath();cx.fill();cx.stroke();
  cx.strokeStyle='#7a4a1a';cx.lineWidth=2;for(let k=-30;k<=30;k+=12){cx.beginPath();cx.moveTo(k,-60);cx.lineTo(k*.8,-30);cx.stroke()}
  cx.beginPath();cx.moveTo(-42,-48);cx.lineTo(42,-48);cx.stroke();
  cx.lineWidth=2.5;cx.strokeStyle='#2a1a10';cx.fillStyle='#d9a35c';cx.fillRect(-50,-68,100,9);cx.strokeRect(-50,-68,100,9);
  cx.fillStyle='#ffd9b8';[-46,46].forEach(d=>{cx.beginPath();cx.arc(d,-60,6,0,7);cx.fill();cx.stroke()});
  cx.restore();
}
function frame(t){
  const dt=Math.min((t-last)/1000||0,.05);last=t;
  if(running&&!S.over)update(dt);
  bg();S.items.forEach(it=>DRAW[it.kind](it.x,it.y,1,it.rot));elf(S.x);
  S.pops.forEach(p=>{cx.globalAlpha=Math.max(p.life,0);cx.font='700 24px Fredoka,sans-serif';cx.textAlign='center';cx.lineWidth=4;cx.strokeStyle='#fff';cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1});
  raf=requestAnimationFrame(frame);
}
function update(dt){
  S.t+=dt;S.hit=Math.max(0,S.hit-dt);
  if(keys.left)S.tx-=520*dt;if(keys.right)S.tx+=520*dt;
  S.tx=Math.max(50,Math.min(W-50,S.tx));S.x+=(S.tx-S.x)*Math.min(1,dt*14);
  S.spawn-=dt;if(S.spawn<=0){spawn();S.spawn=Math.max(.32,.95-level()*.06)*(.7+Math.random()*.6)}
  S.flakes.forEach(f=>{f.y+=f.v*dt;if(f.y>H){f.y=-4;f.x=Math.random()*W}});
  const by=GROUND-60;
  S.items=S.items.filter(it=>{it.y+=it.v*dt;it.rot+=it.spin*dt;
    if(it.y>by-10&&it.y<by+22&&Math.abs(it.x-S.x)<50){catchIt(it);return false}
    return it.y<H+40});
  S.pops=S.pops.filter(p=>{p.y-=50*dt;p.life-=dt*1.2;return p.life>0});
}
function catchIt(it){
  if(it.kind==='coal'){S.hearts--;S.hit=1;S.pops.push({x:it.x,y:GROUND-90,txt:'Coal!',c:'#2b2b30',life:1});hud();if(S.hearts<=0)gameOver();return}
  const pts=it.kind==='star'?5:1;S.score+=pts;S.pops.push({x:it.x,y:GROUND-90,txt:'+'+pts,c:it.kind==='star'?'#c98b1c':'#d63a35',life:1});hud();
}
function overlay(html){const o=$('cover');o.innerHTML=html?`<div class="ccard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus()}
function start(){reset();running=true;overlay('');cv.focus()}
function gameOver(){S.over=true;running=false;const b=best(),nb=S.score>b;if(nb)ls.set('npav-catch-best',S.score);hud();
  overlay(`<h3>${nb?'New best score!':'Game over!'}</h3><p>You caught <b>${S.score}</b> point${S.score===1?'':'s'} of candy.</p><button type="button" class="cbtn" data-go>Play again</button>`)}
function intro(){overlay(`<h3>Candy Catch</h3><ul class="clegend"><li><canvas data-k="cane" width="44" height="44"></canvas>Candy cane: 1 point</li><li><canvas data-k="mint" width="44" height="44"></canvas>Peppermint: 1 point</li><li><canvas data-k="star" width="44" height="44"></canvas>Gold star: 5 points</li><li><canvas data-k="coal" width="44" height="44"></canvas>Coal: lose a heart!</li></ul><button type="button" class="cbtn" data-go>Start</button>`);
  $('cover').querySelectorAll('canvas[data-k]').forEach(c=>{const keep=cx;cx=c.getContext('2d');DRAW[c.dataset.k](22,22,.9,0);cx=keep})}
$('cover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start()});
const toX=e=>{const r=cv.getBoundingClientRect();return (e.clientX-r.left)/r.width*W};
cv.addEventListener('pointermove',e=>{if(running)S.tx=toX(e)});
cv.addEventListener('pointerdown',e=>{if(running){S.tx=toX(e);try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.tabIndex=0;
const key=(e,v)=>{if(!shell.classList.contains('on'))return;if(e.key==='ArrowLeft'||e.key==='a'){keys.left=v;e.preventDefault()}if(e.key==='ArrowRight'||e.key==='d'){keys.right=v;e.preventDefault()}};
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!S.over){running=false;overlay(`<h3>Paused</h3><button type="button" class="cbtn" data-resume>Keep playing</button>`)}});
$('cover').addEventListener('click',e=>{if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
const closeObs=new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}});closeObs.observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.catch={open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
