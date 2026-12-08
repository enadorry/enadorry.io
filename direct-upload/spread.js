(() => {
  const still = () => document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function spring(node, shape, stiffness=300, damping=22, delay=0) {
    if (still()) return;
    node.getAnimations().forEach(animation=>animation.cancel());
    const frames=[];
    let x=1, speed=0;
    for(let i=0;i<45;i++){
      frames.push(shape(x));
      speed+=(-stiffness*x-damping*speed)/60;
      x+=speed/60;
    }
    frames.push(shape(0));
    node.animate(frames,{duration:750,delay,fill:'backwards'});
  }
  for(const slider of document.querySelectorAll('input[type=range]')){
    const drop=document.createElement('span');
    drop.className='drop';drop.hidden=true;drop.setAttribute('aria-hidden','true');
    slider.after(drop);
    slider.addEventListener('input',()=>{
      drop.hidden=false;drop.textContent=slider.value;
      spring(drop,x=>({transform:'translateY('+x*7+'px) scale('+(1+.18*x)+','+(1-.16*x)+')'}));
    });
    slider.addEventListener('blur',()=>{drop.hidden=true;});
  }
  const leaves=[...document.querySelectorAll('.leaf')];
  if(!leaves.length)return;
  const works=JSON.parse(document.querySelector('#view-data').textContent);
  const chosen=leaves.map(leaf=>Number(leaf.querySelector('select').value));
  const buttons=[...document.querySelectorAll('[data-station]')];
  const pill=document.createElement('span');
  pill.className='pill';pill.setAttribute('aria-hidden','true');
  const strip=buttons[0].parentNode;strip.prepend(pill);
  function align(){
    const btn=buttons[chosen[0]];
    pill.style.width=btn.offsetWidth+'px';pill.style.height=btn.offsetHeight+'px';
    pill.style.transform='translate('+btn.offsetLeft+'px,'+btn.offsetTop+'px)';
  }
  new ResizeObserver(align).observe(strip);
  function draw(side){
    const index=chosen[side],work=works[index],leaf=leaves[side];
    leaf.querySelector('select').value=index;
    leaf.querySelector('.picture img').src=work.image;
    leaf.querySelector('.description small').textContent='CH 0'+(index+1);
    const title=leaf.querySelector('h2');
    title.setAttribute('aria-label',work.name);
    title.replaceChildren(...Array.from(work.name,(c,i)=>{
      const s=document.createElement('span');s.textContent=c;s.setAttribute('aria-hidden','true');
      spring(s,x=>({transform:'translateY('+x*.65+'em) rotateX('+x*55+'deg)',opacity:1-.7*x}),300,23,i*18);
      return s;
    }));
    leaf.querySelector('.description p').textContent=work.caption;
    leaf.querySelector('.worklink').href='#work-'+(index+1);
    leaf.querySelector('[data-view]').dataset.view=index;
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===chosen[0])));
    align();
  }
  function choose(side,next){
    if(next===chosen[side])return;
    const other=1-side,previous=chosen[side];
    chosen[side]=next;
    if(chosen[other]===next){chosen[other]=previous;draw(other);}
    draw(side);
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>choose(0,i));
    b.addEventListener('keydown',event=>{
      const to={Home:0,End:5,ArrowLeft:(i+5)%6,ArrowRight:(i+1)%6}[event.key];
      if(to===undefined)return;
      event.preventDefault();buttons[to].focus();choose(0,to);
    });
  });
  leaves.forEach((leaf,side)=>{
    const select=leaf.querySelector('select'),picture=leaf.querySelector('.picture'),img=picture.querySelector('img');
    select.addEventListener('change',()=>choose(side,Number(select.value)));
    const advance=step=>choose(side,(chosen[side]+step+works.length)%works.length);
    picture.addEventListener('keydown',event=>{
      if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();advance(event.key==='ArrowRight'?1:-1);
    });
    let start=null;
    const cancel=()=>{start=null;img.style.transform='';};
    picture.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0)return;
      start={x:e.clientX,y:e.clientY};picture.setPointerCapture(e.pointerId);
    });
    picture.addEventListener('pointermove',e=>{
      if(!start || still())return;
      const x=e.clientX-start.x;
      img.style.transform='translateX('+x*.25+'px) rotate('+Math.max(-7,Math.min(7,x*.035))+'deg)';
    });
    picture.addEventListener('pointerup',e=>{
      if(!start)return;
      const x=e.clientX-start.x,y=e.clientY-start.y;cancel();
      if(Math.abs(x)>35 && Math.abs(x)>Math.abs(y))advance(x<0?1:-1);
    });
    picture.addEventListener('pointercancel',cancel);
    window.addEventListener('enadorry-motion',cancel);
    leaf.querySelector('.worklink').addEventListener('click',()=>{
      const card=document.querySelector('#work-'+(chosen[side]+1));
      if(card.hidden) document.querySelector('#clear-tools').click();
      card.querySelector('details').open=true;card.querySelector('summary').focus({preventScroll:true});
    });
  });
  const form=document.querySelector('.find'),input=form.querySelector('input'),output=form.querySelector('output');
  const cards=[...document.querySelectorAll('.essay')];
  const normal=s=>s.normalize('NFKC').toLocaleLowerCase().trim();
  let results=[],index=0;
  function search(){
    const term=normal(input.value);index=0;
    results=term ? cards.filter(c=>normal(c.textContent).includes(term)) : [];
    output.value=term ? results.length+'件' : '';
    if(term)spring(output,x=>({transform:'scale('+(1+.16*x)+')'}));
  }
  input.addEventListener('input',e=>{if(!e.isComposing)search();});
  input.addEventListener('compositionend',search);
  form.addEventListener('submit',e=>{
    e.preventDefault();
    if(!results.length){input.focus();spring(input,x=>({transform:'translateX('+x*7+'px)'}));return;}
    const card=results[index];index=(index+1)%results.length;
    if(card.hidden)document.querySelector('#clear-tools').click();
    card.querySelector('details').open=true;
    card.querySelector('summary').focus({preventScroll:true});card.scrollIntoView({block:'center'});
  });
  const copy=document.querySelector('#copy-email');
  const initial=copy.textContent;
  new MutationObserver(()=>{
    const copied=document.querySelector('#copy-status').textContent==='コピーしました';
    copy.textContent=copied?'✓ コピーしました':initial;
    if(copied)spring(copy,x=>({transform:'translateY('+x*4+'px) scale('+(1-.08*x)+')'}));
  }).observe(document.querySelector('#copy-status'),{childList:true});
  align();
})();
