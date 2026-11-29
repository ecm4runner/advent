/* ===== Pack the Sleigh (Sleigh Hangar, Day 24) — falling-block puzzle with presents ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const C=10,RW=18,CS=30,BW=C*CS,BH=RW*CS;
const MODES={easy:{label:'Easy',g0:.9,gmin:.35,step:.05,ghost:true},hard:{label:'Hard',g0:.6,gmin:.09,step:.055,ghost:false}};
const P={I:{c:'#2bb3b1',r:'#fff6c7',s:[[0,1],[1,1],[2,1],[3,1]]},O:{c:'#f5c451',r:'#d63a35',s:[[1,0],[2,0],[1,1],[2,1]]},T:{c:'#8a5cd6',r:'#f5c451',s:[[1,0],[0,1],[1,1],[2,1]]},
  S:{c:'#2f9e5a',r:'#f5c451',s:[[1,0],[2,0],[0,1],[1,1]]},Z:{c:'#d63a35',r:'#fff6c7',s:[[0,0],[1,0],[1,1],[2,1]]},J:{c:'#2f6ad0',r:'#f5c451',s:[[0,0],[0,1],[1,1],[2,1]]},L:{c:'#f08a24',r:'#fff6c7',s:[[2,0],[0,1],[1,1],[2,1]]}};
const shell=N.shopShell('packsleigh','Sleigh Hangar','Pack the Sleigh','packgame');
shell.querySelector('.sbody').innerHTML=`<div class="kwrap">
  <div class="xseg" role="group" aria-label="Difficulty">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-km="${k}">${m.label}</button>`).join('')}</div>
  <div class="kmain">
   <div class="kboard"><div class="krails"><canvas id="kcanvas" width="${BW}" height="${BH}" aria-label="Sleigh cargo area. Arrow keys move, up arrow turns, space drops."></canvas><div class="kover" id="kover"></div></div>
    <svg class="ksleigh" viewBox="0 0 340 70" aria-hidden="true"><path d="M10 8H330Q336 8 334 16L322 46Q318 56 306 56H40Q20 56 14 40Z" fill="#b8262b" stroke="#2a1a10" stroke-width="4"/><path d="M30 20H310" stroke="#f5c451" stroke-width="5" stroke-dasharray="2 14" stroke-linecap="round"/><path d="M20 64H300Q330 64 334 46" fill="none" stroke="#c9a227" stroke-width="5" stroke-linecap="round"/></svg></div>
   <aside class="kside" aria-live="polite">
    <div class="kbox"><span>Next</span><canvas id="knext" width="120" height="150"></canvas></div>
    <div class="kstat"><span>Score</span><b id="kscore">0</b></div><div class="kstat"><span>Rows</span><b id="klines">0</b></div><div class="kstat"><span>Level</span><b id="klevel">1</b></div><div class="kstat"><span>Best</span><b id="kbest">0</b></div>
   </aside>
  </div>
  <div class="kctl" aria-label="Controls"><button type="button" class="kb" data-k="left" aria-label="Move left">◀</button><button type="button" class="kb" data-k="rot" aria-label="Turn">⟳</button><button type="button" class="kb" data-k="right" aria-label="Move right">▶</button><button type="button" class="kb" data-k="down" aria-label="Move down">▼</button><button type="button" class="kb drop" data-k="drop" aria-label="Drop">Drop</button></div>
  <p class="khelp">Fill a whole row to pack it onto the sleigh. Keys: ← → move, ↑ turn, ↓ down, space drops. Tap the sleigh to turn.</p>
</div>`;
const cv=$('kcanvas'),nv=$('knext');let cx=cv.getContext('2d'),nx=nv.getContext('2d'),S,raf=0,last=0,running=false,mode=ls.get('npav-pack-mode','easy');
const M=()=>MODES[mode],best=()=>ls.get('npav-pack-best-'+mode,0);
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=BW*d;cv.height=BH*d;cx.setTransform(d,0,0,d,0,0);nv.width=120*d;nv.height=150*d;nx.setTransform(d,0,0,d,0,0)}
function bag(){const b=Object.keys(P);for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function reset(){S={grid:Array.from({length:RW},()=>Array(C).fill(null)),q:[...bag(),...bag()],cur:null,score:0,lines:0,level:1,fall:0,lock:0,locks:0,clearing:null,id:0,over:false};spawn();hud()}
function spawn(){if(S.q.length<8)S.q.push(...bag());const k=S.q.shift();S.id++;S.cur={k,cells:P[k].s.map(([x,y])=>[x,y]),x:k==='O'?3:3,y:0,id:S.id};
  if(!fits(S.cur.cells,S.cur.x,S.cur.y))end();drawNext()}
function fits(cells,x,y){return cells.every(([a,b])=>{const c=a+x,r=b+y;return c>=0&&c<C&&r<RW&&(r<0||!S.grid[r][c])})}
function rotated(cells,k){if(k==='O')return cells;const n=k==='I'?4:3;return cells.map(([x,y])=>[n-1-y,x])}
function move(dx,dy){const p=S.cur;if(fits(p.cells,p.x+dx,p.y+dy)){p.x+=dx;p.y+=dy;if(dx&&onGround()&&S.locks<15){S.lock=0;S.locks++}return true}return false}
function rotate(){const p=S.cur,r=rotated(p.cells,p.k);for(const[dx,dy]of[[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]])if(fits(r,p.x+dx,p.y+dy)){p.cells=r;p.x+=dx;p.y+=dy;if(onGround()&&S.locks<15){S.lock=0;S.locks++}return}}
const onGround=()=>!fits(S.cur.cells,S.cur.x,S.cur.y+1);
function ghostY(){let y=S.cur.y;while(fits(S.cur.cells,S.cur.x,y+1))y++;return y}
function lockPiece(){const p=S.cur,top=Math.min(...p.cells.map(c=>c[1]));let bowDone=false;
  for(const[a,b]of p.cells){const r=b+p.y,c=a+p.x;if(r<0){end();return}S.grid[r][c]={k:p.k,id:p.id,bow:!bowDone&&b===top&&(bowDone=true)}}
  const full=[];S.grid.forEach((row,r)=>{if(row.every(Boolean))full.push(r)});
  if(full.length){S.clearing={rows:full,t:0};S.cur=null}else{S.cur=null;spawn()}S.fall=0;S.lock=0;S.locks=0}
function finishClear(){const rows=S.clearing.rows,n=rows.length;S.grid=S.grid.filter((_,r)=>!rows.includes(r));while(S.grid.length<RW)S.grid.unshift(Array(C).fill(null));
  S.score+=[0,100,300,500,800][n]*S.level;S.lines+=n;S.level=1+Math.floor(S.lines/10);S.clearing=null;
  S.msg={t:n===4?'Four rows! Ho ho ho!':n===3?'Super packing!':n===2?'Two rows!':'Packed!',l:1.3,big:n>=3};spawn();hud()}
function hud(){$('kscore').textContent=S.score;$('klines').textContent=S.lines;$('klevel').textContent=S.level;$('kbest').textContent=best();
  shell.querySelectorAll('[data-km]').forEach(b=>b.classList.toggle('on',b.dataset.km===mode))}
/* ---------- drawing ---------- */
function present(g,x,y,s,k,bow,alpha){const p=P[k];g.globalAlpha=alpha==null?1:alpha;
  g.fillStyle=p.c;g.beginPath();g.roundRect(x+1,y+1,s-2,s-2,s*.16);g.fill();
  g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+3,y+3,s-6,s*.22);
  g.fillStyle=p.r;g.fillRect(x+s*.42,y+1,s*.16,s-2);g.fillRect(x+1,y+s*.42,s-2,s*.16);
  g.strokeStyle='rgba(0,0,0,.28)';g.lineWidth=1.5;g.beginPath();g.roundRect(x+1,y+1,s-2,s-2,s*.16);g.stroke();
  if(bow){g.fillStyle=p.r;g.strokeStyle='rgba(0,0,0,.3)';g.lineWidth=1;[-1,1].forEach(d=>{g.beginPath();g.ellipse(x+s/2+d*s*.17,y+s*.3,s*.17,s*.11,d*.5,0,7);g.fill();g.stroke()});g.beginPath();g.arc(x+s/2,y+s*.36,s*.08,0,7);g.fill()}
  g.globalAlpha=1}
