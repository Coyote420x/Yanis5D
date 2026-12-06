/**
 * HUMO ORGÁNICO EN WEBGL (FBM + DOMAIN WARPING) PARA HOGAR — YANIS5D
 * Genera volutas de humo reales y continuas (sin círculos ni bolas) sobre el fondo Azul Noche,
 * con turbulencia y brillo blanco vaporoso al pasar el cursor o mantener el dedo presionado.
 */

const MAX_TRAIL = 14;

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
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec4 uTrail[${MAX_TRAIL}]; // xy = uv, z = time, w = strength

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    // Turbulencia del cursor/dedo modulada por ruido orgánico para evitar patrones repetitivos
    vec2 swirl = vec2(0.0);
    float heat = 0.0;
    float organicMask = fbm(p * 3.1 + vec2(uTime * 0.11, -uTime * 0.09));
    for (int i = 0; i < ${MAX_TRAIL}; i++) {
      vec4 tr = uTrail[i];
      float age = uTime - tr.z;
      if (tr.w <= 0.0 || age < 0.0 || age > 3.2) continue;
      vec2 tp = (tr.xy - 0.5) * vec2(aspect, 1.0);
      vec2 diff = p - tp + (organicMask - 0.5) * 0.16;
      float d = length(diff);
      float life = exp(-age * 1.1) * tr.w;
      float falloff = exp(-d * d * (7.0 - age * 1.1));
      vec2 tang = vec2(-diff.y, diff.x);
      swirl += (diff * 0.5 + tang * 0.95) * falloff * life * (0.28 + organicMask * 0.32);
      heat += falloff * life * (0.35 + organicMask * 1.15);
    }

    // Domain warping para volutas de humo orgánicas ascendentes
    vec2 q = p * 2.1 + swirl;
    q.y -= uTime * 0.08;
    float n1 = fbm(q + vec2(uTime * 0.03, -uTime * 0.05));
    vec2 r = q + vec2(n1 * 1.35, fbm(q + vec2(5.2, 1.3)) * 1.35);
    float smoke = fbm(r + swirl * 1.6);
    smoke = smoothstep(0.28, 0.88, smoke);

    // Fondo degradado Azul Noche exacto de Hogar
    vec2 dBg = (vUv - vec2(0.5, 0.46)) * vec2(1.0 / 0.64, 1.0 / 0.60);
    float distBg = clamp(length(dBg), 0.0, 1.2);
    vec3 bg0 = vec3(0.145, 0.173, 0.251); // #252c40
    vec3 bg1 = vec3(0.094, 0.114, 0.169); // #181d2b
    vec3 bg2 = vec3(0.035, 0.043, 0.071); // #090b12
    vec3 baseCol = mix(bg0, bg1, smoothstep(0.0, 0.5, distBg));
    baseCol = mix(baseCol, bg2, smoothstep(0.5, 1.05, distBg));

    // El brillo blanco sigue únicamente las volutas aleatorias del humo (sin círculos repetitivos)
    vec3 coolSmoke = vec3(0.26, 0.33, 0.48);
    vec3 whiteSmoke = vec3(0.92, 0.94, 0.98);
    float wisp = smoothstep(0.32, 0.78, smoke * 0.75 + organicMask * 0.35);
    float whiteMix = clamp(heat * wisp * 0.68, 0.0, 1.0);
    vec3 smokeCol = mix(coolSmoke, whiteSmoke, whiteMix);

    float smokeAlpha = smoke * (0.28 + whiteMix * 0.38);
    vec3 finalCol = mix(baseCol, smokeCol, clamp(smokeAlpha, 0.0, 0.72));

    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  return sh;
}

export function initSmokeWebGL(canvas) {
  const card = canvas?.closest('.showcase-card');
  if (!canvas || !card) return () => {};

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return () => {};

  // Mostrar la palabra DOM HOGAR encima del humo y debajo de la sartén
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
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uRes = gl.getUniformLocation(prog, 'uResolution');
  const uTrail = gl.getUniformLocation(prog, 'uTrail[0]');

  const trail = new Float32Array(MAX_TRAIL * 4);
  for (let i = 0; i < MAX_TRAIL; i++) trail[i * 4 + 2] = -10;
  let tIdx = 0;

  let w = 800;
  let h = 600;
  const resize = () => {
    const r = card.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    w = Math.max(300, Math.round(r.width || window.innerWidth));
    h = Math.max(300, Math.round(r.height || window.innerHeight));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  const start = performance.now();
  let lastSpawn = 0;
  const pushPoint = (cx, cy, strength = 0.85) => {
    const nowMs = performance.now();
    if (nowMs - lastSpawn < 45) return;
    lastSpawn = nowMs;
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const u = (cx - r.left) / r.width;
    const v = 1.0 - (cy - r.top) / r.height;
    const base = tIdx * 4;
    trail[base] = u;
    trail[base + 1] = v;
    trail[base + 2] = (nowMs - start) / 1000;
    trail[base + 3] = strength;
    tIdx = (tIdx + 1) % MAX_TRAIL;
  };

  const onMove = (e) => pushPoint(e.clientX, e.clientY, 0.85);
  const onDown = (e) => pushPoint(e.clientX, e.clientY, 1.25);
  const onTouch = (e) => {
    const t = e.touches?.[0];
    if (t) pushPoint(t.clientX, t.clientY, 1.15);
  };

  card.addEventListener('pointermove', onMove, { passive: true });
  card.addEventListener('pointerdown', onDown, { passive: true });
  card.addEventListener('touchstart', onTouch, { passive: true });
  card.addEventListener('touchmove', onTouch, { passive: true });
  window.addEventListener('resize', resize);

  let visible = true;
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  }, { threshold: 0.01 });
  io.observe(card);

  let rafId = 0;
  const render = () => {
    rafId = requestAnimationFrame(render);
    if (!visible) return;
    const t = (performance.now() - start) / 1000;
    gl.uniform1f(uTime, t);
    gl.uniform2f(uRes, w, h);
    gl.uniform4fv(uTrail, trail);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  render();

  return () => {
    cancelAnimationFrame(rafId);
    io.disconnect();
    card.removeEventListener('pointermove', onMove);
    card.removeEventListener('pointerdown', onDown);
    card.removeEventListener('touchstart', onTouch);
    card.removeEventListener('touchmove', onTouch);
    window.removeEventListener('resize', resize);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
  };
}
