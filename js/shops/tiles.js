/* ===== Slide-Tile Puzzle (Toy Testing Lab, Day 9) — a new picture every day ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N,E=window.NPAV_ELF;
const SKIES=[['#0b1a33','#1f4277',1],['#f7b267','#f4845f',0],['#7ec8f2','#d6f0ff',0],['#3a1c5c','#c45b8a',1],['#0f3b3a','#2a7a6a',1]];
const FIRST=9,LAST=25;
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function tree(x,y,s){return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-20" width="14" height="22" fill="#5a3a2a"/><polygon points="-42,-16 0,-74 42,-16" fill="#1d5a40"/><polygon points="-33,-52 0,-104 33,-52" fill="#22684a"/><polygon points="-24,-84 0,-130 24,-84" fill="#287553"/><path d="M-36 -18q18 -8 36 -2q18 6 36 -2M-27 -54q14 -7 27 -2q14 5 27 -2M-19 -86q10 -6 19 -2q10 4 19 -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`}
function scene(day){
  const R=rng(day*131),[top,bot,night]=SKIES[day%SKIES.length],b=N.buildingArt(day-1);
  const bs=Math.min(290/b.h,300/b.w),elfH=200,elfW=elfH*.528,st=E.load();
  let stars='';if(night)for(let i=0;i<40;i++)stars+=`<circle cx="${(R()*600).toFixed(0)}" cy="${(R()*300).toFixed(0)}" r="${(R()*2+.6).toFixed(1)}" fill="#fff" opacity="${(R()*.6+.4).toFixed(2)}"/>`;
  const orb=night?`<circle cx="500" cy="90" r="42" fill="#fdf6d8"/><circle cx="500" cy="90" r="70" fill="#fdf6d8" opacity=".15"/>`:`<circle cx="500" cy="95" r="46" fill="#ffe08a"/><circle cx="500" cy="95" r="80" fill="#ffe08a" opacity=".25"/>`;
  const mt=`<polygon points="-20,430 90,250 200,400 300,230 420,390 520,260 620,430" fill="${night?'#21406c':'#8fb3d9'}"/><polygon points="68,286 90,250 112,286 100,280 90,290 80,280" fill="#fff"/><polygon points="278,266 300,230 322,266 310,260 300,270 290,260" fill="#fff"/><polygon points="498,296 520,260 542,296 530,290 520,300 510,290" fill="#fff"/>`;
  let flakes='';for(let i=0;i<30;i++)flakes+=`<circle cx="${(R()*600).toFixed(0)}" cy="${(R()*600).toFixed(0)}" r="${(R()*3+1.5).toFixed(1)}" fill="#fff" opacity=".85"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><filter id="wg" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect width="600" height="600" fill="url(#sky)"/>${stars}${orb}${mt}<path d="M0 420Q150 385 300 415T600 405V600H0Z" fill="#eef4fb"/><path d="M0 520Q300 480 600 520V600H0Z" fill="#fbfdff"/>
${tree(60,470,.9)}${tree(560,455,.75)}${tree(30,580,1.1)}
<g transform="translate(250 545) scale(${bs.toFixed(3)})"><ellipse rx="${b.w*.6}" ry="12" fill="rgba(40,70,110,.25)"/>${b.svg}</g>
<svg x="${(470-elfW/2).toFixed(1)}" y="${560-elfH}" width="${elfW.toFixed(1)}" height="${elfH}" viewBox="56 0 288 545" overflow="visible">${E.inner(st,Math.min(dayOf(now()),25),{bg:false,name:false})}</svg>
${flakes}<rect x="6" y="6" width="588" height="588" fill="none" stroke="#d63a35" stroke-width="12" stroke-dasharray="24 16"/></svg>`;
}
const shell=N.shopShell('tiles','Toy Testing Lab','Slide-Tile Puzzle','tilegame');
shell.querySelector('.sbody').innerHTML=`<div class="twrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-tm="3">Easy 3×3</button><button type="button" data-tm="4">Hard 4×4</button></div><p class="xmode" id="tmode"></p></div>
  <div class="xpick" id="tpick" aria-label="Choose a picture"></div>
  <div class="tmain">
    <div class="tleft"><h3 id="ttitle"></h3><div class="tstats" id="tstats" aria-live="polite"></div>
      <div class="tboard" id="tboard"></div>
      <div class="xbtns"><button type="button" class="tb" id="tshuffle">New shuffle</button><button type="button" class="tb" id="tnums" aria-pressed="false">Show numbers</button><button type="button" class="tb" id="tpeek">Peek at picture</button></div>
      <p class="msg" id="tmsg" aria-live="polite"></p></div>
    <div class="tside"><p class="tlab">The finished picture</p><div class="tthumb" id="tthumb"></div><p class="note">Tap a tile next to the empty space to slide it. You can also tap any tile in the same row or column to slide a whole line, or use the arrow keys.</p></div>
  </div>
</div>`;
let size=ls.get('npav-tiles-size',3),day=FIRST,T=null,img='',nums=size===3,timer=null;
const unlocked=()=>{const d=Math.min(dayOf(now()),LAST);const out=[];for(let i=FIRST;i<=d;i++)out.push(i);return out};
const bkey=()=>`npav-tiles-best-${size}-${day}`;
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function pick(){$('tpick').innerHTML=unlocked().map(d=>`<button type="button" class="xchip${d===day?' on':''}" data-d="${d}"><span>Dec ${d}</span>${esc(N.buildingName(d-1))}${(()=>{const e=ls.get(`npav-tiles-best-3-${d}`,null),h=ls.get(`npav-tiles-best-4-${d}`,null);return e||h?` <span class="marks">${e?'<b class="ok" title="Solved on Easy 3×3" aria-label="solved on Easy">✓E</b>':''}${h?'<b class="ok hard" title="Solved on Hard 4×4" aria-label="solved on Hard">✓H</b>':''}</span>`:''})()}</button>`).join('')}
function shuffle(){
  const n=size,cells=[...Array(n*n).keys()];let blank=n*n-1,prev=-1;
  const moves=n===3?160:360;
  for(let k=0;k<moves;k++){const r=Math.floor(blank/n),c=blank%n,opts=[];if(r>0)opts.push(blank-n);if(r<n-1)opts.push(blank+n);if(c>0)opts.push(blank-1);if(c<n-1)opts.push(blank+1);
    const o=opts.filter(x=>x!==prev),t=o[Math.floor(Math.random()*o.length)];[cells[blank],cells[t]]=[cells[t],cells[blank]];prev=blank;blank=t}
  if(cells.every((v,i)=>v===i))return shuffle();
  T={cells,blank,moves:0,start:0,done:false};clearInterval(timer);timer=setInterval(stats,1000);render();stats();$('tmsg').textContent='';
}
function stats(){if(!T)return;const t=T.start?Math.floor(((T.end||Date.now())-T.start)/1000):0,b=ls.get(bkey(),null);
  $('tstats').innerHTML=`<span><b>${T.moves}</b> move${T.moves===1?'':'s'}</span><span><b>${fmt(t)}</b> time</span>${b?`<span class="best">Best: ${b.moves} move${b.moves===1?'':'s'}, ${fmt(b.time)}</span>`:''}`}
function render(){
  const n=size,bd=$('tboard');bd.style.setProperty('--n',n);bd.classList.toggle('nums',nums);bd.classList.toggle('done',T.done);
  if(!bd.children.length||bd.dataset.n!=n||bd.dataset.img!==String(day)){bd.dataset.n=n;bd.dataset.img=day;
    bd.innerHTML=[...Array(n*n).keys()].map(v=>`<button type="button" class="tile${v===n*n-1?' gap':''}" data-v="${v}" style="background-image:url(&quot;${img}&quot;);background-size:${n*100}% ${n*100}%;background-position:${(v%n)/(n-1)*100}% ${Math.floor(v/n)/(n-1)*100}%"><i>${v+1}</i></button>`).join('')}
  T.cells.forEach((v,pos)=>{const el=bd.querySelector(`[data-v="${v}"]`);el.style.transform=`translate(${(pos%n)*100}%,${Math.floor(pos/n)*100}%)`;el.setAttribute('aria-label',v===n*n-1?'Empty space':`Tile ${v+1}`);el.tabIndex=v===n*n-1?-1:0});
}
function slide(pos){
  if(T.done)return;const n=size,b=T.blank,br=Math.floor(b/n),bc=b%n,r=Math.floor(pos/n),c=pos%n;
  if(r!==br&&c!==bc||pos===b)return;
  if(!T.start)T.start=Date.now();
  const step=r===br?(c<bc?-1:1):(r<br?-n:n);let cur=b;
  while(cur!==pos){const nx=cur+step;[T.cells[cur],T.cells[nx]]=[T.cells[nx],T.cells[cur]];cur=nx;T.moves++}
  T.blank=pos;render();stats();
  if(T.cells.every((v,i)=>v===i)){T.done=true;T.end=Date.now();const t=Math.floor((T.end-T.start)/1000),b0=ls.get(bkey(),null),nb=!b0||T.moves<b0.moves||(T.moves===b0.moves&&t<b0.time);
    if(nb)ls.set(bkey(),{moves:T.moves,time:t});render();stats();pick();$('tmsg').innerHTML=`<span class="win">${nb?'New best! ':''}Picture complete in ${T.moves} move${T.moves===1?'':'s'}!</span>`}
}
function load(d){day=d;img='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(scene(d)).replace(/'/g,'%27');
  $('ttitle').textContent=`December ${d}: ${N.buildingName(d-1)}`;$('tthumb').innerHTML=`<img src="${img}" alt="The finished picture: ${esc(N.buildingName(d-1))} with your elf">`;
  shell.querySelectorAll('[data-tm]').forEach(b=>b.classList.toggle('on',+b.dataset.tm===size));
  $('tmode').textContent=size===3?'Easy: 8 tiles.':'Hard: 15 tiles. Numbers start hidden.';
  $('tnums').textContent=nums?'Hide numbers':'Show numbers';$('tnums').setAttribute('aria-pressed',nums);
  $('tboard').innerHTML='';$('tboard').style.setProperty('--img',`url("${img}")`);pick();
  const b=ls.get(bkey(),null); /* already solved at this size: show the finished picture until they choose New shuffle */
  if(b){const n=size;T={cells:[...Array(n*n).keys()],blank:n*n-1,moves:b.moves,start:1,end:1+b.time*1000,done:true};clearInterval(timer);render();stats();
    $('tmsg').innerHTML=`<span class="win">Solved! Your best is ${b.moves} move${b.moves===1?'':'s'}. Press New shuffle to play again.</span>`;return}
  shuffle()}
