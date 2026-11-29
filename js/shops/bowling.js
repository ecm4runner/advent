/* ===== Santa Bowling (Naughty & Nice Office, Day 22) ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const W=480,H=640,LW=1.06,L=18.3,BR=.11,PR=.06,SF=.4,K=330,YH=200,Y0=620;
const MODES={easy:{label:'Easy (bumpers)',bump:true,swing:1.6,arc:.075},hard:{label:'Hard (gutters)',bump:false,swing:2.6,arc:.095}};
const PIN0=(()=>{const a=[],s=.305;for(let r=0;r<4;r++)for(let i=0;i<=r;i++)a.push([(i-r/2)*s,L-1.2+r*s*.866]);return a})();
const shell=N.shopShell('bowling','Naughty & Nice Office','Santa Bowling','bowlgame');
shell.querySelector('.sbody').innerHTML=`<div class="bwrap">
  <div class="xseg" role="group" aria-label="Difficulty">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-bwm="${k}">${m.label}</button>`).join('')}</div>
  <div class="bcard" id="bcard" aria-label="Score card"></div>
  <div class="bstage"><canvas id="bcanvas" width="${W}" height="${H}" aria-label="Bowling lane. Swipe up to roll the ball, or press Roll."></canvas><div class="bover" id="bover"></div></div>
  <div class="bctl"><button type="button" class="tb" id="bleft" aria-label="Move left">◀</button><button type="button" class="bbtn" id="broll">Roll!</button><button type="button" class="tb" id="bright" aria-label="Move right">▶</button></div>
  <p class="bhelp" id="bhelp">Swipe up on the lane to roll. Or press <b>Roll!</b> once to start the arrow swinging, and again to let go.</p>
</div>`;
const cv=$('bcanvas');let cx=cv.getContext('2d'),S,raf=0,last=0,mode=ls.get('npav-bowl-mode','easy');
const M=()=>MODES[mode],best=()=>ls.get('npav-bowl-best-'+mode,0),FRAMES=5;
function fit(){const d=Math.min(window.devicePixelRatio||1,2);cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
function newGame(){S={frames:[],fi:0,roll:0,phase:'aim',bx:0,ang:0,swingT:0,camZ:0,msg:null,pins:[],ball:null,t:0,flakes:Array.from({length:30},()=>({x:Math.random()*W,y:Math.random()*YH,r:Math.random()*1.8+.6,v:Math.random()*14+8}))};
  for(let i=0;i<FRAMES;i++)S.frames.push([]);setPins();card();overlay('')}
function setPins(){S.pins=PIN0.map(([x,z])=>({x,z,vx:0,vz:0,down:false,fall:0,fdir:1,gone:false}))}
/* ---------- scoring ---------- */
function score(){const rolls=S.frames.flat(),tot=[];let i=0,sum=0;
  for(let f=0;f<FRAMES;f++){const fr=S.frames[f];if(!fr.length)break;
    if(f<FRAMES-1){if(fr[0]===10){if(rolls.length<i+3)break;sum+=10+rolls[i+1]+rolls[i+2];i+=1}
      else{if(fr.length<2)break;if(fr[0]+fr[1]===10){if(rolls.length<i+3)break;sum+=10+rolls[i+2]}else sum+=fr[0]+fr[1];i+=2}}
    else{const need=(fr[0]===10||fr[0]+(fr[1]||0)===10)?3:2;if(fr.length<need)break;sum+=fr.reduce((a,b)=>a+b,0);i+=fr.length}
    tot.push(sum)}
  return tot}
function marks(fr,f){const sym=v=>v===0?'–':String(v);
  if(f<FRAMES-1){if(fr[0]===10)return['X'];const o=fr.length?[sym(fr[0])]:[];if(fr.length>1)o.push(fr[0]+fr[1]===10?'/':sym(fr[1]));return o}
  const o=[];let fresh=true,prev=0;for(const v of fr){if(fresh&&v===10)o.push('X');else if(!fresh&&prev+v===10){o.push('/');fresh=true;continue}else if(fresh){o.push(sym(v));fresh=false;prev=v;continue}else{o.push(sym(v));fresh=true;continue}}
  return o}
