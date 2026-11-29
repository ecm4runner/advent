/* ===== Gingerbread Decorating (Gingerbread House, Day 17) ===== */
(()=>{
const N=window.NPAV,{$,esc,ls}=N;
const O='stroke="#4a2a12" stroke-width="2.5" stroke-linejoin="round"',GB='#b5743d',GBD='#8e5428';
const HOUSES={
 cottage:['Cottage',`<rect x="378" y="150" width="40" height="80" fill="${GBD}" ${O}/><rect x="150" y="300" width="300" height="220" fill="${GB}" ${O}/><polygon points="118,312 300,148 482,312" fill="${GBD}" ${O}/><path d="M270 520V445A30 30 0 0 1 330 445V520Z" fill="${GBD}" ${O}/><rect x="180" y="345" width="60" height="55" rx="4" fill="${GBD}" ${O}/><rect x="360" y="345" width="60" height="55" rx="4" fill="${GBD}" ${O}/>`],
 tall:['Tall house',`<rect x="340" y="110" width="34" height="70" fill="${GBD}" ${O}/><rect x="190" y="240" width="220" height="280" fill="${GB}" ${O}/><polygon points="166,252 300,86 434,252" fill="${GBD}" ${O}/><path d="M272 520V452A28 28 0 0 1 328 452V520Z" fill="${GBD}" ${O}/><rect x="215" y="285" width="50" height="50" rx="4" fill="${GBD}" ${O}/><rect x="335" y="285" width="50" height="50" rx="4" fill="${GBD}" ${O}/><circle cx="300" cy="190" r="22" fill="${GBD}" ${O}/><rect x="215" y="370" width="50" height="50" rx="4" fill="${GBD}" ${O}/><rect x="335" y="370" width="50" height="50" rx="4" fill="${GBD}" ${O}/>`],
 cabin:['Log cabin',`<rect x="140" y="250" width="36" height="70" fill="${GBD}" ${O}/><rect x="110" y="350" width="380" height="170" fill="${GB}" ${O}/>${[380,410,440,470,500].map(y=>`<path d="M110 ${y}H490" stroke="${GBD}" stroke-width="3"/>`).join('')}<polygon points="86,362 300,228 514,362" fill="${GBD}" ${O}/><path d="M272 520V462A28 28 0 0 1 328 462V520Z" fill="${GBD}" ${O}/><rect x="150" y="390" width="70" height="55" rx="4" fill="${GBD}" ${O}/><rect x="380" y="390" width="70" height="55" rx="4" fill="${GBD}" ${O}/>`]
};
const gum=c=>`<path d="M-17 12Q-18 -16 0 -17Q18 -16 17 12Z" fill="${c}" ${O}/><path d="M-17 12H17" stroke="#4a2a12" stroke-width="2.5"/><circle cx="-6" cy="-6" r="3" fill="#fff" opacity=".7"/>`;
const STK={
 gumR:['Red gumdrop',gum('#e0403a')],gumG:['Green gumdrop',gum('#3fae68')],gumY:['Yellow gumdrop',gum('#f5c451')],gumP:['Purple gumdrop',gum('#9a6ce0')],
 mint:['Peppermint',(()=>{let s=`<circle r="18" fill="#fff" ${O}/>`;for(let k=0;k<6;k++){const a=k*Math.PI/3,b=a+.52;s+=`<path d="M0 0L${(17*Math.cos(a)).toFixed(1)} ${(17*Math.sin(a)).toFixed(1)}A17 17 0 0 1 ${(17*Math.cos(b)).toFixed(1)} ${(17*Math.sin(b)).toFixed(1)}Z" fill="#d63a35"/>`}return s})()],
 cane:['Candy cane',`<path d="M6 26V-10a9 9 0 0 0 -18 0" fill="none" stroke="#4a2a12" stroke-width="12" stroke-linecap="round"/><path d="M6 26V-10a9 9 0 0 0 -18 0" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M6 26V-10a9 9 0 0 0 -18 0" fill="none" stroke="#d63a35" stroke-width="8" stroke-dasharray="6 6"/>`],
 lolly:['Lollipop',`<rect x="-2.5" y="4" width="5" height="26" fill="#fff" ${O}/><circle cy="-6" r="15" fill="#f28bb4" ${O}/><path d="M0 -6m-9 0a9 9 0 1 0 9 -9a5 5 0 1 0 0 10" fill="none" stroke="#fff" stroke-width="3"/>`],
 gman:['Gingerbread man',`<circle cy="-16" r="9" fill="#c98448" ${O}/><path d="M-6 -8H6L18 -2Q21 2 17 5L8 2V9L14 22Q14 26 9 25L0 15L-9 25Q-14 26 -14 22L-8 9V2L-17 5Q-21 2 -18 -2Z" fill="#c98448" ${O}/><circle cx="-3" cy="-17" r="1.6" fill="#fff"/><circle cx="3" cy="-17" r="1.6" fill="#fff"/><circle cy="0" r="2" fill="#d63a35"/><circle cy="7" r="2" fill="#3fae68"/>`],
 star:['Star cookie',`<polygon points="0,-20 6,-6 20,-6 9,3 13,18 0,9 -13,18 -9,3 -20,-6 -6,-6" fill="#f5c451" ${O}/><polygon points="0,-12 3,-4 11,-4 5,1 7,10 0,5 -7,10 -5,1 -11,-4 -3,-4" fill="none" stroke="#fff" stroke-width="2"/>`],
 heart:['Icing heart',`<path d="M0 16L-15 1A8 8 0 0 1 0 -11A8 8 0 0 1 15 1Z" fill="#f28bb4" ${O}/><path d="M0 9L-9 0" stroke="#fff" stroke-width="2" opacity=".7"/>`],
 flake:['Icing snowflake',`<g stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none">${[0,60,120].map(a=>`<path d="M0 -18V18" transform="rotate(${a})"/>`).join('')}${[0,60,120,180,240,300].map(a=>`<path d="M-5 -12L0 -7L5 -12" transform="rotate(${a})"/>`).join('')}</g>`],
 tree:['Sugar tree',`<polygon points="0,-20 -15,10 15,10" fill="#2f9e5a" ${O}/><rect x="-3" y="10" width="6" height="7" fill="#7a4a2a"/><circle cx="-4" cy="0" r="2" fill="#f5c451"/><circle cx="4" cy="-7" r="2" fill="#d63a35"/><circle cx="3" cy="5" r="2" fill="#fff"/>`],
 wreath:['Wreath',`<circle r="15" fill="none" stroke="#2f9e5a" stroke-width="9"/><circle r="15" fill="none" stroke="#1b7a48" stroke-width="2" stroke-dasharray="3 5"/><path d="M-6 13L0 8L6 13L4 19L0 15L-4 19Z" fill="#d63a35" ${O}/>`],
 dots:['Candy dots',`<circle cx="-10" r="6" fill="#d63a35" ${O}/><circle cx="3" cy="-5" r="6" fill="#2f6ad0" ${O}/><circle cx="6" cy="9" r="6" fill="#f5c451" ${O}/><circle cx="-6" cy="11" r="6" fill="#3fae68" ${O}/>`],
 drop:['Icing drop',`<path d="M0 -14Q12 2 9 9Q5 15 0 15Q-5 15 -9 9Q-12 2 0 -14Z" fill="#fff" stroke="#d8c8b8" stroke-width="2"/>`],
 snowman:['Snowman cookie',`<circle cy="8" r="12" fill="#fff" ${O}/><circle cy="-10" r="9" fill="#fff" ${O}/><rect x="-7" y="-25" width="14" height="8" fill="#2a2a2a"/><rect x="-10" y="-18" width="20" height="3" fill="#2a2a2a"/><polygon points="0,-10 8,-9 0,-7" fill="#f08a24"/><rect x="-9" y="-2" width="18" height="4" fill="#d63a35"/>`]
};
const PENS=[['#ffffff','White icing'],['#f7a8c8','Pink icing'],['#7fd39a','Green icing']];
const SKEY='npav-gingerbread';
let S=Object.assign({house:'cottage',items:[],lines:[]},ls.get(SKEY,{}));let hist=[],tool='move',pen=0,selI=-1;
const shell=N.shopShell('ginger','Gingerbread House','Gingerbread Decorating','gbgame');
shell.querySelector('.sbody').innerHTML=`<div class="bwrap2">
  <div class="bstage"><div class="bframe" id="gbstage"></div>
    <div class="bsel" id="gbsel" hidden><button type="button" class="tb" data-act="smaller" aria-label="Smaller">− Smaller</button><button type="button" class="tb" data-act="bigger" aria-label="Bigger">+ Bigger</button><button type="button" class="tb" data-act="turn" aria-label="Turn">↻ Turn</button><button type="button" class="tb del" data-act="del" aria-label="Delete">Delete</button></div></div>
  <div class="bpanel">
    <p class="dlab">1. Pick your house</p><div class="bhouses" id="gbhouses">${Object.entries(HOUSES).map(([k,[n]])=>`<button type="button" class="it" data-house="${k}"><svg viewBox="80 80 440 460">${HOUSES[k][1]}</svg><span>${n}</span></button>`).join('')}</div>
    <p class="dlab">2. Add candy (tap one, then drag it on the house)</p><div class="bcandy" id="gbcandy">${Object.entries(STK).map(([k,[n,s]])=>`<button type="button" class="it" data-add="${k}" aria-label="Add ${n}"><svg viewBox="-24 -28 48 56">${s}</svg></button>`).join('')}</div>
    <p class="dlab">3. Pipe some icing</p><div class="bpens"><button type="button" class="tb" data-tool="move" id="gbmove">Move candy</button>${PENS.map(([c,n],i)=>`<button type="button" class="tb pen" data-pen="${i}" style="--c:${c}" aria-label="${n}"><i></i>${n}</button>`).join('')}</div>
    <div class="drow3"><button type="button" class="tb" id="gbundo">Undo</button><button type="button" class="tb" id="gbclear">Start over</button><button type="button" class="tb pr" id="gbsave">Save picture</button></div>
    <p class="msg" id="gbmsg" aria-live="polite"></p>
  </div>
</div>`;
const save=()=>ls.set(SKEY,S);
const snap=()=>{hist.push(JSON.stringify(S));if(hist.length>60)hist.shift()};
function sceneSVG(forSave){
  const H=HOUSES[S.house]||HOUSES.cottage;
  const lines=S.lines.map(l=>`<path d="${l.d}" stroke="rgba(90,50,20,.35)" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(1.5 2)"/><path d="${l.d}" stroke="${PENS[l.c]?PENS[l.c][0]:'#fff'}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const items=S.items.map((it,i)=>`<g class="bit${!forSave&&i===selI?' sel':''}" data-i="${i}" transform="translate(${it.x.toFixed(1)} ${it.y.toFixed(1)}) rotate(${it.r}) scale(${it.s})">${!forSave&&i===selI?'<circle r="30" fill="none" stroke="#2f6ad0" stroke-width="2" stroke-dasharray="5 4"/>':''}${STK[it.k]?STK[it.k][1]:''}</g>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"${forSave?' width="1200" height="1200"':''} id="${forSave?'':'gbsvg'}"><rect width="600" height="600" fill="#f6dfe3"/><g fill="#fff" opacity=".6">${[[60,70],[520,90],[90,230],[540,260],[300,40],[180,120],[440,170]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
  <rect y="505" width="600" height="95" fill="#c9a77a"/><ellipse cx="300" cy="530" rx="270" ry="40" fill="#fff" stroke="#d8c8b8" stroke-width="3"/><ellipse cx="300" cy="526" rx="240" ry="30" fill="#eef4fb"/>
  ${H[1]}<g id="${forSave?'':'gblines'}">${lines}</g><g>${items}</g></svg>`;
}
function render(){$('gbstage').innerHTML=sceneSVG(false);
  shell.querySelectorAll('[data-house]').forEach(b=>b.classList.toggle('on',b.dataset.house===S.house));
  shell.querySelectorAll('[data-pen]').forEach(b=>b.classList.toggle('on',tool==='pen'&&+b.dataset.pen===pen));$('gbmove').classList.toggle('on',tool==='move');
  $('gbsel').hidden=selI<0||tool!=='move';$('gbstage').classList.toggle('pen',tool==='pen')}
const pt=e=>{const s=$('gbsvg'),p=s.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(s.getScreenCTM().inverse());return [Math.max(0,Math.min(600,q.x)),Math.max(0,Math.min(600,q.y))]};
let drag=null,stroke=null;
$('gbstage').addEventListener('pointerdown',e=>{if(!$('gbsvg'))return;e.preventDefault();const [x,y]=pt(e);
  if(tool==='pen'){snap();stroke={c:pen,d:`M${x.toFixed(1)} ${y.toFixed(1)}`};S.lines.push(stroke);const g=$('gblines');
    g.insertAdjacentHTML('beforeend',`<path class="live" d="${stroke.d}" stroke="${PENS[pen][0]}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);stroke.el=g.lastElementChild;}
  else{const t=e.target.closest('.bit');if(t){selI=+t.dataset.i;snap();const it=S.items[selI];drag={dx:x-it.x,dy:y-it.y,moved:false};render()}else{selI=-1;render()}}
  try{$('gbstage').setPointerCapture(e.pointerId)}catch(_){}});
$('gbstage').addEventListener('pointermove',e=>{if(!$('gbsvg'))return;
  if(stroke){const [x,y]=pt(e);stroke.d+=`L${x.toFixed(1)} ${y.toFixed(1)}`;stroke.el.setAttribute('d',stroke.d)}
  else if(drag&&selI>=0){const [x,y]=pt(e),it=S.items[selI];it.x=x-drag.dx;it.y=y-drag.dy;drag.moved=true;const g=$('gbsvg').querySelector(`.bit[data-i="${selI}"]`);if(g)g.setAttribute('transform',`translate(${it.x.toFixed(1)} ${it.y.toFixed(1)}) rotate(${it.r}) scale(${it.s})`)}});
const up=()=>{if(stroke){delete stroke.el;stroke=null;save();render()}if(drag){if(!drag.moved)hist.pop();drag=null;save()}};
$('gbstage').addEventListener('pointerup',up);$('gbstage').addEventListener('pointercancel',up);
$('gbcandy').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;snap();S.items.push({k:b.dataset.add,x:240+Math.random()*120,y:300+Math.random()*120,s:1.3,r:0});selI=S.items.length-1;tool='move';save();render()});
$('gbhouses').addEventListener('click',e=>{const b=e.target.closest('[data-house]');if(!b)return;snap();S.house=b.dataset.house;save();render()});
shell.querySelector('.bpens').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.pen!=null){tool='pen';pen=+b.dataset.pen;selI=-1}else tool='move';render()});
$('gbsel').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||selI<0)return;snap();const it=S.items[selI];
  ({smaller:()=>it.s=Math.max(.6,+(it.s-.2).toFixed(2)),bigger:()=>it.s=Math.min(3.4,+(it.s+.2).toFixed(2)),turn:()=>it.r=(it.r+30)%360,del:()=>{S.items.splice(selI,1);selI=-1}})[b.dataset.act]();save();render()});
