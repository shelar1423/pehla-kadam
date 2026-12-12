// Pehla Kadam simulator: live through a place before the real one, then a friendly debrief.
// The mic listens so you can see and hear yourself, but nothing is recognised or scored.
// No stutter counting. Your turn lasts until you tap "I'm done" (R6: never cut the user off).
(()=>{
const PACE=['calm','normal','rushed'],PACE_L=['Calm','Normal','Rushed'];
const cfg=()=>{const c=(S.simCfg||={pace:0,queue:0,noise:0,cut:0,hint:0,mic:1});if(c.v!==2){c.mic=1;c.v=2}return c};
const runs=id=>(S.sims||[]).filter(x=>x.id===id);
// Every place can be simulated. The chai stall has a full script; other places use their three lines and voice clips.
const SAY2=['Answer in your own words.','Thank them, and finish.'];
const sim=id=>{if(SIMS[id])return SIMS[id];const m=M(id);if(!m)return null;const has=MOMENTS.some(x=>x.id===id);
  const ln=(k,h)=>[{k:has?`voice/${id}-${k}`:'',h,e:''}];
  return {title:m.t,place:TAGS[m.tag]||'Your moment',who:m.who,generic:true,img:SC.includes(id)?`scene-${id}.png`:'',
    intro:`${m.who} speaks, you answer. Three turns, about a minute.`,
    turns:m.l.map((l,i)=>({say:i?SAY2[i-1]:(m.say||'Say what you came to say.'),last:i===m.l.length-1,lines:{calm:ln('l'+i,l),normal:ln('l'+i,l),rushed:ln('r'+i,m.r[i]||l)}}))}};
const scene=(sc,q)=>sc.generic?(sc.img?`assets/${sc.img}`:'assets/kadam-talk.png'):`assets/sim/${q?'stall-queue.jpg?v=3':'stall.jpg?v=3'}`;
const PRESETS=[{n:'Gentle',d:'Patient, quiet, no one waiting',c:{pace:0,queue:0,noise:0,cut:0}},{n:'Everyday',d:'Normal pace, a busy street',c:{pace:1,queue:1,noise:1,cut:0}},{n:'Tough',d:'Rushed, a queue, interruptions',c:{pace:2,queue:1,noise:1,cut:1}}];
const presetOf=c=>PRESETS.findIndex(p=>Object.entries(p.c).every(([k,v])=>c[k]===v));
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
function play(k,done){lineStop();if(!S.voice||!k){setTimeout(done,1600);return}const a=new Audio(k.includes('/')?`assets/${k}.m4a`:`assets/sim/${k}.m4a`);line=a;let fired=false;const fin=()=>{if(fired)return;fired=true;done()};a.onended=fin;a.onerror=()=>setTimeout(fin,1200);a.play().catch(()=>setTimeout(fin,1200))}
function lineStop(){if(line){line.onended=line.onerror=null;line.pause();line=null}}
function simStop(){lineStop();ambStop();meterStop();if(R?.rec&&R.rec.state==='recording'){R.rec.onstop=null;R.rec.stop()}R?.stream?.getTracks().forEach(t=>t.stop())}
// live mic level, drawn as a waveform during your turn
let meter=null;
function meterStart(stream){meterStop();try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),an=ctx.createAnalyser();an.fftSize=512;ctx.createMediaStreamSource(stream).connect(an);
  const buf=new Uint8Array(an.fftSize),hist=new Array(28).fill(0);meter={ctx,raf:0};
  const tick=()=>{if(!meter)return;meter.raf=requestAnimationFrame(tick);const w=document.getElementById('wave');if(!w)return;
    an.getByteTimeDomainData(buf);let sum=0;for(const v of buf){const x=(v-128)/128;sum+=x*x}
    const lvl=w.classList.contains('on')?Math.min(1,Math.sqrt(sum/buf.length)*6):0;hist.push(lvl);hist.shift();
    w.querySelectorAll('i').forEach((b,k)=>b.style.transform=`scaleY(${.12+hist[k]*.88})`)};tick()}catch{meter=null}}
