/* ===== Carol Memory (Music Hall, Day 18) — a "Simon" game with bells ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const ALL=[{id:'G4',n:'G',f:392,c:'#7a2e8e'},{id:'A4',n:'A',f:440,c:'#8b5a2b'},{id:'B4',n:'B',f:493.88,c:'#5a6b78'},{id:'C5',n:'C',f:523.25,c:'#d63a35'},{id:'D5',n:'D',f:587.33,c:'#f08a24'},{id:'E5',n:'E',f:659.25,c:'#f5c451'},{id:'F5',n:'F',f:698.46,c:'#2f9e5a'},{id:'G5',n:'G',f:783.99,c:'#2f6ad0'},{id:'A5',n:'A',f:880,c:'#8a5cd6'},{id:'B5',n:'B',f:987.77,c:'#19a7a7'},{id:'C6',n:'C',f:1046.5,c:'#e85d9e'}];
const IDX=Object.fromEntries(ALL.map((b,i)=>[b.id,i]));
const KEYS=['1','2','3','4','5','6','7','8','9','0','-'];
const MODES={easy:{bells:[3,5,7,8],gap:650,label:'Easy'},hard:{bells:[3,4,5,6,7,8],gap:470,label:'Hard'},free:{bells:[0,1,2,3,4,5,6,7,8,9,10],label:'Free play'}};
const BEAT=450;let SONGS=null,song=null,sp=0,playId=0;
fetch('data/carols.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{SONGS=j.map(x=>({...x,seq:x.notes.split(/\s+/).map(t=>{const[a,b]=t.split(':');return{i:IDX[a],b:+b}})}));if(mode==='free'&&shell.classList.contains('on'))book()}).catch(()=>{SONGS=[]});
const O='stroke="#2a1a10" stroke-width="3" stroke-linejoin="round"';
const shell=N.shopShell('bells','Music Hall','Carol Memory','bellgame');
shell.querySelector('.sbody').innerHTML=`<div class="lwrap">
  <div class="xtop"><div class="xseg" role="group" aria-label="Mode">${Object.entries(MODES).map(([k,m])=>`<button type="button" data-bm="${k}">${m.label}</button>`).join('')}</div><button type="button" class="tb" id="bmute" aria-pressed="false">Sound on</button></div>
  <div class="lhud" id="lhud" aria-live="polite"></div>
  <div class="lstage"><svg class="lgarland" viewBox="0 0 600 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20Q300 90 600 20" stroke="#1b7a48" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M0 20Q300 90 600 20" stroke="#2f9e5a" stroke-width="10" fill="none" stroke-dasharray="4 10" stroke-linecap="round"/></svg><div class="lbells" id="lbells"></div></div>
  <p class="lmsg" id="lmsg" aria-live="polite"></p>
  <section class="sbook" id="sbook" hidden aria-label="Songbook"><h3>Songbook <small>a new carol every day, Dec 18–25</small></h3><div class="schips" id="schips"></div>
   <div class="ssong" id="ssong" hidden><div class="stitle" id="stitle"></div><div class="sstrip" id="sstrip" aria-hidden="true"></div>
   <div class="sbtns"><button type="button" class="cbtn" id="slisten">▶ Listen</button><button type="button" class="cbtn alt" id="salong">🔔 Play along</button><button type="button" class="tb" id="sstop" hidden>■ Stop</button></div></div></section>
  <div class="lbtns"><button type="button" class="cbtn" id="lstart">Start</button></div>
  <p class="lhelp" id="lhelp"></p>
</div>`;
let mode=ls.get('npav-bells-mode','easy'),seq=[],pos=0,state='idle',ctx=null,muted=ls.get('npav-bells-muted',false),round=0;
function audio(){if(muted)return null;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}catch(e){return null}}
function tone(f,dur=1.4){const a=audio();if(!a)return;const t=a.currentTime,out=a.createGain();out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.32,t+.01);out.gain.exponentialRampToValueAtTime(.0001,t+dur);out.connect(a.destination);
  [[1,1],[2.01,.45],[2.76,.25],[5.4,.12]].forEach(([m,v])=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f*m;g.gain.value=v;o.connect(g);g.connect(out);o.start(t);o.stop(t+dur)})}
function bellSVG(b){return `<svg viewBox="0 0 100 120" aria-hidden="true"><path d="M50 4V20" stroke="#c9962e" stroke-width="5"/><path d="M14 96Q22 88 22 60Q22 22 50 22Q78 22 78 60Q78 88 86 96Z" fill="${b.c}" ${O}/><path d="M30 44Q34 32 44 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/><rect x="10" y="94" width="80" height="10" rx="5" fill="#f5c451" ${O}/><circle cx="50" cy="110" r="8" fill="#f5c451" ${O}/><path d="M50 22L38 10Q32 18 50 22Q68 18 62 10Z" fill="#d63a35" ${O}/></svg>`}
function build(){
  const M=MODES[mode];shell.querySelectorAll('[data-bm]').forEach(b=>b.classList.toggle('on',b.dataset.bm===mode));
  $('lbells').style.setProperty('--n',M.bells.length);
  $('lbells').innerHTML=M.bells.map((bi,k)=>{const b=ALL[bi],mid=(M.bells.length-1)/2,drop=Math.pow((k-mid)/(mid||1),2);return `<button type="button" class="bell" data-k="${k}" style="--c:${b.c};--drop:${(1-drop)*34}px" aria-label="Bell ${b.id} (key ${KEYS[k]})">${bellSVG(b)}<b>${b.n}</b><i>${KEYS[k]}</i></button>`}).join('');
  $('lbells').classList.toggle('free',mode==='free');stopSong();$('sbook').hidden=mode!=='free';if(mode==='free')book();
  $('lhelp').innerHTML=mode==='free'?'Ring any bell, or pick a carol from the Songbook. Keys 1–9, 0 and − ring the bells too.':'Watch and listen, then ring the bells in the same order. Keys 1–'+M.bells.length+' work too.<br><button type="button" class="tolink" id="gofree">🎵 Want to play carols? Open the Songbook in Free play</button>';
  const gf=$('gofree');if(gf)gf.onclick=()=>shell.querySelector('[data-bm="free"]').click();
  $('lstart').hidden=mode==='free';$('lmsg').textContent=mode==='free'?'':'Press Start when you are ready!';state='idle';hud();
}
function hud(){const b=ls.get('npav-bells-best-'+mode,0);$('lhud').innerHTML=mode==='free'?'':`<span>Round <b>${round}</b></span><span>Best <b>${b}</b></span>`}
function ring(k,dur){const M=MODES[mode],el=$('lbells').children[k];if(!el)return;tone(ALL[M.bells[k]].f,dur);el.classList.remove('ring');void el.offsetWidth;el.classList.add('ring');clearTimeout(el._rt);el._rt=setTimeout(()=>el.classList.remove('ring'),650)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function playSeq(){state='show';$('lmsg').textContent='Listen…';shell.classList.add('showing');const gap=Math.max(260,MODES[mode].gap-round*12);
  await sleep(500);for(const k of seq){if(state!=='show')return;ring(k,1.2);await sleep(gap)}shell.classList.remove('showing');state='input';pos=0;$('lmsg').textContent='Your turn!'}
function next(){round++;seq.push(Math.floor(Math.random()*MODES[mode].bells.length));hud();playSeq()}
function start(){audio();seq=[];round=0;$('lstart').textContent='Restart';next()}
function press(k){
  if(mode==='free'){ring(k,1.6);if(state==='along')along(k);return}
  if(state!=='input')return;ring(k,1);
  if(k!==seq[pos]){state='over';const b=ls.get('npav-bells-best-'+mode,0),score=round-1,nb=score>b;if(nb)ls.set('npav-bells-best-'+mode,score);
    $('lbells').children[seq[pos]].classList.add('hintme');setTimeout(()=>{const e=$('lbells').children[seq[pos]];e&&e.classList.remove('hintme')},1200);
    $('lmsg').innerHTML=`${nb?'<b>New best!</b> ':''}Oops! You remembered <b>${score}</b> note${score===1?'':'s'} in a row. Press Start to try again.`;$('lstart').textContent='Start';hud();return}
  pos++;if(pos===seq.length){state='wait';$('lmsg').textContent=round%5===0?`Wonderful! ${round} notes!`:'Nice!';setTimeout(next,800)}
}
/* ---- Songbook (free play) ---- */
function today(){return Math.min(dayOf(now()),25)}
function book(){
  if(!SONGS){$('schips').innerHTML='<p class="snote">Opening the songbook…</p>';return}
  if(!SONGS.length){$('schips').innerHTML='<p class="snote">The songbook could not be opened right now.</p>';return}
  const d=today();
  $('schips').innerHTML=SONGS.map((x,i)=>x.day<=d?`<button type="button" class="schip${song===x?' on':''}" data-s="${i}" aria-pressed="${song===x}">${esc(x.title)}${x.day===d?' <em>New!</em>':''}${ls.get('npav-bells-played',{})[x.title]?' <span class="star" aria-label="played">★</span>':''}</button>`:`<span class="schip lock" aria-label="${esc('Unlocks December '+x.day)}">🔒 Dec ${x.day}</span>`).join('');
  if(song&&song.day>d)song=null;
  if(!song){const open=SONGS.filter(x=>x.day<=d);if(open.length)pick(SONGS.indexOf(open[open.length-1]),true)}
  else showSong();
}
function pick(i,quiet){stopSong();song=SONGS[i];sp=0;shell.querySelectorAll('.schip[data-s]').forEach(b=>{const on=+b.dataset.s===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});showSong();if(!quiet)$('lmsg').textContent=`${song.title} — press Listen, or Play along!`}
function showSong(){
  $('ssong').hidden=!song;if(!song)return;$('stitle').textContent=song.title;
  $('sstrip').innerHTML=song.seq.map((x,j)=>`<span data-j="${j}" style="--c:${ALL[x.i].c}">${ALL[x.i].n}</span>`).join('');mark(-1)
}
function mark(j,done){const st=$('sstrip');st.querySelectorAll('span').forEach((e,n)=>{e.classList.toggle('cur',n===j);e.classList.toggle('done',done!=null&&n<done)});
  const e=st.children[j];if(e){const top=e.offsetTop-st.offsetTop;if(top<st.scrollTop||top>st.scrollTop+st.clientHeight-e.offsetHeight)st.scrollTop=Math.max(0,top-8)}}
