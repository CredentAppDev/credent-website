'use strict';
(() => {
  const choices = document.querySelector('.vs-choices');
  const buttons = [...document.querySelectorAll('.vs-choices button')];
  function choose(selected) {
    for (const button of buttons) {
      const current = selected === button;
      button.setAttribute('aria-pressed', String(current));
      document.getElementById(button.getAttribute('aria-controls')).hidden = !current;
    }
  }
  buttons.forEach(button => button.addEventListener('click', () => choose(button)));
  if (choices) {
    choose(buttons[0]);
    choices.hidden = false;
  }

  const figure = document.querySelector('.vs-film')?.closest('figure');
  if (!figure) return;
  const film = figure.querySelector('video');
  const start = figure.querySelector('.vs-start');
  const timeline = figure.querySelector('.vs-chapters');
  const chapters = [...figure.querySelectorAll('.vs-chapters button')];
  const fallback = figure.querySelector('.vs-fallback');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function highlight() {
    let active;
    for (const button of chapters) {
      if (Number(button.dataset.start) <= film.currentTime) active = button;
    }
    for (const button of chapters) {
      if (button === active) button.setAttribute('aria-current', 'time');
      else button.removeAttribute('aria-current');
    }
  }
  function showControls() {
    start.hidden = true;
    film.controls = true;
  }
  function watch(seconds) {
    const fromCover = document.activeElement === start;
    showControls();
    if (fromCover) film.focus({preventScroll:true});
    const box = film.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight) {
      film.scrollIntoView({block:'center', behavior:reduce.matches ? 'instant' : 'smooth'});
    }
    if (seconds !== undefined) film.currentTime = Number(seconds);
    else if (film.ended) film.currentTime = 0;
    film.play().catch(error => {
      if (fallback && error.name !== 'AbortError') fallback.hidden = false;
    });
  }
  for (const link of document.querySelectorAll('[data-watch]')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      watch(link.dataset.watch || undefined);
    });
  }
  for (const button of chapters) {
    button.addEventListener('click', () => watch(button.dataset.start));
  }
  start.addEventListener('click', () => watch());
  film.addEventListener('play', showControls);
  film.addEventListener('playing', () => { if (fallback) fallback.hidden = true; });
  film.addEventListener('timeupdate', highlight);
  film.addEventListener('seeked', highlight);
  film.addEventListener('error', () => {
    showControls();
    if (fallback) fallback.hidden = false;
  });
  if (timeline) timeline.hidden = false;
  start.hidden = false;
  film.controls = false;
})();