function meterStop(){if(!meter)return;cancelAnimationFrame(meter.raf);meter.ctx.close().catch(()=>{});meter=null}
// draw() calls stop() on every route change; keep the mic alive while the run screen itself is drawn
stop=(o=>function(){if(!(R&&location.hash==='#simrun'))simStop();o()})(stop);

// ---------- build the beats of one run ----------
function build(id,c){
  const sc=sim(id),pace=PACE[c.pace],beats=[];
  sc.turns.forEach((t,i)=>{
    if(sc.generic){beats.push({type:'them',line:pickOne(t.lines[pace]),turn:i});beats.push({type:'you',say:t.say,turn:i,last:!!t.last});return}
    if(c.queue&&(i===1||i===2))beats.push({type:'queue',line:sc.queue[i-1]});
    if(c.queue&&c.pace===2&&i===3)beats.push({type:'queue',line:sc.queue[2]});
    beats.push({type:'them',line:pickOne(t.lines[pace]),turn:i});
    beats.push({type:'you',say:t.say,turn:i,last:!!t.last});
    if(c.cut&&i===0){beats.push({type:'them',line:pickOne(sc.repeat),ev:'repeat'});beats.push({type:'you',say:t.say,turn:i,ev:'repeat'})}
    if(c.cut&&i===1){beats.push({type:'them',line:sc.finish[0],ev:'finish'});beats.push({type:'you',say:'Actually, I meant '+t.say.toLowerCase().replace(/\.$/,'')+'.',turn:i,ev:'finish'})}
  });
  return beats}

// ---------- screens ----------
const seg=(n,q,os,v,hint='')=>radios(n,q,os,v,hint,'seg');
const sw=(id,label,on,hint)=>`<label class="opt sw-row"><span class="tx"><b>${label}</b><span class="soft small">${hint}</span></span><input type="checkbox" role="switch" class="sw" id="${id}" ${on?'checked':''}></label>`;
P.sim=id=>{const sc=sim(id)||sim('chai');id=sim(id)?id:'chai';const c=cfg(),f=S.simFocus&&METHODS[S.simFocus],last=runs(id).at(-1),pr=presetOf(c);
  return `<div class="bar-top">${back(S.active?.mid===id?'go':'place-'+id)}</div>
  <div class="sethero"><img src="${scene(sc,0)}" alt="" class="${sc.generic&&!sc.img?'contain':''}"></div>
  <div class="head"><p class="eyebrow">Practise here</p><h1 tabindex="-1">${esc(sc.title)}</h1><p class="soft">${esc(sc.intro)}</p></div>
  ${f?`<div class="focus"><span class="eyebrow">Your focus this run</span><b>${esc(f.t)}</b></div>`:''}
  <form id="sim-form" class="dials" data-id="${id}">
  <fieldset class="presets"><legend>How hard?</legend>${PRESETS.map((p,i)=>`<label class="preset"><input type="radio" name="preset" value="${i}" ${pr===i?'checked':''}><b>${p.n}</b><span>${p.d}</span></label>`).join('')}</fieldset>
  <details class="custom" ${pr<0?'open':''}><summary>Customise</summary><div class="stack">
  ${seg('pace','Their pace',PACE_L,c.pace)}
  ${sc.generic?'':seg('queue','People waiting',['No one','A few'],c.queue)}
  ${seg('noise','Background',['Quiet','Busy'],c.noise)}
  ${sc.generic?'':seg('cut','Interruptions',['Off','On'],c.cut,'They may ask you to repeat, or finish your sentence.')}
  </div></details>
  <div class="rows">${sw('o-mic','Microphone',c.mic,'See your voice as you speak. Listen back after. Never saved.')}${sw('o-hint','Show what to say',!c.hint,'A line you can use, or say it your way.')}</div>
  <p class="assure">${svg(I.heart)}No one cuts you off here. Your turn ends when you tap “I’m done”.</p>
  ${last?`<p class="soft small center-t">Last time: ${(PRESETS[presetOf(last.cfg)]?.n||'Custom').toLowerCase()}.</p>`:''}
  <div class="actions"><button class="go" data-s="start">Start</button></div></form>`};

