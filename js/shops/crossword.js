/* ===== Daily Crossword (Elf School, Day 6) — puzzles live in data/crosswords.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const shell=N.shopShell('xword','Elf School','Daily Crossword','xword');
shell.querySelector('.sbody').innerHTML=`<div class="xwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-xm="easy">Easy</button><button type="button" data-xm="hard">Hard</button></div><p class="xmode" id="xmode"></p></div>
  <div class="xpick" id="xpick" aria-label="Choose a puzzle"></div>
  <div class="xmain">
    <div class="xleft">
      <h3 id="xtitle"></h3>
      <div class="xclue" id="xclue"><button type="button" class="xnav" id="xprevw" aria-label="Previous clue">‹</button><p id="xcluetext" aria-live="polite"></p><button type="button" class="xnav" id="xnextw" aria-label="Next clue">›</button></div>
      <div class="xgrid" id="xgrid"></div>
      <div class="xbtns"><button type="button" class="tb" id="xcheck">Check</button><button type="button" class="tb" id="xrl">Reveal letter</button><button type="button" class="tb" id="xrw">Reveal word</button><button type="button" class="tb" id="xclear">Clear</button><button type="button" class="tb" id="xbankbtn" aria-expanded="false">Show word list</button><button type="button" class="tb pr" id="xprint">Print</button></div>
      <div class="xbank" id="xbank" hidden></div>
      <p class="msg" id="xmsg" aria-live="polite"></p>
    </div>
    <div class="xclues"><section><h4>Across</h4><ol id="xa"></ol></section><section><h4>Down</h4><ol id="xd"></ol></section></div>
  </div>
</div>`;
let ALL=[],DAY=null,P=null,fill={},dir='A',cur=null,cellW={},bad=new Set(),mode=ls.get('npav-xw-mode','easy'),rev={l:3,w:1},bankOpen=false;
const fkey=d=>(mode==='hard'?'npav-xwh-':'npav-xw-')+d,skey=()=>mode==='hard'?'npav-xwh-solved':'npav-xw-solved',rkey=d=>'npav-xwh-rev-'+d;
const K=(r,c)=>r+','+c;
const cells=w=>[...w.answer].map((_,i)=>w.dir==='A'?[w.row,w.col+i]:[w.row+i,w.col]);
const unlocked=()=>ALL.filter(p=>p.day<=Math.min(dayOf(now()),25));
const solved=()=>ls.get(skey(),[]);
function pickers(){
  const se=ls.get('npav-xw-solved',[])||[],sh=ls.get('npav-xwh-solved',[])||[];
  const marks=d=>(se.includes(d)||sh.includes(d))?` <span class="marks">${se.includes(d)?'<b class="ok" title="Solved on Easy" aria-label="solved on Easy">✓E</b>':''}${sh.includes(d)?'<b class="ok hard" title="Solved on Hard" aria-label="solved on Hard">✓H</b>':''}</span>`:'';
  $('xpick').innerHTML=unlocked().map(p=>`<button type="button" class="xchip${P&&p.day===P.day?' on':''}" data-d="${p.day}"><span>Dec ${p.day}</span>${esc(p.title)}${marks(p.day)}</button>`).join('');
}
function load(day){
  if(bankOpen){bankOpen=false;const bb=$('xbankbtn');bb.textContent='Show word list';bb.setAttribute('aria-expanded','false')}
  DAY=ALL.find(p=>p.day===day);P=Object.assign({day:DAY.day,title:DAY.title},DAY[mode]);fill=ls.get(fkey(day),{});bad=new Set();cellW={};rev=ls.get(rkey(day),{l:3,w:1});
  shell.querySelectorAll('[data-xm]').forEach(b=>b.classList.toggle('on',b.dataset.xm===mode));
  $('xmode').textContent=mode==='hard'?`Hard: ${P.words.length} words, trickier clues, 3 letter reveals and 1 word reveal per puzzle.`:'Easy: friendly clues. Stuck? Open the word list.';
  $('xbankbtn').hidden=mode==='hard';$('xbank').hidden=mode==='hard'||!bankOpen;
  P.words.forEach((w,i)=>cells(w).forEach(([r,c])=>{(cellW[K(r,c)]=cellW[K(r,c)]||{})[w.dir]=i}));
  const nums={};P.words.forEach(w=>nums[K(w.row,w.col)]=w.n);
  const g=$('xgrid');g.classList.remove('solved');g.style.setProperty('--c',P.cols);g.style.setProperty('--r',P.rows);
  let h='';for(let r=0;r<P.rows;r++)for(let c=0;c<P.cols;c++){const k=K(r,c);
    h+=cellW[k]?`<div class="cell" data-k="${k}">${nums[k]?`<span class="num">${nums[k]}</span>`:''}<input data-k="${k}" maxlength="1" inputmode="text" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Row ${r+1}, column ${c+1}" value="${esc(fill[k]||'')}"></div>`:'<div class="blk"></div>'}
  g.innerHTML=h;
  ['A','D'].forEach(d=>$(d==='A'?'xa':'xd').innerHTML=P.words.map((w,i)=>w.dir===d?`<li data-w="${i}" value="${w.n}"><button type="button" data-w="${i}"><b>${w.n}</b><span>${esc(w.clue)}</span><i>(${w.answer.length})</i></button></li>`:'').join(''));
  $('xtitle').textContent=`December ${P.day}: ${P.title}`;$('xmsg').textContent='';revBtns();bank();done(true);
  const w0=P.words.find(w=>w.dir==='A')||P.words[0];dir=w0.dir;cur=K(w0.row,w0.col);pickers();paint();
}
const word=()=>{const m=cellW[cur]||{};return P.words[m[dir]!=null?m[dir]:m[dir==='A'?'D':'A']]};
function paint(focus){
  if(!cellW[cur])return;const m=cellW[cur];if(m[dir]==null)dir=dir==='A'?'D':'A';
  const w=word(),on=new Set(cells(w).map(([r,c])=>K(r,c)));
  $('xgrid').querySelectorAll('.cell').forEach(el=>{const k=el.dataset.k;el.classList.toggle('hl',on.has(k));el.classList.toggle('cur',k===cur);el.classList.toggle('bad',bad.has(k))});
  shell.querySelectorAll('.xclues li').forEach(li=>li.classList.toggle('on',P.words[+li.dataset.w]===w));
  $('xcluetext').innerHTML=`<b>${w.n} ${w.dir==='A'?'Across':'Down'}</b> ${esc(w.clue)}`;
  if(focus!==false){const inp=$('xgrid').querySelector(`input[data-k="${cur}"]`);if(inp&&document.activeElement!==inp)inp.focus({preventScroll:true})}
}
function setCell(k,v){if(v)fill[k]=v;else delete fill[k];bad.delete(k);const inp=$('xgrid').querySelector(`input[data-k="${k}"]`);if(inp)inp.value=v||'';ls.set(fkey(P.day),fill);bank()}
const right=w=>cells(w).every(([r,c],i)=>fill[K(r,c)]===w.answer[i]);
function bank(){if(mode==='hard'||!bankOpen)return;$('xbank').innerHTML=`<p>Word list</p><ul>${P.words.map(w=>w.answer).sort().map(a=>{const done=P.words.some(w=>w.answer===a&&right(w));return `<li class="${done?'done':''}">${a}</li>`}).join('')}</ul>`}
function revBtns(){const h=mode==='hard';$('xrl').textContent=h?`Reveal letter (${rev.l} left)`:'Reveal letter';$('xrw').textContent=h?`Reveal word (${rev.w} left)`:'Reveal word';$('xrl').disabled=h&&rev.l<=0;$('xrw').disabled=h&&rev.w<=0}
function step(n){const cs=cells(word()).map(([r,c])=>K(r,c)),i=cs.indexOf(cur),j=i+n;if(j>=0&&j<cs.length){cur=cs[j];paint()}}
function nextWord(n){const order=[...P.words.filter(w=>w.dir==='A'),...P.words.filter(w=>w.dir==='D')],i=order.indexOf(word()),w=order[(i+n+order.length)%order.length];dir=w.dir;const cs=cells(w).map(([r,c])=>K(r,c));cur=cs.find(k=>!fill[k])||cs[0];paint()}
function done(quiet){
  const g=shell.querySelector('.xgrid'),all=Object.keys(cellW);
  if(!all.every(k=>fill[k])){if(g.classList.contains('solved')){g.classList.remove('solved');$('xmsg').textContent=''}return}
  const ok=P.words.every(right);
  if(!ok&&g.classList.contains('solved')){g.classList.remove('solved');$('xmsg').textContent=''}
  if(quiet){if(ok){g.classList.add('solved');$('xmsg').innerHTML='<span class="xres good">✓ You solved it! Great job, smart elf! 🎉</span>'}return}
  if(ok){if(g.classList.contains('solved'))return;const s=solved();if(!s.includes(P.day))ls.set(skey(),[...s,P.day]);checkResult(0,'You solved it! Great job, smart elf! 🎉');shell.querySelector('.xgrid').classList.add('solved');pickers()}
  else if(!$('xmsg').querySelector('.xres.bad.full'))checkResult(1,mode==='hard'?'All filled in, but something is not quite right. Press Check to see how many letters are off.':'All filled in, but something is not quite right. Press Check to see which letters!'),$('xmsg').querySelector('.xres').classList.add('full');
}
$('xgrid').addEventListener('focusin',e=>{const k=e.target.dataset.k;if(!k)return;if(k!==cur){cur=k;paint(false)}e.target.select()});
$('xgrid').addEventListener('mousedown',e=>{const el=e.target.closest('.cell');if(!el)return;const k=el.dataset.k;if(k===cur){const m=cellW[k];if(m.A!=null&&m.D!=null){dir=dir==='A'?'D':'A';paint()}}});
$('xgrid').addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const v=(e.target.value.toUpperCase().match(/[A-Z]/g)||[]).pop()||'';setCell(k,v);if(v)step(1);else paint();done()});
$('xgrid').addEventListener('keydown',e=>{const k=e.target.dataset.k;if(!k)return;
  if(e.key==='Backspace'&&!fill[k]){e.preventDefault();const cs=cells(word()).map(([r,c])=>K(r,c)),i=cs.indexOf(k);if(i>0){cur=cs[i-1];setCell(cur,'');paint()}return}
  const mv={ArrowLeft:[0,-1,'A'],ArrowRight:[0,1,'A'],ArrowUp:[-1,0,'D'],ArrowDown:[1,0,'D']}[e.key];
  if(mv){e.preventDefault();if(dir!==mv[2]&&cellW[k][mv[2]]!=null){dir=mv[2];return paint()}let [r,c]=k.split(',').map(Number);for(let s=0;s<20;s++){r+=mv[0];c+=mv[1];if(r<0||c<0||r>=P.rows||c>=P.cols)break;if(cellW[K(r,c)]){cur=K(r,c);break}}return paint()}
  if(e.key==='Tab'||e.key==='Enter'){e.preventDefault();nextWord(e.shiftKey?-1:1)}
  if(e.key===' '){e.preventDefault();const m=cellW[k];if(m.A!=null&&m.D!=null){dir=dir==='A'?'D':'A';paint()}}
});
shell.querySelector('.xclues').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=P.words[+b.dataset.w];dir=w.dir;const cs=cells(w).map(([r,c])=>K(r,c));cur=cs.find(k=>!fill[k])||cs[0];paint()});
$('xpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
$('xprevw').addEventListener('click',()=>nextWord(-1));$('xnextw').addEventListener('click',()=>nextWord(1));
function checkResult(n,txt){ /* make the Check result impossible to miss: colored banner + grid shake (wrong) or glow (all right) */
  const m=$('xmsg'),g=shell.querySelector('.xgrid');const cls=n<0?'info':n?'bad':'good',ic=n<0?'✏️':n?'✗':'✓';m.innerHTML=`<span class="xres ${cls}">${ic} ${txt}</span>`;
  g.classList.remove('xshake','xglow');void g.offsetWidth;if(n>=0)g.classList.add(n?'xshake':'xglow');setTimeout(()=>g.classList.remove('xshake','xglow'),900);
  const r=m.getBoundingClientRect();if(r.top<60||r.bottom>innerHeight)m.scrollIntoView({block:'center',behavior:'smooth'})}
