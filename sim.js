// Pehla Kadam simulator: live through a place before the real one, then a friendly debrief.
// No speech recognition and no stutter counting. Your turn lasts until you tap "I'm done".
(()=>{
const PACE=['calm','normal','rushed'],PACE_L=['Calm','Normal','Rushed'];
const cfg=()=>(S.simCfg||={pace:0,queue:0,noise:0,cut:0,hint:0,mic:0});
const runs=id=>(S.sims||[]).filter(x=>x.id===id);
const level=c=>c.pace+c.queue+c.noise+c.cut;
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
let R=null; // the run in progress (memory only)

// ---------- audio ----------
let amb=null;
function ambStart(noisy){ambStop();try{
  const crowd=new Audio('assets/sim/crowd.m4a');crowd.loop=true;crowd.volume=noisy?.55:.18;crowd.play().catch(()=>{});
  const ctx=new (window.AudioContext||window.webkitAudioContext)(),n=ctx.sampleRate*3,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);
  let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3}
  const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=b;src.loop=true;g.gain.value=noisy?.09:.025;src.connect(g).connect(ctx.destination);src.start();
  amb={crowd,ctx}}catch{}}
function ambStop(){if(!amb)return;amb.crowd.pause();amb.ctx.close().catch(()=>{});amb=null}
let line=null;
function play(k,done){lineStop();if(!S.voice){setTimeout(done,1400);return}const a=new Audio(`assets/sim/${k}.m4a`);line=a;let fired=false;const fin=()=>{if(fired)return;fired=true;done()};a.onended=fin;a.onerror=()=>setTimeout(fin,1200);a.play().catch(()=>setTimeout(fin,1200))}
function lineStop(){if(line){line.onended=line.onerror=null;line.pause();line=null}}
function simStop(){lineStop();ambStop();if(R?.rec&&R.rec.state==='recording'){R.rec.onstop=null;R.rec.stop()}R?.stream?.getTracks().forEach(t=>t.stop())}
stop=(o=>function(){simStop();o()})(stop);

// ---------- build the beats of one run ----------
function build(id,c){
  const sc=SIMS[id],pace=PACE[c.pace],beats=[];
  sc.turns.forEach((t,i)=>{
    if(c.queue&&(i===1||i===2))beats.push({type:'queue',line:sc.queue[i-1]});
    if(c.queue&&c.pace===2&&i===3)beats.push({type:'queue',line:sc.queue[2]});
    beats.push({type:'them',line:pickOne(t.lines[pace]),turn:i});
    beats.push({type:'you',say:t.say,turn:i,last:!!t.last});
    if(c.cut&&i===0){beats.push({type:'them',line:pickOne(sc.repeat),ev:'repeat'});beats.push({type:'you',say:t.say,turn:i,ev:'repeat'})}
    if(c.cut&&i===1){beats.push({type:'them',line:sc.finish[0],ev:'finish'});beats.push({type:'you',say:'Actually, I meant '+t.say.toLowerCase().replace(/\.$/,'')+'.',turn:i,ev:'finish'})}
  });
  return beats}

