'use strict';
const $=s=>document.getElementById(s),yt=window.ytgame?.IN_PLAYABLES_ENV?window.ytgame:null;
yt?.game.firstFrameReady();
const colors=['#46efff','#ffda55','#ff649c'], names=['Cecil','Ruckus','Darla'],keys=['A','S','D'];
const arrow='<svg class="arrow" viewBox="0 0 40 40"><path d="M20 1 39 20 32 27 25 20V39H15V20L8 27 1 20Z"/></svg>';
const lanes=names.map((name,i)=>{
 const l=document.createElement('div');l.className='lane';l.style.cssText='--c:'+colors[i]+';--r:'+(i-1)*90+'deg';
 l.innerHTML='<button class="pad" aria-label="'+name+'">'+arrow+'</button><div class="name">'+name.toUpperCase()+' <kbd>'+keys[i]+'</kbd></div>';
 l.onpointerdown=e=>{e.preventDefault();hit(i)};l.firstChild.onclick=e=>{if(!e.detail)hit(i)};$('road').append(l);return l
});
for(let i=0;i<35;i++){const s=document.createElement('i');s.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*90+'%;width:'+(6+Math.random()*17)+'px;aspect-ratio:1;animation-delay:-'+Math.random()*3+'s';$('stars').append(s)}
let canSave=!yt,mode='menu',level=1,bests=[0,0,0],ac,master,bus,noise,muted=false,allowed=yt?yt.system.isAudioEnabled():true,blocked=false;
function select(i){level=i;[...$('levels').children].forEach((b,j)=>{b.setAttribute('aria-pressed',j===i);b.onclick=()=>select(j)});$('record').textContent=bests[i].toLocaleString('en-US')}
function volume(){
 const on=allowed&&!muted;
 if(master)master.gain.value=on?.55:0;
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" d="'+(on?'M15 8Q19 12 15 16M18 4Q26 12 18 20':'M16 9L22 15M22 9L16 15')+'"/></svg>';
 $('sound').setAttribute('aria-label',on?'Mute':'Enable sound');$('sound').disabled=!allowed
}
$('sound').onclick=()=>{muted=!muted;volume()};
function audio(){
 if(!ac){ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);volume();
 noise=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
 ac.resume();bus=ac.createGain();bus.connect(master)
}
function voice(t,f,len,v,type='sine',end){
 const g=ac.createGain();let o;
 if(type==='noise'){o=ac.createBufferSource();o.buffer=noise;let hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=f;o.connect(hp);hp.connect(g)}
 else{o=ac.createOscillator();o.type=type;o.frequency.value=f;if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);o.connect(g)}
 g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.start(t);o.stop(t+len)
}
const hz=n=>440*2**((n-69)/12);
// A minor, D9, Gmaj7, Cmaj7 / Fmaj7, Bm7b5, E7, E7 turnaround.
const band=[
 [33,60,64,67,71],[38,60,64,66,69],[31,59,62,66,69],[36,59,62,64,67],
 [29,57,60,64,67],[35,57,62,65,69],[40,56,59,62,66],[40,56,59,62,65]
];
function instrument(t,n,len,gain,wave,cut,attack=.006,detune=0){
 const o=ac.createOscillator(),filter=ac.createBiquadFilter(),amp=ac.createGain();
 o.type=wave;o.frequency.value=hz(n);o.detune.value=detune;
 filter.frequency.setValueAtTime(cut,t);filter.frequency.exponentialRampToValueAtTime(cut*.43,t+len);
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(gain,t+attack);
 amp.gain.exponentialRampToValueAtTime(gain*.45,t+len*.71);
 amp.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(filter).connect(amp).connect(bus);o.start(t);o.stop(t+len+.01)
}
function music(k,t){
 if(k<0){if(k%2===0){voice(t,880,.09,.22);voice(t,4900,.09,.12,'noise')}return}
 const bar=Math.floor(k/8),s=k%8,q=beat/4,[root,...chord]=band[bar%8];
 if(!(k%2)){voice(t,142,.22,.73,'sine',42);voice(t,76,.35,.38,'sine',45);voice(t,1900,.028,.14,'noise')}
 if(k%4===2){
  for(let j=0;j<3;j++)voice(t+j*.011,950+j*360,j===2?.175:.036,.23,'noise');
  voice(t,214,.13,.21,'triangle',156)
 }
 voice(t,6300,k%2?.195:.04,k%2?.21:.065,'noise');
 voice(t+q,7400,.047,.055,'noise');
 // Stagger the chord attacks to strum across the strings.
 for(let j=0;j<2;j++){
  const tick=s*2+j,at=t+j*q;
  if([2,5,7,10,14].includes(tick)){
   chord.forEach((n,i)=>instrument(at+i*.004,n,tick===10?.15:.083,.054,'sawtooth',2300));
   voice(at,3300,.049,.085,'noise')
  }
  const delta=[0,null,12,0,null,7,12,null,0,null,12,null,7,0,12,null][tick];
  if(delta!==null){
   const note=root+delta-(bar%8===5&&delta===7?1:0);
   instrument(at,note,q*(tick===0||tick===8?1.85:.94),.36,'triangle',940);
   instrument(at,note+12,q*.82,.077,'sawtooth',790)
  }
 }
 if(s===0||s===5){
  for(let n of chord.slice(1))for(let cents of [-6,6])
   instrument(t,n+12,beat*(s===0?2.2:1.4),.019,'sawtooth',2300,.084,cents)
 }
 if(bar>=4){
  const melody=[[76,null,79,81,null,83,81,79],[78,null,76,null,74,76,78,null],
   [79,83,null,86,null,83,81,null],[79,null,76,74,72,null,null,71],
   [72,76,null,79,81,null,79,76],[77,null,74,71,null,74,77,null],
   [80,null,83,86,null,83,80,76],[77,76,null,74,71,null,68,71]][bar%8][s];
  if(melody)instrument(t,melody,beat*.48,.09,'square',1650,.024)
 }
 if(bar%4===3&&s>=6)voice(t+q,s===6?208:152,.14,.23,'triangle',90);
}
const hitWindow=[.33,.265,.195],perfectWindow=[.165,.13,.095];
const lastTap=[-99,-99,-99];
let beat,start,notes,step,score,combo,longest,perfect,good,feedback,elapsed,frame,offset;
function chart(){
 const phrases=['0.1.2.1.','2.1.0.1.','0.0.2.2.','1.2.1.0.','0.12..1.','2.10..1.','0.2.10.2','1.0.21..'];
 const hard=['012.210.','1012201.','021.1201','210.201.'];
 let result=[];
 for(let i=0;i<16;i++){
 let phrase=level===2?hard[i%4]:level===0?phrases[i%4]:phrases[i%8];
 [...phrase].forEach((n,j)=>{if(n==='.'||(level===0&&i<4&&j===6))return;
 result.push({i:+n,t:(8*i+j)*beat/2})})
 }return result
}
function show(modeName){mode=modeName;const menu=mode==='menu';$('menu').hidden=$('best').hidden=!menu;$('game').hidden=menu||mode==='help';$('pause').hidden=mode!=='play';$('modal').hidden=menu||mode==='play';$('tools').hidden=!$('modal').hidden}
function dialog(state,title,msg,label,fn){show(state);$('heading').textContent=title;$('message').innerHTML=msg;$('action').textContent=label;$('action').onclick=fn;$('action').focus()}
function stop(){cancelAnimationFrame(frame);bus?.disconnect();for(let l of lanes){l.querySelectorAll('.note').forEach(e=>e.remove());l.classList.remove('lit')}}
function home(){stop();show('menu');select(level);$('play').focus()}
function begin(){
 if(blocked)return;stop();audio();show('play');beat=60/[96,112,124][level];notes=chart();step=-8;start=ac.currentTime+4*beat+.08;
 score=combo=longest=perfect=good=0;feedback=-10;offset=0;lastTap.fill(-99);moves.fill(-99);stats();tick()
}
function stats(){$('score').textContent=score.toLocaleString('en-US');$('streak').textContent=combo}
function flash(msg,color,t){feedback=t;$('call').textContent=msg;$('call').style.color=color;$('call').animate([{scale:'1.13'},{scale:'1'}],{duration:130});stats()}
function hit(i){
 if(mode!=='play')return;
 let t=ac.currentTime-start;if(t-lastTap[i]<.105)return;
 lastTap[i]=t;
 let n=notes.filter(x=>!x.done&&x.i===i&&Math.abs(t-x.t)<=hitWindow[level])
  .sort((a,b)=>Math.abs(t-a.t)-Math.abs(t-b.t))[0];
 let lane=lanes[i];lane.classList.add('lit');clearTimeout(lane.timer);lane.timer=setTimeout(()=>lane.classList.remove('lit'),130);
 if(!n){if(t< -hitWindow[level])return;combo=0;flash('Off beat','#ff97ae',t);return}
 moves[i]=t;n.done=true;n.el?.remove();let great=Math.abs(t-n.t)<perfectWindow[level];if(great)perfect++;else good++;
 longest=Math.max(longest,++combo);score+=(great?100:55)*Math.min(4,1+Math.floor(combo/8));
 voice(ac.currentTime,hz([74,77,81][i]),.135,.16);
 flash(combo%8===0?'×'+Math.min(4,1+Math.floor(combo/8))+' GROOVE!':great?'Perfect!':'Good!',colors[i],t);
 lane.querySelector('.pad').animate([{boxShadow:'0 0 42px 12px '+colors[i]},{boxShadow:'0 0 5px '+colors[i]}],{duration:240})
}
function tick(){
 if(mode!=='play')return;
 const t=ac.currentTime-start,travel=beat*3,end=64*beat;
 dance(t,beat);
 while(step<128&&step*beat/2<t+.115){if(step*beat/2>=t-.04)music(step,start+step*beat/2);step++}
 for(let n of notes){
 if(n.done||n.t-t>travel)continue;
 if(t-n.t>hitWindow[level]){n.done=true;n.el?.remove();combo=0;flash('Miss','#ff97ae',t);continue}
 if(!n.el){n.el=document.createElement('div');n.el.className='note';n.el.innerHTML=arrow;lanes[n.i].append(n.el)}
 const ratio=Math.max(-.10,(n.t-t)/travel);n.el.style.top=(77-77*ratio)+'%';n.el.style.opacity=Math.min(1,(1-ratio)*7)
 }
 if(t< -hitWindow[level] && feedback< -1){$('call').style.color='#fff2ba';$('call').textContent=t< -3*beat?'GET READY':Math.ceil(-t/beat)}
 else if(t-feedback>.38)$('call').textContent='';
 $('bar').style.width=Math.max(0,t/end*100)+'%';
 if(t>=end){finish();return}frame=requestAnimationFrame(tick)
}
function pause(){if(mode!=='play')return;elapsed=ac.currentTime-start;cancelAnimationFrame(frame);bus.disconnect();dialog('paused','Paused','Your streak is safe.','RESUME',resume)}
function resume(){if(blocked)return;audio();start=ac.currentTime-elapsed;step=Math.ceil(elapsed*2/beat);show('play');tick()}
function finish(){
 const best=score>bests[level],pct=Math.round(100*(perfect+good)/notes.length);
 if(best){bests[level]=score;try{const data=JSON.stringify(bests);if(yt){if(canSave)yt.game.saveData(data).catch(()=>{})}else localStorage.setItem('crewBest',data)}catch{}}
 dialog('end',pct===100?'Flawless!':pct>=80?'Disco Star!':pct>=50?'In the Groove!':'One More Spin?',(best?'NEW BEST':'SCORE')+'<strong>'+score.toLocaleString('en-US')+'</strong>'+pct+'% hit · '+longest+' best streak<br>'+perfect+' perfect · '+good+' good · '+(notes.length-perfect-good)+' missed','PLAY AGAIN',begin)
}
$('play').onclick=begin;$('pause').onclick=pause;$('back').onclick=home;
$('help').onclick=()=>dialog('help','How to Play','<span class="demo">'+['←','↑','→'].map((s,i)=>'<span style="color:'+colors[i]+'">'+s+'</span>').join('')+'</span>Tap the matching lane when the falling arrow lands inside its ring.<br><br>Use A / S / D or ← / ↑ / → on a keyboard.<br>Every 8 hits raises your multiplier, up to 4×.','PLAY',begin);
document.addEventListener('keydown',e=>{if(e.repeat||blocked||!$('loading').hidden)return;let i=['ArrowLeft','ArrowUp','ArrowRight'].indexOf(e.key);if(i<0)i=keys.indexOf(e.key.toUpperCase());if(i>=0&&mode==='play'){e.preventDefault();hit(i)}else if(e.key==='Escape'||e.key===' '&&mode==='play'){e.preventDefault();if(mode==='play')pause();else if(mode==='paused')resume();else home()}});
if(yt){yt.system.onAudioEnabledChange(x=>{allowed=x;volume()});yt.system.onPause(()=>{blocked=true;pause();ac?.suspend();document.querySelector("main").inert=true;document.getAnimations().forEach(a=>a.pause())});yt.system.onResume(()=>{blocked=false;document.querySelector("main").inert=false;document.getAnimations().forEach(a=>a.play())})}
else{window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})}
(async()=>{
 try{const raw=yt?await yt.game.loadData():localStorage.getItem('crewBest');canSave=true;let a=JSON.parse(raw||'null');if(Array.isArray(a)&&a.length===3&&a.every(Number.isSafeInteger))bests=a}catch{}
 select(1);volume();await Promise.allSettled([$('heads').decode(),$('art').decode(),document.fonts.ready]);$('loading').hidden=true;yt?.game.gameReady()
})();