function glow(k){[...$('lbells').children].forEach((e,n)=>e.classList.toggle('nextb',n===k))}
function stopSong(){playId++;if(state==='listen'||state==='along')state='idle';glow(-1);if(shell.classList.contains('showing'))shell.classList.remove('showing');if($('sstop')){$('sstop').hidden=true;$('slisten').hidden=$('salong').hidden=false}if(song)mark(-1)}
function busy(){const r=shell.querySelector('.lstage').getBoundingClientRect();if(r.top<70||r.bottom>innerHeight)shell.querySelector('.lstage').scrollIntoView({behavior:'smooth',block:'center'});$('sstop').hidden=false;$('slisten').hidden=$('salong').hidden=true}
async function listen(){if(!song)return;stopSong();audio();const id=playId;state='listen';busy();$('lmsg').textContent=`Listen: ${song.title}`;
  for(let j=0;j<song.seq.length;j++){if(id!==playId)return;const x=song.seq[j];mark(j,j);ring(x.i,Math.max(.9,x.b*BEAT/1000+.4));await sleep(x.b*BEAT)}
  if(id!==playId)return;stopSong();mark(-1,song.seq.length);$('lmsg').textContent='Now you try — press Play along!'}
function alongStart(){if(!song)return;stopSong();audio();state='along';sp=0;busy();$('lmsg').textContent='Ring the glowing bell!';step()}
function step(){mark(sp,sp);glow(song.seq[sp].i)}
function along(k){
  if(k!==song.seq[sp].i){const e=$('lbells').children[k];e.classList.remove('oops');void e.offsetWidth;e.classList.add('oops');return}
  sp++;if(sp<song.seq.length){step();if(sp===Math.floor(song.seq.length/2))$('lmsg').textContent='Halfway there — keep ringing!';return}
  const t=song.title;stopSong();mark(-1,song.seq.length);state='idle';
  const k2=ls.get('npav-bells-played',{});k2[t]=1;ls.set('npav-bells-played',k2);
  $('lmsg').innerHTML=`🎄 Bravo! You played <b>${esc(t)}</b>!`;const id=playId;[3,5,7,10].forEach((b,n)=>setTimeout(()=>{if(id===playId)ring(b,1.4)},300+n*160));
  shell.classList.add('cheer');setTimeout(()=>shell.classList.remove('cheer'),1600);
  const c=shell.querySelector('.schip.on');if(c&&!c.querySelector('.star'))c.insertAdjacentHTML('beforeend',' <span class="star" aria-label="played">★</span>')}