function card(){const tot=score();
  $('bcard').innerHTML=S.frames.map((fr,f)=>`<div class="bfr${f===S.fi&&S.phase!=='over'?' cur':''}"><span class="bfn">${f+1}</span><span class="brl">${(marks(fr,f).join(' ')||'&nbsp;')}</span><b>${tot[f]!=null?tot[f]:'&nbsp;'}</b></div>`).join('')+`<div class="bfr tot"><span class="bfn">Best</span><span class="brl">${best()}</span><b>${tot.length?tot[tot.length-1]:0}</b></div>`;
  shell.querySelectorAll('[data-bwm]').forEach(b=>b.classList.toggle('on',b.dataset.bwm===mode))}
/* ---------- projection & drawing ---------- */
function P(x,z){const D=L+.9-S.camZ,d=z-S.camZ;if(d<-1)return null;const u=d/D,s=1-(1-SF)*u;return[W/2+x*K*s,Y0-(Y0-YH)*u,s]}
function quad(a,b,c,d,fill){const p=[a,b,c,d].map(q=>P(...q));if(p.some(q=>!q))return;cx.fillStyle=fill;cx.beginPath();cx.moveTo(p[0][0],p[0][1]);p.slice(1).forEach(q=>cx.lineTo(q[0],q[1]));cx.closePath();cx.fill()}
function scene(){
  const g=cx.createLinearGradient(0,0,0,YH+20);g.addColorStop(0,'#3a1d4a');g.addColorStop(1,'#6a2f4a');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  // back wall with garland and sign
  const zb=L+.9,tl=P(-LW/2-1.4,zb),tr=P(LW/2+1.4,zb);
  if(tl){const s=tl[2],top=tl[1]-1.25*K*s;cx.fillStyle='#2a1430';cx.fillRect(tl[0],top,tr[0]-tl[0],tl[1]-top);
    cx.fillStyle='#14080f';const pl=P(-LW/2-.15,zb),pr=P(LW/2+.15,zb);cx.fillRect(pl[0],pl[1]-.55*K*s,pr[0]-pl[0],.55*K*s);
    cx.fillStyle='#f5c451';cx.font=`700 ${Math.round(26*s*2)}px 'Mountains of Christmas',cursive`;cx.textAlign='center';cx.fillText('Naughty & Nice Lanes',W/2,top+52*s*2);
    cx.strokeStyle='#2f9e5a';cx.lineWidth=10*s*2;cx.beginPath();for(let i=0;i<=8;i++){const x=tl[0]+(tr[0]-tl[0])*i/8,y=top+8*s*2+Math.sin(i*Math.PI)*0;i?cx.quadraticCurveTo(x-(tr[0]-tl[0])/16,y+16*s*2,x,y):cx.moveTo(x,y)}cx.stroke();
    ['#d63a35','#f5c451','#4ea4ff','#ff8bc4'].forEach((c,i)=>{for(let k=i;k<16;k+=4){cx.fillStyle=c;cx.beginPath();cx.arc(tl[0]+(tr[0]-tl[0])*(k+.5)/16,top+16*s*2,4*s*2,0,7);cx.fill()}})}
  const z0=S.camZ-.5;
  quad([-LW/2-1.4,z0],[LW/2+1.4,z0],[LW/2+1.4,zb],[-LW/2-1.4,zb],'#4a2a3a');
  quad([-LW/2-.14,z0],[LW/2+.14,z0],[LW/2+.14,zb],[-LW/2-.14,zb],M().bump?'#d63a35':'#2a2a3a');
  quad([-LW/2,z0],[LW/2,z0],[LW/2,zb-.1],[-LW/2,zb-.1],'#e8b97a');
  cx.strokeStyle='rgba(150,95,40,.35)';cx.lineWidth=1;for(let i=1;i<10;i++){const x=-LW/2+LW*i/10,a=P(x,Math.max(z0,S.camZ-.4)),b=P(x,zb-.1);if(a&&b){cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}}
  if(M().bump){quad([-LW/2-.14,z0],[-LW/2,z0],[-LW/2,zb],[-LW/2-.14,zb],'#f4f4f4');quad([LW/2,z0],[LW/2+.14,z0],[LW/2+.14,zb],[LW/2,zb],'#f4f4f4');
    cx.fillStyle='#d63a35';for(let z=Math.ceil(z0);z<zb;z+=.6){[-1,1].forEach(d=>{const a=P(d*(LW/2+.07),z),b=P(d*(LW/2+.07),z+.3);if(a&&b){cx.strokeStyle='#d63a35';cx.lineWidth=Math.max(2,10*a[2]);cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]);cx.stroke()}})}}
  // foul line, arrows (as little trees)
  const f1=P(-LW/2,0),f2=P(LW/2,0);if(f1){cx.strokeStyle='#b8262b';cx.lineWidth=4*f1[2];cx.beginPath();cx.moveTo(f1[0],f1[1]);cx.lineTo(f2[0],f2[1]);cx.stroke()}
  for(let i=-3;i<=3;i++){const z=4.6+Math.abs(i)*.3,a=P(i*LW/8,z);if(!a)continue;const s=a[2];cx.fillStyle='#2f9e5a';cx.beginPath();cx.moveTo(a[0],a[1]-14*s);cx.lineTo(a[0]-6*s,a[1]+4*s);cx.lineTo(a[0]+6*s,a[1]+4*s);cx.fill()}
}
function pinShape(h){const w=h*.36;cx.beginPath();cx.moveTo(-w*.32,0);cx.bezierCurveTo(-w*.55,-h*.18,-w*.55,-h*.42,-w*.2,-h*.6);cx.bezierCurveTo(-w*.1,-h*.66,-w*.32,-h*.78,-w*.25,-h*.88);cx.bezierCurveTo(-w*.2,-h*1.02,w*.2,-h*1.02,w*.25,-h*.88);cx.bezierCurveTo(w*.32,-h*.78,w*.1,-h*.66,w*.2,-h*.6);cx.bezierCurveTo(w*.55,-h*.42,w*.55,-h*.18,w*.32,0);cx.closePath()}
function pin(p){const q=P(p.x,p.z);if(!q)return;const[sx,sy,s]=q,h=.3*K*s;
  cx.fillStyle='rgba(60,30,10,.25)';cx.beginPath();cx.ellipse(sx,sy,PR*K*s*1.2,PR*K*s*.45,0,0,7);cx.fill();
  cx.save();cx.translate(sx,sy);cx.rotate(p.fall*p.fdir*Math.PI/2*.92);
  pinShape(h);cx.fillStyle='#fdfdfd';cx.fill();cx.strokeStyle='#7a8aa0';cx.lineWidth=Math.max(1,2*s);cx.stroke();
  cx.fillStyle='#d63a35';cx.fillRect(-h*.09,-h*.66,h*.18,h*.06);
  cx.fillStyle='#2a1a10';[-1,1].forEach(d=>{cx.beginPath();cx.arc(d*h*.045,-h*.9,Math.max(.8,h*.018),0,7);cx.fill()});
  cx.fillStyle='#f08a24';cx.beginPath();cx.moveTo(0,-h*.87);cx.lineTo(h*.08,-h*.85);cx.lineTo(0,-h*.83);cx.fill();
  cx.restore()}
