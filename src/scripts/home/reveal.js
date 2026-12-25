(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }), { threshold: .35 });
  document.querySelectorAll('.kind, .makers').forEach((k) => { k.classList.add('wait'); io.observe(k); });
})();
