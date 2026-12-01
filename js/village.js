
{
const B=[
["Elf Tailor Shop","Snowflake Cutting","The tailors lend you their scissors! Fold, snip and unfold your own paper snowflakes, then watch them fall over the village."],
["Cookie Bakery","Recipe Box","A new holiday recipe card every day, ready to print and bake together."],
["Toy Workshop","Coloring Book","A new page to color every day. Finished pages stay saved, so you can flip back and recolor any time."],
["Reindeer Barn","Memory Match","Flip the cards and find all the reindeer pairs."],
["Candy Cane Shop","Candy Catch","Catch the falling candy canes before they hit the snow."],
["Elf School","Daily Crossword","A brand-new Christmas crossword every day."],
["Gift Wrapping","Present Stacking","Stack the presents as high as you can without toppling the tower."],
["Post Office","Daily Word Search","A brand-new word search every day."],
["Toy Testing Lab","Slide-Tile Puzzle","Slide the tiles to put the picture back together. New picture every day."],
["Hot Cocoa Café","Christmas Trivia","New trivia questions every day for the whole family."],
["Sledding Hill Lodge","Sledding","Race down the hill, dodge the trees and grab the presents."],
["Snowman Factory","Build-a-Snowman","Hats, scarves, buttons and carrot noses. Make your own snowman."],
["Ornament Shop","Ornament Match-3","Line up three matching ornaments to clear them from the tree."],
["Toy Train Station","Toy Train","Steer the train, collect the presents and don't crash."],
["Elf Bunkhouse","Jigsaw Puzzle","Piece together a cozy North Pole picture."],
["Stocking Factory","Word Guess","Guess the Christmas word one letter at a time."],
["Gingerbread House","Gingerbread Decorating","Gumdrops, icing and candy canes. Decorate your own gingerbread house."],
["Music Hall","Carol Memory","Listen to the bells and play the tune back."],
["Story Library","Story Maker","Fill in the blanks to make a silly Christmas story."],
["Lookout Tower","Snowball Fight","Take aim and hit the targets."],
["Bell Tower","Light the Tower","Turn the wires to light every bulb on the tower."],
["Naughty & Nice Office","Santa Bowling","Roll Santa down the lane and knock down the pins."],
["Flight School","Reindeer Flying","Fly through the golden hoops and dodge the storm clouds."],
["Sleigh Hangar","Pack the Sleigh","Fit every present into Santa's sleigh before takeoff."],
["Santa's House","The Big Finale","A letter from Santa and your whole Advent scrapbook."]
];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let offset=0;
const now=()=>new Date(Date.now()+offset);
const seasonYear=d=>(d.getMonth()===11&&d.getDate()>25)?d.getFullYear()+1:d.getFullYear();
const dayOf=d=>d.getMonth()===11?Math.min(d.getDate(),26):(d.getMonth()===0&&d.getDate()<=6)?26:0; // village stays open through Jan 6
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let opened=new Set();
try{opened=new Set(JSON.parse(localStorage.getItem('npav-opened')||'[]'))}catch(e){}
const save=()=>{try{localStorage.setItem('npav-opened',JSON.stringify([...opened]))}catch(e){}};

/* ---------- drawing helpers (origin = bottom centre, y up is negative) ---------- */
const LIT='#ffd36b',DARK='#26324a';
let lit=true,sw=9;
const wc=()=>lit?LIT:DARK, gl=()=>lit?' filter="url(#wg)"':'';
const win=(x,y,w,h)=>`<rect x="${x-3}" y="${y+h-2}" width="${w+6}" height="6" rx="3" fill="#fff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${wc()}"${gl()}/><path d="M${x+w/2} ${y}v${h}M${x} ${y+h/2}h${w}" stroke="rgba(255,255,255,.75)" stroke-width="2.5"/>`;
const rwin=(cx,cy,r,frame='#fff')=>`<circle cx="${cx}" cy="${cy}" r="${r+4}" fill="${frame}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${wc()}"${gl()}/><path d="M${cx-r} ${cy}h${2*r}M${cx} ${cy-r}v${2*r}" stroke="rgba(255,255,255,.7)" stroke-width="2"/>`;
const door=(cx,w,h,c='#4a2a1c')=>{const r=w/2;return `<path d="M${cx-r} 0V${-h+r}A${r} ${r} 0 0 1 ${cx+r} ${-h+r}V0Z" fill="${c}"/><circle cx="${cx+r*.5}" cy="${-h*.45}" r="3" fill="#f5c451"/>`};
const body=(w,h,c)=>`<rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" fill="${c}"/><rect x="${w/2-w*.18}" y="${-h}" width="${w*.18}" height="${h}" fill="#000" opacity=".13"/><rect x="${-w/2}" y="${-h}" width="4" height="${h}" fill="#fff" opacity=".18"/>`;
const snow=(pts,extra=0)=>`<polyline points="${pts}" fill="none" stroke="#fff" stroke-width="${sw+extra}" stroke-linejoin="round" stroke-linecap="round"/>`;
const gable=(w,h,rh,c,o=12,extra=0)=>{const p=`${-w/2-o},${-h+2} 0,${-h-rh} ${w/2+o},${-h+2}`;return `<polygon points="${p}" fill="${c}"/>${snow(p,extra)}`};
const base=w=>`<rect x="${-w/2-6}" y="-7" width="${w+12}" height="10" rx="5" fill="#fff"/>`;
const chimney=(x,top,h)=>`<rect x="${x}" y="${top}" width="20" height="${h}" fill="#7a4636"/><rect x="${x-3}" y="${top-7}" width="26" height="10" rx="5" fill="#fff"/>`;
const awning=(x,y,w,c,n=6)=>{const a=w/n;let s='';for(let i=0;i<n;i++){const f=i%2?'#fff':c;s+=`<rect x="${x+i*a}" y="${y}" width="${a}" height="18" fill="${f}"/><circle cx="${x+i*a+a/2}" cy="${y+18}" r="${a/2}" fill="${f}"/>`}return s};
const star=(cx,cy,r,c='#f5c451')=>{let p='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rr=k%2?r*.45:r;p+=`${(cx+rr*Math.cos(a)).toFixed(1)},${(cy+rr*Math.sin(a)).toFixed(1)} `}return `<polygon points="${p}" fill="${c}"${gl()}/>`};
const pepper=(cx,cy,r)=>{let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="#e8d8d8" stroke-width="2"/>`;for(let k=0;k<6;k++){const a=k*Math.PI/3,b=a+Math.PI/6;s+=`<path d="M${cx} ${cy}L${(cx+r*Math.cos(a)).toFixed(1)} ${(cy+r*Math.sin(a)).toFixed(1)}A${r} ${r} 0 0 1 ${(cx+r*Math.cos(b)).toFixed(1)} ${(cy+r*Math.sin(b)).toFixed(1)}Z" fill="#d63a35"/>`}return s};
const cane=(x,top,d=1,wd=10)=>{const p=`M${x} 0V${top}a${wd*1.3} ${wd*1.3} 0 0 ${d>0?1:0} ${d*wd*2.6} 0`;return `<path d="${p}" fill="none" stroke="#fff" stroke-width="${wd}" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#d63a35" stroke-width="${wd}" stroke-dasharray="${wd} ${wd}"/>`};
const arc=(w,ht,c)=>`<path d="M${-w/2} 0V${-ht*.42}Q${-w/2} ${-ht} 0 ${-ht}Q${w/2} ${-ht} ${w/2} ${-ht*.42}V0Z" fill="${c}"/><path d="M${-w/2+8} ${-ht*.55}Q${-w/2+14} ${-ht+4} 0 ${-ht+3}Q${w/2-14} ${-ht+4} ${w/2-8} ${-ht*.55}" fill="none" stroke="#fff" stroke-width="${sw}" stroke-linecap="round"/>`;

function roofSnow(X,base){const SN=window.NPAV_SNOW;if(!SN||!SN.made())return '';const h=135,w=h*320/510;
  return `<svg x="${(X-w/2).toFixed(1)}" y="${(base-h*500/510).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" viewBox="40 40 320 510" overflow="visible">${SN.inner(SN.load(),Math.max(12,dayOf(now())),{bg:false,name:false,gid:'snroof'})}</svg>`}
/* ---------- the 25 buildings: [footprint width, total height, draw] ---------- */
const BD=[
[130,240,()=>{const w=120,h=135,rh=82,pk=-h-rh,btn=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${wc()}" stroke="#f5c451" stroke-width="4"${gl()}/>`+[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>`<circle cx="${x+a*r*.3}" cy="${y+b*r*.3}" r="2.6" fill="#5a3a1a"/>`).join('');
 return body(w,h,'#2f7d52')+gable(w,h,rh,'#1b4a30',10)+`<rect x="-14" y="${pk-34}" width="28" height="26" fill="#d63a35"/><path d="M-14 ${pk-28}h28M-14 ${pk-21}h28M-14 ${pk-14}h28" stroke="#a52520" stroke-width="2"/><rect x="-19" y="${pk-40}" width="38" height="7" rx="2" fill="#d9a35c"/><rect x="-19" y="${pk-10}" width="38" height="7" rx="2" fill="#d9a35c"/><path d="M18 ${pk-48}L28 ${pk-4}" stroke="#c8d0da" stroke-width="3"/>`
 +btn(0,-h-rh*.38,13)+btn(-w*.27,-h*.74,16)+btn(w*.27,-h*.74,16)+door(0,w*.3,h*.42)+base(w)}],
[160,200,()=>{const w=140,h=100,rh=58,pk=-h-rh;let s=chimney(28,-h-rh*.8,44)+body(w,h,'#e27396')+gable(w,h,rh,'#6b3a22',12,4);
 [-1,1].forEach(d=>{for(let t=.15;t<.9;t+=.18)s+=`<circle cx="${(d*(w/2+12)*(1-t)).toFixed(1)}" cy="${(-h+(pk+h)*t+8).toFixed(1)}" r="5" fill="#fff"/>`});
 s+=`<circle cx="0" cy="${pk-20}" r="23" fill="#d9a35c" stroke="#b07a3a" stroke-width="3"/>`+[[-8,-6],[8,-10],[1,5],[-11,8],[11,6]].map(([a,b])=>`<circle cx="${a}" cy="${pk-20+b}" r="3" fill="#4a2a1c"/>`).join('');
 return s+awning(-w*.47,-h*.86,w*.58,'#a8325e')+win(-w*.43,-h*.58,w*.5,h*.3)+door(w*.28,w*.24,h*.56)+base(w)}],
[195,215,()=>{const w=180,h=120,rh=72,gy=-h-rh*.42,gc=lit?'#f5c451':'#9aa0aa';let g='';for(let k=0;k<8;k++)g+=`<rect x="-5" y="-25" width="10" height="10" transform="rotate(${k*45})" fill="${gc}"/>`;
 return chimney(-55,-h-rh*.72,46)+body(w,h,'#c8322e')+gable(w,h,rh,'#6e1b19')+`<g transform="translate(0 ${gy})">${g}<circle r="17" fill="${gc}"/><circle r="7" fill="#6e1b19"/></g>`+win(-w*.43,-h*.8,w*.21,h*.3)+win(w*.22,-h*.8,w*.21,h*.3)+door(0,56,68,'#5a2e1a')+`<path d="M0 -68V0" stroke="#3a1d10" stroke-width="3"/>`+base(w)}],
[185,215,()=>{const w=170,h=105,rh=70,pts=`${-w/2-8},${-h+2} ${-w/2+6},${-h-rh*.55} 0,${-h-rh} ${w/2-6},${-h-rh*.55} ${w/2+8},${-h+2}`,dw=w*.42,dh=h*.64,y=-h-rh;
 const ant=d=>`<path d="M${d*5} ${y}C${d*14} ${y-16} ${d*24} ${y-22} ${d*36} ${y-40}M${d*20} ${y-18}l${d*-4} -14M${d*29} ${y-29}l${d*12} -4" stroke="#7a4a2a" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 return ant(-1)+ant(1)+`<rect x="${-w/2}" y="${-h}" width="${w}" height="${h}" fill="#b5302b" stroke="#fff" stroke-width="4"/><polygon points="${pts}" fill="#5a3624"/>`+snow(pts)+`<rect x="-15" y="${-h-rh*.5}" width="30" height="26" rx="3" fill="${wc()}"${gl()}/>`
 +`<rect x="${-dw/2}" y="${-dh}" width="${dw}" height="${dh}" fill="#5a3624" stroke="#fff" stroke-width="4"/><path d="M${-dw/2} ${-dh}L${dw/2} 0M${dw/2} ${-dh}L${-dw/2} 0" stroke="#fff" stroke-width="4"/>`+win(-w*.45,-h*.75,w*.16,h*.26)+win(w*.29,-h*.75,w*.16,h*.26)+base(w)}],
[185,190,()=>{const w=140,h=105;let s=cane(-w/2-14,-h-24,1,11)+cane(w/2+14,-h-24,-1,11)+body(w,h,'#fff4ea');for(let i=0;i<10;i++)s+=`<rect x="${-w/2-6+i*(w+12)/10}" y="${-h-24}" width="${(w+12)/10}" height="26" fill="${i%2?'#fff':'#d63a35'}"/>`;
 return s+snow(`${-w/2-4},${-h-24} ${w/2+4},${-h-24}`)+`<rect x="-3" y="${-h-46}" width="6" height="24" fill="#8b5a3c"/>`+pepper(0,-h-58,24)+awning(-w*.45,-h+10,w*.9,'#d63a35',8)+win(-w*.42,-h+44,w*.48,h*.36)+door(w*.27,w*.24,h*.56,'#a52520')+base(w)}],
[165,215,()=>{const w=155,h=100,rh=58,pk=-h-rh,cp=`-22,${pk-24} 0,${pk-48} 22,${pk-24}`;
 return body(w,h,'#2f6a9e')+gable(w,h,rh,'#1d3f60')+`<rect x="-15" y="${pk-26}" width="30" height="28" fill="#efdfbf"/><path d="M-9 ${pk-6}Q-9 ${pk-20} 0 ${pk-20}Q9 ${pk-20} 9 ${pk-6}Z" fill="${lit?'#e0a83a':'#6b6f78'}"/><polygon points="${cp}" fill="#c8322e"/>${snow(cp)}`
 +`<rect x="-26" y="${-h-rh*.52}" width="52" height="24" rx="3" fill="#1f4d34" stroke="#c9962e" stroke-width="3"/><text x="0" y="${-h-rh*.52+17}" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">ABC</text>`
 +win(-w*.44,-h*.78,w*.18,h*.32)+win(-w*.22,-h*.78,w*.14,h*.32)+win(w*.26,-h*.78,w*.18,h*.32)+door(w*.03,w*.2,h*.5)+base(w)}],
[150,200,()=>{const w=130,h=118,lid=`${-w/2-8},${-h-22} ${w/2+8},${-h-22}`,rb='#c8322e',bow=d=>`<ellipse cx="${d*20}" cy="${-h-36}" rx="20" ry="12" transform="rotate(${d*-25} ${d*20} ${-h-36})" fill="${rb}" stroke="#8f1f1c" stroke-width="3"/>`;
 return body(w,h,'#e2a93b')+`<rect x="${-w/2-8}" y="${-h-22}" width="${w+16}" height="26" fill="#c98b1c"/>`+snow(lid)+`<rect x="-11" y="${-h-22}" width="22" height="${h+22}" fill="${rb}"/>`+bow(-1)+bow(1)+`<path d="M-6 ${-h-30}l-16 26M6 ${-h-30}l16 26" stroke="${rb}" stroke-width="7" stroke-linecap="round"/><circle cx="0" cy="${-h-32}" r="9" fill="#8f1f1c"/>`
 +win(-w*.44,-h*.72,w*.26,h*.28)+win(w*.18,-h*.72,w*.26,h*.28)+door(0,22,52,'#8f1f1c')+base(w)}],
[190,180,()=>{const w=150,h=105,mx=w/2+30,t1=`${-w/2-4},${-h-18} ${w/2+4},${-h-18}`,t2=`-34,${-h-36} 34,${-h-36}`;
 return body(w,h,'#3b78b0')+`<rect x="${-w/2-6}" y="${-h-18}" width="${w+12}" height="20" fill="#7a1f1d"/><rect x="-36" y="${-h-36}" width="72" height="20" fill="#7a1f1d"/>`+snow(t1)+snow(t2)
 +`<rect x="-25" y="${-h*.9}" width="50" height="32" rx="3" fill="#fff"/><path d="M-25 ${-h*.9}L0 ${-h*.9+18}L25 ${-h*.9}" fill="none" stroke="#9aa7b8" stroke-width="2.5"/><rect x="12" y="${-h*.9+4}" width="9" height="10" fill="#d63a35"/>`
 +win(-w*.44,-h*.74,w*.22,h*.3)+win(w*.22,-h*.74,w*.22,h*.3)+door(0,w*.22,h*.5)+`<rect x="${mx-3}" y="-36" width="6" height="36" fill="#3a3f4a"/><rect x="${mx-15}" y="-62" width="30" height="28" rx="11" fill="#d63a35"/><rect x="${mx-9}" y="-50" width="18" height="4" fill="#7a1f1d"/><path d="M${mx+15} -56h8v-12h6" stroke="#f5c451" stroke-width="3" fill="none"/>`+snow(`${mx-13},-62 ${mx+13},-62`,-3)+base(w)}],
[155,215,()=>{const w=140,h=95;let arcPts='';for(let a=25;a<=155;a+=10){const r=a*Math.PI/180;arcPts+=`${(w/2*Math.cos(r)).toFixed(1)},${(-h-62*Math.sin(r)).toFixed(1)} `}
 return `<path d="M${w*.24} ${-h-40}v-48" stroke="#9aa0aa" stroke-width="4"/><circle class="${lit?'blink':''}" cx="${w*.24}" cy="${-h-92}" r="7" fill="${lit?'#ff4d4d':'#7a5050'}"/>`+body(w,h,'#2b8a8a')+`<path d="M${-w/2} ${-h}A${w/2} 62 0 0 1 ${w/2} ${-h}Z" fill="#d7e0ea"/><path d="M${-w*.18} ${-h}A${w/2} 62 0 0 1 ${w*.05} ${-h-61}" stroke="#b9c5d4" stroke-width="3" fill="none"/><rect x="-9" y="${-h-58}" width="18" height="44" rx="3" fill="${wc()}"${gl()}/>`+snow(arcPts)
 +rwin(-w*.3,-h*.6,15,'#f5c451')+rwin(w*.3,-h*.6,15,'#f5c451')+door(0,w*.22,h*.5)+base(w)}],
[180,205,()=>{const w=130,h=110;let s=`<path d="M${w/2-4} ${-h*.82}C${w/2+48} ${-h*.82} ${w/2+48} ${-h*.22} ${w/2-4} ${-h*.22}" stroke="#e8ddd0" stroke-width="18" fill="none"/>`
 +`<path d="M${-w/2} ${-h}V-18Q${-w/2} 0 ${-w/2+18} 0H${w/2-18}Q${w/2} 0 ${w/2} -18V${-h}Z" fill="#f6efe6"/><rect x="${w/2-22}" y="${-h}" width="22" height="${h-18}" fill="#000" opacity=".08"/><rect x="${-w/2}" y="${-h*.74}" width="${w}" height="14" fill="#c8322e"/><ellipse cx="0" cy="${-h}" rx="${w/2}" ry="12" fill="#6b3a22"/>`;
 [[-44,-6,16],[-22,-12,18],[2,-8,19],[26,-12,17],[46,-5,14],[-8,-28,16],[14,-30,14]].forEach(([x,y,r])=>s+=`<circle cx="${x}" cy="${-h+y}" r="${r}" fill="#fff"/>`);
 s+=`<rect x="-30" y="${-h-24}" width="12" height="11" rx="3" fill="#ffe3ec" transform="rotate(-15 -24 ${-h-18})"/><rect x="22" y="${-h-20}" width="12" height="11" rx="3" fill="#ffe3ec"/>`;
 [-18,2,22].forEach((x,k)=>s+=`<path class="steam" style="animation-delay:${k*.6}s" d="M${x} ${-h-50}q-8 -12 0 -24q8 -12 0 -24" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".55"/>`);
 return s+win(-w*.38,-h*.52,w*.32,h*.26)+door(w*.2,w*.24,h*.5,'#6b3a22')+base(w-20)}],
[200,185,()=>{const o=`-82,0 0,-172 82,0`,sl=`-80,-4 0,-170 80,-4`;
 return `<polygon points="${o}" fill="#5a3624"/>${snow(sl,2)}<polygon points="-58,0 0,-128 58,0" fill="#a8683c"/><path d="M-50 -20H50M-40 -42H40M-30 -64H30" stroke="#8a5230" stroke-width="3"/><polygon points="-28,-60 0,-112 28,-60" fill="${wc()}"${gl()}/><path d="M0 -112V-60M-28 -60H28" stroke="rgba(255,255,255,.7)" stroke-width="2.5"/>`
 +door(0,30,50,'#4a2a1c')+`<g transform="translate(102 0) rotate(-14)"><rect x="-11" y="-64" width="22" height="58" rx="5" fill="#d63a35"/><path d="M-11 -50h22M-11 -36h22M-11 -22h22" stroke="#a52520" stroke-width="3"/><path d="M15 0V-66q0 -12 -10 -12" stroke="#c9962e" stroke-width="4" fill="none"/></g>`+base(150)}],
[165,235,()=>{const w=150,h=100,b0=-h-14,X=24,c1=b0-26,c2=c1-26-18,c3=c2-18-13,tp=`${-w/2-4},${-h-14} ${w/2+4},${-h-14}`;
 return `<rect x="-62" y="${-h-48}" width="16" height="36" fill="#6b7280"/><rect x="-40" y="${-h-40}" width="14" height="28" fill="#6b7280"/>`+body(w,h,'#9cc3e6')+`<rect x="${-w/2-6}" y="${-h-14}" width="${w+12}" height="16" fill="#2f6a9e"/>`+snow(tp)
 +(roofSnow(X,b0)||(`<g stroke="#d4e2f0" stroke-width="2" fill="#fff"><circle cx="${X}" cy="${c1}" r="26"/><circle cx="${X}" cy="${c2}" r="18"/><circle cx="${X}" cy="${c3}" r="13"/></g><rect x="${X-15}" y="${c3-14}" width="30" height="5" fill="#222"/><rect x="${X-10}" y="${c3-32}" width="20" height="19" fill="#222"/><rect x="${X-10}" y="${c3-19}" width="20" height="4" fill="#d63a35"/>` +`<circle cx="${X-5}" cy="${c3-3}" r="2.2" fill="#222"/><circle cx="${X+5}" cy="${c3-3}" r="2.2" fill="#222"/><polygon points="${X},${c3+1} ${X+16},${c3+4} ${X},${c3+6}" fill="#f08a24"/><rect x="${X-16}" y="${c2-17}" width="32" height="7" rx="3" fill="#d63a35"/><circle cx="${X}" cy="${c2-2}" r="2.5" fill="#222"/><circle cx="${X}" cy="${c2+7}" r="2.5" fill="#222"/>`))
 +win(-w*.44,-h*.74,w*.2,h*.3)+win(-w*.16,-h*.74,w*.2,h*.3)+door(w*.28,w*.22,h*.52)+base(w)}],
[150,190,()=>{const r=68,cy=-76,band=(y,hh)=>`<rect x="${-r}" y="${cy+y}" width="${2*r}" height="${hh}" fill="#f5c451" clip-path="url(#ornc)"/>`;
 return `<defs><clipPath id="ornc"><circle cx="0" cy="${cy}" r="${r}"/></clipPath></defs><circle cx="0" cy="${cy}" r="${r}" fill="#6c4f9e"/>`+band(-44,8)+band(-10,20)+band(30,8)+`<ellipse cx="-28" cy="${cy-34}" rx="18" ry="10" transform="rotate(-35 -28 ${cy-34})" fill="#fff" opacity=".3"/>`
 +`<circle cx="0" cy="${cy-r-26}" r="9" fill="none" stroke="#c9962e" stroke-width="4"/><rect x="-18" y="${cy-r-16}" width="36" height="20" rx="3" fill="#c9962e"/><path d="M-10 ${cy-r-16}v20M0 ${cy-r-16}v20M10 ${cy-r-16}v20" stroke="#a87a1c" stroke-width="2"/>`+snow(`-16,${cy-r-16} 16,${cy-r-16}`)
 +rwin(-38,cy,11,'#fff')+rwin(38,cy,11,'#fff')+door(0,30,44,'#3e2d63')+base(70)}],
[215,200,()=>{const w=190,h=85,rf=`${-w/2-14},${-h} ${-w/2+20},${-h-34} ${w/2-20},${-h-34} ${w/2+14},${-h}`,tr=`-30,${-h-80} 0,${-h-114} 30,${-h-80}`;let s=`<rect x="${-w/2-20}" y="4" width="${w+40}" height="3" fill="#5b6070"/>`;
 for(let x=-w/2-16;x<w/2+20;x+=14)s+=`<rect x="${x}" y="2" width="5" height="8" fill="#7a5a40"/>`;
 return s+body(w,h,'#c8322e')+`<rect x="-24" y="${-h-82}" width="48" height="50" fill="#efdfbf"/><polygon points="${tr}" fill="#1f4d34"/>${snow(tr)}<polygon points="${rf}" fill="#1f4d34"/>${snow(rf)}`
 +`<circle cx="0" cy="${-h-58}" r="15" fill="#fff" stroke="#3a2a20" stroke-width="3"/><path d="M0 ${-h-58}v-10M0 ${-h-58}h7" stroke="#3a2a20" stroke-width="2.5"/>`
 +[-.44,-.28,.16,.32].map(f=>win(w*f,-h*.8,w*.12,h*.38)).join('')+door(0,w*.16,h*.6)+base(w)}],
[210,150,()=>{const w=190,h=80,rh=46;let s=chimney(-62,-h-rh*.75,40)+chimney(44,-h-rh*.7,36)+body(w,h,'#7a4a2a');for(let y=-h+12;y<0;y+=13)s+=`<path d="M${-w/2} ${y}H${w/2}" stroke="#5a3420" stroke-width="3"/>`;
 for(let y=-h+6;y<0;y+=13)s+=`<circle cx="${-w/2}" cy="${y}" r="6" fill="#b07a4a"/><circle cx="${w/2}" cy="${y}" r="6" fill="#b07a4a"/>`;
 return s+gable(w,h,rh,'#2f7d52',14)+[-.44,-.27,.15,.32].map(f=>win(w*f,-h*.78,w*.12,h*.36)).join('')+door(0,w*.15,h*.62,'#3a2010')+base(w)}],
[175,200,()=>{const w=150,h=100,t=w/3;let s=`<rect x="${-w/2+6}" y="${-h-82}" width="18" height="82" fill="#fff"/>`;for(let y=-h-82;y<-h;y+=16)s+=`<rect x="${-w/2+6}" y="${y}" width="18" height="8" fill="#d63a35"/>`;
 s+=body(w,h,'#efdfbf');for(let k=0;k<3;k++){const x0=-w/2+k*t,p=`${x0},${-h} ${x0},${-h-38} ${x0+t},${-h}`;s+=`<polygon points="${p}" fill="#a8322e"/><rect x="${x0+2}" y="${-h-34}" width="5" height="32" fill="${wc()}"/>`+snow(`${x0},${-h-38} ${x0+t},${-h}`)}
 return s+`<g transform="translate(${w*.3} ${-h*.9})"><path d="M-11 0h24v34q0 14 -12 18l-20 6q-12 2 -12 -9q0 -9 11 -11l9 -3z" fill="#d63a35"/><rect x="-14" y="-4" width="30" height="11" rx="4" fill="#fff"/></g>`
 +win(-w*.44,-h*.74,w*.2,h*.3)+door(-w*.08,w*.22,h*.52)+base(w)}],
[160,205,()=>{const w=145,h=105,rh=62,pk=-h-rh,cols=['#d63a35','#3fa36b','#f5c451','#8a5cd6','#5aa9e6'];let s=body(w,h,'#a8683c')+`<path d="M${-w/2} ${-h+8}`;for(let x=-w/2;x<w/2;x+=10)s+=`L${x+5} ${-h+15}L${x+10} ${-h+8}`;s+=`" fill="none" stroke="#fff" stroke-width="3"/>`+gable(w,h,rh,'#8a5230',12,5);
 [-1,1].forEach(d=>{for(let t=.12;t<.9;t+=.16){s+=`<circle cx="${(d*(w/2+12)*(1-t)).toFixed(1)}" cy="${(-h+(pk+h)*t+9).toFixed(1)}" r="5" fill="#fff"/>`}});
 [-1,1].forEach(d=>{let k=d>0?2:0;for(let t=.2;t<.9;t+=.2,k++)s+=`<circle cx="${(d*(w/2+12)*(1-t)).toFixed(1)}" cy="${(-h+(pk+h)*t-9).toFixed(1)}" r="6" fill="${cols[k%5]}"/>`});
 return s+pepper(-w*.28,-h*.66,15)+pepper(w*.28,-h*.66,15)+`<circle cx="${-w*.28}" cy="${-h*.66}" r="7" fill="${wc()}"${gl()}/><circle cx="${w*.28}" cy="${-h*.66}" r="7" fill="${wc()}"${gl()}/>`+door(0,w*.24,h*.5,'#5a2e1a')+`<path d="M${-w*.12} 0V${-h*.38}A${w*.12} ${w*.12} 0 0 1 ${w*.12} ${-h*.38}V0" fill="none" stroke="#fff" stroke-width="3"/>`+cane(w*.26,-h*.42,-1,6)+base(w)}],
[190,215,()=>{const w=170,h=105,pd=`${-w/2-10},${-h-4} 0,${-h-44} ${w/2+10},${-h-4}`,cx=[-.36,-.12,.12,.36];
 let s=body(w,h,'#6c4f9e')+`<rect x="${-w/2-10}" y="${-h-6}" width="${w+20}" height="10" fill="#e0b54a"/><polygon points="${pd}" fill="#c9962e"/>${snow(pd)}`;
 s+=[-.245,.245].map(f=>`<path d="M${w*f-12} ${-h*.3}V${-h*.72}A12 12 0 0 1 ${w*f+12} ${-h*.72}V${-h*.3}Z" fill="${wc()}"${gl()}/>`).join('')+door(0,30,58,'#3e2d63');
 s+=cx.map(f=>`<rect x="${w*f-6}" y="${-h+4}" width="12" height="${h-4}" fill="#f4efe6"/><rect x="${w*f-9}" y="${-h+2}" width="18" height="6" fill="#fff"/>`).join('');
 const ny=-h-50,nc=lit?'#f5c451':'#9aa0aa';
 return s+`<g fill="${nc}"${gl()}><ellipse cx="-12" cy="${ny}" rx="9" ry="6.5" transform="rotate(-20 -12 ${ny})"/><ellipse cx="14" cy="${ny-6}" rx="9" ry="6.5" transform="rotate(-20 14 ${ny-6})"/><path d="M-4 ${ny-2}V${ny-40}L22 ${ny-46}V${ny-8}" stroke="${nc}" stroke-width="4" fill="none"/><path d="M-4 ${ny-40}L22 ${ny-46}V${ny-36}L-4 ${ny-30}Z"/></g>`+base(w)}],
[180,200,()=>{const bk=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${x}" y="${y+4}" width="${w}" height="3" fill="#e0b54a"/><rect x="${x}" y="${y+h-7}" width="${w}" height="3" fill="#e0b54a"/><rect x="${x+w-14}" y="${y}" width="14" height="${h}" fill="#000" opacity=".12"/>`;
 return bk(-80,-52,160,52,'#2b8a8a')+bk(-64,-94,140,42,'#c8322e')+bk(-60,-128,118,34,'#1d3f60')+`<rect x="60" y="-94" width="8" height="40" fill="#f5c451"/><path d="M60 -54l4 -6 4 6" fill="#c8322e"/>`
 +`<path d="M0 -126C-20 -146 -48 -146 -72 -134V-124C-48 -136 -20 -136 0 -118C20 -136 48 -136 72 -124V-134C48 -146 20 -146 0 -126Z" fill="#7a4a2a"/><path d="M0 -128C-20 -150 -46 -150 -66 -138V-130C-46 -142 -20 -142 0 -122Z M0 -128C20 -150 46 -150 66 -138V-130C46 -142 20 -142 0 -122Z" fill="#fffaf0"/><path d="M0 -128V-122" stroke="#c9b48a" stroke-width="2"/>`
 +win(-66,-44,26,24)+win(40,-44,26,24)+win(-48,-84,20,22)+win(-12,-84,20,22)+win(28,-84,20,22)+win(-40,-120,18,18)+win(18,-120,18,18)+door(0,28,46,'#4a2a1c')+base(160)}],
[110,265,()=>{const rf=`-34,-196 0,-224 34,-196`;let s=`<polygon points="-36,0 -22,-150 22,-150 36,0" fill="#8b5a3c"/><path d="M-33 -10L18 -70M33 -10L-18 -70M-27 -80L16 -140M27 -80L-16 -140M-31 -40H31M-25 -110H25" stroke="#5a3624" stroke-width="4"/>`;
 return s+`<rect x="-40" y="-158" width="80" height="9" fill="#5a3624"/><path d="M-38 -158V-174H38V-158M-26 -158V-174M-13 -158V-174M0 -158V-174M13 -158V-174M26 -158V-174" stroke="#5a3624" stroke-width="3" fill="none"/><rect x="-24" y="-196" width="48" height="38" fill="#2f6a9e"/><rect x="-16" y="-188" width="32" height="18" rx="3" fill="${wc()}"${gl()}/>`
 +`<g transform="translate(18 -182) rotate(-28)"><rect x="0" y="-5" width="36" height="10" rx="3" fill="#c9962e"/><circle cx="36" cy="0" r="6" fill="#e0b54a"/></g><polygon points="${rf}" fill="#1d3f60"/>${snow(rf)}<path d="M0 -224V-256" stroke="#5b6070" stroke-width="3"/><path d="M0 -256L22 -249L0 -242Z" fill="#d63a35"/>`+door(0,22,36,'#4a2a1c')+base(70)}],
[110,275,()=>{const w=80,h=170,sp=`${-w/2-10},${-h+2} 0,${-h-96} ${w/2+10},${-h+2}`,by=-h+10,bc=lit?'#e0a83a':'#7a7d85';
 return body(w,h,'#a8322e')+`<path d="M-26 ${by+62}V${by+22}A26 26 0 0 1 26 ${by+22}V${by+62}Z" fill="#2a1a14"/><path d="M-17 ${by+52}Q-17 ${by+18} 0 ${by+18}Q17 ${by+18} 17 ${by+52}L22 ${by+58}H-22Z" fill="${bc}"${gl()}/><circle cx="0" cy="${by+62}" r="5" fill="${bc}"/><rect x="${-w/2-4}" y="${by+64}" width="${w+8}" height="8" fill="#7a1f1d"/>`
 +`<polygon points="${sp}" fill="#1f4d34"/>${snow(sp)}<circle cx="0" cy="${-h-100}" r="7" fill="#f5c451"/>`+rwin(0,-h*.42,13,'#efdfbf')+door(0,30,46,'#4a2a1c')+base(w)}],
[170,205,()=>{const w=150,h=105,rh=60,sx=-w*.42,sw2=w*.42;
 return body(w,h,'#e2a93b')+gable(w,h,rh,'#7a1f1d')+rwin(0,-h-rh*.38,11)+`<rect x="${sx+4}" y="${-h*.86+6}" width="${sw2-8}" height="${h*.62}" fill="#fffaf0"/>`+[0,1,2,3].map(k=>`<path d="M${sx+22} ${-h*.7+k*14}h${sw2-34}" stroke="#b9c0cc" stroke-width="3"/>`).join('')
 +`<path d="M${sx+8} ${-h*.7}l4 4 7 -9" stroke="#2f9e5a" stroke-width="3" fill="none"/><path d="M${sx+9} ${-h*.7+10}l7 7M${sx+16} ${-h*.7+10}l-7 7" stroke="#d63a35" stroke-width="3"/><path d="M${sx+8} ${-h*.7+28}l4 4 7 -9" stroke="#2f9e5a" stroke-width="3" fill="none"/>`
 +`<rect x="${sx}" y="${-h*.88}" width="${sw2}" height="12" rx="6" fill="#efe2c6" stroke="#c9a76a" stroke-width="2"/><rect x="${sx}" y="${-h*.24}" width="${sw2}" height="12" rx="6" fill="#efe2c6" stroke="#c9a76a" stroke-width="2"/>`
 +win(w*.14,-h*.84,w*.28,h*.28)+door(w*.28,w*.2,h*.46)+base(w)}],
[205,175,()=>{const w=175,ht=122,px=w/2+18;let s=arc(w,ht,'#2f6a9e')+`<path d="M${-w*.25} 0V${-ht*.78}M${w*.25} 0V${-ht*.78}" stroke="#1d3f60" stroke-width="3" opacity=".6"/>`;
 s+=`<rect x="-52" y="-74" width="104" height="74" fill="#e8e8ee"/><path d="M-26 -74V0M0 -74V0M26 -74V0" stroke="#b9c0cc" stroke-width="2"/><rect x="-48" y="-70" width="96" height="14" rx="2" fill="${wc()}"${gl()}/>`;
 s+=`<g fill="#f5c451"><path d="M-6 -92l-30 -6 4 6 -14 -2 8 7 32 4z"/><path d="M6 -92l30 -6 -4 6 14 -2 -8 7 -32 4z"/><circle cx="0" cy="-90" r="6"/></g>`;
 return s+`<path d="M${px} 0V-112" stroke="#6b7280" stroke-width="4"/><polygon points="${px},-112 ${px+40},-106 ${px+40},-98 ${px},-92" fill="#f08a24"/><polygon points="${px+13},-110 ${px+26},-108 ${px+26},-96 ${px+13},-94" fill="#fff"/>`+base(w)}],
[230,170,()=>{const w=215,ht=112;let s=arc(w,ht,'#2f7d52');for(let k=-3;k<=3;k++)s+=`<path d="M${k*w/8} 0V${-ht*(1-Math.pow(k/4,2))*.85}" stroke="#1b4a30" stroke-width="2.5" opacity=".5"/>`;
 s+=`<rect x="-66" y="-76" width="132" height="76" fill="${lit?'#6b4228':'#1e2433'}" stroke="#fff" stroke-width="5"/>`;
 if(lit)s+=`<g filter="url(#wg)"><path d="M-46 -14H24Q40 -14 40 -32V-56H24V-38H-26Q-46 -38 -46 -14Z" fill="#d63a35"/><path d="M-50 -6H38Q50 -6 50 -18" stroke="#f5c451" stroke-width="5" fill="none"/></g>`;
 return s+star(0,-92,12)+base(w)}],
[285,300,()=>{const w=250,h=150,rh=95,o=14,pts=`${-w/2-o},${-h+2} 0,${-h-rh} ${w/2+o},${-h+2}`,cols=['#f5c451','#3fa36b','#5aa9e6','#ff6b6b'];
 let s=chimney(w*.18,-h-rh*.8,60)+body(w,h,'#b8262b')+`<polygon points="${pts}" fill="#1f4d34"/>`+snow(pts,3)+rwin(0,-h-rh*.38,15,'#f5c451');
 for(let i=0;i<14;i++){const x=-w/2+8+i*(w-16)/13;s+=`<circle cx="${x.toFixed(1)}" cy="${(-h+10+Math.sin(i*.9)*3).toFixed(1)}" r="5.5" fill="${lit?cols[i%4]:'#556'}"${gl()}/>`}
 return s+win(-w*.43,-h*.74,w*.22,h*.3)+win(w*.21,-h*.74,w*.22,h*.3)+door(0,w*.22,h*.52,'#4a2a1c')+`<circle cx="0" cy="${-h*.36}" r="14" fill="none" stroke="#2f7d52" stroke-width="7"/><path d="M-7 ${-h*.36+11}l7 -5 7 5" fill="#d63a35"/>`+cane(-w*.2,-h*.34,1,7)+cane(w*.2,-h*.34,-1,7)+star(0,-h-rh-22,22)+base(w)}]
];
function buildingArt(i){lit=true;sw=9;return {w:BD[i][0],h:BD[i][1],svg:BD[i][2]()}}
function todayStar(x,y){let p='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?13:30;p+=`${(r*Math.cos(a)).toFixed(1)},${(r*Math.sin(a)).toFixed(1)} `}
  return `<g class="tstar" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" pointer-events="none"><g class="tbob"><polygon points="${p}" fill="#f5c451" stroke="#8a5a10" stroke-width="3" stroke-linejoin="round" filter="url(#wg)"/><circle cx="-8" cy="-8" r="4" fill="#fff" opacity=".8"/><rect x="-36" y="34" width="72" height="26" rx="13" fill="#d63a35" stroke="#fff" stroke-width="3"/><text x="0" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Today!</text></g></g>`}
function building(i,x,y,s,state){
  lit=state!=='locked';sw=lit?9:15;
  const [fw,th,fn]=BD[i];
  let fx='';
  if(state==='today'){fx=`<ellipse class="halo" cx="0" cy="${-th*.48}" rx="${fw*.75+40}" ry="${th*.7}" fill="url(#halo)"/>`;
    [[-fw/2-18,-th*.8],[fw/2+16,-th*.95],[fw/2+24,-th*.35],[-fw/2-24,-th*.3]].forEach((p,k)=>fx+=`<path class="spark" style="animation-delay:${k*.35}s" transform="translate(${p[0].toFixed(0)} ${p[1].toFixed(0)})" d="M0-11 2.5-2.5 11 0 2.5 2.5 0 11-2.5 2.5-11 0-2.5-2.5Z" fill="#ffe9a8"/>`)}
  const fresh=state==='today'&&!opened.has(i+1);let star='';
  if(false){let p='';
    star=`<g class="tstar"><g class="tbob"><polygon points="${p}" fill="#f5c451" stroke="#8a5a10" stroke-width="3" stroke-linejoin="round" filter="url(#wg)"/><circle cx="-8" cy="-8" r="4" fill="#fff" opacity=".8"/><rect x="-36" y="34" width="72" height="26" rx="13" fill="#d63a35" stroke="#fff" stroke-width="3"/><text x="0" y="52" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Today!</text></g></g>`}
  return `<g class="bld ${state}${lit?' avail':''}${fresh?' fresh':''}" data-day="${i+1}" tabindex="0" role="button" aria-label="${esc(B[i][0])}${fresh?', new today':''}${lit?'':', opens December '+(i+1)}" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})">${fx}<g class="in"${state==='locked'?' filter="url(#dimF)"':''}><ellipse rx="${fw*.55}" ry="11" fill="rgba(40,70,110,.25)"/>${fn()}</g>${star}</g>`;
}

/* ---------- scenery ---------- */
function tree(x,y,s){const tier=(b,t,hw,c)=>`<polygon points="${-hw},${b} 0,${t} ${hw},${b}" fill="${c}"/><path d="M${-hw+4} ${b-2}q${hw/2} -7 ${hw} -2q${hw/2} 5 ${hw-4} -2" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse rx="34" ry="7" fill="rgba(40,70,110,.22)"/><rect x="-6" y="-18" width="12" height="20" fill="#5a3a2a"/>${tier(-16,-70,40,'#1d5a40')}${tier(-50,-100,32,'#22684a')}${tier(-82,-126,23,'#287553')}</g>`}
const farTree=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><polygon points="-24,0 0,-80 24,0" fill="#163846"/><polygon points="-9,-50 0,-80 9,-50" fill="#dfe9f5"/></g>`;
const cottage=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><rect x="-22" y="-26" width="44" height="26" fill="#2a4166"/><polygon points="-28,-24 0,-46 28,-24" fill="#e3ecf7"/><rect x="-6" y="-18" width="12" height="11" fill="${LIT}" filter="url(#wg)"/></g>`;
const lamp=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse rx="14" ry="4" fill="rgba(40,70,110,.25)"/><circle cy="-78" r="30" fill="url(#lampG)"/><rect x="-3" y="-72" width="6" height="72" fill="#2a2f3a"/><rect x="-8" y="-6" width="16" height="6" rx="2" fill="#2a2f3a"/><rect x="-9" y="-90" width="18" height="18" rx="3" fill="${LIT}" stroke="#2a2f3a" stroke-width="3" filter="url(#wg)"/><path d="M-12 -90L0 -100L12 -90Z" fill="#2a2f3a"/><path d="M-12 -91L0 -101L12 -91" stroke="#fff" stroke-width="3" fill="none"/><path d="M-6 -60q6 4 12 0" stroke="#2f7d52" stroke-width="5" fill="none"/><circle cy="-58" r="3" fill="#d63a35"/></g>`;
const pond=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})"><ellipse rx="120" ry="30" fill="#fff"/><ellipse rx="108" ry="24" fill="#bfe0f2"/><path d="M-60 -6q30 -8 60 -4M10 8q30 -4 50 -10" stroke="#fff" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/><g transform="translate(20 -4)"><circle cy="-34" r="6" fill="#f2c9a0"/><path d="M-6 -40l6 -10 6 10z" fill="#d63a35"/><rect x="-6" y="-28" width="12" height="16" rx="4" fill="#2f7d52"/><path d="M-3 -12l-6 10M3 -12l8 8" stroke="#3a2a20" stroke-width="4" stroke-linecap="round"/><path d="M-12 -1h8M8 -3h8" stroke="#9aa0aa" stroke-width="2"/></g></g>`;
const northPole=(x,y,s)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})"><ellipse rx="34" ry="9" fill="#fff"/><rect x="-8" y="-172" width="16" height="172" fill="url(#poleS)"/><circle cy="-184" r="15" fill="#f5c451" filter="url(#wg)"/><circle cx="-5" cy="-189" r="4" fill="#fff" opacity=".7"/><rect x="-108" y="-138" width="98" height="28" rx="5" fill="#8b5a3c" stroke="#5a3624" stroke-width="3"/><text x="-59" y="-119" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">NORTH POLE</text><path d="M-106 -138h94" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>`;

let mode='',curDay=-1;
function layout(){
  const vw=innerWidth;
  if(vw>=1100){const W=1600;return {key:'d',W,H:1310,S:360,santa:[800,450,1],rows:[[470,[200,440,1160,1400],.72],[645,5,.8,170],[825,5,.86,280],[1005,5,.92,165],[1185,5,.98,285]],jit:[30,14]}}
  const c=vw<600?3:4,W=c===3?600:800,pat=c===3?[3,2,3,2,3,2,3,2,2,2]:[4,3,4,3,4,3,3],rows=[];
  pat.forEach((n,r)=>rows.push([600+r*168,n,c===3?.74:.78,null]));
  return {key:'n'+c,W,H:600+(pat.length-1)*168+110,S:330,santa:[W/2,440,c===3?.86:.92],rows,jit:[26,30]};
}
function draw(){
  const L=layout(),{W,H,S}=L,R=rng(2026),today=dayOf(now());mode=L.key;
  const state=d=>today>=d?(d===today?'today':'open'):'locked';
  const order=[...Array(24).keys()].map(i=>i+1);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
  const slots=[];
  L.rows.forEach(([y,n,s,pad])=>{
    const xs=Array.isArray(n)?n:pad==null?[...Array(n).keys()].map(i=>(i+.5)*W/n):[...Array(n).keys()].map(i=>pad+i*(W-2*pad)/(n-1));
    xs.forEach(x=>slots.push([x+(R()-.5)*2*L.jit[0],y+(R()-.5)*2*L.jit[1],s*(.94+R()*.12)]));
  });
  const objs=[],placed=[];
  POS={};SCN={W,H,S,key:L.key};
  slots.forEach((p,k)=>{const d=order[k];POS[d]={x:p[0]+Math.min(BD[d-1][0]*p[2]*.34,46),y:p[1]+18,bx:p[0],top:p[1]-BD[d-1][1]*p[2]};objs.push([p[1],building(d-1,p[0],p[1],p[2],state(d))]);placed.push({x:p[0],y:p[1],r:BD[d-1][0]*p[2]/2})});
  const [sx,sy,ss]=L.santa;POS[25]={x:sx+BD[24][0]*ss*.3,y:sy+24,bx:sx,top:sy-BD[24][1]*ss};POS[0]={x:sx+BD[24][0]*ss/2+34,y:sy+26};objs.push([sy,building(24,sx,sy,ss,state(25))]);placed.push({x:sx,y:sy,r:BD[24][0]*ss/2+20});
  const px=sx-BD[24][0]*ss/2-24,py=sy+24;objs.push([py,northPole(px,py,ss*.9)]);placed.push({x:px-40,y:py,r:70});
  const TR=rng(77);
  const free=(x,y,r)=>!placed.some(p=>Math.abs(x-p.x)<r+p.r+6&&y-p.y>-100&&y-p.y<60)&&!(Math.abs(x-sx)<240*ss&&y<sy+50);
  const scatter=(n,r,fn,ymin=S+60)=>{for(let a=0,c=0;a<600&&c<n;a++){const x=30+TR()*(W-60),y=ymin+TR()*(H-ymin-30);if(!free(x,y,r))continue;const o=fn(x,y);objs.push([y,o]);placed.push({x,y,r});c++}};
  if(L.key==='d')for(let a=0;a<800;a++){const x=150+TR()*(W-300),y=S+120+TR()*(H-S-200);if(placed.some(p=>Math.abs(x-p.x)<130+p.r&&Math.abs(y-p.y)<170)||Math.abs(x-sx)<330&&y<sy+110)continue;objs.push([y,pond(x,y,1)]);placed.push({x,y,r:125});break}
  scatter(L.key==='d'?7:4,16,(x,y)=>lamp(x,y,.9));
  scatter(L.key==='d'?26:14,28,(x,y)=>tree(x,y,.5+TR()*.4));
  objs.sort((a,b)=>a[0]-b[0]);
  const SR=rng(9);let stars='',far='';
  for(let i=0;i<(W/9|0);i++)stars+=`<circle cx="${(SR()*W).toFixed(0)}" cy="${(SR()*(S-20)).toFixed(0)}" r="${(SR()*1.6+.4).toFixed(1)}" fill="#fff" opacity="${(SR()*.6+.3).toFixed(2)}"/>`;
  for(let x=-10;x<W+20;x+=14+SR()*22){if(Math.abs(x-sx)<120&&SR()<.7)continue;far+=farTree(x,S+16+SR()*16,.28+SR()*.3)}
  for(let i=0;i<(L.key==='d'?6:3);i++){const x=(i+.5)*W/(L.key==='d'?6:3)+(SR()-.5)*80;if(Math.abs(x-sx)>170)far+=cottage(x,S+30+SR()*10,.7)}
  const mtn=(seed,top,col,step)=>{const M=rng(seed);let pts=[[-60,S+40]],x=-60,peaks=[];
    while(x<W+60){x+=step*(.5+M()*.5);pts.push([x,S-top*(.55+M()*.45)]);peaks.push(pts.length-1);x+=step*(.5+M()*.5);pts.push([x,S+5-M()*20])}
    pts.push([W+60,S+40]);
    const caps=peaks.map(i=>{const [px,py]=pts[i],[ax,ay]=pts[i-1],[bx,by]=pts[i+1];return `<polygon points="${ax+(px-ax)*.7},${ay+(py-ay)*.7} ${px},${py} ${px+(bx-px)*.3},${py+(by-py)*.3}" fill="#e8f0fa" opacity=".85"/>`}).join('');
    return `<polygon points="${pts.map(p=>p.map(v=>v.toFixed(0)).join(',')).join(' ')}" fill="${col}"/>${caps}`};
  const DR=rng(5);let drifts='';
  for(let i=0;i<16;i++){const x=DR()*W,y=S+60+DR()*(H-S-60),w=60+DR()*120;drifts+=`<path d="M${x.toFixed(0)} ${y.toFixed(0)}q${w/2} -12 ${w} 0" stroke="#cddbec" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`}
  const svg=$('scene');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081428"/><stop offset="1" stop-color="#1f4277"/></linearGradient>
<linearGradient id="field" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9f5"/><stop offset=".3" stop-color="#f2f7fc"/><stop offset="1" stop-color="#fbfdff"/></linearGradient>
<linearGradient id="au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3cf0a0" stop-opacity="0"/><stop offset=".3" stop-color="#3cf0a0"/><stop offset=".7" stop-color="#4fd6e8"/><stop offset="1" stop-color="#9a7bff" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop offset="0" stop-color="#ffe08a" stop-opacity=".95"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<radialGradient id="lampG"><stop offset="0" stop-color="#ffe08a" stop-opacity=".6"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
<filter id="dimF" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".3"/><feComponentTransfer><feFuncR type="linear" slope=".72"/><feFuncG type="linear" slope=".72"/><feFuncB type="linear" slope=".72"/></feComponentTransfer></filter>
<radialGradient id="moonG"><stop offset=".55" stop-color="#fdf6d8" stop-opacity=".35"/><stop offset="1" stop-color="#fdf6d8" stop-opacity="0"/></radialGradient>
<pattern id="poleS" width="16" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="16" height="22" fill="#fff"/><rect width="16" height="11" fill="#d63a35"/></pattern>
<filter id="blur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="wg" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<rect width="${W}" height="${S+60}" fill="url(#sky)"/>${stars}
<g class="aurora" filter="url(#blur)" fill="none" stroke="url(#au)" stroke-linecap="round">
<path d="M${-W*.05} ${S*.55}C${W*.25} ${S*.15} ${W*.5} ${S*.7} ${W*1.05} ${S*.2}" stroke-width="${S*.16}"/>
<path d="M${-W*.05} ${S*.35}C${W*.3} ${S*.6} ${W*.6} ${S*.05} ${W*1.05} ${S*.45}" stroke-width="${S*.1}"/>
<path d="M${W*.1} ${S*.2}C${W*.35} ${S*.45} ${W*.65} ${S*.25} ${W*.9} ${S*.1}" stroke-width="${S*.07}"/></g>
<circle cx="${W*.86}" cy="${S*.24}" r="${S*.2}" fill="url(#moonG)"/><circle cx="${W*.86}" cy="${S*.24}" r="${S*.09}" fill="#fdf6d8"/>
${mtn(11,230,'#16294a',W/6)}${mtn(23,150,'#21406c',W/8)}
<path d="M0 ${S+22}Q${W*.25} ${S-6} ${W*.5} ${S+14}T${W} ${S+8}V${H}H0Z" fill="url(#field)"/>${far}
<ellipse cx="${sx}" cy="${sy+18}" rx="${W>1000?310:W*.46}" ry="70" fill="#d6e2f0"/><ellipse cx="${sx}" cy="${sy+8}" rx="${W>1000?290:W*.44}" ry="62" fill="#f8fbfe"/>
${drifts}${objs.map(o=>o[1]).join('')}<g id="velf" pointer-events="none"></g>${today>=1&&today<=25&&!opened.has(today)&&POS[today]?todayStar(POS[today].bx,POS[today].top-40):''}`;
  placeElf();watchToday();hint();
}

/* ---------- the village elf ---------- */
let POS={},SCN={},elfAt=ls0('npav-elf-at',0),EX=0,EY=0,walking=null;
function ls0(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
const elfH=y=>(SCN.key==='d'?165:150)*(.7+.4*Math.max(0,Math.min(1,(y-SCN.S)/(SCN.H-SCN.S))));
function placeElf(){
  const g=$('velf'),E=window.NPAV_ELF;if(!g||!E)return;
  const p=POS[elfAt]||POS[0];EX=p.x;EY=p.y;
  const st=E.load(),made=E.made(),t=Math.max(1,dayOf(now())),label=E.ready()?(st.name||''):'Make me!';
  g.innerHTML=`<g class="vbody"><svg class="vsvg" viewBox="56 0 288 545" overflow="visible">${E.inner(st,t,{bg:false,name:false})}</svg></g>${label?`<text class="vname" text-anchor="middle" font-size="${SCN.key==='d'?18:21}" font-weight="600" fill="#1f5a3a" stroke="#fff" stroke-width="5" paint-order="stroke">${esc(label)}</text>`:''}`;
  poseElf(EX,EY,1,0,0);
}
function poseElf(x,y,flip,bob,tilt){
  const g=$('velf');if(!g)return;const h=elfH(y),w=h*.528,sv=g.querySelector('.vsvg'),nm=g.querySelector('.vname');
  g.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)})`);
  sv.setAttribute('x',-w/2);sv.setAttribute('y',-h);sv.setAttribute('width',w);sv.setAttribute('height',h);
  g.querySelector('.vbody').setAttribute('transform',`translate(0 ${bob.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${flip} 1)`);
  if(nm)nm.setAttribute('y',(-h-8+bob).toFixed(1));
}
function walkTo(d){
  return new Promise(done=>{
    const to=POS[d];if(!to||!$('velf')||elfAt===d||matchMedia('(prefers-reduced-motion: reduce)').matches){if(to){elfAt=d;try{localStorage.setItem('npav-elf-at',d)}catch(e){}placeElf()}return done()}
    const vr=$('velf').getBoundingClientRect();if(vr.bottom<0||vr.top>innerHeight||vr.right<0||vr.left>innerWidth){EX=to.x+(to.x>SCN.W/2?-150:150);EY=to.y+24;poseElf(EX,EY,1,0,0)}
    const fx=EX,fy=EY,dist=Math.hypot(to.x-fx,to.y-fy),dur=Math.max(.45,Math.min(1.1,dist/750))*1000,flip=to.x<fx?-1:1,steps=Math.max(2,Math.round(dur/170)),t0=performance.now();
    let raf=0;
    const finish=()=>{cancelAnimationFrame(raf);walking=null;elfAt=d;try{localStorage.setItem('npav-elf-at',d)}catch(e){}EX=to.x;EY=to.y;poseElf(EX,EY,flip,0,0);done()};
    const frame=now2=>{const u=Math.min(1,(now2-t0)/dur),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,ph=Math.sin(u*Math.PI*steps);
      EX=fx+(to.x-fx)*e;EY=fy+(to.y-fy)*e;poseElf(EX,EY,flip,-Math.abs(ph)*9,ph*5);
      if(u<1)raf=requestAnimationFrame(frame);else finish()};
    walking={finish};raf=requestAnimationFrame(frame);
  });
}
function go(d){if(walking){walking.finish();return}tip.classList.remove('on');walkTo(d).then(()=>openDoor(d))}

/* floating "find today's door" button when today's new building is off-screen */
let todayObs=null;
function watchToday(){const btn=$('findToday');if(!btn)return;if(todayObs){todayObs.disconnect();todayObs=null}
  const el=document.querySelector('.bld.fresh');if(!el||!('IntersectionObserver' in window)){btn.hidden=true;return}
  todayObs=new IntersectionObserver(([e])=>{btn.hidden=e.isIntersecting},{threshold:.4});todayObs.observe(el)}
$('findToday').addEventListener('click',()=>{const el=document.querySelector('.bld.fresh');if(el)el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})});
function hint(){
  const n=now(),t=dayOf(n),Y=seasonYear(n);let h;
  if(!elfReady())h='Start here: make your elf to unlock the village!';
  else if(t===0){const days=Math.ceil((new Date(Y,11,1)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);h=days===1?'The village doors open tomorrow, December 1st! Look around, but no peeking.':`The village doors open December 1st, ${days} sleeps away. Look around, but no peeking!`}
  else if(t<25)h=opened.has(t)?`Come back tomorrow, when the ${B[t][0]} opens!`:"Find today's glowing building to open it!";
  else if(t===25)h="Merry Christmas! Santa's House is open.";
  else h=n.getMonth()===0?'Happy New Year! Every door stays open through January 6th.':'Every door is open through January 6th. Thanks for visiting the village!';
  $('hint').textContent=h;
}
const pad=v=>String(v).padStart(2,'0');
function tick(){
  const n=now(),Y=seasonYear(n),xmas=new Date(Y,11,25),eve=new Date(Y,11,24,18);
  const isX=n.getMonth()===11&&n.getDate()===25,isEve=!isX&&n>=eve;
  document.body.classList.toggle('eve',isEve);
  $('head').textContent=isX?'Santa has arrived! Merry Christmas!':isEve?"Santa's on his way!":'Countdown to Santa';
  const clock=$('clock');
  if(isX){if(!clock.dataset.x){clock.dataset.x=1;clock.dataset.html=clock.innerHTML;clock.innerHTML='<p class="merry">Go see what Santa left for you under the tree!</p>'}}
  else{
    if(clock.dataset.x){clock.innerHTML=clock.dataset.html;delete clock.dataset.x}
    const s=Math.floor(Math.max(0,xmas-n)/1000);
    $('cd').textContent=Math.floor(s/86400);$('ch').textContent=pad(Math.floor(s/3600)%24);$('cm').textContent=pad(Math.floor(s/60)%60);$('cs').textContent=pad(s%60);
  }
  const t=dayOf(n);if(t!==curDay){curDay=t;draw();hint()}
}

const tip=$('tip');
function showTip(g){if(!g.classList.contains('avail')){tip.classList.remove('on');return}
  const d=+g.dataset.day,r=g.getBoundingClientRect();tip.innerHTML=`<b>${esc(B[d-1][0])}</b><span>${esc(B[d-1][1])}</span>`;
  tip.style.left=(r.left+r.width/2+scrollX)+'px';tip.style.top=(r.top+scrollY-6)+'px';tip.classList.add('on')}
const scene=$('scene');
scene.addEventListener('pointerover',e=>{const g=e.target.closest('.bld');if(g&&e.pointerType!=='touch')showTip(g)});
scene.addEventListener('pointerout',e=>{const g=e.target.closest('.bld');if(g&&!g.contains(e.relatedTarget))tip.classList.remove('on')});
scene.addEventListener('focusin',e=>{const g=e.target.closest('.bld');if(g)showTip(g)});
scene.addEventListener('focusout',()=>tip.classList.remove('on'));

const modal=$('modal'),card=$('card');let lastFocus=null;
function openDoor(d){
  tip.classList.remove('on');
  const n=now(),t=dayOf(n),[name,act,desc]=B[d-1];lastFocus=document.activeElement;
  if(t>=d&&!elfReady()){welcome();return}
  if(t>=d&&SHOPS[d]){opened.add(d);save();loadShop(SHOPS[d]).then(m=>m.open()).catch(()=>{});return}
  if(t>=d){
    opened.add(d);save();card.className='card';
    card.innerHTML=`<p class="kick">December ${d}</p><h2 id="mt">${esc(name)}</h2><p class="act">${esc(act)}</p><p>${esc(desc)}</p><p class="wip">The elves are still building this one. Check back soon!</p><button class="btn" type="button" id="close">Close</button>`;
  }else{
    const Y=seasonYear(n),sl=Math.ceil((new Date(Y,11,d)-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);
    card.className='card lock';
    card.innerHTML=`<h2 id="mt">No peeking!</h2><p>This building is still snowed in.</p><p>${sl===1?'It opens tomorrow!':`It opens in ${sl} sleeps.`}</p><button class="btn" type="button" id="close">OK</button>`;
  }
  modal.classList.add('on');modal.setAttribute('aria-hidden','false');$('close').focus();
}
/* ---------- making an elf comes first ---------- */
const elfReady=()=>!!(window.NPAV_ELF&&window.NPAV_ELF.ready());
function welcome(){
  tip.classList.remove('on');if(!lastFocus)lastFocus=document.activeElement;const t=dayOf(now());
  card.className='card welcome';
  card.innerHTML=`<p class="kick">Welcome to the North Pole!</p><h2 id="mt">First, make your elf</h2><p>Every visitor to the village gets their very own elf helper. Your elf walks you to each building, rides along in the games, and even gets mentioned in a letter from Santa.</p><p>${t>=1?'Make your elf and the village doors will open!':'Get your elf ready now. The village doors open December 1st!'}</p><button class="btn" type="button" id="mkelf">Make my elf</button> <button class="btn ghost" type="button" id="close">Just look around</button>`;
  modal.classList.add('on');modal.setAttribute('aria-hidden','false');$('mkelf').focus();
  $('mkelf').onclick=()=>{modal.classList.remove('on');modal.setAttribute('aria-hidden','true');window.NPAV.openShop('dressup')};
}
function needName(){ /* left the wardrobe without finishing: nudge them back */
  lastFocus=document.activeElement;card.className='card welcome';
  card.innerHTML=`<p class="kick">Almost there!</p><h2 id="mt">Your elf needs a name</h2><p>Elves can't start work without a name tag! Give your elf a name and press <b>✔ My elf is ready!</b> to open the village doors.</p><button class="btn" type="button" id="mkelf">Name my elf</button> <button class="btn ghost" type="button" id="close">Later</button>`;
  modal.classList.add('on');modal.setAttribute('aria-hidden','false');$('mkelf').focus();
  $('mkelf').onclick=()=>{modal.classList.remove('on');modal.setAttribute('aria-hidden','true');window.NPAV.openShop('dressup').then(()=>{const i=document.getElementById('dname');if(i){i.focus();i.scrollIntoView({block:'center'})}})};
}
function elfWelcome(name){ /* called by the wardrobe when the elf is finished for the first time */
  draw();lastFocus=document.activeElement;const t=dayOf(now());
  card.className='card welcome';
  card.innerHTML=`<p class="kick">Hooray!</p><h2 id="mt">Welcome, ${esc(name)}!</h2><p>${t>=1?`Your elf is ready, and the village doors are open. Look for today's building with the gold star${t>1?', and any earlier days you missed are open too':''}.`:'Your elf is ready! The village doors open December 1st.'}</p><p class="small">Tap <b>My elf</b> any time to change outfits. New clothes arrive every day!</p><button class="btn" type="button" id="close">Let's go!</button>`;
  modal.classList.add('on');modal.setAttribute('aria-hidden','false');$('close').focus();
}
function closeDoor(){modal.classList.remove('on');modal.setAttribute('aria-hidden','true');draw();if(lastFocus&&lastFocus.focus)lastFocus.focus()}
scene.addEventListener('click',e=>{const g=e.target.closest('.bld');if(g)go(+g.dataset.day)});
scene.addEventListener('keydown',e=>{const g=e.target.closest('.bld');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();go(+g.dataset.day)}});
modal.addEventListener('click',e=>{if(e.target===modal||e.target.id==='close')closeDoor()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.classList.contains('on'))closeDoor()});


/* ---------- shared core for the shops ---------- */
const SHOPS={1:'snowflakes',2:'recipes',3:'coloring',4:'memory',5:'catch',6:'crossword',7:'stack',8:'wordsearch',9:'tiles',10:'trivia',11:'sled',12:'snowman',13:'match3',14:'train',15:'jigsaw',16:'wordguess',17:'gingerbread',18:'bells',19:'stories',20:'snowball',21:'lights',22:'bowling',23:'flying',24:'packsleigh',25:'santa'};
const loaded={};
function loadShop(name){
  if(loaded[name])return loaded[name];
  return loaded[name]=new Promise((ok,no)=>{
    const l=document.createElement('link');l.rel='stylesheet';l.href=`css/shops/${name}.css?v=${window.NPAV_V||''}`;document.head.appendChild(l);
    const s=document.createElement('script');s.src=`js/shops/${name}.js?v=${window.NPAV_V||''}`;s.onload=()=>ok(NPAV.shops[name]);s.onerror=()=>{delete loaded[name];no()};document.head.appendChild(s);
  });
}
function shopShell(id,kicker,title,cls){
  let el=document.getElementById(id);
  if(!el){
    el=document.createElement('section');el.id=id;el.className='shop '+cls;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby',id+'-h');
    el.innerHTML=`<div class="shead"><div><p class="sk">${esc(kicker)}</p><h2 id="${id}-h">${esc(title)}</h2></div><button class="btn back" type="button">Back to the village</button></div><div class="sbody"></div>`;
    document.body.appendChild(el);el.querySelector('.back').addEventListener('click',()=>closeShop(el));
  }
  return el;
}
function showShop(el){tip.classList.remove('on');el.classList.add('on');document.body.style.overflow='hidden';el.scrollTop=0;el.querySelector('.back').focus()}
function closeShop(el){el.classList.remove('on');document.body.style.overflow='';draw();if(el.classList.contains('dress')&&!elfReady())setTimeout(needName,60)}
addEventListener('keydown',e=>{const o=document.querySelector('.shop.on');if(e.key==='Escape'&&o&&!modal.classList.contains('on'))closeShop(o)});
/* printing: inside Claude a page can't open the printer, so we save a PDF; on a normal website we open the print dialog */
let jsPDFp=null;
const loadPDF=()=>jsPDFp||(jsPDFp=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=()=>ok(window.jspdf.jsPDF);s.onerror=()=>{jsPDFp=null;no()};document.head.appendChild(s)}));
/* paper snowflake: cuts are SVG path strings drawn on one folded 30-degree wedge; mirrored and repeated 6 times */
const FR=200,fp=a=>{const r=a*Math.PI/180;return[(FR*Math.sin(r)).toFixed(2),(-FR*Math.cos(r)).toFixed(2)]};
const WEDGE=(()=>{const a=fp(-.6),b=fp(30.6);return`M0 0L${a[0]} ${a[1]}A${FR} ${FR} 0 0 1 ${b[0]} ${b[1]}Z`})();
let flakeN=0;
function flakeSVG(cuts,o={}){const id='fk'+(++flakeN)+Math.random().toString(36).slice(2,6),col=o.color||'#ffffff',d=(cuts||[]).join(' ');
  const copies=[0,1,2,3,4,5].map(k=>`<use href="#${id}w" transform="rotate(${k*60})"/><use href="#${id}w" transform="rotate(${k*60}) scale(-1 1)"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="-205 -205 410 410"${o.attrs||''}><defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="-205" y="-205" width="410" height="410"><rect x="-205" y="-205" width="410" height="410" fill="#fff"/><path d="${d}" fill="#000"/></mask>`+
   `<g id="${id}w"><path d="${WEDGE}" fill="${col}"${o.stroke?` stroke="${o.stroke}" stroke-width="1.5"`:''} mask="url(#${id}m)"/></g></defs>${copies}</svg>`}
const toPNG=(svgStr,w,h)=>new Promise((ok,no)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);ok(c.toDataURL('image/png'))};img.onerror=no;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgStr)});
let dlP=null;const getDL=()=>dlP||(dlP=(window.claude&&window.claude.use)?window.claude.use('downloads').catch(()=>null):Promise.resolve(null));
function browserPrint(title,bodyHTML,css){
  const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;right:0;bottom:0';document.body.appendChild(f);
  const d=f.contentDocument;d.open();d.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>@page{size:letter;margin:.5in}body{margin:0;font-family:Georgia,serif;color:#222}${css||''}</style></head><body>${bodyHTML}</body></html>`);d.close();
  return new Promise(ok=>setTimeout(()=>{try{f.contentWindow.focus();f.contentWindow.print();ok(true)}catch(e){ok(false)}setTimeout(()=>f.remove(),60000)},300));
}
/* makePDF(jsPDF) returns a jsPDF doc; html is the print-dialog version */
async function printOrSave({title,filename,makePDF,html,css,msg}){
  msg.textContent='Getting it ready…';const dl=await getDL();
  if(dl){try{const J=await loadPDF();const doc=await makePDF(J);await dl.save({filename,data:doc.output('arraybuffer')});msg.textContent='Saved! Open the PDF to print it.'}
    catch(err){msg.textContent=err&&err.code==='declined'?'No problem, nothing was saved.':'Sorry, that could not be saved here.'}return}
  const ok=await browserPrint(title,html,css);msg.textContent=ok?'':'Printing is not available here.';
}
const ls={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
window.NPAV={$,esc,now,dayOf,seasonYear,buildingArt,buildingName:i=>B[i][0],shops:{},shopShell,showShop,closeShop,toPNG,printOrSave,getDL,ls,openShop:n=>loadShop(n).then(m=>m.open()),elfWelcome,refreshFlakes:()=>loadUserFlakes(),flakeSVG};
/* Builder preview (testing only). Safe to remove: if the <footer> is gone, this whole block is skipped. */
/* On the live site (github.io) the preview footer removes itself, so the same index.html works for testing and for the web.
   Secret switch for testing on the live site: https://ecm4runner.github.io/advent/?preview */
if(/(^|\.)github\.io$/.test(location.hostname)&&!/[?&]preview\b/.test(location.search)){const f=document.querySelector('footer');if(f)f.remove()} // add ?preview to the address to show it
const sel=$('prev');
if(sel){const PY=seasonYear(new Date());
const opts=[['','Real date (today)'],[`${PY}-11-30T10:00`,'Nov 30']];
for(let d=1;d<=24;d++)opts.push([`${PY}-12-${pad(d)}T10:00`,`Dec ${d}`]);
opts.push([`${PY}-12-24T19:00`,'Dec 24, 7 PM (Santa on his way)'],[`${PY}-12-24T23:59:40`,'Dec 24, 11:59 PM (last seconds)'],[`${PY}-12-25T08:00`,'Dec 25 (Christmas)'],[`${PY+1}-01-06T20:00`,'Jan 6 (last day open)'],[`${PY+1}-01-07T10:00`,'Jan 7 (closed for the year)']);
sel.innerHTML=opts.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
sel.addEventListener('change',()=>{offset=sel.value?new Date(sel.value).getTime()-Date.now():0;curDay=-1;tick()});
$('reset').addEventListener('click',()=>{opened.clear();save()});
}
let rz;addEventListener('resize',()=>{tip.classList.remove('on');clearTimeout(rz);rz=setTimeout(()=>{if(layout().key!==mode)draw()},150)});
tick();setInterval(tick,1000);

const cv=$('snow'),cx=cv.getContext('2d');let flakes=[];
function sizeSnow(){cv.width=innerWidth;cv.height=innerHeight;const n=Math.min(160,Math.round(innerWidth*innerHeight/9000));flakes=Array.from({length:n},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*2.4+.8,v:Math.random()*.7+.35,w:Math.random()*6.28}))}
function snowfall(){cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle='rgba(255,255,255,.85)';
  for(const f of flakes){f.y+=f.v;f.w+=.01;f.x+=Math.sin(f.w)*.4;if(f.y>cv.height+5){f.y=-5;f.x=Math.random()*cv.width}cx.beginPath();cx.arc(f.x,f.y,f.r,0,6.283);cx.fill()}
  if(!document.querySelector('.shop.on'))for(const f of userFlakes){if(!f.img.complete||!f.img.naturalWidth)continue;f.y+=f.v;f.w+=.008;f.x+=Math.sin(f.w)*.5;f.a+=f.va;
    if(f.y>cv.height+f.s){f.y=-f.s-Math.random()*cv.height*.5;f.x=Math.random()*cv.width}
    drawFlake(f)}
  requestAnimationFrame(snowfall)}