function ballDraw(b){const q=P(b.x,b.z);if(!q)return;const[sx,sy,s]=q,r=BR*K*s;let y=sy-r;if(b.gutter&&!M().bump)y+=r*.5;
  cx.fillStyle='rgba(60,30,10,.3)';cx.beginPath();cx.ellipse(sx,sy,r*1.05,r*.35,0,0,7);cx.fill();
  cx.save();cx.beginPath();cx.arc(sx,y,r,0,7);cx.clip();cx.fillStyle='#d63a35';cx.fillRect(sx-r,y-r,2*r,2*r);
  const sp=((b.spin||0)%1+1)%1,by=y-r+sp*2.6*r-r*.3;
  cx.fillStyle='#fff';cx.fillRect(sx-r,by-r*.55,2*r,r*.38);cx.fillStyle='#2a1a10';cx.fillRect(sx-r,by,2*r,r*.3);cx.fillStyle='#f5c451';cx.fillRect(sx-r*.22,by-r*.02,r*.44,r*.34);cx.fillStyle='#2a1a10';cx.fillRect(sx-r*.1,by+r*.06,r*.2,r*.18);
  cx.restore();cx.strokeStyle='#5a1010';cx.lineWidth=Math.max(1.5,2.5*s);cx.beginPath();cx.arc(sx,y,r,0,7);cx.stroke();
  cx.fillStyle='rgba(255,255,255,.5)';cx.beginPath();cx.arc(sx-r*.4,y-r*.4,r*.22,0,7);cx.fill()}
