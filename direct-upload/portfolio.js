/* enadorry.dev / portfolio behavior. Main navigation and work links remain local to the document. */
(() => {
  'use strict';
  const $ = (selector, parent=document) => parent.querySelector(selector);
  const $$ = (selector, parent=document) => [...parent.querySelectorAll(selector)];
  const body=document.body;
  const langButton=$('#language');
  const preview = location.protocol==='file:' || ['127.0.0.1','localhost','[::1]'].includes(location.hostname) || document.documentElement.hasAttribute('data-preview');
  const published = !preview && ['enadorry.dev','www.enadorry.dev'].includes(location.hostname);
  const onDisk = location.protocol==='file:';
  let english = false;
  try { english=localStorage.getItem('enadorry-language')==='en'; }catch{}
  const say=(ja,en)=>english?en:ja;
  const signal=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}));
  const icon=name=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const use=document.createElementNS(svg.namespaceURI,'use');
    use.setAttribute('href','#i-'+name);svg.append(use);
    svg.setAttribute('class','ic i-'+name);svg.setAttribute('aria-hidden','true');
    return svg;
  };
  const localizedNodes=new WeakMap();
  function translate(parent){
    for(const node of $$('[data-en]',parent)){
      if(!localizedNodes.has(node))localizedNodes.set(node,[...node.childNodes]);
      if(english)node.textContent=node.dataset.en;
      else node.replaceChildren(...localizedNodes.get(node))
    }
    for(const node of $$('[data-aria-en]',parent)){
      if(!node.dataset.ariaJa)node.dataset.ariaJa=node.getAttribute('aria-label');
      node.setAttribute('aria-label',say(node.dataset.ariaJa,node.dataset.ariaEn));
      if(node.hasAttribute('title'))node.title=node.getAttribute('aria-label')
    }
    for(const node of $$('img[data-alt-en]',parent)){
      if(!node.dataset.altJa)node.dataset.altJa=node.alt;
      node.alt=say(node.dataset.altJa,node.dataset.altEn)
    }
  }
  const nav=$('#navigation'),menu=$('#menu-toggle');
  function navigation(on){
    nav.classList.toggle('open',on);
    menu.setAttribute('aria-expanded',String(on))
  }
  menu.addEventListener('click',()=>navigation(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{
    if(!menu.contains(e.target))navigation(false)
  });
  document.addEventListener('focusin',e=>{
    if(!nav.contains(e.target)&&!menu.contains(e.target))navigation(false)
  });
  menu.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey&&nav.classList.contains('open')){
      e.preventDefault();$('a',nav).focus();
    }
  });
  matchMedia('(min-width:741px)').addEventListener('change',()=>navigation(false));

  const more=$('#more-works'), extras=$('#extra-list'), all=$$('[data-kind]');
  let filter='all',expanded=false;
  function showWorks(announce=false){
    const extraItems=$$('[data-kind]',extras);
    let count=0;
    for(const item of all){
      item.hidden=filter!=='all'&&!item.dataset.kind.split(' ').includes(filter);
      if(!item.hidden)count++
    }
    extras.hidden=(filter==='all'&&!expanded)||extraItems.every(item=>item.hidden);
    more.parentElement.hidden=filter!=='all';
    more.setAttribute('aria-expanded',String(expanded));
    $('span',more).textContent=expanded?say('閉じる','Show less'):say('ほかの作品を見る','Show more projects');
    for(const btn of $$('[data-filter]'))btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter));
    if(announce)$('#filter-status').textContent=say('作品を'+count+'件表示',count+' projects');
  }
  function setLang(){
    document.documentElement.lang=say('ja','en');
    document.title=say('enadorry — えなどりのポートフォリオ','enadorry — Creative Developer');
    langButton.setAttribute('aria-label',say('Switch to English','日本語に切り替え'));
    langButton.lang=say('en','ja');
    $('span',langButton).textContent=say('EN','JA');
    translate(document);
    showWorks();signal('language',english);
  }
  langButton.addEventListener('click',()=>{
    english=!english;
    try{localStorage.setItem('enadorry-language',english?'en':'ja')}catch{}
    setLang()
  });
  $$('[data-filter]').forEach(btn=>btn.addEventListener('click',()=>{
    filter=btn.dataset.filter;expanded=false;showWorks(true)
  }));
  more.addEventListener('click',()=>{
    expanded=!expanded;showWorks();
    const target=expanded?$('a',extras):$('#works');
    if(expanded)target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'})
  });
  setLang();

  // Keep the user's place when moving between a project and an app screenshot.
  const viewer=$('#work-view'), stage=$('#work-body'), zoom=$('#photo-view');
  const term=$('#terminal-view'), host=$('#host');
  const magnify=$('.magnify'), photo=$('img',magnify);
  let activeProject='',previousFocus,visits=null,frame=null,terminalHash='';
  function openDialog(dialog){
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    signal('overlay',true);
    $('.close',dialog).focus({preventScroll:true});
  }
  for(const dialog of [viewer,zoom,term]){
    $('.close',dialog).addEventListener('click',()=>dialog.close());
    let backdrop=false;
    dialog.addEventListener('pointerdown',e=>backdrop=e.target===dialog);
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog||!backdrop)return;
      const b=dialog.getBoundingClientRect();
      if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)dialog.close()
    });
    dialog.addEventListener('close',()=>{
      signal('overlay',!!$('dialog[open]'));
      if(!$('dialog[open]')&&previousFocus?.isConnected)previousFocus.focus({preventScroll:true})
    })
  }
  function openPhoto(src,alt){
    photo.src=src;photo.alt=alt;
    magnify.classList.remove('zoom');openDialog(zoom);
    magnify.scrollTo(0,0)
  }
  photo.addEventListener('click',e=>{
    const rect=photo.getBoundingClientRect(),x=(e.clientX-rect.x)/rect.width,y=(e.clientY-rect.y)/rect.height;
    if(magnify.classList.toggle('zoom')){
      magnify.scrollTo(photo.width*x-magnify.clientWidth*.5,photo.height*y-magnify.clientHeight*.5)
    }
  });
  function detail(btn){
    activeProject=btn.dataset.open;
    previousFocus=btn;
    const copy=$('#info-'+activeProject).content.cloneNode(true);
    const source=$('.cover',btn);
    const cover=source.cloneNode(true);
    $('.detail-title',copy).id='dialog-title';
    const art=$('img',cover);
    if(art)art.loading='eager';
    translate(copy);
    if($('[data-zoom]',copy)){
      const alt=btn.closest('[data-kind]').dataset;
      art.alt=say(alt.alt,alt.altEn);
      const show=()=>openPhoto(art.src,art.alt);
      $('[data-zoom]',copy).addEventListener('click',show);
      cover.addEventListener('click',show);
    }
    stage.replaceChildren(cover,copy);
    openDialog(viewer)
  }
  $$('[data-open]').forEach(btn=>btn.addEventListener('click',()=>detail(btn)));
  viewer.addEventListener('close',()=>{if(!viewer.open)stage.replaceChildren()});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){navigation(false);menu.focus()}
    if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!$('dialog[open]')&&!e.target.closest('input,textarea,button,select,[contenteditable]')){
      e.preventDefault();openTerminal()
    }
  });

  function notifyVisits(){
    if(!visits||!frame?.contentWindow)return;
    frame.contentWindow.postMessage({type:'enadorry-visits',name:'Enadorry',num:visits.num},onDisk||frame.srcdoc?'*':location.origin)
  }
  function openTerminal(run=false,theme=''){
    if(term.open)return;
    if(viewer.open)viewer.close();
    else previousFocus=document.activeElement;
    terminalHash=/^#tty-\d+$/.test(location.hash)?location.hash:'';
    const validTheme=/^(0[1-9]|1[0-2])$/.test(theme)?theme:'';
    frame=document.createElement('iframe');
    frame.title='enadorry.dev / Terminal';
    frame.addEventListener('load',notifyVisits);
    const offline=$('#terminal-source');
    if(offline){
      // The portable preview contains an exact offline copy of the terminal.
      const raw=new TextDecoder().decode(Uint8Array.from(atob(offline.textContent),c=>c.charCodeAt(0)));
      frame.srcdoc=raw.replace('<html lang="en">','<html lang="en" data-theme="'+validTheme+'" data-run="'+(run?'sl':'')+'">');
    }else{
      frame.src='/terminal.html?embed=1'+(run?'&run=sl':'')+(validTheme?'#tty-'+validTheme:'')
    }
    host.replaceChildren(frame);openDialog(term)
  }
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-terminal]');
    if(!btn||((e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)&&!onDisk))return;
    e.preventDefault();openTerminal(btn.dataset.run==='sl')
  });
  term.addEventListener('close',()=>{
    if(term.open)return;
    host.replaceChildren();frame=null;
    if(terminalHash&&location.hash===terminalHash)history.replaceState(null,'',location.pathname+location.search);
    terminalHash=''
  });
  addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||e.data?.type!=='enadorry-close')return;
    if(e.origin!==location.origin && !(onDisk&&e.origin==='null'))return;
    term.close();
    if(e.data.hash==='#links'){
      location.hash='links';$('#links').scrollIntoView({block:'start'})
    }
  });
  const oldSections=new Set('site-favicon home motion resume content art channel onair line listen enlarge journey total hint queue works keyword match-count results clear-tools pick folio empty work-1 work-2 work-3 work-4 work-5 work-6 notes notes-title note-status note-list note-more about about-title concept linear-project-image linear-project-title linear-project-description linear-project-link soundscape soundscape-title sound-title sound-status sound-mode sound-volume-out sound-volume sound-auto music music-status music-list faq contact contact-title copy-email copy-status mutual-links-title note-reader note-reader-close note-reader-title note-reader-body note-reader-notice note-reader-source sound-dock-name sound-play sound-mute view-data viewer caption dismiss canvas view-image legend frame-num scale factor to-work mark-status'.split(' '));
  function route(){
    const hash=location.hash.slice(1);
    const match=hash.match(/^tty-(0[1-9]|1[0-2])$/);
    if(match){openTerminal(false,match[1]);return}
    if(hash==='mutual-links-title'){$('#links').scrollIntoView();return}
    if(hash==='notes-title'){$('#notes').scrollIntoView();return}
    if(hash==='about-title'){$('#about').scrollIntoView();return}
    if(hash==='contact-title'){$('#contact').scrollIntoView();return}
    if(oldSections.has(hash)&&!['home','content','works','notes','about','contact'].includes(hash)){
      location.replace((onDisk?'https://enadorry.dev':'')+'/classic.html#'+hash)
    }
  }
  addEventListener('hashchange',route);
  route();
  // This terminal only dispatches local portfolio actions. It never evaluates input.
  const shellInput=$('#shell-input'), shellOut=$('#shell-out'), commands=$$('.examples [data-command]');
  const historyItems=[];
  let historyPosition=0,draft='',lastCommand='whoami',shellVisible=true;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const entries=['whoami','ls','links','visits','clear','terminal','ascii cat',...commands.map(b=>b.dataset.command)];
  new IntersectionObserver(([entry])=>{shellVisible=entry.isIntersecting}).observe(shellOut);
  const frozen=()=>!shellVisible||reduceMotion.matches||!!$('dialog[open]');
  const wordmark="                      █\n                      █\n ███  ████   ███   ████  ███  █ ██ █ ██ █   █\n█   █ █   █     █ █   █ █   █ ██   ██   █   █\n█████ █   █  ████ █   █ █   █ █    █    █   █\n█     █   █ █   █ █   █ █   █ █    █    █   █\n ████ █   █  ████  ████  ███  █    █     ████\n                                            █\n                                         ███";
  function welcome(){
    const logo=document.createElement('pre');logo.className='word-art';logo.setAttribute('aria-hidden','true');logo.textContent=wordmark;
    shellOut.append(logo,'enadorry / Shuhei Egawa\n',say('「help」でコマンド一覧を表示します。','Type “help” to list commands.'))
  }
  function showLinks(items){
    for(const [label,url] of items){
      const a=document.createElement('a');a.href=url;a.textContent=label+' ↗';
      if(!url.startsWith('#')){a.target='_blank';a.rel='noopener'}
      shellOut.append(a)
    }
  }
  function command(raw,remember=true){
    const input=raw.trim().replace(/\s+/g,' '),cmd=input.toLowerCase();
    if(!cmd)return;
    if(remember){
      if(historyItems.at(-1)!==input)historyItems.push(input);
      if(historyItems.length>40)historyItems.shift();
      historyPosition=historyItems.length;draft='';shellInput.value=''
    }
    lastCommand=cmd;$('#shell-history').hidden=cmd==='clear';
    $('#shell-last').textContent=input;shellOut.replaceChildren();shellOut.scrollTop=0;
    commands.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.command===cmd)));
    $('#shell-read').textContent=say('実行しました ','Ran ')+cmd;
    if(cmd==='clear')return;
    if(cmd==='whoami'){welcome();return}
    if(cmd==='terminal'){openTerminal();return}
    if(cmd==='help'){
      shellOut.textContent=say(
        'whoami     プロフィール\nls         作品一覧\nlinks      相互リンク・連絡先\nvisits     累計アクセス数\nsl         蒸気機関車\ndonut      回転ドーナツ\ncmatrix    文字の雨\naquarium   水族館\nfireworks  花火\nstarfield  星空\nascii cat  猫を表示\nterminal   フル版を開く\nclear      表示を消去',
        'whoami     Profile\nls         All projects\nlinks      Friends and contact\nvisits     Site visits\nsl         Steam locomotive\ndonut      Spinning torus\ncmatrix    Digital rain\naquarium   Swimming fish\nfireworks  Fireworks\nstarfield  Star flight\nascii cat  A cat\nterminal   Open full terminal\nclear      Clear display');
      return
    }
    if(cmd==='ls'){
      all.forEach((item,i)=>{
        const a=document.createElement('a'),source=$('a',item);
        a.textContent=String(i+1).padStart(2,'0')+'  '+$('.work-title',item).textContent;
        a.href=source?source.href:'#works';
        if(!source)a.onclick=e=>{e.preventDefault();detail($('[data-open]',item))};
        else if(source.target){a.target=source.target;a.rel='noopener'}
        shellOut.append(a)
      });return
    }
    if(cmd==='links'){showLinks([[$('.friend strong').textContent,$('.friend').href],['GitHub','https://github.com/enadorry'],['Contact','#contact']]);return}
    if(cmd==='visits'){
      if(visits){const digits=$('#digits').cloneNode(true);digits.removeAttribute('id');digits.removeAttribute('aria-hidden');shellOut.append(digits)}
      else shellOut.textContent=published?say('集計データを取得できません。','Visit count unavailable.'):say('プレビューでは訪問数を加算しません。','Visit counting is off in preview.');
      return
    }
    if(cmd==='ascii cat'){shellOut.textContent='  /\\_/\\\n ( o.o )\n  > ^ <';return}
    if(cmd==='sl'){runSteamLocomotive(shellOut,()=>reduceMotion.matches);return}
    if(asciiShows.run(cmd,shellOut,shellInput,frozen)){
      const stopped=()=>{if(!shellOut.firstChild){$('#shell-history').hidden=true;commands.forEach(b=>b.setAttribute('aria-pressed','false'))}};
      $('button',shellOut)?.addEventListener('click',stopped);
      return
    }
    shellOut.textContent=say('コマンドが見つかりません。「help」で一覧を表示します。','Command not found. Try “help”.')
  }
  $('#shell-form').addEventListener('submit',e=>{e.preventDefault();command(shellInput.value||'help')});
  commands.forEach(b=>b.addEventListener('click',()=>command(b.dataset.command)));
  $('#shell-clear').addEventListener('click',()=>command('clear'));
  shellInput.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      if(historyPosition===historyItems.length)draft=shellInput.value;
      historyPosition=Math.min(historyItems.length,Math.max(0,historyPosition+(e.key==='ArrowUp'?-1:1)));
      shellInput.value=historyItems[historyPosition]??draft;
      shellInput.setSelectionRange(shellInput.value.length,shellInput.value.length)
    }
    if(e.key==='Tab'&&!e.shiftKey&&shellInput.value){
      const hits=entries.filter(s=>s.startsWith(shellInput.value.toLowerCase()));
      if(hits.length===1&&hits[0]!==shellInput.value){e.preventDefault();shellInput.value=hits[0]}
    }
  });
  document.addEventListener('language',()=>{if(['whoami','help','visits','ls','links'].includes(lastCommand))command(lastCommand,false)});
  command('whoami',false);

  // Let visitors copy a link even on browsers without Clipboard permissions.
  const notice=$('#notice');
  let toastId;
  function toast(text){
    notice.textContent=text;notice.classList.add('active');
    clearTimeout(toastId);toastId=setTimeout(()=>notice.classList.remove('active'),2500);
  }
  const reveal=$('#show-banner'),banner=$('#banner-box');
  reveal.addEventListener('click',()=>{
    banner.hidden=!banner.hidden;
    reveal.setAttribute('aria-expanded',String(!banner.hidden));
    if(!banner.hidden)banner.scrollIntoView({block:'nearest'})
  });
  for(const btn of $$('[data-copy]'))btn.addEventListener('click',async()=>{
    const kind=btn.dataset.copy;
    const text=kind==='banner'?$('#banner-code').textContent:kind==='link'?'https://enadorry.dev/':'enadorry@enadorry.dev';
    let done=false;
    try{await navigator.clipboard.writeText(text);done=true}catch{
      const box=document.createElement('textarea');
      box.className='sr';box.value=text;body.append(box);box.select();
      try {done=document.execCommand('copy')}catch{}box.remove();btn.focus({preventScroll:true})
    }
    if(done){
      const use=$('use',btn);
      use.setAttribute('href','#i-check');setTimeout(()=>use.setAttribute('href','#i-copy'),1600);
      toast(say('コピーしました','Copied'))
    }else window.prompt(say('この内容をコピーしてください','Copy the text below'),text)
  });

  // Use verified, static article links if the optional note feed is unavailable.
  async function freshNotes(){
    try{
      const res=await fetch('/api/notes',{cache:'no-store',signal:AbortSignal.timeout(6500)});
      if(!res.ok)return;
      const {items}=await res.json();
      if(!Array.isArray(items))return;
      const rows=$('#journal');
      if(rows.contains(document.activeElement))return;
      const all=new Map();
      for(const row of $$('li',rows))all.set($('a',row).href,{date:$('time',row).dateTime,row});
      for(const item of items){
        const {url,title,date}=item??{};
        if(typeof url!=='string'||!/^https:\/\/note\.com\/enadorry\/n\/[a-z0-9]+\/?$/i.test(url)||
           typeof title!=='string'||!title.trim()||!Number.isFinite(Date.parse(date)))continue;
        const key=url.replace(/\/$/,'');
        if(all.has(key))continue;
        const day = new Date(Date.parse(date)+9*3600000).toISOString().slice(0,10);
        const row=document.createElement('li'),a=document.createElement('a'),when=document.createElement('time'),span=document.createElement('span');
        a.href=key;a.target='_blank';a.rel='noopener';a.className='article';
        when.dateTime=day;when.textContent=day.replaceAll('-','.');
        span.lang='ja';span.textContent=title.trim();a.append(when,span,icon('diag'));row.append(a);
        all.set(key,{date:day,row})
      }
      const ordered=[...all.values()].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(x=>x.row);
      if(ordered.some((row,index)=>row!==rows.children[index]))rows.replaceChildren(...ordered)
    }catch{}
  }
  const digitShapes=[
    [' _ ','| |','|_|'],['   ','  |','  |'],[' _ ',' _|','|_ '],[' _ ',' _|',' _|'],['   ','|_|','  |'],
    [' _ ','|_ ',' _|'],[' _ ','|_ ','|_|'],[' _ ','  |','  |'],[' _ ','|_|','|_|'],[' _ ','|_|',' _|']
  ];
  async function countOnce(){
    try {
      const res=await fetch('https://count.getloli.com/record/@Enadorry',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(12000)});
      if(!res.ok)return;
      const {name,num}=await res.json();
      if(name!=='Enadorry'||!Number.isSafeInteger(num)||num<0)return;
      visits={name,num};
      const d=Array.from(String(num).padStart(7,'0'),v=>digitShapes[Number(v)]);
      const pre=$('#digits');
      pre.textContent=[0,1,2].map(row=>d.map(g=>g[row]).join(' ')).join('\n');
      pre.hidden=false;$('#count-status').hidden=true;
      pre.parentElement.setAttribute('aria-label',num+' total visits');
      notifyVisits();
    }catch{}
  }
  if(published){
    countOnce();freshNotes();
    const socials=document.createElement('script');socials.src='/social-settings.js';document.head.append(socials)
  }
})();
