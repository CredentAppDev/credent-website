// A family of offset closed curves. One frame at rest, animated only while Alice speaks.
(() => {
  const canvas = document.getElementById('orb');
  const ctx = canvas.getContext('2d');
  const audio = document.querySelector('.audio-shell audio');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { cos, sin, PI } = Math;
  const turn = PI * 2;
  const layers = 86, points = 180;
  const spectrum = ctx.createLinearGradient(-340, -255, 304, 266);
  [[0,'#ff3acf'],[.25,'#ca38ed'],[.43,'#8230ee'],[.63,'#3a32ef'],[.8,'#147afd'],[1,'#13ddf3']]
    .forEach(([offset, color]) => spectrum.addColorStop(offset, color));

  function draw(phase) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(570,533);
    ctx.scale(1.09,.916);
    ctx.rotate(-.29);
    ctx.lineJoin = 'round';
    for (let j = 0; j <= layers; j++) {
      const t = j / layers, u = 2 * t - 1;
      const a = phase + t * 3.4;
      ctx.beginPath();
      for (let n = 0; n <= points; n++) {
        const angle = turn * n / points;
        const r = 285 + 44*cos(3*angle + a) + 24*sin(2*angle - a) + 110*u;
        const x = r*cos(angle) + 62*u*cos(2*angle + .7 + phase);
        const y = r*sin(angle)*.95 + 75*u*sin(2*angle - .35 + phase) + 15*u;
        ctx.lineTo(x,y);
      }
      ctx.closePath();
      ctx.lineWidth = 12;
      ctx.strokeStyle = spectrum;
      ctx.globalAlpha = .99;
      ctx.stroke();
      ctx.strokeStyle = '#130c78';
      ctx.lineWidth = 10;
      ctx.globalAlpha = Math.max(0, .39 * sin(t * 9 + .6));
      ctx.stroke();
      ctx.strokeStyle = '#fff';
      ctx.globalAlpha = Math.max(0, .35 * cos(t * 11 + .1));
      ctx.stroke();
      ctx.lineWidth = 1.25;
      ctx.globalAlpha = .19;
      ctx.stroke();
    }
    ctx.restore();
  }
  let frame, last = 0;
  function animate(now) {
    if (audio.paused || reduced.matches) return;
    if (now - last > 65) {
      draw(.55 * (1 - cos(turn * audio.currentTime / 10.14)));
      last = now;
    }
    frame = requestAnimationFrame(animate);
  }
  function updateAnimation() {
    cancelAnimationFrame(frame);
    if (!audio.paused && !reduced.matches) frame = requestAnimationFrame(animate);
    else draw(0);
  }
  reduced.addEventListener('change',updateAnimation);
  audio.addEventListener('play',updateAnimation);
  audio.addEventListener('pause',updateAnimation);
  draw(0);
})();