$('xcheck').addEventListener('click',()=>{bad=new Set();P.words.forEach(w=>cells(w).forEach(([r,c],i)=>{const k=K(r,c);if(fill[k]&&fill[k]!==w.answer[i])bad.add(k)}));
  const filled=Object.values(fill).filter(Boolean).length;
  if(!filled){checkResult(-1,'Nothing to check yet. Start filling in some letters!');return paint()}
  if(mode==='hard'){const n=bad.size;bad=new Set();checkResult(n,n?`${n} letter${n>1?'s are':' is'} not right yet. Hard mode won't say which!`:'Everything you have filled in so far is correct!');return paint()}
  checkResult(bad.size,bad.size?`${bad.size} letter${bad.size>1?'s are':' is'} not right yet (marked in red).`:'Everything you have filled in so far is correct!');paint()});
const ansAt=k=>{const [r,c]=k.split(',').map(Number),m=cellW[k],w=P.words[m.A!=null?m.A:m.D];return w.answer[w.dir==='A'?c-w.col:r-w.row]};
const reveal=list=>{list.forEach(([r,c])=>setCell(K(r,c),ansAt(K(r,c))));paint();done()};
$('xrl').addEventListener('click',()=>{const [r,c]=cur.split(',').map(Number);if(mode==='hard'){if(rev.l<=0)return;if(fill[cur]===ansAt(cur)){$('xmsg').textContent='That letter is already right!';return}rev.l--;ls.set(rkey(P.day),rev);revBtns()}reveal([[r,c]])});
$('xrw').addEventListener('click',()=>{if(mode==='hard'){if(rev.w<=0)return;if(right(word())){$('xmsg').textContent='That word is already right!';return}rev.w--;ls.set(rkey(P.day),rev);revBtns()}reveal(cells(word()))});
$('xbankbtn').addEventListener('click',e=>{bankOpen=!bankOpen;e.currentTarget.textContent=bankOpen?'Hide word list':'Show word list';e.currentTarget.setAttribute('aria-expanded',bankOpen);$('xbank').hidden=!bankOpen;bank()});
shell.querySelectorAll('[data-xm]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.xm)return;mode=b.dataset.xm;ls.set('npav-xw-mode',mode);load(DAY.day)}));
let clr;$('xclear').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Tap again to clear';clr=setTimeout(()=>{delete b.dataset.arm;b.textContent='Clear'},3000);return}
  clearTimeout(clr);delete b.dataset.arm;b.textContent='Clear';fill={};ls.set(fkey(P.day),fill);load(P.day)});
