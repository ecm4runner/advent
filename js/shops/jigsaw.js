/* ===== Jigsaw Puzzle (Elf Bunkhouse, Day 15) — a new village panorama every day ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N,E=window.NPAV_ELF,SN=window.NPAV_SNOW;
const PW=800,PH=600,FIRST=15,LAST=25;
const TITLES=['Snowy Morning','Cocoa Break','Starry Night','Sunset Sledding','Northern Lights','Busy Workshop','Twinkling Lights','Pink Skies','Quiet Evening','Christmas Eve','Christmas Morning'];
const SKIES=[['#9fd3f5','#e6f6ff',0],['#f7b267','#fde2c4',0],['#0b1a33','#1f4277',1],['#f4845f','#f7b267',0],['#0f2a3a','#1f5a5a',1],['#7ec8f2','#d6f0ff',0],['#1d1a4a','#4a3a8a',1],['#c45b8a','#f7c6d4',0],['#2a2f5a','#5a6aa8',1],['#0b1a33','#2a3f77',1],['#bfe3f7','#fff6e0',0]];
const MODES={easy:[4,3],hard:[6,4]};
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tree(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-20" width="14" height="22" fill="#5a3a2a"/><polygon points="-42,-16 0,-74 42,-16" fill="#1d5a40"/><polygon points="-33,-52 0,-104 33,-52" fill="#22684a"/><polygon points="-24,-84 0,-130 24,-84" fill="#287553"/><path d="M-36 -18q18 -8 36 -2q18 6 36 -2M-27 -54q14 -7 27 -2q14 5 27 -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`}
function scene(day){
  const k=day-FIRST,R=rng(day*977),[top,bot,night]=SKIES[k%SKIES.length],t=Math.min(Math.max(dayOf(now()),1),25);
  const idx=[(day*7)%24,(day*7+9)%24,(day*7+17)%24];
  let s=`<defs><linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><filter id="wg" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="${PW}" height="${PH}" fill="url(#jsky)"/>`;
  if(night){for(let i=0;i<60;i++)s+=`<circle cx="${(R()*PW).toFixed(0)}" cy="${(R()*260).toFixed(0)}" r="${(R()*2+.6).toFixed(1)}" fill="#fff" opacity="${(R()*.6+.4).toFixed(2)}"/>`;s+=`<circle cx="${640+R()*80}" cy="90" r="40" fill="#fdf6d8"/>`}
  else s+=`<circle cx="${80+R()*120}" cy="90" r="44" fill="#ffe08a"/><circle cx="${560+R()*160}" cy="110" r="0"/>`+[0,1].map(i=>{const x=200+i*300+R()*80,y=70+R()*60;return `<g fill="#fff" opacity=".9"><circle cx="${x}" cy="${y}" r="26"/><circle cx="${x+30}" cy="${y-10}" r="32"/><circle cx="${x+62}" cy="${y}" r="24"/></g>`}).join('');
  if(k===4)s+=`<path d="M-20 180C200 60 400 220 820 90" stroke="#3cf0a0" stroke-width="70" opacity=".35" fill="none"/><path d="M-20 120C260 220 520 40 820 160" stroke="#4fd6e8" stroke-width="40" opacity=".3" fill="none"/>`;
  s+=`<polygon points="-20,360 120,200 260,330 400,180 560,320 700,210 820,360" fill="${night?'#21406c':'#8fb3d9'}"/><path d="M0 350Q200 320 400 345T800 335V600H0Z" fill="#eef4fb"/>`;
  [80,250,560,720].forEach(x=>s+=tree(x,360+R()*10,.6+R()*.15));
  idx.forEach((i,n)=>{const b=N.buildingArt(i),sc=Math.min(150/b.h,170/b.w);s+=`<g transform="translate(${150+n*250} ${455}) scale(${sc.toFixed(3)})"><ellipse rx="${b.w*.6}" ry="12" fill="rgba(40,70,110,.25)"/>${b.svg}</g>`});
  s+=`<path d="M0 480Q400 450 800 480V600H0Z" fill="#fbfdff"/>`;
  const eh=180,ew=eh*.528;s+=`<svg x="${250-ew/2}" y="${585-eh}" width="${ew}" height="${eh}" viewBox="56 0 288 545" overflow="visible">${E.inner(E.load(),t,{bg:false,name:false})}</svg>`;
  const sh=190,sw=sh*320/510;s+=`<svg x="${540-sw/2}" y="${590-sh*500/510}" width="${sw}" height="${sh}" viewBox="40 40 320 510" overflow="visible">${SN.inner(SN.load(),Math.max(12,t),{bg:false,name:false,gid:'snjig'})}</svg>`;
  s+=tree(40,600,1.05)+tree(770,595,.95);
  for(let i=0;i<40;i++)s+=`<circle cx="${(R()*PW).toFixed(0)}" cy="${(R()*PH).toFixed(0)}" r="${(R()*3+1.2).toFixed(1)}" fill="#fff" opacity=".85"/>`;
  return s;
}
/* jigsaw edge: from A to B, sign +1 = tab bulges outward (to the left of travel direction in SVG coords) */
function edge(ax,ay,bx,by,sgn){if(!sgn)return `L${bx} ${by}`;const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy),nx=dy/L,ny=-dx/L,h=Math.min(L,140)*sgn;
  const p=(u,v)=>`${(ax+dx*u+nx*h*v).toFixed(1)} ${(ay+dy*u+ny*h*v).toFixed(1)}`;
  return `L${p(.37,0)}C${p(.43,0)} ${p(.33,.2)} ${p(.5,.22)}C${p(.67,.2)} ${p(.57,0)} ${p(.63,0)}L${bx} ${by}`}
