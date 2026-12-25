// Holiday layer: thin snow and a small tree in the corner. It builds itself in the browser and
// checks the visitor's own clock, so it is gone from January 1 without a deploy.
// To remove it for good, delete this file and its <script> in SiteLayout.astro.
export const inSeason = (now = new Date()) => now >= new Date(2026, 11, 1) && now < new Date(2027, 0, 1);

const CSS = `
.snow{position:fixed;inset:0;width:100%;height:100%;z-index:5;pointer-events:none}
/* Narrow enough for the page margin; the homepage has room for a larger one. */
.holiday-tree{position:fixed;left:.35rem;bottom:.8rem;z-index:5;width:min(3.5vw,52px);padding:0;border:0;background:none;cursor:pointer;line-height:0;transition:transform .5s var(--ease)}
body:has(#scene) .holiday-tree{left:1.1rem;width:74px}
.holiday-tree svg{display:block;width:100%;height:auto;filter:drop-shadow(0 6px 8px rgba(32,58,45,.22))}
.holiday-tree:hover{transform:translateY(-3px)}
.holiday-tree:focus-visible{outline:2px solid var(--teak);outline-offset:4px}
@media(max-width:820px){
  /* Phones have no free margin, so it stands in the header beside the menu and scrolls away. */
  .holiday-tree,body:has(#scene) .holiday-tree{position:absolute;top:.55rem;bottom:auto;left:auto;right:4.1rem;width:46px;padding:0 6px}
}
@media(prefers-reduced-motion:reduce){.holiday-tree{transition:none}}
@media print{.snow,.holiday-tree{display:none}}`;

const TREE = `<svg viewBox="0 0 100 134" aria-hidden="true">
<path d="M44 112h12v15H44z" fill="#9a633b"/>
<path d="M50 66 88 108Q69 118 50 114 31 118 12 108Z" fill="#2c5540"/><path d="M12 108q19 10 38 6 19 4 38-6l-6-6.6q-8 7-16 3.600-8 5-16 1.500-8 3.500-16-1.500-8 3.400-16-3.600Z" fill="#fbf8f0"/>
<path d="M50 42 79 80Q64 88 50 85 36 88 21 80Z" fill="#376a50"/><path d="M21 80q15 8 29 5 14 3 29-5l-5-6.500q-6 6-12 3-6 4-12 1-6 3-12-1-6 3-12-3Z" fill="#fbf8f0"/>
<path d="M50 22 69 53Q59 59 50 57 41 59 31 53Z" fill="#437c5f"/>
<g fill="#b23a2e"><circle cx="38" cy="96" r="3.400"/><circle cx="63" cy="93" r="3.400"/><circle cx="50" cy="69" r="3"/></g><g fill="#d9a860"><circle cx="51" cy="101" r="3"/><circle cx="41" cy="51" r="2.600"/><circle cx="59" cy="47" r="2.600"/></g>
<path d="M36 29Q38 9 55 6 70 5 74 20 66 14 61 17 63 23 64 29Z" fill="#b23a2e"/><rect x="32" y="26" width="36" height="9" rx="4.500" fill="#fbf8f0"/><circle cx="74" cy="22" r="5" fill="#fbf8f0"/>
<path d="M4 110h20v20h-20z" fill="#b23a2e"/><path d="M2.5 109h23v5h-23z" fill="#c54a3c"/><path d="M12 109h4v21h-4z" fill="#fbf8f0"/><path d="M14 109q-9 1-8-5 5-3 8 5 3-8 8-5 1 6-8 5Z" fill="#fbf8f0"/><path d="M76 107h20v23h-20z" fill="#d9a860"/><path d="M74.5 106h23v5h-23z" fill="#e5ba78"/><path d="M84 106h4v24h-4z" fill="#b23a2e"/><path d="M86 106q-9 1-8-5 5-3 8 5 3-8 8-5 1 6-8 5Z" fill="#b23a2e"/><path d="M27 117h19v15h-19z" fill="#e9dfc8"/><path d="M25.5 116h22v5h-22z" fill="#fbf8f0"/><path d="M34.5 116h4v16h-4z" fill="#376a50"/><path d="M36.5 116q-9 1-8-5 5-3 8 5 3-8 8-5 1 6-8 5Z" fill="#376a50"/><path d="M56 115h17v17h-17z" fill="#8fa583"/><path d="M54.5 114h20v5h-20z" fill="#a6b69b"/><path d="M62.5 114h4v18h-4z" fill="#fbf8f0"/><path d="M64.5 114q-9 1-8-5 5-3 8 5 3-8 8-5 1 6-8 5Z" fill="#fbf8f0"/></svg>`;

function snowfall() {
  const canvas = document.createElement('canvas');
  canvas.className = 'snow';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  // White alone disappears on the ivory page, so each flake carries a soft shadow under it.
  const flake = document.createElement('canvas');
  flake.width = flake.height = 40;
  const f = flake.getContext('2d');
  const dot = (y, r, stops) => {
    const g = f.createRadialGradient(20, y, 0, 20, y, r);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    f.fillStyle = g;
    f.fillRect(0, 0, 40, 40);
  };
  dot(23, 17, [[0, 'rgba(32,58,45,.42)'], [0.5, 'rgba(32,58,45,.3)'], [1, 'rgba(32,58,45,0)']]);
  dot(18, 13, [[0, '#fff'], [0.6, '#fff'], [1, 'rgba(255,255,255,0)']]);

  let w, h, flakes = [], frame = 0, last = 0;
  const make = (y) => {
    const depth = Math.random();
    return { x: Math.random() * w, y: y ?? Math.random() * h, r: 2.5 + depth * 4, v: 16 + depth * 26, a: 0.45 + depth * 0.45, sway: Math.random() * 6.28 };
  };
  const size = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const resized = w !== innerWidth;
    w = innerWidth; h = innerHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (resized) flakes = Array.from({ length: Math.max(18, Math.min(60, Math.round((w * h) / 26000))) }, () => make());
  };
  const draw = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    ctx.clearRect(0, 0, w, h);
    flakes.forEach((s, i) => {
      s.y += s.v * dt;
      s.sway += dt * 0.7;
      s.x += Math.sin(s.sway) * 9 * dt;
      if (s.y > h + 8) flakes[i] = make(-8);
      ctx.globalAlpha = s.a;
      ctx.drawImage(flake, s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
    });
    frame = requestAnimationFrame(draw);
  };
  addEventListener('resize', size);
  return {
    start() { if (frame) return; document.body.append(canvas); size(); last = performance.now(); frame = requestAnimationFrame(draw); },
    stop() { cancelAnimationFrame(frame); frame = 0; canvas.remove(); },
  };
}

if (inSeason()) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tree = document.createElement(still ? 'div' : 'button');
  tree.className = 'holiday-tree';
  tree.innerHTML = TREE;
  document.body.append(tree);

  if (!still) {
    // The tree doubles as the switch for the snow.
    const snow = snowfall();
    let on = true;
    const show = () => {
      tree.setAttribute('aria-label', on ? 'Stop the snow' : 'Let it snow');
      tree.title = on ? 'Stop the snow' : 'Let it snow';
      on ? snow.start() : snow.stop();
    };
    tree.type = 'button';
    tree.addEventListener('click', () => { on = !on; show(); });
    show();
  }
}
