/* ===== Ornament Match-3 (Ornament Shop, Day 13) ===== */
(()=>{
const N=window.NPAV,{$,ls}=N;
const SZ=8,MOVES=25,STARS=[1500,3000,5000],O='stroke="#2a1a10" stroke-width="3" stroke-linejoin="round"';
const cap=(c)=>`<rect x="40" y="10" width="20" height="12" rx="2" fill="#c9962e" ${O}/><circle cx="50" cy="8" r="5" fill="none" stroke="#c9962e" stroke-width="3"/>`;
const ART=[
 ['Red ball',`${cap()}<circle cx="50" cy="56" r="34" fill="#d63a35" ${O}/><path d="M17 50H83M17 62H83" stroke="#f5c451" stroke-width="5"/><ellipse cx="38" cy="40" rx="9" ry="5" transform="rotate(-35 38 40)" fill="#fff" opacity=".55"/>`],
 ['Blue snowflake',`${cap()}<circle cx="50" cy="56" r="34" fill="#2f6ad0" ${O}/><g stroke="#fff" stroke-width="4" stroke-linecap="round">${[0,60,120].map(a=>`<path d="M50 38V74" transform="rotate(${a} 50 56)"/>`).join('')}</g><ellipse cx="38" cy="40" rx="9" ry="5" transform="rotate(-35 38 40)" fill="#fff" opacity=".45"/>`],
 ['Gold star',`<polygon points="50,8 62,38 94,40 69,60 78,92 50,74 22,92 31,60 6,40 38,38" fill="#f5c451" ${O}/><circle cx="42" cy="40" r="5" fill="#fff" opacity=".7"/>`],
 ['Green tree',`<rect x="44" y="78" width="12" height="14" fill="#7a4a2a" ${O}/><polygon points="50,8 18,80 82,80" fill="#2f9e5a" ${O}/><circle cx="42" cy="56" r="5" fill="#d63a35"/><circle cx="58" cy="66" r="5" fill="#f5c451"/><circle cx="52" cy="40" r="4" fill="#fff"/>`],
 ['Purple drop',`${cap()}<path d="M50 22Q82 50 76 70Q70 92 50 92Q30 92 24 70Q18 50 50 22Z" fill="#8a5cd6" ${O}/><path d="M30 64H70" stroke="#f28bb4" stroke-width="5"/><ellipse cx="40" cy="50" rx="6" ry="4" transform="rotate(-45 40 50)" fill="#fff" opacity=".5"/>`],
 ['Candy cane',`<path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#2a1a10" stroke-width="20" stroke-linecap="round"/><path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#d63a35" stroke-width="14" stroke-dasharray="9 9"/>`]
];
const BOMB=`<circle cx="50" cy="52" r="36" fill="url(#rb)" ${O}/><polygon points="50,24 56,44 76,46 60,58 66,78 50,66 34,78 40,58 24,46 44,44" fill="#fff" opacity=".9"/>`;
const shell=N.shopShell('match3','Ornament Shop','Ornament Match-3','m3game');
shell.querySelector('.sbody').innerHTML=`<div class="mwrap3">
  <div class="m3hud" aria-live="polite"><span>Score <b id="m3score">0</b></span><span>Moves <b id="m3moves">${MOVES}</b></span><span>Best <b id="m3best">0</b></span></div>
  <div class="m3bar" aria-hidden="true"><i id="m3fill"></i>${STARS.map((s,i)=>`<b style="left:${s/STARS[2]*100}%">★</b>`).join('')}</div>
  <div class="m3board" id="m3board" role="grid" aria-label="Ornament board"></div>
  <div class="m3btns"><button type="button" class="tb" id="m3hint">Hint</button><button type="button" class="tb" id="m3new">New game</button></div>
  <p class="m3help">Swap two ornaments next to each other to line up 3 or more. Match 4 for a line blaster, 5 for a rainbow ornament!</p>
  <div class="cover" id="m3over" hidden></div>
</div>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="rb" cx=".35" cy=".3"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#f28bb4"/><stop offset=".55" stop-color="#8a5cd6"/><stop offset=".8" stop-color="#2f6ad0"/><stop offset="1" stop-color="#2f9e5a"/></radialGradient></defs></svg>`;
let G=[],els=new Map(),nid=1,score=0,moves=MOVES,busy=false,sel=null,over=false;
const best=()=>ls.get('npav-m3-best',0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const rnd=()=>Math.floor(Math.random()*ART.length);
function mk(t,r,c,from){const p={id:nid++,t,sp:null};const el=document.createElement('button');el.type='button';el.className='orn';el.dataset.id=p.id;
  el.innerHTML=`<svg viewBox="0 0 100 100">${ART[t][1]}</svg>`;el.setAttribute('aria-label',ART[t][0]);
  el.style.transform=`translate(${c*100}%,${(from??r)*100}%)`;$('m3board').appendChild(el);els.set(p.id,el);return p}
function paintSp(p){const el=els.get(p.id);el.classList.toggle('row',p.sp==='row');el.classList.toggle('col',p.sp==='col');
  if(p.sp==='bomb'){el.innerHTML=`<svg viewBox="0 0 100 100">${BOMB}</svg>`;el.setAttribute('aria-label','Rainbow ornament')}else if(p.sp)el.setAttribute('aria-label',ART[p.t][0]+(p.sp==='row'?', row blaster':', column blaster'))}
function place(){for(let r=0;r<SZ;r++)for(let c=0;c<SZ;c++){const p=G[r][c];if(!p)continue;const el=els.get(p.id);el.style.transform=`translate(${c*100}%,${r*100}%)`;el.dataset.r=r;el.dataset.c=c;el.classList.toggle('sel',!!sel&&sel[0]===r&&sel[1]===c)}}
function hud(){$('m3score').textContent=score;$('m3moves').textContent=moves;$('m3best').textContent=best();$('m3fill').style.width=Math.min(100,score/STARS[2]*100)+'%'}
function findRuns(){const runs=[];
  for(let r=0;r<SZ;r++){let c=0;while(c<SZ){const t=G[r][c]&&G[r][c].sp!=='bomb'?G[r][c].t:-1;let e=c+1;while(t>=0&&e<SZ&&G[r][e]&&G[r][e].sp!=='bomb'&&G[r][e].t===t)e++;if(t>=0&&e-c>=3)runs.push({dir:'h',cells:[...Array(e-c)].map((_,k)=>[r,c+k])});c=e}}
  for(let c=0;c<SZ;c++){let r=0;while(r<SZ){const t=G[r][c]&&G[r][c].sp!=='bomb'?G[r][c].t:-1;let e=r+1;while(t>=0&&e<SZ&&G[e][c]&&G[e][c].sp!=='bomb'&&G[e][c].t===t)e++;if(t>=0&&e-r>=3)runs.push({dir:'v',cells:[...Array(e-r)].map((_,k)=>[r+k,c])});r=e}}
  return runs}
function newBoard(){
  $('m3board').innerHTML='';els.clear();G=[...Array(SZ)].map(()=>Array(SZ).fill(null));
  for(let r=0;r<SZ;r++)for(let c=0;c<SZ;c++){let t;do{t=rnd()}while((c>=2&&G[r][c-1].t===t&&G[r][c-2].t===t)||(r>=2&&G[r-1][c].t===t&&G[r-2][c].t===t));G[r][c]=mk(t,r,c,r-SZ)}
  requestAnimationFrame(()=>requestAnimationFrame(place));
  if(!findMove())return newBoard();
}
function findMove(){for(let r=0;r<SZ;r++)for(let c=0;c<SZ;c++)for(const [dr,dc] of [[0,1],[1,0]]){const r2=r+dr,c2=c+dc;if(r2>=SZ||c2>=SZ||!G[r][c]||!G[r2][c2])continue;
  if(G[r][c].sp==='bomb'||G[r2][c2].sp==='bomb')return [[r,c],[r2,c2]];
  [G[r][c],G[r2][c2]]=[G[r2][c2],G[r][c]];const ok=findRuns().length>0;[G[r][c],G[r2][c2]]=[G[r2][c2],G[r][c]];if(ok)return [[r,c],[r2,c2]]}return null}
async function clearSet(set,combo,make){
  // expand specials
  const q=[...set];const seen=new Set(set);
  while(q.length){const k=q.pop(),[r,c]=k.split(',').map(Number),p=G[r][c];if(!p||!p.sp)continue;
    const add=[];if(p.sp==='row')for(let x=0;x<SZ;x++)add.push(r+','+x);if(p.sp==='col')for(let y=0;y<SZ;y++)add.push(y+','+c);
    if(p.sp==='bomb'){const cnt={};G.flat().forEach(o=>{if(o&&o.sp!=='bomb')cnt[o.t]=(cnt[o.t]||0)+1});const t=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];for(let y=0;y<SZ;y++)for(let x=0;x<SZ;x++)if(G[y][x]&&G[y][x].t===t)add.push(y+','+x)}
    add.forEach(a=>{if(!seen.has(a)){seen.add(a);q.push(a)}})}
  const made=new Set((make||[]).map(m=>m.at));
  let n=0;
  seen.forEach(k=>{if(made.has(k))return;const [r,c]=k.split(',').map(Number),p=G[r][c];if(!p)return;n++;const el=els.get(p.id);el.classList.add('pop');setTimeout(()=>{el.remove();els.delete(p.id)},260);G[r][c]=null});
  (make||[]).forEach(m=>{const [r,c]=m.at.split(',').map(Number),p=G[r][c];if(p){p.sp=m.sp;paintSp(p)}});
  const pts=n*10*combo+(combo>1?combo*20:0);score+=pts;hud();
  if(n){const [r,c]=[...seen][Math.floor(seen.size/2)].split(',').map(Number);popText(r,c,(combo>1?`Combo x${combo}! `:'')+'+'+pts)}
  await sleep(260);
}
function popText(r,c,t){const d=document.createElement('div');d.className='m3pop';d.textContent=t;d.style.left=Math.max(20,Math.min(80,(c+.5)/SZ*100))+'%';d.style.top=((r+.5)/SZ*100)+'%';$('m3board').appendChild(d);setTimeout(()=>d.remove(),900)}
async function gravity(){
  for(let c=0;c<SZ;c++){let w=SZ-1;for(let r=SZ-1;r>=0;r--)if(G[r][c]){const p=G[r][c];G[r][c]=null;G[w][c]=p;w--}
    let k=0;for(let r=w;r>=0;r--){k++;G[r][c]=mk(rnd(),r,c,-k)}}
  await sleep(20);place();await sleep(230);
}
async function resolve(swapAt){
  let combo=1;
  for(;;){const runs=findRuns();if(!runs.length)break;
    const set=new Set(),make=[];
    runs.forEach(run=>{run.cells.forEach(([r,c])=>set.add(r+','+c));
      if(run.cells.length>=4){const at=(swapAt&&run.cells.find(([r,c])=>swapAt.some(([a,b])=>a===r&&b===c)))||run.cells[Math.floor(run.cells.length/2)];
        make.push({at:at[0]+','+at[1],sp:run.cells.length>=5?'bomb':(run.dir==='h'?'row':'col')})}});
    await clearSet(set,combo,make);await gravity();combo++;swapAt=null;
  }
  if(!findMove()){popText(3.5,3.5,'Shuffle!');await sleep(400);const all=G.flat();all.forEach(p=>{const el=els.get(p.id);el.remove();els.delete(p.id)});newBoard();await sleep(400)}
}
async function trySwap(a,b){
  if(busy||over)return;busy=true;sel=null;
  const [r1,c1]=a,[r2,c2]=b,p1=G[r1][c1],p2=G[r2][c2];
  [G[r1][c1],G[r2][c2]]=[p2,p1];place();await sleep(180);
  if(p1.sp==='bomb'||p2.sp==='bomb'){moves--;hud();const bomb=p1.sp==='bomb'?p1:p2,other=bomb===p1?p2:p1,set=new Set();
    G.forEach((row,r)=>row.forEach((p,c)=>{if(p&&(p===bomb||(other.sp==='bomb'?true:p.t===other.t&&p.sp!=='bomb')))set.add(r+','+c)}));
    await clearSet(set,1);await gravity();await resolve();}
  else if(findRuns().length){moves--;hud();await resolve([b,a])}
  else{[G[r1][c1],G[r2][c2]]=[p1,p2];place();await sleep(180)}
  busy=false;place();if(moves<=0)end();
}
function end(){over=true;const b=best(),nb=score>b;if(nb)ls.set('npav-m3-best',score);hud();const stars=STARS.filter(s=>score>=s).length;
  const o=$('m3over');o.hidden=false;o.innerHTML=`<div class="ccard"><p class="wstars">${[1,2,3].map(n=>`<svg viewBox="0 0 100 100" class="${n<=stars?'on':''}"><polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"/></svg>`).join('')}</p><h3>${nb?'New best score!':'Out of moves!'}</h3><p>You scored <b>${score}</b> points.</p><button type="button" class="cbtn" id="m3again">Play again</button></div>`;$('m3again').focus()}
function start(){over=false;busy=false;sel=null;score=0;moves=MOVES;$('m3over').hidden=true;hud();newBoard()}
let down=null;
$('m3board').addEventListener('pointerdown',e=>{const el=e.target.closest('.orn');if(!el||busy||over)return;down={r:+el.dataset.r,c:+el.dataset.c,x:e.clientX,y:e.clientY,moved:false}});
$('m3board').addEventListener('pointermove',e=>{if(!down||down.moved)return;const dx=e.clientX-down.x,dy=e.clientY-down.y,th=$('m3board').clientWidth/SZ*.35;
  if(Math.abs(dx)>th||Math.abs(dy)>th){down.moved=true;const [dr,dc]=Math.abs(dx)>Math.abs(dy)?[0,Math.sign(dx)]:[Math.sign(dy),0],r2=down.r+dr,c2=down.c+dc;if(r2>=0&&r2<SZ&&c2>=0&&c2<SZ)trySwap([down.r,down.c],[r2,c2])}});
$('m3board').addEventListener('pointerup',()=>{if(!down)return;const d=down;down=null;if(d.moved||busy||over)return;
  if(sel&&Math.abs(sel[0]-d.r)+Math.abs(sel[1]-d.c)===1)trySwap(sel,[d.r,d.c]);else{sel=sel&&sel[0]===d.r&&sel[1]===d.c?null:[d.r,d.c];place()}});
$('m3board').addEventListener('keydown',e=>{const el=e.target.closest('.orn');if(!el)return;const r=+el.dataset.r,c=+el.dataset.c;
  if(e.key==='Enter'||e.key===' '){e.preventDefault();if(sel&&Math.abs(sel[0]-r)+Math.abs(sel[1]-c)===1)trySwap(sel,[r,c]);else{sel=[r,c];place()}}});
$('m3hint').addEventListener('click',()=>{if(busy||over)return;const m=findMove();if(!m)return;m.forEach(([r,c])=>{const el=els.get(G[r][c].id);el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint')})});
$('m3new').addEventListener('click',()=>{if(!busy)start()});
$('m3over').addEventListener('click',e=>{if(e.target.id==='m3again')start()});
N.shops.match3={_G:()=>G,_els:els,_place:()=>place(),_find:()=>busy?null:findMove(),_busy:()=>busy,open(){N.showShop(shell);start()}};
})();
