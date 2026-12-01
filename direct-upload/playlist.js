(() => {
  const one = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const stop = one('#motion');
  const still = () => document.documentElement.hasAttribute('data-still');
  function sync(){
    const paused=reduce.matches || (localStorage.getItem('playlist-pause') ?? localStorage.getItem('projection-stop') ?? localStorage.getItem('transit-pause'))==='1';
    document.documentElement.toggleAttribute('data-still',paused);
    stop.setAttribute('aria-pressed',String(paused));stop.disabled=reduce.matches;
    stop.textContent=reduce.matches?'動き軽減中':paused?'動きを再開':'動きを止める';
    if(paused)document.getAnimations().forEach(a=>a.cancel());
    const garden=one('#garden-pause');
    if(garden&&!reduce.matches&&(garden.getAttribute('aria-pressed')==='true')!==paused)garden.click();
  }
  sync();reduce.addEventListener('change',sync);stop.onclick=()=>{localStorage.setItem('playlist-pause',still()?'0':'1');sync()};
  function play(el,frames,ms){if(el&&!still())return el.animate(frames,ms)}
  const boxes=all('[data-track]'),queue=one('#queue');
  if(queue){
    let stored;
    try{stored=JSON.parse(localStorage.getItem('enadorry-queue-dec01')||'[]')}catch{stored=[]}
    const ids=boxes.map(b=>b.dataset.track);
    let order=Array.isArray(stored)?[...new Set(stored)].filter(id=>ids.includes(id)):[];
    function render(delta=0){
      queue.replaceChildren();one('#hint').hidden=order.length>0;
      const total=one('#total');total.value=order.length+' 件';
      if(delta)play(total,[{opacity:.4,transform:'translateY('+Math.sign(delta)*8+'px)'},{opacity:1,transform:'none'}],230);
      boxes.forEach(b=>b.checked=order.includes(b.dataset.track));
      order.forEach((id,i)=>{
        const card=document.getElementById('work-'+id),name=card.querySelector('h3').textContent;
        const item=document.createElement('li'),link=document.createElement('a');
        link.textContent=name;link.href='#'+card.id;link.onclick=()=>{card.querySelector('details').open=true};item.append(link);
        for(const step of [-1,1]){
          const button=document.createElement('button');button.type='button';button.textContent=step<0?'↑':'↓';button.dataset.move=id+':'+step;
          button.setAttribute('aria-label',name+'を'+(step<0?'前':'後')+'へ');button.disabled=i+step<0||i+step>=order.length;
          button.onclick=()=>{[order[i],order[i+step]]=[order[i+step],order[i]];save();render();const row=queue.children[i+step];(row.querySelector('button:not(:disabled)')||row.querySelector('a')).focus();play(row,[{transform:'translateY('+step*10+'px)'},{transform:'none'}],200)};
          item.append(button);
        }
        queue.append(item);
      });
    }
    function save(){localStorage.setItem('enadorry-queue-dec01',JSON.stringify(order))}
    boxes.forEach(b=>b.onchange=()=>{
      const id=b.dataset.track,added=b.checked;order=added?[...order,id]:order.filter(x=>x!==id);save();render(added?1:-1);
      if(added&&!still())for(let i=0;i<6;i++){
        const spark=document.createElement('i');spark.className='spark';spark.setAttribute('aria-hidden','true');b.parentElement.append(spark);
        const angle=i*Math.PI/3,a=spark.animate([{opacity:1},{opacity:0,transform:'translate('+Math.cos(angle)*35+'px,'+Math.sin(angle)*20+'px)'}],320);a.onfinish=a.oncancel=()=>spark.remove();
      }
    });render();
  }
  const rail=all('.rail a');
  const observer=new IntersectionObserver(entries=>{entries.filter(e=>e.isIntersecting).forEach(e=>{rail.forEach(a=>{if(a.hash==='#'+e.target.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})})},{rootMargin:'0px 0px -65% 0px'});
  rail.forEach(a=>{const target=document.getElementById(a.hash.slice(1));if(target)observer.observe(target)});
  all('[data-project]').forEach(b=>b.addEventListener('click',()=>{
    const heading=one('#linear-project-title');if(!heading)return;heading.removeAttribute('aria-label');if(still())return;
    const title=heading.textContent;
    heading.setAttribute('aria-label',title);
    heading.replaceChildren(...Array.from(title,(letter,i)=>{
      const span=document.createElement('span');span.className='rolling-letter';span.textContent=letter;span.setAttribute('aria-hidden','true');
      play(span,[{opacity:0,transform:'translateY(.7em)'},{opacity:1,transform:'none'}],{duration:230,delay:i*16,fill:'backwards'});return span;
    }));
  }));
  all('input[type=range]').forEach(input=>{let old=+input.value;const out=document.getElementById(input.id+'Out')||document.getElementById(input.id+'-out');input.addEventListener('input',()=>{const direction=Math.sign(input.value-old);old=+input.value;play(out,[{transform:'rotate('+direction*8+'deg) scale(1.15)'},{transform:'none'}],230)})});
})();
