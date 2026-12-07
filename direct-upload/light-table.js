(() => {
  const viewer = document.querySelector('#viewer');
  const works = JSON.parse(document.querySelector('#view-data').textContent);
  const caption = viewer.querySelector('#caption');
  const image = viewer.querySelector('#view-image');
  const canvas = viewer.querySelector('#canvas');
  const number = viewer.querySelector('#frame-num');
  const slider = viewer.querySelector('#scale');
  const factor = viewer.querySelector('#factor');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new WeakMap();
  let selected = 0;
  let opener;

  function spring(node, shape, stiffness = 280, damping = 22, delay = 0) {
    if (reduced.matches || document.documentElement.hasAttribute('data-still')) return;
    animations.get(node)?.cancel();
    let x = 1, velocity = 0;
    const frames = [];
    for (let i = 0; i < 45; i++) {
      frames.push({transform: shape(x)});
      velocity += (-stiffness*x - damping*velocity)/60;
      x += velocity/60;
    }
    frames.push({transform:shape(0)});
    animations.set(node,node.animate(frames,{duration:750,delay}));
  }

  function setScale(value, animate = true) {
    const direction = Math.sign(value - Number(canvas.style.getPropertyValue('--zoom') || 1));
    const centerX = (canvas.scrollLeft + canvas.clientWidth/2) / Math.max(1,canvas.scrollWidth);
    const centerY = (canvas.scrollTop + canvas.clientHeight/2) / Math.max(1,canvas.scrollHeight);
    slider.value = value;
    factor.value = value + '×';
    canvas.style.setProperty('--zoom',value);
    if (animate) canvas.scrollTo(centerX*canvas.scrollWidth - canvas.clientWidth/2, centerY*canvas.scrollHeight - canvas.clientHeight/2);
    if (animate) spring(factor,x=>'rotate('+direction*x*12+'deg) scale('+(1+.12*x)+')');
  }

  function show(index) {
    const direction = Math.sign(index - selected);
    selected = (index + works.length) % works.length;
    const work = works[selected];
    caption.setAttribute('aria-label',work.name);
    const letters = Array.from(work.name, character => {
      const letter = document.createElement('span');
      letter.className = 'rolling-letter';
      letter.setAttribute('aria-hidden','true');
      letter.textContent = character;
      return letter;
    });
    caption.replaceChildren(...letters);
    image.src = work.image;
    image.alt = work.alt || work.name+'の図版';
    viewer.querySelector('#legend').textContent = work.caption;
    number.value = (selected+1)+' / '+works.length;
    viewer.querySelector('#to-work').href = '/index.html#work-'+(selected+1);
    setScale(1,false);
    canvas.scrollTo(0,0);
    letters.forEach((letter,i)=>spring(letter,x=>'translateY('+x*12+'px) rotateX('+x*-32+'deg)',280,22,i*18));
    spring(number,x=>'translateY('+direction*x*12+'px)');
  }

  function openViewer(index, button) {
    opener = button;
    viewer.showModal();
    show(index);
    spring(viewer,x=>'scale('+(1-.075*x)+') translateY('+x*14+'px)',260,24);
  }
  document.querySelectorAll('[data-view]').forEach(button=>{
    button.addEventListener('click',()=>openViewer(Number(button.dataset.view),button));
  });
  viewer.querySelectorAll('[data-flip]').forEach(button=>{
    button.addEventListener('click',()=>show(selected + Number(button.dataset.flip)));
  });
  viewer.querySelector('#dismiss').addEventListener('click',()=>viewer.close());
  viewer.querySelector('#to-work').addEventListener('click',()=> {
    viewer.close();
    const work = document.getElementById('work-'+(selected+1));
    if (work) {
      const details = work.querySelector('details');
      details.open = true;
      opener = details.querySelector('summary');
    }
  });
  viewer.addEventListener('close',()=>{if(opener?.isConnected) opener.focus({preventScroll:true});});
  slider.addEventListener('input',()=>setScale(Number(slider.value)));
  document.addEventListener('keydown',event=>{
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.target.closest('input,select,textarea,[contenteditable="true"]')) return;
    if (!viewer.open) {
      if (event.shiftKey && event.key.toLowerCase()==='g' && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        const station = document.querySelector('[data-station][aria-pressed="true"]');
        openViewer(Number(station?.dataset.station || 0),document.activeElement);
      }
      return;
    }
    if (event.target === canvas && Number(slider.value)>1) return;
    if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
      event.preventDefault();
      show(selected + (event.key==='ArrowRight'?1:-1));
    }
  });
  for(const link of document.querySelectorAll('.rail a')){
    const name=link.textContent;
    link.setAttribute('aria-label',name);
    const letters=Array.from(name,c=>{const s=document.createElement('span');s.setAttribute('aria-hidden','true');s.textContent=c;return s;});
    link.replaceChildren(...letters);
    const roll=()=>letters.forEach((s,i)=>spring(s,x=>'rotateX('+x*-80+'deg)',280,22,i*28));
    link.addEventListener('focus',roll);
    link.addEventListener('pointerenter',roll);
  }
  const status = document.querySelector('#copy-status');
  if(status) new MutationObserver(()=>{
    if(status.textContent==='コピーしました') spring(document.querySelector('#copy-email'),x=>'scale('+(1-.12*x)+') rotate('+x*-4+'deg)',260,20);
  }).observe(status,{childList:true});
})();
