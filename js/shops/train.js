/* ===== Toy Train (Toy Train Station, Day 14) — a Christmas "snake" game ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const COLS=15,ROWS=19,CELL=32,W=COLS*CELL,H=ROWS*CELL;
const GIFTS=[['#d63a35','#f5c451'],['#2f9e5a','#d63a35'],['#2f6ad0','#f4f4f4'],['#8a5cd6','#f5c451'],['#f28bb4','#2f9e5a'],['#f5c451','#d63a35']];
const shell=N.shopShell('train','Toy Train Station','Toy Train','traingame');
shell.querySelector('.sbody').innerHTML=`<div class="cwrap">
  <div class="chud" aria-live="polite"><span>Score <b id="tscore">0</b></span><span>Cars <b id="tcars">0</b></span><span>Best <b id="tbest">0</b></span></div>
  <div class="cstage"><canvas id="tcanvas" width="${W}" height="${H}" aria-label="Toy Train game. Steer the train to pick up presents."></canvas><div class="cover" id="tover"></div></div>
  <div class="tpad" aria-label="Steering buttons"><button type="button" data-d="up" aria-label="Up">▲</button><button type="button" data-d="left" aria-label="Left">◀</button><button type="button" data-d="down" aria-label="Down">▼</button><button type="button" data-d="right" aria-label="Right">▶</button></div>
  <p class="chelp">Steer with the arrow keys, by swiping on the yard, or with the arrow buttons.</p>
</div>`;
const cv=$('tcanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,running=false;
const DIRS={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
const best=()=>ls.get('npav-train-best',0);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function reset(){
  const y=Math.floor(ROWS/2);S={body:[{x:5,y,c:null},{x:4,y,c:GIFTS[0]},{x:3,y,c:GIFTS[2]}],prev:null,dir:'right',queue:[],acc:0,step:.2,score:0,gift:null,star:null,starT:0,over:false,puffs:[],pops:[],t:0,
    trees:Array.from({length:10},()=>({x:Math.random()<.5?Math.random()*CELL*.6:W-Math.random()*CELL*.6,y:Math.random()*H}))};
  S.prev=S.body.map(p=>({...p}));placeGift();hud();
}
function free(){const occ=new Set(S.body.map(p=>p.x+','+p.y));if(S.gift)occ.add(S.gift.x+','+S.gift.y);if(S.star)occ.add(S.star.x+','+S.star.y);const out=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<COLS-1;x++)if(!occ.has(x+','+y))out.push({x,y});return out}
function placeGift(){const f=free();S.gift=f.length?{...f[Math.floor(Math.random()*f.length)],c:GIFTS[Math.floor(Math.random()*GIFTS.length)]}:null}
function hud(){$('tscore').textContent=S.score;$('tcars').textContent=S.body.length-1;$('tbest').textContent=best()}
function turn(d){if(!running)return;const lastD=S.queue.length?S.queue[S.queue.length-1]:S.dir;if(d===lastD||d===OPP[lastD]||S.queue.length>=2)return;S.queue.push(d)}
function tick(){
  if(S.queue.length)S.dir=S.queue.shift();
  const [dx,dy]=DIRS[S.dir],h=S.body[0],nx=h.x+dx,ny=h.y+dy;
  S.prev=S.body.map(p=>({...p}));
  const grow=S.gift&&nx===S.gift.x&&ny===S.gift.y;
  const bodyCheck=grow?S.body:S.body.slice(0,-1);
  if(nx<1||ny<1||nx>=COLS-1||ny>=ROWS-1||bodyCheck.some(p=>p.x===nx&&p.y===ny))return crash();
  const colors=S.body.map(p=>p.c);
  S.body.unshift({x:nx,y:ny,c:null});
  if(grow){colors.push(S.gift.c);S.body.forEach((p,i)=>p.c=i?colors[i]:null);S.prev.push({...S.prev[S.prev.length-1]});S.score+=10;S.pops.push({x:nx,y:ny,txt:'+10',c:'#2f9e5a',life:.9});placeGift();S.step=Math.max(.085,S.step-.006);
    if(!S.star&&Math.random()<.3){const f=free();if(f.length){S.star=f[Math.floor(Math.random()*f.length)];S.starT=6}}}
  else{S.body.pop();S.body.forEach((p,i)=>p.c=i?colors[i]:null)}
  if(S.star&&nx===S.star.x&&ny===S.star.y){S.score+=50;S.pops.push({x:nx,y:ny,txt:'Star! +50',c:'#c98b1c',life:1.1});S.star=null}
  if(S.body.length%2===0||Math.random()<.5)S.puffs.push({x:nx*CELL+CELL/2,y:ny*CELL,r:6,life:1});
  hud();
}
function crash(){running=false;S.over=true;const b=best(),nb=S.score>b;if(nb)ls.set('npav-train-best',S.score);hud();S.pops.push({x:S.body[0].x,y:S.body[0].y,txt:'Crash!',c:'#d63a35',life:1.2});
  setTimeout(()=>overlay(`<h3>${nb?'New best!':'Choo-choo… crash!'}</h3><p>Your train pulled <b>${S.body.length-1}</b> cars and scored <b>${S.score}</b> points.</p><button type="button" class="cbtn" data-go>Play again</button>`),700)}
/* ---------- drawing ---------- */
function bg(){cx.fillStyle='#f4f8fd';cx.fillRect(0,0,W,H);
  cx.strokeStyle='rgba(160,185,215,.25)';cx.lineWidth=1;for(let x=1;x<COLS;x++){cx.beginPath();cx.moveTo(x*CELL,0);cx.lineTo(x*CELL,H);cx.stroke()}for(let y=1;y<ROWS;y++){cx.beginPath();cx.moveTo(0,y*CELL);cx.lineTo(W,y*CELL);cx.stroke()}
  cx.fillStyle='#b07a3a';cx.strokeStyle='#5a3624';cx.lineWidth=2;
  for(let i=0;i<COLS;i++)[0,ROWS-1].forEach(y=>post(i,y));for(let j=1;j<ROWS-1;j++)[0,COLS-1].forEach(x=>post(x,j));
  cx.strokeStyle='#8a5a2a';cx.lineWidth=4;[[CELL/2,CELL/2,W-CELL/2,CELL/2],[CELL/2,H-CELL/2,W-CELL/2,H-CELL/2],[CELL/2,CELL/2,CELL/2,H-CELL/2],[W-CELL/2,CELL/2,W-CELL/2,H-CELL/2]].forEach(([a,b,c,d])=>{cx.beginPath();cx.moveTo(a,b);cx.lineTo(c,d);cx.stroke()})}
