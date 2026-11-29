/* ===== Present Stacking (Gift Wrapping, Day 7) ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const W=480,H=640,GROUND=590,HOOKY=70;
const COLORS=[['#d63a35','#f5c451'],['#2f9e5a','#d63a35'],['#2f6ad0','#f4f4f4'],['#8a5cd6','#f5c451'],['#f28bb4','#2f9e5a'],['#f5c451','#d63a35'],['#1b5a3a','#f5c451'],['#f4f4f4','#d63a35']];
const shell=N.shopShell('stack','Gift Wrapping','Present Stacking','stackgame');
shell.querySelector('.sbody').innerHTML=`<div class="cwrap">
  <div class="chud" aria-live="polite"><span>Tower <b id="sscore">0</b></span><span id="shearts" aria-label="3 tries left"></span><span>Best <b id="sbest">0</b></span></div>
  <div class="cstage"><canvas id="scanvas" width="${W}" height="${H}" aria-label="Present Stacking game. Tap or press space to drop the present."></canvas><div class="cover" id="sover"></div></div>
  <p class="chelp">Tap, click, or press the space bar to drop the present.</p>
</div>`;
const cv=$('scanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,running=false;
const best=()=>ls.get('npav-stack-best',0);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function newGift(){const w=86+Math.random()*44,h=46+Math.random()*22,c=COLORS[Math.floor(Math.random()*COLORS.length)];return {w,h,c,x:0,y:0,rot:0}}
function reset(){
  S={stack:[{x:W/2,w:170,h:34,y:0,base:true}],top:34,hang:newGift(),fall:null,lost:[],t:0,phase:Math.random()*6,speed:1.6,cam:0,camT:0,score:0,tries:3,pops:[],sway:0,over:false,
     stars:Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*4000+500,r:Math.random()*1.6+.5}))};
  hud();
}
function hud(){$('sscore').textContent=S.score;$('sbest').textContent=best();$('shearts').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<S.tries?'on':''}"><rect x="3" y="8" width="18" height="13" rx="2"/><rect x="1" y="5" width="22" height="5" rx="1.5"/></svg>`).join('');$('shearts').setAttribute('aria-label',S.tries+' tries left')}
const hookX=()=>W/2+Math.sin(S.phase)*150;
const toScreen=y=>GROUND-y+S.cam;
/* ---------- drawing ---------- */
function bg(){
  const k=Math.min(1,S.cam/900);
  const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,mix('#f7e3c4','#0b1a33',k));g.addColorStop(1,mix('#f2d3a8','#1f4277',k));cx.fillStyle=g;cx.fillRect(0,0,W,H);
  if(k<1){cx.globalAlpha=1-k;for(let x=0;x<W;x+=60){cx.fillStyle='rgba(214,58,53,.08)';cx.fillRect(x,0,30,H)}cx.globalAlpha=1}
  if(k>0){cx.fillStyle='#fff';S.stars.forEach(s=>{const y=H-(s.y-S.cam*.6);if(y>-5&&y<H){cx.globalAlpha=k*.9;cx.beginPath();cx.arc(s.x,y,s.r,0,7);cx.fill()}});cx.globalAlpha=1}
  const gy=toScreen(0);if(gy<H){cx.fillStyle='#7a4a2a';cx.fillRect(0,gy,W,H-gy);cx.fillStyle='#5a3420';for(let x=0;x<W;x+=60)cx.fillRect(x,gy,3,H-gy)}
}
function mix(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
function gift(g,sx,sy,rot=0){
  cx.save();cx.translate(sx,sy);cx.rotate(rot);const {w,h}=g,[c,r]=g.c;
  cx.lineWidth=2.5;cx.strokeStyle='#2a1a10';cx.fillStyle=c;cx.fillRect(-w/2,-h,w,h);cx.strokeRect(-w/2,-h,w,h);
  cx.fillStyle='rgba(0,0,0,.12)';cx.fillRect(w/2-w*.18,-h,w*.18,h);
  cx.fillStyle=r;cx.fillRect(-7,-h,14,h);cx.fillRect(-w/2,-h*.55,w,10);cx.strokeRect(-7,-h,14,h);
  cx.beginPath();cx.ellipse(-11,-h-7,12,7,-.4,0,7);cx.fill();cx.stroke();cx.beginPath();cx.ellipse(11,-h-7,12,7,.4,0,7);cx.fill();cx.stroke();
  cx.beginPath();cx.arc(0,-h-4,5,0,7);cx.fill();cx.stroke();cx.restore();
}
function base(b){const sy=toScreen(0);if(sy>H+40)return;cx.fillStyle='#b07a3a';cx.strokeStyle='#2a1a10';cx.lineWidth=2.5;cx.fillRect(b.x-b.w/2,sy-b.h,b.w,b.h);cx.strokeRect(b.x-b.w/2,sy-b.h,b.w,b.h);
  cx.fillStyle='#8a5a2a';cx.fillRect(b.x-b.w/2+10,sy-b.h+8,b.w-20,6)}
function crane(){const x=hookX();cx.strokeStyle='#5b6070';cx.lineWidth=6;cx.beginPath();cx.moveTo(0,22);cx.lineTo(W,22);cx.stroke();
  cx.fillStyle='#f5c451';cx.strokeStyle='#2a1a10';cx.lineWidth=2.5;cx.fillRect(x-22,10,44,24);cx.strokeRect(x-22,10,44,24);
  cx.strokeStyle='#5b6070';cx.lineWidth=3;cx.beginPath();cx.moveTo(x,34);cx.lineTo(x,HOOKY);cx.stroke();
  cx.lineWidth=4;cx.beginPath();cx.arc(x,HOOKY+6,7,Math.PI*1.1,Math.PI*.1,true);cx.stroke()}
function draw(){
  bg();
  const sway=Math.sin(S.t*9)*S.sway;
  S.stack.forEach((g,i)=>{if(g.base)return base(g);const lean=sway*(i/Math.max(1,S.stack.length));gift(g,g.x+lean,toScreen(g.y),0)});
  if(running||S.hang)crane();
  if(S.hang&&!S.fall&&!S.over){const x=hookX();gift(S.hang,x,HOOKY+14+S.hang.h,Math.sin(S.phase*2)*.03)}
  if(S.fall)gift(S.fall,S.fall.x,S.fall.sy,S.fall.rot);
  S.lost.forEach(g=>gift(g,g.x,g.sy,g.rot));
  S.pops.forEach(p=>{cx.globalAlpha=Math.max(p.life,0);cx.font='700 26px Fredoka,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#fff';cx.strokeText(p.txt,p.x,p.y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x,p.y);cx.globalAlpha=1});
}
function frame(t){const dt=Math.min((t-last)/1000||0,.05);last=t;if(running)update(dt);draw();raf=requestAnimationFrame(frame)}
function update(dt){
  S.t+=dt;S.sway=Math.max(0,S.sway-dt*6);
  if(!S.fall)S.phase+=dt*S.speed;
  S.camT=Math.max(0,S.top-330);S.cam+=(S.camT-S.cam)*Math.min(1,dt*4);
  S.pops=S.pops.filter(p=>{p.y-=40*dt;p.life-=dt;return p.life>0});
  S.lost=S.lost.filter(g=>{g.vy+=1800*dt;g.sy+=g.vy*dt;g.x+=g.vx*dt;g.rot+=g.vr*dt;return g.sy<H+120});
  if(S.fall){const f=S.fall;f.vy+=2000*dt;f.sy+=f.vy*dt;
    const landY=toScreen(S.top),topG=S.stack[S.stack.length-1];
    if(f.sy>=landY){
      const dx=f.x-topG.x;
      if(Math.abs(dx)<=topG.w/2){
        const perfect=Math.abs(dx)<7;if(perfect)f.x=topG.x;
        const g={w:f.w,h:f.h,c:f.c,x:f.x,y:S.top+f.h};S.stack.push(g);S.top+=f.h;S.score++;
        if(perfect){S.score++;S.pops.push({x:f.x,y:landY-f.h-20,txt:'Perfect! +2',c:'#c98b1c',life:1.1})}else{S.pops.push({x:f.x,y:landY-f.h-20,txt:'+1',c:'#2f9e5a',life:.8});S.sway=Math.min(10,Math.abs(dx)/5)}
        S.speed=Math.min(4.2,1.6+S.score*.09);S.fall=null;S.hang=newGift();hud();
      }else{
        S.lost.push(Object.assign(f,{vx:dx>0?160:-160,vr:dx>0?3:-3,vy:-200}));S.fall=null;S.tries--;S.pops.push({x:topG.x,y:landY-30,txt:'Oops!',c:'#d63a35',life:1});hud();
        if(S.tries<=0)return gameOver();S.hang=newGift();
      }
    }
  }
}
function drop(){if(!running||S.fall||!S.hang)return;const x=hookX();S.fall=Object.assign(S.hang,{x,sy:HOOKY+14+S.hang.h,vy:0,rot:0});S.hang=null}
function overlay(html){const o=$('sover');o.innerHTML=html?`<div class="ccard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus()}
function start(){reset();running=true;overlay('');cv.focus()}
function gameOver(){running=false;S.over=true;const b=best(),nb=S.score>b;if(nb)ls.set('npav-stack-best',S.score);hud();
  setTimeout(()=>overlay(`<h3>${nb?'New best tower!':'Timber!'}</h3><p>Your tower scored <b>${S.score}</b> point${S.score===1?'':'s'} with ${S.stack.length-1} present${S.stack.length===2?'':'s'}.</p><button type="button" class="cbtn" data-go>Play again</button>`),600)}
function intro(){overlay(`<h3>Present Stacking</h3><p>Drop each present so its middle lands on the one below.</p><p class="small">Perfect drops are worth 2 points. Three tumbles and the game is over!</p><button type="button" class="cbtn" data-go>Start</button>`)}
$('sover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
cv.addEventListener('pointerdown',e=>{e.preventDefault();drop()});
cv.tabIndex=0;
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||!running)return;if(e.key===' '||e.key==='Enter'||e.key==='ArrowDown'){e.preventDefault();drop()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;overlay(`<h3>Paused</h3><button type="button" class="cbtn" data-resume>Keep playing</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.stack={_state:()=>S,_hookX:()=>hookX(),open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
