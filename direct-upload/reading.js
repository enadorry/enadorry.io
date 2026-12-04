(() => {
  const still = () => document.documentElement.hasAttribute('data-still') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const activeAnimations = new WeakMap();
  function spring(element, transform, stiffness = 280, damping = 22) {
    if (!element || still()) return;
    activeAnimations.get(element)?.cancel();
    let distance = 1, speed = 0;
    const frames = [];
    for (let i = 0; i < 48; i++) {
      frames.push({transform: transform(distance)});
      speed += (-stiffness * distance - damping * speed) / 60;
      distance += speed / 60;
    }
    frames.push({transform: transform(0)});
    activeAnimations.set(element, element.animate(frames, {duration:800}));
  }

  const key = 'enadorry-reading-bookmark';
  const resume = document.querySelector('#resume');
  const markButtons = [...document.querySelectorAll('[data-mark]')];
  const titles = new Map();
  const allowed = new Set(['/index.html','/companions.html','/local-ai.html','/interactive.html','/h2orobot.html','/underwater.html','/sound-apps/water/index.html','/sound-apps/focus/index.html']);
  // Cloudflare serves detail pages at extensionless URLs and apps at directory URLs.
  function pagePath(path) {
    if (path.endsWith('/')) return path + 'index.html';
    if (allowed.has(path + '.html')) return path + '.html';
    return path;
  }
  const here = pagePath(location.pathname);
  function address(button) {
    const work = button.closest('.essay');
    return work ? '/index.html#'+work.id : here;
  }
  for (const button of markButtons) {
    const title = button.closest('.essay')?.querySelector('h3') || document.querySelector('h1');
    titles.set(address(button),title.textContent);
  }
  let saved;
  function restore() {
    saved = null;
    try {
      const entry = JSON.parse(localStorage.getItem(key));
      if (entry && typeof entry.path === 'string' && typeof entry.title === 'string' &&
          /^\/[\w./-]+(?:#work-[1-6])?$/.test(entry.path)) {
        const [path, fragment] = entry.path.split('#');
        const canonical = pagePath(path);
        if (allowed.has(canonical)) saved = {title: entry.title, path: canonical + (fragment ? '#' + fragment : '')};
      }
    } catch {}
    paint();
  }
  function paint() {
    resume.hidden = !saved;
    if (saved) {resume.href=saved.path; resume.textContent='しおりを開く　'+saved.title;}
    for (const button of markButtons) {
      const selected = saved?.path===address(button);
      button.setAttribute('aria-pressed',String(selected));
      button.textContent = selected ? 'しおりを外す' : 'しおりを挟む';
    }
  }
  for (const button of markButtons) {
    button.addEventListener('click', () => {
      const path=address(button);
      saved=saved?.path===path ? null : {path,title:titles.get(path)};
      try { if(saved) localStorage.setItem(key,JSON.stringify(saved)); else localStorage.removeItem(key); } catch {}
      paint();
      document.querySelector('#mark-status').textContent=saved ? saved.title+'にしおりを挟みました。' : 'しおりを外しました。';
      spring(button,x=>'scaleX('+(1+.10*x)+')');
    });
  }
  restore();
  window.addEventListener('storage',e=>{if(!e.key || e.key===key)restore();});
  window.addEventListener('pageshow',e=>{if(e.persisted)restore();});

  const works = [...document.querySelectorAll('.essay')];
  const pick = document.querySelector('#pick');
  if (works.length) {
    let current=0;
    const number=document.querySelector('#folio');
    function visit(index, scroll=true) {
      const direction=Math.sign(index-current);
      current=(index+works.length)%works.length;
      const entry=works[current]; pick.value=entry.id;
      entry.querySelector('details').open=true;
      number.value=(current+1)+' / '+works.length;
      spring(number,x=>'translateY('+direction*x*12+'px) scaleY('+(1+.16*x)+')',320,24);
      if(scroll)entry.scrollIntoView({block:'nearest'});
    }
    function followHash() {
      const i=works.findIndex(item=>'#'+item.id===location.hash);
      if(i>=0)visit(i);
    }
    pick.addEventListener('change',()=>visit(pick.selectedIndex));
    document.querySelectorAll('[data-dir]').forEach(button=>button.addEventListener('click',()=>visit(current+Number(button.dataset.dir))));
    window.addEventListener('hashchange',followHash);
    resume.addEventListener('click', () => {
      const index = works.findIndex(item => '#'+item.id === resume.hash);
      if (index >= 0) visit(index);
    });
    followHash();
    for (const [i,entry] of works.entries()) {
      entry.querySelector('details').addEventListener('toggle',event=>{
        if(event.target.open && current!==i){current=i;pick.value=entry.id;number.value=(i+1)+' / '+works.length;}
      });
      const plate=entry.querySelector('.plate'), image=plate.querySelector('img');
      let start=null;
      plate.addEventListener('pointerdown',e=>{if(e.isPrimary && e.button===0){start={x:e.clientX,y:e.clientY};plate.setPointerCapture(e.pointerId);}});
      plate.addEventListener('pointermove',e=>{
        if(still())return;
        const box=plate.getBoundingClientRect();
        const u=(e.clientX-box.left)/box.width-.5,v=(e.clientY-box.top)/box.height-.5;
        image.style.transform='scale(1.06) rotateY('+u*8+'deg) rotateX('+(-v*7)+'deg)';
      });
      const reset=()=>{image.style.transform='';};
      plate.addEventListener('pointerup',e=>{
        if(!start)return;
        const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;reset();
        if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy))visit(i+(dx<0?1:-1));
        else if(Math.abs(dx)<10 && Math.abs(dy)<10)visit(i,false);
      });
      plate.addEventListener('keydown',e=>{
        if(['Enter',' ','ArrowRight','ArrowLeft'].includes(e.key)){
          e.preventDefault();const j=i+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0);visit(j);
          works[current].querySelector('.plate').focus({preventScroll:true});
        }
      });
      plate.addEventListener('pointerleave',reset);
      plate.addEventListener('pointercancel',()=>{start=null;reset();});
      window.addEventListener('enadorry-motion',reset);
    }
  }
  // Move the highlight through the heading once, leaving its accessible name intact.
  const heading=document.querySelector('h1'), title=heading.textContent;
  heading.setAttribute('aria-label',title);
  const letters=Array.from(title,c=>{const s=document.createElement('span');s.setAttribute('aria-hidden','true');s.textContent=c;return s;});
  heading.replaceChildren(...letters);
  function readHeading(){
    if(still())return;
    letters.forEach((s,i)=>{activeAnimations.get(s)?.cancel();activeAnimations.set(s,s.animate([
      {backgroundColor:'transparent'},{backgroundColor:'#d8df9c',offset:.45},{backgroundColor:'transparent'}
    ],{duration:270,delay:i*32}));});
  }
  heading.addEventListener('pointerenter',readHeading);
  heading.addEventListener('pointerdown',readHeading);
  document.querySelector('.skip').addEventListener('click',readHeading);
  const rail=document.querySelector('.rail');
  for(const link of rail.querySelectorAll('a')){
    const highlight=()=>spring(link,x=>'scaleX('+(1+.05*x)+') translateX('+(-3*x)+'px)');
    link.addEventListener('focus',highlight);link.addEventListener('pointerenter',highlight);
  }
  const activeNav = new MutationObserver(changes=>{
    for(const change of changes)if(change.target.hasAttribute('aria-current'))spring(change.target,x=>'scaleX('+(1+.075*x)+')');
  });
  activeNav.observe(rail,{subtree:true,attributes:true,attributeFilter:['aria-current']});
  for(const slider of document.querySelectorAll('input[type=range]')){
    let previous=Number(slider.value);
    slider.addEventListener('input',()=>{
      const delta=Math.sign(Number(slider.value)-previous);previous=Number(slider.value);
      spring(slider,x=>'skewX('+delta*x*5+'deg) scaleX('+(1+.025*x)+')');
    });
  }
})();