function draw(){
  scene();
  const items=S.pins.filter(p=>!p.gone).map(p=>({z:p.z,f:()=>pin(p)}));
  const b=S.ball||{x:S.bx,z:.25,spin:.45};items.push({z:b.z-.01,f:()=>ballDraw(b)});
  items.sort((a,c)=>c.z-a.z).forEach(i=>i.f());
  if(S.phase==='aim'||S.phase==='swing'){const a=S.phase==='swing'?S.ang:0,p0=P(S.bx,.6),p1=P(S.bx+Math.sin(a)*7,.6+Math.cos(a)*7);
    if(p0&&p1){cx.strokeStyle=S.phase==='swing'?'#f5c451':'rgba(255,255,255,.6)';cx.setLineDash([10,10]);cx.lineWidth=5;cx.beginPath();cx.moveTo(p0[0],p0[1]);cx.lineTo(p1[0],p1[1]);cx.stroke();cx.setLineDash([]);
      cx.fillStyle=cx.strokeStyle;cx.beginPath();const ang=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);cx.moveTo(p1[0]+Math.cos(ang)*14,p1[1]+Math.sin(ang)*14);cx.lineTo(p1[0]+Math.cos(ang+2.4)*14,p1[1]+Math.sin(ang+2.4)*14);cx.lineTo(p1[0]+Math.cos(ang-2.4)*14,p1[1]+Math.sin(ang-2.4)*14);cx.fill()}}
  cx.fillStyle='rgba(255,255,255,.8)';S.flakes.forEach(f=>{cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill()});
  if(S.msg){const m=S.msg,a=Math.min(1,m.life*2);cx.globalAlpha=a;cx.textAlign='center';cx.font=`700 ${m.big?64:40}px 'Mountains of Christmas',cursive`;cx.lineWidth=8;cx.strokeStyle='#3a1d4a';cx.strokeText(m.txt,W/2,400);cx.fillStyle=m.c;cx.fillText(m.txt,W/2,400);
    if(m.sub){cx.font='600 22px Fredoka,sans-serif';cx.lineWidth=6;cx.strokeText(m.sub,W/2,440);cx.fillStyle='#fff';cx.fillText(m.sub,W/2,440)}cx.globalAlpha=1}
}
/* ---------- physics ---------- */
function collide(a,b,ra,rb,ma,mb){const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),min=ra+rb;if(d>=min||d===0)return false;
  const nx=dx/d,nz=dz/d,ov=min-d,t=ma+mb;a.x-=nx*ov*mb/t;a.z-=nz*ov*mb/t;b.x+=nx*ov*ma/t;b.z+=nz*ov*ma/t;
  const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(rv>0)return true;const j=-(1+.75)*rv/(1/ma+1/mb);
  a.vx-=j*nx/ma;a.vz-=j*nz/ma;b.vx+=j*nx/mb;b.vz+=j*nz/mb;return true}
