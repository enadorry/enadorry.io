(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = $('#motion');
  const still = () => document.documentElement.hasAttribute('data-still');
  function sync() {
    const paused = reduce.matches || (localStorage.getItem('pair-stop') ?? localStorage.getItem('projection-stop') ?? localStorage.getItem('transit-pause')) === '1';
    document.documentElement.toggleAttribute('data-still',paused);
    motion.setAttribute('aria-pressed',String(paused));
    motion.textContent = reduce.matches ? '動き軽減中' : paused ? '動きを再開' : '動きを止める';
    motion.disabled = reduce.matches;
    if(paused) document.getAnimations().forEach(a=>a.cancel());
    const garden=$('#garden-pause');
    if(garden && !reduce.matches && (garden.getAttribute('aria-pressed')==='true')!==paused) garden.click();
  }
  sync(); reduce.addEventListener('change',sync);
  motion.onclick=()=>{localStorage.setItem('pair-stop',still()?'0':'1');sync()};
  function play(el,frames,time){if(el && !still())el.animate(frames,time)}
  const templates=all('#works template');
  all('.leaf').forEach((leaf,index)=>{
    const select=leaf.querySelector('select'), body=leaf.querySelector('.pagebody');
    select.selectedIndex=index;
    function render(){body.replaceChildren(templates[select.selectedIndex].content.cloneNode(true));play(body,[{opacity:.35,transform:'translateY(8px)'},{opacity:1,transform:'none'}],250)}
    select.onchange=render;
    const turn=document.createElement('div');turn.className='turn';
    for(const [label,delta] of [['← 前の作品',-1],['次の作品 →',1]]){
      const b=document.createElement('button');b.type='button';b.textContent=label;
      b.onclick=()=>{select.selectedIndex=(select.selectedIndex+templates.length+delta)%templates.length;render()};turn.append(b);
    }
    leaf.append(turn);render();
  });
  const palette=$('#palette'), query=$('#query'), destinations=all('#palette nav a');
  function filter(){
    const value=query.value.normalize('NFKC').trim().toLowerCase();
    destinations.forEach(a=>{a.hidden=!a.textContent.normalize('NFKC').toLowerCase().includes(value)});
    const n=destinations.filter(a=>!a.hidden).length;$('#matches').textContent=n ? n+' 件' : '該当するページはありません';
    play($('#matches'),[{transform:'translateY(3px)'},{transform:'none'}],180);
  }
  let lastQuery='';
  query.addEventListener('input',()=>{
    if(query.value.length>lastQuery.length)play(query,[{transform:'scaleX(.988)'},{transform:'scaleX(1.005)'},{transform:'none'}],220);
    lastQuery=query.value;
  });
  const tabs=$('.project-tabs');
  if(tabs){
    const position=()=>{const active=tabs.querySelector('[aria-pressed=true]');if(!active)return;
      for(const [key,value] of Object.entries({x:active.offsetLeft,y:active.offsetTop,w:active.offsetWidth,h:active.offsetHeight})) tabs.style.setProperty('--pill-'+key,value+'px');
    };
    tabs.addEventListener('click',position);new ResizeObserver(position).observe(tabs);position();
  }
  function open(){if(palette.open || $('dialog[open]'))return;query.value='';filter();palette.showModal();query.focus();play(palette,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],230)}
  $('#jump').onclick=open;$('#close').onclick=()=>palette.close();query.oninput=filter;
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open()}});
  palette.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();palette.close();return}
    const matches=destinations.filter(a=>!a.hidden),i=matches.indexOf(document.activeElement);
    if(!matches.length)return;
    if(e.key==='Enter' && e.target===query){e.preventDefault();matches[0].click()}
    if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();matches[(i+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length].focus()}
  });
  destinations.forEach(a=>a.onclick=()=>palette.close());
  all('[data-project]').forEach(b=>b.addEventListener('click',()=>play(b,[{transform:'scaleX(.9)'},{transform:'scaleX(1.06)'},{transform:'none'}],280)));
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}));
  all('.entry h2,.reader h2').forEach(h=>{h.classList.add('read-cue');observer.observe(h)});
  all('input[type=range]').forEach(input=>{let old=+input.value;const out=document.getElementById(input.id+'Out')||document.getElementById(input.id+'-out');input.addEventListener('input',()=>{const d=Math.sign(input.value-old);old=+input.value;play(out,[{transform:'skewX('+d*10+'deg) scale(1.12)'},{transform:'none'}],230)})});
})();
