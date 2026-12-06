(() => {
  const still = () => document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = [...document.querySelectorAll('.rail a')];
  const setDock = index => nav.forEach((link, i) => link.style.setProperty('--grow',
    index < 0 || still() ? 1 : 1 + .15 * Math.exp(-Math.pow(i - index, 2))));
  nav.forEach((link, i) => {
    link.addEventListener('pointerenter', () => setDock(i));
    link.addEventListener('focus', () => setDock(i));
    link.addEventListener('blur', () => setDock(-1));
  });
  document.querySelector('.rail').addEventListener('pointerleave', () => setDock(-1));
  const title = document.querySelector('h1');
  const letters = [...title.children];
  function clearWave() { letters.forEach(letter => letter.style.fontWeight = ''); }
  title.addEventListener('pointermove', event => {
    if (still()) return;
    letters.forEach(letter => {
      const box = letter.getBoundingClientRect();
      const distance = Math.abs(event.clientX - box.left - box.width / 2);
      letter.style.fontWeight = distance < 55 ? '900' : distance < 105 ? '700' : '400';
    });
  });
  title.addEventListener('pointerleave', clearWave);
  title.addEventListener('pointerup', clearWave);
  window.addEventListener('enadorry-motion', () => { clearWave(); setDock(-1); });
  const boxes = [...document.querySelectorAll('.tools input')];
  if (!boxes.length) return;
  const cards = [...document.querySelectorAll('.essay')].map(element => ({element, tags: JSON.parse(element.dataset.tools)}));
  const count = document.querySelector('#results');
  function filter(event) {
    const selected = boxes.filter(box => box.checked);
    let total = 0;
    for (const {element, tags} of cards) {
      element.hidden = !selected.every(box => tags.includes(box.value));
      if (!element.hidden) total++;
    }
    const direction = Math.sign(total - parseInt(count.value, 10));
    count.value = total + '件';
    document.querySelector('#empty').hidden = total !== 0;
    if (!still()) {
      if (direction) count.animate([{transform:'translateY('+direction*10+'px)',opacity:.35},{transform:'none',opacity:1}], 240);
      event?.target.closest('label')?.animate([{transform:'scale(.93)'},{transform:'scale(1.045)',offset:.56},{transform:'none'}],280);
    }
  }
  function clear() { if (boxes.some(box => box.checked)) { boxes.forEach(box => box.checked = false); filter(); } }
  boxes.forEach(box => box.addEventListener('change', filter));
  document.querySelector('#clear-tools').addEventListener('click',clear);
  document.addEventListener('change', event => { if(event.target.id === 'pick') clear(); },true);
  document.addEventListener('click', event => { if(event.target.closest('[data-dir],#queue a,#resume,#to-work')) clear(); },true);
  document.addEventListener('keydown', event => { if(event.target.closest('.plate') && ['ArrowRight','ArrowLeft'].includes(event.key)) clear(); },true);
  let downX;
  document.addEventListener('pointerdown', event => { downX = event.clientX; },true);
  document.addEventListener('pointerup', event => { if(event.target.closest('.plate') && Math.abs(event.clientX-downX)>45) clear(); },true);
  window.addEventListener('hashchange', () => { if (/^#work-[1-6]$/.test(location.hash)) { clear(); document.querySelector(location.hash).scrollIntoView({block:'nearest'}); } });
  window.addEventListener('pageshow', () => filter());
})();