P.simrun=()=>{if(!R)return P.sim('chai');const sc=sim(R.id),mic=!!R.stream;
  return `<div class="call"><div class="call-in">
  <div class="call-top"><button class="x" data-s="end" aria-label="End practice"></button><div class="dots" aria-hidden="true">${sc.turns.map((_,i)=>`<i data-t="${i}"></i>`).join('')}</div><span class="micchip ${mic?'on':''}">${svg(I.mic)}${mic?'Mic on':'Mic off'}</span></div>
  <div class="stage${sc.generic?' art':''}"><img src="${scene(sc,R.cfg.queue)}" alt=""><div id="cap" class="cap" aria-live="polite" hidden><span class="who"></span><p class="h"></p><p class="e"></p></div></div>
  <h1 class="sr" tabindex="-1">${esc(sc.title)} practice</h1>
  <div class="dock" id="dock">
   <p class="state" id="state">${esc(sc.who)} is about to speak</p>
   <p id="sayit" class="sayit"></p><p id="cue" class="cue"></p>
   <div class="wave" id="wave" aria-hidden="true">${'<i></i>'.repeat(28)}</div>
   <button class="talk" id="talk" data-s="done" disabled><span class="ring">${svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>')}</span><span class="lbl">Wait for your turn</span></button>
   <button class="plain small-btn" data-s="card">${svg(I.badge)}Show my card</button>
  </div></div>
  <div id="simcard" class="simcard" hidden><p lang="${S.card?'':'en'}">${esc(S.card||CARDS.en[1])}</p><button data-s="cardx">Close</button></div></div>`};

P.simcheck=()=>{if(!R)return P.home();return `<div class="bar-top"></div>${head('Quick check','Three taps. Only you know these.')}
  <form id="simcheck-form" class="dials">
  ${seg('swap','Did you swap any words for easier ones?',['No','A bit','Often'],null)}
  ${seg('all','Did you say everything you wanted?',['Yes','Mostly','No'],null)}
  ${seg('rush','Did you rush to get it over with?',['No','A bit','Yes'],null)}
  <p id="err" role="alert"></p>
  <div class="actions"><button class="go">See my debrief</button><button class="plain" type="button" data-s="skipcheck">Skip</button></div></form>`};

