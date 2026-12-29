'use strict';
const el = id => document.getElementById(id);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
(function delivery(){
  const svg = (tag, attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    return node;
  };
  const stops=[[95,260],[330,256],[250,99],[444,85],[335,365],[590,219]];
  // Geometry is illustrative. Edges store minutes, independent of screen distance.
  const paths=[
    'M95 260L173 236 215 268 330 256','M330 256L443 239 487 252 590 219',
    'M95 260L152 200 141 150 250 99','M250 99L339 114 444 85','M444 85L505 139 565 128 590 219',
    'M95 260L176 336 244 320 335 365','M335 365L400 321 435 278 530 276 590 219'
  ];
  const roads=paths.map(d=>svg('path',{d}));
  const pins=stops.map(([cx,cy],i)=>svg('circle',{cx,cy,r:i===0||i===5?14:8}));
  el('roads').append(...roads);
  el('markers').append(...pins);
  const slider=el('delay'), closure=el('closed'), van=el('van'), replay=el('replay');
  let frame, route=[];
  function stopTrip(){
    cancelAnimationFrame(frame);
    van.setAttribute('visibility','hidden');
  }
  function trip(){
    stopTrip();
    const lines=route.map(i=>roads[i]);
    const lengths=lines.map(r=>r.getTotalLength());
    const total=lengths.reduce((a,b)=>a+b,0);
    const start=performance.now();
    const tick=now=>{
      const progress=Math.max(0,(now-start)/1800);
      if(progress>=1){stopTrip();return;}
      let d=progress*total, i=0;
      while(d>lengths[i] && i<lines.length-1)d-=lengths[i++];
      const p=lines[i].getPointAtLength(d);
      van.setAttribute('cx',p.x);
      van.setAttribute('cy',p.y);
      van.setAttribute('visibility','visible');
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }
  function reroute(){
    const delay=Number(slider.value), closed=closure.checked;
    const edges=[[0,1,7+delay],[1,5,11],[0,2,9],[2,3,6],[3,5,9],[0,4,13],[4,5,16]];
    const active=(_,i)=>!closed||i<2||i>4;
    const distances=solve({n:6,edges:edges.filter(active),src:0});
    // Follow edges on which the distance equality holds, preferring Market in a tie.
    route=[];
    for(let node=5;node!==0;){
      const i=edges.findIndex(([u,v,w],i)=>active(null,i)&&node===v&&distances[u]!==null&&distances[u]+w===distances[v]);
      if(i===-1) throw Error('Unexpected disconnected route');
      route.unshift(i);
      node=edges[i][0];
    }
    const best=distances[5], name=['Market Street','','North Road','','','Park Road'][route[0]];
    const market=18+delay, other=closed?29:24;
    el('minutes').textContent=(delay?'+':'')+delay+' min';
    slider.setAttribute('aria-valuetext',delay+' minute delay');
    el('eta').querySelector('strong').textContent=best;
    el('eta').querySelector('span').textContent='via '+name;
    const delta=Math.abs(market-other), minutes=delta===1?'1 minute':delta+' minutes';
    el('saving').textContent=market===other ? 'Both routes take '+best+' minutes. The driver can stay on Market Street.' :
      (market<other ? 'The direct route is '+minutes+' faster than the next best option.' :
       'Taking '+name+' saves '+minutes+' compared with Market Street.');
    el('map-description').textContent='Depot to harbour via '+name+' in '+best+' minutes. '+el('saving').textContent;
    roads.forEach((p,i)=>{
      p.classList.toggle('best',route.includes(i));
      p.classList.toggle('shut',!active(null,i));
    });
    pins.forEach((p,n)=>p.classList.toggle('best',route.some(i=>edges[i][0]===n||edges[i][1]===n)));
    stopTrip();
  }
  function travel(){ if(!reduced.matches) trip(); }
  slider.addEventListener('input',reroute);
  slider.addEventListener('change',travel);
  closure.addEventListener('change',()=>{reroute();travel();});
  replay.onclick=trip;
  reduced.addEventListener('change',stopTrip);
  reroute();
  el('control').hidden=replay.hidden=false;
  const dialog=document.querySelector('dialog');
  el('code').textContent=solve.toString();
  el('inspect').onclick=()=>dialog.showModal();
  el('dismiss').onclick=()=>dialog.close();
  el('inspect').hidden=false;
})();

(function performanceChart(){
  // One digit per task. Remainder mod 3 gives marks, values 3–5 reached the cap.
  const rows=[...document.querySelectorAll('.measure')].map(node=>({
    node,name:node.querySelector('.measure-label span').textContent,
    tasks:Array.from(node.dataset.outcomes,(v,i)=>({
      id:node.dataset.prefix+String(i+1).padStart(2,'0'),marks:Number(v)%3,limit:Number(v)>=3
    }))
  }));
  const modes=[
    ['Overall score','marks earned','Each of the 144 tasks had two scoring criteria. Meeting one earned partial credit.',t=>t.marks],
    ['Full credit','tasks earned full credit','Both criteria had to be met. This includes nine answers that reached the output limit.',t=>Number(t.marks===2)],
    ['Full credit within limit','tasks met both conditions','These answers met both criteria and finished before reaching the output limit.',t=>Number(t.marks===2&&!t.limit)]
  ];
  const buttons=[...document.querySelectorAll('.select-metric button')];
  const percent=(value,base)=>(100*value/base).toFixed(1);
  function show(index){
    const [title,label,definition,count]=modes[index];
    let score=0,total=0;
    for(const {node,tasks} of rows){
      const value=tasks.reduce((s,t)=>s+count(t),0), max=tasks.length*(index===0?2:1);
      score+=value;total+=max;
      node.querySelector('strong').textContent=percent(value,max)+'%';
      node.querySelector('small').textContent=value+' / '+max;
      node.querySelector('.meter div').style.width=(100*value/max)+'%';
    }
    el('metric-name').textContent=title;
    document.querySelector('.number span').textContent=percent(score,total);
    el('fraction').textContent=score+' of '+total+' '+label;
    el('definition').textContent=definition;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i));
  show(0);
  document.querySelector('.select-metric').hidden=false;
  const dots=[];
  let chosen;
  function select(button){
    if(chosen){chosen.tabIndex=-1;chosen.classList.remove('chosen');}
    button.classList.add('chosen');
    button.tabIndex=0;
    chosen=button;
    el('point-readout').textContent=button.title;
  }
  for(const {name,tasks} of rows)for(const task of tasks){
    const dot=document.createElement('button');
    dot.type='button';
    dot.title=name+' · '+task.id+' · '+task.marks+' of 2 marks · '+(task.limit?'Reached output limit':'Finished within limit');
    dot.setAttribute('aria-label',dot.title);
    dot.dataset.score=task.marks;
    dot.tabIndex=-1;
    dot.classList.toggle('capped',task.limit);
    dot.onfocus=dot.onclick=()=>select(dot);
    dots.push(dot);
    el('points').append(dot);
  }
  el('points').onkeydown=event=>{
    const unit=getComputedStyle(el('points')).gridTemplateColumns.split(' ').length;
    const index=dots.indexOf(event.target);
    const next={ArrowRight:index+1,ArrowLeft:index-1,ArrowDown:index+unit,ArrowUp:index-unit,Home:0,End:dots.length-1}[event.key];
    if(next===undefined)return;
    event.preventDefault();
    dots[next]?.focus();
  };
  select(dots[0]);
  el('records').hidden=false;
})();


// E26. Plot both continuous signals and the shared samples at 1 kHz.
(function plot(){
  const graph=el('signal');
  const add=(type,attrs)=>{
    const node=document.createElementNS('http://www.w3.org/2000/svg',type);
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    graph.append(node);
  };
  const x=ms=>10+ms*62;
  const y=(hz,ms)=>104-82*Math.cos(2*Math.PI*hz*ms/1000);
  for(let ms=0;ms<=10;ms++)add('line',{x1:x(ms),x2:x(ms),y1:10,y2:198});
  add('line',{x1:10,x2:630,y1:104,y2:104});
  for(const hz of [730,270]){
    const points=Array.from({length:601},(_,i)=>x(i/60)+','+y(hz,i/60));
    add('polyline',{points:points.join(' '),class:'f'+hz});
  }
  for(let ms=0;ms<=10;ms++)add('circle',{cx:x(ms),cy:y(270,ms),r:5});
})();
