(()=>{'use strict';const $=id=>document.getElementById(id);if(!$('sound-play'))return;
let mode='water',volume=.2,autoplay=true,muted=false,playing=false,busy=false,active=null;const engines={};
try{const s=JSON.parse(localStorage.getItem('enadorry-ambience-v1'));if(s){mode=['water','focus'].includes(s.mode)?s.mode:mode;volume=Number.isFinite(s.volume)?Math.max(0,Math.min(.6,s.volume)):volume;autoplay=s.autoplay!==false;muted=s.muted===true;}}catch{}
function save(){try{localStorage.setItem('enadorry-ambience-v1',JSON.stringify({mode,volume,autoplay,muted}));}catch{}}
function paint(message){document.body.classList.toggle('sound-is-playing',playing&&!muted&&volume>0);$('sound-play').textContent=playing?'停止 Ⅱ':'音を再生 ▷';$('sound-play').setAttribute('aria-pressed',String(playing));$('sound-play').disabled=busy;$('sound-mode').disabled=busy;$('sound-mode').value=mode;$('sound-volume').value=Math.round(volume*100);$('sound-volume-out').value=Math.round(volume*100)+'%';$('sound-auto').checked=autoplay;$('sound-mute').setAttribute('aria-pressed',String(muted));$('sound-mute').textContent=muted?'消音解除':'消音';$('sound-dock-name').textContent=mode==='water'?'水音の庭':'EVERFLOW';$('sound-title').textContent=mode==='water'?'水音の庭':'EVERFLOW';if(message)$('sound-status').textContent=message;}
function waterEngine(){const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('unsupported');const context=new C();let node,gain;const ready=context.audioWorklet?context.audioWorklet.addModule('/sound-apps/water/sound.js').then(()=>{node=new AudioWorkletNode(context,'garden-sound',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});gain=context.createGain();gain.gain.value=0;const limiter=context.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=5;node.connect(limiter).connect(gain).connect(context.destination);node.port.postMessage({type:'params',p:{water:.7,chime:.35,ice:.25,variation:.35,scene:3}});}):Promise.reject(Error('unsupported'));ready.catch(()=>{});context.addEventListener('statechange',()=>window.dispatchEvent(new CustomEvent('ambience-state',{detail:{kind:'water',state:context.state}})));
return {context,async start(v){const resumed=context.resume();await ready;await Promise.race([resumed,new Promise((_,reject)=>setTimeout(()=>reject(Error('blocked')),1500))]);if(context.state!=='running')throw Error('blocked');gain.gain.cancelScheduledValues(context.currentTime);gain.gain.setTargetAtTime(v,context.currentTime,.65);},async stop(){if(gain){gain.gain.cancelScheduledValues(context.currentTime);gain.gain.setTargetAtTime(0,context.currentTime,.04);}await new Promise(r=>setTimeout(r,180));await context.suspend();},volume(v){if(gain)gain.gain.setTargetAtTime(v,context.currentTime,.1);}};}
function getEngine(){if(!engines[mode])engines[mode]=mode==='water'?waterEngine():window.createFocusEngine();return engines[mode];}
let visit = 0;
async function start(){
  if(busy)return;
  const requestVisit=visit;
  busy=true;
  paint('音を準備しています…');
  try{
    active=getEngine();
    await active.start(muted?0:volume);
    if(requestVisit!==visit){await active.stop();return;}
    playing=true;
    paint(muted?'消音中':'再生中');
  }catch(e){
    playing=false;
    if(active)await active.stop().catch(()=>{});
    if(requestVisit===visit)paint(e.message==='blocked'?'音を流したくなったら、再生ボタンをどうぞ。':'音をうまく出せませんでした。再生ボタンでもう一度、試してみてください。');
  }finally{busy=false;paint();}
}
async function stop(){if(busy)return;busy=true;paint();try{if(active)await active.stop();}finally{playing=false;busy=false;paint('停止中');}}
$('sound-play').addEventListener('click',()=>playing?stop():start());
$('sound-mode').addEventListener('change',async e=>{if(busy)return;const next=e.target.value,requestVisit=visit;const was=playing;if(was)await stop();mode=next;save();paint('停止中');if(was&&requestVisit===visit)await start();});
$('sound-volume').addEventListener('input',e=>{volume=+e.target.value/100;if(playing)active?.volume(muted?0:volume);save();paint();});
$('sound-mute').addEventListener('click',()=>{muted=!muted;if(playing)active?.volume(muted?0:volume);save();paint(muted?'消音しています。':playing?'再生中 · 消音を解除しました。':'停止中です。');});
$('sound-auto').addEventListener('change',e=>{autoplay=e.target.checked;save();paint(autoplay?'次に来たときは、自動で音を流せるか試します。':'次に来たときは、音を止めておきます。');});
window.addEventListener('ambience-state',e=>{if(active===engines[e.detail.kind]&&playing&&e.detail.state!=='running'&&!busy){playing=false;paint('ブラウザが音を止めたようです。続けるときは、再生ボタンをどうぞ。');}});
window.addEventListener('pagehide',()=>{
  visit++;
  playing=false;
  for(const engine of Object.values(engines))engine.context.suspend().catch(()=>{});
  paint('停止中');
});
paint(autoplay?'音を準備しています…':'今は音を止めています。流したいときは、再生ボタンをどうぞ。');if(autoplay)start();
})();

