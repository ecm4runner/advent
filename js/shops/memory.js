/* ===== Memory Match (Reindeer Barn, Day 4) ===== */
(()=>{
const N=window.NPAV,{$,esc,ls}=N;
const O='stroke="#2a1a10" stroke-width="3" stroke-linejoin="round"';
const ICONS={
 reindeer:['Reindeer',`<path d="M38 34L26 12M30 20L18 18M62 34L74 12M70 20L82 18" stroke="#7a4a2a" stroke-width="6" stroke-linecap="round"/><ellipse cx="28" cy="40" rx="10" ry="5" transform="rotate(-25 28 40)" fill="#a0662e" ${O}/><ellipse cx="72" cy="40" rx="10" ry="5" transform="rotate(25 72 40)" fill="#a0662e" ${O}/><ellipse cx="50" cy="54" rx="22" ry="26" fill="#a0662e" ${O}/><ellipse cx="50" cy="70" rx="14" ry="11" fill="#d9a35c" ${O}/><circle cx="50" cy="66" r="7" fill="#e0201c" ${O}/><circle cx="42" cy="48" r="3.5" fill="#2a1a10"/><circle cx="58" cy="48" r="3.5" fill="#2a1a10"/>`],
 tree:['Tree',`<rect x="44" y="78" width="12" height="14" fill="#7a4a2a" ${O}/><polygon points="50,22 22,80 78,80" fill="#2f9e5a" ${O}/><circle cx="42" cy="56" r="4" fill="#d63a35"/><circle cx="58" cy="66" r="4" fill="#f5c451"/><circle cx="52" cy="44" r="4" fill="#2f6ad0"/><polygon points="50,8 54,18 64,18 56,24 59,34 50,28 41,34 44,24 36,18 46,18" fill="#f5c451" ${O}/>`],
 star:['Star',`<polygon points="50,10 61,38 90,38 66,56 75,86 50,68 25,86 34,56 10,38 39,38" fill="#f5c451" ${O}/><circle cx="42" cy="40" r="4" fill="#fff" opacity=".7"/>`],
 bell:['Bell',`<path d="M22 76Q28 70 28 50Q28 24 50 24Q72 24 72 50Q72 70 78 76Z" fill="#f5c451" ${O}/><rect x="20" y="74" width="60" height="8" rx="4" fill="#e0a83a" ${O}/><circle cx="50" cy="86" r="6" fill="#e0a83a" ${O}/><path d="M50 24L36 12Q30 22 50 24Q70 22 64 12Z" fill="#d63a35" ${O}/>`],
 gift:['Present',`<rect x="18" y="40" width="64" height="48" fill="#d63a35" ${O}/><rect x="14" y="30" width="72" height="14" fill="#e85a55" ${O}/><rect x="44" y="30" width="12" height="58" fill="#2f9e5a"/><path d="M50 30Q34 10 28 20Q28 30 50 30Q72 30 72 20Q66 10 50 30Z" fill="#2f9e5a" ${O}/>`],
 cane:['Candy cane',`<path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#2a1a10" stroke-width="17" stroke-linecap="round"/><path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M60 90V34a14 14 0 0 0 -28 0" fill="none" stroke="#d63a35" stroke-width="11" stroke-dasharray="8 8"/>`],
 snowman:['Snowman',`<circle cx="50" cy="72" r="20" fill="#fff" ${O}/><circle cx="50" cy="40" r="15" fill="#fff" ${O}/><rect x="36" y="14" width="28" height="6" fill="#2a1a10"/><rect x="41" y="0" width="18" height="16" fill="#2a1a10"/><polygon points="50,40 64,43 50,46" fill="#f08a24"/><circle cx="45" cy="36" r="2.5" fill="#2a1a10"/><circle cx="55" cy="36" r="2.5" fill="#2a1a10"/><rect x="34" y="52" width="32" height="7" rx="3" fill="#d63a35"/>`],
 stocking:['Stocking',`<path d="M38 26H64V64Q64 78 52 84L32 92Q20 94 18 84Q16 74 28 70L38 66Z" fill="#d63a35" ${O}/><rect x="34" y="14" width="34" height="16" rx="4" fill="#fff" ${O}/><path d="M42 50L58 46M40 62L56 58" stroke="#fff" stroke-width="4"/>`],
 ornament:['Ornament',`<circle cx="50" cy="58" r="30" fill="#2f6ad0" ${O}/><path d="M21 52H79M21 64H79" stroke="#f5c451" stroke-width="6"/><rect x="42" y="20" width="16" height="10" fill="#c9962e" ${O}/><circle cx="50" cy="16" r="5" fill="none" stroke="#c9962e" stroke-width="3"/><ellipse cx="38" cy="44" rx="7" ry="4" transform="rotate(-35 38 44)" fill="#fff" opacity=".5"/>`],
 mitten:['Mitten',`<path d="M32 30V64Q32 86 52 86Q70 86 70 64V56Q84 54 82 40Q80 30 70 38V30Z" fill="#2f9e5a" ${O}/><rect x="28" y="16" width="46" height="16" rx="5" fill="#fff" ${O}/><path d="M40 50l6 6 6 -6 6 6" stroke="#fff" stroke-width="3" fill="none"/>`],
 ginger:['Gingerbread man',`<circle cx="50" cy="24" r="14" fill="#b0703c" ${O}/><path d="M40 38H60L80 48Q86 54 80 60L62 54V66L72 88Q72 94 64 92L50 76L36 92Q28 94 28 88L38 66V54L20 60Q14 54 20 48Z" fill="#b0703c" ${O}/><circle cx="45" cy="21" r="2.5" fill="#fff"/><circle cx="55" cy="21" r="2.5" fill="#fff"/><path d="M44 29Q50 33 56 29" stroke="#fff" stroke-width="2.5" fill="none"/><circle cx="50" cy="48" r="3" fill="#d63a35"/><circle cx="50" cy="58" r="3" fill="#2f9e5a"/>`],
 hat:['Santa hat',`<path d="M22 70Q36 22 66 24Q86 28 86 60L76 60Q74 44 66 40Q72 56 74 70Z" fill="#d63a35" ${O}/><rect x="14" y="64" width="68" height="18" rx="9" fill="#fff" ${O}/><circle cx="82" cy="64" r="9" fill="#fff" ${O}/>`],
 holly:['Holly',`<path d="M50 50Q34 30 12 36Q22 42 18 50Q28 50 28 58Q38 52 50 50Z" fill="#2f9e5a" ${O}/><path d="M50 50Q66 30 88 36Q78 42 82 50Q72 50 72 58Q62 52 50 50Z" fill="#1b7a48" ${O}/><circle cx="44" cy="58" r="8" fill="#d63a35" ${O}/><circle cx="58" cy="58" r="8" fill="#d63a35" ${O}/><circle cx="51" cy="68" r="8" fill="#d63a35" ${O}/>`],
 cookie:['Cookie',`<circle cx="50" cy="52" r="34" fill="#d9a35c" ${O}/><circle cx="38" cy="40" r="5" fill="#4a2a1c"/><circle cx="60" cy="38" r="4" fill="#4a2a1c"/><circle cx="52" cy="56" r="5" fill="#4a2a1c"/><circle cx="36" cy="64" r="4" fill="#4a2a1c"/><circle cx="66" cy="62" r="5" fill="#4a2a1c"/>`],
 flake:['Snowflake',`<g stroke="#2f6ad0" stroke-width="6" stroke-linecap="round">${[0,60,120].map(a=>`<path d="M50 14V86" transform="rotate(${a} 50 50)"/>`).join('')}${[0,60,120,180,240,300].map(a=>`<path d="M42 24L50 32L58 24" fill="none" transform="rotate(${a} 50 50)"/>`).join('')}</g>`],
 cocoa:['Hot cocoa',`<path d="M70 44Q88 44 88 58Q88 72 70 72" fill="none" stroke="#2a1a10" stroke-width="10"/><path d="M70 44Q88 44 88 58Q88 72 70 72" fill="none" stroke="#fff" stroke-width="5"/><path d="M22 36H72V76Q72 88 60 88H34Q22 88 22 76Z" fill="#fff" ${O}/><rect x="22" y="56" width="50" height="10" fill="#d63a35"/><ellipse cx="47" cy="36" rx="25" ry="6" fill="#6b3a22" ${O}/><circle cx="38" cy="32" r="7" fill="#fff" ${O}/><circle cx="54" cy="30" r="8" fill="#fff" ${O}/><path d="M40 20Q36 14 40 8M54 18Q50 12 54 6" stroke="#9aa3b0" stroke-width="3" fill="none"/>`]
};
const KEYS=Object.keys(ICONS);
const MODES={easy:{pairs:6,cols:4,label:'Easy'},medium:{pairs:8,cols:4,label:'Medium'},hard:{pairs:12,cols:6,label:'Hard'}};
let mode=ls.get('npav-mem-mode','easy'),players=ls.get('npav-mem-players',1),G=null,timer=null;
const shell=N.shopShell('memory','Reindeer Barn','Memory Match','memory');
shell.querySelector('.sbody').innerHTML=`<div class="mwrap">
  <div class="mbar">
    <div class="mseg" role="group" aria-label="Board size">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-mode="${k}">${m.label}</button>`).join('')}</div>
    <div class="mseg" role="group" aria-label="Players"><button type="button" data-pl="1">1 player</button><button type="button" data-pl="2">2 players</button></div>
    <button type="button" class="mnew" id="mnew">New game</button>
  </div>
  <div class="mstats" id="mstats" aria-live="polite"></div>
  <div class="mboard" id="mboard"></div>
  <p class="mhelp">Flip two cards at a time and find all the matching pairs.</p>
