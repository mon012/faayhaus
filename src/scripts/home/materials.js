import { materialsFrag } from './shaders.js';

// Tabs work without WebGL; the shader only draws the ring-edged transition between pictures.
(() => {
  const sec = document.getElementById('materials'), cv = sec.querySelector('canvas'), art = sec.querySelector('.mat-art');
  const imgs = [...art.querySelectorAll('img')], tabs = [...sec.querySelectorAll('[role=tab]')], panels = [...sec.querySelectorAll('.panel')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let cur = 0, show = () => {};
  const pick = (i, focus) => {
    if (focus) tabs[i].focus();
    if (i === cur) return;
    const from = cur; cur = i;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => p.classList.toggle('on', k === i));
    imgs.forEach((m, k) => m.classList.toggle('on', k === i));
    show(from, i);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(i));
    t.addEventListener('keydown', (e) => {
      const n = { ArrowRight: (i + 1) % 3, ArrowLeft: (i + 2) % 3, Home: 0, End: 2 }[e.key];
      if (n !== undefined) { e.preventDefault(); pick(n, true); }
    });
  });

  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, materialsFrag));
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  const U = Object.fromEntries(['uRes', 'uPt', 'uDpr', 'uMix', 'uTime', 'uOpen', 'uSeed', 'uNarrow', 'uA', 'uB', 'uFa', 'uFb'].map((n) => [n, u(n)]));
  gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1);
  // where to hold the crop, and where the rings start: on the object itself
  const focus = [[.30, .5], [.62, .5], [.5, .5]], heart = [[.46, .56], [.52, .48], [.52, .52]];
  let tex, a = 0, b = 0, mix = 0, open = 0, seed = 0, time = 0, last = 0, raf = 0, seen = false, ready = false, dpr = 1, W = 1, H = 1;
  const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out = (t) => 1 - Math.pow(1 - t, 4);
  const draw = () => {
    const s = Math.max(W, H), pt = [heart[b][0] * s - (s - W) * focus[b][0], heart[b][1] * s - (s - H) * focus[b][1]];
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a]);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[b]);
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, dpr); gl.uniform2fv(U.uPt, pt);
    gl.uniform1f(U.uMix, ease(mix)); gl.uniform1f(U.uOpen, out(open)); gl.uniform1f(U.uSeed, seed); gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uNarrow, matchMedia('(max-width:820px)').matches ? 1 : 0);
    gl.uniform2fv(U.uFa, focus[a]); gl.uniform2fv(U.uFb, focus[b]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; time += dt;
    open = Math.min(1, open + dt / 2.2);
    if (a !== b) { mix = Math.min(1, mix + dt / 2.1); if (mix === 1) { a = b; mix = 0; } }
    seed += (cur - seed) * (1 - Math.exp(-dt * 1.6));
    draw();
  };
  const run = () => {
    cancelAnimationFrame(raf); if (!ready) return;
    if (still.matches) { a = b = cur; mix = 0; open = 1; seed = cur; draw(); return; }
    if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
  };
  show = (_from, to) => {
    if (!ready) { a = b = to; return; }
    if (still.matches) return run();
    if (a !== b) a = mix > .5 ? b : a; // interrupted: continue from whichever picture fills the frame
    b = to; mix = 0;
  };
  const size = () => {
    W = art.clientWidth; H = art.clientHeight; dpr = Math.min(devicePixelRatio || 1, 1.75);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    if (ready) draw();
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: .18 }).observe(sec);
  new ResizeObserver(size).observe(art);
  document.addEventListener('visibilitychange', run); still.addEventListener('change', run);
  cv.addEventListener('webglcontextlost', () => { ready = false; cancelAnimationFrame(raf); sec.classList.remove('live'); });
  // the three pictures are lazy: ask for them only as the section comes near
  const near = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    imgs.forEach((m) => { m.loading = 'eager'; });
    Promise.all(imgs.map((m) => m.decode())).then(start).catch(() => {});
  }, { rootMargin: '700px 0px' });
  const start = () => {
    tex = imgs.map((m) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, m);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return t;
    });
    ready = true; a = b = cur; size(); sec.classList.add('live'); run();
  };
  near.observe(sec);
})();
