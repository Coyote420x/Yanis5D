/**
 * COLOR BENDS WEBGL ENGINE PARA CALZADO — YANIS5D
 * Réplica fiel en WebGL nativo puro (sin Three.js) del shader Color Bends de React Bits:
 *  - Bandas de color curvas con lente radial, warpStrength, bandWidth y grano sutil.
 *  - Parallax global (uParallax) + deformación direccional al puntero (uMouseInfluence)
 *    con suavizado exponencial (lerp dt * 8).
 *  - Adaptado a la paleta Arena / Oro Toscano de Calzado (#d9a86c, #b8844a, #e8c99b).
 */

const VS = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FS = `
  precision highp float;
  #define MAX_COLORS 8

  uniform vec2 uCanvas;
  uniform float uTime;
  uniform float uSpeed;
  uniform vec2 uRot;
  uniform int uColorCount;
  uniform vec3 uColors[MAX_COLORS];
  uniform int uTransparent;
  uniform float uScale;
  uniform float uFrequency;
  uniform float uWarpStrength;
  uniform vec2 uPointer;
  uniform float uMouseInfluence;
  uniform float uParallax;
  uniform float uNoise;
  uniform int uIterations;
  uniform float uIntensity;
  uniform float uBandWidth;

  varying vec2 vUv;

  void main() {
    float t = uTime * uSpeed;
    vec2 p = vUv * 2.0 - 1.0;
    p += uPointer * uParallax * 0.1;

    vec2 rp = vec2(p.x * uRot.x - p.y * uRot.y, p.x * uRot.y + p.y * uRot.x);
    vec2 q = vec2(rp.x * (uCanvas.x / max(uCanvas.y, 1.0)), rp.y) / max(uScale, 0.0001);
    q /= 0.5 + 0.2 * dot(q, q);

    vec2 shift = vec2(0.2 * cos(t) - 7.56, 0.2 * cos(t) - 7.56);
    q += shift + (uPointer - rp) * uMouseInfluence * 0.2;

    for (int j = 0; j < 4; j++) {
      if (j >= uIterations - 1) break;
      vec2 rr = sin(1.5 * (q.yx * uFrequency) + 2.0 * cos(q * uFrequency));
      q = mix(q, rr, 0.15);
      shift *= 0.85;
    }

    vec3 sumCol = vec3(0.0);
    float cover = 0.0;
    vec2 s = q;

    float kBelow = clamp(uWarpStrength, 0.0, 1.0);
    float kMix = pow(kBelow, 0.3);
    float gain = 1.0 + max(uWarpStrength - 1.0, 0.0);

    for (int i = 0; i < MAX_COLORS; i++) {
      if (i >= uColorCount) break;
      s -= 0.01;
      vec2 r = sin(1.5 * (s.yx * uFrequency) + 2.0 * cos(s * uFrequency));
      float m0 = length(r + sin(5.0 * r.y * uFrequency - 3.0 * t + float(i)) / 4.0);

      vec2 warped = s + (r - s) * kBelow * gain;
      if (abs(1.0 - kBelow * gain) > 1e-4) {
        warped -= shift * (1.0 - kBelow * gain);
      }
      float m1 = length(warped + sin(5.0 * warped.y * uFrequency - 3.0 * t + float(i)) / 4.0);
      float m = mix(m0, m1, kMix);

      float w = 1.0 - exp(-uBandWidth / exp(uBandWidth * m));
      sumCol += uColors[i] * w;
      cover = max(cover, w);
    }

    vec3 col = clamp(sumCol, 0.0, 1.0) * uIntensity;
    if (uNoise > 0.0001) {
      float n = fract(sin(dot(gl_FragCoord.xy + vec2(uTime), vec2(12.9898, 78.233))) * 43758.5453123);
      col = clamp(col + (n - 0.5) * uNoise, 0.0, 1.0);
    }

    float a = uTransparent > 0 ? clamp(cover * 0.72, 0.0, 1.0) : 1.0;
    gl_FragColor = vec4(uTransparent > 0 ? col * a : col, a);
  }
`;

