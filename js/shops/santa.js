/* ===== Santa's House (Day 25) — letter from Santa + "Your Advent" scrapbook ===== */
(()=>{
const N=window.NPAV,{$,esc,ls}=N,E=window.NPAV_ELF,SN=window.NPAV_SNOW;
const shell=N.shopShell('santa',"Santa's House",'Merry Christmas!','santahouse');
shell.querySelector('.sbody').innerHTML=`<div class="xwrap"><article class="xletter" id="xletter"></article>
  <div class="xbtns"><button type="button" class="xbtn" id="xcolor">🎨 Color the Christmas page</button><button type="button" class="tb" id="xprint">Print Santa's letter</button></div><p class="xmsg" id="xmsg" aria-live="polite"></p>
  <section class="xbook" aria-labelledby="xbh"><h3 id="xbh">Your Advent scrapbook</h3><div id="xbook"></div></section></div>`;
const safe=f=>{try{return f()}catch(e){return null}};
function names(){
  const elf=safe(()=>E.made()?(E.load().name||'').trim():'')||'';
  const snow=safe(()=>SN.made()?(SN.load().name||'').trim():'')||'';
  const st=(ls.get('npav-stories-mine',[])||[]).find(x=>x.day===25&&x.words&&(x.words[0]||'').trim());
  const me=st?st.words[0].trim():'';
  return{elf,snow,me,to:me||elf||'Friend'}}
function opened(){return safe(()=>JSON.parse(localStorage.getItem('npav-opened')||'[]').length)||0}
function letter(){
  const n=names(),o=opened(),stories=(ls.get('npav-stories-mine',[])||[]).length,carols=Object.keys(ls.get('npav-bells-played',{})||{}).length;
  const p=[`Merry Christmas! Last night was the busiest night of my whole year, but I still made time to fly low over the village and look in on everyone.`];
  if(n.elf&&n.me)p.push(`Your elf, ${esc(n.elf)}, told me what a wonderful helper you have been all December.`);
  else if(n.elf)p.push(`The whole workshop has been talking about what a wonderful helper you have been all December.`);
  p.push(`The elves tell me ${o>=25?'you opened every single door in the village':o>1?`you opened ${o} doors in the village`:'you found your way to my front door'} this Advent${n.snow?`, and as the reindeer and I flew past the Snowman Factory, ${esc(n.snow)} waved to us from the roof`:''}.`);
  if(stories)p.push(`The Story Library read me your stories, and I laughed so hard my belly shook like a bowl full of jelly.`);
  if(carols)p.push(`Mrs. Claus says she heard the Music Hall bells ringing ${carols>1?'carols':'a carol'} all the way from our kitchen. It made her smile.`);
  p.push(`Thank you for spending your Advent with all of us at the North Pole. Be kind, stay curious, and keep a little Christmas in your heart all year long.`);
  p.push(`The village stays open through the holidays, so come back and play any time you like.`);
  return{to:n.to,p,n}}
const SANTA=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="#7a1f2a"/><path d="M30 52Q34 18 70 20Q98 24 100 50Z" fill="#d63a35" stroke="#2a1a10" stroke-width="3"/><circle cx="100" cy="48" r="8" fill="#fff" stroke="#2a1a10" stroke-width="3"/>
 <circle cx="60" cy="62" r="24" fill="#f6c9a4" stroke="#2a1a10" stroke-width="3"/><path d="M34 62Q30 102 60 106Q90 102 86 62Q72 78 60 76Q48 78 34 62Z" fill="#fff" stroke="#2a1a10" stroke-width="3"/>
 <rect x="28" y="46" width="64" height="13" rx="6.5" fill="#fff" stroke="#2a1a10" stroke-width="3"/><circle cx="51" cy="62" r="3" fill="#2a1a10"/><circle cx="69" cy="62" r="3" fill="#2a1a10"/><circle cx="60" cy="70" r="5" fill="#e88a8a"/>
 <path d="M48 78Q60 72 72 78Q66 84 60 80Q54 84 48 78Z" fill="#fff" stroke="#2a1a10" stroke-width="2.5"/><path d="M52 88Q60 94 68 88" fill="none" stroke="#2a1a10" stroke-width="2.5" stroke-linecap="round"/></svg>`;
function renderLetter(){const L=letter();
  $('xletter').innerHTML=`<div class="xsanta">${SANTA}</div><p class="xfrom">From the desk of Santa Claus · North Pole · December 25</p>
   <p class="xdear">Dear ${esc(L.to)},</p>${L.p.map(t=>`<p>${t}</p>`).join('')}
   <p class="xsign">With love and a great big Ho Ho Ho,<span>Santa</span></p>`}
function rows(){const best=(k)=>Math.max(...['easy','hard'].map(m=>+ls.get(k+m,0)||0)),out=[],bn=d=>safe(()=>N.buildingName(d-1))||'Day '+d;
  const add=(d,v,unit)=>{if(v>0)out.push({d,b:bn(d),v,unit})};
  const mem=['easy','medium','hard'].map(m=>ls.get('npav-mem-best-'+m,null)).filter(x=>x&&x.moves);if(mem.length)out.push({d:4,b:bn(4),v:Math.min(...mem.map(x=>x.moves)),unit:'moves (fewest)'});
  add(5,+ls.get('npav-catch-best',0),'points');
  const xw=(ls.get('npav-xw-solved',[])||[]).length+(ls.get('npav-xwh-solved',[])||[]).length;add(6,xw,xw===1?'crossword solved':'crosswords solved');
  add(7,+ls.get('npav-stack-best',0),'points');add(11,+ls.get('npav-sled-best',0),'points');add(13,+ls.get('npav-m3-best',0),'points');add(14,+ls.get('npav-train-best',0),'points');
  add(18,best('npav-bells-best-'),'rounds');add(20,best('npav-snowfight-best-'),'points');
  const lt=['easy','hard'].reduce((a,m)=>a+Math.max(0,(+ls.get('npav-lights-level-'+m,1)||1)-1),0);add(21,lt,lt===1?'tower lit':'towers lit');
  add(22,best('npav-bowl-best-'),'points');add(23,best('npav-fly-best-'),'points');add(24,best('npav-pack-best-'),'points');
  return out}
function renderBook(){const n=names(),o=opened(),stories=(ls.get('npav-stories-mine',[])||[]).length,carols=Object.keys(ls.get('npav-bells-played',{})||{}).length,r=rows();
  const elf=safe(()=>E.made()?E.svg(E.load(),{bg:false,name:false}):'');const snow=safe(()=>SN.made()?SN.svg(SN.load(),{bg:false,name:false,gid:'xsm'}):'');
  $('xbook').innerHTML=`<div class="xpics">
     <figure>${elf||'<div class="xnone">🧝</div>'}<figcaption>${elf?esc(n.elf||'Your elf'):'Make your elf with the My elf button'}</figcaption></figure>
     <figure>${snow||'<div class="xnone">⛄</div>'}<figcaption>${snow?esc(n.snow||'Your snowman'):'Build a snowman at the Snowman Factory'}</figcaption></figure></div>
   <ul class="xstats"><li><b>${Math.min(o,25)}</b><span>of 25 doors opened</span></li><li><b>${stories}</b><span>${stories===1?'story':'stories'} written</span></li><li><b>${carols}</b><span>of 8 carols played</span></li></ul>
   ${r.length?`<h4>Your best scores</h4><ul class="xscores">${r.map(x=>`<li><span>${esc(x.b)}</span><b>${x.v}</b><small>${esc(x.unit)}</small></li>`).join('')}</ul>`:'<p class="xnone2">Play the games around the village and your best scores will show up here.</p>'}`}
function printLetter(){const L=letter();
  N.printOrSave({title:"A letter from Santa",filename:'letter-from-santa.pdf',msg:$('xmsg'),
   makePDF:J=>{const doc=new J({unit:'pt',format:'letter'}),X=78,Wd=456;doc.setDrawColor(122,31,42);doc.setLineWidth(4);doc.rect(36,36,540,720);doc.setLineWidth(1);doc.rect(46,46,520,700);
     doc.setFont('times','italic');doc.setFontSize(11);doc.text('From the desk of Santa Claus · North Pole · December 25',306,84,{align:'center'});
     doc.setFont('times','bold');doc.setFontSize(22);doc.text('Dear '+L.to+',',X,130);doc.setFont('times','normal');doc.setFontSize(14);let y=162;
     L.p.forEach(t=>{const ln=doc.splitTextToSize(t.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>'),Wd);doc.text(ln,X,y,{lineHeightFactor:1.45});y+=ln.length*14*1.45+10});
     doc.setFont('times','italic');doc.text('With love and a great big Ho Ho Ho,',X,y+14);doc.setFont('times','bolditalic');doc.setFontSize(30);doc.setTextColor(122,31,42);doc.text('Santa',X,y+52);return doc},
   html:`<div class="b"><p class="f">From the desk of Santa Claus · North Pole · December 25</p><h1>Dear ${esc(L.to)},</h1>${L.p.map(t=>`<p>${t}</p>`).join('')}<p class="s">With love and a great big Ho Ho Ho,<br><b>Santa</b></p></div>`,
   css:'.b{border:5px double #7a1f2a;padding:36px 48px;font-family:Georgia,serif}.f{text-align:center;font-style:italic;font-size:12px}h1{font-size:26px}p{font-size:16px;line-height:1.6}.s{font-style:italic}.s b{font-size:30px;color:#7a1f2a}'})}
$('xprint').addEventListener('click',printLetter);
$('xcolor').addEventListener('click',()=>{N.closeShop(shell);N.openShop('coloring')});
N.shops.santa={_names:names,open(){$('xmsg').textContent='';renderLetter();renderBook();N.showShop(shell);shell.scrollTop=0}};
})();
