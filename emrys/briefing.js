'use strict';
(() => {
  const demo=document.getElementById('briefing');
  if(!demo||typeof briefingSlides==='undefined'||!briefingSlides.length)return;
  const slides=briefingSlides;
  const image=demo.querySelector('.slide-art');
  const choices=demo.querySelector('.slide-choices');
  const status=demo.querySelector('.slide-status');
  const notes=demo.querySelector('.slide-notes p');
  const slideUrl=i=>'example/slide-'+(i+1)+'.png';
  let index=0,start=null;
  function select(i){
    index=(i+slides.length)%slides.length;
    const s=slides[index];
    image.src=slideUrl(index);
    image.alt=[s.title,...s.points].join('. ');
    status.textContent='Slide '+(index+1)+' of '+slides.length;
    notes.textContent=s.notes;
    Array.from(choices.children).forEach((button,n)=>{
      button.setAttribute('aria-pressed',String(index===n));
      button.tabIndex=index===n?0:-1;
    });
  }
  slides.forEach((slide,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label','Slide '+(i+1)+', '+slide.title);
    const thumbnail=document.createElement('img');
    thumbnail.src=slideUrl(i);
    thumbnail.alt='';
    thumbnail.loading='lazy';
    thumbnail.width=128;thumbnail.height=72;
    button.append(thumbnail);
    button.addEventListener('click',()=>select(i));
    choices.append(button);
  });
  demo.querySelector('.back-slide').onclick=()=>select(index-1);
  demo.querySelector('.next-slide').onclick=()=>select(index+1);
  demo.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const keys={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:slides.length-1};
    if(!Object.hasOwn(keys,event.key))return;
    event.preventDefault();
    select(keys[event.key]);
    if(choices.contains(event.target))choices.children[index].focus({preventScroll:true});
  });
  image.addEventListener('touchstart',event=>{
    start=event.touches.length===1?event.touches[0]:null;
  },{passive:true});
  image.addEventListener('touchend',event=>{
    if(!start)return;
    const end=event.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.5)select(index+(dx<0?1:-1));
  },{passive:true});
  select(0);
  for(const part of demo.querySelectorAll('[hidden]'))part.hidden=false;
})();
