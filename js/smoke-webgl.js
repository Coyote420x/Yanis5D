/**
 * MICRO SLATS WEBGL2 ENGINE PARA HOGAR — YANIS5D
 * Réplica fiel de la arquitectura multi-pase en GPU (WebGL2 + GLSL ES 3.00):
 *  1. Solver de fluidos Euleriano 2D (Navier-Stokes: splat, curl, vorticity,
 *     divergence, 16x Jacobi pressure, project, semi-Lagrangian advect).
 *  2. Pase de campo por listón (cols × rows, NEAREST): proyección en perspectiva 3D,
 *     4 octavas de oleaje direccional (Preset Swell) acopladas a tVelocity y tInk,
 *     glint especular, contraste y neblina de horizonte.
 *  3. Rasterización SDF de píldoras redondeadas (slats) con antialiasing DPR,
 *     adaptado a la paleta Azul Noche / Hielo de Hogar (#121622 / #4f78c4 / #eef6ff).
 */

const VS_FULLSCREEN = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

// ── ETAPA 1: SHADERS DE FLUIDO NAVIER-STOKES 2D ──────────────────────────────

const FS_SPLAT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTarget;
uniform float uAspect;
uniform vec2 uPoint;
uniform vec3 uColor;
uniform float uRadius;

void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float splat = exp(-dot(p, p) / max(uRadius, 1e-5));
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat * uColor, 1.0);
}
`;

const FS_CURL = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).y;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).y;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}
`;

const FS_VORTICITY = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexelSize;
uniform float uCurlStrength;
uniform float uDt;

void main() {
  float L = texture(uCurl, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexelSize.y)).x;
  float C = texture(uCurl, vUv).x;

  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= uCurlStrength * C;
  force.y *= -1.0;

  vec2 vel = texture(uVelocity, vUv).xy;
  vel += force * uDt;
  vel = clamp(vel, -1000.0, 1000.0);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const FS_DIVERGENCE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture(uVelocity, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uVelocity, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uVelocity, vUv + vec2(0.0, uTexelSize.y)).y;
  float B = texture(uVelocity, vUv - vec2(0.0, uTexelSize.y)).y;
  vec2 C = texture(uVelocity, vUv).xy;

  if (vUv.x - uTexelSize.x < 0.0) L = -C.x;
  if (vUv.x + uTexelSize.x > 1.0) R = -C.x;
  if (vUv.y + uTexelSize.y > 1.0) T = -C.y;
  if (vUv.y - uTexelSize.y < 0.0) B = -C.y;

  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`;

const FS_SCALE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTexture;
uniform float uValue;

void main() {
  fragColor = uValue * texture(uTexture, vUv);
}
`;

const FS_PRESSURE = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexelSize;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  float div = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - div) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}
`;

const FS_PROJECT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPressure;
uniform sampler2D uVelocity;
uniform vec2 uTexelSize;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexelSize.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexelSize.x, 0.0)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexelSize.y)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexelSize.y)).x;
  vec2 vel = texture(uVelocity, vUv).xy;
  vel -= vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const FS_ADVECT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 uTexelSize;
uniform float uDt;
uniform float uDissipation;

void main() {
  vec2 coord = vUv - uDt * texture(uVelocity, vUv).xy * uTexelSize;
  vec4 result = texture(uSource, clamp(coord, 0.0, 1.0));
  float decay = 1.0 + uDissipation * uDt;
  fragColor = result / decay;
}
`;

// ── ETAPA 2: CAMPO DE OLEAJE EN PERSPECTIVA POR LISTÓN (cols × rows) ─────────

const FS_FIELD = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uVelocity;
uniform sampler2D uInk;
uniform float uTime;
uniform float uAspect;
uniform float uScale;
uniform float uDirection;
uniform float uChop;
uniform float uStretch;
uniform float uGlint;
uniform float uContrast;
uniform float uPerspective;
uniform float uFog;
uniform float uLean;
uniform float uIntro;

const float TAU = 6.28318530718;

// 4 octavas de ondas direccionales / trocoidales (Swell)
const float TURN[4]   = float[4](0.0, 0.42, -0.58, 1.05);
const float LENGTH[4] = float[4](1.0, 1.68, 2.55, 3.85);
const float HEIGHT[4] = float[4](0.54, 0.28, 0.13, 0.065);
const float SHIFT[4]  = float[4](1.0, 1.32, 1.65, 2.08);

