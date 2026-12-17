// Keep previously shared links into the product and education sites working.
const legacySections = new Map([
  ["#hero", "#top"], ["#voice-engine", "#platform"],
  ["#about", "about.html"], ["#faqs", "faqs.html"], ["#vision", "about.html#vision"],
  ["#founders", "about.html#leadership"], ["#leadership", "about.html#leadership"],
  ...["divisions","testimonials","gallery","download","get-access","demo","instructor"]
    .map(section => ["#" + section, "legacy.html#" + section])
]);
function redirectLegacySection() {
  if (!document.body.classList.contains('index')) return;
  const dest = legacySections.get(location.hash);
  if (dest) location.replace(dest);
}
redirectLegacySection();
window.addEventListener("hashchange", redirectLegacySection);

const menu = document.querySelector('#site-nav');
const toggle = document.querySelector('.menu-toggle');
const mobile = matchMedia('(max-width: 900px)');
function setMenu(open) {
  toggle.hidden = !mobile.matches;
  toggle.setAttribute('aria-expanded',String(open));
  menu.hidden = mobile.matches && !open;
}
setMenu(false);
mobile.addEventListener('change', () => setMenu(false));
toggle.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('click', e => {
  if (!e.target.closest('.site-header')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (mobile.matches && !menu.hidden && e.key === 'Escape') {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('.site-header')) setMenu(false);
});

const preview = document.querySelector('.audio-shell');
const audio = preview?.querySelector('audio');
if (preview) {
  const listen = preview.querySelector('button');
  const label = preview.querySelector('.listen-text');
  const bars = Array.from(preview.querySelectorAll('i'));
  const update = () => {
    listen.setAttribute('aria-pressed',String(!audio.paused));
    label.textContent = audio.paused ? 'Hear Alice' : 'Pause';
    listen.setAttribute('aria-label',audio.paused ? 'Hear Alice, 10 second preview' : 'Pause Alice');
  };
  listen.addEventListener('click', async () => {
    if (!audio.paused) return audio.pause();
    try { await audio.play(); } catch {
      label.textContent = 'Retry audio';
      listen.setAttribute('aria-label','Retry audio');
    }
  });
  audio.addEventListener('play',update);
  audio.addEventListener('pause',update);
  audio.addEventListener('timeupdate', () => {
    const pos = audio.ended ? 0 : audio.currentTime;
    const remaining = Math.max(0,Math.round((audio.duration || 10) - pos));
    preview.querySelector('.time').textContent = '0:' + String(remaining).padStart(2,'0');
    bars.forEach((bar,i) => bar.classList.toggle('played', i < bars.length * pos / audio.duration));
  });
  preview.hidden = false;
}

const dialog = document.getElementById('demo');
if (dialog) {
  const video = dialog.querySelector('video');
  document.querySelectorAll('.film-open').forEach(btn => btn.addEventListener('click', () => {
    audio?.pause();
    dialog.showModal();
    video.play().catch(() => { /* The player controls are available for manual play. */ });
  }));
  dialog.querySelector('.dismiss').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => video.pause());
}

const switcher = document.querySelector('.switcher');
if (switcher) {
  const panels = [...document.querySelectorAll('[data-channel-panel]')];
  const controls = [...switcher.querySelectorAll('button')];
  const aliases = {'#opening-hours':'phone','#order-status':'wa','#team-handoff':'mail'};
  function select(channel) {
    panels.forEach(p => p.hidden = p.id !== 'channel-' + channel);
    controls.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.pick === channel)));
  }
  function sync() {
    const id = location.hash;
    const key = aliases[id] || controls.find(b => '#channel-' + b.dataset.pick === id)?.dataset.pick;
    if (key) {
      select(key);
      switcher.scrollIntoView();
    }
  }
  switcher.hidden = false;
  select('phone');
  sync();
  window.addEventListener('hashchange', sync);
  document.querySelectorAll('[data-pick]').forEach(el => {
    el.addEventListener('click', event => {
      event.preventDefault();
      select(el.dataset.pick);
      history.replaceState(null, '', '#channel-' + el.dataset.pick);
      if (el.tagName === 'A') {
        controls.find(b => b.dataset.pick === el.dataset.pick).focus({preventScroll:true});
        document.getElementById('platform').scrollIntoView();
      }
    });
  });
}

const calc = document.getElementById('calc');
if (calc) {
  const [count,minutes,share] = calc.querySelectorAll('input');
  const reset = calc.querySelector('#reset');
  const hours = calc.querySelector('#hours');
  const context = calc.querySelector('#context');
  const fmt = new Intl.NumberFormat('en-GH',{maximumFractionDigits:1});
  function calculate() {
    calc.querySelector('#rate').textContent = share.value + '%';
    if (![count,minutes].every(input => input.validity.valid)) {
      hours.textContent = 'Check your figures';
      context.textContent = count.validity.valid ? 'Use 0.1 to 1,440 minutes.' : 'Enter 0 to 10 million whole calls.';
      return;
    }
    const calls = Math.round(count.valueAsNumber * share.valueAsNumber / 100);
    const saved = calls * minutes.valueAsNumber / 60;
    hours.textContent = (saved > 0 && saved < .05 ? '< 0.1' : fmt.format(saved))
      + (fmt.format(saved) === '1' ? ' hour' : ' hours') + ' per month';
    context.textContent = fmt.format(calls) + (calls === 1 ? ' fewer call' : ' fewer calls');
  }
  reset.hidden = false;
  reset.addEventListener('click', () => {
    [count,minutes,share].forEach(input => input.value = input.defaultValue);
    calculate();
  });
  calc.addEventListener('input',calculate);
  calculate();
}