function post(i,j){const x=i*CELL+CELL/2,y=j*CELL+CELL/2;cx.fillStyle='#b07a3a';cx.fillRect(x-4,y-10,8,20);cx.strokeRect(x-4,y-10,8,20);cx.fillStyle='#fff';cx.fillRect(x-5,y-12,10,4)}
function gift(x,y,c,s=1){cx.save();cx.translate(x,y);cx.scale(s,s);cx.lineWidth=2;cx.strokeStyle='#2a1a10';cx.fillStyle=c[0];cx.fillRect(-10,-8,20,18);cx.strokeRect(-10,-8,20,18);cx.fillStyle=c[1];cx.fillRect(-3,-8,6,18);cx.fillRect(-10,-1,20,5);
  cx.beginPath();cx.ellipse(-5,-11,5,3.5,-.4,0,7);cx.ellipse(5,-11,5,3.5,.4,0,7);cx.fill();cx.stroke();cx.restore()}
function star(x,y,s){cx.save();cx.translate(x,y);cx.scale(s,s);cx.shadowColor='#ffd36b';cx.shadowBlur=12;cx.fillStyle='#f5c451';cx.strokeStyle='#8a5a10';cx.lineWidth=2;cx.beginPath();for(let k=0;k<10;k++){const r=k%2?6:14,t=-Math.PI/2+k*Math.PI/5;cx.lineTo(r*Math.cos(t),r*Math.sin(t))}cx.closePath();cx.fill();cx.shadowBlur=0;cx.stroke();cx.restore()}
const lerp=(a,b,t)=>a+(b-a)*t;
function segPos(i,t){const p=S.body[i],q=S.prev[i]||p;return [lerp(q.x,p.x,t)*CELL+CELL/2,lerp(q.y,p.y,t)*CELL+CELL/2]}
function angleOf(i){const a=S.body[i],b=S.body[i-1]||null;if(i===0){const [dx,dy]=DIRS[S.dir];return Math.atan2(dy,dx)}return Math.atan2(b.y-a.y,b.x-a.x)}
function drawTrain(t){
  cx.strokeStyle='#6b4a2a';cx.lineWidth=4;
  for(let i=S.body.length-1;i>=0;i--){const [x,y]=segPos(i,t),a=angleOf(i);cx.save();cx.translate(x,y);cx.rotate(a);cx.lineWidth=2.5;cx.strokeStyle='#2a1a10';
    cx.fillStyle='#2a2a30';[[-9,-13],[7,-13],[-9,9],[7,9]].forEach(([wx,wy])=>{cx.beginPath();cx.arc(wx,wy+2,4.5,0,7);cx.fill()});
    if(i===0){cx.fillStyle='#d63a35';cx.fillRect(-14,-11,24,22);cx.strokeRect(-14,-11,24,22);cx.fillStyle='#2a2a30';cx.fillRect(-14,-11,10,22);cx.strokeRect(-14,-11,10,22);
      cx.fillStyle='#ffd36b';cx.fillRect(-12,-6,6,12);cx.fillStyle='#2a2a30';cx.beginPath();cx.arc(4,0,6,0,7);cx.fill();cx.stroke();
      cx.fillStyle='#f5c451';cx.beginPath();cx.moveTo(10,-11);cx.lineTo(16,0);cx.lineTo(10,11);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#fff7c0';cx.beginPath();cx.arc(11,0,3,0,7);cx.fill()}
    else{cx.fillStyle='#2f7d52';cx.fillRect(-13,-10,25,20);cx.strokeRect(-13,-10,25,20);if(S.body[i].c){cx.rotate(-a);gift(0,1,S.body[i].c,.75)}}
    cx.restore()}
}
function frame(now){const dt=Math.min((now-last)/1000||0,.05);last=now;
  if(running){S.t+=dt;S.acc+=dt;while(S.acc>=S.step&&running){S.acc-=S.step;tick()}if(S.star){S.starT-=dt;if(S.starT<=0)S.star=null}}
  const t=running?Math.min(1,S.acc/S.step):1;
  bg();S.trees.forEach(()=>{});
  if(S.gift){const b=Math.sin(S.t*5)*2;gift(S.gift.x*CELL+CELL/2,S.gift.y*CELL+CELL/2+b,S.gift.c)}
  if(S.star)star(S.star.x*CELL+CELL/2,S.star.y*CELL+CELL/2,1+Math.sin(S.t*8)*.1*(S.starT<2?2:1));
  drawTrain(t);
  S.puffs=S.puffs.filter(p=>{p.y-=18*dt;p.r+=10*dt;p.life-=dt*.9;cx.globalAlpha=Math.max(0,p.life*.7);cx.fillStyle='#fff';cx.strokeStyle='#c6d6ea';cx.lineWidth=1.5;cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill();cx.stroke();cx.globalAlpha=1;return p.life>0});
  S.pops=S.pops.filter(p=>{p.life-=dt;cx.globalAlpha=Math.max(p.life,0);cx.font='700 20px Fredoka,sans-serif';cx.textAlign='center';cx.lineWidth=5;cx.strokeStyle='#fff';const y=p.y*CELL-6-(1-p.life)*30;cx.strokeText(p.txt,p.x*CELL+CELL/2,y);cx.fillStyle=p.c;cx.fillText(p.txt,p.x*CELL+CELL/2,y);cx.globalAlpha=1;return p.life>0});
  raf=requestAnimationFrame(frame)}
function overlay(html){const o=$('tover');o.innerHTML=html?`<div class="ccard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus()}
function start(){reset();running=true;overlay('');cv.focus()}
function intro(){overlay(`<h3>Toy Train</h3><p>Pick up presents to add cars to your train.</p><p class="small">Grab gold stars for 50 points before they vanish. Don't hit the fence or your own train!</p><button type="button" class="cbtn" data-go>All aboard!</button>`)}
$('tover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
addEventListener('keydown',e=>{if(!shell.classList.contains('on'))return;const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right'}[e.key];if(m&&running){e.preventDefault();turn(m)}});
shell.querySelector('.tpad').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-d]');if(b){e.preventDefault();turn(b.dataset.d)}});
let sw=null;cv.addEventListener('pointerdown',e=>{sw={x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.max(Math.abs(dx),Math.abs(dy))>22){turn(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));sw={x:e.clientX,y:e.clientY}}});
cv.addEventListener('pointerup',()=>sw=null);cv.style.touchAction='none';cv.tabIndex=0;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;overlay(`<h3>Paused</h3><button type="button" class="cbtn" data-resume>Keep chugging</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.train={_state:()=>S,_turn:turn,open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
