/* ===== Snowflake Cutting (Snowflake Studio, Day 1) =====
   Cut shapes out of a folded paper wedge, then unfold it into a 6-sided snowflake.
   Saved snowflakes fall over the village (village.js draws them with NPAV.flakeSVG). */
(()=>{
const N=window.NPAV,{$,esc,ls}=N;
const KEY='npav-snowflakes',MAX=24;
const R=200,toXY=a=>{const r=a*Math.PI/180;return[R*Math.sin(r),-R*Math.cos(r)]};
const PAPER=(()=>{const a=toXY(0),b=toXY(30);return`M0 0L${a[0]} ${a[1]}A${R} ${R} 0 0 1 ${b[0].toFixed(2)} ${b[1].toFixed(2)}Z`})();
const f=n=>n.toFixed(1);
const SHAPES={
 circle:(x,y,r)=>`M${f(x-r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2*r)} 0Z`,
 triangle:(x,y,r)=>`M${f(x)} ${f(y-r)}L${f(x+r*.95)} ${f(y+r*.7)}L${f(x-r*.95)} ${f(y+r*.7)}Z`,
 diamond:(x,y,r)=>`M${f(x)} ${f(y-r)}L${f(x+r*.7)} ${f(y)}L${f(x)} ${f(y+r)}L${f(x-r*.7)} ${f(y)}Z`,
 heart:(x,y,r)=>`M${f(x)} ${f(y+r*.9)}C${f(x-r*1.4)} ${f(y-r*.1)} ${f(x-r*.7)} ${f(y-r*1.1)} ${f(x)} ${f(y-r*.35)}C${f(x+r*.7)} ${f(y-r*1.1)} ${f(x+r*1.4)} ${f(y-r*.1)} ${f(x)} ${f(y+r*.9)}Z`,
 star:(x,y,r)=>{let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.45:r;d+=(i?'L':'M')+f(x+Math.cos(a)*rr)+' '+f(y+Math.sin(a)*rr)}return d+'Z'},
 tree:(x,y,r)=>`M${f(x)} ${f(y-r)}L${f(x+r*.55)} ${f(y-r*.15)}L${f(x+r*.3)} ${f(y-r*.15)}L${f(x+r*.75)} ${f(y+r*.6)}L${f(x-r*.75)} ${f(y+r*.6)}L${f(x-r*.3)} ${f(y-r*.15)}L${f(x-r*.55)} ${f(y-r*.15)}Z`};
const ICON={circle:'●',triangle:'▲',diamond:'◆',heart:'♥',star:'★',tree:'🎄'};
const SIZES={S:9,M:16,L:26};
const shell=N.shopShell('snowflakes','Snowflake Studio','Snowflake Cutting','snowcut');
shell.querySelector('.sbody').innerHTML=`<div class="fkwrap">
 <section class="fkwork" id="fkwork">
  <div class="fkpaper" id="fkpaperbox">
   <svg id="fkedit" viewBox="-46 -214 166 228" aria-label="Folded paper. Draw or tap to cut shapes out of it."></svg>
   <div class="fkfull" id="fkfull" hidden></div>
  </div>
  <div class="fktools" id="fktools">
   <p class="fklab">Pick your scissors</p>
   <div class="fkrow" role="group" aria-label="Cutting tools"><button type="button" class="fkt on" data-tool="draw" aria-pressed="true">✂️ Draw a cut</button>${Object.keys(SHAPES).map(k=>`<button type="button" class="fkt" data-tool="${k}" aria-pressed="false" aria-label="Punch a ${k}">${ICON[k]}</button>`).join('')}</div>
   <div class="fkrow fksz" id="fksz" role="group" aria-label="Shape size">${Object.keys(SIZES).map(k=>`<button type="button" class="fks${k==='M'?' on':''}" data-size="${k}">${k==='S'?'Small':k==='M'?'Medium':'Large'}</button>`).join('')}</div>
   <p class="fkhow" id="fkhow"></p>
   <div class="fkrow"><button type="button" class="tb" id="fkundo">↶ Undo</button><button type="button" class="tb" id="fkclear">Start over</button><button type="button" class="tb" id="fkrand">🎲 Surprise me</button></div>
   <button type="button" class="fkgo" id="fkunfold">❄️ Unfold it!</button>
  </div>
  <div class="fkafter" id="fkafter" hidden>
   <p class="fkmsg" id="fkmsg" aria-live="polite"></p>
   <div class="fkrow"><button type="button" class="fkgo" id="fknew">✂️ Cut a new one</button><button type="button" class="tb" id="fkfold">Fold it back up</button><button type="button" class="tb" id="fkprint">Print it</button></div>
   <p class="fkpmsg" id="fkpmsg" aria-live="polite"></p>
  </div>
 </section>
 <aside class="fkgal"><h3>My snowflakes</h3><p class="fksub">Every snowflake you make falls over the village!</p><div class="fkgrid" id="fkgrid"></div></aside>
</div>`;
let cuts=[],tool='draw',size='M',curId=null,drawing=null;
const list=()=>ls.get(KEY,[])||[];
function editView(){
  const ed=$('fkedit');
  ed.innerHTML=`<defs><mask id="fkm" maskUnits="userSpaceOnUse" x="-60" y="-230" width="200" height="260"><rect x="-60" y="-230" width="200" height="260" fill="#fff"/><path d="${cuts.join(' ')}" fill="#000"/></mask>
   <pattern id="fkpat" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#e8eef6" stroke-width="1"/></pattern></defs>
   <path d="${PAPER}" fill="#c9d6e8" transform="translate(3 3)"/>
   <g mask="url(#fkm)"><path d="${PAPER}" fill="#fff"/><path d="${PAPER}" fill="url(#fkpat)"/></g>
   <path d="${PAPER}" fill="none" stroke="#9fb3cf" stroke-width="1" stroke-dasharray="4 3"/>
   <path id="fkdraw" d="" fill="rgba(214,58,53,.18)" stroke="#d63a35" stroke-width="1.6" stroke-dasharray="4 3" stroke-linejoin="round"/>
   <text x="6" y="10" font-size="9" fill="#6a85ad" font-family="Fredoka,sans-serif">▲ center of the snowflake</text>
   <text x="-40" y="-110" font-size="9" fill="#6a85ad" font-family="Fredoka,sans-serif" transform="rotate(-90 -40 -110)" text-anchor="middle">fold</text>`;
  $('fkhow').textContent=tool==='draw'?'Press and drag on the paper to draw around the piece you want to cut away.':'Tap the paper to punch out a '+tool+'. Try the edges too!';
  $('fkundo').disabled=!cuts.length;$('fkclear').disabled=!cuts.length;$('fkunfold').disabled=!cuts.length;
}
function pt(e){const ed=$('fkedit'),p=ed.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(ed.getScreenCTM().inverse());return[q.x,q.y]}
$('fkedit').addEventListener('pointerdown',e=>{if(e.button>0)return;e.preventDefault();const[x,y]=pt(e);
  if(tool==='draw'){drawing=[[x,y]];try{$('fkedit').setPointerCapture(e.pointerId)}catch(_){}}
  else{cuts.push(SHAPES[tool](x,y,SIZES[size]));editView()}});
$('fkedit').addEventListener('pointermove',e=>{if(!drawing)return;const[x,y]=pt(e),l=drawing[drawing.length-1];if(Math.hypot(x-l[0],y-l[1])<2)return;drawing.push([x,y]);
  $('fkdraw').setAttribute('d','M'+drawing.map(p=>f(p[0])+' '+f(p[1])).join('L'))});
function endDraw(){if(!drawing)return;const p=drawing;drawing=null;
  let a=0;for(let i=0;i<p.length;i++){const[x1,y1]=p[i],[x2,y2]=p[(i+1)%p.length];a+=x1*y2-x2*y1}
  if(p.length>=3&&Math.abs(a)/2>12)cuts.push('M'+p.map(q=>f(q[0])+' '+f(q[1])).join('L')+'Z');editView()}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>$('fkedit').addEventListener(ev,endDraw));