void main() {
  // Proyección de perspectiva hacia horizonte superior
  float horizon = mix(8.0, 0.5, uPerspective);
  float depth = horizon / max(horizon - (vUv.y - 0.5) * uPerspective * 1.45, 0.18);
  vec2 p = vec2((vUv.x - 0.5) * uAspect, vUv.y - 0.5) * depth;

  // Acoplamiento con el fluido Navier-Stokes 2D
  vec2 vel = texture(uVelocity, vUv).xy;
  float ink = clamp(texture(uInk, vUv).r, 0.0, 2.5);

  // Deformación de coordenadas por velocidad del fluido
  vec2 warped = p * (2.6 * uScale) - vel * 0.012;

  float baseAngle = radians(uDirection);
  float h = 0.0;
  float slope = 0.0;

  for (int i = 0; i < 4; i++) {
    float ang = baseAngle + TURN[i];
    vec2 dir = vec2(cos(ang), sin(ang));
    float meander = sin(dot(warped, vec2(-dir.y, dir.x)) * 0.45 + uTime * 0.25) * 0.35;
    float phase = dot(warped, dir) * LENGTH[i] + uTime * SHIFT[i] + meander;
    float w = sin(phase);
    float crest = pow(0.5 + 0.5 * w, mix(1.0, 2.35, uChop));
    h += crest * HEIGHT[i];
    slope += cos(phase) * HEIGHT[i] * LENGTH[i];
  }

  // Normalización y contraste de oleaje
  float wave = clamp((h - 0.12) * 1.25, 0.0, 1.0);
  wave = clamp((wave - 0.42) * uContrast + 0.42, 0.0, 1.0);

  // Crestas brillantes (glint especular) + contribución luminosa de tinta del fluido
  float crestSpec = pow(clamp(wave * 1.06 + slope * 0.06, 0.0, 1.0), 3.2) * uGlint;
  float inkGlow = clamp(ink * 0.85, 0.0, 1.35);

  // Neblina hacia el horizonte superior (vUv.y cercano a 1)
  float fogFactor = mix(1.0, smoothstep(1.04, 0.12, vUv.y), uFog);

  // Animación intro suave de abajo hacia arriba
  float introMask = smoothstep(0.0, 1.0, uIntro * 1.35 - vUv.y * 0.35);

  float light = clamp((0.16 + wave * 0.72 + inkGlow * 0.82) * fogFactor * introMask, 0.04, 1.0);
  float span  = mix(1.0, clamp(0.28 + wave * 0.72 + inkGlow * 0.25, 0.18, 1.0), uStretch);
  float tint  = clamp((crestSpec + inkGlow * 0.92) * fogFactor, 0.0, 1.0);
  float lean  = clamp(vel.x * 0.008 * uLean, -0.45, 0.45);

  fragColor = vec4(light, span, tint, lean);
}
`;

// ── ETAPA 3: RASTERIZACIÓN SDF DE MICRO-LISTONES REDONDEADOS ─────────────────

const FS_SLAT = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uField;
uniform vec2 uResolution;
uniform vec2 uGrid;       // (cols, rows)
uniform vec2 uCellSize;   // (slatW + gap, slatH + gap) en px CSS
uniform vec2 uSlatSize;   // (slatW, slatH) en px CSS
uniform float uRoundness;
uniform float uDpr;
uniform vec3 uBackground;
uniform vec3 uColor;
uniform vec3 uGlintColor;

float sdRoundedBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 px = vUv * (uResolution / uDpr);
  vec2 totalSize = uGrid * uCellSize;
  vec2 offset = (uResolution / uDpr - totalSize) * 0.5;
  vec2 gp = px - offset;

  vec2 cell = floor(gp / uCellSize);
  if (cell.x < 0.0 || cell.y < 0.0 || cell.x >= uGrid.x || cell.y >= uGrid.y) {
    fragColor = vec4(uBackground, 1.0);
    return;
  }

  vec2 fieldUv = (cell + 0.5) / uGrid;
  vec4 f = texture(uField, fieldUv);
  float light = f.r;
  float span  = f.g;
  float tint  = f.b;
  float lean  = f.a;

  // Coordenada local dentro de la celda en px CSS centrada en (0, 0)
  vec2 local = mod(gp, uCellSize) - uCellSize * 0.5;
  local.x -= lean * local.y;

  vec2 halfBox = vec2(uSlatSize.x * 0.5, uSlatSize.y * 0.5 * span);
  float radius = min(halfBox.x, halfBox.y) * uRoundness;

  float d = sdRoundedBox(local, halfBox, radius);
  float aa = max(0.75 / uDpr, 0.5);
  float mask = 1.0 - smoothstep(-aa, aa, d);

  vec3 slatCol = mix(uColor, uGlintColor, tint);
  vec3 litCol  = mix(uBackground, slatCol, light);
  vec3 finalCol = mix(uBackground, litCol, mask);

  fragColor = vec4(finalCol, 1.0);
}
`;

