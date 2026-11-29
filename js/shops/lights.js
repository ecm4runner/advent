/* ===== Light the Tower (Bell Tower, Day 21) — rotate wire tiles so every bulb gets power ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const MODES={easy:{n:5,label:'Easy'},hard:{n:7,label:'Hard'}};
const DIR=[[-1,0,1,4],[0,1,2,8],[1,0,4,1],[0,-1,8,2]]; // dr,dc,bit,opposite  (N=1,E=2,S=4,W=8)
const rot=(m,r)=>{r=((r%4)+4)%4;for(let i=0;i<r;i++)m=((m<<1)|(m>>3))&15;return m};
const BULB=['#ff5a4e','#f5c451','#4cc26a','#4ea4ff','#c58cff','#ff8bc4','#ffa23a'];
const shell=N.shopShell('lights','Bell Tower','Light the Tower','lightgame');
shell.querySelector('.sbody').innerHTML=`<div class="gwrap">
  <div class="gtop"><div class="xseg" role="group" aria-label="Difficulty">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-gm="${k}">${m.label}</button>`).join('')}</div>
   <span class="glevel" id="glevel"></span></div>
  <div class="gmain">
   <div class="gtower" id="gtower" aria-hidden="true"></div>
   <div class="gboard"><svg id="gsvg" role="grid" aria-label="Light puzzle. Use arrow keys to move and Enter to turn a tile." tabindex="0"></svg></div>
  </div>
  <p class="gmsg" id="gmsg" aria-live="polite"></p>
  <div class="gbtns"><button type="button" class="tb" id="ghint">💡 Hint</button><button type="button" class="tb" id="gnew">Start over</button><button type="button" class="gbtn" id="gnext" hidden>Next puzzle ›</button></div>
  <p class="ghelp">Tap a tile to turn it. Connect every bulb to the power box ⚡ to light up the Bell Tower!</p>
</div>`;
let mode=ls.get('npav-lights-mode','easy'),P=null,cur=[0,0];
const lvKey=()=>'npav-lights-level-'+mode,level=()=>ls.get(lvKey(),1);
function gen(n,seed){
  const R=rng(seed),src=[n-1,Math.floor(n/2)],m=Array.from({length:n},()=>Array(n).fill(0)),inT=Array.from({length:n},()=>Array(n).fill(false));
  inT[src[0]][src[1]]=true;let fr=[];const add=(r,c)=>DIR.forEach(([dr,dc,b,o])=>{const a=r+dr,d=c+dc;if(a>=0&&d>=0&&a<n&&d<n&&!inT[a][d])fr.push([r,c,a,d,b,o])});add(...src);
  while(fr.length){const i=Math.floor(R()*fr.length),[r,c,a,d,b,o]=fr[i];fr.splice(i,1);if(inT[a][d])continue;
    // avoid 4-way hubs: they make puzzles too easy
    const deg=x=>[1,2,4,8].filter(k=>x&k).length;if(deg(m[r][c])>=3&&R()<.85&&fr.some(f=>!inT[f[2]][f[3]]))continue;
    m[r][c]|=b;m[a][d]|=o;inT[a][d]=true;add(a,d)}
  const cells=[];let bi=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){const base=m[r][c],leaf=[1,2,4,8].filter(k=>base&k).length===1,isSrc=r===src[0]&&c===src[1];
    let sol=0,rr;do{rr=Math.floor(R()*4)}while(rot(base,rr)===base&&base!==15&&base!==0&&R()<.9);
    cells.push({r,c,base,rot:rr,deg:rr*90,src:isSrc,bulb:leaf&&!isSrc?BULB[bi++%BULB.length]:null,sol})}
  // store solution rotation as 0 (base orientation is the solution); scramble so tile mask = rot(base,rot)
  return{n,src,cells,moves:0,hints:0,done:false}}
const cell=(r,c)=>P.cells[r*P.n+c],mask=x=>rot(x.base,x.rot);
function power(){
  const n=P.n,on=new Set(),st=[P.src];on.add(P.src[0]*n+P.src[1]);
  while(st.length){const[r,c]=st.pop(),m=mask(cell(r,c));for(const[dr,dc,b,o]of DIR){if(!(m&b))continue;const a=r+dr,d=c+dc;if(a<0||d<0||a>=n||d>=n)continue;const k=a*n+d;if(on.has(k))continue;if(mask(cell(a,d))&o){on.add(k);st.push([a,d])}}}
  return on}
function solved(on){if(on.size!==P.cells.length)return false;
  return P.cells.every(x=>{const m=mask(x);return DIR.every(([dr,dc,b,o])=>{if(!(m&b))return true;const a=x.r+dr,d=x.c+dc;return a>=0&&d>=0&&a<P.n&&d<P.n&&(mask(cell(a,d))&o)})})}
function wires(base){let s='';const seg={1:'M50 50V0',2:'M50 50H100',4:'M50 50V100',8:'M50 50H0'};for(const k of[1,2,4,8])if(base&k)s+=seg[k];return s}
function draw(){
  const n=P.n,g=$('gsvg');g.setAttribute('viewBox',`-6 -6 ${n*100+12} ${n*100+12}`);
  g.innerHTML=`<rect x="-6" y="-6" width="${n*100+12}" height="${n*100+12}" rx="18" fill="#152447"/>`+P.cells.map((x,i)=>`<g class="gc${x.src?' src':''}${x.bulb?' bulb':''}" data-i="${i}" transform="translate(${x.c*100} ${x.r*100})" role="gridcell" aria-label="Row ${x.r+1}, column ${x.c+1}${x.src?', power box':x.bulb?', bulb':''}">
     <rect class="gbg" x="3" y="3" width="94" height="94" rx="12"/>
     <g class="grot" style="transform:rotate(${x.deg}deg)"><path class="gw0" d="${wires(x.base)}"/><circle class="gj0" cx="50" cy="50" r="11"/><path class="gw" d="${wires(x.base)}"/><circle class="gj" cx="50" cy="50" r="6"/></g>
     ${x.src?'<rect x="28" y="28" width="44" height="44" rx="9" fill="#f5c451" stroke="#2a1a10" stroke-width="4"/><path d="M54 33L40 53H50L46 67L60 47H50Z" fill="#2a1a10"/>':''}
     ${x.bulb?`<g class="gb" style="--b:${x.bulb}"><circle cx="50" cy="50" r="19" class="gbb"/><path d="M43 44Q50 38 57 44" class="gbs"/></g>`:''}
   </g>`).join('')+`<rect class="gcur" width="100" height="100" rx="14" x="${cur[1]*100}" y="${cur[0]*100}"/>`;
  update()}
function update(){
  const on=power(),bulbs=P.cells.filter(x=>x.bulb),lit=bulbs.filter(x=>on.has(x.r*P.n+x.c)).length;
  $('gsvg').querySelectorAll('.gc').forEach(e=>e.classList.toggle('on',on.has(+e.dataset.i)));
  tower(lit/bulbs.length);
  $('glevel').innerHTML=`Puzzle <b>${level()}</b> · Bulbs lit <b>${lit}</b> of ${bulbs.length}`;
  if(!P.done&&solved(on)){P.done=true;win()}}
function tower(f){
  const lit=Math.round(f*7),win=(i,x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${i<lit?'#ffd95a':'#2b3550'}" ${i<lit?'filter="url(#gglow)"':''}/>`;
  $('gtower').innerHTML=`<svg viewBox="0 0 120 220"><defs><filter id="gglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
   <path d="M60 4L66 18L80 18L69 27L73 41L60 33L47 41L51 27L40 18L54 18Z" fill="${lit>=7?'#ffd95a':'#4a5470'}" ${lit>=7?'filter="url(#gglow)"':''}/>
   <path d="M30 70L60 40L90 70Z" fill="#b8262b" stroke="#2a1a10" stroke-width="3"/><rect x="34" y="70" width="52" height="140" fill="#8b5a3c" stroke="#2a1a10" stroke-width="3"/>
   <rect x="22" y="206" width="76" height="10" rx="3" fill="#6b4a32" stroke="#2a1a10" stroke-width="3"/>
   <path d="M48 98Q48 80 60 80Q72 80 72 98L75 104H45Z" fill="${lit>=6?'#f5c451':'#7a6a40'}" stroke="#2a1a10" stroke-width="2.5"/>
   ${win(0,40,186,16,16)}${win(1,64,186,16,16)}${win(2,40,160,16,18)}${win(3,64,160,16,18)}${win(4,40,130,16,20)}${win(5,64,130,16,20)}${win(6,52,110,16,12)}</svg>`}
function turn(i,quiet){const x=P.cells[i];if(P.done)return;x.rot=(x.rot+1)%4;x.deg+=90;if(!quiet)P.moves++;
  const g=$('gsvg').querySelector(`.gc[data-i="${i}"] .grot`);if(g)g.style.transform=`rotate(${x.deg}deg)`;update()}
function hint(){if(P.done)return;const on=power();
  const wrong=P.cells.filter(x=>rot(x.base,x.rot)!==x.base);
  if(!wrong.length)return;const near=x=>DIR.some(([dr,dc])=>{const a=x.r+dr,d=x.c+dc;return a>=0&&d>=0&&a<P.n&&d<P.n&&on.has(a*P.n+d)});const pick=wrong.find(x=>on.has(x.r*P.n+x.c))||wrong.find(near)||wrong[0];
  P.hints++;const i=pick.r*P.n+pick.c;while(rot(pick.base,pick.rot)!==pick.base)turn(i,true);
  const e=$('gsvg').querySelector(`.gc[data-i="${i}"]`);if(e){e.classList.remove('flash');void e.getBBox();e.classList.add('flash')}
  $('gmsg').textContent='There! That tile is pointing the right way now.'}
function win(){
  const lv=level();ls.set(lvKey(),lv+1);
  $('gmsg').innerHTML=`🎉 <b>The Bell Tower is lit!</b> ${P.moves} turn${P.moves===1?'':'s'}${P.hints?`, ${P.hints} hint${P.hints>1?'s':''}`:''}.`;
  shell.classList.add('gwin');$('gnext').hidden=false;$('ghint').hidden=true;$('gnext').focus({preventScroll:true})}
function load(){shell.classList.remove('gwin');$('gnext').hidden=true;$('ghint').hidden=false;$('gmsg').textContent='';
  const n=MODES[mode].n;let s=level()*7919+(mode==='hard'?1000003:0);P=gen(n,s);
  for(let k=0;k<20&&solved(power());k++)P=gen(n,++s);cur=[P.src[0],P.src[1]];
  shell.querySelectorAll('[data-gm]').forEach(b=>b.classList.toggle('on',b.dataset.gm===mode));draw()}
$('gsvg').addEventListener('click',e=>{const g=e.target.closest('.gc');if(!g)return;const i=+g.dataset.i;cur=[P.cells[i].r,P.cells[i].c];moveCur();turn(i)});
function moveCur(){const c=$('gsvg').querySelector('.gcur');if(c){c.setAttribute('x',cur[1]*100);c.setAttribute('y',cur[0]*100)}}
$('gsvg').addEventListener('keydown',e=>{const k=e.key,n=P.n;const mv={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[k];
  if(mv){e.preventDefault();cur=[Math.max(0,Math.min(n-1,cur[0]+mv[0])),Math.max(0,Math.min(n-1,cur[1]+mv[1]))];moveCur();$('gsvg').classList.add('kb')}
  else if(k==='Enter'||k===' '){e.preventDefault();turn(cur[0]*n+cur[1])}});
$('gsvg').addEventListener('pointerdown',()=>$('gsvg').classList.remove('kb'));
$('ghint').addEventListener('click',hint);
$('gnew').addEventListener('click',load);
$('gnext').addEventListener('click',load);
shell.querySelectorAll('[data-gm]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.gm;ls.set('npav-lights-mode',mode);load()}));
N.shops.lights={_P:()=>P,_solve:()=>{P.cells.forEach((x,i)=>{while(rot(x.base,x.rot)!==x.base)turn(i)})},open(){N.showShop(shell);load()}};
})();
