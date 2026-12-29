'use strict';
(() => {
  const chapters=document.getElementById('chapters');
  const links=Array.from(chapters.querySelectorAll('.jump a'));
  const sections=links.map(a=>document.querySelector(a.hash));
  const compact=matchMedia('(max-width: 1040px)');
  const sync=()=>{ chapters.open=!compact.matches; };
  sync();
  compact.addEventListener('change',sync);
  chapters.querySelector('summary').addEventListener('click',e=>{
    if(!compact.matches)e.preventDefault();
  });
  chapters.addEventListener('click',e=>{
    if(compact.matches&&e.target.closest('a'))chapters.open=false;
  });
  document.addEventListener('keydown',event=>{
    if(compact.matches&&event.key==='Escape'&&chapters.open){
      chapters.open=false;
      chapters.querySelector('summary').focus();
    }
  });
  function highlight(){
    const atBottom=scrollY+innerHeight>=document.documentElement.scrollHeight-5;
    const i=atBottom?links.length-1:sections.findLastIndex(s=>s.getBoundingClientRect().top<=innerHeight*.34);
    links.forEach((a,n)=>{
      if(n===i)a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',highlight,{passive:true});
  addEventListener('resize',highlight);
  highlight();
  const printButton=document.querySelector('.print');
  printButton.hidden=false;
  printButton.addEventListener('click',()=>window.print());
})();