shell.querySelectorAll('.fkt').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;shell.querySelectorAll('.fkt').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});$('fksz').hidden=tool==='draw';editView()}));
shell.querySelectorAll('.fks').forEach(b=>b.addEventListener('click',()=>{size=b.dataset.size;shell.querySelectorAll('.fks').forEach(x=>x.classList.toggle('on',x===b))}));
$('fkundo').addEventListener('click',()=>{cuts.pop();editView()});
$('fkclear').addEventListener('click',()=>{cuts=[];editView()});
$('fkrand').addEventListener('click',()=>{cuts=[];const ks=Object.keys(SHAPES),n=5+Math.floor(Math.random()*4);
  for(let i=0;i<n;i++){const k=ks[Math.floor(Math.random()*ks.length)],d=40+Math.random()*165,a=Math.random()*30,[x,y]=toXY(a).map(v=>v*d/R);cuts.push(SHAPES[k](x,y,6+Math.random()*20))}
  editView()});
/* ---------- unfold ---------- */
function unfold(animate){
  $('fkedit').style.display='none';const box=$('fkfull');box.hidden=false;
  box.innerHTML=N.flakeSVG(cuts,{color:'#ffffff'});
  const uses=[...box.querySelectorAll('use')];
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const t0=performance.now(),D=1100;
    const step=t=>{const u=Math.min(1,(t-t0)/D),e=1-Math.pow(1-u,3);uses.forEach((el,i)=>{const k=i>>1,m=i&1;el.setAttribute('transform',`rotate(${k*60*e}) scale(${m?1-2*e:1} 1)`)});if(u<1)requestAnimationFrame(step)};
    uses.forEach(el=>el.setAttribute('transform','rotate(0)'));requestAnimationFrame(step)}
  $('fktools').hidden=true;$('fkafter').hidden=false;$('fkpmsg').textContent='';
}
function store(){const L=list(),now=Date.now();
  if(curId){const it=L.find(x=>x.id===curId);if(it){it.cuts=[...cuts];it.ts=now;ls.set(KEY,L);return false}}
  curId='s'+now;L.unshift({id:curId,cuts:[...cuts],ts:now});ls.set(KEY,L.slice(0,MAX));return true}
