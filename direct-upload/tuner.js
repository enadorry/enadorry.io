(() => {
  const paused = () => document.documentElement.hasAttribute('data-still') ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations = new WeakMap();
  function bounce(element, shape, stiffness = 280, damping = 22) {
    if (paused() || !element) return;
    animations.get(element)?.cancel();
    let distance = 1, speed = 0;
    const frames = [];
    for (let i = 0; i < 48; i++) {
      frames.push({transform: shape(distance)});
      speed += (-stiffness * distance - damping * speed) / 60;
      distance += speed / 60;
    }
    frames.push({transform: shape(0)});
    animations.set(element, element.animate(frames, {duration: 800}));
  }

  const radios = [...document.querySelectorAll('[name=channel]')];
  if (radios.length) {
    const cards = [...document.querySelectorAll('.program')];
    const dots = [...document.querySelectorAll('.dots i')];
    const position = document.querySelector('#position');
    let active = 0;
    function show(next, animate = true) {
      const direction = Math.sign(next - active);
      active = (next + cards.length) % cards.length;
      cards.forEach((card, index) => {
        card.hidden = index !== active;
        dots[index].classList.toggle('active', index === active);
      });
      radios[active].checked = true;
      position.value = (active + 1) + ' / ' + cards.length;
      if (!animate) return;
      bounce(cards[active], x => 'translateX(' + direction*x*45 + 'px) rotate(' + direction*x*1.4 + 'deg)', 260, 24);
      bounce(radios[active].parentElement, x => 'scaleX(' + (1+.065*x) + ')');
      bounce(dots[active], x => 'translateX(' + -direction*12*x + 'px) scaleX(' + (1+.8*x) + ')');
    }
    document.querySelector('.dial').hidden = false;
    document.querySelector('.transport').hidden = false;
    radios.forEach((radio,index) => radio.addEventListener('change', () => show(index)));
    document.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => show(active + Number(button.dataset.step))));
    function revealHash(hash, animate) {
      const index = cards.findIndex(card => '#' + card.id === hash);
      if (index !== -1) show(index, animate);
    }
    show(0, false);
    revealHash(location.hash, false);
    window.addEventListener('hashchange', () => revealHash(location.hash, true));
    document.querySelector('#queue').addEventListener('click', e => {
      const link = e.target.closest('a');
      if (link) revealHash(link.hash, true);
    }, true);
    for (const art of document.querySelectorAll('.program-art')) {
      let start = null;
      art.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0) return;
        start = {x:e.clientX, y:e.clientY};
        art.setPointerCapture(e.pointerId);
      });
      art.addEventListener('pointermove', e => {
        if (start && !paused()) art.style.transform = 'rotate(' + Math.max(-5, Math.min(5,(e.clientX-start.x)/25)) + 'deg)';
      });
      art.addEventListener('pointerup', e => {
        if (!start) return;
        const dx = e.clientX-start.x, dy = e.clientY-start.y;
        start = null; art.style.transform = '';
        if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)) show(active + (dx<0 ? 1 : -1));
      });
      art.addEventListener('pointercancel', () => {start = null; art.style.transform = '';});
    }
  }

  const title = document.querySelector('main h1');
  const original = title.textContent;
  let frame;
  function clearTitle() { cancelAnimationFrame(frame); title.textContent = original; }
  function decode() {
    clearTitle();
    if (paused()) return;
    const alphabet = '0123456789ABCDEF';
    const start = performance.now();
    function draw(now) {
      if (paused() || now-start >= 430) {clearTitle();return;}
      const fixed = Math.floor((now-start)/430 * original.length);
      title.textContent = [...original].map((char,i) => i<fixed ? char : alphabet[(Math.floor(now/42)+i*3)%16]).join('');
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
  }
  title.setAttribute('aria-label', original);
  title.addEventListener('pointerenter', decode);
  title.addEventListener('pointerdown', decode);
  window.addEventListener('enadorry-motion', clearTitle);
  for (const link of document.querySelectorAll('.rail a')) {
    link.addEventListener('pointermove', e => {
      if (paused() || e.pointerType === 'touch') return;
      const rect = link.getBoundingClientRect();
      link.style.transform = 'translate(' + (e.clientX-rect.left-rect.width/2)*.18 + 'px,' + (e.clientY-rect.top-rect.height/2)*.2 + 'px)';
    });
    const reset = () => {link.style.transform = '';};
    link.addEventListener('pointerleave', reset);
    link.addEventListener('focus', () => bounce(link, x => 'translateY(' + -3*x + 'px)'));
    window.addEventListener('enadorry-motion', reset);
  }
  for (const input of document.querySelectorAll('input[type=range]')) {
    let previous = Number(input.value);
    const value = document.getElementById(input.id + 'Out') || document.getElementById(input.id + '-out');
    input.addEventListener('input', () => {
      const direction = Math.sign(Number(input.value)-previous);
      previous = Number(input.value);
      bounce(value || input, x => 'rotate('+direction*x*7+'deg) scale('+ (1+.13*x) +')',520,16);
    });
  }
})();