// ── UTILIDADES WEBGL 2 ───────────────────────────────────────────────────────

function hexToRgb01(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = gl.createShader(gl.VERTEX_SHADER);
  gl.shaderSource(vs, vsSrc);
  gl.compileShader(vs);
  if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
    console.warn('MicroSlats VS:', gl.getShaderInfoLog(vs));
  }

  const fs = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(fs, fsSrc);
  gl.compileShader(fs);
  if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
    console.warn('MicroSlats FS:', gl.getShaderInfoLog(fs));
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  const uniforms = {};
  const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(prog, info.name);
  }
  return { prog, uniforms };
}

function createFBO(gl, w, h, filter, internalFormat, format, type) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.viewport(0, 0, w, h);
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  return { fbo, tex, w, h };
}

function createDoubleFBO(gl, w, h, filter, internalFormat, format, type) {
  let a = createFBO(gl, w, h, filter, internalFormat, format, type);
  let b = createFBO(gl, w, h, filter, internalFormat, format, type);
  return {
    get read() { return a; },
    get write() { return b; },
    swap() { const t = a; a = b; b = t; },
    dispose() {
      gl.deleteFramebuffer(a.fbo); gl.deleteTexture(a.tex);
      gl.deleteFramebuffer(b.fbo); gl.deleteTexture(b.tex);
    },
  };
}

// ── INICIALIZADOR PRINCIPAL ──────────────────────────────────────────────────

