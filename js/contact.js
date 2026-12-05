/* ===== Contact form (Parents & Teachers tab) — sends to the village maker's email through Web3Forms ===== */
(()=>{
/* Paste the Web3Forms access key between the quotes (it is safe to be public). */
const ACCESS_KEY='e1746cce-4e21-4d15-a178-9f284ee27954';
const N=window.NPAV,box=document.getElementById('icontact');if(!box)return;
const acts=[...Array(25)].map((_,i)=>{let n='';try{n=N.buildingName(i)}catch(e){}return`<option value="Day ${i+1}: ${n}">Day ${i+1}: ${n}</option>`}).join('');
box.outerHTML=`<button type="button" class="cbtn copen" id="copen" aria-haspopup="dialog">✉️ Send us a message</button>`;
const ov=document.createElement('div');ov.className='cmodal';ov.id='cmodal';ov.hidden=true;
ov.innerHTML=`<div class="cbox" role="dialog" aria-modal="true" aria-labelledby="ctitle"><button type="button" class="cx" id="cx" aria-label="Close">×</button><h2 id="ctitle">Send a message to the North Pole</h2><form class="cform" id="cform" novalidate>
 <p class="cnote">For grown-ups. Kids, please ask a grown-up to send a message for you.</p>
 <label>What is this about? <span class="req">(required)</span>
  <select name="category" id="ccat" required><option value="">Choose one…</option><option>Something isn't working</option><option>A game is too hard or too easy</option><option>A suggestion or idea</option><option>Feedback or just saying hi</option><option>Something else</option></select></label>
 <label>Which activity or building? <span class="opt">(optional)</span>
  <select name="activity"><option value="">Not about one place</option><option>The village (main page)</option><option>My elf / Elf Wardrobe</option>${acts}</select></label>
 <label>Tell us more <span class="req">(required)</span>
  <textarea name="message" id="cmsg" rows="5" maxlength="2000" required placeholder="What happened, or what's your idea? If something isn't working, what did you tap just before?"></textarea></label>
 <label>Your email <span class="opt">(optional, only if you'd like a reply)</span>
  <input type="email" name="email" id="cemail" autocomplete="email" placeholder="grownup@example.com"></label>
 <input type="checkbox" name="botcheck" class="chp" tabindex="-1" autocomplete="off" aria-hidden="true">
 <p class="cauto">Your browser type and the site version are included automatically to help fix problems.</p>
 <button type="submit" class="cbtn" id="csend">Send message</button>
 <p class="cstatus" id="cstatus" role="status" aria-live="polite"></p>
</form></div>`;
document.body.appendChild(ov);
let back=null;
const openC=()=>{back=document.activeElement;ov.hidden=false;document.body.style.overflow='hidden';document.getElementById('cstatus').textContent='';setTimeout(()=>document.getElementById('ccat').focus(),30)};
const closeC=()=>{ov.hidden=true;document.body.style.overflow='';if(back&&back.focus)back.focus()};
document.getElementById('copen').addEventListener('click',openC);
document.getElementById('cx').addEventListener('click',closeC);
ov.addEventListener('click',e=>{if(e.target===ov)closeC()});
ov.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeC();return}
  if(e.key==='Tab'){const fs=[...ov.querySelectorAll('button,select,textarea,input:not(.chp)')].filter(x=>!x.disabled);const a=fs[0],z=fs[fs.length-1];
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
const f=document.getElementById('cform'),st=document.getElementById('cstatus'),btn=document.getElementById('csend');
f.addEventListener('submit',async e=>{e.preventDefault();st.className='cstatus';
  const d=Object.fromEntries(new FormData(f));
  if(!d.category){st.textContent='Please choose what your message is about.';st.classList.add('bad');document.getElementById('ccat').focus();return}
  if(!(d.message||'').trim()){st.textContent='Please write a message.';st.classList.add('bad');document.getElementById('cmsg').focus();return}
  if(d.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)){st.textContent='That email address doesn\'t look quite right. You can also leave it blank.';st.classList.add('bad');document.getElementById('cemail').focus();return}
  if(d.botcheck)return;
  if(ACCESS_KEY.startsWith('PASTE')){st.textContent='The message form isn\'t connected yet. Please check back soon!';st.classList.add('bad');return}
  const payload={access_key:ACCESS_KEY,subject:`North Pole Village: ${d.category}`,from_name:'North Pole Advent Village',
    category:d.category,activity:d.activity||'(not given)',message:d.message.trim(),browser:navigator.userAgent,screen:`${screen.width}x${screen.height}`,site_version:window.NPAV_V||'unknown',page:location.href};
  if(d.email){payload.email=d.email;payload.replyto=d.email} /* so Gmail's Reply button goes straight to them */
  btn.disabled=true;st.textContent='Sending…';
  try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});
    const j=await r.json().catch(()=>({}));if(!r.ok||j.success===false)throw new Error(j.message||'failed');
    f.reset();st.textContent='Thank you! Your message is on its way to the North Pole. 🎄';st.classList.add('good')}
  catch(err){st.textContent='Sorry, the message didn\'t send. Please check your internet connection and try again.';st.classList.add('bad')}
  finally{btn.disabled=false}});
})();
