/* Wave studies for enadorry.dev. Parametric surface, streamlines and audio, no texture assets. */
(() => {
  'use strict';
  const art = document.getElementById('instrument');
  if (!art) return;
  const tau = Math.PI * 2, {sin, cos, hypot, min, max, abs, PI} = Math;
  const clamp = (x, a=0, b=1) => min(b, max(a, x));
  const el = id => document.getElementById(id);
  const surface = el('surface');
  const tile = surface.parentElement;
  const particles = el('particles'), orbit = el('orbit'), scope = el('scope');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const play = el('motion-toggle'), reset = el('art-reset');
  let paused = reduce.matches, visible = true, t = 0, last = 0, nextFrame = 0;
  let yaw = 0, pitch = 0, drag = null, covered = false;
  let X = .656, Y = .454, Z = .819;
  let drawSurface;
  const gl = surface.getContext('webgl2', {
    antialias:true, alpha:true, depth:true, stencil:false,
    powerPreference:'low-power', preserveDrawingBuffer:true
  });
  // The surface is a closed tube. Its changing local frame defines the direction
  // of the fine ridges, so they follow the flow at any viewing angle.
  const vertex = '#version 300 es\n'+[
    'precision highp float;',
    'in vec2 uv;',
    'uniform vec2 scale,offset;',
    'uniform vec3 angles;',
    'out vec3 P, N;',
    'out vec4 data;',
    'const float PI=3.14159265;',
    'const float TAU=2.*PI;',
    'mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}',
    'vec3 shape(float u,float v,float t){',
    ' float f=u+.10*sin(3.*u+.44*t);',
    ' float major=1.035+.145*cos(3.*u-.23*t+1.1)+.060*sin(2.*u+.38*t);',
    ' float a=v+u+.3*sin(u*2.+.21*t)+.20*t;',
    ' float w=.55+.105*cos(2.*u+.41*t-.5)+.05*sin(3.*u-.23*t);',
    ' float fold=.23*cos(3.*a+1.2*sin(2.*u-t*.23))+.10*sin(4.*v-3.*u+.54*t)+.055*cos(7.*v-4.*u-.4*t);',
    ' float minor=w*(1.+fold);',
    ' float r=major+minor*cos(v);',
    ' float z=.46*sin(2.*u+.34*t+.67)+.20*cos(3.*u-.18*t+1.)+minor*sin(v);',
    ' vec3 p=vec3(r*cos(f)*1.065,r*sin(f)*.985,z);',
    ' p.yz=rot(-.59+.105*cos(.35*t)+angles.x)*p.yz;',
    ' p.xz=rot(-.24+.14*sin(t*.21)+angles.y)*p.xz;',
    ' p.xy=rot(.48+.135*sin(.29*t))*p.xy;',
    ' return p;',
    '}',
    'void main(){',
    ' float u=uv.x*TAU,v=uv.y*TAU,t=angles.z;',
    ' vec3 p=shape(u,v,t);',
    ' vec3 du=shape(u+.002,v,t)-p,dv=shape(u,v+.002,t)-p;',
    ' N=normalize(cross(du,dv)); P=p;',
    ' float fold=uv.y*86.+uv.x*12.+.36*sin(v*4.-u*3.+t*.38)+.85*sin(3.*u+t*.21)+t*.4;',
    ' float hue=.5+.33*cos(v+1.1*sin(u*3.+.2*t))+.21*cos(u*3.+t*.20)+.08*sin(2.*v-u*2.-t*.12);',
    ' float ao=cos(v)*.5+.5;',
    ' data=vec4(fold,hue,ao,uv.x);',
    ' gl_Position=vec4(scale*(p.xy+offset),-.275*p.z,1.);',
    '}'
  ].join('\n');
  const fragment = '#version 300 es\n'+[
    'precision highp float;',
    'in vec3 P,N;',
    'in vec4 data;',
    'out vec4 color;',
    'void main(){',
    ' vec3 n=normalize(N),l=normalize(vec3(-.36,.72,.9));',
    ' float wrap=clamp(dot(n,l)*.58+.5,0.,1.);',
    ' float f=data.x;float feather=clamp(fwidth(f)*.65,.018,.50);',
    ' float q=fract(f);',
    ' float seam=1.-smoothstep(.012,.085+feather,min(q,1.-q));',
    ' float fin=pow(sin(q*3.14159265),.46);',
    ' float glint=pow(max(0.,sin(6.2831853*q-.1)),3.);',
    ' float edge=pow(max(0.,1.-abs(n.z)),2.);',
    ' float ao=clamp(.73+.27*data.z+.126*P.z,.40,1.);',
    ' float hue=smoothstep(.09,.91,data.y+.105*P.y);',
    ' vec3 low=mix(vec3(.0,.25,.34),vec3(.015,.36,.21),hue);',
    ' vec3 mid=mix(vec3(.035,.788,.91),vec3(.17,.91,.585),smoothstep(.0,.62,hue));',
    ' mid=mix(mid,vec3(.74,1.,.35),smoothstep(.54,1.,hue));',
    ' vec3 lit=mix(low,mid,clamp(.04+wrap*ao*1.18+.04*P.z,0.,1.));',
    ' float spec=pow(max(dot(n,normalize(vec3(-.28,.36,1.))),0.),12.);',
    ' float detail=1.-smoothstep(.3,.76,feather);',
    ' lit*=.96+.06*wrap+(.13*(fin-1.)-.25*seam)*detail;',
    ' lit=mix(lit,vec3(.933,1.,.985),clamp(.14*glint*detail+.36*spec+.17*edge+.07*wrap,0.,.88));',
    ' float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.545);',
    ' color=vec4(lit+.012*(grain-.5),1.);',
    '}'
  ].join('\n');
  function prepareGL(){
    if (!gl) throw new Error('2D');
    function compile(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    const vert=compile(gl.VERTEX_SHADER,vertex),frag=compile(gl.FRAGMENT_SHADER,fragment);
    gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
    gl.deleteShader(vert);gl.deleteShader(frag);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const ux=202, vy=144;
    const v=new Float32Array((ux+1)*(vy+1)*2),idx=new Uint16Array(ux*vy*6);
    let ptr=0,ix=0;
    for(let i=0;i<=ux;i++)for(let j=0;j<=vy;j++){
      v[ptr++]=i/ux;v[ptr++]=j/vy;
      if(i<ux&&j<vy){
        const a=i*(vy+1)+j,b=a+vy+1;
        idx[ix++]=a;idx[ix++]=b;idx[ix++]=a+1;
        idx[ix++]=a+1;idx[ix++]=b;idx[ix++]=b+1;
      }
    }
    const loc=gl.getAttribLocation(program,'uv');
    const uv=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,uv);
    gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    gl.clearColor(0,0,0,0);
    const scale=gl.getUniformLocation(program,'scale'),angles=gl.getUniformLocation(program,'angles');
    surface.dataset.renderer='webgl2';
    // Fit the orthographic camera to a sparse sample of the actual moving
    // geometry. This preserves the framing when panels change shape.
    const offset=gl.getUniformLocation(program,'offset');
    function camera(t,w,h){
      let l=4,r=-4,b=4,top=-4;
      const p=-.59+.105*cos(.35*t)+pitch,q=-.24+.14*sin(.21*t)+yaw,k=.48+.135*sin(.29*t);
      const cp=cos(p),sp=sin(p),cq=cos(q),sq=sin(q),ck=cos(k),sk=sin(k);
      for(let i=0;i<40;i++){
        const u=i*tau/40,f=u+.10*sin(3*u+.44*t);
        const a=1.035+.145*cos(3*u-.23*t+1.1)+.060*sin(2*u+.38*t);
        const u0=u+.3*sin(u*2+.21*t)+.20*t;
        const base=.55+.105*cos(2*u+.41*t-.5)+.05*sin(3*u-.23*t);
        const h0=.46*sin(2*u+.34*t+.67)+.20*cos(3*u-.18*t+1);
        const x0=cos(f)*1.065,y0=sin(f)*.985;
        for(let j=0;j<24;j++){
          const v=j*tau/24;
          const radius=base*(1+.23*cos(3*(v+u0)+1.2*sin(2*u-t*.23))+.10*sin(4*v-3*u+.54*t)+.055*cos(7*v-4*u-.4*t));
          const axis=a+radius*cos(v),z=h0+radius*sin(v);
          const y=axis*y0*cp-z*sp, x=axis*x0*cq-(axis*y0*sp+z*cp)*sq;
          const px=x*ck-y*sk,py=y*ck+x*sk;
          l=min(l,px);r=max(r,px);b=min(b,py);top=max(top,py);
        }
      }
      const zoom=.85*min(w/(r-l),h/(top-b));
      gl.uniform2f(scale,2*zoom/w,2*zoom/h);
      gl.uniform2f(offset,-(r+l)*.5,-(b+top)*.5)
    }
    return (time)=>{
      const w=surface.width,h=surface.height;
      gl.viewport(0,0,w,h);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      camera(time,w,h);
      gl.uniform3f(angles,pitch,yaw,time);
      gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
    };
  }
  function useFallback(){
    surface.dataset.renderer='canvas2d';
    const copy = el('strand');
    surface.hidden=true;copy.hidden=false;
    const c=copy.getContext('2d');
    return (time)=>{
      const w=copy.width,h=copy.height,r=min(w,h)*.26;
      c.clearRect(0,0,w,h);
      c.lineWidth=max(1,r*.008);
      const grad=c.createLinearGradient(0,h*.75,w,.15*h);
      grad.addColorStop(0,'#167989');grad.addColorStop(.28,'#00bfc4');grad.addColorStop(.6,'#00a578');grad.addColorStop(1,'#a8ec34');
      c.strokeStyle=grad;
      c.globalAlpha=.82;
      for(let i=0;i<124;i++){
        const v=i*tau/124;
        c.beginPath();
        for(let j=0;j<=200;j++){
          const u=j*tau/200, a=3*u+.42*time+yaw, b=2*u+pitch;
          const m=.52+.14*cos(a+3*v)+.06*cos(4*v-a);
          const rad=1.12+.12*sin(3*u+.2*time)+m*cos(v+b);
          const x=rad*cos(u), y=rad*sin(u), z=.48*sin(b+.26*time)+m*sin(v+b);
          const px=x*.9-y*.25+z*.3,py=y*.74+x*.35+z*.57;
          c.lineTo(w/2+r*px,h/2+r*py);
        }c.stroke();
      }
    }
  }
  try{ drawSurface=prepareGL() }catch{ drawSurface=useFallback() }
  surface.addEventListener('webglcontextlost',e=>{e.preventDefault();drawSurface=useFallback();size()});
  surface.addEventListener('webglcontextrestored',()=>{try{drawSurface=prepareGL();surface.hidden=false;el('strand').hidden=true;size()}catch{}});
  // Deterministic samples keep the field continuous across a resize.
  const rnd = (()=>{let n=4194;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})();
  const dots=Array.from({length:3500},()=>[rnd(),rnd(),rnd(),rnd()]);
  const contexts = [particles,orbit,scope].map(c=>c.getContext('2d'));
  function plot(c, kind, time){
    const {width:w,height:h}=c.canvas;
    const r=min(w,h),dpr=w/c.canvas.parentElement.clientWidth;
    if(!r)return;
    c.clearRect(0,0,w,h);
    if(kind===0){
      // Advection around a moving eddy. A soft repulsion follows the pointer.
      const th=time*.09;
      const cx=w*(.52+.075*sin(th)),cy=h*(.48+.08*cos(1.3*th));
      c.fillStyle='#006851';
      const limit=min(dots.length,max(720,w*h/(dpr*dpr*19)));
      for(let i=0;i<limit;i++){
        const [j,k,m,f]=dots[i];
        const angle=k*tau + th*(.45+1.2*m) + 1.1*sin(6*j+time*.22);
        const shrunk=powcurve(j);
        const radius=(.128+shrunk*.66+.048*sin(3*angle+7*j+th*3)+.025*sin(5*angle+12*j-.28*time));
        let x=cx+(w*.62+r*.42)*cos(angle)*radius;
        let y=cy+r*sin(angle)*radius*(.9+.15*cos(th+2*j));
        const a=x/w-pointer.x,b=y/h-pointer.y;
        const force=pointer.power*.065/(.05+a*a+b*b);
        x+=a*force*r;y+=b*force*r;
        const sz=dpr*(.65+1.75*f*f);
        c.globalAlpha=.40+.55*m;
        c.fillRect(x,y,sz,sz);
      }
      c.globalAlpha=1;
    }else if(kind===1){
      // Cross-sections of a continuously twisting closed loop.
      const rad=r*.293, q=.27*sin(time*.24),lean=.52+q;
      c.lineWidth=dpr*.82;
      c.strokeStyle='#008675';
      for(let i=0;i<82;i++){
        const a=tau*i/82+.105*time;
        const X=rad*.92*cos(a),Y=rad*.625*sin(a);
        const R=rad*(.45+.13*cos(3*a+.48*time));
        const shear=.58*cos(a*2+time*.36);
        c.globalAlpha=.72+.24*cos(a);
        c.beginPath();
        for(let k=0;k<=64;k++){
          const v=k*tau/64;
          const x=X+R*(cos(v)*cos(a)+sin(v)*sin(a)*shear);
          const y=Y+R*(sin(a)*cos(v)*.74-sin(v)*(.62+shear*cos(a)));
          c.lineTo(w*.50+x*cos(lean)-y*sin(lean),h*.5+y*cos(lean)+x*sin(lean));
        }
        c.closePath();c.stroke();
      }
      c.globalAlpha=1;
    }else{
      const step=max(12,roundStep(w/dpr/28))*dpr;
      c.strokeStyle='rgba(0,117,104,.36)';c.lineWidth=dpr*.7;c.beginPath();
      for(let u=w*.5;u<w+step/2;u+=step)for(let x of [u,w-u]){c.moveTo(x,0);c.lineTo(x,h)}
      for(let u=h*.5;u<h+step/2;u+=step)for(let y of [u,h-u]){c.moveTo(0,y);c.lineTo(w,y)}
      c.stroke();
      c.strokeStyle='rgba(0,110,103,.77)';c.lineWidth=dpr*.82;
      for(let j=0;j<13;j++){
        c.beginPath();
        for(let i=0;i<204;i++){
          const u=i/203,x=w*u;
          const y=h*(.50+(.115+.26*Math.pow(sin(PI*u+.25*sin(time*.38)),2))*sin(u*10.7+time*.63+j*.18)*cos(u*5.1-.47*time-.082*j));
          c.lineTo(x,y);
        }c.stroke();
      }
    }
  }
  function powcurve(z){return z*.72+z*z*.28}
  function roundStep(z){return Math.max(1,Math.round(z))}
  const pointer={x:0,y:0,power:0,active:false};
  particles.parentElement.addEventListener('pointermove',e=>{
    const rect=particles.getBoundingClientRect();
    pointer.x=(e.clientX-rect.x)/rect.width;pointer.y=(e.clientY-rect.y)/rect.height;
    pointer.active=true;
  });
  particles.parentElement.addEventListener('pointerleave',()=>pointer.active=false);
  function paint(){
    if(!surface.width||!visible||covered||document.hidden)return;
    pointer.power+=((pointer.active?1:0)-pointer.power)*.12;
    drawSurface(t+5.8);
    contexts.forEach((c,i)=>plot(c,i,t));
  }
  function size(){
    let dpr=min(window.devicePixelRatio||1,2);
    // Supersample thin curves on ordinary screens. Cap the backing store on 4K.
    const targets=[surface,el('strand'),particles,scope,orbit].filter(c=>!c.hidden).map(c=>{
      const box=c.parentElement.getBoundingClientRect();
      const s=min(max(c===surface?1.35:1.45,dpr),1130/max(box.width,box.height));
      return [c,roundStep(box.width*s),roundStep(box.height*s)];
    });
    for (const [c,w,h] of targets){if(c.width!==w)c.width=w;if(c.height!==h)c.height=h}
    paint()
  }
  function run(ms){
    nextFrame=0;
    if(!visible||covered||document.hidden||paused)return;
    const delta=ms-last;
    if(delta>=32){
      t+=min(delta*.001,.09);last=ms;
      paint()
    }
    nextFrame=requestAnimationFrame(run)
  }
  function schedule(){
    if(nextFrame)cancelAnimationFrame(nextFrame);
    if(!visible||covered||document.hidden)return;
    last=performance.now();paint();
    if(!paused)nextFrame=requestAnimationFrame(run);
  }
  function toggleLabel(){
    const en=document.documentElement.lang==='en';
    const label=paused?(en?'Play motion':'動きを再生'):(en?'Pause motion':'動きを止める');
    play.setAttribute('aria-label',label);play.title=label;
    play.classList.toggle('paused',paused)
  }
  play.addEventListener('click',()=>{paused=!paused;toggleLabel();schedule()});
  document.addEventListener('language',toggleLabel);
  reduce.addEventListener('change',()=>{paused=reduce.matches;toggleLabel();schedule()});
  const split=el('split-x'),hi=el('split-y'),lo=el('split-z');
  let resizeFrame=0;
  function layout(){
    art.style.setProperty('--x',X*100+'%');art.style.setProperty('--y',Y*100+'%');art.style.setProperty('--z',Z*100+'%');
    for(const [handle,v] of [[split,X],[hi,Y],[lo,Z]])handle.setAttribute('aria-valuenow',Math.round(v*100));
    if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;size()})
  }
  function moveHandle(handle,value){
    if(handle===split)X=clamp(value,.38,.80);
    if(handle===hi)Y=clamp(value,.22,.74);
    if(handle===lo)Z=clamp(value,.40,.90);
    layout()
  }
  reset.addEventListener('click',()=>{
    X=.656;Y=.454;Z=.819;pitch=yaw=t=0;pointer.power=0;layout()
  });
  function bind(part){
    part.addEventListener('pointerdown',e=>{
      if(e.button!==0||drag)return;
      const box=art.getBoundingClientRect();
      drag={part,id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,w:box.width,h:box.height,X,Y,Z};
      part.setPointerCapture(e.pointerId);art.classList.add('moving');
    });
    part.addEventListener('pointermove',e=>{
      if(!drag||drag.id!==e.pointerId||drag.part!==part)return;
      const u=(e.clientX-drag.x)/drag.w,v=(e.clientY-drag.y)/drag.h;
      if(part===tile){yaw=drag.yaw+u*6;pitch=drag.pitch+v*4;paint();return}
      if(part===split)moveHandle(part,drag.X+u);
      else {
        X=clamp(drag.X+u,.38,.80);
        moveHandle(part,(part===hi?drag.Y:drag.Z)+v)
      }
    });
    const end=()=>{drag=null;art.classList.remove('moving')};
    part.addEventListener('lostpointercapture',end);
    part.addEventListener('pointercancel',end);
    part.addEventListener('keydown',e=>{
      const dir={'ArrowRight':1,'ArrowDown':1,'ArrowLeft':-1,'ArrowUp':-1}[e.key];
      if(!dir)return;
      e.preventDefault();
      const horiz=e.key==='ArrowRight'||e.key==='ArrowLeft';
      if(part===tile){if(horiz)yaw+=dir*.18;else pitch+=dir*.18;paint();return}
      if(part===split||horiz)moveHandle(split,X+dir*.025);
      else moveHandle(part,(part===hi?Y:Z)+dir*.025)
    });
  }
  [tile,split,hi,lo].forEach(bind);
  new ResizeObserver(size).observe(art);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()},{rootMargin:'80px'}).observe(art);
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('overlay',e=>{covered=e.detail;schedule()});
  addEventListener('pageshow',schedule);
  addEventListener('pagehide',()=>{cancelAnimationFrame(nextFrame);nextFrame=0});
  toggleLabel();layout();schedule()
})();
