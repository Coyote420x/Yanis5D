/**
 * FLUIDO ORGÁNICO WEBGL PURO CON INERCIA (LERP) PARA HOGAR — YANIS5D
 * Superficie 100% lisa y sedosa con FBM + Domain Warping, arrastre fluido
 * en la dirección del movimiento del cursor y decaimiento suave en reposo.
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
  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;      // uv suavizado (lerp)
  uniform vec2 uMouseVel;   // velocidad suavizada
  uniform float uSpeedMag;  // magnitud de velocidad (decae en reposo)
  uniform float uActive;    // 0..1 presencia suave del cursor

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
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 mp = (uMouse - 0.5) * vec2(aspect, 1.0);

    vec2 diff = p - mp;
    float dist = length(diff);
    float influence = exp(-dist * dist * 4.2) * uActive;

    // Tirón direccional en la dirección de la velocidad del mouse
    vec2 drag = uMouseVel * influence * 2.4;
    vec2 q = p * 1.85 - drag;
    q.y -= uTime * 0.065;

    float n1 = fbm(q + vec2(uTime * 0.03, -uTime * 0.04));
    vec2 r = q + vec2(n1 * 1.4, fbm(q + vec2(5.2, 1.3)) * 1.4) - drag * 0.8;
    float f = fbm(r);
    float smoothFluid = smoothstep(0.22, 0.88, f);

    // Jerarquía de color suave sobre Azul Noche
    vec2 dBg = (vUv - vec2(0.5, 0.46)) * vec2(1.0 / 0.64, 1.0 / 0.60);
    float distBg = clamp(length(dBg), 0.0, 1.2);
    vec3 baseDeep = mix(vec3(0.11, 0.135, 0.21), vec3(0.035, 0.043, 0.071), smoothstep(0.0, 1.0, distBg));
    vec3 midWave = vec3(0.22, 0.30, 0.48);
    vec3 activeVib = vec3(0.45, 0.65, 0.92);
    vec3 peakWhite = vec3(0.93, 0.96, 1.0);

    vec3 col = mix(baseDeep, midWave, smoothFluid * 0.52);

    float activeZone = influence * smoothstep(0.2, 0.85, f + 0.18);
    col = mix(col, activeVib, clamp(activeZone * 0.65, 0.0, 0.75));

    // Epicentro de velocidad máxima: brillo casi blanco pastel que decae suavemente en reposo
    float speedGlow = influence * clamp(uSpeedMag * 14.0, 0.0, 1.0) * smoothstep(0.3, 0.9, f + 0.2);
    col = mix(col, peakWhite, clamp(speedGlow * 0.78, 0.0, 0.85));

    gl_FragColor = vec4(col, 1.0);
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
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uMouseVel = gl.getUniformLocation(prog, 'uMouseVel');
  const uSpeedMag = gl.getUniformLocation(prog, 'uSpeedMag');
  const uActive = gl.getUniformLocation(prog, 'uActive');

  let w = 800;
  let h = 600;
  const resize = () => {
    const r = card.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(300, Math.round(r.width || window.innerWidth));
    h = Math.max(300, Math.round(r.height || window.innerHeight));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  resize();

  const ptr = { tx: 0.5, ty: 0.5, x: 0.5, y: 0.5, vx: 0, vy: 0, speed: 0, active: 0, targetActive: 0 };

  const updatePointer = (cx, cy) => {
    const r = card.getBoundingClientRect();
    if (!r.width || !r.height) return;
    ptr.tx = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    ptr.ty = Math.max(0, Math.min(1, 1.0 - (cy - r.top) / r.height));
    ptr.targetActive = 1;
  };

  const onMove = (e) => updatePointer(e.clientX, e.clientY);
  const onLeave = () => {
    ptr.targetActive = 0;
  };
  const onTouch = (e) => {
    const t = e.touches?.[0];
    if (t) updatePointer(t.clientX, t.clientY);
  };

  card.addEventListener('pointermove', onMove, { passive: true });
  card.addEventListener('pointerdown', onMove, { passive: true });
  card.addEventListener('pointerleave', onLeave, { passive: true });
  card.addEventListener('touchstart', onTouch, { passive: true });
  card.addEventListener('touchmove', onTouch, { passive: true });
  card.addEventListener('touchend', onLeave, { passive: true });
  window.addEventListener('resize', resize);

  let visible = true;
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  }, { threshold: 0.01 });
  io.observe(card);

  const start = performance.now();
  let rafId = 0;
  const render = () => {
    rafId = requestAnimationFrame(render);
    if (!visible) return;

    const prevX = ptr.x;
    const prevY = ptr.y;
    ptr.x += (ptr.tx - ptr.x) * 0.1;
    ptr.y += (ptr.ty - ptr.y) * 0.1;
    const instVx = ptr.x - prevX;
    const instVy = ptr.y - prevY;
    ptr.vx += (instVx - ptr.vx) * 0.12;
    ptr.vy += (instVy - ptr.vy) * 0.12;
    const instSpeed = Math.hypot(ptr.vx, ptr.vy);
    ptr.speed += (instSpeed - ptr.speed) * 0.08;
    ptr.active += (ptr.targetActive - ptr.active) * 0.06;

    const t = (performance.now() - start) / 1000;
    gl.uniform1f(uTime, t);
    gl.uniform2f(uRes, w, h);
    gl.uniform2f(uMouse, ptr.x, ptr.y);
    gl.uniform2f(uMouseVel, ptr.vx, ptr.vy);
    gl.uniform1f(uSpeedMag, ptr.speed);
    gl.uniform1f(uActive, ptr.active);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  render();

  return () => {
    cancelAnimationFrame(rafId);
    io.disconnect();
    card.removeEventListener('pointermove', onMove);
    card.removeEventListener('pointerdown', onMove);
    card.removeEventListener('pointerleave', onLeave);
    card.removeEventListener('touchstart', onTouch);
    card.removeEventListener('touchmove', onTouch);
    card.removeEventListener('touchend', onLeave);
    window.removeEventListener('resize', resize);
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
  };
}