$('gbundo').addEventListener('click',()=>{const h=hist.pop();if(!h)return;S=JSON.parse(h);selI=-1;save();render()});
let ct;$('gbclear').addEventListener('click',e=>{const b=e.currentTarget;if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Tap again to clear';ct=setTimeout(()=>{delete b.dataset.arm;b.textContent='Start over'},3000);return}
  clearTimeout(ct);delete b.dataset.arm;b.textContent='Start over';snap();S.items=[];S.lines=[];selI=-1;save();render()});
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||selI<0||document.activeElement.tagName==='INPUT')return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();snap();S.items.splice(selI,1);selI=-1;save();render()}});
$('gbsave').addEventListener('click',async()=>{const msg=$('gbmsg');msg.textContent='Snapping a picture…';
  try{const png=await N.toPNG(sceneSVG(true),1200,1200),dl=await N.getDL(),fname='my-gingerbread-house.png';
    if(dl){const bin=atob(png.split(',')[1]),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);await dl.save({filename:fname,data:buf});msg.textContent='Saved!'}
    else{const a=document.createElement('a');a.href=png;a.download=fname;document.body.appendChild(a);a.click();a.remove();msg.textContent='Saved!'}}
  catch(err){msg.textContent=err&&err.code==='declined'?'No problem, nothing was saved.':'Sorry, the picture could not be saved here.'}});
N.shops.gingerbread={open(){selI=-1;tool='move';hist=[];$('gbmsg').textContent='';render();N.showShop(shell)}};
})();
