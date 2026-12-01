/* ===== Make Your Elf / Elf Wardrobe (opened from the 'My elf' button; making an elf unlocks the village) ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const E=window.NPAV_ELF,{SKIN,HAIRC,CLOTH,OL,HAIR,HATS,TOPS,BOTTOMS,SHOES,EXTRAS,BGS,LIST,DEF,get}=E;
const CATS=[['look','Elf'],['hat','Hats'],['top','Tops'],['bottom','Bottoms'],['shoes','Shoes'],['extra','Extras'],['bg','Backdrops']];
let S=Object.assign({},DEF,ls.get('npav-elf',{}));let cat='look';
const today=()=>Math.max(1,dayOf(now()));
const has=(list,id)=>E.has(list,id,today());
const elfSVG=(st,big)=>E.svg(st,{big,t:today()});
const VB={hat:'110 0 210 140',top:'90 200 220 230',bottom:'100 360 200 180',shoes:'100 440 200 100',extra:'40 100 320 420',bg:'0 0 400 600'};
const TVB={scarf:'150 200 100 112',bells:'150 204 100 62',glasses:'132 120 136 60',cane:'230 286 90 196',lights:'128 236 146 142',present:'48 290 90 104',mittens:'84 334 52 56',rudolph:'176 144 48 48',beard:'138 160 124 116'};
function thumb(c,it){
  if(c==='bg')return `<svg viewBox="0 0 400 600">${it[3]()}</svg>`;
  const col=c==='extra'?null:CLOTH[S[c+'c']]||CLOTH[0];
  return `<svg viewBox="${c==='extra'?TVB[it[0]]:VB[c]}">${c==='extra'?it[4]():it[3](col)}</svg>`;
}
const shell=N.shopShell('dressup','Elf Wardrobe','Make Your Elf','dress');
shell.querySelector('.sbody').innerHTML=`<div class="dwrap">
  <p class="dsteps" id="dsteps"><b>1.</b> Pick your elf's look &nbsp; <b>2.</b> Type a name &nbsp; <b>3.</b> Press <b>✔ My elf is ready!</b></p>
  <div class="dtop"><label class="dname">Your elf's name<input id="dname" maxlength="18" placeholder="Jingles McSparkle" autocomplete="off"></label><button type="button" class="ddone" id="ddone">✔ My elf is ready!</button><p class="dtmsg" id="dtmsg" aria-live="polite"></p></div>
  <div class="dstage"><div class="dframe" id="dstage"></div>
    <div class="drow"><button type="button" class="tb" id="drand">Surprise me!</button><button type="button" class="tb pr" id="dsave">Save picture</button></div>
    <p class="msg" id="dmsg" aria-live="polite"></p></div>
  <div class="dpanel"><div class="dtabs" role="tablist" id="dtabs"></div><div id="dopts"></div><p class="note">New clothes arrive in the shop every day until Christmas!</p></div>
</div>`;
function save(){ls.set('npav-elf',S)}
function swatches(key,colors,label){return `<p class="dlab">${label}</p><div class="dsw">${colors.map((c,i)=>`<button type="button" class="sw${S[key]===i?' on':''}" data-set="${key}" data-v="${i}" style="--c:${c}" aria-label="${label} ${i+1}"></button>`).join('')}</div>`}
function render(){
  $('dstage').innerHTML=elfSVG(S);
  $('dtabs').innerHTML=CATS.map(([k,l])=>{const fresh=k!=='look'&&LIST[k].some(it=>it[2]===dayOf(now())&&it[2]>1);return `<button type="button" role="tab" aria-selected="${k===cat}" class="${k===cat?'on':''}" data-cat="${k}">${l}${fresh?'<i class="new">New</i>':''}</button>`}).join('');
  let h='';
  if(cat==='look'){
    h+=swatches('skin',SKIN,'Skin');
    h+=`<p class="dlab">Hair style</p><div class="dgrid">${Object.entries(HAIR).map(([k,v])=>`<button type="button" class="it${S.hair===k?' on':''}" data-set="hair" data-v="${k}"><svg viewBox="100 30 200 180"><circle cx="200" cy="150" r="64" fill="${SKIN[S.skin]}" ${OL}/>${v.back(HAIRC[S.hairc])}${v.front(HAIRC[S.hairc])}</svg><span>${v.name}</span></button>`).join('')}</div>`;
    h+=swatches('hairc',HAIRC,'Hair color');
  }else{
    const L=LIST[cat],t=today(),real=dayOf(now());
    h+=`<div class="dgrid">${L.map(it=>{const open=it[2]<=t,sel=cat==='extra'?S.extra.includes(it[0]):S[cat]===it[0];
      if(!open)return `<div class="it lock"><svg viewBox="0 0 100 100"><rect x="22" y="38" width="56" height="44" fill="#d9c6a6"/><rect x="18" y="28" width="64" height="14" fill="#cdb48c"/><rect x="45" y="28" width="10" height="54" fill="#b9a07a"/></svg><span>Dec ${it[2]}</span></div>`;
      return `<button type="button" class="it${sel?' on':''}" data-pick="${it[0]}" aria-pressed="${sel}">${thumb(cat,it)}<span>${esc(it[1])}</span>${it[2]===real&&it[2]>1?'<i class="new">New</i>':''}</button>`}).join('')}</div>`;
    if(['hat','top','bottom','shoes'].includes(cat))h+=swatches(cat+'c',CLOTH,'Color');
  }
  $('dopts').innerHTML=h;$('dname').value=S.name;
}
$('dtabs').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;render()}});
$('dopts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.set){const k=b.dataset.set;S[k]=k==='hair'?b.dataset.v:+b.dataset.v}
  else if(b.dataset.pick){const id=b.dataset.pick;if(cat==='extra')S.extra=S.extra.includes(id)?S.extra.filter(x=>x!==id):[...S.extra,id];else S[cat]=id}
  save();render()});
$('dname').addEventListener('input',e=>{S.name=e.target.value.slice(0,18);save();$('dstage').innerHTML=elfSVG(S)});
$('drand').addEventListener('click',()=>{const pick=a=>a[Math.floor(Math.random()*a.length)],av=L=>L.filter(it=>it[2]<=today());
  Object.assign(S,{skin:Math.floor(Math.random()*SKIN.length),hair:pick(Object.keys(HAIR)),hairc:Math.floor(Math.random()*HAIRC.length),hat:pick(av(HATS))[0],top:pick(av(TOPS))[0],bottom:pick(av(BOTTOMS))[0],shoes:pick(av(SHOES))[0],bg:pick(av(BGS))[0],
    hatc:Math.floor(Math.random()*CLOTH.length),topc:Math.floor(Math.random()*CLOTH.length),bottomc:Math.floor(Math.random()*CLOTH.length),shoesc:Math.floor(Math.random()*CLOTH.length),extra:av(EXTRAS).filter(()=>Math.random()<.3).map(e=>e[0])});save();render()});
$('ddone').addEventListener('click',()=>{
  const nm=(S.name||'').trim();if(!nm){$('dtmsg').textContent='Give your elf a name first!';const i=$('dname');i.focus();i.classList.remove('need');void i.offsetWidth;i.classList.add('need');return}
  const first=!E.ready()||!S.done;S.done=true;save();N.closeShop(shell);if(first&&N.elfWelcome)N.elfWelcome(nm)});
$('dsave').addEventListener('click',async()=>{const msg=$('dmsg');msg.textContent='Snapping a picture…';
  try{const png=await N.toPNG(elfSVG(S,true),800,1200),fname=(S.name||'my-elf').replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.png',dl=await N.getDL();
    if(dl){const bin=atob(png.split(',')[1]),buf=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);await dl.save({filename:fname,data:buf});msg.textContent='Saved!'}
    else{const a=document.createElement('a');a.href=png;a.download=fname;document.body.appendChild(a);a.click();a.remove();msg.textContent='Saved!'}}
  catch(err){msg.textContent=err&&err.code==='declined'?'No problem, nothing was saved.':'Sorry, the picture could not be saved here.'}});
N.shops.dressup={open(){cat='look';$('dmsg').textContent='';$('dtmsg').textContent='';$('dsteps').hidden=!!S.done;$('ddone').textContent=S.done?'✔ Done, back to the village':'✔ My elf is ready!';render();N.showShop(shell)}};
})();
