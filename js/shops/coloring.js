(()=>{
const N=window.NPAV,{$,esc,now,dayOf}=N;
const shell=N.shopShell('book','Toy Workshop','Coloring Book','coloring');
shell.querySelector('.sbody').innerHTML=`<div class="bwrap">
    <div class="pcol">
      <div class="pager"><button type="button" class="pg" id="cbprev" aria-label="Previous page">‹</button><div><b id="cbtitle"></b><span id="cbnum"></span></div><button type="button" class="pg" id="cbnext" aria-label="Next page">›</button></div>
      <div class="paper" id="cbpaper"></div>
    </div>
    <div class="tools">
      <div class="seg" role="group" aria-label="Tool"><button type="button" data-tool="fill">Tap to fill</button><button type="button" data-tool="brush">Paintbrush</button></div>
      <p class="tip" id="cbtip"></p>
      <div class="sizes" id="cbsizes" role="group" aria-label="Brush size"><button type="button" data-size="8" aria-label="Small brush"><i style="--s:8px"></i></button><button type="button" data-size="16" aria-label="Medium brush"><i style="--s:14px"></i></button><button type="button" data-size="30" aria-label="Large brush"><i style="--s:22px"></i></button></div>
      <div class="crayons" id="cbcrayons"></div>
      <label class="custom"><span class="sw" id="cbswatch"></span>Mix your own color<input type="color" id="cbcustom"></label>
      <div class="row"><button type="button" class="tb cbneedpage" id="cbundo">Undo</button><button type="button" class="tb cbneedpage" id="cbclear">Start over</button></div>
      <div class="row"><button type="button" class="tb pr cbneedpage" id="cbprintc">Print colored</button><button type="button" class="tb pr cbneedpage" id="cbprintb">Print blank</button></div>
      <p class="msg" id="cbmsg" aria-live="polite"></p>
      <p class="note">Your coloring saves automatically. A new page arrives every day!</p>
    </div>
  </div>`;
/* ===== Coloring Book (Toy Workshop, Day 1 hub) ===== */
let PAGES=[];
const pagesReady=fetch('data/coloring-pages.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{PAGES=d}).catch(()=>{});
const CRAYONS=['#d63a35','#8f1f1c','#f08a24','#f5d33f','#c9962e','#8fd16a','#2f9e5a','#1b5a3a','#8ccbf0','#2f6ad0','#1d2d5a','#8a5cd6','#f28bb4','#8b5a3c','#e3c59a','#ffffff','#9aa3b0','#222222'];
const bk={page:0,tool:'fill',color:'#d63a35',size:16,undo:[],st:null};
const bkey=n=>'npav-color-p'+n;
const loadP=n=>{try{const v=JSON.parse(localStorage.getItem(bkey(n)));if(v&&v.f&&v.s)return v}catch(e){}return {f:{},s:[]}};
const saveP=()=>{try{localStorage.setItem(bkey(bk.page),JSON.stringify(bk.st))}catch(e){}};
function pageSVG(n,colored,forPrint){
  const P=PAGES[n],st=colored?loadP(n):{f:{},s:[]};
  const defs=forPrint?'':P.regions.map(([t,a],k)=>`<clipPath id="cbc${k}"><${t} ${a}/></clipPath>`).join('');
  const strokes=k=>st.s.filter(s=>s[0]===k).map(s=>`<path d="${s[3]}" stroke="${s[1]}" stroke-width="${s[2]}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const OL=' fill="none" stroke="#222" stroke-width="4" stroke-linejoin="round" pointer-events="none"';
  const body=P.regions.map(([t,a],k)=>`<${t} ${a}${forPrint?'':` data-r="${k}"`} fill="${st.f[k]||'#ffffff'}"/>`+(forPrint?(strokes(k)?`<g clip-path="url(#pc${k})">${strokes(k)}</g>`:''):`<g id="cbs${k}" clip-path="url(#cbc${k})">${strokes(k)}</g>`)+`<${t} ${a}${OL}/>`).join('');
  const pdefs=forPrint?P.regions.map(([t,a],k)=>strokes(k)?`<clipPath id="pc${k}"><${t} ${a}/></clipPath>`:'').join(''):'';
  const lines=P.decor.map(d=>d[0]==='<'?d:`<path d="${d}"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"${forPrint?' width="1200" height="1500"':''}><defs>${defs}${pdefs}</defs>${body}<g fill="none" stroke="#222" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" pointer-events="none">${lines}</g></svg>`;
}
const unlockedPages=()=>Math.max(1,Math.min(dayOf(now()),25));
function renderBook(){
  const n=bk.page,max=unlockedPages(),paper=$('cbpaper');
  $('cbnum').textContent=`Page ${n+1} of ${max}`;
  $('cbprev').disabled=n<=0;$('cbnext').disabled=n>=max-1;
  if(n>=PAGES.length){$('cbtitle').textContent='Coming soon';paper.innerHTML=`<div class="cbsoon"><b>The elves are still drawing this page!</b><span>Check back soon.</span></div>`;document.querySelectorAll('.cbneedpage').forEach(b=>b.disabled=true);return}
  document.querySelectorAll('.cbneedpage').forEach(b=>b.disabled=false);
  bk.st=loadP(n);bk.undo=[];$('cbtitle').textContent=PAGES[n].title;
  paper.innerHTML=pageSVG(n,true,false);
  const svg=paper.querySelector('svg');svg.id='cbsvg';svg.classList.toggle('brush',bk.tool==='brush');
}
function renderTools(){
  $('cbcrayons').innerHTML=CRAYONS.map(c=>`<button type="button" class="cray${c===bk.color?' on':''}" data-c="${c}" style="--c:${c}" aria-label="Color ${c}"></button>`).join('');
  document.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===bk.tool));
  document.querySelectorAll('[data-size]').forEach(b=>b.classList.toggle('on',+b.dataset.size===bk.size));
  $('cbsizes').hidden=bk.tool!=='brush';
  $('cbtip').textContent=bk.tool==='fill'?'Pick a color, then tap any part of the picture to fill it.':'Paint with your finger or mouse. The brush stays inside the section you start in.';
  $('cbcustom').value=bk.color;$('cbswatch').style.background=bk.color;
  const svg=$('cbsvg');if(svg)svg.classList.toggle('brush',bk.tool==='brush');
}

function goPage(n){bk.page=n;renderBook()}
const paper=$('cbpaper');
const svgPt=(svg,e)=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x.toFixed(1),q.y.toFixed(1)]};
paper.addEventListener('click',e=>{if(bk.tool!=='fill')return;const r=e.target.closest('[data-r]');if(!r)return;const k=+r.dataset.r;
  bk.undo.push({t:'f',k,prev:bk.st.f[k]});bk.st.f[k]=bk.color;r.setAttribute('fill',bk.color);saveP()});
