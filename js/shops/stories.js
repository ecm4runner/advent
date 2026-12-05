/* ===== Story Maker (Story Library, Day 19) — fill-in-the-blank silly stories from data/stories.json ===== */
(()=>{
const N=window.NPAV,{$,esc,now,dayOf,ls}=N;
const T={
 noun:{l:'A thing',h:'Like "sock" or "pickle"',r:['sock','pickle','teapot','banana','pillow','trumpet','toaster','mitten','cupcake','rubber duck','bucket','toothbrush']},
 pnoun:{l:'Some things (more than one)',h:'Like "socks" or "spoons"',r:['spoons','marshmallows','rubber ducks','meatballs','pinecones','buttons','tubas','jelly beans','noodles','teddy bears','wiggly worms','pancakes']},
 verb:{l:'An action word',h:'Something you can do, like "jump" or "giggle"',r:['jump','giggle','wiggle','sneeze','hop','dance','snore','spin','tiptoe','burp','sing','skate']},
 ingverb:{l:'An action word ending in -ing',h:'Like "dancing" or "sneezing"',r:['dancing','sneezing','wiggling','snoring','hopping','giggling','spinning','sliding','tiptoeing','yodeling','juggling','cartwheeling']},
 adj:{l:'A describing word',h:'Like "sparkly", "stinky" or "huge"',r:['sparkly','stinky','fluffy','gigantic','tiny','squishy','grumpy','wobbly','sticky','fancy','silly','enormous']},
 sound:{l:'A silly sound',h:'Like "BOING" or "SPLAT"',r:['BOING','SPLAT','KABOOM','Ho ho hoot','BLORP','Zippity-zoop','HONK','Ka-pow','Fizzle-pop','WHEEE','SQUEAK','Bloop bloop']},
 number:{l:'A number',h:'Any number, like 7 or 1,000',r:['7','12','99','1,000','3','42','500','17','a million','8','25','64']},
 animal:{l:'An animal',h:'Like "penguin" or "giraffe"',r:['penguin','giraffe','walrus','kangaroo','hippo','llama','octopus','polar bear','goat','moose','chicken','elephant']},
 color:{l:'A color',h:'Like "purple" or "green"',r:['purple','green','sparkly gold','hot pink','orange','silver','polka-dot','rainbow','bright blue','lime green','red','glow-in-the-dark']},
 food:{l:'A food',h:'Like "spaghetti" or "pickles"',r:['spaghetti','pickles','pizza','broccoli','cheese','tacos','jelly beans','mashed potatoes','pancakes','popcorn','meatloaf','fruitcake']},
 name:{l:"A person's name",h:'Anyone, even you!',r:['Grandma','Uncle Bob','Twinkle','Mr. Snuggles','Jingles','Aunt Sue','Sparky','Captain Cocoa','Buddy','Pepper','Noodle','Holly']},
 place:{l:'A place',h:'Like "Florida" or "the moon"',r:['the moon','Florida','the bathtub','Paris','the grocery store','Antarctica','the zoo','Grandma\'s house','Texas','outer space','the beach','Hawaii']},
 body:{l:'A part of the body',h:'Like "nose" or "elbow"',r:['nose','elbow','belly','big toe','ear','knee','chin','bottom','eyebrow','foot','tummy','pinky finger']},
 myname:{l:'Your name',h:'Who is this letter from Santa for?',r:['Grandma','Grandpa','Mom','Dad','Uncle Bob','Aunt Sue','Buddy','Holly']},
 elfname:{l:"Your elf's name",h:'The elf you made with the My elf button',r:['Twinkle','Jingles','Sparkle','Pepper','Buddy','Snickerdoodle','Tinsel','Holly']},
 snowname:{l:"Your snowman's name",h:'The snowman you built at the Snowman Factory',r:['Frosty','Mr. Chilly','Flurry','Snowbert','Captain Carrot','Slushy','Blizzard','Sir Shivers']},
 exclaim:{l:'Something you shout',h:'Like "Yikes" or "Holy holly"',r:['Yikes','Holy holly','Jumping jingle bells','Whoa','Oh my stars','Great gumdrops','Oopsie daisy','Wowzers','Fiddlesticks','Hooray','Sweet snowflakes','Good gravy']}
};
const shell=N.shopShell('stories','Story Library','Story Maker','storymaker');
shell.querySelector('.sbody').innerHTML=`<div class="stwrap">
 <nav class="stnav" aria-label="Stories"><p class="stlab">Storybooks</p><div class="stlist" id="stlist"></div>
  <p class="stlab">My Stories</p><div class="stshelf" id="stshelf"></div></nav>
 <main class="stmain" id="stmain" aria-live="polite"><p class="stload">Opening the storybooks…</p></main>
</div>`;
let S=[],cur=-1,words=[],qi=0,todo=[];
const saved=k=>{try{const o=k==='elfname'?window.NPAV_ELF:k==='snowname'?window.NPAV_SNOW:null;return o&&o.made()?(o.load().name||'').trim():''}catch(e){return ''}};
const today=()=>Math.min(dayOf(now()),25),SK='npav-stories-mine';
const mine=()=>ls.get(SK,[]);
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const an=w=>/^[aeiou]/i.test(w)&&!/^(one|uni|use|eu)/i.test(w)?'an':'a';
function fill(s,w,html){
  return s.text.replace(/\{(a:)?(\d+)\}/g,(m,a,n)=>{let v=(w[+n]||'').trim()||'???';const out=html?`<mark>${esc(v)}</mark>`:v;return a?an(v)+' '+out:out})}
function nav(){
  const d=today();
  $('stlist').innerHTML=S.map((s,i)=>s.day<=d?`<button type="button" class="sttab${i===cur?' on':''}" data-i="${i}"><span class="sd">Dec ${s.day}${s.day===d?' · <em>New!</em>':''}</span>${esc(s.title)}</button>`:`<div class="sttab lock"><span class="sd">Dec ${s.day}</span>Still being written…</div>`).join('');
  const m=mine();
  $('stshelf').innerHTML=m.length?m.map((x,j)=>`<div class="stsaved"><button type="button" data-m="${j}">${esc(x.title)}<span>${esc(x.when)}</span></button><button type="button" class="stdel" data-del="${j}" aria-label="Remove ${esc(x.title)} from My Stories">×</button></div>`).join(''):'<p class="stempty">Stories you finish are kept here.</p>';
}
function start(i){cur=i;words=S[i].blanks.map(k=>saved(k));todo=S[i].blanks.map((k,j)=>j).filter(j=>!words[j]);qi=0;nav();if(todo.length)ask();else finish()}
function ask(){
  const s=S[cur],bi=todo[qi],k=s.blanks[bi],t=T[k],n=todo.length;
  $('stmain').innerHTML=`<div class="stcard">
   <p class="stkick">${esc(s.title)}</p>${qi===0&&todo.length<s.blanks.length?`<p class="stknown">Starring ${s.blanks.map((k,j)=>todo.includes(j)?'':`${k==='elfname'?'your elf':'your snowman'} <b>${esc(words[j])}</b>`).filter(Boolean).join(' and ')} ✨</p>`:''}
   <div class="stprog" aria-hidden="true">${todo.map((_,j)=>`<i class="${j<qi?'done':j===qi?'cur':''}"></i>`).join('')}</div>
   <p class="stcount">Word ${qi+1} of ${n}</p>
   <label class="stq" for="stin">${esc(t.l)}</label><p class="sth">${esc(t.h)}</p>
   <div class="strow"><input id="stin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="30" value="${esc(words[bi])}"><button type="button" class="stdice" id="stdice" aria-label="Pick a random word" title="Mix it up!">🎲</button></div>
   <div class="stbtns"><button type="button" class="tb" id="stback"${qi===0?' disabled':''}>‹ Back</button><button type="button" class="cbtn" id="stnext">${qi===n-1?'Make my story! ✨':'Next ›'}</button></div>
   <p class="stmsg" id="stmsg" aria-live="polite"></p>
   <p class="stnote">No peeking! The story stays a secret until all the words are in. Stuck? Tap 🎲 for a random word.</p></div>`;
  const inp=$('stin');setTimeout(()=>inp.focus({preventScroll:true}),30);
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();next()}});
  $('stdice').onclick=()=>{let v;do v=rnd(t.r);while(v===inp.value&&t.r.length>1);inp.value=v;inp.classList.remove('pop');void inp.offsetWidth;inp.classList.add('pop')};
  $('stback').onclick=()=>{words[bi]=inp.value.trim();qi--;ask()};$('stnext').onclick=next;
}
function next(){
  const v=$('stin').value.trim();if(!v){$('stmsg').textContent='Type a word, or tap 🎲 for a surprise!';$('stin').focus();return}
  words[todo[qi]]=v;if(qi<todo.length-1){qi++;ask();return}
  finish()
}
function finish(){
  const m=mine(),d=new Date(now());m.unshift({day:S[cur].day,title:S[cur].title,words:[...words],when:d.toLocaleDateString(undefined,{month:'short',day:'numeric'})});ls.set(SK,m.slice(0,30));
  reveal(S[cur],words);nav()
}
function reveal(s,w){
  $('stmain').innerHTML=`<article class="stbook">${pics(s)}<p class="stkick">Story Library · Dec ${s.day}</p><h3>${esc(s.title)}</h3><p class="sttext">${fill(s,w,true)}</p><p class="stend">The End</p></article>
   <div class="stbtns wrap"><button type="button" class="cbtn" id="stagain">Make it again with new words</button><button type="button" class="tb" id="stprint">Print this story</button></div><p class="stmsg" id="stmsg" aria-live="polite"></p>`;
  $('stagain').onclick=()=>start(S.indexOf(s));
  $('stprint').onclick=()=>printStory(s,w);
  shell.scrollTop=0;
}
function pics(s){
  const out=[];try{if(s.blanks.includes('elfname')&&window.NPAV_ELF.made())out.push(`<div class="stpic elf">${window.NPAV_ELF.svg(window.NPAV_ELF.load(),{bg:false,name:false,viewBox:'90 40 220 520'})}</div>`);
  if(s.blanks.includes('snowname')&&window.NPAV_SNOW.made())out.push(`<div class="stpic snow">${window.NPAV_SNOW.svg(window.NPAV_SNOW.load(),{bg:false,name:false,gid:'stsm'})}</div>`)}catch(e){}
  return out.length?`<div class="stpics" aria-hidden="true">${out.join('')}</div>`:''}
