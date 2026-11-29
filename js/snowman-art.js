/* ===== Shared snowman: parts catalog + drawing. Used by the Snowman Factory shop and the village rooftop. ===== */
(()=>{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const E=window.NPAV_ELF;
const CLOTH=E.CLOTH,OL='stroke="#2a1a10" stroke-width="3" stroke-linejoin="round"',COAL='#2b2b30';
const BODIES={classic:[[95,445],[70,305],[52,195]],chubby:[[112,430],[84,282],[56,168]],tall:[[84,456],[64,332],[50,232],1],duo:[[104,438],[66,272]]};
const geo=st=>{const balls=(BODIES[st.body]||BODIES.classic).filter(Array.isArray),head=balls[balls.length-1],mid=balls.length>2?balls[1]:balls[0];return {balls,hr:head[0],hy:head[1],mr:mid[0],my:mid[1],neck:head[1]+head[0]*.86}};
/* item = [id, name, unlock day, draw(g, color)] */
const ITEMS={
 body:[['classic','Classic',12],['chubby','Chubby',12],['tall','Tall',15],['duo','Two-ball buddy',19]],
 eyes:[['coal','Coal eyes',12,g=>[-1,1].map(d=>`<circle cx="${200+d*g.hr*.32}" cy="${g.hy-g.hr*.18}" r="${g.hr*.1}" fill="${COAL}"/>`).join('')],
  ['buttons','Button eyes',14,g=>[-1,1].map(d=>{const x=200+d*g.hr*.32,y=g.hy-g.hr*.18,r=g.hr*.13;return `<circle cx="${x}" cy="${y}" r="${r}" fill="#2f6ad0" ${OL}/>`+[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>`<circle cx="${x+a*r*.35}" cy="${y+b*r*.35}" r="${r*.14}" fill="#1d2d48"/>`).join('')}).join('')],
  ['googly','Googly eyes',17,g=>[-1,1].map(d=>`<circle cx="${200+d*g.hr*.32}" cy="${g.hy-g.hr*.2}" r="${g.hr*.17}" fill="#fff" ${OL}/><circle cx="${200+d*g.hr*.32+g.hr*.05}" cy="${g.hy-g.hr*.13}" r="${g.hr*.08}" fill="${COAL}"/>`).join('')],
  ['shades','Cool sunglasses',21,g=>`<path d="M${200-g.hr*.62} ${g.hy-g.hr*.32}H${200+g.hr*.62}" stroke="${COAL}" stroke-width="4"/>`+[-1,1].map(d=>`<rect x="${200+d*g.hr*.32-g.hr*.25}" y="${g.hy-g.hr*.33}" width="${g.hr*.5}" height="${g.hr*.3}" rx="${g.hr*.1}" fill="${COAL}"/>`).join('')],
  ['sleepy','Sleepy eyes',24,g=>[-1,1].map(d=>`<path d="M${200+d*g.hr*.32-g.hr*.12} ${g.hy-g.hr*.2}q${g.hr*.12} ${g.hr*.1} ${g.hr*.24} 0" stroke="${COAL}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')]],
 nose:[['carrot','Carrot',12,g=>`<polygon points="${200-3},${g.hy-g.hr*.08} ${200+g.hr*.75},${g.hy+g.hr*.05} ${200-3},${g.hy+g.hr*.16}" fill="#f08a24" ${OL}/><path d="M${200+g.hr*.2} ${g.hy-g.hr*.03}l-3 6M${200+g.hr*.42} ${g.hy}l-3 5" stroke="#b05a10" stroke-width="2"/>`],
  ['longcarrot','Extra-long carrot',16,g=>`<polygon points="${200-3},${g.hy-g.hr*.08} ${200+g.hr*1.25},${g.hy+g.hr*.08} ${200-3},${g.hy+g.hr*.16}" fill="#f08a24" ${OL}/>`],
  ['cherry','Cherry nose',20,g=>`<path d="M${200} ${g.hy-g.hr*.08}q6 -16 18 -18" stroke="#2f7d52" stroke-width="3" fill="none"/><circle cx="200" cy="${g.hy+g.hr*.04}" r="${g.hr*.14}" fill="#d63a35" ${OL}/>`],
  ['gumdrop','Gumdrop nose',23,g=>`<path d="M${200-g.hr*.15} ${g.hy+g.hr*.12}Q${200-g.hr*.15} ${g.hy-g.hr*.15} 200 ${g.hy-g.hr*.15}Q${200+g.hr*.15} ${g.hy-g.hr*.15} ${200+g.hr*.15} ${g.hy+g.hr*.12}Z" fill="#2f9e5a" ${OL}/>`]],
 mouth:[['coal','Coal smile',12,g=>[-2,-1,0,1,2].map(k=>`<circle cx="${200+k*g.hr*.16}" cy="${g.hy+g.hr*.42-Math.abs(k)*g.hr*.06}" r="${g.hr*.055}" fill="${COAL}"/>`).join('')],
  ['grin','Big grin',13,g=>`<path d="M${200-g.hr*.38} ${g.hy+g.hr*.32}Q200 ${g.hy+g.hr*.72} ${200+g.hr*.38} ${g.hy+g.hr*.32}Z" fill="${COAL}" ${OL}/><path d="M${200-g.hr*.25} ${g.hy+g.hr*.38}H${200+g.hr*.25}" stroke="#fff" stroke-width="4"/>`],
  ['oh','Surprised "Oh!"',18,g=>`<ellipse cx="200" cy="${g.hy+g.hr*.45}" rx="${g.hr*.12}" ry="${g.hr*.16}" fill="${COAL}"/>`],
  ['tongue','Silly tongue',22,g=>`<path d="M${200-g.hr*.32} ${g.hy+g.hr*.34}Q200 ${g.hy+g.hr*.6} ${200+g.hr*.32} ${g.hy+g.hr*.34}" stroke="${COAL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${200+g.hr*.02} ${g.hy+g.hr*.45}q${g.hr*.06} ${g.hr*.3} ${g.hr*.2} ${g.hr*.02}Z" fill="#f28bb4" ${OL}/>`]],
 hat:[['none','No hat',12,()=>''],
  ['tophat','Top hat',12,(g,c)=>{const t=g.hy-g.hr*.82;return `<rect x="${200-g.hr*.62}" y="${t-g.hr*1.15}" width="${g.hr*1.24}" height="${g.hr*1.2}" rx="4" fill="${c}" ${OL}/><rect x="${200-g.hr*.62}" y="${t-g.hr*.32}" width="${g.hr*1.24}" height="${g.hr*.22}" fill="#d63a35"/><ellipse cx="200" cy="${t+4}" rx="${g.hr*1.05}" ry="${g.hr*.18}" fill="${c}" ${OL}/>`}],
  ['beanie','Pom-pom beanie',13,(g,c)=>{const t=g.hy-g.hr*.55;return `<path d="M${200-g.hr*.95} ${t}Q${200-g.hr} ${t-g.hr*1.05} 200 ${t-g.hr*1.05}Q${200+g.hr} ${t-g.hr*1.05} ${200+g.hr*.95} ${t}Z" fill="${c}" ${OL}/><rect x="${200-g.hr}" y="${t-g.hr*.2}" width="${g.hr*2}" height="${g.hr*.32}" rx="${g.hr*.12}" fill="#fff" ${OL}/><circle cx="200" cy="${t-g.hr*1.1}" r="${g.hr*.24}" fill="#fff" ${OL}/>`}],
  ['santa','Santa hat',16,(g,c)=>{const t=g.hy-g.hr*.6;return `<path d="M${200-g.hr*.9} ${t}Q${200-g.hr*.3} ${t-g.hr*1.6} ${200+g.hr*.9} ${t-g.hr*1.1}Q${200+g.hr*1.5} ${t-g.hr*.7} ${200+g.hr*1.35} ${t+g.hr*.2}L${200+g.hr*1.1} ${t+g.hr*.15}Q${200+g.hr*1.05} ${t-g.hr*.5} ${200+g.hr*.6} ${t-g.hr*.55}Q${200+g.hr*.9} ${t-g.hr*.2} ${200+g.hr*.9} ${t}Z" fill="${c}" ${OL}/><rect x="${200-g.hr*1.02}" y="${t-g.hr*.12}" width="${g.hr*2.04}" height="${g.hr*.34}" rx="${g.hr*.17}" fill="#fff" ${OL}/><circle cx="${200+g.hr*1.26}" cy="${t+g.hr*.26}" r="${g.hr*.2}" fill="#fff" ${OL}/>`}],
  ['bucket','Bucket hat',18,(g,c)=>{const t=g.hy-g.hr*.72;return `<polygon points="${200-g.hr*.8},${t} ${200-g.hr*.55},${t-g.hr*.95} ${200+g.hr*.55},${t-g.hr*.95} ${200+g.hr*.8},${t}" fill="#9aa3b0" ${OL}/><path d="M${200-g.hr*.7} ${t-g.hr*.35}H${200+g.hr*.7}" stroke="#7a8290" stroke-width="3"/><path d="M${200-g.hr*.75} ${t-g.hr*.2}Q200 ${t+g.hr*.7} ${200+g.hr*.75} ${t-g.hr*.2}" stroke="#5b6070" stroke-width="3" fill="none"/>`}],
  ['crown','Royal crown',22,(g,c)=>{const t=g.hy-g.hr*.75;return `<path d="M${200-g.hr*.7} ${t}L${200-g.hr*.78} ${t-g.hr*.75}L${200-g.hr*.35} ${t-g.hr*.38}L200 ${t-g.hr*.9}L${200+g.hr*.35} ${t-g.hr*.38}L${200+g.hr*.78} ${t-g.hr*.75}L${200+g.hr*.7} ${t}Z" fill="#f5c451" ${OL}/>`+[-.42,0,.42].map(k=>`<circle cx="${200+k*g.hr}" cy="${t-g.hr*.2}" r="${g.hr*.08}" fill="${c}"/>`).join('')}],
  ['starcrown','Christmas star crown',25,(g,c)=>{const t=g.hy-g.hr*.75,s=g.hr*.55,cy=t-g.hr*.75;let p='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?s*.42:s;p+=`${(200+r*Math.cos(a)).toFixed(1)},${(cy+r*Math.sin(a)).toFixed(1)} `}return `<rect x="${200-g.hr*.75}" y="${t-g.hr*.3}" width="${g.hr*1.5}" height="${g.hr*.3}" rx="4" fill="${c}" ${OL}/><polygon points="${p}" fill="#f5c451" ${OL}/>`}]],
 scarf:[['none','No scarf',12,()=>''],
  ['striped','Striped scarf',12,(g,c)=>{const y=g.neck,w=g.hr*1.7;let s=`<path d="M${200+w*.2} ${y}l${w*.12} ${g.hr*1.1}l${-w*.22} ${g.hr*.06}l${-w*.08} ${-g.hr*1.1}Z" fill="${c}" ${OL}/><rect x="${200-w/2}" y="${y-g.hr*.18}" width="${w}" height="${g.hr*.36}" rx="${g.hr*.18}" fill="${c}" ${OL}/>`;for(let k=-3;k<=3;k+=2)s+=`<path d="M${200+k*w/8} ${y-g.hr*.16}v${g.hr*.32}" stroke="#fff" stroke-width="6"/>`;return s}],
  ['long','Long cozy scarf',15,(g,c)=>{const y=g.neck,w=g.hr*1.7;return `<path d="M${200-w*.35} ${y}l${-w*.1} ${g.hr*1.6}l${w*.2} ${g.hr*.05}l${w*.06} ${-g.hr*1.6}Z" fill="${c}" ${OL}/><path d="M${200-w*.46} ${y+g.hr*1.62}v10M${200-w*.38} ${y+g.hr*1.64}v10M${200-w*.3} ${y+g.hr*1.66}v10" stroke="${c}" stroke-width="3"/><rect x="${200-w/2}" y="${y-g.hr*.18}" width="${w}" height="${g.hr*.36}" rx="${g.hr*.18}" fill="${c}" ${OL}/>`}],
  ['bowtie','Bow tie',20,(g,c)=>{const y=g.neck+g.hr*.08;return `<path d="M200 ${y}L${200-g.hr*.5} ${y-g.hr*.28}V${y+g.hr*.28}ZM200 ${y}L${200+g.hr*.5} ${y-g.hr*.28}V${y+g.hr*.28}Z" fill="${c}" ${OL}/><circle cx="200" cy="${y}" r="${g.hr*.12}" fill="${c}" ${OL}/>`}]],
 arms:[['none','No arms',12,()=>''],
  ['sticks','Stick arms',12,g=>arm(g,-1,-95,-55)+arm(g,1,95,-55)],
  ['waving','Waving hello',14,g=>arm(g,-1,-100,20)+arm(g,1,70,-110)],
  ['broom','Holding a broom',19,g=>{const [x,y]=hand(g,1,85,-20);return arm(g,-1,-95,-55)+arm(g,1,85,-20)+`<path d="M${x} ${y-90}V${y+150}" stroke="#a8683c" stroke-width="8" stroke-linecap="round"/><path d="M${x-24} ${y+190}L${x-12} ${y+140}H${x+12}L${x+24} ${y+190}Z" fill="#e0b54a" ${OL}/>`}],
  ['mittens','Mitten hands',21,g=>[[-1,-95,-55],[1,95,-55]].map(([d,dx,dy])=>{const [x,y]=hand(g,d,dx,dy);return arm(g,d,dx,dy,true)+`<ellipse cx="${x}" cy="${y}" rx="15" ry="18" fill="#d63a35" ${OL}/><rect x="${x-14}" y="${y+12}" width="28" height="9" rx="4" fill="#fff" ${OL}/>`}).join('')]],
 buttons:[['none','No buttons',12,()=>''],
  ['coal','Coal buttons',12,g=>btnPos(g).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${g.mr*.1}" fill="${COAL}"/>`).join('')],
  ['mints','Peppermint buttons',17,g=>btnPos(g).map(([x,y])=>{const r=g.mr*.13;let s=`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${OL}/>`;for(let k=0;k<6;k++){const a=k*Math.PI/3;s+=`<path d="M${x} ${y}L${(x+r*Math.cos(a)).toFixed(1)} ${(y+r*Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(x+r*Math.cos(a+.5)).toFixed(1)} ${(y+r*Math.sin(a+.5)).toFixed(1)}Z" fill="#d63a35"/>`}return s}).join('')],
  ['gumdrops','Gumdrop buttons',23,g=>btnPos(g).map(([x,y],i)=>{const r=g.mr*.13,c=['#d63a35','#2f9e5a','#f5c451'][i%3];return `<path d="M${x-r} ${y+r*.6}Q${x-r} ${y-r} ${x} ${y-r}Q${x+r} ${y-r} ${x+r} ${y+r*.6}Z" fill="${c}" ${OL}/>`}).join('')]],
 extra:[['earmuffs','Earmuffs',13,g=>`<path d="M${200-g.hr*.95} ${g.hy}Q200 ${g.hy-g.hr*1.6} ${200+g.hr*.95} ${g.hy}" stroke="#d63a35" stroke-width="7" fill="none"/>`+[-1,1].map(d=>`<circle cx="${200+d*g.hr*.98}" cy="${g.hy}" r="${g.hr*.26}" fill="#f28bb4" ${OL}/>`).join('')],
  ['bird','Bird friend',15,g=>{const x=200-g.hr*.35,y=g.hy-g.hr*1.05;return `<g transform="translate(${x} ${y})"><path d="M-14 4Q-16 -12 0 -12Q12 -12 12 -2L20 0L12 4Q8 12 -6 12Z" fill="#d63a35" ${OL}/><polygon points="12,-6 18,-14 14,-4" fill="#d63a35" ${OL}/><circle cx="5" cy="-5" r="2" fill="${COAL}"/><polygon points="12,-3 20,-1 12,1" fill="#f5c451"/></g>`}],
  ['holly','Holly pin',18,g=>{const x=200-g.mr*.45,y=g.my-g.mr*.45;return `<path d="M${x} ${y}q-22 -14 -36 -4q10 4 8 12q12 -2 28 -8Z" fill="#2f9e5a" ${OL}/><path d="M${x} ${y}q22 -14 36 -4q-10 4 -8 12q-12 -2 -28 -8Z" fill="#1b7a48" ${OL}/>`+[[-5,4],[5,4],[0,-4]].map(([a,b])=>`<circle cx="${x+a}" cy="${y+b}" r="6" fill="#d63a35" ${OL}/>`).join('')}],
  ['cocoa','Mug of cocoa',24,g=>{const [x,y]=hand(g,1,95,-55);return `<rect x="${x-14}" y="${y-28}" width="28" height="30" rx="4" fill="#fff" ${OL}/><rect x="${x-14}" y="${y-18}" width="28" height="7" fill="#d63a35"/><path d="M${x+14} ${y-22}q12 0 12 9q0 9 -12 9" stroke="#2a1a10" stroke-width="3" fill="none"/><path d="M${x-5} ${y-36}q-5 -8 0 -16M${x+5} ${y-36}q-5 -8 0 -16" stroke="#9aa3b0" stroke-width="3" fill="none"/>`}],
  ['gift','Present to give',25,()=>`<rect x="290" y="490" width="66" height="54" fill="#2f9e5a" ${OL}/><rect x="316" y="490" width="14" height="54" fill="#d63a35"/><rect x="290" y="510" width="66" height="12" fill="#d63a35"/><path d="M323 490Q300 466 310 462Q322 462 323 490Q324 462 336 462Q346 466 323 490Z" fill="#d63a35" ${OL}/>`]],
 bg:[['yard','Snowy yard',12],['night','Starry night',12],['village','Snowy village',17],['candy','Candy land',21],['aurora','Northern lights',23]]
};
function hand(g,d,dx,dy){return [200+d*g.mr*.8+dx,g.my-g.mr*.3+dy]}
function arm(g,d,dx,dy,noTwig){const x0=200+d*g.mr*.8,y0=g.my-g.mr*.3,[x,y]=hand(g,d,dx,dy),mx=(x0+x)/2,my=(y0+y)/2;
  return `<path d="M${x0} ${y0}L${x} ${y}" stroke="#7a4a2a" stroke-width="8" stroke-linecap="round"/>`+(noTwig?'':`<path d="M${mx+(x-x0)*.25} ${my+(y-y0)*.25}l${d*12} -22M${x} ${y}l${d*16} -8M${x} ${y}l${d*4} -18" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>`)}
function btnPos(g){return [-.4,0,.4].map(k=>[200,g.my+k*g.mr])}
const DEF={body:'classic',eyes:'coal',nose:'carrot',mouth:'coal',hat:'tophat',hatc:11,scarf:'striped',scarfc:0,arms:'sticks',buttons:'coal',extra:[],bg:'yard',name:''};
const get=(c,id)=>ITEMS[c].find(x=>x[0]===id)||ITEMS[c][0];
function bgSVG(id){
  if(id==='yard')return `<rect width="400" height="600" fill="#bfe3f7"/><circle cx="330" cy="80" r="34" fill="#ffe08a"/><path d="M0 470Q200 440 400 470V600H0Z" fill="#fbfdff"/>`;
  if(id==='night')return `<rect width="400" height="600" fill="#132a55"/>`+[[40,60],[120,30],[300,50],[360,140],[70,180],[230,100],[180,40]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.5" fill="#fff"/>`).join('')+`<circle cx="330" cy="80" r="30" fill="#fdf6d8"/><path d="M0 470Q200 440 400 470V600H0Z" fill="#eef4fb"/>`;
  const b=E.BGS.find(x=>x[0]===id);return b?b[3]():'';
}
function inner(st,t,o){
  const g=geo(st),gid=o.gid||'sn',ok=(c,id)=>{const it=ITEMS[c].find(x=>x[0]===id);return it&&it[2]<=t};
  const pick=(c)=>{const it=get(c,st[c]);return ok(c,it[0])?it:ITEMS[c][0]};
  const balls=g.balls.map(([r,cy])=>`<circle cx="200" cy="${cy}" r="${r}" fill="url(#${gid})" stroke="#9fb6d0" stroke-width="3"/>`);
  const head=balls.pop();
  const ex=w=>ITEMS.extra.filter(e=>st.extra.includes(e[0])&&ok('extra',e[0])&&w(e[0])).map(e=>e[3](g)).join('');
  const nameTag=st.name?`<rect x="80" y="552" width="240" height="40" rx="20" fill="#fff" stroke="#2f6aa8" stroke-width="4"/><text x="200" y="579" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="22" font-weight="600" fill="#2f6aa8">${esc(st.name)}</text>`:'';
  return `<defs><radialGradient id="${gid}" cx=".38" cy=".32" r=".75"><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#d6e4f3"/></radialGradient></defs>
${o.bg===false?'':bgSVG(ok('bg',st.bg)?st.bg:'yard')}${o.bg===false?'':'<ellipse cx="200" cy="545" rx="120" ry="16" fill="rgba(60,90,130,.18)"/>'}${pick('arms')[3](g)}${balls.join('')}${pick('buttons')[3](g)}${ex(id=>id==='holly')}${head}${pick('scarf')[3](g,CLOTH[st.scarfc]||CLOTH[0])}
${pick('eyes')[3](g)}${pick('nose')[3](g)}${pick('mouth')[3](g)}${pick('hat')[3](g,CLOTH[st.hatc]||CLOTH[11])}${ex(id=>id!=='holly')}${o.name===false?'':nameTag}`;
}
function svg(st,o={}){const t=o.t==null?25:o.t;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.viewBox||'0 0 400 600'}"${o.big?' width="800" height="1200"':''} role="img" aria-label="Your snowman">${inner(st,t,o)}</svg>`}
const load=()=>{try{return Object.assign({},DEF,JSON.parse(localStorage.getItem('npav-snowman'))||{})}catch(e){return Object.assign({},DEF)}};
const made=()=>{try{return localStorage.getItem('npav-snowman')!==null}catch(e){return false}};
window.NPAV_SNOW={ITEMS,DEF,geo,get,svg,inner,load,made};
})();