let drawing=null;
paper.addEventListener('pointerdown',e=>{if(bk.tool!=='brush')return;const r=e.target.closest('[data-r]');if(!r)return;e.preventDefault();
  const svg=$('cbsvg'),k=+r.dataset.r,[x,y]=svgPt(svg,e),el=document.createElementNS('http://www.w3.org/2000/svg','path');
  el.setAttribute('stroke',bk.color);el.setAttribute('stroke-width',bk.size);el.setAttribute('fill','none');el.setAttribute('stroke-linecap','round');el.setAttribute('stroke-linejoin','round');
  const d=`M${x} ${y}L${x} ${y}`;el.setAttribute('d',d);$('cbs'+k).appendChild(el);drawing={k,el,d};try{svg.setPointerCapture(e.pointerId)}catch(_){}});
paper.addEventListener('pointermove',e=>{if(!drawing)return;const [x,y]=svgPt($('cbsvg'),e);drawing.d+=`L${x} ${y}`;drawing.el.setAttribute('d',drawing.d)});
const endStroke=()=>{if(!drawing)return;bk.st.s.push([drawing.k,bk.color,bk.size,drawing.d]);bk.undo.push({t:'s'});saveP();drawing=null};
paper.addEventListener('pointerup',endStroke);paper.addEventListener('pointercancel',endStroke);
$('cbcrayons').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b){bk.color=b.dataset.c;renderTools()}});
$('cbcustom').addEventListener('input',e=>{bk.color=e.target.value;$('cbswatch').style.background=bk.color;document.querySelectorAll('.cray').forEach(b=>b.classList.remove('on'))});
document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{bk.tool=b.dataset.tool;renderTools()}));
document.querySelectorAll('[data-size]').forEach(b=>b.addEventListener('click',()=>{bk.size=+b.dataset.size;renderTools()}));
$('cbundo').addEventListener('click',()=>{const u=bk.undo.pop();if(!u)return;if(u.t==='f'){if(u.prev)bk.st.f[u.k]=u.prev;else delete bk.st.f[u.k]}else bk.st.s.pop();saveP();const keep=bk.undo;renderBook();bk.undo=keep});
let clearT;$('cbclear').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Tap again to erase this page';clearT=setTimeout(()=>{delete b.dataset.arm;b.textContent='Start over'},3000);return}
  clearTimeout(clearT);delete b.dataset.arm;b.textContent='Start over';bk.st={f:{},s:[]};saveP();renderBook()});
$('cbprev').addEventListener('click',()=>goPage(bk.page-1));$('cbnext').addEventListener('click',()=>goPage(bk.page+1));

async function printPage(colored){
  const n=bk.page,P=PAGES[n];if(!P)return;
  const svgStr=pageSVG(n,colored,true),fname=P.title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+(colored?'':'-blank')+'.pdf';
  await N.printOrSave({title:P.title,filename:fname,msg:$('cbmsg'),
    makePDF:async J=>{const png=await N.toPNG(svgStr,1200,1500),doc=new J({unit:'pt',format:'letter'});doc.setFontSize(18);doc.text(P.title,306,48,{align:'center'});doc.setFontSize(10);doc.text('North Pole Advent Village',306,64,{align:'center'});doc.addImage(png,'PNG',66,80,480,600);return doc},
    html:`<h1>${esc(P.title)}</h1>${svgStr.replace(' width="1200" height="1500"','')}`,css:'body{text-align:center;font-family:sans-serif}h1{font-size:22px;margin:0 0 8px}svg{width:7in;height:8.75in}'});
}
$('cbprintc').addEventListener('click',()=>printPage(true));$('cbprintb').addEventListener('click',()=>printPage(false));

N.shops.coloring={open(){$('cbmsg').textContent='';renderTools();N.showShop(shell);pagesReady.then(()=>{if(!PAGES.length){$('cbpaper').innerHTML='<div class="cbsoon"><b>The coloring book is stuck shut.</b><span>Please try again in a moment.</span></div>';return}bk.page=Math.min(unlockedPages(),PAGES.length)-1;renderBook()})}};
})();
