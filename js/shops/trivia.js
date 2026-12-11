/* ===== Christmas Trivia (Hot Cocoa Café, Day 10) — questions live in data/trivia.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const shell=N.shopShell('trivia','Hot Cocoa Café','Christmas Trivia','triviagame');
shell.querySelector('.sbody').innerHTML=`<div class="qwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Difficulty"><button type="button" data-qm="easy">Easy</button><button type="button" data-qm="hard">Hard</button></div><p class="xmode" id="qmode"></p></div>
  <div class="xpick" id="qpick" aria-label="Choose a day"></div>
  <article class="qcard" id="qcard" aria-live="polite"></article>
</div>`;
let ALL=[],DAY=null,mode=ls.get('npav-q-mode','easy'),Q=null;
const unlocked=()=>ALL.filter(p=>p.day<=Math.min(dayOf(now()),25));
const bkey=d=>`npav-q-${mode}-${d}`;
function rng(seed){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const marks=(e,h)=>(e||h)?` <span class="marks">${e?`<b class="ok" title="Easy" aria-label="Easy: ${e}">✓E${e===true?'':' '+e}</b>`:''}${h?`<b class="ok hard" title="Hard" aria-label="Hard: ${h}">✓H${h===true?'':' '+h}</b>`:''}</span>`:'';
function pick(){$('qpick').innerHTML=unlocked().map(p=>{const e=ls.get(`npav-q-easy-${p.day}`,null),h=ls.get(`npav-q-hard-${p.day}`,null);return `<button type="button" class="xchip${DAY&&p.day===DAY.day?' on':''}" data-d="${p.day}"><span>Dec ${p.day}</span>${esc(p.title)}${marks(e!=null&&e+'/10',h!=null&&h+'/10')}</button>`}).join('')}
function load(day){
  DAY=ALL.find(p=>p.day===day);
  shell.querySelectorAll('[data-qm]').forEach(b=>b.classList.toggle('on',b.dataset.qm===mode));
  $('qmode').textContent=mode==='hard'?'Hard: grown-up questions. Can you beat the kids?':'Easy: questions for younger elves.';
  const qs=DAY[mode].map((q,i)=>{const R=rng(day*100+i*7+(mode==='hard'?3:0)),order=[0,1,2,3].sort(()=>R()-.5),wrong=order.filter(k=>k!==0);return {...q,order,drop:wrong[Math.floor(R()*3)]}});
  Q={qs,i:0,score:0,res:[],answered:null,hinted:false};pick();show();
}
function dots(){return `<ol class="qdots" aria-label="Progress">${Q.qs.map((_,i)=>`<li class="${Q.res[i]||(i===Q.i?'cur':'')}"><span class="sr">Question ${i+1}${Q.res[i]?': '+Q.res[i]:''}</span></li>`).join('')}</ol>`}
function show(){
  const q=Q.qs[Q.i],L='ABCD';
  $('qcard').innerHTML=`<div class="qhead"><span>Question ${Q.i+1} of ${Q.qs.length}</span>${dots()}<span class="qsc">Score <b>${Q.score}</b></span></div>
  <h3>${esc(q.q)}</h3>
  <div class="qans">${q.order.map((k,n)=>`<button type="button" class="qa" data-k="${k}"><b>${L[n]}</b><span>${esc(q.a[k])}</span></button>`).join('')}</div>
  <div class="qtools"><button type="button" class="tb" id="qhint">Hint</button><p class="qhinttext" id="qhinttext"></p></div>
  <div class="qfb" id="qfb"></div>`;
  Q.answered=null;Q.hinted=false;
}
function answer(k){
  if(Q.answered!=null)return;const q=Q.qs[Q.i],ok=k===0,pts=ok?(Q.hinted?1:2):0;Q.answered=k;Q.score+=pts;
  Q.res[Q.i]=ok?(Q.hinted?'hinted':'right'):'wrong';
  $('qcard').querySelectorAll('.qa').forEach(b=>{const kk=+b.dataset.k;b.disabled=true;if(kk===0)b.classList.add('right');else if(kk===k)b.classList.add('wrong')});
  $('qhint').disabled=true;
  const last=Q.i===Q.qs.length-1;
  $('qfb').innerHTML=`<p class="verdict ${ok?'ok':'no'}">${ok?(Q.hinted?'Correct! +1 (with a hint)':'Correct! +2'):`Not quite. The answer is <b>${esc(q.a[0])}</b>.`}</p><div class="fact"><b>Did you know?</b> ${esc(q.fact)}</div><button type="button" class="cbtn" id="qnext">${last?'See my score':'Next question'}</button>`;
  $('qcard').querySelector('.qdots').outerHTML=dots();$('qcard').querySelector('.qsc b').textContent=Q.score;
  $('qnext').focus();
}
function finish(){
  const s=Q.score,stars=s>=9?3:s>=6?2:s>=3?1:0,prev=ls.get(bkey(DAY.day),null),nb=prev==null||s>prev;if(nb)ls.set(bkey(DAY.day),s);
  const msg=s===10?'Perfect score! You must be one of Santa\'s smartest elves!':s>=7?'Great job! You really know your Christmas facts.':s>=4?'Nice work! Come back tomorrow for new questions.':'Good try! Every elf learns something new.';
  $('qcard').innerHTML=`<div class="qend"><p class="wstars" aria-label="${stars} of 3 stars">${[1,2,3].map(n=>`<svg viewBox="0 0 100 100" class="${n<=stars?'on':''}"><polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"/></svg>`).join('')}</p>
  <h3>${s} out of 10 points</h3><p>${msg}</p>${nb&&prev!=null?'<p class="nb">New best for today!</p>':''}${dots()}
  <div class="qendbtns"><button type="button" class="cbtn" id="qagain">Play again</button>${mode==='easy'?'<button type="button" class="tb" id="qtryhard">Try Hard mode</button>':''}</div></div>`;
  pick();$('qagain').focus();
}
$('qcard').addEventListener('click',e=>{
  const a=e.target.closest('.qa');if(a)return answer(+a.dataset.k);
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='qhint'&&Q.answered==null&&!Q.hinted){Q.hinted=true;const q=Q.qs[Q.i];$('qhinttext').innerHTML=`<b>Hint:</b> ${esc(q.hint)}`;const d=$('qcard').querySelector(`.qa[data-k="${q.drop}"]`);d.disabled=true;d.classList.add('gone');t.disabled=true}
  if(t.id==='qnext'){if(Q.i<Q.qs.length-1){Q.i++;show();$('qcard').querySelector('.qa').focus()}else finish()}
  if(t.id==='qagain')load(DAY.day);
  if(t.id==='qtryhard'){mode='hard';ls.set('npav-q-mode',mode);load(DAY.day)}
});
$('qpick').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b)load(+b.dataset.d)});
shell.querySelectorAll('[data-qm]').forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.qm)return;mode=b.dataset.qm;ls.set('npav-q-mode',mode);load(DAY.day)}));
const ready=fetch('data/trivia.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{ALL=d.sort((a,b)=>a.day-b.day)}).catch(()=>{});
N.shops.trivia={open(){N.showShop(shell);ready.then(()=>{const u=unlocked();if(!u.length){$('qcard').textContent='The trivia cards spilled cocoa everywhere. Please try again in a moment.';return}load(u[u.length-1].day)})}};
})();
