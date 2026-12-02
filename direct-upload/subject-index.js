(() => {
  const paused = () => document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const running = new WeakMap();
  function spring(element, transform, stiffness = 280, damping = 22, delay = 0) {
    if (!element || paused()) return;
    running.get(element)?.cancel();
    let distance = 1, speed = 0;
    const frames = [];
    for (let frame = 0; frame < 48; frame++) {
      frames.push({transform: transform(distance)});
      speed += (-stiffness * distance - damping * speed) / 60;
      distance += speed / 60;
    }
    frames.push({transform: transform(0)});
    running.set(element, element.animate(frames, {duration: 800, delay}));
  }
  const field = document.querySelector('#lookup');
  if (field) {
    const entries = [...document.querySelectorAll('.entry')];
    const normalize = value => value.normalize('NFKC').toLocaleLowerCase('ja');
    function filter() {
      const words = normalize(field.value.trim()).split(/\s+/);
      let count = 0;
      for (const entry of entries) {
        const text = normalize(entry.textContent);
        entry.hidden = !words.every(word => text.includes(word));
        if (!entry.hidden) count++;
      }
      const result = document.querySelector('#matches');
      result.value = count + ' 件';
      document.querySelector('#empty').hidden = count !== 0;
      spring(result, x => 'translateY(' + x * 6 + 'px)', 520, 16);
    }
    field.addEventListener('input', filter);
    filter();
    document.querySelector('#queue').addEventListener('click', event => {
      if (event.target.closest('a') && field.value) { field.value = ''; filter(); }
    }, true);
    for (const row of entries) {
      const details = row.querySelector('details');
      details.addEventListener('toggle', () => {
        if (details.open) spring(row.querySelector('.liner'), x => 'translateY(' + -12*x + 'px) scale(' + (1-.04*x) + ')', 260, 24);
      });
    }
    const title = document.querySelector('h1');
    const name = title.textContent;
    title.setAttribute('aria-label', name);
    title.replaceChildren(...Array.from(name, text => {
      const glyph = document.createElement('span');
      glyph.className = 'glyph'; glyph.textContent = text; glyph.setAttribute('aria-hidden','true');
      return glyph;
    }));
    function wave(event) {
      if (paused()) return;
      const rect = title.getBoundingClientRect();
      const centre = (event.clientX - rect.left) / rect.width * name.length;
      [...title.children].forEach((glyph, index) => {
        const weight = Math.exp(-((index-centre)**2)/2);
        glyph.style.fontWeight = weight > .45 ? 'bold' : 'normal';
        spring(glyph, x => 'scaleY(' + (1+.14*x*weight) + ')');
      });
    }
    title.addEventListener('pointermove', wave);
    title.addEventListener('pointerdown', wave);
    title.addEventListener('pointerleave', () => { for (const g of title.children) g.style.fontWeight = ''; });
  }
  for (const link of document.querySelectorAll('.bar nav a')) {
    const name = link.textContent;
    link.setAttribute('aria-label',name);
    const letters = [...name].map(c => { const s = document.createElement('span'); s.textContent=c; s.setAttribute('aria-hidden','true'); return s; });
    link.replaceChildren(...letters);
    const roll = () => letters.forEach((s,i) => spring(s, x => 'rotateX(' + -82*x + 'deg)', 280, 22, i*30));
    for (const event of ['pointerenter','focus','touchstart']) link.addEventListener(event,roll,{passive:true});
  }
  for (const input of document.querySelectorAll('input[type=range]')) {
    let previous = Number(input.value);
    input.addEventListener('input', () => {
      const sign = Math.sign(input.value - previous); previous = Number(input.value);
      spring(input, x => 'skewX(' + 5*sign*x + 'deg) scaleX(' + (1+.025*x) + ')');
    });
  }
  const status = document.querySelector('#copy-status');
  if (status) new MutationObserver(() => {
    if (status.textContent === 'コピーしました') spring(document.querySelector('#copy-email'), x => 'scale('+(1-.11*x)+') rotate('+(-4*x)+'deg)',260,20);
  }).observe(status,{childList:true});
})();