P.simdone=()=>{const x=(S.sims||[]).at(-1);if(!x)return P.home();const m=METHODS[x.next],rough=x.ended||x.swap===2,sc=sim(x.id)||sim('chai'),act=S.active?.mid===x.id;
  const hist=runs(x.id).slice(-6),dot=v=>v==null?'':`<i class="${['a','b','c'][v]}" title="${['None','A bit','Often'][v]}"></i>`;
  const tabs=[['well','Went well'],['next','Try next']];if(R?.url)tabs.push(['listen','Listen']);if(hist.length>1)tabs.push(['trend','Over time']);
  const T=S.doneTab&&tabs.some(t=>t[0]===S.doneTab)?S.doneTab:'well';
  const panel={well:`<ul class="wins">${x.good.map(g=>`<li>${svg(I.heart)}<span>${esc(g)}</span></li>`).join('')}</ul>`,
   next:`<div class="method"><b>${esc(m.t)}</b><p class="soft">${esc(m.why)}</p><ol>${m.how.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><button data-s="focus" data-k="${x.next}" aria-pressed="${S.simFocus===x.next}">${S.simFocus===x.next?'Set as your focus':'Try this next run'}</button></div><p class="soft small">General tips, not medical advice. A speech therapist can tailor them to you.</p>`,
   listen:`<audio controls src="${R?.url||''}"></audio><p class="soft small">This recording disappears when you leave.</p>`,
   trend:`<div class="trend">${hist.map(h=>dot(h.swap)).join('')}</div><p class="soft small">Word swaps in your last ${hist.length} runs. Compared only with yourself.</p>`};
  return `<div class="donehead">${kadam(rough?'calm':'cheer','',2,rough?'calm':'sun')}<div class="head center"><h1 tabindex="-1">${rough?'That was a real one.':sc.generic?'Nice work.':'Nice work at the stall.'}</h1><p class="soft">${rough?'Hard runs count the most.':'Here’s what went well, and one thing to try.'}</p></div></div>
  <div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button role="tab" data-s="tab" data-k="${k}" aria-selected="${k===T}">${l}</button>`).join('')}</div>
  <div class="tabpanel" role="tabpanel">${panel[T]}</div>
  <div class="actions">${act?`<button class="go" data-go="go">Back to my real-life step</button>`:`<button class="go" data-go="plan-${x.id}">Plan the real one</button>`}<div class="duo2"><button class="plain" data-s="again">Practise again</button><button class="plain" data-go="home">Done</button></div></div>`};

// ---------- run engine ----------
async function start(id){const c=cfg();R={id,cfg:{...c},beats:build(id,c),i:0,m:{turns:0,repeat:0,repeatDone:0,finish:0,finishDone:0,card:false,ended:false},t0:Date.now()};
  if(c.mic){try{R.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});meterStart(R.stream);R.parts=[];try{R.rec=new MediaRecorder(R.stream);R.rec.ondataavailable=e=>R.parts.push(e.data);R.rec.start()}catch{R.rec=null}}catch{R.stream=null;R.micErr=true}}
  go('simrun')}
const ui=(st,b)=>{const sc=sim(R.id),dock=$('#dock'),talk=$('#talk'),w=$('#wave');if(!dock)return;dock.dataset.st=st;
  if(st==='them'){$('#state').textContent=`${b.type==='queue'?'Someone in the queue':sc.who} is speaking`;$('#sayit').textContent='';$('#cue').textContent='';w.classList.remove('on');talk.disabled=true;talk.querySelector('.lbl').textContent='Listen first';return}
  $('#state').textContent='Your turn';
  $('#sayit').textContent=R.cfg.hint?'Say it your way.':`“${b.say}”`;
  $('#cue').textContent=b.ev==='repeat'?'They didn’t catch it. Say it again, at your pace.':b.ev==='finish'?'They finished your sentence. You can still say what you meant.':R.micErr?'Mic is blocked, so speak anyway and tap when you’re done.':S.simFocus?`Focus: ${METHODS[S.simFocus].t}`:'Take as long as you need. Pauses are fine.';
  w.classList.toggle('on',!!R.stream);talk.disabled=false;talk.querySelector('.lbl').textContent='I’m done';talk.focus({preventScroll:true})};
function step(){if(!R||location.hash!=='#simrun')return;const b=R.beats[R.i];if(!b)return finish(false);
  if(b.type==='you'){ui('you',b);return}
  const sc=sim(R.id),who=b.type==='queue'?'Someone in the queue':sc.who,cap=$('#cap');
  if(b.turn!=null)document.querySelectorAll('.call-top .dots i').forEach((d,k)=>d.classList.toggle('on',k<=b.turn));
  cap.hidden=false;cap.classList.toggle('queue',b.type==='queue');cap.querySelector('.who').textContent=who;cap.querySelector('.h').textContent=b.line.h;cap.querySelector('.e').textContent=b.line.e||'';cap.querySelector('.e').hidden=!b.line.e;
  cap.classList.remove('in');void cap.offsetWidth;cap.classList.add('in');ui('them',b);
  play(b.line.k,()=>{R&&R.i++;setTimeout(step,450)})}
function youDone(){const b=R?.beats[R.i];if(!b||b.type!=='you')return;
  if(b.ev==='repeat')R.m.repeatDone++;else if(b.ev==='finish')R.m.finishDone++;else R.m.turns++;
  R.i++;$('#wave').classList.remove('on');$('#talk').disabled=true;setTimeout(step,400)}
function finish(ended){if(!R)return;S.doneTab='well';R.m.ended=ended;lineStop();ambStop();
  R.beats.forEach(b=>{if(b.ev==='repeat'&&b.type==='them')R.m.repeat++;if(b.ev==='finish'&&b.type==='them')R.m.finish++});
  const next=()=>{meterStop();R.stream?.getTracks().forEach(t=>t.stop());go('simcheck')};
  if(R.rec&&R.rec.state==='recording'){R.rec.onstop=()=>{R.url=URL.createObjectURL(new Blob(R.parts,{type:R.rec.mimeType}));next()};R.rec.stop()}else next()}

function debrief(swap,all,rush){const c=R.cfg,m=R.m,sc=sim(R.id),prev=runs(R.id).at(-1),total=sc.turns.length,good=[];
  if(!m.ended&&m.turns>=total)good.push(sc.generic?'You stayed until the end.':'You stayed for the whole order.');
  if(m.repeat&&m.repeatDone>=m.repeat)good.push('When they said “Sorry, what?”, you said it again.');
  if(m.finish&&m.finishDone>=m.finish)good.push('They finished your sentence, and you still said what you meant.');
  if(swap===0)good.push('You used the words you meant.');
  if(all===0)good.push('You said everything you came to say.');
  if(rush===0)good.push('You took your time, even with pressure around you.');
  if(m.card)good.push('You used your card when you needed it.');
  if(prev&&level(c)>level(prev.cfg))good.push('You chose a harder setting than last time.');
  if(c.pace===2)good.push('You practised with someone rushed. That’s the hard version.');
  if(c.queue&&!sc.generic)good.push('You ordered with people waiting behind you.');
  if(m.ended&&m.turns)good.push(`You got through ${m.turns} of ${total} turns before stopping. That still counts.`);
  if(!good.length)good.push('You chose to face this on purpose. That’s the hardest part.');
  const next=m.ended?'stay':swap>=1?'word':all>=1?'all':rush>=1?'pause':(c.pace<2||(!c.queue&&!sc.generic))?'up':m.card?'vol':'card';
  (S.sims||=[]).push({id:R.id,at:Date.now(),cfg:c,swap,all,rush,ended:m.ended,turns:m.turns,good:good.slice(0,3),next});
  if(S.simFocus&&S.simFocus!==next)S.simFocus=null;save();go('simdone')}

// ---------- events ----------
document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const a=b.dataset.s;
  if(a==='start'){e.preventDefault();const f=$('#sim-form'),c=cfg();['pace','queue','noise','cut'].forEach(k=>{const v=pick(k);if(v!=null)c[k]=v});c.mic=$('#o-mic').checked?1:0;c.hint=$('#o-hint').checked?0:1;save();start(f.dataset.id)}
  if(a==='done')youDone();
  if(a==='end')finish(true);
  if(a==='card'){R&&(R.m.card=true);$('#simcard').hidden=false;$('#simcard button').focus()}
  if(a==='cardx'){$('#simcard').hidden=true;$('#you .go')?.focus()}
  if(a==='skipcheck')debrief(null,null,null);
  if(a==='again'){go('sim-'+((S.sims||[]).at(-1)?.id||'chai'))}
  if(a==='tab'){S.doneTab=b.dataset.k;draw();document.querySelector(`[data-s=tab][data-k=${b.dataset.k}]`)?.focus();return}
  if(a==='focus'){S.simFocus=S.simFocus===b.dataset.k?null:b.dataset.k;save();draw()}});
document.addEventListener('submit',e=>{if(e.target.id!=='simcheck-form')return;e.preventDefault();debrief(pick('swap'),pick('all'),pick('rush'))},true);
document.addEventListener('change',e=>{const t=e.target;if(t.name==='preset'){const p=PRESETS[+t.value].c;Object.entries(p).forEach(([k,v])=>{const r=$(`[name=${k}][value="${v}"]`);if(r)r.checked=true});Object.assign(cfg(),p);save()}
  if(['pace','queue','noise','cut'].includes(t.name)){const c=cfg();c[t.name]=+t.value;save();const i=presetOf(c);document.querySelectorAll('[name=preset]').forEach(r=>r.checked=+r.value===i)}});
addEventListener('hashchange',()=>{if(location.hash==='#simrun'&&R&&R.i===0){ambStart(!!R.cfg.noise);setTimeout(step,700)}});

window.simOf=sim;window.simRuns=runs;
draw();
})();