$('fkunfold').addEventListener('click',()=>{if(!cuts.length)return;const fresh=store();unfold(true);gallery();if(N.refreshFlakes)N.refreshFlakes();
  const n=list().length;$('fkmsg').innerHTML=fresh?(n===1?'Beautiful! Your first snowflake is now falling over the village. ❄️':`Saved! You have <b>${n}</b> snowflakes falling over the village.`):'Updated! Your snowflake is falling over the village. ❄️'});
$('fkfold').addEventListener('click',()=>{edit()});
$('fknew').addEventListener('click',()=>{cuts=[];curId=null;edit()});
function edit(){$('fkfull').hidden=true;$('fkedit').style.display='';$('fktools').hidden=false;$('fkafter').hidden=true;editView()}
/* ---------- gallery ---------- */
function gallery(){const L=list();
  $('fkgrid').innerHTML=L.length?L.map(x=>`<div class="fkitem${x.id===curId?' on':''}"><button type="button" class="fkthumb" data-id="${x.id}" aria-label="Open this snowflake">${N.flakeSVG(x.cuts,{color:'#ffffff'})}</button><button type="button" class="fkdel" data-del="${x.id}" aria-label="Delete this snowflake">×</button></div>`).join(''):'<p class="fknone">Your snowflakes will appear here.</p>'}
$('fkgrid').addEventListener('click',e=>{
  const d=e.target.closest('[data-del]');if(d){const L=list().filter(x=>x.id!==d.dataset.del);ls.set(KEY,L);if(curId===d.dataset.del){curId=null;cuts=[];edit()}gallery();if(N.refreshFlakes)N.refreshFlakes();return}
  const b=e.target.closest('[data-id]');if(!b)return;const it=list().find(x=>x.id===b.dataset.id);if(!it)return;curId=it.id;cuts=[...it.cuts];unfold(false);gallery();
  $('fkmsg').textContent='Here it is! Fold it back up to cut some more.';shell.querySelector('.fkwork').scrollIntoView({block:'nearest',behavior:'smooth'})});
/* ---------- print ---------- */
$('fkprint').addEventListener('click',()=>{const svg=N.flakeSVG(cuts,{color:'#2f6ad0',attrs:' width="1200" height="1200"'});
  N.printOrSave({title:'My paper snowflake',filename:'my-snowflake.pdf',msg:$('fkpmsg'),
   makePDF:async J=>{const png=await N.toPNG(svg,1200,1200),doc=new J({unit:'pt',format:'letter'});doc.setFont('helvetica','bold');doc.setFontSize(22);doc.setTextColor(47,106,208);doc.text('My Paper Snowflake',306,70,{align:'center'});doc.addImage(png,'PNG',66,110,480,480);doc.setFont('helvetica','normal');doc.setFontSize(10);doc.setTextColor(120);doc.text('Made at the North Pole Advent Village',306,640,{align:'center'});return doc},
   html:`<div style="text-align:center"><h1 style="color:#2f6ad0;font-family:Arial,sans-serif">My Paper Snowflake</h1><div style="width:6.5in;height:6.5in;margin:0 auto">${N.flakeSVG(cuts,{color:'#2f6ad0',attrs:' width="100%" height="100%"'})}</div><p style="color:#888;font-size:11px">Made at the North Pole Advent Village</p></div>`,css:''})});
N.shops.snowflakes={_cuts:()=>cuts,open(){N.showShop(shell);if(!$('fkfull').hidden&&curId)gallery();else{cuts=[];curId=null;edit()}gallery();$('fksz').hidden=tool==='draw'}};
})();