export function initSmokeWebGL(canvas) {
  const card = canvas?.closest('.showcase-card');
  if (!canvas || !card) return () => {};

  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return () => {};

  const hasFloat = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  if (!hasFloat) return () => {};
  gl.getExtension('OES_texture_half_float_linear');

  const domWord = card.querySelector('.bg-word');
  if (domWord) {
    domWord.style.opacity = '1';
    delete domWord.dataset.renderedInWater;
  }

  // Configuración fiel a Micro Slats (Preset Swell) adaptada a Hogar (Azul Noche / Hielo)
  const CFG = {
    slatWidth: 10,
    slatHeight: 25,
    gap: 3,
    roundness: 0.75,
    scale: 1.5,
    speed: 0.6,
    direction: 250,
    chop: 0.55,
    stretch: 0.0,
    glint: 0.75,
    contrast: 1.28,
    perspective: 0.55,
    fog: 0.55,
    cursorStrength: 1.0,
    cursorSize: 40,
    swirl: 0.25,
    trail: 1.4,
    lean: 0.0,
    introDuration: 1.5,
    fluidSize: 96,
    pressureSteps: 16,
    splatForce: 6900,
    splashJets: 3,
    background: hexToRgb01('#121622'),
    color: hexToRgb01('#4f78c4'),
    glintColor: hexToRgb01('#eef6ff'),
  };

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const pSplat      = createProgram(gl, VS_FULLSCREEN, FS_SPLAT);
  const pCurl       = createProgram(gl, VS_FULLSCREEN, FS_CURL);
  const pVorticity  = createProgram(gl, VS_FULLSCREEN, FS_VORTICITY);
  const pDivergence = createProgram(gl, VS_FULLSCREEN, FS_DIVERGENCE);
  const pScale      = createProgram(gl, VS_FULLSCREEN, FS_SCALE);
  const pPressure   = createProgram(gl, VS_FULLSCREEN, FS_PRESSURE);
  const pProject    = createProgram(gl, VS_FULLSCREEN, FS_PROJECT);
  const pAdvect     = createProgram(gl, VS_FULLSCREEN, FS_ADVECT);
  const pField      = createProgram(gl, VS_FULLSCREEN, FS_FIELD);
  const pSlat       = createProgram(gl, VS_FULLSCREEN, FS_SLAT);

  const halfFloat = gl.HALF_FLOAT;
  const rgba16f = gl.RGBA16F;

  let cssW = 1, cssH = 1, dpr = 1;
  let cols = 1, rows = 1;
  let fluidW = CFG.fluidSize, fluidH = CFG.fluidSize;

  let velocity = null, ink = null, pressure = null;
  let divergence = null, curl = null, fieldTarget = null;

  function allocTargets() {
    if (velocity) velocity.dispose();
    if (ink) ink.dispose();
    if (pressure) pressure.dispose();
    if (divergence) { gl.deleteFramebuffer(divergence.fbo); gl.deleteTexture(divergence.tex); }
    if (curl) { gl.deleteFramebuffer(curl.fbo); gl.deleteTexture(curl.tex); }
    if (fieldTarget) { gl.deleteFramebuffer(fieldTarget.fbo); gl.deleteTexture(fieldTarget.tex); }

    const aspect = cssW / Math.max(cssH, 1);
    fluidW = Math.max(32, Math.round(CFG.fluidSize * Math.max(aspect, 1)));
    fluidH = Math.max(32, Math.round(CFG.fluidSize / Math.min(aspect, 1)));
    if (fluidW > 192) {
      const s = 192 / fluidW;
      fluidW = 192;
      fluidH = Math.max(32, Math.round(fluidH * s));
    }

    velocity   = createDoubleFBO(gl, fluidW, fluidH, gl.LINEAR, rgba16f, gl.RGBA, halfFloat);
    ink        = createDoubleFBO(gl, fluidW, fluidH, gl.LINEAR, rgba16f, gl.RGBA, halfFloat);
    pressure   = createDoubleFBO(gl, fluidW, fluidH, gl.NEAREST, rgba16f, gl.RGBA, halfFloat);
    divergence = createFBO(gl, fluidW, fluidH, gl.NEAREST, rgba16f, gl.RGBA, halfFloat);
    curl       = createFBO(gl, fluidW, fluidH, gl.NEAREST, rgba16f, gl.RGBA, halfFloat);

    cols = Math.max(8, Math.floor(cssW / (CFG.slatWidth + CFG.gap)));
    rows = Math.max(6, Math.floor(cssH / (CFG.slatHeight + CFG.gap)));
    fieldTarget = createFBO(gl, cols, rows, gl.NEAREST, rgba16f, gl.RGBA, halfFloat);
  }

  function resize() {
    const rect = card.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width));
    cssH = Math.max(1, Math.round(rect.height));
    // Presupuesto máximo de 4.5 MP igual que Micro Slats
    dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4.5e6 / (cssW * cssH)));
    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    allocTargets();
  }

  resize();

  function blit(target) {
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.viewport(0, 0, target.w, target.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function bindTex(unit, tex, loc) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(loc, unit);
  }

  function splat(x, y, dx, dy, inkAmt) {
    const aspect = cssW / Math.max(cssH, 1);
    const radius = Math.pow(CFG.cursorSize / Math.max(cssH, 240), 2) * 1.45;

    // Inyectar velocidad
    gl.useProgram(pSplat.prog);
    bindTex(0, velocity.read.tex, pSplat.uniforms.uTarget);
    gl.uniform1f(pSplat.uniforms.uAspect, aspect);
    gl.uniform2f(pSplat.uniforms.uPoint, x, y);
    gl.uniform3f(pSplat.uniforms.uColor, dx, dy, 0.0);
    gl.uniform1f(pSplat.uniforms.uRadius, radius);
    blit(velocity.write);
    velocity.swap();

    // Inyectar tinta luminosa
    if (inkAmt > 0) {
      bindTex(0, ink.read.tex, pSplat.uniforms.uTarget);
      gl.uniform3f(pSplat.uniforms.uColor, inkAmt, inkAmt, inkAmt);
      gl.uniform1f(pSplat.uniforms.uRadius, radius * 1.15);
      blit(ink.write);
      ink.swap();
    }
  }

  // Estado del puntero y ciclo de vida
  const pointer = { x: -1, y: -1, prevX: -1, prevY: -1, inside: false };
  let fluidUntil = 0;
  let clickIndex = 0;
  let isVisible = true;
  let isPageHidden = document.hidden;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;

  function toLocalUv(clientX, clientY) {
    const rect = card.getBoundingClientRect();
    if (
      clientX < rect.left || clientX > rect.right ||
      clientY < rect.top  || clientY > rect.bottom
    ) return null;
    const x = (clientX - rect.left) / Math.max(rect.width, 1);
    const y = 1.0 - (clientY - rect.top) / Math.max(rect.height, 1);
    return { x, y };
  }

  const onPointerMove = (e) => {
    const uv = toLocalUv(e.clientX, e.clientY);
    if (!uv) {
      pointer.inside = false;
      pointer.prevX = -1;
      return;
    }
    if (!pointer.inside || pointer.prevX < 0) {
      pointer.prevX = uv.x;
      pointer.prevY = uv.y;
    }
    const dx = uv.x - pointer.prevX;
    const dy = uv.y - pointer.prevY;
    pointer.prevX = uv.x;
    pointer.prevY = uv.y;
    pointer.x = uv.x;
    pointer.y = uv.y;
    pointer.inside = true;

    const speed = Math.hypot(dx, dy);
    if (speed > 0.0002) {
      const force = CFG.splatForce * CFG.cursorStrength;
      const inkAmt = Math.min(0.65, speed * 14.0 * CFG.cursorStrength + 0.08);
      splat(uv.x, uv.y, dx * force, dy * force, inkAmt);
      fluidUntil = performance.now() + CFG.trail * 3500;
    }
  };

  const onPointerDown = (e) => {
    const uv = toLocalUv(e.clientX, e.clientY);
    if (!uv) return;
    // Salpicadura rotacional de 3 chorros cada 120° rotada por el ángulo áureo (2.39996 rad)
    const baseAngle = clickIndex++ * 2.39996323;
    const jetMag = 0.032 * CFG.splatForce * CFG.cursorStrength;
    for (let i = 0; i < CFG.splashJets; i++) {
      const a = baseAngle + (i * Math.PI * 2) / CFG.splashJets;
      splat(uv.x, uv.y, Math.cos(a) * jetMag, Math.sin(a) * jetMag, 0.38);
    }
    fluidUntil = performance.now() + CFG.trail * 3800;
  };

  const onResize = () => resize();
  const onVisChange = () => { isPageHidden = document.hidden; };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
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

  function stepFluid(dt) {
    const tx = 1.0 / fluidW;
    const ty = 1.0 / fluidH;

    // 1. Curl & Vorticity
    if (CFG.swirl > 0.001) {
      gl.useProgram(pCurl.prog);
      bindTex(0, velocity.read.tex, pCurl.uniforms.uVelocity);
      gl.uniform2f(pCurl.uniforms.uTexelSize, tx, ty);
      blit(curl);

      gl.useProgram(pVorticity.prog);
      bindTex(0, velocity.read.tex, pVorticity.uniforms.uVelocity);
      bindTex(1, curl.tex, pVorticity.uniforms.uCurl);
      gl.uniform2f(pVorticity.uniforms.uTexelSize, tx, ty);
      gl.uniform1f(pVorticity.uniforms.uCurlStrength, CFG.swirl * 22.0);
      gl.uniform1f(pVorticity.uniforms.uDt, dt);
      blit(velocity.write);
      velocity.swap();
    }

    // 2. Divergence
    gl.useProgram(pDivergence.prog);
    bindTex(0, velocity.read.tex, pDivergence.uniforms.uVelocity);
    gl.uniform2f(pDivergence.uniforms.uTexelSize, tx, ty);
    blit(divergence);

    // 3. Scale pressure (×0.8)
    gl.useProgram(pScale.prog);
    bindTex(0, pressure.read.tex, pScale.uniforms.uTexture);
    gl.uniform1f(pScale.uniforms.uValue, 0.8);
    blit(pressure.write);
    pressure.swap();

    // 4. 16 Jacobi Pressure Steps
    gl.useProgram(pPressure.prog);
    gl.uniform2f(pPressure.uniforms.uTexelSize, tx, ty);
    bindTex(1, divergence.tex, pPressure.uniforms.uDivergence);
    for (let i = 0; i < CFG.pressureSteps; i++) {
      bindTex(0, pressure.read.tex, pPressure.uniforms.uPressure);
      blit(pressure.write);
      pressure.swap();
    }

    // 5. Project
    gl.useProgram(pProject.prog);
    bindTex(0, pressure.read.tex, pProject.uniforms.uPressure);
    bindTex(1, velocity.read.tex, pProject.uniforms.uVelocity);
    gl.uniform2f(pProject.uniforms.uTexelSize, tx, ty);
    blit(velocity.write);
    velocity.swap();

    // 6. Advect Velocity (decae a 1.4 / trail)
    gl.useProgram(pAdvect.prog);
    bindTex(0, velocity.read.tex, pAdvect.uniforms.uVelocity);
    bindTex(1, velocity.read.tex, pAdvect.uniforms.uSource);
    gl.uniform2f(pAdvect.uniforms.uTexelSize, tx, ty);
    gl.uniform1f(pAdvect.uniforms.uDt, dt);
    gl.uniform1f(pAdvect.uniforms.uDissipation, 1.4 / CFG.trail);
    blit(velocity.write);
    velocity.swap();

    // 7. Advect Ink (decae a 1.0 / trail)
    bindTex(0, velocity.read.tex, pAdvect.uniforms.uVelocity);
    bindTex(1, ink.read.tex, pAdvect.uniforms.uSource);
    gl.uniform1f(pAdvect.uniforms.uDissipation, 1.0 / CFG.trail);
    blit(ink.write);
    ink.swap();
  }

  function render(now) {
    raf = requestAnimationFrame(render);
    if (!isVisible || isPageHidden) {
      lastTime = now;
      return;
    }

    const dt = Math.min((now - lastTime) * 0.001, 0.033);
    lastTime = now;
    const elapsed = (now - startTime) * 0.001;
    const simTime = reducedMotion ? 0 : elapsed * CFG.speed;
    const intro = Math.min(1, elapsed / CFG.introDuration);

    if (now < fluidUntil) {
      stepFluid(dt);
    }

    // ETAPA 2: Campo por listón (cols × rows)
    gl.useProgram(pField.prog);
    bindTex(0, velocity.read.tex, pField.uniforms.uVelocity);
    bindTex(1, ink.read.tex, pField.uniforms.uInk);
    gl.uniform1f(pField.uniforms.uTime, simTime);
    gl.uniform1f(pField.uniforms.uAspect, cssW / Math.max(cssH, 1));
    gl.uniform1f(pField.uniforms.uScale, CFG.scale);
    gl.uniform1f(pField.uniforms.uDirection, CFG.direction);
    gl.uniform1f(pField.uniforms.uChop, CFG.chop);
    gl.uniform1f(pField.uniforms.uStretch, CFG.stretch);
    gl.uniform1f(pField.uniforms.uGlint, CFG.glint);
    gl.uniform1f(pField.uniforms.uContrast, CFG.contrast);
    gl.uniform1f(pField.uniforms.uPerspective, CFG.perspective);
    gl.uniform1f(pField.uniforms.uFog, CFG.fog);
    gl.uniform1f(pField.uniforms.uLean, CFG.lean);
    gl.uniform1f(pField.uniforms.uIntro, intro);
    blit(fieldTarget);

    // ETAPA 3: Rasterización SDF a pantalla
    gl.useProgram(pSlat.prog);
    bindTex(0, fieldTarget.tex, pSlat.uniforms.uField);
    gl.uniform2f(pSlat.uniforms.uResolution, canvas.width, canvas.height);
    gl.uniform2f(pSlat.uniforms.uGrid, cols, rows);
    gl.uniform2f(pSlat.uniforms.uCellSize, CFG.slatWidth + CFG.gap, CFG.slatHeight + CFG.gap);
    gl.uniform2f(pSlat.uniforms.uSlatSize, CFG.slatWidth, CFG.slatHeight);
    gl.uniform1f(pSlat.uniforms.uRoundness, CFG.roundness);
    gl.uniform1f(pSlat.uniforms.uDpr, dpr);
    gl.uniform3fv(pSlat.uniforms.uBackground, CFG.background);
    gl.uniform3fv(pSlat.uniforms.uColor, CFG.color);
    gl.uniform3fv(pSlat.uniforms.uGlintColor, CFG.glintColor);
    blit(null);
  }

  raf = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisChange);
    ro.disconnect();
    io.disconnect();
    if (velocity) velocity.dispose();
    if (ink) ink.dispose();
    if (pressure) pressure.dispose();
    if (divergence) { gl.deleteFramebuffer(divergence.fbo); gl.deleteTexture(divergence.tex); }
    if (curl) { gl.deleteFramebuffer(curl.fbo); gl.deleteTexture(curl.tex); }
    if (fieldTarget) { gl.deleteFramebuffer(fieldTarget.fbo); gl.deleteTexture(fieldTarget.tex); }
    gl.deleteVertexArray(vao);
  };
}
