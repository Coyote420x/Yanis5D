/**
 * SIMULACIÓN DE AGUA INTERACTIVA SOBRE EL DEGRADADO DE PORTADA — YANIS5D
 * Shader GLSL en Three.js que genera ondas concéntricas y estela fluida con brillo especular
 * al pasar el mouse o tocar la pantalla.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const MAX_RIPPLES = 24;

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec4 uRipples[${MAX_RIPPLES}]; // xy = uv pos, z = startTime, w = strength

  // Degradado radial Rose Gold exacto de la portada
  vec3 sampleRoseGoldGradient(vec2 uv) {
    vec2 center = vec2(0.5, 0.48);
    vec2 d = (uv - center) * vec2(1.0 / 0.62, 1.0 / 0.58);
    float dist = clamp(length(d), 0.0, 1.2);

    vec3 c0 = vec3(0.992, 0.973, 0.969); // #fdf8f7
    vec3 c1 = vec3(0.965, 0.890, 0.886); // #f6e3e2
    vec3 c2 = vec3(0.906, 0.780, 0.780); // #e7c7c7
    vec3 c3 = vec3(0.839, 0.675, 0.678); // #d6acad

    vec3 col = mix(c0, c1, smoothstep(0.0, 0.46, dist));
    col = mix(col, c2, smoothstep(0.46, 0.78, dist));
    col = mix(col, c3, smoothstep(0.78, 1.05, dist));
    return col;
  }

  float computeWaveHeight(vec2 uv, float aspect) {
    float h = 0.0;
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rip = uRipples[i];
      float age = uTime - rip.z;
      if (rip.w <= 0.0 || age < 0.0 || age > 3.2) continue;

      vec2 diff = uv - rip.xy;
      diff.x *= aspect;
      float dist = length(diff);

      // Frente de onda expandiéndose hacia afuera como agua real
      float speed = 0.42;
      float radius = age * speed;
      float ringDist = dist - radius;

      float envelope = exp(-ringDist * ringDist * 140.0) * exp(-age * 1.15);
      float wave = sin(ringDist * 38.0) * envelope;

      // Segunda onda armónica sutil detrás de la principal
      float trailEnvelope = exp(-pow(ringDist + 0.06, 2.0) * 90.0) * exp(-age * 1.35);
      float trail = sin((ringDist + 0.06) * 28.0) * trailEnvelope * 0.45;

      h += (wave + trail) * rip.w;
    }
    return h;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float eps = 0.0035;

    float hC = computeWaveHeight(vUv, aspect);
    float hX = computeWaveHeight(vUv + vec2(eps, 0.0), aspect);
    float hY = computeWaveHeight(vUv + vec2(0.0, eps), aspect);

    vec2 grad = vec2(hX - hC, hY - hC) / eps;

    // Refracción sutil del degradado debajo de la superficie
    vec2 refractedUv = clamp(vUv - grad * 0.018, 0.0, 1.0);
    vec3 baseColor = sampleRoseGoldGradient(refractedUv);

    // Normal de la superficie del agua + luz especular cálida
    vec3 normal = normalize(vec3(-grad.x * 0.38, -grad.y * 0.38, 1.0));
    vec3 lightDir = normalize(vec3(0.35, 0.55, 0.85));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float spec = pow(max(dot(normal, halfVec), 0.0), 34.0);
    float diffuseShift = dot(normal, lightDir) * 0.065;

    vec3 highlight = vec3(1.0, 0.97, 0.96) * spec * 0.55;
    vec3 finalColor = clamp(baseColor + diffuseShift + highlight, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

export function initWaterRipple() {
  const canvas = document.getElementById('waterRippleCanvas');
  const stage = document.getElementById('perfumeStagePin');
  if (!canvas || !stage) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(stage.clientWidth || window.innerWidth, stage.clientHeight || window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const rippleArray = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0.5, 0.5, -10, 0));
  let rippleIndex = 0;

  const uniforms = {
    uTime: { value: 0 },
    uResolution: {
      value: new THREE.Vector2(
        stage.clientWidth || window.innerWidth,
        stage.clientHeight || window.innerHeight
      ),
    },
    uRipples: { value: rippleArray },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    uniforms,
    depthWrite: false,
    depthTest: false,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  scene.add(quad);

  const clock = new THREE.Clock();
  let lastSpawnTime = 0;
  let lastX = -1;
  let lastY = -1;

  function spawnRipple(clientX, clientY, strength = 0.65) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const u = (clientX - rect.left) / rect.width;
    const v = 1.0 - (clientY - rect.top) / rect.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;

    const now = clock.getElapsedTime();
    rippleArray[rippleIndex].set(u, v, now, strength);
    rippleIndex = (rippleIndex + 1) % MAX_RIPPLES;
  }

  // Gota inicial sutil al entrar para dar vida al agua
  setTimeout(() => {
    const rect = stage.getBoundingClientRect();
    spawnRipple(rect.left + rect.width * 0.5, rect.top + rect.height * 0.48, 0.55);
  }, 450);

  const onPointerMove = (e) => {
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const moved = Math.hypot(dx, dy);

    if (now - lastSpawnTime > 38 && moved > 6) {
      lastSpawnTime = now;
      lastX = e.clientX;
      lastY = e.clientY;
      const strength = Math.min(0.85, 0.35 + moved * 0.012);
      spawnRipple(e.clientX, e.clientY, strength);
    }
  };

  const onPointerDown = (e) => {
    spawnRipple(e.clientX, e.clientY, 1.0);
  };

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerdown', onPointerDown, { passive: true });

  const onResize = () => {
    const w = stage.clientWidth || window.innerWidth;
    const h = stage.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(w, h);
    uniforms.uResolution.value.set(w, h);
  };
  window.addEventListener('resize', onResize);

  let rafId = 0;
  const animate = () => {
    rafId = requestAnimationFrame(animate);
    uniforms.uTime.value = clock.getElapsedTime();
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('resize', onResize);
    quad.geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
