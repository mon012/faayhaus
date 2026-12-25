// Each piece is a pendulum on its peg: nudged on arrival, then by the pointer passing over it.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const list = [...document.querySelectorAll('.piece')].map((el, i) => ({ el, i, h: el.querySelector('.hang'), a: 0, v: 0 }));
  let raf = 0, last = 0;
  const tick = (t) => {
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t; let moving = false;
    for (const p of list) {
      if (!p.a && !p.v) continue;
      p.v += (-(26 + p.i * 3) * p.a - 1.15 * p.v) * dt; p.a += p.v * dt;
      if (Math.abs(p.a) < .02 && Math.abs(p.v) < .05) p.a = p.v = 0; else moving = true;
      p.h.style.transform = `rotate(${p.a.toFixed(3)}deg)`;
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
  };
  const push = (p, v) => { p.v = Math.max(-34, Math.min(34, p.v + v)); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const p = list.find((q) => q.el === e.target); setTimeout(() => push(p, p.i % 2 ? -17 : 20), p.i * 130); io.unobserve(e.target); } }), { threshold: .3 });
  for (const p of list) {
    io.observe(p.el);
    p.el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.target.closest('figure')) push(p, -e.movementX * .22); });
    p.el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) push(p, 14); });
  }
})();
