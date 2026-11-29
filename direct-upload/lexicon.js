(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const list = selector => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const ownAnimations = new Map();
  const preferenceKeys = ['lexicon-still', 'projection-stop', 'specimen-still', 'transit-pause'];
  let manualPause = false;

  function readPreference() {
    try {
      for (const key of preferenceKeys) {
        const value = localStorage.getItem(key);
        if (value !== null) { manualPause = value === '1'; break; }
      }
    } catch { /* The preference still works for the lifetime of this document. */ }
  }
  function syncMotion() {
    const pause = systemMotion.matches || manualPause;
    root.toggleAttribute('data-still', pause);
    const button = get('motion');
    if (button) {
      button.disabled = systemMotion.matches;
      button.setAttribute('aria-pressed', String(pause));
      button.textContent = systemMotion.matches ? '動き軽減中' : pause ? '動きを再開' : '動きを止める';
    }
    if (pause) ownAnimations.forEach(animation => animation.cancel());
    window.dispatchEvent(new CustomEvent('enadorry-motion', {detail: !pause}));
  }
  readPreference();
  syncMotion();
  get('motion')?.addEventListener('click', () => {
    manualPause = !manualPause;
    try { localStorage.setItem(preferenceKeys[0], manualPause ? '1' : '0'); } catch {}
    syncMotion();
  });
  systemMotion.addEventListener('change', syncMotion);
  window.addEventListener('pageshow', () => { readPreference(); syncMotion(); });
  window.addEventListener('storage', event => {
    if (event.key === null || preferenceKeys.includes(event.key)) { manualPause = false; readPreference(); syncMotion(); }
  });

  function animate(element, keyframes, duration, delay = 0) {
    if (!element || root.hasAttribute('data-still')) return;
    ownAnimations.get(element)?.cancel();
    const animation = element.animate(keyframes, {duration, delay, easing: 'cubic-bezier(.2,.84,.25,1)', fill: 'backwards'});
    ownAnimations.set(element, animation);
    const release = () => {
      if (ownAnimations.get(element) === animation) ownAnimations.delete(element);
    };
    animation.onfinish = release;
    animation.oncancel = release;
  }
  const turnPage = [
    {opacity: .55, transform: 'translateY(.42em)'},
    {opacity: 1, transform: 'translateY(0)'}
  ];
  animate(document.querySelector('main h1'), turnPage, 320);

  function arrowSelection(buttons, select) {
    buttons.forEach((button, i) => button.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const choices = {ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: buttons.length - 1};
      if (!(event.key in choices)) return;
      event.preventDefault();
      const next = buttons[(choices[event.key] + buttons.length) % buttons.length];
      next.focus();
      select(next);
    }));
  }

  const search = get('term-search');
  if (search) {
    const entries = list('article.entry[data-group]');
    const buttons = list('button[data-category]');
    const count = get('result-count');
    const clear = get('search-clear');
    const empty = get('no-results');
    const underline = buttons[0].parentElement;
    underline.classList.add('category-rail');
    const canon = value => value.normalize('NFKC').toLocaleLowerCase('ja').replace(/[ァ-ヶ]/g, char => String.fromCharCode(char.charCodeAt(0) - 96));
    const glossary = entries.map(entry => ({
      entry, terms: canon(entry.dataset.terms + ' ' + entry.textContent),
      groups: entry.dataset.group.split(/\s+/)
    }));
    let category = 'all';
    function pointAtSelection() {
      const button = buttons.find(item => item.dataset.category === category);
      const area = underline.getBoundingClientRect(), box = button.getBoundingClientRect();
      underline.style.setProperty('--category-x', box.left - area.left - underline.clientLeft + underline.scrollLeft + 'px');
      underline.style.setProperty('--category-y', box.bottom - area.top - underline.clientTop + underline.scrollTop - 2 + 'px');
      underline.style.setProperty('--category-width', box.width + 'px');
    }
    function render(motion = true) {
      const words = canon(search.value.trim()).split(/\s+/).filter(Boolean);
      let total = 0;
      for (const {entry, terms, groups} of glossary) {
        const show = (category === 'all' || groups.includes(category)) && words.every(word => terms.includes(word));
        const reveal = entry.hidden && show;
        entry.hidden = !show;
        if (show) total++;
        if (motion && reveal) animate(entry.querySelector('h2, h3'), turnPage, 225);
      }
      const result = total + '件 / 全' + entries.length + '件';
      if (count.textContent !== result) {
        count.textContent = result;
        if (motion) animate(count, turnPage, 220);
      }
      empty.hidden = total !== 0;
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
      pointAtSelection();
    }
    function select(button) {
      category = button.dataset.category;
      render();
    }
    function reset() {
      search.value = '';
      category = 'all';
      render();
    }
    const queryLabel = search.labels?.[0];
    function onInput() {
      render();
      if (queryLabel && !queryLabel.contains(search)) animate(queryLabel, [
        {transform: 'translateY(-2px)'}, {transform: 'translateY(.6px)', offset: .72}, {transform: 'none'}
      ], 200);
    }
    search.addEventListener('input', event => { if (!event.isComposing) onInput(); });
    search.addEventListener('compositionend', onInput);
    search.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault();
        reset();
      }
    });
    search.form?.addEventListener('submit', event => { event.preventDefault(); render(); });
    clear.addEventListener('click', () => { reset(); search.focus(); });
    buttons.forEach(button => button.addEventListener('click', () => select(button)));
    arrowSelection(buttons, select);
    render(false);
    new ResizeObserver(pointAtSelection).observe(underline);

    function goToEntry(entry, focus) {
      if (!entry || !entry.matches('article.entry')) return;
      if (entry.hidden) reset();
      if (focus) {
        const heading = entry.querySelector('h2,h3');
        heading.tabIndex = -1;
        heading.focus({preventScroll: true});
        entry.scrollIntoView({block: 'start'});
        animate(heading, turnPage, 230);
      }
    }
    for (const link of list('#term-index a[data-entry]')) {
      link.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (location.hash !== link.hash) history.pushState(null, '', link.hash);
        goToEntry(get(link.dataset.entry), true);
      });
    }
    window.addEventListener('hashchange', () => goToEntry(get(location.hash.slice(1)), true));
    goToEntry(get(location.hash.slice(1)), false);
  }

  const projects = list('[data-project]');
  arrowSelection(projects, button => button.click());
  projects.forEach(button => button.addEventListener('click', () => animate(get('linear-project-title'), turnPage, 230)));

  for (const link of list('.lex-head nav a')) {
    const label = link.textContent.trim();
    const ink = document.createElement('span');
    ink.className = 'ink-line';
    ink.setAttribute('aria-hidden', 'true');
    [...label].forEach((letter, index) => {
      const glyph = document.createElement('span');
      glyph.className = 'ink-glyph';
      glyph.textContent = letter;
      glyph.dataset.echo = letter;
      glyph.style.setProperty('--ink-delay', Math.min(index * 14, 84) + 'ms');
      ink.append(glyph);
    });
    link.setAttribute('aria-label', label);
    link.replaceChildren(ink);
  }
  const chapters = list('.lex-head nav a[href*="#"]').map(link => ({link, section: get(link.hash.slice(1))}))
    .filter(({section}) => section);
  if (chapters.length) {
    const markChapter = () => {
      let nearest, nearestTop = -Infinity;
      for (const item of chapters) {
        const top = item.section.getBoundingClientRect().top;
        if (top <= innerHeight * .4 && top > nearestTop) { nearest = item; nearestTop = top; }
      }
      for (const item of chapters) {
        if (item === nearest) item.link.setAttribute('aria-current', 'location');
        else item.link.removeAttribute('aria-current');
      }
    };
    markChapter();
    window.addEventListener('scroll', markChapter, {passive: true});
  }

  for (const range of list('input[type=range]')) {
    const output = get(range.id + 'Out') || get(range.id + '-out');
    let value = Number(range.value);
    range.addEventListener('input', () => {
      const direction = Math.sign(range.value - value);
      value = Number(range.value);
      animate(output, [
        {transform: 'translateY(-3px) skewX(' + 8 * direction + 'deg) scale(1.1)'},
        {transform: 'translateY(1px) scale(.98)', offset: .72}, {transform: 'none'}
      ], 265);
    });
  }

  const copy = get('copy-email');
  if (copy) {
    const address = document.querySelector('a[href^="mailto:"]').getAttribute('href').slice(7).split('?')[0];
    const status = get('copy-status');
    let resetTimer;
    copy.addEventListener('click', async () => {
      clearTimeout(resetTimer);
      try {
        await navigator.clipboard.writeText(decodeURIComponent(address));
        copy.setAttribute('data-copied', '');
        status.textContent = 'コピーしました';
        animate(status, turnPage, 200);
      } catch {
        copy.removeAttribute('data-copied');
        status.textContent = 'メールのリンクからアドレスをコピーできます。';
      }
      resetTimer = setTimeout(() => { copy.removeAttribute('data-copied'); status.textContent = ''; }, 2200);
    });
  }
})();
