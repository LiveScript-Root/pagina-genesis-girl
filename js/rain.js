"use strict";
// Lluvia de neón TRANSPARENTE. Capa visual no interactiva.
(() => {
  const canvas = document.createElement("canvas");
  canvas.className = "rain-overlay";
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("role", "presentation");
  document.body.append(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) { canvas.remove(); return; }
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0, height = 0, drops = [], raf = 0, previous = 0;
  const random = (a, b) => a + Math.random() * (b - a);
  function initialize(drop, atTop = false) {
    drop.x = random(-35, width + 35);
    drop.y = atTop ? random(-70, -5) : random(-10, height);
    drop.speed = random(125, 270);
    drop.drift = random(-27, -12);
    drop.length = random(16, 37);
    drop.alpha = random(0.24, 0.47);
    drop.lineWidth = random(0.85, 1.4);
    drop.color = Math.random() < 0.17 ? "250,153,248" : (Math.random() < 0.35 ? "192,161,255" : "222,224,255");
  }
  function render() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = "round";
    for (const d of drops) {
      ctx.beginPath();
      ctx.strokeStyle = "rgba(" + d.color + "," + d.alpha + ")";
      ctx.lineWidth = d.lineWidth;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + d.drift * .09, d.y + d.length);
      ctx.stroke();
    }
  }
  function resize() {
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * pixelRatio);
    canvas.height = Math.floor(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const count = Math.min(110, Math.max(47, Math.round(width / 7)));
    drops = Array.from({ length: count }, () => {
      const drop = {};
      initialize(drop);
      return drop;
    });
    render();
  }
  function tick(now) {
    raf = 0;
    if (document.hidden || motion.matches) return;
    const seconds = Math.min((now - (previous || now)) / 1000, .06);
    previous = now;
    for (const drop of drops) {
      drop.x += drop.drift * seconds;
      drop.y += drop.speed * seconds;
      if (drop.y > height + 40 || drop.x < -40) initialize(drop, true);
    }
    render();
    raf = window.requestAnimationFrame(tick);
  }
  function begin() {
    if (raf || document.hidden || motion.matches) return;
    previous = 0;
    raf = window.requestAnimationFrame(tick);
  }
  function halt() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    render(); // en movimiento reducido sigue visible pero sin animación
  }
  resize();
  begin();
  window.addEventListener("resize", () => { resize(); begin(); }, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); else begin(); });
  motion.addEventListener?.("change", () => { if (motion.matches) halt(); else begin(); });
})();
