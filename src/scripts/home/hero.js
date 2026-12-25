import { heroFrag } from './shaders.js';

// Light, leaf shadow, oil and growth-ring ripples around the ladle.
// Without WebGL the plain image and CSS background stay in place.
(() => {
  const hero = document.getElementById('hero'), cv = document.getElementById('scene'), box = document.getElementById('ladle');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, heroFrag));
  gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['uRes', 'uDpr', 'uTime', 'uBox', 'uRip', 'uLadle', 'uShadow', 'uLeaves', 'uOil']) U[n] = gl.getUniformLocation(pr, n);
  const tex = (unit, name) => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.uniform1i(U[name], unit);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  const load = async (unit, name, src) => {
    const im = new Image(); im.src = src; await im.decode();
    tex(unit, name); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  };

  // Oil soaks through a small grid laid over the ladle: it spreads, then slowly dries.
  const OW = 40, OH = 120; let oil = new Float32Array(OW * OH), nxt = new Float32Array(OW * OH); const bytes = new Uint8Array(OW * OH);
  const pour = (x, y, rad, amt) => { // x, y in ladle uv; rad in ladle widths
    const asp = b.h / b.w;
    for (let j = 0; j < OH; j++) for (let i = 0; i < OW; i++) {
      const dx = (i + .5) / OW - x, dy = ((j + .5) / OH - y) * asp, k = Math.exp(-(dx * dx + dy * dy) / (rad * rad));
      if (k > .01) oil[j * OW + i] = Math.min(1, oil[j * OW + i] + amt * k);
    }
  };
  const soak = (dt) => {
    const dry = Math.exp(-dt / 16), s = Math.min(.2, dt * 5);
    for (let j = 0; j < OH; j++) for (let i = 0; i < OW; i++) {
      const c = j * OW + i, v = oil[c];
      const l = i ? oil[c - 1] : v, r = i < OW - 1 ? oil[c + 1] : v, u = j ? oil[c - OW] : v, d = j < OH - 1 ? oil[c + OW] : v;
      nxt[c] = (v + ((l + r - 2 * v) * .35 + (u + d - 2 * v)) * s) * dry; // travels faster along the grain
      bytes[c] = nxt[c] * 255;
    }
    [oil, nxt] = [nxt, oil];
  };
  const sendOil = () => { gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, OW, OH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, bytes); };

  const rip = Array.from({ length: 8 }, () => ({ x: 0, y: 0, age: 9, w: 0 })); let ri = 0;
  const drop = (x, y, w) => { rip[ri] = { x, y, age: 0, w }; ri = (ri + 1) % 8; };
  const rb = new Float32Array(32);

  let b = { x: 0, y: 0, w: 1, h: 1 }, dpr = 1, time = 20, last = 0, raf = 0, seen = true, ready = false, intro = 0, idle = 0, px, py, lx, ly;
  const size = () => {
    const r = hero.getBoundingClientRect(), e = box.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, r.width > 1600 ? 1.25 : 1.75);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    b = { x: e.left - r.left, y: e.top - r.top, w: e.width, h: e.height };
    gl.viewport(0, 0, cv.width, cv.height);
    if (ready) draw();
  };
  const draw = () => {
    rip.forEach((r, i) => rb.set([r.x, r.y, r.age, r.age < 5.2 ? r.w : 0], i * 4));
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uTime, time);
    gl.uniform4f(U.uBox, b.x, b.y, b.w, b.h); gl.uniform4fv(U.uRip, rb);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt; idle += dt;
    for (const r of rip) r.age += dt;
    if (intro < 2.6) { // first oil: a spot in the bowl
      if (!intro) drop(b.x + b.w * .5, b.y + b.h * .82, 1);
      intro += dt; pour(.5, .82, .16 + intro * .1, dt * .9);
    }
    if (idle > 6.5) { idle = 0; drop(b.x + b.w * .5, b.y + b.h * .82, .7); pour(.5, .82, .3, .35); }
    soak(dt); sendOil(); draw();
  };
  const run = () => { // paused off screen, in background tabs and for reduced motion
    cancelAnimationFrame(raf); raf = 0; if (!ready) return;
    if (still.matches) { bytes.fill(255); sendOil(); for (const r of rip) r.w = 0; draw(); return; }
    if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  const move = (e) => {
    if (still.matches || !ready) return;
    const r = hero.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; idle = 0;
    if (lx === undefined || Math.hypot(px - lx, py - ly) > 190) { drop(px, py, lx === undefined ? .4 : .6); lx = px; ly = py; }
    const u = (px - b.x) / b.w, v = (py - b.y) / b.h;
    if (u > -.1 && u < 1.1 && v > 0 && v < 1) pour(u, v, .2, .16);
  };
  hero.addEventListener('pointermove', move, { passive: true });
  hero.addEventListener('pointerdown', (e) => { lx = undefined; move(e); if (ready && !still.matches) rip[(ri + 7) % 8].w = 1; }, { passive: true });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
  document.addEventListener('visibilitychange', run); still.addEventListener('change', run);
  new ResizeObserver(size).observe(hero);
  cv.addEventListener('webglcontextlost', () => { ready = false; cancelAnimationFrame(raf); hero.classList.remove('live'); });
  Promise.all([load(0, 'uLadle', box.querySelector('img').src), load(1, 'uShadow', cv.dataset.shadow), load(2, 'uLeaves', cv.dataset.leaves)]).then(() => {
    tex(3, 'uOil'); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); sendOil();
    ready = true; size(); hero.classList.add('live'); run();
  }).catch(() => {}); // a texture that will not load leaves the plain image in place
})();