function hexToRgb01(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

export function initColorBends(canvas) {
  const card = canvas?.closest('.showcase-card');
  if (!canvas || !card) return () => {};

  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return () => {};

  const domWord = card.querySelector('.bg-word');
  if (domWord) {
    domWord.style.opacity = '1';
    delete domWord.dataset.renderedInWater;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const locPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(locPos);
  gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

  const u = {
    canvas: gl.getUniformLocation(prog, 'uCanvas'),
    time: gl.getUniformLocation(prog, 'uTime'),
    speed: gl.getUniformLocation(prog, 'uSpeed'),
    rot: gl.getUniformLocation(prog, 'uRot'),
    colorCount: gl.getUniformLocation(prog, 'uColorCount'),
    colors: gl.getUniformLocation(prog, 'uColors'),
    transparent: gl.getUniformLocation(prog, 'uTransparent'),
    scale: gl.getUniformLocation(prog, 'uScale'),
    frequency: gl.getUniformLocation(prog, 'uFrequency'),
    warpStrength: gl.getUniformLocation(prog, 'uWarpStrength'),
    pointer: gl.getUniformLocation(prog, 'uPointer'),
    mouseInfluence: gl.getUniformLocation(prog, 'uMouseInfluence'),
    parallax: gl.getUniformLocation(prog, 'uParallax'),
    noise: gl.getUniformLocation(prog, 'uNoise'),
    iterations: gl.getUniformLocation(prog, 'uIterations'),
    intensity: gl.getUniformLocation(prog, 'uIntensity'),
    bandWidth: gl.getUniformLocation(prog, 'uBandWidth'),
  };

  // Paleta sutil Arena / Oro Toscano para Calzado
  const palette = ['#d9a86c', '#b8844a', '#e8c99b'];
  const flatColors = new Float32Array(24);
  palette.forEach((hex, idx) => {
    const [r, g, b] = hexToRgb01(hex);
    flatColors[idx * 3] = r;
    flatColors[idx * 3 + 1] = g;
    flatColors[idx * 3 + 2] = b;
  });

  const isMobile = window.innerWidth <= 720;
  const CFG = {
    rotation: isMobile ? 0 : 90,
    autoRotate: 0,
    speed: 0.2,
    scale: isMobile ? 0.72 : 1.0,
    frequency: 1.0,
    warpStrength: 1.0,
    mouseInfluence: isMobile ? 1.25 : 1.0,
    parallax: isMobile ? 0.65 : 0.5,
    noise: 0.08,
    iterations: 1,
    intensity: 0.92,
    bandWidth: 6.0,
    transparent: 1,
  };

  let cssW = 1, cssH = 1;
  function resize() {
    const rect = card.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width));
    cssH = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize();

  const cur = { x: 0, y: 0 };
  const tgt = { x: 0, y: 0 };
  let isVisible = true;
  let isPageHidden = document.hidden;

  const onPointerMove = (e) => {
    const rect = card.getBoundingClientRect();
    if (
      e.clientX < rect.left || e.clientX > rect.right ||
      e.clientY < rect.top  || e.clientY > rect.bottom
    ) return;
    tgt.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    tgt.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
  };

  const onResize = () => resize();
  const onVisChange = () => { isPageHidden = document.hidden; };

  const onTouch = (e) => {
    const t = e.touches?.[0];
    if (t) onPointerMove({ clientX: t.clientX, clientY: t.clientY });
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchstart', onTouch, { passive: true });
  window.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  document.addEventListener('visibilitychange', onVisChange);

  const ro = new ResizeObserver(() => resize());
  ro.observe(card);

  const io = new IntersectionObserver((entries) => {
    isVisible = entries[0]?.isIntersecting ?? true;
  }, { threshold: 0.01 });
  io.observe(card);

  let raf = 0;
  const startTime = performance.now();
  let lastTime = startTime;

  function render(now) {
    raf = requestAnimationFrame(render);
    if (!isVisible || isPageHidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min((now - lastTime) * 0.001, 0.05);
    lastTime = now;
    const elapsed = (now - startTime) * 0.001;

    const amt = Math.min(1, dt * 8);
    cur.x += (tgt.x - cur.x) * amt;
    cur.y += (tgt.y - cur.y) * amt;

    const rad = (((CFG.rotation % 360) + CFG.autoRotate * elapsed) * Math.PI) / 180;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.uniform2f(u.canvas, canvas.width, canvas.height);
    gl.uniform1f(u.time, elapsed);
    gl.uniform1f(u.speed, CFG.speed);
    gl.uniform2f(u.rot, Math.cos(rad), Math.sin(rad));
    gl.uniform1i(u.colorCount, palette.length);
    gl.uniform3fv(u.colors, flatColors);
    gl.uniform1i(u.transparent, CFG.transparent);
    gl.uniform1f(u.scale, CFG.scale);
    gl.uniform1f(u.frequency, CFG.frequency);
    gl.uniform1f(u.warpStrength, CFG.warpStrength);
    gl.uniform2f(u.pointer, cur.x, cur.y);
    gl.uniform1f(u.mouseInfluence, CFG.mouseInfluence);
    gl.uniform1f(u.parallax, CFG.parallax);
    gl.uniform1f(u.noise, CFG.noise);
    gl.uniform1i(u.iterations, CFG.iterations);
    gl.uniform1f(u.intensity, CFG.intensity);
    gl.uniform1f(u.bandWidth, CFG.bandWidth);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  raf = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('touchstart', onTouch);
    window.removeEventListener('touchmove', onTouch);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisChange);
    ro.disconnect();
    io.disconnect();
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
  };
}
