(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const osMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = get('motion');
  const motionKeys = ['playlist-pause', 'pair-stop', 'lexicon-still', 'projection-stop', 'specimen-still', 'transit-pause'];
  let manualPause = false;

  function readMotion() {
    try {
      const value = motionKeys.map(key => localStorage.getItem(key)).find(value => value !== null);
      manualPause = value === '1';
    } catch { /* A blocked storage area still allows a pause within this page. */ }
  }
  function syncMotion() {
    const pause = osMotion.matches || manualPause;
    root.toggleAttribute('data-still', pause);
    motion.setAttribute('aria-pressed', String(pause));
    motion.disabled = osMotion.matches;
    motion.textContent = osMotion.matches ? '動き軽減中' : pause ? '動きを再開' : '動きを止める';
    if (pause) document.getAnimations().forEach(animation => animation.cancel());
    window.dispatchEvent(new CustomEvent('enadorry-motion', {detail: !pause}));
  }
  readMotion();
  syncMotion();
  osMotion.addEventListener('change', syncMotion);
  motion.addEventListener('click', () => {
    manualPause = !manualPause;
    try { localStorage.setItem(motionKeys[0], manualPause ? '1' : '0'); } catch {}
    syncMotion();
  });
  window.addEventListener('storage', event => {
    if (event.key === null || motionKeys.includes(event.key)) { readMotion(); syncMotion(); }
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { readMotion(); syncMotion(); }
  });
  const still = () => root.hasAttribute('data-still');
  const animations = new WeakMap();
  function play(element, frames, timing) {
    if (!element || still()) return;
    animations.get(element)?.cancel();
    const animation = element.animate(frames, timing);
    animations.set(element, animation);
    return animation;
  }
  play(document.querySelector('.cover h1, .headline h1'), [
    {opacity: .6, transform: 'translateY(8px)'}, {opacity: 1, transform: 'none'}
  ], 250);

  const queue = get('queue');
  if (queue) {
    const boxes = all('[data-track]');
    const tracks = new Map(boxes.map(box => {
      const id = box.dataset.track;
      const card = get('work-' + id);
      const name = card.querySelector('h3').textContent;
      box.setAttribute('aria-label', name + 'を鑑賞リストに追加');
      return [id, {box, card, name}];
    }));
    const queueKey = 'enadorry-queue-dec01';
    let order = [];
    function restoreQueue() {
      try {
        const stored = JSON.parse(localStorage.getItem(queueKey) || '[]');
        order = Array.isArray(stored) ? Array.from(new Set(stored)).filter(id => tracks.has(id)) : [];
      } catch { /* Keep a working queue when the browser denies storage. */ }
    }
    function save() {
      try { localStorage.setItem(queueKey, JSON.stringify(order)); } catch {}
    }
    function burst(label) {
      if (still()) return;
      for (let i = 0; i < 6; i++) {
        const dot = document.createElement('i');
        dot.className = 'spark';
        dot.setAttribute('aria-hidden', 'true');
        label.append(dot);
        const angle = i * Math.PI / 3;
        const animation = dot.animate([
          {opacity: 1, transform: 'translate(0,0) scale(1)'},
          {opacity: 0, transform: 'translate(' + Math.cos(angle) * 35 + 'px,' + Math.sin(angle) * 20 + 'px) scale(.5)'}
        ], 320);
        animation.onfinish = animation.oncancel = () => dot.remove();
      }
    }
    function render(delta = 0) {
      queue.replaceChildren();
      get('hint').hidden = order.length > 0;
      const total = get('total');
      const label = order.length + ' 件';
      if (total.value !== label) total.value = label;
      if (delta) play(total, [
        {opacity: .4, transform: 'translateY(' + Math.sign(delta) * 8 + 'px)'},
        {opacity: 1, transform: 'none'}
      ], 230);
      tracks.forEach(({box}, id) => { box.checked = order.includes(id); });
      order.forEach((id, index) => {
        const {card, name} = tracks.get(id);
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.textContent = name;
        link.href = '#' + card.id;
        link.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const details = card.querySelector('details');
          details.open = true;
          details.querySelector('summary').focus({preventScroll: true});
        });
        item.append(link);
        for (const step of [-1, 1]) {
          const targetIndex = index + step;
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = step < 0 ? '↑' : '↓';
          button.dataset.move = id + ':' + step;
          button.setAttribute('aria-label', name + 'を' + (step < 0 ? '前' : '後') + 'へ');
          button.disabled = targetIndex < 0 || targetIndex >= order.length;
          button.addEventListener('click', () => {
            [order[index], order[targetIndex]] = [order[targetIndex], order[index]];
            save();
            render();
            const row = queue.children[targetIndex];
            const sameDirection = row.querySelector('[data-move="' + id + ':' + step + '"]:enabled');
            (sameDirection || row.querySelector('button:enabled') || row.querySelector('a')).focus();
            play(row, [{transform: 'translateY(' + -step * 10 + 'px)'}, {transform: 'none'}], 200);
          });
          item.append(button);
        }
        queue.append(item);
      });
    }
    tracks.forEach(({box}, id) => box.addEventListener('change', () => {
      const added = box.checked;
      order = order.filter(track => track !== id);
      if (added) order.push(id);
      save();
      render(added ? 1 : -1);
      if (added) burst(box.closest('label'));
    }));
    function refresh() { restoreQueue(); render(); }
    refresh();
    window.addEventListener('storage', event => {
      if (event.key === queueKey || event.key === null) refresh();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  }

  const rail = document.querySelector('.rail');
  if (rail) {
    const links = [...rail.querySelectorAll('a[href*="#"]')];
    const localSections = links.map(link => ({link, section: get(link.hash.slice(1))})).filter(item => item.section);
    let current;
    function mark(link) {
      if (link === current) return;
      current?.removeAttribute('aria-current');
      current = link;
      current?.setAttribute('aria-current', 'location');
    }
    if (localSections.length) {
      const update = () => {
        // The navigation's reading order can differ from the document order.
        let nearest = localSections[0], nearestTop = -Infinity;
        for (const item of localSections) {
          const top = item.section.getBoundingClientRect().top;
          if (top <= innerHeight * .35 && top > nearestTop) { nearest = item; nearestTop = top; }
        }
        mark(nearest.link);
      };
      update();
      window.addEventListener('scroll', update, {passive: true});
      window.addEventListener('resize', update);
    } else {
      mark(links.find(link => link.hash === (location.pathname.includes('/sound-apps/') ? '#soundscape' : '#works')));
    }
  }

  const projects = all('[data-project]');
  projects.forEach((button, i) => {
    button.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const offsets = {Home: 0, End: projects.length - 1, ArrowRight: i + 1, ArrowLeft: i - 1};
      if (!(event.key in offsets)) return;
      event.preventDefault();
      const next = projects[(offsets[event.key] + projects.length) % projects.length];
      next.focus();
      next.click();
    });
    button.addEventListener('click', () => {
      const heading = get('linear-project-title');
      if (!heading) return;
      const title = heading.textContent;
      heading.removeAttribute('aria-label');
      if (still()) return;
      heading.setAttribute('aria-label', title);
      const letters = Array.from(title, letter => {
        const span = document.createElement('span');
        span.className = 'rolling-letter';
        span.textContent = letter;
        span.setAttribute('aria-hidden', 'true');
        return span;
      });
      heading.replaceChildren(...letters);
      letters.forEach((letter, index) => play(letter, [
        {opacity: .1, transform: 'translateY(.7em)'}, {opacity: 1, transform: 'none'}
      ], {duration: 230, delay: index * 16, fill: 'backwards'}));
    });
  });
  for (const input of all('input[type=range]')) {
    let previous = Number(input.value);
    const output = get(input.id + 'Out') || get(input.id + '-out');
    input.addEventListener('input', () => {
      const direction = Math.sign(input.value - previous);
      previous = Number(input.value);
      play(output, [{transform: 'rotate(' + direction * 8 + 'deg) scale(1.15)'}, {transform: 'none'}], 230);
    });
  }
  const copy = get('copy-email');
  if (copy) {
    const address = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7).split('?')[0];
    const status = get('copy-status');
    let reset;
    copy.addEventListener('click', async () => {
      clearTimeout(reset);
      try {
        await navigator.clipboard.writeText(decodeURIComponent(address));
        status.textContent = 'コピーしました';
        play(status, [{opacity: 0, transform: 'translateY(3px)'}, {opacity: 1, transform: 'none'}], 200);
      } catch {
        status.textContent = 'メールのリンクからアドレスをコピーできます。';
      }
      reset = setTimeout(() => { status.textContent = ''; }, 2200);
    });
  }
})();
