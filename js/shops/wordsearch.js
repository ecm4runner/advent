/* ===== Daily Word Search (Post Office, Day 8) — word lists live in data/wordsearch.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const CFG={easy:{n:10,dirs:[[0,1],[1,0]],hints:99},hard:{n:14,dirs:[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]],hints:3}};
const HL=['#f5c451','#8fd16a','#8ccbf0','#f28bb4','#c9a6f0','#f08a24','#6fd3c4','#ff9a8a'];
const shell=N.shopShell('wsearch','Post Office','Daily Word Search','wsearch');
shell.querySelector('.sbody').innerHTML=`<div class="wwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-wm="easy">Easy</button><button type="button" data-wm="hard">Hard</button></div><p class="xmode" id="wmode"></p></div>
  <div class="xpick" id="wpick" aria-label="Choose a puzzle"></div>
  <div class="wmain">
    <div class="wleft"><h3 id="wtitle"></h3>
      <div class="wboard" id="wboard"><div class="wgrid" id="wgrid"></div><svg class="wmarks" id="wmarks" aria-hidden="true"></svg></div>
      <div class="xbtns"><button type="button" class="tb" id="whint">Hint</button><button type="button" class="tb" id="wreset">Start over</button><button type="button" class="tb pr" id="wprint">Print</button></div>
      <p class="msg" id="wmsg" aria-live="polite"></p></div>
    <div class="wside"><p class="wcount" id="wcount"></p><ul class="wlist" id="wlist"></ul><p class="note">Drag across the letters to circle a word, or tap the first letter and then the last.</p></div>
  </div>
</div>`;
let ALL=[],DAY=null,mode=ls.get('npav-ws-mode','easy'),G=null,found=[],sel=null,anchor=null,hints=0;
const key=()=>`npav-ws-${mode}-${DAY.day}`;
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function generate(words,cfg,seed0){
  for(let attempt=0;attempt<60;attempt++){
    const R=rng(seed0*97+attempt),n=cfg.n,g=Array.from({length:n},()=>Array(n).fill('')),place={};let ok=true;
    for(const w of words.slice().sort((a,b)=>b.length-a.length)){
      let done=false;
      for(let t=0;t<400&&!done;t++){
        const [dr,dc]=cfg.dirs[Math.floor(R()*cfg.dirs.length)],r=Math.floor(R()*n),c=Math.floor(R()*n),er=r+dr*(w.length-1),ec=c+dc*(w.length-1);
        if(er<0||er>=n||ec<0||ec>=n)continue;
        let fits=true;for(let i=0;i<w.length;i++){const x=g[r+dr*i][c+dc*i];if(x&&x!==w[i]){fits=false;break}}
        if(!fits)continue;
        for(let i=0;i<w.length;i++)g[r+dr*i][c+dc*i]=w[i];place[w]=[r,c,er,ec];done=true;
      }
      if(!done){ok=false;break}
    }
    if(!ok)continue;
    const A='ABCDEFGHIJKLMNOPRSTUVWY';
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(!g[r][c])g[r][c]=A[Math.floor(R()*A.length)];
    return {n,g,place};
  }
  return null;
}
const unlocked=()=>ALL.filter(p=>p.day<=Math.min(dayOf(now()),25));
const solvedList=()=>ls.get(`npav-ws-${mode}-solved`,[]);
const marks=(e,h)=>(e||h)?` <span class="marks">${e?`<b class="ok" title="Easy" aria-label="Easy: ${e}">✓E${e===true?'':' '+e}</b>`:''}${h?`<b class="ok hard" title="Hard" aria-label="Hard: ${h}">✓H${h===true?'':' '+h}</b>`:''}</span>`:'';
function pick(){const se=ls.get('npav-ws-easy-solved',[])||[],sh=ls.get('npav-ws-hard-solved',[])||[];$('wpick').innerHTML=unlocked().map(p=>`<button type="button" class="xchip${DAY&&p.day===DAY.day?' on':''}" data-d="${p.day}"><span>Dec ${p.day}</span>${esc(p.title)}${marks(se.includes(p.day),sh.includes(p.day))}</button>`).join('')}
function load(day){
  DAY=ALL.find(p=>p.day===day);const words=DAY[mode].map(w=>w.toUpperCase());
  G=generate(words,CFG[mode],day*(mode==='hard'?31:17));G.words=words.filter(w=>G.place[w]);
  const st=ls.get(key(),{f:[],h:CFG[mode].hints});found=st.f.filter(w=>G.place[w]);hints=st.h;anchor=null;sel=null;
  shell.querySelectorAll('[data-wm]').forEach(b=>b.classList.toggle('on',b.dataset.wm===mode));
  $('wmode').textContent=mode==='hard'?'Hard: 14×14 grid, words hide in every direction, even diagonal and backwards. 3 hints.':'Easy: words read across (left to right) and down.';
  $('wtitle').textContent=`December ${DAY.day}: ${DAY.title}`;$('wmsg').textContent='';
  const gr=$('wgrid');gr.style.setProperty('--n',G.n);
  gr.innerHTML=G.g.map((row,r)=>row.map((ch,c)=>`<span class="wc" data-r="${r}" data-c="${c}">${ch}</span>`).join('')).join('');
  $('wmarks').setAttribute('viewBox',`0 0 ${G.n} ${G.n}`);
  pick();render();
}
function save(){ls.set(key(),{f:found,h:hints})}
function line(a,b,col,cls=''){return `<line class="${cls}" x1="${a[1]+.5}" y1="${a[0]+.5}" x2="${b[1]+.5}" y2="${b[0]+.5}" stroke="${col}" stroke-width=".78" stroke-linecap="round"/>`}
function render(){
  let m=found.map(w=>{const p=G.place[w];return line([p[0],p[1]],[p[2],p[3]],HL[G.words.indexOf(w)%HL.length],'f')}).join('');
  if(sel)m+=line(sel.a,sel.b,'rgba(47,106,208,.35)','s');
  if(anchor&&!sel)m+=line(anchor,anchor,'rgba(47,106,208,.35)','s');
  $('wmarks').innerHTML=m;
  $('wlist').innerHTML=G.words.slice().sort().map(w=>`<li class="${found.includes(w)?'done':''}" style="--hl:${HL[G.words.indexOf(w)%HL.length]}">${w}</li>`).join('');
  $('wcount').innerHTML=`Found <b>${found.length}</b> of ${G.words.length}`;
  $('whint').textContent=mode==='hard'?`Hint (${hints} left)`:'Hint';$('whint').disabled=mode==='hard'&&hints<=0||found.length===G.words.length;
}
function cellAt(x,y){const el=document.elementFromPoint(x,y);return el&&el.classList&&el.classList.contains('wc')?[+el.dataset.r,+el.dataset.c]:null}
function straight(a,b){const dr=b[0]-a[0],dc=b[1]-a[1];if(dr===0||dc===0||Math.abs(dr)===Math.abs(dc))return b;
  const d=Math.max(Math.abs(dr),Math.abs(dc)),opts=[[Math.sign(dr)*d,0],[0,Math.sign(dc)*d],[Math.sign(dr)*d,Math.sign(dc)*d]];
  let best=opts[0],bd=1e9;opts.forEach(([r,c])=>{const dd=(r-dr)**2+(c-dc)**2;if(dd<bd){bd=dd;best=[r,c]}});
  return [Math.max(0,Math.min(G.n-1,a[0]+best[0])),Math.max(0,Math.min(G.n-1,a[1]+best[1]))]}
function tryWord(a,b){
  const dr=Math.sign(b[0]-a[0]),dc=Math.sign(b[1]-a[1]),len=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))+1;
  let s='';for(let i=0;i<len;i++)s+=G.g[a[0]+dr*i][a[1]+dc*i];const rv=[...s].reverse().join('');
  const w=G.words.find(x=>!found.includes(x)&&(x===s||x===rv));
  if(w){found.push(w);save();$('wmsg').textContent=`You found ${w}!`;
    if(found.length===G.words.length){const sl=solvedList();if(!sl.includes(DAY.day))ls.set(`npav-ws-${mode}-solved`,[...sl,DAY.day]);$('wmsg').innerHTML='<span class="win">You found every word! Super sleuthing, elf!</span>';pick()}}
  else if(len>1)$('wmsg').textContent='';
  return !!w;
}
let down=null,moved=false;
$('wgrid').addEventListener('pointerdown',e=>{const c=cellAt(e.clientX,e.clientY);if(!c)return;e.preventDefault();down=c;moved=false;sel={a:c,b:c};render();try{$('wgrid').setPointerCapture(e.pointerId)}catch(_){}});
$('wgrid').addEventListener('pointermove',e=>{if(!down)return;const c=cellAt(e.clientX,e.clientY);if(!c)return;const b=straight(down,c);if(b[0]!==sel.b[0]||b[1]!==sel.b[1]){sel.b=b;moved=true;render()}});
const up=()=>{if(!down)return;const a=down;down=null;
  if(!moved){if(anchor&&(anchor[0]!==a[0]||anchor[1]!==a[1])){const b=straight(anchor,a);tryWord(anchor,b);anchor=null}else anchor=anchor?null:a;sel=null;return render()}
  tryWord(sel.a,sel.b);sel=null;anchor=null;render()};
$('wgrid').addEventListener('pointerup',up);$('wgrid').addEventListener('pointercancel',()=>{down=null;sel=null;render()});
$('whint').addEventListener('click',()=>{const left=G.words.filter(w=>!found.includes(w));if(!left.length)return;if(mode==='hard'){if(hints<=0)return;hints--;save()}
  const w=left[Math.floor(Math.random()*left.length)],p=G.place[w],el=$('wgrid').querySelector(`[data-r="${p[0]}"][data-c="${p[1]}"]`);
  el.classList.remove('hint');void el.offsetWidth;el.classList.add('hint');$('wmsg').textContent=`Look for a word starting at the flashing letter.`;render()});
let rt;$('wreset').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Tap again to start over';rt=setTimeout(()=>{delete b.dataset.arm;b.textContent='Start over'},3000);return}
  clearTimeout(rt);delete b.dataset.arm;b.textContent='Start over';found=[];save();$('wmsg').textContent='';render()});
$('wpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
shell.querySelectorAll('[data-wm]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.wm)return;mode=b.dataset.wm;ls.set('npav-ws-mode',mode);load(DAY.day)}));
$('wprint').addEventListener('click',()=>{
  const n=G.n,list=G.words.slice().sort();
  N.printOrSave({title:DAY.title,filename:`word-search-dec-${DAY.day}${mode==='hard'?'-hard':''}.pdf`,msg:$('wmsg'),
    makePDF:J=>{const doc=new J({unit:'pt',format:'letter'}),sz=Math.min(36,460/n),gx=306-n*sz/2,gy=96;
      doc.setFont('helvetica','bold');doc.setFontSize(20);doc.text(DAY.title,306,52,{align:'center'});doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(`North Pole Advent Village Word Search · December ${DAY.day}${mode==='hard'?' · Hard':''}`,306,70,{align:'center'});
      doc.setFont('courier','bold');doc.setFontSize(sz*.62);G.g.forEach((row,r)=>row.forEach((ch,c)=>doc.text(ch,gx+c*sz+sz/2,gy+r*sz+sz*.68,{align:'center'})));
      doc.setLineWidth(1.2);doc.rect(gx-6,gy-6,n*sz+12,n*sz+12);
      doc.setFont('helvetica','normal');doc.setFontSize(12);const y0=gy+n*sz+36;list.forEach((w,i)=>doc.text(w,60+(i%3)*170,y0+Math.floor(i/3)*20));return doc},
    html:`<h1 style="text-align:center;margin:0">${esc(DAY.title)}</h1><p style="text-align:center;margin:4px 0 14px;font-size:12px">North Pole Advent Village Word Search · December ${DAY.day}</p><table style="margin:0 auto;border:2px solid #222;border-collapse:collapse;font:700 20px 'Courier New',monospace">${G.g.map(row=>`<tr>${row.map(ch=>`<td style="width:30px;height:30px;text-align:center">${ch}</td>`).join('')}</tr>`).join('')}</table><div style="columns:3;margin-top:20px;font-size:15px">${list.map(w=>`<div style="margin:0 0 6px">${w}</div>`).join('')}</div>`,
    css:'body{font-family:Arial,sans-serif}'});
});
const ready=fetch('data/wordsearch.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ALL=d.sort((a,b)=>a.day-b.day)}).catch(()=>{});
N.shops.wordsearch={open(){N.showShop(shell);ready.then(()=>{const u=unlocked();if(!u.length){$('wtitle').textContent='The puzzles are lost in the mail. Please try again in a moment.';return}load(u[u.length-1].day)})}};
})();