$('xprint').addEventListener('click',()=>{
  const A=P.words.filter(w=>w.dir==='A'),D=P.words.filter(w=>w.dir==='D'),nums={};P.words.forEach(w=>nums[K(w.row,w.col)]=w.n);
  N.printOrSave({title:P.title,filename:`crossword-dec-${P.day}${mode==='hard'?'-hard':''}.pdf`,msg:$('xmsg'),
    makePDF:J=>{const doc=new J({unit:'pt',format:'letter'}),sz=Math.min(34,440/Math.max(P.rows,P.cols)),gx=306-P.cols*sz/2,gy=92;
      doc.setFont('helvetica','bold');doc.setFontSize(20);doc.text(P.title,306,52,{align:'center'});doc.setFont('helvetica','normal');doc.setFontSize(10);doc.text(`North Pole Advent Village Daily Crossword · December ${P.day}`,306,70,{align:'center'});
      doc.setLineWidth(1.2);for(const k in cellW){const [r,c]=k.split(',').map(Number);doc.rect(gx+c*sz,gy+r*sz,sz,sz);if(nums[k]){doc.setFontSize(7.5);doc.text(String(nums[k]),gx+c*sz+2,gy+r*sz+8)}}
      let y=gy+P.rows*sz+30;const col=(list,x,title)=>{let yy=y;doc.setFont('helvetica','bold');doc.setFontSize(13);doc.text(title,x,yy);yy+=18;doc.setFont('helvetica','normal');doc.setFontSize(10.5);
        list.forEach(w=>{const ln=doc.splitTextToSize(`${w.n}. ${w.clue} (${w.answer.length})`,236);if(yy+ln.length*13>760){doc.addPage();yy=60}doc.text(ln,x,yy);yy+=ln.length*13+4})};
      col(A,60,'Across');col(D,320,'Down');return doc},
    html:`<h1 style="text-align:center;margin:0">${esc(P.title)}</h1><p style="text-align:center;margin:4px 0 14px;font-size:12px">North Pole Advent Village Daily Crossword · December ${P.day}</p><table style="border-collapse:collapse;margin:0 auto">${Array.from({length:P.rows},(_,r)=>`<tr>${Array.from({length:P.cols},(_,c)=>{const k=K(r,c);return cellW[k]?`<td style="width:30px;height:30px;border:1.5px solid #222;vertical-align:top;font-size:9px;padding:1px">${nums[k]||''}</td>`:'<td style="width:30px;height:30px"></td>'}).join('')}</tr>`).join('')}</table><div style="display:flex;gap:30px;margin-top:20px;font-size:13px"><div style="flex:1"><h3>Across</h3>${A.map(w=>`<p style="margin:0 0 5px">${w.n}. ${esc(w.clue)} (${w.answer.length})</p>`).join('')}</div><div style="flex:1"><h3>Down</h3>${D.map(w=>`<p style="margin:0 0 5px">${w.n}. ${esc(w.clue)} (${w.answer.length})</p>`).join('')}</div></div>`,
    css:'body{font-family:Arial,sans-serif}'});
});
const ready=fetch('data/crosswords.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ALL=d.sort((a,b)=>a.day-b.day)}).catch(()=>{});
N.shops.crossword={open(){N.showShop(shell);ready.then(()=>{const u=unlocked();if(!u.length){$('xtitle').textContent='The puzzles are stuck in the snow. Please try again in a moment.';return}load(u[u.length-1].day)})}};
})();