function printStory(s,w){
  const txt=fill(s,w,false);
  N.printOrSave({title:s.title,filename:s.title.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.pdf',msg:$('stmsg'),
   makePDF:J=>{const doc=new J({unit:'pt',format:'letter'}),L=72,W=468;
     doc.setDrawColor(46,107,87);doc.setLineWidth(3);doc.rect(40,40,532,712);doc.setLineWidth(1);doc.rect(48,48,516,696);
     doc.setFont('times','bold');doc.setFontSize(28);doc.text(doc.splitTextToSize(s.title,W),306,110,{align:'center'});
     doc.setFont('times','normal');doc.setFontSize(15);const ln=doc.splitTextToSize(txt,W);doc.text(ln,L,160,{lineHeightFactor:1.55});
     doc.setFont('times','italic');doc.setFontSize(14);doc.text('The End',306,Math.min(700,175+ln.length*15*1.55),{align:'center'});
     doc.setFont('helvetica','normal');doc.setFontSize(9);doc.text('Made at the North Pole Advent Village Story Library',306,730,{align:'center'});return doc},
   html:`<div class="b"><h1>${esc(s.title)}</h1><p>${fill(s,w,true)}</p><p class="e">The End</p><p class="f">Made at the North Pole Advent Village Story Library</p></div>`,
   css:'.b{border:4px double #2e6b57;padding:36px 44px;font-family:Georgia,serif}h1{text-align:center;font-size:30px;margin:0 0 20px}p{font-size:17px;line-height:1.7}mark{background:none;font-weight:bold;text-decoration:underline}.e{text-align:center;font-style:italic}.f{text-align:center;font-size:11px;color:#888;margin-top:30px}'});
}
$('stlist').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)start(+b.dataset.i)});
$('stshelf').addEventListener('click',e=>{
  const del=e.target.closest('[data-del]');if(del){const m=mine();m.splice(+del.dataset.del,1);ls.set(SK,m);nav();return}
  const b=e.target.closest('[data-m]');if(!b)return;const x=mine()[+b.dataset.m],s=S.find(y=>y.day===x.day);if(!s)return;cur=-1;nav();reveal(s,x.words)});
const ready=fetch('data/stories.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{S=d.sort((a,b)=>a.day-b.day)}).catch(()=>{$('stmain').innerHTML='<p class="stload">The storybooks are stuck on a high shelf. Please try again in a moment.</p>'});
N.shops.stories={_words:()=>words,open(){N.showShop(shell);ready.then(()=>{if(!S.length)return;const d=today();let i=S.reduce((m,s,j)=>s.day<=d?j:m,-1);if(i<0)i=0;start(i)})}};
})();