// ---------- screens ----------
const hero=(img,cls='')=>`<div class="simhero ${cls}" aria-hidden="true"><img src="assets/sim/${img}" alt=""></div>`;
const seg=(n,q,os,v,hint='')=>radios(n,q,os,v,hint,'seg');
P.sim=id=>{id=SIMS[id]?id:'chai';const sc=SIMS[id],c=cfg(),f=S.simFocus&&METHODS[S.simFocus],last=runs(id).at(-1);
  return `<div class="bar-top">${back('home')}</div>${hero('stall.jpg')}
  <div class="head"><p class="eyebrow">Simulator · ${esc(sc.place)}</p><h1 tabindex="-1">${esc(sc.title)}</h1><p class="soft">${esc(sc.intro)}</p></div>
  ${f?`<div class="focus"><span class="eyebrow">Your focus this run</span><b>${esc(f.t)}</b></div>`:''}
  <form id="sim-form" class="dials" data-id="${id}">
  ${seg('pace','Their pace',PACE_L,c.pace)}
  ${seg('queue','People waiting',['No one','A few'],c.queue)}
  ${seg('noise','Background',['Quiet','Busy'],c.noise)}
  ${seg('cut','Interruptions',['Off','On'],c.cut,'They may ask you to repeat, or finish your sentence.')}
  ${seg('hint','Show what to say',['On','Off'],c.hint)}
  ${seg('mic','Record yourself',['Off','On'],c.mic,'Only to listen back after. Never saved.')}
  <p class="assure">${svg(I.heart)}They’ll never cut you off. Your turn lasts until you tap “I’m done”.</p>
  ${last?`<p class="soft small center-t">Last run: ${PACE_L[last.cfg.pace].toLowerCase()} pace${last.cfg.queue?', with a queue':''}.</p>`:''}
  <div class="actions"><button class="go" data-s="start">${svg(I.mic)}Start practice</button></div></form>`};

P.simrun=()=>{if(!R)return P.sim('chai');const sc=SIMS[R.id];
  return `<div class="simtop"><button class="end" data-s="end">End</button><div class="dots" aria-hidden="true">${sc.turns.map((_,i)=>`<i data-t="${i}"></i>`).join('')}</div><span class="live" ${R.stream?'':'hidden'}>● Recording</span></div>
  ${hero(R.cfg.queue?'stall-queue.jpg':'stall.jpg','run')}
  <h1 class="sr" tabindex="-1">${esc(sc.title)} practice</h1>
  <div id="feed" class="feed" aria-live="polite"></div>
  <div id="you" class="you" hidden><p class="eyebrow">Your turn</p><p id="sayit" class="sayit"></p><p id="cue" class="cue"></p>
  <button class="go" data-s="done">I’m done</button><button class="plain" data-s="card">${svg(I.badge)}Show my card</button></div>
  <div id="simcard" class="simcard" hidden><p lang="${S.card?'':'en'}">${esc(S.card||CARDS.en[1])}</p><button data-s="cardx">Close</button></div>`};

P.simcheck=()=>{if(!R)return P.home();return `<div class="bar-top"></div>${head('Quick check','Three taps. Only you know these.')}
  <form id="simcheck-form" class="dials">
  ${seg('swap','Did you swap any words for easier ones?',['No','A bit','Often'],null)}
  ${seg('all','Did you say everything you wanted?',['Yes','Mostly','No'],null)}
  ${seg('rush','Did you rush to get it over with?',['No','A bit','Yes'],null)}
  <p id="err" role="alert"></p>
  <div class="actions"><button class="go">See my debrief</button><button class="plain" type="button" data-s="skipcheck">Skip</button></div></form>`};

P.simdone=()=>{const x=(S.sims||[]).at(-1);if(!x)return P.home();const m=METHODS[x.next],rough=x.ended||x.swap===2;
  const hist=runs(x.id).slice(-6),dot=v=>v==null?'':`<i class="${['a','b','c'][v]}" title="${['None','A bit','Often'][v]}"></i>`;
  return `${kadam(rough?'calm':'cheer','',1,rough?'calm':'sun')}
  <div class="head center"><h1 tabindex="-1">${rough?'That was a real one.':'Nice work at the stall.'}</h1><p class="soft">${rough?'Hard runs count the most. Here’s what went well.':'Here’s what went well, and one thing to try.'}</p></div>
  <section class="section"><h2 class="eyebrow">What went well</h2><ul class="wins">${x.good.map(g=>`<li>${svg(I.heart)}<span>${esc(g)}</span></li>`).join('')}</ul></section>
  <section class="section"><h2 class="eyebrow">One thing to try next</h2>
  <div class="method"><b>${esc(m.t)}</b><p class="soft">${esc(m.why)}</p><ol>${m.how.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <button data-s="focus" data-k="${x.next}" aria-pressed="${S.simFocus===x.next}">${S.simFocus===x.next?'Set as your focus':'Try this next run'}</button></div></section>
  ${R?.url?`<section class="section"><h2 class="eyebrow">Listen back</h2><audio controls src="${R.url}"></audio><p class="soft small">This recording disappears when you leave.</p></section>`:''}
  ${hist.length>1?`<section class="section"><h2 class="eyebrow">Word swaps, last ${hist.length} runs</h2><div class="trend">${hist.map(h=>dot(h.swap)).join('')}</div><p class="soft small">Compared only with yourself. No scores, no streaks.</p></section>`:''}
  <p class="soft small center-t">Tips here are general, not medical advice. A speech therapist can tailor them to you.</p>
  <div class="actions"><button class="go" data-s="again">Practise again</button><button data-go="plan-${x.id}">Try the real one</button><button class="plain" data-go="home">Done</button></div>`};