function knock(p,from){if(p.down)return;p.down=true;const sp=Math.hypot(p.vx,p.vz);p.fdir=(p.vx>=0?1:-1);if(Math.abs(p.vx)<.15*sp)p.fdir=from&&from.x>p.x?-1:1}
function step(dt){
  const b=S.ball,bump=M().bump;
  if(b&&!b.done){b.x+=b.vx*dt;b.z+=b.vz*dt;b.vz=Math.max(0,b.vz-.12*dt);b.spin+=b.vz*dt*1.4;
    if(!b.gutter){if(bump){if(Math.abs(b.x)>LW/2-BR){b.x=Math.sign(b.x)*(LW/2-BR);b.vx=-b.vx*.55}}
      else if(Math.abs(b.x)>LW/2-BR*.3&&b.z<L-1.4){b.gutter=true;b.vx=0;b.x=Math.sign(b.x)*(LW/2+.07)}}
    if(!b.gutter)S.pins.forEach(p=>{if(!p.gone&&collide(b,p,BR,p.down?PR*1.6:PR,7,1.5))knock(p,b)});
    if(b.z>L+.8||b.vz<.05)b.done=true}
  for(const p of S.pins){if(p.gone)continue;p.x+=p.vx*dt;p.z+=p.vz*dt;const sp=Math.hypot(p.vx,p.vz);if(sp>0){const f=Math.max(0,sp-2.2*dt)/sp;p.vx*=f;p.vz*=f}
    if(sp>.22)knock(p);if(p.down)p.fall=Math.min(1,p.fall+dt*4);
    if(Math.abs(p.x)>LW/2+.05){p.down=true;p.gone=true}if(p.z>L+.6){p.down=true;p.gone=true}}
  for(let i=0;i<S.pins.length;i++)for(let j=i+1;j<S.pins.length;j++){const a=S.pins[i],c=S.pins[j];if(a.gone||c.gone)continue;
    if(collide(a,c,a.down?PR*2:PR,c.down?PR*2:PR,1.5,1.5)){const sa=Math.hypot(a.vx,a.vz),sc=Math.hypot(c.vx,c.vz);if(sa>.15||a.down&&sa>.05)knock(c,a);if(sc>.15||c.down&&sc>.05)knock(a,c)}}
}
/* ---------- game flow ---------- */
function roll(ang,speed){if(S.phase!=='aim'&&S.phase!=='swing')return;S.phase='roll';S.t=0;S.standing=S.pins.filter(p=>!p.down).length;
  S.ball={x:S.bx,z:.25,vx:Math.sin(ang)*speed,vz:Math.cos(ang)*speed,spin:.45,gutter:false,done:false};$('broll').disabled=true}
function settle(){
  const before=S.standing,downNow=S.pins.filter(p=>p.down).length,knocked=downNow-(10-before),fr=S.frames[S.fi];fr.push(knocked);
  const last=S.fi===FRAMES-1,r=fr.length;let msg=null,reset=false,next=false;
  const all=S.pins.every(p=>p.down);
  if(before===10&&knocked===10)msg={txt:'STRIKE!',c:'#f5c451',big:true,sub:'Ho ho ho!'};
  else if(all)msg={txt:'Spare!',c:'#7fe3a0',big:true,sub:'Nice and tidy!'};
  else if(S.ball.gutter&&knocked===0)msg={txt:'Gutter ball',c:'#fff',sub:'Oops! Try again'};
  else msg={txt:knocked+' pin'+(knocked===1?'':'s'),c:'#fff'};
  if(!last){if(all||r===2)next=true}
  else{const need=(fr[0]===10||fr[0]+(fr[1]||0)===10)?3:2;if(r>=need)next=true;else if(all)reset=true}
  S.msg={...msg,life:1.6};card();
  setTimeout(()=>{if(next){S.fi++;if(S.fi>=FRAMES)return over();setPins()}else if(reset)setPins();else S.pins.forEach(p=>{if(p.down)p.gone=true});
    S.ball=null;S.phase='aim';S.camZ=0;$('broll').disabled=false;$('broll').textContent='Roll!';card()},1500)}
