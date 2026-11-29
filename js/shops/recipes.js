/* ===== Recipe Box (Cookie Bakery, Day 2 hub) — recipes live in data/recipes.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const shell=N.shopShell('rbox','Cookie Bakery','Recipe Box','recipes');
const sb=shell.querySelector('.sbody');
sb.innerHTML=`<div class="rwrap">
  <nav class="rindex" aria-label="Recipes"><p class="rlab">Your recipe cards</p><div class="rlist" id="rlist"></div></nav>
  <article class="rcard" id="rcard" aria-live="polite"><p class="rload">Opening the recipe box…</p></article>
</div>`;
let R=[],cur=0;
const unlocked=()=>Math.max(1,Math.min(dayOf(now()),25));
const key=d=>'npav-rec-'+d;
function renderList(){
  const u=unlocked();
  $('rlist').innerHTML=R.map((r,i)=>r.day<=u
    ?`<button type="button" class="rtab${i===cur?' on':''}" data-i="${i}"><span class="rd">Dec ${r.day}</span>${esc(r.title)}</button>`
    :`<div class="rtab lock"><span class="rd">Dec ${r.day}</span>Still in the oven</div>`).join('');
}
function renderCard(){
  const r=R[cur],st=ls.get(key(r.day),{i:[],s:[]}),u=R.filter(x=>x.day<=unlocked()).length;
  $('rcard').innerHTML=`<div class="rtop"><button type="button" class="rpg" id="rprev" aria-label="Previous recipe"${cur<=0?' disabled':''}>‹</button><span class="rday">December ${r.day}</span><button type="button" class="rpg" id="rnext" aria-label="Next recipe"${cur>=u-1?' disabled':''}>›</button></div>
  <h3>${esc(r.title)}</h3><p class="rintro">${esc(r.intro)}</p>
  <div class="rmeta"><span><b>Makes</b> ${esc(r.makes)}</span><span><b>Time</b> ${esc(r.time)}</span><span class="${/easy/i.test(r.help)?'easy':'help'}">${esc(r.help)}</span></div>
  <div class="rcols"><section><h4>Ingredients</h4><ul class="ring">${r.ingredients.map((x,i)=>`<li><label><input type="checkbox" data-k="i" data-n="${i}"${st.i.includes(i)?' checked':''}><span>${esc(x)}</span></label></li>`).join('')}</ul></section>
  <section><h4>Directions</h4><ol class="rsteps">${r.steps.map((x,i)=>`<li class="${st.s.includes(i)?'done':''}"><button type="button" data-k="s" data-n="${i}" aria-pressed="${st.s.includes(i)}"><span class="num">${i+1}</span><span>${esc(x)}</span></button></li>`).join('')}</ol></section></div>
  ${r.tip?`<p class="rtip"><b>Elf tip:</b> ${esc(r.tip)}</p>`:''}
  <div class="ract"><button type="button" class="tb pr" id="rprint">Print this recipe</button><button type="button" class="tb" id="rclear">Clear checkmarks</button></div><p class="msg" id="rmsg" aria-live="polite"></p>
  <p class="note">Tick off ingredients as you gather them and tap each step when it's done. Your checkmarks are saved.</p>`;
}
function go(i){cur=i;renderList();renderCard();shell.scrollTop=0;const t=$('rlist').querySelector('.on');if(t&&t.scrollIntoView)t.scrollIntoView({block:'nearest',inline:'center'})}
$('rlist').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)go(+b.dataset.i)});
$('rcard').addEventListener('click',e=>{
  const t=e.target.closest('button');if(!t)return;
  if(t.id==='rprev')return go(cur-1);if(t.id==='rnext')return go(cur+1);
  if(t.id==='rclear'){ls.set(key(R[cur].day),{i:[],s:[]});return renderCard()}
  if(t.id==='rprint')return printRecipe();
  if(t.dataset.k==='s'){const st=ls.get(key(R[cur].day),{i:[],s:[]}),n=+t.dataset.n,on=!st.s.includes(n);st.s=on?[...st.s,n]:st.s.filter(x=>x!==n);ls.set(key(R[cur].day),st);t.parentElement.classList.toggle('done',on);t.setAttribute('aria-pressed',on)}
});
$('rcard').addEventListener('change',e=>{const c=e.target;if(c.dataset.k!=='i')return;const st=ls.get(key(R[cur].day),{i:[],s:[]}),n=+c.dataset.n;st.i=c.checked?[...st.i,n]:st.i.filter(x=>x!==n);ls.set(key(R[cur].day),st)});
function printRecipe(){
  const r=R[cur];
  N.printOrSave({title:r.title,filename:r.title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.pdf',msg:$('rmsg'),
    makePDF:J=>{const doc=new J({unit:'pt',format:'letter'}),L=60,W=492;let y=70;
      const need=h=>{if(y+h>740){doc.addPage();y=60}};
      const para=(txt,size,style,indent=0,gap=4)=>{doc.setFont('helvetica',style);doc.setFontSize(size);const lines=doc.splitTextToSize(txt,W-indent);need(lines.length*size*1.3);doc.text(lines,L+indent,y);y+=lines.length*size*1.3+gap};
      doc.setDrawColor(168,50,94);doc.setLineWidth(3);doc.line(L,48,L+W,48);
      para(r.title,24,'bold',0,6);para(r.intro,12,'italic',0,8);
      para(`Makes: ${r.makes}    Time: ${r.time}    ${r.help}`,10,'normal',0,16);
      para('Ingredients',14,'bold',0,6);r.ingredients.forEach(x=>{need(16);doc.setFont('helvetica','normal');doc.setFontSize(11);doc.rect(L,y-8,8,8);const ln=doc.splitTextToSize(x,W-18);doc.text(ln,L+16,y);y+=ln.length*14+3});y+=12;
      para('Directions',14,'bold',0,6);r.steps.forEach((x,i)=>{doc.setFont('helvetica','bold');doc.setFontSize(11);need(16);doc.text(`${i+1}.`,L,y);para(x,11,'normal',18,6)});
      if(r.tip){y+=6;para('Elf tip: '+r.tip,11,'italic',0,4)}
      doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text('North Pole Advent Village Recipe Box',306,770,{align:'center'});return doc},
    html:`<div class="card"><h1>${esc(r.title)}</h1><p class="i">${esc(r.intro)}</p><p class="m">Makes: ${esc(r.makes)} &nbsp;·&nbsp; Time: ${esc(r.time)} &nbsp;·&nbsp; ${esc(r.help)}</p><h2>Ingredients</h2><ul>${r.ingredients.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h2>Directions</h2><ol>${r.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${r.tip?`<p class="t"><b>Elf tip:</b> ${esc(r.tip)}</p>`:''}<p class="f">North Pole Advent Village Recipe Box</p></div>`,
    css:'.card{border-top:5px solid #a8325e;padding-top:10px}h1{font-size:28px;margin:0 0 4px}.i{font-style:italic;margin:0 0 6px}.m{font-size:13px;color:#555}h2{font-size:18px;margin:16px 0 6px}li{margin:0 0 6px;line-height:1.4}ul{list-style:"☐  "}.t{margin-top:14px;font-style:italic}.f{margin-top:24px;font-size:11px;color:#888;text-align:center}'});
}
let ready=fetch('data/recipes.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{R=d.filter(r=>r&&r.day&&r.title).sort((a,b)=>a.day-b.day)}).catch(()=>{$('rcard').innerHTML='<p class="rload">The recipe box is stuck shut. Please try again in a moment.</p>'});
N.shops.recipes={open(){N.showShop(shell);ready.then(()=>{if(!R.length)return;const u=unlocked();cur=Math.max(0,R.reduce((m,r,i)=>r.day<=u?i:m,0));go(cur)})}};
})();
