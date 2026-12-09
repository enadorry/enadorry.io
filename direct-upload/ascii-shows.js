const asciiShows = (() => {
 const width = 64, height = 21, circle = 2 * Math.PI;
 const wrap = (x, n) => ((x % n) + n) % n;
 const hash = n => wrap(Math.sin(n * 17.31 + 3.1) * 9157.17, 1);
 const shows = {
  cmatrix(plot, t) {
   const alphabet = '0135789ABCDEF$%+|:*';
   for (let x = 0; x < width; x++) {
    const head = Math.floor(t * (4 + 11 * hash(x)) + 40 * hash(x + 80));
    const length = 3 + Math.floor(hash(90 - x) * 11);
    for (let i = 0; i < length; i++) {
     const y = wrap(head - i, height + length);
     const glyph = alphabet[Math.floor(hash(x * 83 + head - i) * alphabet.length)];
     plot(x, y, i === 0 ? '@' : i > length * .7 ? '.' : glyph);
    }
   }
  },
  donut(plot, t) {
   const depth = new Float32Array(width * height);
   const ink = '.,:;=+*#%@';
   for (let a = 0; a < circle; a += .085) {
    for (let b = 0; b < circle; b += .12) {
     const r = 2 + Math.cos(b), x = r * Math.cos(a), y = r * Math.sin(a), z = Math.sin(b);
     const tilt = .65 + .5 * Math.sin(t * .65);
     const v = y * Math.cos(tilt) - z * Math.sin(tilt);
     const d = 1 / (6 - y * Math.sin(tilt) - z * Math.cos(tilt));
     const spin = t * .52;
     const col = Math.round(32 + 33 * d * (x * Math.cos(spin) - v * Math.sin(spin)));
     const row = Math.round(10 + 16 * d * (x * Math.sin(spin) + v * Math.cos(spin)));
     const index = row * width + col;
     if (d <= depth[index]) continue;
     depth[index] = d;
     const light = .5 + .28 * Math.cos(a + spin) * Math.cos(b) + .22 * Math.sin(b);
     plot(col, row, ink[Math.min(9,Math.floor(light * 10))]);
    }
   }
  },
  aquarium(plot,t,word) {
   for(let fish=0;fish<6;fish++) {
    const right = fish % 2 === 0, speed = (right ? 1 : -1) * (3 + hash(fish)*4);
    const x = wrap(t * speed + fish * 15, width + 10) - 8;
    const y = 3 + fish * 2 + Math.sin(t * .8 + fish);
    word(x,y,right ? '><(((o>' : '<o)))><');
    plot(x + (right ? 7 : -1),y - 1 - wrap(t + fish,4),'o');
   }
   for(let x=0;x<width;x++) {
    plot(x,height-1,'._:.'[x%4]);
    if(x%7===0) for(let k=1;k<=2+x%4;k++) plot(x+Math.sin(t+k*.55),height-1-k,k%2?'(':')');
   }
  },
  fireworks(plot,t) {
   for(let n=0;n<4;n++) {
    const cycle = t / 3.7 + n / 4, phase = wrap(cycle,1), seed=Math.floor(cycle)*13+n;
    const x=9+hash(seed)*46, y=4+hash(seed+8)*7;
    if(phase<.32){const row=height-(height-y)*phase/.32;plot(x,row,'^');plot(x,row+1,'|');continue}
    const age=(phase-.32)/.68;
    for(let j=0;j<28;j++){
     const angle=circle*j/28, radius=(1-Math.exp(-3*age))*(5+hash(seed+j)*3);
     plot(x+2*radius*Math.cos(angle),y+radius*Math.sin(angle)+6*age*age,age<.4?'*':age<.75?'+':'.');
    }
   }
  },
  starfield(plot,t) {
   for(let i=0;i<110;i++){
    const z=1-wrap(t*.28+hash(i),1),angle=circle*hash(i+210);
    const radius=(1-z)*3/(z+.08);
    plot(31+radius*2.35*Math.cos(angle),10+radius*Math.sin(angle),z>.6?'.':z>.27?'+':'*');
   }
  }
 };
 const help = 'cmatrix    digital rain\ndonut      spinning torus\naquarium   swimming fish\nfireworks  fireworks display\nstarfield  star flight\n';
 function run(command,output,input,motionPaused) {
  if(!Object.hasOwn(shows,command))return false;
  const stage=document.createElement('div'), screen=document.createElement('pre'),stop=document.createElement('button');
  stage.className='ascii-show';
  stage.setAttribute('aria-live','off');
  screen.setAttribute('aria-hidden','true');
  stop.textContent='Stop '+command+' [Esc]';
  stop.type='button';
  stage.append(screen,stop);
  output.replaceChildren(stage);
  function draw(t){
   const rows=Array.from({length:height},()=>Array(width).fill(' '));
   function plot(x,y,ch){x=Math.round(x);y=Math.round(y);if(rows[y]&&x>=0&&x<width)rows[y][x]=ch}
   function word(x,y,s){Array.from(s).forEach((ch,i)=>plot(x+i,y,ch))}
   shows[command](plot,t,word);
   screen.textContent=rows.map(row=>row.join('')).join('\n');
  }
  let time=1;
  draw(time);
  const timer=setInterval(()=>{
   if(!stage.isConnected){dispose();return}
   if(!document.hidden&&!motionPaused()){time+=.1;draw(time)}
  },100);
  function dispose(){clearInterval(timer);document.removeEventListener('keydown',key)}
  function finish(){dispose();if(stage.isConnected){output.replaceChildren();input.focus()}}
  function key(event){if(event.key==='Escape'&&!document.querySelector('dialog[open]'))finish()}
  stop.onclick=finish;
  document.addEventListener('keydown',key);
  return true;
 }
 return {help,run};
})();
