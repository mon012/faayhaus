// The phone buy bar stands in for the main Amazon button, so it shows only while that button is
// off screen. Without this script the bar simply stays visible.
const main = document.querySelector('.amazon');
const bar = document.querySelector('.sticky-cta');
if (main && bar) new IntersectionObserver(([entry]) => bar.classList.toggle('away', entry.isIntersecting), { threshold: 0.5 }).observe(main);
