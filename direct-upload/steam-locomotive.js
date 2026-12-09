function runSteamLocomotive(output, motionPaused) {
 const track = document.createElement('div');
 track.className = 'sl-track';
 track.setAttribute('role','img');
 track.setAttribute('aria-label','A steam locomotive crosses the terminal.');
 const train = document.createElement('pre');
 train.setAttribute('aria-hidden','true');
 const engine = [
  '              (  )        (   )',
  '          ( )      (  )',
  '         __        _________',
  '        |  |  ____| []   [] |     ____________',
  '     ___|  |_|____|         |____|   COAL     |',
  '    /___|_________|_________|    |____________|',
  '   /___/ (O)==(O)==(O)  (o)       (o)    (o)'
 ];
 train.textContent = engine.join('\n');
 track.append(train);
 output.replaceChildren(track);
 if (motionPaused()) return;
 const pass = train.animate([
  {transform:'translateX('+track.clientWidth+'px)'},
  {transform:'translateX(-100%)'}
 ], {duration:6200,easing:'linear'});
 const wheels = setInterval(()=>{
  if (!track.isConnected || motionPaused()) {
   clearInterval(wheels);
   pass.cancel();
   return;
  }
  const alternate = Math.floor((pass.currentTime || 0)/160)%2;
  const frame = engine.slice();
  if (alternate) {
   frame[0]='                (   )       (  )';
   frame[1]='          (  )       ( )';
   frame[6]=frame[6].replaceAll('(O)==','(o)--').replace('(O)','(o)');
  }
  train.textContent=frame.join('\n');
 },160);
 pass.onfinish=()=>{
  clearInterval(wheels);
  if(track.isConnected)output.textContent='sl: arrived.';
 };
}