// ---------- run engine ----------
async function start(id){const c=cfg();R={id,cfg:{...c},beats:build(id,c),i:0,m:{turns:0,repeat:0,repeatDone:0,finish:0,finishDone:0,card:false,ended:false},t0:Date.now()};
  if(c.mic){try{R.stream=await navigator.mediaDevices.getUserMedia({audio:true});R.parts=[];R.rec=new MediaRecorder(R.stream);R.rec.ondataavailable=e=>R.parts.push(e.data);R.rec.start()}catch{R.stream=null}}
  go('simrun')}
function step(){if(!R||location.hash!=='#simrun')return;const b=R.beats[R.i];if(!b)return finish(false);
  const feed=$('#feed'),you=$('#you');
  if(b.type==='you'){you.hidden=false;$('#sayit').textContent=R.cfg.hint?'Say it your way.':`Try saying: “${b.say}”`;
    $('#cue').textContent=b.ev==='repeat'?'They didn’t catch it. Say it again, at your pace.':b.ev==='finish'?'They finished your sentence. You can still say what you meant.':S.simFocus?`Focus: ${METHODS[S.simFocus].t}`:'Take as long as you need.';
    you.querySelector('.go').focus({preventScroll:true});you.scrollIntoView({block:'end',behavior:'smooth'});return}
  you.hidden=true;const sc=SIMS[R.id],who=b.type==='queue'?'Someone in the queue':sc.who;
  if(b.turn!=null)document.querySelectorAll('.simtop .dots i').forEach((d,k)=>d.classList.toggle('on',k<=b.turn));
  feed.insertAdjacentHTML('beforeend',`<div class="msg ${b.type}"><span class="who">${esc(who)}</span><p class="h">${esc(b.line.h)}</p><p class="e">${esc(b.line.e)}</p></div>`);
  feed.lastElementChild.scrollIntoView({block:'end',behavior:'smooth'});
  play(b.line.k,()=>{R&&R.i++;setTimeout(step,450)})}
function youDone(){const b=R?.beats[R.i];if(!b||b.type!=='you')return;
  if(b.ev==='repeat')R.m.repeatDone++;else if(b.ev==='finish')R.m.finishDone++;else R.m.turns++;
  $('#feed').insertAdjacentHTML('beforeend',`<div class="msg me"><span class="who">You</span><p class="h">${R.cfg.hint?'(you spoke)':esc(b.say)}</p></div>`);
  R.i++;$('#you').hidden=true;setTimeout(step,500)}
function finish(ended){if(!R)return;R.m.ended=ended;lineStop();ambStop();
  R.beats.forEach(b=>{if(b.ev==='repeat'&&b.type==='them')R.m.repeat++;if(b.ev==='finish'&&b.type==='them')R.m.finish++});
  const next=()=>{R.stream?.getTracks().forEach(t=>t.stop());go('simcheck')};
  if(R.rec&&R.rec.state==='recording'){R.rec.onstop=()=>{R.url=URL.createObjectURL(new Blob(R.parts,{type:R.rec.mimeType}));next()};R.rec.stop()}else next()}

