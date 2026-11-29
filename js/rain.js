"use strict";
// Gotas ambientales MUY transparentes, sin capturar ningun toque o clic.
(() => {
  if (!('requestAnimationFrame' in window)) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'rain-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d', {alpha:true});
  if (!ctx) { canvas.remove(); return; }
  let w = 0, h = 0, drops = [], frame = 0, lastTime = 0;
  const random = (min, max) => min + Math.random() * (max - min);
  function resetDrop(d, atTop = false) {
    d.x = random(-30, w + 30);
    d.y = atTop ? random(-h, -15) : random(-30, h);
    d.speed = random(105, 225);
    d.length = random(9, 25);
    d.drift = random(-24, -9);
    d.width = random(.55, 1.05);
    d.alpha = random(.23, .46);
    d.tint = Math.random() < .12 ? '255,183,212' : (Math.random() < .20 ? '192,158,255' : '223,221,249');
  }
  function resize() {
    w = Math.max(1, innerWidth);
    h = Math.max(1, innerHeight);
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(82, Math.max(22, Math.round(w / 17)));
    drops = Array.from({length: count}, () => { const d = {}; resetDrop(d); return d; });
  }
  function draw(now) {
    frame = 0;
    if (document.hidden || reduced.matches) return;
    const delta = Math.min((now - (lastTime || now)) / 1000, .055);
    lastTime = now;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    for (const d of drops) {
      d.y += d.speed * delta;
      d.x += d.drift * delta;
      if (d.y > h + 35 || d.x < -35) resetDrop(d, true);
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${d.tint},${d.alpha})`;
      ctx.lineWidth = d.width;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + d.drift * .065, d.y + d.length);
      ctx.stroke();
    }
    frame = requestAnimationFrame(draw);
  }
  function start() { if (frame || document.hidden || reduced.matches) return; lastTime = 0; frame = requestAnimationFrame(draw); }
  function stop() { if (frame) cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, w, h); }
  resize(); start();
  window.addEventListener('resize', resize, {passive:true});
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  reduced.addEventListener?.('change', () => reduced.matches ? stop() : start());
})();
