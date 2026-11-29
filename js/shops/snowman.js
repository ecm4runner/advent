/* ===== Build-a-Snowman (Snowman Factory, Day 12) ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N,E=window.NPAV_ELF;
const SN=window.NPAV_SNOW,{ITEMS,DEF,geo}=SN,CLOTH=E.CLOTH;
let S=Object.assign({},DEF,ls.get('npav-snowman',{}));let cat='body';
const today=()=>Math.max(12,dayOf(now()));
const get=(c,id)=>ITEMS[c].find(x=>x[0]===id)||ITEMS[c][0];
const snowSVG=(st,big)=>SN.svg(st,{big,t:today()});
const CATS=[['body','Body'],['eyes','Eyes'],['nose','Nose'],['mouth','Mouth'],['hat','Hats'],['scarf','Scarves'],['arms','Arms'],['buttons','Buttons'],['extra','Extras'],['bg','Backdrops']];
function thumbVB(c){const g=geo(S);
  if(['eyes','nose','mouth'].includes(c))return `${200-g.hr*1.3} ${g.hy-g.hr*1.1} ${g.hr*2.6} ${g.hr*2.2}`;
  if(c==='hat')return `${200-g.hr*1.6} ${g.hy-g.hr*2.5} ${g.hr*3.2} ${g.hr*3}`;
  if(c==='scarf')return `${200-g.hr*1.4} ${g.neck-g.hr*.9} ${g.hr*2.8} ${g.hr*2.8}`;
  if(c==='buttons')return `${200-g.mr*1.1} ${g.my-g.mr*1.1} ${g.mr*2.2} ${g.mr*2.2}`;
  return '0 0 400 600'}
function thumb(c,it){const st=Object.assign({},S,{name:''});if(c==='extra')st.extra=[it[0]];else st[c]=it[0];
  return snowSVG(st).replace(/viewBox="0 0 400 600"/,`viewBox="${thumbVB(c)}"`).replace(/ id="sn"/,` id="sn${c}${it[0]}"`).replace(/url\(#sn\)/g,`url(#sn${c}${it[0]})`)}
const shell=N.shopShell('snowman','Snowman Factory','Build-a-Snowman','snowman');
shell.querySelector('.sbody').innerHTML=`<div class="dwrap">
  <div class="dstage"><div class="dframe" id="nstage"></div>
    <label class="dname">Your snowman's name<input id="nname" maxlength="18" placeholder="Frosty Flurrybottom" autocomplete="off"></label>
    <div class="drow"><button type="button" class="tb" id="nrand">Surprise me!</button><button type="button" class="tb pr" id="nsave">Save picture</button></div><p class="msg" id="nmsg" aria-live="polite"></p></div>
  <div class="dpanel"><div class="dtabs" role="tablist" id="ntabs"></div><div id="nopts"></div><p class="note">New snowman pieces arrive every day until Christmas!</p></div>
</div>`;
const save=()=>ls.set('npav-snowman',S);
function render(){
  $('nstage').innerHTML=snowSVG(S);const t=today(),real=dayOf(now());
  $('ntabs').innerHTML=CATS.map(([k,l])=>{const fresh=ITEMS[k].some(it=>it[2]===real&&it[2]>12);return `<button type="button" role="tab" aria-selected="${k===cat}" class="${k===cat?'on':''}" data-cat="${k}">${l}${fresh?'<i class="new">New</i>':''}</button>`}).join('');
  let h=`<div class="dgrid">${ITEMS[cat].map(it=>{const sel=cat==='extra'?S.extra.includes(it[0]):S[cat]===it[0];
    if(it[2]>t)return `<div class="it lock"><svg viewBox="0 0 100 100"><rect x="22" y="38" width="56" height="44" fill="#d9c6a6"/><rect x="18" y="28" width="64" height="14" fill="#cdb48c"/><rect x="45" y="28" width="10" height="54" fill="#b9a07a"/></svg><span>Dec ${it[2]}</span></div>`;
    return `<button type="button" class="it${sel?' on':''}" data-pick="${it[0]}" aria-pressed="${sel}">${thumb(cat,it)}<span>${esc(it[1])}</span>${it[2]===real&&it[2]>12?'<i class="new">New</i>':''}</button>`}).join('')}</div>`;
  if(cat==='hat')h+=sw('hatc','Hat color');if(cat==='scarf')h+=sw('scarfc','Scarf color');
  $('nopts').innerHTML=h;$('nname').value=S.name;
}
function sw(key,label){return `<p class="dlab">${label}</p><div class="dsw">${CLOTH.map((c,i)=>`<button type="button" class="sw${S[key]===i?' on':''}" data-set="${key}" data-v="${i}" style="--c:${c}" aria-label="${label} ${i+1}"></button>`).join('')}</div>`}
$('ntabs').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;render()}});
$('nopts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.set)S[b.dataset.set]=+b.dataset.v;else if(b.dataset.pick){const id=b.dataset.pick;if(cat==='extra')S.extra=S.extra.includes(id)?S.extra.filter(x=>x!==id):[...S.extra,id];else S[cat]=id}
  save();render()});
$('nname').addEventListener('input',e=>{S.name=e.target.value.slice(0,18);save();$('nstage').innerHTML=snowSVG(S)});
$('nrand').addEventListener('click',()=>{const t=today(),av=c=>ITEMS[c].filter(it=>it[2]<=t),pk=a=>a[Math.floor(Math.random()*a.length)][0],ci=()=>Math.floor(Math.random()*CLOTH.length);
  ['body','eyes','nose','mouth','hat','scarf','arms','buttons','bg'].forEach(c=>S[c]=pk(av(c)));S.hatc=ci();S.scarfc=ci();S.extra=av('extra').filter(()=>Math.random()<.35).map(e=>e[0]);save();render()});
$('nsave').addEventListener('click',async()=>{const msg=$('nmsg');msg.textContent='Snapping a picture…';
  try{const png=await N.toPNG(snowSVG(S,true),800,1200),fname=(S.name||'my-snowman').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.png',dl=await N.getDL();
    if(dl){const bin=atob(png.split(',')[1]),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);await dl.save({filename:fname,data:buf});msg.textContent='Saved!'}
    else{const a=document.createElement('a');a.href=png;a.download=fname;document.body.appendChild(a);a.click();a.remove();msg.textContent='Saved!'}}
  catch(err){msg.textContent=err&&err.code==='declined'?'No problem, nothing was saved.':'Sorry, the picture could not be saved here.'}});
N.shops.snowman={open(){cat='body';$('nmsg').textContent='';render();N.showShop(shell)}};
})();