function debrief(swap,all,rush){const c=R.cfg,m=R.m,sc=SIMS[R.id],prev=runs(R.id).at(-1),total=sc.turns.length,good=[];
  if(!m.ended&&m.turns>=total)good.push('You stayed for the whole order.');
  if(m.repeat&&m.repeatDone>=m.repeat)good.push('When they said “Sorry, what?”, you said it again.');
  if(m.finish&&m.finishDone>=m.finish)good.push('They finished your sentence, and you still said what you meant.');
  if(swap===0)good.push('You used the words you meant.');
  if(all===0)good.push('You said everything you came to say.');
  if(rush===0)good.push('You took your time, even with pressure around you.');
  if(m.card)good.push('You used your card when you needed it.');
  if(prev&&level(c)>level(prev.cfg))good.push('You chose a harder setting than last time.');
  if(c.pace===2)good.push('You practised with someone rushed. That’s the hard version.');
  if(c.queue)good.push('You ordered with people waiting behind you.');
  if(m.ended&&m.turns)good.push(`You got through ${m.turns} of ${total} turns before stopping. That still counts.`);
  if(!good.length)good.push('You walked into a busy stall on purpose. That’s the hardest part.');
  const next=m.ended?'stay':swap>=1?'word':all>=1?'all':rush>=1?'pause':(c.pace<2||!c.queue)?'up':m.card?'vol':'card';
  (S.sims||=[]).push({id:R.id,at:Date.now(),cfg:c,swap,all,rush,ended:m.ended,turns:m.turns,good:good.slice(0,3),next});
  if(S.simFocus&&S.simFocus!==next)S.simFocus=null;save();go('simdone')}

// ---------- events ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
  if(a==='start'){e.preventDefault();const f=$('#sim-form'),c=cfg();['pace','queue','noise','cut','hint','mic'].forEach(k=>{const v=pick(k);if(v!=null)c[k]=v});save();start(f.dataset.id)}
  if(a==='done')youDone();
  if(a==='end')finish(true);
  if(a==='card'){R&&(R.m.card=true);$('#simcard').hidden=false;$('#simcard button').focus()}
  if(a==='cardx'){$('#simcard').hidden=true;$('#you .go')?.focus()}
  if(a==='skipcheck')debrief(null,null,null);
  if(a==='again'){go('sim-'+((S.sims||[]).at(-1)?.id||'chai'))}
  if(a==='focus'){S.simFocus=S.simFocus===b.dataset.k?null:b.dataset.k;save();draw()}});
document.addEventListener('submit',e=>{if(e.target.id!=='simcheck-form')return;e.preventDefault();debrief(pick('swap'),pick('all'),pick('rush'))},true);
addEventListener('hashchange',()=>{if(location.hash==='#simrun'&&R&&R.i===0){ambStart(!!R.cfg.noise);setTimeout(step,700)}});

// ---------- entry points on Today and Moments ----------
const card=id=>{const sc=SIMS[id],n=runs(id).length;return `<button class="simcard-entry" data-go="sim-${id}"><img src="assets/sim/stall.jpg" alt=""><span class="tx"><span class="eyebrow">Simulator</span><b>${esc(sc.title)}</b><span class="soft small">${n?`Practised ${n} ${n===1?'time':'times'}`:'Hear it and feel it before the real one'}</span></span><span class="arrow" aria-hidden="true"></span></button>`};
const H=P.home;P.home=()=>{const h=H();if(S.active)return h;return h.replace('<section class="section"><h2 class="eyebrow">Today’s idea</h2>',`<section class="section"><h2 class="eyebrow">Practise a place</h2>${card('chai')}</section><section class="section"><h2 class="eyebrow">Today’s idea</h2>`)};
const Mo=P.moments;P.moments=()=>Mo().replace('<div class="grid">',`<section class="section"><h2 class="eyebrow">Simulator</h2>${card('chai')}</section><div class="grid">`);
draw();
})();