$('schips').addEventListener('click',e=>{const b=e.target.closest('.schip[data-s]');if(b)pick(+b.dataset.s)});
$('slisten').addEventListener('click',listen);$('salong').addEventListener('click',alongStart);$('sstop').addEventListener('click',()=>{stopSong();$('lmsg').textContent=''});
$('lbells').addEventListener('pointerdown',e=>{const b=e.target.closest('.bell');if(b){e.preventDefault();press(+b.dataset.k)}});
$('lbells').addEventListener('keydown',e=>{const b=e.target.closest('.bell');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();press(+b.dataset.k)}});
addEventListener('keydown',e=>{if(!shell.classList.contains('on')||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const k=KEYS.indexOf(e.key);if(k>=0&&k<MODES[mode].bells.length){e.preventDefault();press(k)}});
$('lstart').addEventListener('click',start);
shell.querySelectorAll('[data-bm]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.bm;ls.set('npav-bells-mode',mode);seq=[];round=0;$('lstart').textContent='Start';build()}));
const muteBtn=()=>{$('bmute').textContent=muted?'Sound off':'Sound on';$('bmute').setAttribute('aria-pressed',muted)};
$('bmute').addEventListener('click',()=>{muted=!muted;ls.set('npav-bells-muted',muted);muteBtn()});
let wasOn=false;new MutationObserver(()=>{const on=shell.classList.contains('on');if(on===wasOn)return;wasOn=on;if(!on){stopSong();state='idle';if(shell.classList.contains('showing'))shell.classList.remove('showing')}}).observe(shell,{attributes:true,attributeFilter:['class']});
N.shops.bells={_state:()=>({seq,state,round,song:song&&song.title,sp,songs:SONGS&&SONGS.length}),open(){N.showShop(shell);muteBtn();seq=[];round=0;$('lstart').textContent='Start';build()}};
})();
