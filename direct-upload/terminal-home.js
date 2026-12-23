const classicSections = new Set(['site-favicon', 'home', 'motion', 'resume', 'content', 'art', 'channel', 'onair', 'line', 'listen', 'enlarge', 'journey', 'total', 'hint', 'queue', 'works', 'keyword', 'match-count', 'results', 'clear-tools', 'pick', 'folio', 'empty', 'work-1', 'work-2', 'work-3', 'work-4', 'work-5', 'work-6', 'notes', 'notes-title', 'note-status', 'note-list', 'note-more', 'about', 'about-title', 'concept', 'linear-project-image', 'linear-project-title', 'linear-project-description', 'linear-project-link', 'soundscape', 'soundscape-title', 'sound-title', 'sound-status', 'sound-mode', 'sound-volume-out', 'sound-volume', 'sound-auto', 'music', 'music-status', 'music-list', 'faq', 'contact', 'contact-title', 'copy-email', 'copy-status', 'mutual-links-title', 'note-reader', 'note-reader-close', 'note-reader-title', 'note-reader-body', 'note-reader-notice', 'note-reader-source', 'sound-dock-name', 'sound-play', 'sound-mute', 'view-data', 'viewer', 'caption', 'dismiss', 'canvas', 'view-image', 'legend', 'frame-num', 'scale', 'factor', 'to-work', 'mark-status']);
if(classicSections.has(location.hash.slice(1))) location.replace('/classic.html'+location.hash);
else {

const scenes=[
['Echo Sounder','#9df9ad','split','A sonar sweep picks out underwater echoes.','sonar --sweep'],
['Orbit Plotter','#ffc68b','reverse','Three satellites trace intersecting orbits.','orbit --project'],
['Wire Ridge','#a7d2ff','banner','A wireframe mountain range rolls toward you.','terrain --fly'],
['Night Garden','#c9e2a3','files','Fireflies blink above swaying grass.','garden --night'],
['Phase Scope','#83eee3','reverse','Two frequencies trace loops of light.','scope --xy'],
['Midnight DOS','#e7dfa6','files','A DOS cursor steps through the project directory.','dir /w'],
['Gravity Well','#dfb6ff','split','A bright disk turns around a dark center.','lens --trace'],
['Rain Buffer','#83e69c','banner','Columns of code fall at different speeds.','stream --decode'],
['Tide Pool','#a6ddee','reverse','Three sets of ripples cross the water.','water --ripple'],
['Pixel Walker','#ffbdac','files','A pixel cat pads past the streetlights.','walk --loop'],
['Solid State','#d0d9ff','split','Eight vertices turn in three dimensions.','mesh --rotate'],
['Paper Tape','#f6d397','banner','Punched tape carries a message across the screen.','tty --feed']
];
const params = new URLSearchParams(location.search);
const inFrame = window.parent !== window;
const embedded = params.get('embed') === '1' || (inFrame && ['about:', 'data:'].includes(location.protocol));
const preview = ['file:', 'about:', 'data:'].includes(location.protocol) ||
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
const requestedShow = params.get('run') || document.documentElement.dataset.run;
const works = [
 ['Companion Walk Prompts','https://character.sanpo.enadorry.dev/'],
 ['Character Prompts','https://character.prompt.enadorry.dev/'],
 ['Underwater Robot','https://enadorry.dev/h2orobot.html'],
 ['Interactive Experiments','https://enadorry.dev/interactive.html'],
 ['Character Garden','https://enadorry.dev/companions.html'],
 ['Local AI','https://enadorry.dev/local-ai.html'],
 ['Sound Garden','https://enadorry.dev/sound-apps/water/index.html'],
 ['Journal','https://note.com/enadorry'],
 ['Wavecue','https://github.com/enadorry/Wavecue'],
 ['Chemistry Pairs','https://github.com/enadorry/chemistry-Nervous_breakdown'],
 ['Infinite Focus','https://github.com/enadorry/InfiniteFocus'],
 ['Mutual Links','/#links']
];
const $=s=>document.querySelector(s), num=i=>String(i+1).padStart(2,'0'),tau=Math.PI*2;
function art(id,t,w=80,h=25){
 const rows=Array.from({length:h},()=>Array(w).fill(' '));
 function put(x,y,c){x=Math.round(x);y=Math.round(y);if(rows[y]&&x>=0&&x<w)rows[y][x]=c}
 function dot(x,y,c){put((x+1)*.5*(w-1),(y+1)*.5*(h-1),c)}
 function word(x,y,s){[...s].forEach((c,i)=>put(x+i,y,c))}
 function line(a,b,c){const n=Math.ceil(Math.max(Math.abs(a[0]-b[0])*w,Math.abs(a[1]-b[1])*h));for(let k=0;k<=n;k++){const f=k/(n||1);dot(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,c)}}
 const {sin,cos,hypot,atan2,abs,floor}=Math;
 const hash=(x,y)=>{const v=sin(x*127.1+y*311.7)*43758.5453;return v-floor(v)};
 if([0,2,7,8,11].includes(id))for(let j=0;j<h;j++)for(let i=0;i<w;i++){let x=2*i/(w-1)-1,y=2*j/(h-1)-1,c=' ';
 if(id===0){let r=hypot(x*1.6,y),a=(t-atan2(y,x*1.6)+tau*100)%tau;if(r<.96){if(abs(r*4-Math.round(r*4))<.065)c=':';if(a<.53)c=a<.09?'#':a<.25?'+':'.';if(abs(x)<.01||abs(y)<.015)c='·';if(hash(i,j)>.981)c='o'}}
 if(id===2){let z=(y+.72)*.59;if(z>0){let u=x/z,v=1/z+t*.35,dy=.12*sin(u*1.4+v);if(abs(sin((v+dy)*9))<.21)c='-';if(abs(sin(u*6))<.18)c='/';if(c!==' '&&z>.65)c='#'}else if(hash(i,j)>.982)c='.'}
 if(id===7){let k=floor(t*(3+hash(i,2)*8)),p=(j-k+100000+floor(hash(i,4)*33))%32;if(p<13&&i%2===0)c=p===12?'@':p<3?'.':'0123456789ABCDEF'[floor(hash(i,j-k)*16)]}
 if(id===8){let s=sin(hypot(x+.55,y*.55)*20-t*1.6)+sin(hypot(x-.5,y*.65-.25)*17-t*1.4)+sin(hypot(x,y*.5+.35)*15-t);c='   ..:-=+*#'[Math.min(10,floor((s+3)*1.82))]}
 if(id===11){let band=floor((j-2)/3),p=i+floor(t*4),n=floor(p/3);if(j===1||j===h-2)c=p%3?'─':'+';else if(band>=0&&band<7&&(j-2)%3===1&&p%3===1)c=('enadorry.dev / portfolio  '.charCodeAt(n%25)>>band)&1?'O':'.'}
 put(i,j,c)}
 if(id===1||id===4||id===6){let count=id===6?13:3;for(let b=0;b<count;b++)for(let k=0;k<290;k++){let a=k*tau/290,x,y,c;if(id===1){let u=.76*cos(a),v=.24*sin(a),q=b*1.04+t*.09;x=u*cos(q)-v*sin(q);y=(u*sin(q)+v*cos(q))*1.15;c=abs(k-(t*22+b*77)%290)<4?'@':'.'}else if(id===4){x=.86*sin(3*a+t*.34+b*.055);y=.83*sin(2*a+b*.075);c='.+#'[b]}else{let r=.37+b*.041+.024*sin(a*3+t+b);x=r*cos(a);y=r*sin(a)*.45+x*.32-.32*Math.exp(-24*x*x)*(sin(a)<0?1:0);c='.:+*@'[floor((sin(a*2-t+b*.5)+1)*1.99)]}dot(x,y,c)}}
 if(id===3){for(let k=0;k<55;k++){let x=hash(k,2)*w,b=3+hash(k,4)*h*.55;for(let s=0;s<b;s++)put(x+sin(t+k)*s*s*.018,h-1-s,s>b-2?'*':s>b/2?'/':'|')}for(let k=0;k<14;k++)dot(sin(k*13+t*.1),-.55+.32*sin(k+t*.5),sin(k+t)>0?'*':'.')}
 if(id===5){const names=['ROBOTICS','INTERACTION','COMPANIONS','LOCAL_AI','SOUNDSCAPE','JOURNAL'];word(2,1,'A:'+String.fromCharCode(92)+'PORTFOLIO');names.forEach((s,i)=>{const y=3+i*Math.max(1,floor((h-4)/6));word(2,y,i===floor(t)%6?'[>]':'[ ]');word(7,y,s);word(w-7,y,'<DIR>')})}
 if(id===9){for(let i=0;i<w;i++)put(i,h-3,'=');for(let k=0;k<3;k++){let x=floor((k+.35)*w/3);word(x-2,3,'[o]');for(let y=4;y<h-3;y++)put(x-1,y,'|')}let x=floor(t*5)%(w+12)-10;word(x,h-7,' /|_/|');word(x,h-6,'( o.o )___~');word(x,h-5,' > ^ <    )');word(x,h-4,floor(t*4)%2?'  / /  / /':'  | |  | |')}
 if(id===10){let pts=Array.from({length:8},(_,i)=>{let a=i&1?1:-1,b=i&2?1:-1,c=i&4?1:-1,q=t*.42,r=t*.25,u=a*cos(q)-c*sin(q),v=a*sin(q)+c*cos(q);return [u*.51,(b*cos(r)-v*sin(r))*.51]});pts.forEach((p,i)=>{for(let bit of [1,2,4])if(!(i&bit))line(p,pts[i|bit],'.');});pts.forEach(p=>dot(...p,'@'))}
 return rows.map(r=>r.join('')).join('\n')
}
let active=0,time=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const dialog=$('dialog'),sel=$('#choose');
scenes.forEach(([name,color,layout,desc],i)=>{sel.add(new Option(num(i)+' '+name,i));let b=document.createElement('button');b.className='tile';b.innerHTML='<pre aria-hidden="true"></pre><strong></strong><small></small>';b.querySelector('pre').textContent=art(i,3,44,14);b.style.color=color;b.querySelector('strong').textContent=num(i)+' / '+name;b.querySelector('small').textContent=desc;b.onclick=()=>{select(i);dialog.close()};$('.grid').append(b)});
function returnToPortfolio(hash = '') {
 if (embedded && inFrame) {
  const message = {type:'enadorry-close'};
  if (hash === '#links') message.hash = hash;
  parent.postMessage(message, '*');
 } else {
  location.assign('/' + hash);
 }
}
if (embedded) {
 document.documentElement.setAttribute('data-embedded','');
 // Keep the prompt visible when the portfolio opens a short terminal window.
 $('.board').before($('.console'));
 if (inFrame) {
  $('#home-link').onclick = event => {
   event.preventDefault();
   returnToPortfolio();
  };
  for (const link of document.querySelectorAll('footer a, #visits a')) {
   if (link.getAttribute('href').startsWith('/') && ['file:', 'about:', 'data:'].includes(location.protocol)) {
    link.href = 'https://enadorry.dev' + link.getAttribute('href');
   }
   link.target = '_blank';
   link.relList.add('noopener');
  }
  document.addEventListener('keydown', event => {
   if (event.key === 'Escape' && !dialog.open && !$('.ascii-show') && !event.defaultPrevented) {
    event.preventDefault();
    returnToPortfolio();
   }
  });
 }
}
function projectLink(name, url) {
 const a = document.createElement('a');
 a.href = url;
 a.textContent = name + '\u00a0↗';
 if (url === '/#links') {
  if (embedded && inFrame) {
   a.onclick = event => {
    event.preventDefault();
    returnToPortfolio('#links');
   };
  }
 } else {
  a.target = '_blank';
  a.rel = 'noopener';
 }
 return a;
}
works.forEach(([name,url], i) => {
 const link = projectLink(name,url);
 const number = document.createElement('span');
 number.textContent = num(i);
 link.prepend(number);
 if (i < 2) {
  const host = document.createElement('small');
  host.className = 'host';
  host.textContent = new URL(url).hostname;
  link.append(host);
 }
 $('.index').append(link);
});
function draw(){let w=80;const width=$('figure').clientWidth;$('#screen').style.fontSize=Math.min(17,width/(w*.608))+'px';$('#screen').textContent=art(active,time,w,25);const str='$ '+scenes[active][4];$('#log').textContent=str.slice(0,paused?str.length:Math.min(str.length,1+floorPhase()))+' ▋'}
function floorPhase(){return Math.floor((time%8)*12)}
function select(i){clearTimeout(packageTimer);active=i;time=2;sel.value=i;let [name,color,layout,desc,command]=scenes[i];document.body.className=layout;document.body.style.setProperty('--ink',color);document.body.style.setProperty('--dim',color+'55');$('#path').textContent='~/portfolio / '+name.toLowerCase().replaceAll(' ','-');$('#channel').textContent='TTY '+num(i)+' / 12';$('#prompt').textContent='$ whoami';$('#caption').textContent=name+'  /  '+desc;$('#cmd').value='';$('#out').textContent='';document.querySelectorAll('.tile').forEach((b,j)=>b.setAttribute('aria-current',i===j));if(!embedded)location.hash='tty-'+num(i);draw()}
function fromHash() {
 const number = Number(/^#tty-(\d+)$/.exec(location.hash)?.[1] || document.documentElement.dataset.theme);
 return Number.isInteger(number) && number >= 1 && number <= scenes.length ? number-1 : 0;
}
function motion(){ $('#motion').textContent=paused?'▶ Play':'Ⅱ Pause'}motion();
$('#motion').onclick=()=>{paused=!paused;motion();draw()};sel.onchange=()=>select(+sel.value);$('#catalog').onclick=()=>dialog.showModal();$('#close').onclick=()=>dialog.close();onhashchange=()=>{if(classicSections.has(location.hash.slice(1))){location.replace('/classic.html'+location.hash);return}if(fromHash()!==active)select(fromHash())};onresize=draw;

let packageTimer;
const glyphs = [
 {
  "key": "drone",
  "title": "H2O / Survey vehicle",
  "lines": "        __       __\n     __/[]\\_____/[]\\__\n    / .--------------. \\\n   [==| (O)  []  (O) |==]\n    \\ '------++------' /\n     '--.____||____.--'\n       /_/        \\_\\\n  ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~"
 },
 {
  "key": "cat",
  "title": "Companion / Night shift",
  "lines": "         /\\_____/\\\n        /  o   o  \\\n       ( ==  ^  == )\n        )    Y    (    _\n       /|         |\\  / )\n      (_|__|___|__|_)/ /\n         '-------'---'"
 },
 {
  "key": "cassette",
  "title": "Audio / Field recordings",
  "lines": "    .--------------------.\n    | FIELD RECORDINGS A |\n    |  .--------------.  |\n    | ( (@)========(@) ) |\n    |  '--------------'  |\n    |    / []    [] \\    |\n    '---/____________\\---'"
 },
 {
  "key": "dish",
  "title": "Radio / Downlink",
  "lines": "     .       *       .\n              .-o\n       \\     / /\n        \\   / /\n         \\ / /\n          V /___\n           \\___/\n            /|\\\n        ___/_|_\\___"
 },
 {
  "key": "disk",
  "title": "Archive / Boot volume",
  "lines": "      .----------------.\n      |  | .------. |  |\n      |  | |      | |  |\n      |  '--'-----'-'  |\n      |  .----------.  |\n      |  | ENADORRY |  |\n      |  |__________|[]|\n      '----------------'"
 },
 {
  "key": "bot",
  "title": "Local AI / Listener",
  "lines": "             .-o\n             |\n        .----'----.\n     []-|  o   o  |-[]\n        |  .___.  |\n        '----+----'\n       /| [:::]   |\\\n      (_|_________|_)\n         |_|   |_|"
 },
 {
  "key": "sprout",
  "title": "Garden / Seedling",
  "lines": "           .-----.\n    .---. /   .-'\n     '--.V .-'\n         |/\n      .--+---.\n      |      |\n       \\    /\n        '--'"
 },
 {
  "key": "terminal",
  "title": "Console / Login",
  "lines": "      ____________________\n     |  enadorry.dev      |\n     |                    |\n     |    > hello, world! |\n     |____________________|\n            |____|\n         ___/____\\___"
 }
];
function showGlyph(key) {
 const glyph = glyphs.find(entry => entry.key === key);
 const out = $('#out');
 out.replaceChildren();
 if (glyph) {
  const drawing = document.createElement('pre');
  drawing.className = 'stamp';
  drawing.textContent = glyph.lines;
  out.append(glyph.title, drawing);
  return;
 }
 out.append(key ? 'Drawing not found. Choose a print:' : 'ASCII print archive');
 const shelf = document.createElement('div');
 shelf.className = 'shelf';
 for (const item of glyphs) {
  const card = document.createElement('button');
  const sketch = document.createElement('pre');
  sketch.textContent = item.lines;
  sketch.setAttribute('aria-hidden','true');
  card.append(sketch, '$ ascii ' + item.key);
  card.onclick = () => showGlyph(item.key);
  shelf.append(card);
 }
 out.append(shelf);
}
const packages = ['tty-core','glyph-cache','h2o-firmware','sonar-driver','robot-control','garden-seeds','sprite-atlas','companion-walk','character-prompts','audio-engine','field-tapes','water-synth','local-ai','journal-index','orbit-plotter','enadorry-desktop'];
const sizes = packages.map((_,i) => 96 + (i*421)%1800);
const total = sizes.reduce((a,b)=>a+b,0);
function showPackage() {
 const output = $('#out');
 output.innerHTML = '<section class="installer"><div class="installhead"><strong>APT / enadorry</strong><button type="button">Skip to finish ↵</button></div><div class="installbody"><div><div class="readout"></div><progress max="100" value="0" aria-label="Installation progress"></progress><pre class="feed" aria-hidden="true"></pre></div><div class="proof"><pre aria-hidden="true"></pre><small></small></div></div></section>';
 const panel = output.firstChild, readout = panel.querySelector('.readout'), feed = panel.querySelector('.feed');
 const progress = panel.querySelector('progress'), proof = panel.querySelector('.proof pre'), caption = panel.querySelector('.proof small');
 const skip = panel.querySelector('button');
 const phases = ['FETCH','VERIFY','UNPACK','CONFIGURE'];
 const messages = packages.map((p,i)=>'Get:'+ (i+1)+'  repo.enadorry.dev  '+p+'  ['+sizes[i]+' KiB]');
 const events = ['Reading package lists... Done','Resolving dependencies... 16 new packages.'];
 let step = 0;
 function render() {
  if(paused) step = packages.length*phases.length;
  const done = step === packages.length*phases.length;
  const phase = Math.min(3,Math.floor(step/packages.length)), index = step%packages.length;
  const percent = Math.round(step*100/(packages.length*phases.length));
  const downloaded = phase ? total : sizes.slice(0,index+1).reduce((a,b)=>a+b,0);
  const glyph = glyphs[done ? glyphs.length-1 : Math.floor(step/8)];
  proof.textContent = glyph.lines;
  caption.textContent = glyph.title;
  progress.value = percent;
  readout.textContent = (done?'READY':phases[phase])+'  /  '+percent+'%  /  '+(downloaded/1024).toFixed(1)+' MiB';
  if(!done) events.push([messages[index],'Checksum OK    '+packages[index],'Unpacking      '+packages[index]+'.deb','Setting up     '+packages[index]][phase]);
  else events.push('16 packages installed. Starting enadorry...','Welcome back, guest.');
  feed.textContent = events.slice(-6).join('\n');
  if(!done){step++;packageTimer=setTimeout(render,145);return}
  skip.remove();
  const links=document.createElement('div');
  links.className='modules';
  for (const [name,url] of works) links.append(projectLink(name,url));
  output.append(links);
  const archive=document.createElement('button');
  archive.textContent='$ ascii  /  Open print archive';
  archive.onclick=()=>showGlyph('');
  output.append(archive);
 }
 skip.onclick=()=>{clearTimeout(packageTimer);step=packages.length*phases.length;render()};
 render();
 panel.scrollIntoView({block:'nearest'});
}
$('.shell').onsubmit = event => {
 event.preventDefault();
 const input = $('#cmd');
 const command = input.value.trim().toLowerCase().replace(/\s+/g,' ');
 if (!command) return;
 clearTimeout(packageTimer);
 input.value = '';
 if (/^(?:sudo )?apt (?:install )?enadorry$/.test(command)) {
  showPackage();
  return;
 }
 if(command==='ascii' || command.startsWith('ascii ')){showGlyph(command.slice(5).trim());return}
 if(command==='visits'){
  $('#out').textContent='';
  $('#visits').focus();
  return;
 }
 if (command === 'home') { returnToPortfolio(); return; }
 if (command === 'sl' || asciiShows.run(command,$('#out'),input,()=>paused)) {
  if (command === 'sl') runSteamLocomotive($('#out'),()=>paused);
  $('#out').scrollIntoView({block:'nearest'});
  return;
 }
 const replies = new Map([
  ['help',asciiShows.help+'sl                 steam locomotive\nls                 list projects\nwhoami             show profile\nvisits             show site visit counter\nsudo apt enadorry   unpack the portfolio\nascii              browse the print archive\nascii cat          print the night-shift cat\nhome               return to portfolio\nclear              clear output'],
  ['ls',works.map(([name],i)=>num(i)+'  '+name).join('\n')],
  ['whoami','enadorry / egawa shuuhei\nI build things that spark my curiosity.'],
  ['clear','']
 ]);
 $('#out').textContent = replies.get(command) ?? 'Command not found. Type help to see available commands.';
};
const digitShapes = [
 [' _ ','| |','|_|'], ['   ','  |','  |'], [' _ ',' _|','|_ '],
 [' _ ',' _|',' _|'], ['   ','|_|','  |'], [' _ ','|_ ',' _|'],
 [' _ ','|_ ','|_|'], [' _ ','  |','  |'], [' _ ','|_|','|_|'],
 [' _ ','|_|',' _|']
];
function displayVisits(record) {
 if (record?.name !== 'Enadorry' || !Number.isSafeInteger(record.num) || record.num < 0) return false;
 const display = $('#digits');
 const digits = Array.from(String(record.num).padStart(7,'0'), digit => digitShapes[Number(digit)]);
 display.textContent = [0,1,2].map(row => digits.map(shape => shape[row]).join(' ')).join('\n');
 display.parentElement.setAttribute('aria-label', record.num + ' total visits. View counter statistics');
 $('#counter-state').hidden = true;
 display.parentElement.hidden = false;
 display.hidden = false;
 return true;
}
async function loadVisits() {
 const status = $('#counter-state');
 if (embedded || preview) {
  status.textContent = 'preview / counter paused';
  if (embedded && inFrame) {
   window.addEventListener('message', event => {
    if (event.source !== parent || event.origin !== window.origin || event.data?.type !== 'enadorry-visits') return;
    displayVisits(event.data);
   });
  }
  return;
 }
 try {
  const response = await fetch('https://count.getloli.com/record/@Enadorry', {
   cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(12000)
  });
  if (!response.ok || !displayVisits(await response.json())) throw new Error('Counter unavailable');
 } catch {
  status.textContent = 'counter offline';
 }
}
loadVisits();
const narrowCommand = matchMedia('(max-width: 520px)');
function commandHint() { $('#cmd').placeholder = narrowCommand.matches ? 'Try: help' : 'Try: sudo apt enadorry'; }
commandHint();
narrowCommand.addEventListener('change', commandHint);
select(fromHash());
setInterval(()=>{if(!paused&&!document.hidden&&!dialog.open){time+=.1;draw()}},100);
if (embedded && matchMedia('(hover: hover) and (pointer: fine)').matches) {
 $('#cmd').focus({preventScroll:true});
}
if (requestedShow === 'sl') {
 requestAnimationFrame(() => {
  if ($('#out').childNodes.length || $('#cmd').value) return;
  runSteamLocomotive($('#out'), () => paused);
  $('#out').scrollIntoView({block:'nearest'});
 });
}
}
