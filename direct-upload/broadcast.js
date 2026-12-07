(() => {
  const still = () => document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rebound(node, shape, stiffness, damping) {
    if (still()) return;
    node.getAnimations().forEach(a => a.cancel());
    const frames = [];
    let displacement = 1, velocity = 0;
    for (let i = 0; i < 48; i++) {
      frames.push(shape(displacement));
      velocity += (-stiffness * displacement - damping * velocity) / 60;
      displacement += velocity / 60;
    }
    frames.push(shape(0));
    node.animate(frames, {duration:800});
  }
  for (const input of document.querySelectorAll('input[type="range"]')) {
    const bubble = document.createElement('span');
    bubble.className = 'range-bubble';
    bubble.setAttribute('aria-hidden','true');
    input.after(bubble);
    let previous = Number(input.value);
    input.addEventListener('input', () => {
      const value = Number(input.value);
      bubble.textContent = input.value;
      bubble.hidden = false;
      const direction = Math.sign(value - previous);
      rebound(bubble,x => ({transform:'rotate('+(-12*x*direction)+'deg) scale('+(1+.12*x)+')'}),300,20);
      previous = value;
    });
    bubble.hidden = true;
    input.addEventListener('blur',() => { bubble.hidden = true; });
  }
  for (const details of document.querySelectorAll('.essay details')) {
    details.addEventListener('toggle', () => {
      if(details.open) rebound(details.closest('.essay').querySelector('.plate'),x=>({transform:'scale('+(1-.075*x)+')'}),300,24);
    });
  }
  const band = document.querySelector('.stations');
  if (!band) return;
  const works = JSON.parse(document.getElementById('view-data').textContent);
  const buttons = Array.from(band.querySelectorAll('button'));
  const marker = document.createElement('span');
  marker.className = 'indicator';
  marker.setAttribute('aria-hidden','true');
  band.prepend(marker);
  const art = document.getElementById('art');
  const sleeve = art.parentElement;
  let channel = 4;
  sleeve.style.setProperty('--position',channel*19.5+'%');
  function align() {
    const button = buttons[channel];
    marker.style.width = button.offsetWidth+'px';
    marker.style.height = button.offsetHeight+'px';
    marker.style.transform = 'translate('+button.offsetLeft+'px,'+button.offsetTop+'px)';
  }
  function tune(next) {
    const direction = Math.sign(next-channel);
    channel = next;
    const work = works[channel];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===channel)));
    align();
    const number = document.getElementById('channel');
    number.replaceChildren('CH 0');
    const digit = document.createElement('b');
    digit.textContent = String(channel+1);
    number.append(digit);
    rebound(digit,x=>({transform:'translateY('+direction*x*90+'%) scaleY('+(1+.2*x)+')'}),380,22);
    document.getElementById('onair').textContent = work.name;
    document.getElementById('line').textContent = work.caption;
    document.getElementById('listen').href = '#work-'+(channel+1);
    document.getElementById('enlarge').dataset.view = String(channel);
    art.src = work.image;
    sleeve.style.setProperty('--position',channel*19.5+'%');
    rebound(document.getElementById('line'),x=>({transform:'translateY('+x*6+'px)',opacity:1-.5*x}),300,26);
  }
  buttons.forEach((button,index)=>{
    button.addEventListener('click',()=>tune(index));
    button.addEventListener('keydown',event=>{
      const next = {Home:0,End:buttons.length-1,ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length}[event.key];
      if(next===undefined)return;
      event.preventDefault();buttons[next].focus();tune(next);
    });
  });
  new ResizeObserver(align).observe(band);
  align();
  sleeve.addEventListener('pointermove', event=>{
    if(still())return;
    const rect=sleeve.getBoundingClientRect();
    sleeve.style.setProperty('--rx',(0.5-(event.clientY-rect.top)/rect.height)*14+'deg');
    sleeve.style.setProperty('--ry',((event.clientX-rect.left)/rect.width-.5)*14+'deg');
  });
  function resetTilt(){
    sleeve.style.removeProperty('--rx');
    sleeve.style.removeProperty('--ry');
  }
  sleeve.addEventListener('pointerleave',resetTilt);
  sleeve.addEventListener('pointerup',resetTilt);
  window.addEventListener('enadorry-motion',resetTilt);
  document.getElementById('listen').addEventListener('click',()=>{
    const card=document.getElementById('work-'+(channel+1));
    if(card.hidden)document.getElementById('clear-tools').click();
    card.querySelector('details').open=true;
    card.querySelector('summary').focus({preventScroll:true});
  });
})();
