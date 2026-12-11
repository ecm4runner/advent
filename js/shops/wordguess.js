/* ===== Word Guess (Stocking Factory, Day 16) — save your snowman! Words live in data/wordguess.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N,SN=window.NPAV_SNOW;
const LIVES={easy:7,hard:5},ROWS=['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'];
const shell=N.shopShell('wguess','Stocking Factory','Word Guess','wgame');
shell.querySelector('.sbody').innerHTML=`<div class="gwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-gm="easy">Easy</button><button type="button" data-gm="hard">Hard</button></div><p class="xmode" id="gmode"></p></div>
  <div class="xpick" id="gpick" aria-label="Choose a day"></div>
  <div class="gmain">
    <div class="gstage"><div class="gsnow" id="gsnow" aria-hidden="true"></div><p class="glives" id="glives" aria-live="polite"></p></div>
    <div class="gplay">
      <p class="gcount" id="gcount"></p>
      <p class="gcat" id="gcat"></p>
      <div class="gword" id="gword" aria-live="polite"></div>
      <div class="gkeys" id="gkeys">${ROWS.map(r=>`<div>${[...r].map(ch=>`<button type="button" data-l="${ch}">${ch}</button>`).join('')}</div>`).join('')}</div>
      <div class="gact"><button type="button" class="tb" id="ghint">Hint: show a letter</button></div>
      <div class="gfb" id="gfb" aria-live="polite"></div>
    </div>
  </div>
</div>`;
let ALL=[],DAY=null,mode=ls.get('npav-wg-mode','easy'),G=null;
const unlocked=()=>ALL.filter(p=>p.day<=Math.min(dayOf(now()),25));
const bkey=d=>`npav-wg-${mode}-${d}`;
const marks=(e,h)=>(e||h)?` <span class="marks">${e?`<b class="ok" title="Easy" aria-label="Easy: ${e}">✓E${e===true?'':' '+e}</b>`:''}${h?`<b class="ok hard" title="Hard" aria-label="Hard: ${h}">✓H${h===true?'':' '+h}</b>`:''}</span>`:'';
function pick(){$('gpick').innerHTML=unlocked().map(p=>{const e=ls.get(`npav-wg-easy-${p.day}`,null),h=ls.get(`npav-wg-hard-${p.day}`,null);return `<button type="button" class="xchip${DAY&&p.day===DAY.day?' on':''}" data-d="${p.day}"><span>Dec ${p.day}</span>${esc(p.title)}${marks(e!=null&&e+'/5',h!=null&&h+'/5')}</button>`}).join('')}
function load(day){DAY=ALL.find(p=>p.day===day);shell.querySelectorAll('[data-gm]').forEach(b=>b.classList.toggle('on',b.dataset.gm===mode));
  $('gmode').textContent=mode==='hard'?'Hard: long phrases, 5 wrong guesses, no hints.':'Easy: 7 wrong guesses and a hint for each word.';
  G={i:0,saved:0,words:DAY[mode]};pick();nextWord()}
function nextWord(){const w=G.words[G.i];G.word=w.w;G.cat=w.c;G.got=new Set();G.miss=new Set();G.done=false;G.hinted=false;
  $('gcount').textContent=`Word ${G.i+1} of ${G.words.length} · Snowmen saved: ${G.saved}`;$('gcat').innerHTML=`<b>Clue:</b> ${esc(G.cat)}`;$('gfb').innerHTML='';
  $('ghint').hidden=mode==='hard';$('ghint').disabled=false;
  shell.querySelectorAll('.gkeys button').forEach(b=>{b.disabled=false;b.className=''});render()}
function snowman(){
  const L=LIVES[mode],f=Math.min(1,G.miss.size/L),st=SN.load(),won=G.done&&!G.lost;
  const sun=`<circle cx="330" cy="80" r="${34+f*22}" fill="#ffd36b"/><circle cx="330" cy="80" r="${60+f*50}" fill="#ffd36b" opacity="${.15+f*.25}"/>`;
  const sky=`<rect width="400" height="600" fill="${f<.5?'#bfe3f7':'#ffe7b8'}"/>${sun}<path d="M0 470Q200 440 400 470V600H0Z" fill="#fbfdff"/>`;
  const sq=1-f*.72,sx=1+f*.28,lean=f*4;
  const drips=[...Array(Math.round(f*6))].map((_,k)=>`<ellipse cx="${150+k*20}" cy="${520-((k*37)%30)}" rx="4" ry="7" fill="#9ccbf0" opacity=".8"/>`).join('');
  const bounce=won?`<animateTransform attributeName="transform" type="translate" values="0 0;0 -18;0 0" dur=".5s" repeatCount="3" additive="sum"/>`:'';
  return `<svg viewBox="0 0 400 600" role="img" aria-label="Snowman">${sky}<ellipse cx="200" cy="548" rx="${110+f*120}" ry="${14+f*12}" fill="#cfe6f7"/>
  <g transform="translate(200 545) rotate(${lean}) scale(${sx} ${sq}) translate(-200 -545)">${bounce}${SN.inner(st,25,{bg:false,name:false,gid:'sngw'})}</g>${drips}</svg>`;
}
function render(){
  $('gsnow').innerHTML=snowman();
  const L=LIVES[mode],left=L-G.miss.size;$('glives').innerHTML=G.lost?'Oh no, a puddle!':`<b>${left}</b> wrong guess${left===1?'':'es'} left`;
  $('gword').innerHTML=G.word.split(' ').map(w=>`<span class="gw">${[...w].map(ch=>`<i class="${G.got.has(ch)||G.done?'on':''}${G.done&&!G.got.has(ch)?' miss':''}">${G.got.has(ch)||G.done?ch:''}</i>`).join('')}</span>`).join('');
  $('gword').setAttribute('aria-label',G.word.split('').map(ch=>ch===' '?'space':(G.got.has(ch)||G.done?ch:'blank')).join(', '));
}
function guess(ch){
  if(!G||G.done||G.got.has(ch)||G.miss.has(ch))return;const btn=shell.querySelector(`.gkeys [data-l="${ch}"]`);btn.disabled=true;
  if(G.word.includes(ch)){G.got.add(ch);btn.className='hit'}else{G.miss.add(ch);btn.className='miss'}
  const solved=[...G.word.replace(/ /g,'')].every(c=>G.got.has(c)),lost=G.miss.size>=LIVES[mode];
  if(solved||lost){G.done=true;G.lost=lost&&!solved;if(solved)G.saved++;finishWord()}
  render();
}
function finishWord(){
  shell.querySelectorAll('.gkeys button').forEach(b=>b.disabled=true);$('ghint').disabled=true;
  const last=G.i===G.words.length-1;
  $('gfb').innerHTML=`<p class="verdict ${G.lost?'no':'ok'}">${G.lost?`Melted! The answer was <b>${esc(G.word)}</b>.`:'You saved the snowman!'}</p><button type="button" class="cbtn" id="gnext">${last?'See how I did':'Next word'}</button>`;
  $('gcount').textContent=`Word ${G.i+1} of ${G.words.length} · Snowmen saved: ${G.saved}`;$('gnext').focus();
}
function summary(){const s=G.saved,prev=ls.get(bkey(DAY.day),null);if(prev==null||s>prev)ls.set(bkey(DAY.day),s);pick();
  G.done=true;$('gcat').textContent='';$('gword').innerHTML='';
  $('gfb').innerHTML=`<div class="gsum"><h3>You saved ${s} of ${G.words.length} snowmen!</h3><p>${s===5?'A perfect day! Not a single puddle.':s>=3?'Great guessing!':'Good try! New words tomorrow.'}</p><button type="button" class="cbtn" id="gagain">Play again</button>${mode==='easy'?' <button type="button" class="tb" id="gtryhard">Try Hard mode</button>':''}</div>`;$('gagain').focus()}
$('gkeys').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b)guess(b.dataset.l)});
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||e.ctrlKey||e.metaKey||e.altKey)return;if(document.activeElement&&document.activeElement.tagName==='INPUT')return;const k=e.key.toUpperCase();if(/^[A-Z]$/.test(k)){guess(k)}});
$('ghint').addEventListener('click',()=>{if(!G||G.done||G.hinted)return;const left=[...new Set(G.word.replace(/ /g,''))].filter(c=>!G.got.has(c));if(!left.length)return;G.hinted=true;$('ghint').disabled=true;guess(left[Math.floor(Math.random()*left.length)])});
$('gfb').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='gnext'){if(G.i<G.words.length-1){G.i++;nextWord()}else summary()}if(t.id==='gagain')load(DAY.day);if(t.id==='gtryhard'){mode='hard';ls.set('npav-wg-mode',mode);load(DAY.day)}});
$('gpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
shell.querySelectorAll('[data-gm]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.gm)return;mode=b.dataset.gm;ls.set('npav-wg-mode',mode);load(DAY.day)}));
const ready=fetch('data/wordguess.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ALL=d.sort((a,b)=>a.day-b.day)}).catch(()=>{});
N.shops.wordguess={open(){N.showShop(shell);ready.then(()=>{const u=unlocked();if(!u.length){$('gcat').textContent='The word sack is stuck. Please try again in a moment.';return}load(u[u.length-1].day)})}};
})();