function over(){S.phase='over';const tot=score(),fin=tot[tot.length-1]||0,b=best(),nb=fin>b;if(nb)ls.set('npav-bowl-best-'+mode,fin);card();
  const strikes=S.frames.flat().filter((v,i,a)=>v===10).length;
  overlay(`<h3>${nb?'New best!':'Game over!'}</h3><p class="bbig">${fin} <small>points</small></p><p>${strikes?`${strikes} strike${strikes>1?'s':''}! `:''}A perfect game would be 150.</p><button type="button" class="bbtn" data-again>Bowl again</button>`)}
function overlay(html){const o=$('bover');o.innerHTML=html?`<div class="bcardx">${html}</div>`:'';o.hidden=!html;const b=o.querySelector('button');if(b)b.focus({preventScroll:true})}
function frame(t){const dt=Math.min(.05,(t-last)/1000);last=t;
  S.flakes.forEach(f=>{f.y+=f.v*dt;if(f.y>YH){f.y=-3;f.x=Math.random()*W}});
  if(S.phase==='swing'){S.swingT+=dt*M().swing;S.ang=Math.sin(S.swingT)*M().arc*2}
  if(S.phase==='roll'){S.t+=dt;for(let k=0;k<6;k++)step(dt/6);
    const b=S.ball,target=Math.min(L-4.6,Math.max(0,b.z-1.5));S.camZ+=(target-S.camZ)*Math.min(1,dt*3);
    const moving=S.pins.some(p=>!p.gone&&Math.hypot(p.vx,p.vz)>.05);if((b.done&&!moving&&S.t>1)||S.t>7){S.phase='settle';settle()}}
  if(S.msg){S.msg.life-=dt;if(S.msg.life<=0)S.msg=null}
  draw();raf=requestAnimationFrame(frame)}
/* ---------- input ---------- */
const move=d=>{if(S.phase!=='aim')return;S.bx=Math.max(-LW/2+BR,Math.min(LW/2-BR,S.bx+d*.08))};
$('bleft').addEventListener('click',()=>move(-1));$('bright').addEventListener('click',()=>move(1));
$('broll').addEventListener('click',()=>{if(S.phase==='aim'){S.phase='swing';S.swingT=0;$('broll').textContent='Let go!'}else if(S.phase==='swing')roll(S.ang,8.2)});
let sw=null;
cv.addEventListener('pointerdown',e=>{if(S.phase!=='aim'&&S.phase!=='swing')return;const r=cv.getBoundingClientRect();sw={x:e.clientX,y:e.clientY,t:performance.now(),sx:r.width/W};try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointerup',e=>{if(!sw)return;const dx=(e.clientX-sw.x)/sw.sx,dy=(e.clientY-sw.y)/sw.sx,dt=Math.max(60,performance.now()-sw.t);sw=null;
  if(dy<-40&&Math.abs(dx)<-dy*1.2){const ang=Math.max(-.16,Math.min(.16,Math.atan2(dx,-dy)*.32)),sp=Math.max(5.5,Math.min(10,(-dy/dt)*9));roll(ang,sp)}
  else if(Math.abs(dy)<20&&Math.abs(dx)<20&&S.phase==='aim'){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W;move(x<W/2?-1:1)}});
cv.addEventListener('pointercancel',()=>sw=null);
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||e.repeat&&e.key===' ')return;if(e.target.closest&&e.target.closest('button')&&(e.key===' '||e.key==='Enter'))return;
  if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='ArrowRight'){e.preventDefault();move(1)}else if(e.key===' '){e.preventDefault();$('broll').click()}});
$('bover').addEventListener('click',e=>{if(e.target.closest('[data-again]'))newGame()});
shell.querySelectorAll('[data-bwm]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.bwm;ls.set('npav-bowl-mode',mode);newGame()}));
new MutationObserver(()=>{if(!shell.classList.contains('on')){cancelAnimationFrame(raf);raf=0}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.bowling={_S:()=>S,_roll:roll,open(){N.showShop(shell);fit();newGame();if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}};
})();
