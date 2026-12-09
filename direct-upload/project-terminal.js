(()=>{
 const panel=document.querySelector('.terminal-command');
 const sections=[...document.querySelectorAll('main h2')].filter(h=>h.closest('.folio, .manual-item, .resident-floor'));
 sections.forEach((h,i)=>{if(!h.id)h.id='section-'+(i+1)});
 const result=panel.querySelector('output');
 panel.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault();
  const input=panel.querySelector('input'),command=input.value.trim().toLowerCase();
  if(!command)return;
  input.value='';result.replaceChildren();
  if(asciiShows.run(command,result,input,()=>document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches))return;
 if(command==='sl'){runSteamLocomotive(result,()=>document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches);return}
  if(command==='ls'){
   sections.forEach((h,i)=>{const a=document.createElement('a');a.href='#'+h.id;a.textContent=String(i+1).padStart(2,'0')+'  '+h.textContent.trim();result.append(a)});
  }else if(command==='pwd'){result.textContent='~/projects/'+panel.dataset.project}
  else if(command==='home'){location.assign('/')}
  else if(command!=='clear'){result.textContent=(command==='help'?'':'Unknown command.\n')+asciiShows.help+'sl     steam locomotive\nls     list page sections\npwd    show project path\nhome   return to portfolio\nclear  clear output'}
 });
 const frames=JSON.parse(document.getElementById('tty-frames').textContent);
 const art=document.querySelector('.tty-art');
 let frame=0;
 setInterval(()=>{if(document.hidden || document.documentElement.hasAttribute('data-still') || matchMedia('(prefers-reduced-motion: reduce)').matches)return;frame=(frame+1)%frames.length;art.textContent=frames[frame]},640);
})();