</div>`;
const fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const elapsed=()=>G.start?Math.floor(((G.end||Date.now())-G.start)/1000):0;
function stats(){
  const best=ls.get('npav-mem-best-'+mode,null);
  $('mstats').innerHTML=players===1
    ?`<span><b>${G.moves}</b> moves</span><span><b>${fmt(elapsed())}</b> time</span><span><b>${G.found}</b>/${G.pairs} pairs</span>${best?`<span class="best">Best: ${best.moves} moves, ${fmt(best.time)}</span>`:''}`
    :[0,1].map(i=>`<span class="pl${G.turn===i&&!G.end?' on':''}">Player ${i+1}: <b>${G.score[i]}</b></span>`).join('')+`<span><b>${G.found}</b>/${G.pairs} pairs</span>`;
}
function newGame(){
  const M=MODES[mode],pick=KEYS.slice().sort(()=>Math.random()-.5).slice(0,M.pairs);
  const deck=[...pick,...pick].map((k,i)=>({k,id:i})).sort(()=>Math.random()-.5);
  G={deck,up:[],done:new Set(),moves:0,found:0,pairs:M.pairs,start:0,end:0,lock:false,turn:0,score:[0,0]};
  clearInterval(timer);timer=setInterval(()=>{if(G.start&&!G.end)stats()},1000);
  const b=$('mboard');b.style.setProperty('--cols',M.cols);b.dataset.mode=mode;
  b.innerHTML=deck.map((c,i)=>`<button type="button" class="mcard" data-i="${i}" aria-label="Card ${i+1}, face down"><span class="in"><span class="back"></span><span class="face"><svg viewBox="0 0 100 100">${ICONS[c.k][1]}</svg></span></span></button>`).join('');
  document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('on',x.dataset.mode===mode));
  document.querySelectorAll('[data-pl]').forEach(x=>x.classList.toggle('on',+x.dataset.pl===players));
  stats();
}
function flip(i){
  if(G.lock||G.end||G.done.has(i)||G.up.includes(i))return;
  if(!G.start)G.start=Date.now();
  const el=$('mboard').children[i];el.classList.add('up');el.setAttribute('aria-label',ICONS[G.deck[i].k][0]);G.up.push(i);
  if(G.up.length<2)return;
  G.moves++;const [a,b]=G.up,cards=$('mboard').children;
  if(G.deck[a].k===G.deck[b].k){
    G.done.add(a);G.done.add(b);G.found++;G.score[G.turn]++;G.up=[];
    setTimeout(()=>{cards[a].classList.add('got');cards[b].classList.add('got')},350);
    if(G.found===G.pairs){G.end=Date.now();setTimeout(win,700)}
    stats();
  }else{
    G.lock=true;stats();
    setTimeout(()=>{[a,b].forEach(j=>{cards[j].classList.remove('up');cards[j].setAttribute('aria-label',`Card ${j+1}, face down`)});G.up=[];G.lock=false;if(players===2)G.turn=1-G.turn;stats()},1000);
  }
}
function win(){
  const t=elapsed(),M=MODES[mode];let h;
  if(players===1){
    const par=M.pairs*1.5,stars=G.moves<=par?3:G.moves<=par*1.5?2:1,best=ls.get('npav-mem-best-'+mode,null),nb=!best||G.moves<best.moves||(G.moves===best.moves&&t<best.time);
    if(nb)ls.set('npav-mem-best-'+mode,{moves:G.moves,time:t});
    h=`<p class="wstars" aria-label="${stars} of 3 stars">${[1,2,3].map(s=>`<svg viewBox="0 0 100 100" class="${s<=stars?'on':''}"><polygon points="50,6 62,38 96,38 68,58 79,92 50,72 21,92 32,58 4,38 38,38"/></svg>`).join('')}</p><h3>${nb?'New best score!':'You found them all!'}</h3><p>${G.moves} moves in ${fmt(t)}</p>`;
  }else{
    const [a,b]=G.score;h=`<h3>${a===b?"It's a tie!":`Player ${a>b?1:2} wins!`}</h3><p>Player 1: ${a} pairs · Player 2: ${b} pairs</p>`;
  }
  const w=document.createElement('div');w.className='mwin';w.innerHTML=`<div class="wcard">${h}<button type="button" class="mnew" data-again>Play again</button></div>`;
  $('mboard').appendChild(w);w.querySelector('[data-again]').focus();stats();
}
$('mboard').addEventListener('click',e=>{if(e.target.closest('[data-again]'))return newGame();const c=e.target.closest('.mcard');if(c)flip(+c.dataset.i)});
shell.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.mode;ls.set('npav-mem-mode',mode);newGame()}));
shell.querySelectorAll('[data-pl]').forEach(b=>b.addEventListener('click',()=>{players=+b.dataset.pl;ls.set('npav-mem-players',players);newGame()}));
$('mnew').addEventListener('click',newGame);
N.shops.memory={open(){N.showShop(shell);newGame()}};
})();