const shell=N.shopShell('jigsaw','Elf Bunkhouse','Jigsaw Puzzle','jiggame');
shell.querySelector('.sbody').innerHTML=`<div class="jwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-jm="easy">Easy 12</button><button type="button" data-jm="hard">Hard 24</button></div><p class="xmode" id="jstat" aria-live="polite"></p></div>
  <div class="xpick" id="jpick" aria-label="Choose a picture"></div>
  <div class="jtable" id="jtable"></div>
  <div class="xbtns"><button type="button" class="tb" id="jghost" aria-pressed="false">Show picture on board</button><button type="button" class="tb" id="jscatter">Scatter pieces</button></div>
  <p class="msg" id="jmsg" aria-live="polite"></p>
  <p class="jhelp">Drag the pieces onto the board. When a piece is close to its spot, it snaps into place.</p>
</div>`;
let mode=ls.get('npav-jig-mode','easy'),day=FIRST,P=null,ghost=false,timer=null;
const unlocked=()=>{const d=Math.min(dayOf(now()),LAST),o=[];for(let i=FIRST;i<=d;i++)o.push(i);return o};
const bkey=()=>`npav-jig-${mode}-${day}`;
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function layout(){const wide=shell.querySelector('.jwrap').clientWidth>=820;return wide?{W:1360,H:740,bx:280,by:40}:{W:860,H:1300,bx:30,by:30}}
const marks=(e,h)=>(e||h)?` <span class="marks">${e?`<b class="ok" title="Easy" aria-label="Easy: ${e}">✓E${e===true?'':' '+e}</b>`:''}${h?`<b class="ok hard" title="Hard" aria-label="Hard: ${h}">✓H${h===true?'':' '+h}</b>`:''}</span>`:'';
function pick(){$('jpick').innerHTML=unlocked().map(d=>`<button type="button" class="xchip${d===day?' on':''}" data-d="${d}"><span>Dec ${d}</span>${esc(TITLES[(d-FIRST)%TITLES.length])}${marks(!!ls.get(`npav-jig-easy-${d}`,null),!!ls.get(`npav-jig-hard-${d}`,null))}</button>`).join('')}
function build(fresh){
  const [C,Rw]=MODES[mode],pw=PW/C,ph=PH/Rw,R=rng(day*31+(mode==='hard'?7:0)),L=layout();
  const hE=[...Array(Rw)].map(()=>[...Array(C)].map(()=>R()<.5?1:-1)),vE=[...Array(Rw)].map(()=>[...Array(C)].map(()=>R()<.5?1:-1));
  const pieces=[];
  for(let r=0;r<Rw;r++)for(let c=0;c<C;c++){
    const top=r?-hE[r][c]:0,bottom=r<Rw-1?hE[r+1][c]:0,left=c?-vE[r][c]:0,right=c<C-1?vE[r][c+1]:0;
    const d=`M0 0${edge(0,0,pw,0,top)}${edge(pw,0,pw,ph,right)}${edge(pw,ph,0,ph,bottom)}${edge(0,ph,0,0,left)}Z`;
    pieces.push({i:pieces.length,r,c,d,tx:L.bx+c*pw,ty:L.by+r*ph,x:0,y:0,done:false});
  }
  P={pieces,pw,ph,L,start:0,end:0,placed:0};
  const best=fresh?null:ls.get(bkey(),null); /* already solved in this mode: show the finished picture until they scatter it */
  if(best!=null){pieces.forEach(p=>{p.x=p.tx;p.y=p.ty;p.done=true});P.placed=pieces.length;P.start=1;P.end=1+best*1000}else scatter(true);
  const t=$('jtable');t.style.aspectRatio=`${L.W}/${L.H}`;
  t.innerHTML=`<svg id="jsvg" viewBox="0 0 ${L.W} ${L.H}" aria-label="Jigsaw table"><defs><g id="jpic">${scene(day)}</g>${pieces.map(p=>`<clipPath id="jc${p.i}"><path d="${p.d}"/></clipPath>`).join('')}</defs>
  <rect x="${L.bx-10}" y="${L.by-10}" width="${PW+20}" height="${PH+20}" rx="14" fill="#5a3a24"/><rect x="${L.bx}" y="${L.by}" width="${PW}" height="${PH}" fill="#efe3cf"/>
  <g id="jghostpic" opacity="0" transform="translate(${L.bx} ${L.by})"><use href="#jpic"/></g>
  <g fill="none" stroke="rgba(90,58,36,.18)" stroke-width="2" transform="translate(${L.bx} ${L.by})">${pieces.map(p=>`<path d="${p.d}" transform="translate(${p.c*pw} ${p.r*ph})"/>`).join('')}</g>
  <g id="jpieces">${pieces.map(p=>`<g class="jp${p.done?' done':''}" data-i="${p.i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})"><g clip-path="url(#jc${p.i})"><use href="#jpic" transform="translate(${-p.c*pw} ${-p.r*ph})"/></g><path d="${p.d}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2.5"/><path d="${p.d}" fill="none" stroke="rgba(40,20,10,.45)" stroke-width="1.2"/></g>`).join('')}</g></svg>`;
  $('jghostpic').setAttribute('opacity',ghost?.28:0);
  clearInterval(timer);if(best==null)timer=setInterval(stat,1000);stat();$('jmsg').innerHTML=best!=null?`<span class="win">Solved! Your best time is ${fmt(best)}. Press Scatter pieces to play again.</span>`:'';
}
function scatter(initial){
  const {L,pw,ph}=P,R=Math.random;
  P.pieces.forEach(p=>{if(p.done)return;let x,y;
    if(L.W>1000){const side=R()<.5;x=side?10+R()*(L.bx-pw-30):L.bx+PW+20+R()*(L.W-L.bx-PW-pw-30);y=10+R()*(L.H-ph-20)}
    else{x=10+R()*(L.W-pw-20);y=L.by+PH+40+R()*(L.H-L.by-PH-ph-60)}
    p.x=x;p.y=y;if(!initial){const g=$('jsvg').querySelector(`.jp[data-i="${p.i}"]`);g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`)}})}
function stat(){if(!P)return;const t=P.start?Math.floor(((P.end||Date.now())-P.start)/1000):0,b=ls.get(bkey(),null);
  $('jstat').innerHTML=`${P.placed}/${P.pieces.length} pieces · ${fmt(t)}${b?` · Best ${fmt(b)}`:''}`}
function load(d){day=d;shell.querySelectorAll('[data-jm]').forEach(b=>b.classList.toggle('on',b.dataset.jm===mode));pick();build()}
let drag=null;
const pt=e=>{const s=$('jsvg'),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(s.getScreenCTM().inverse())};
$('jtable').addEventListener('pointerdown',e=>{const g=e.target.closest('.jp');if(!g)return;const p=P.pieces[+g.dataset.i];if(p.done)return;e.preventDefault();
  const q=pt(e);drag={p,g,ox:q.x-p.x,oy:q.y-p.y};g.parentNode.appendChild(g);g.classList.add('lift');if(!P.start)P.start=Date.now();try{$('jtable').setPointerCapture(e.pointerId)}catch(_){}});
$('jtable').addEventListener('pointermove',e=>{if(!drag)return;const q=pt(e),{p,g}=drag;p.x=Math.max(-P.pw*.5,Math.min(P.L.W-P.pw*.5,q.x-drag.ox));p.y=Math.max(-P.ph*.5,Math.min(P.L.H-P.ph*.5,q.y-drag.oy));g.setAttribute('transform',`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)});
const drop=()=>{if(!drag)return;const {p,g}=drag;drag=null;g.classList.remove('lift');
  if(Math.hypot(p.x-p.tx,p.y-p.ty)<Math.min(P.pw,P.ph)*.22){p.x=p.tx;p.y=p.ty;p.done=true;P.placed++;g.setAttribute('transform',`translate(${p.x} ${p.y})`);g.classList.add('done');g.parentNode.insertBefore(g,g.parentNode.firstChild);stat();
    if(P.placed===P.pieces.length){P.end=Date.now();const t=Math.floor((P.end-P.start)/1000),b=ls.get(bkey(),null),nb=!b||t<b;if(nb)ls.set(bkey(),t);pick();stat();$('jmsg').innerHTML=`<span class="win">${nb?'New best time! ':''}Puzzle complete in ${fmt(t)}! Beautiful work, elf!</span>`}}};
$('jtable').addEventListener('pointerup',drop);$('jtable').addEventListener('pointercancel',drop);
$('jghost').addEventListener('click',e=>{ghost=!ghost;e.currentTarget.setAttribute('aria-pressed',ghost);e.currentTarget.textContent=ghost?'Hide picture on board':'Show picture on board';$('jghostpic').setAttribute('opacity',ghost?.28:0)});
$('jscatter').addEventListener('click',()=>{if(P&&P.placed===P.pieces.length)build(true);else scatter(false)});
$('jpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
shell.querySelectorAll('[data-jm]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.jm)return;mode=b.dataset.jm;ls.set('npav-jig-mode',mode);load(day)}));
let lw=0;addEventListener('resize',()=>{if(!shell.classList.contains('on')||!P)return;const w=shell.querySelector('.jwrap').clientWidth>=820;if(w!==lw){lw=w;if(!P.placed)build()}});
new MutationObserver(()=>{if(!shell.classList.contains('on'))clearInterval(timer)}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.jigsaw={_P:()=>P,open(){N.showShop(shell);lw=shell.querySelector('.jwrap').clientWidth>=820;const u=unlocked();load(u.length?u[u.length-1]:FIRST)}};
})();