$('tboard').addEventListener('click',e=>{const t=e.target.closest('.tile');if(!t)return;slide(T.cells.indexOf(+t.dataset.v))});
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||!T||T.done)return;const n=size,b=T.blank,m={ArrowUp:b+n,ArrowDown:b-n,ArrowLeft:b+1,ArrowRight:b-1}[e.key];
  if(m==null)return;if((e.key==='ArrowLeft'&&b%n===n-1)||(e.key==='ArrowRight'&&b%n===0)||m<0||m>=n*n)return;e.preventDefault();slide(m)});
$('tshuffle').addEventListener('click',shuffle);
$('tnums').addEventListener('click',()=>{nums=!nums;$('tnums').textContent=nums?'Hide numbers':'Show numbers';$('tnums').setAttribute('aria-pressed',nums);render()});
const peek=on=>$('tboard').classList.toggle('peek',on);
$('tpeek').addEventListener('pointerdown',()=>peek(true));['pointerup','pointerleave','pointercancel'].forEach(ev=>$('tpeek').addEventListener(ev,()=>peek(false)));
$('tpeek').addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();peek(true)}});$('tpeek').addEventListener('keyup',()=>peek(false));
$('tpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
shell.querySelectorAll('[data-tm]').forEach(b=>b.addEventListener('click',()=>{const s=+b.dataset.tm;if(s===size)return;size=s;nums=s===3;ls.set('npav-tiles-size',size);load(day)}));
new MutationObserver(()=>{if(!shell.classList.contains('on'))clearInterval(timer)}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.tiles={_state:()=>T,open(){N.showShop(shell);const u=unlocked();load(u.length?u[u.length-1]:FIRST)}};
})();