function draw(){
  const g=cx;g.fillStyle='#4a2f1e';g.fillRect(0,0,BW,BH);
  for(let c=0;c<C;c++){g.fillStyle=c%2?'#5a3a24':'#523420';g.fillRect(c*CS,0,CS,BH)}
  g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;for(let r=1;r<RW;r++){g.beginPath();g.moveTo(0,r*CS);g.lineTo(BW,r*CS);g.stroke()}
  S.grid.forEach((row,r)=>row.forEach((v,c)=>{if(v)present(g,c*CS,r*CS,CS,v.k,v.bow)}));
  if(S.clearing){const a=Math.sin(S.clearing.t*20)*.3+.6;g.fillStyle=`rgba(255,250,220,${a})`;S.clearing.rows.forEach(r=>g.fillRect(0,r*CS,BW,CS))}
  if(S.cur){const p=S.cur,top=Math.min(...p.cells.map(c=>c[1]));
    if(M().ghost){const gy=ghostY();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;g.setLineDash([5,4]);p.cells.forEach(([a,b])=>{if(b+gy>=0){g.beginPath();g.roundRect((a+p.x)*CS+3,(b+gy)*CS+3,CS-6,CS-6,5);g.stroke()}});g.setLineDash([])}
    let bowDone=false;p.cells.forEach(([a,b])=>{if(b+p.y>=0)present(g,(a+p.x)*CS,(b+p.y)*CS,CS,p.k,!bowDone&&b===top&&(bowDone=true))})}
  if(S.msg){g.globalAlpha=Math.min(1,S.msg.l*2);let fs=S.msg.big?40:32;g.font=`700 ${fs}px 'Mountains of Christmas',cursive`;const mw=g.measureText(S.msg.t).width;if(mw>BW-24){fs=Math.floor(fs*(BW-24)/mw);g.font=`700 ${fs}px 'Mountains of Christmas',cursive`}g.textAlign='center';g.lineWidth=6;g.strokeStyle='#2a1a10';g.strokeText(S.msg.t,BW/2,BH*.4);g.fillStyle='#ffd95a';g.fillText(S.msg.t,BW/2,BH*.4);g.globalAlpha=1}}