/* the visitor's own paper snowflakes (from the Day 1 Snowflake Cutting) drift down over the village */
let userFlakes=[];
function drawFlake(f){cx.save();cx.shadowColor='rgba(30,70,140,.75)';cx.shadowBlur=8;cx.translate(f.x,f.y);cx.rotate(f.a);cx.drawImage(f.img,-f.s/2,-f.s/2,f.s,f.s);cx.restore()}
const stillSnow=matchMedia('(prefers-reduced-motion: reduce)').matches;
function loadUserFlakes(){const list=ls.get('npav-snowflakes',[])||[];
  userFlakes=list.filter(x=>x&&x.fall!==false&&x.cuts&&x.cuts.length).slice(0,8).map((x,i)=>{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(flakeSVG(x.cuts,{color:'#ffffff'}));
    const s=56+Math.random()*34;if(stillSnow)img.onload=()=>drawFlake(userFlakes[i]||{img,s,x:0,y:0,a:0});
    return{img,s,x:s/2+Math.random()*(innerWidth-s),y:s/2+Math.random()*(innerHeight*.85),v:.55+Math.random()*.4,w:Math.random()*6.28,a:Math.random()*6.28,va:(Math.random()-.5)*.008}})}
loadUserFlakes();
if(!stillSnow){sizeSnow();addEventListener('resize',sizeSnow);snowfall()}
else{cv.width=innerWidth;cv.height=innerHeight} /* reduce-motion: paper snowflakes are drawn once and stay still */
/* "My elf" button: opens the wardrobe (making an elf is required before the doors open) */
$('myElf').addEventListener('click',()=>{if(elfReady())window.NPAV.openShop('dressup');else welcome()});
if(!elfReady())setTimeout(welcome,600);

}