function drawNext(){nx.clearRect(0,0,120,150);const k=S.q[0],cells=P[k].s,xs=cells.map(c=>c[0]),ys=cells.map(c=>c[1]),w=Math.max(...xs)-Math.min(...xs)+1,h=Math.max(...ys)-Math.min(...ys)+1,s=24;
  const ox=(120-w*s)/2-Math.min(...xs)*s,oy=(150-h*s)/2-Math.min(...ys)*s,top=Math.min(...ys);let bd=false;cells.forEach(([a,b])=>present(nx,ox+a*s,oy+b*s,s,k,!bd&&b===top&&(bd=true)))}
/* ---------- loop ---------- */
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  if(running){if(S.clearing){S.clearing.t+=dt;if(S.clearing.t>.32)finishClear()}
    else if(S.cur){const m=M(),grav=Math.max(m.gmin,m.g0-(S.level-1)*m.step);
      if(onGround()){S.lock+=dt;if(S.lock>.5)lockPiece()}else{S.fall+=dt;if(S.fall>=grav){S.fall=0;move(0,1)}}}
    if(S.msg){S.msg.l-=dt;if(S.msg.l<=0)S.msg=null}}
  draw();raf=requestAnimationFrame(frame)}
function act(k){if(!running||!S.cur||S.clearing)return;
  if(k==='left')move(-1,0);else if(k==='right')move(1,0);else if(k==='rot')rotate();
  else if(k==='down'){if(move(0,1)){S.score+=1;S.fall=0;hud()}}
  else if(k==='drop'){let n=0;while(move(0,1))n++;S.score+=n*2;hud();lockPiece()}}
function overlay(html){const o=$('kover');o.innerHTML=html?`<div class="kcard">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus({preventScroll:true})}
function intro(){overlay(`<h3>Pack the Sleigh!</h3><p>Santa needs every present packed tight. Fill a whole row and it gets loaded onto the sleigh.</p><p class="ksm">${M().label}${M().ghost?' · a dotted outline shows where each present will land':' · faster, and no landing outline'}</p><button type="button" class="kbtn" data-go>Start packing</button>`)}
function start(){reset();running=true;overlay('');last=performance.now()}
function end(){running=false;S.over=true;const b=best(),nb=S.score>b;if(nb)ls.set('npav-pack-best-'+mode,S.score);hud();
  setTimeout(()=>overlay(`<h3>${nb?'New best!':'The sleigh is full!'}</h3><p class="kbig">${S.score} <small>points</small></p><p>${S.lines} row${S.lines===1?'':'s'} packed · level ${S.level}</p><button type="button" class="kbtn" data-go>Pack again</button>`),400)}
$('kover').addEventListener('click',e=>{if(e.target.closest('[data-go]'))start();if(e.target.closest('[data-resume]')){running=true;overlay('');last=performance.now()}});
/* buttons with hold-to-repeat for moves */
shell.querySelectorAll('.kb').forEach(b=>{let tm=0,iv=0;const k=b.dataset.k,stop=()=>{clearTimeout(tm);clearInterval(iv)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();act(k);if(k==='left'||k==='right'||k==='down')tm=setTimeout(()=>iv=setInterval(()=>act(k),k==='down'?45:75),220)});
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,stop));
  b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();act(k)}})});
let tp=null;cv.addEventListener('pointerdown',e=>{tp={x:e.clientX,y:e.clientY,t:performance.now()}});
cv.addEventListener('pointerup',e=>{if(!tp)return;const dx=e.clientX-tp.x,dy=e.clientY-tp.y,r=cv.getBoundingClientRect(),cs=r.width/C;tp=null;
  if(Math.abs(dx)<10&&Math.abs(dy)<10)act('rot');else if(dy>60&&Math.abs(dy)>Math.abs(dx)*1.5)act('drop');else if(Math.abs(dx)>Math.abs(dy)){const n=Math.round(dx/cs);for(let i=0;i<Math.abs(n);i++)act(n<0?'left':'right')}});
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||!running)return;if(e.target.closest&&e.target.closest('button'))return;
  const m={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rot',ArrowDown:'down',' ':'drop',x:'rot',X:'rot'}[e.key];if(m){e.preventDefault();if(e.repeat&&(m==='drop'||m==='rot'))return;act(m)}});
shell.querySelectorAll('[data-km]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.km;ls.set('npav-pack-mode',mode);running=false;reset();intro()}));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running){running=false;overlay(`<h3>Paused</h3><button type="button" class="kbtn" data-resume>Keep packing</button>`)}});
new MutationObserver(()=>{if(!shell.classList.contains('on')){running=false;cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.packsleigh={_S:()=>S,_act:act,open(){N.showShop(shell);fit();reset();running=false;intro();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
