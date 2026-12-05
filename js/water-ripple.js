/**
 * SIMULACIÓN DE AGUA SUTIL INTERACTIVA SOBRE DEGRADADO Y LETRAS — YANIS5D
 * Shader GLSL en Three.js: ondas suaves al pasar el mouse que refractan tanto
 * el degradado Rose Gold como la tipografía gigante CCORI ROSÉ.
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
  uniform sampler2D uTextMap;
  uniform float uTextScale;
  uniform float uTextOpacity;
  uniform float uTextOffsetY;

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
      if (rip.w <= 0.0 || age < 0.0 || age > 3.0) continue;

      vec2 diff = uv - rip.xy;
      diff.x *= aspect;
      float dist = length(diff);

      // Onda suave y sedosa expandiéndose hacia afuera
      float speed = 0.34;
      float radius = age * speed;
      float ringDist = dist - radius;

      float envelope = exp(-ringDist * ringDist * 110.0) * exp(-age * 1.35);
      float wave = sin(ringDist * 26.0) * envelope;

      float trailEnvelope = exp(-pow(ringDist + 0.065, 2.0) * 75.0) * exp(-age * 1.6);
      float trail = sin((ringDist + 0.065) * 20.0) * trailEnvelope * 0.38;

      h += (wave + trail) * rip.w;
    }
    return h;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float eps = 0.004;

    float hC = computeWaveHeight(vUv, aspect);
    float hX = computeWaveHeight(vUv + vec2(eps, 0.0), aspect);
    float hY = computeWaveHeight(vUv + vec2(0.0, eps), aspect);

    vec2 grad = vec2(hX - hC, hY - hC) / eps;

    // Refracción sutil del degradado y de las letras bajo el agua
    vec2 refractedUv = clamp(vUv - grad * 0.009, 0.0, 1.0);
    vec3 baseColor = sampleRoseGoldGradient(refractedUv);

    // Muestrear textura de letras CCORI ROSÉ aplicando la misma refracción del agua
    vec2 textUv = refractedUv - vec2(0.5, 0.5 - uTextOffsetY);
    textUv = (textUv / max(uTextScale, 0.1)) + vec2(0.5, 0.5);
    vec4 textSample = vec4(0.0);
    if (textUv.x >= 0.0 && textUv.x <= 1.0 && textUv.y >= 0.0 && textUv.y <= 1.0) {
      textSample = texture2D(uTextMap, textUv);
    }

    vec3 withText = mix(baseColor, textSample.rgb, textSample.a * uTextOpacity);

    // Normal suave + brillo especular sutil de agua
    vec3 normal = normalize(vec3(-grad.x * 0.22, -grad.y * 0.22, 1.0));
    vec3 lightDir = normalize(vec3(0.35, 0.55, 0.85));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfVec = normalize(lightDir + viewDir);

    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0);
    float diffuseShift = dot(normal, lightDir) * 0.03;

    vec3 highlight = vec3(1.0, 0.98, 0.97) * spec * 0.25;
    vec3 finalColor = clamp(withText + diffuseShift + highlight, 0.0, 1.0);

    gl_FragColor = vec4(finalColor, 1.0);
  }
`;

function createWordTexture(width, height) {
  const canvas = document.createElement('canvas');
  const texW = Math.min(2048, Math.max(1024, Math.round(width * 1.5)));
  const texH = Math.min(1024, Math.max(512, Math.round(height * 1.5)));
  canvas.width = texW;
  canvas.height = texH;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, texW, texH);

  // Tamaño proporcionado que nunca se sale de los bordes (como clamp(3rem, 11vw, 10.5rem))
  const fontSize = Math.min(texW * 0.118, 210);
  ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const cy = texH * 0.5;
  const grad = ctx.createLinearGradient(0, cy - fontSize * 0.5, 0, cy + fontSize * 0.55);
  grad.addColorStop(0, 'rgba(126, 82, 88, 0.48)');
  grad.addColorStop(0.52, 'rgba(169, 110, 116, 0.26)');
  grad.addColorStop(1, 'rgba(169, 110, 116, 0.03)');

  ctx.fillStyle = grad;
  ctx.fillText('PERFUMERÍA', texW * 0.5, cy);

  // Máscara horizontal suave en los extremos izquierdo y derecho
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createLinearGradient(0, 0, texW, 0);
  mask.addColorStop(0, 'rgba(0,0,0,0)');
  mask.addColorStop(0.1, 'rgba(0,0,0,1)');
  mask.addColorStop(0.9, 'rgba(0,0,0,1)');
  mask.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, texW, texH);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function initWaterRipple() {
  const canvas = document.getElementById('waterRippleCanvas');
  const stage = document.getElementById('perfumeStagePin');
  const domWord = document.getElementById('bgWordTop');
  if (!canvas || !stage) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const w = stage.clientWidth || window.innerWidth;
  const h = stage.clientHeight || window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(w, h);

  // Ocultar texto DOM para evitar duplicación y renderizarlo bajo el agua WebGL
  if (domWord) {
    domWord.style.opacity = '0';
    domWord.dataset.renderedInWater = 'true';
  }

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const rippleArray = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0.5, 0.5, -10, 0));
  let rippleIndex = 0;

  let wordTexture = createWordTexture(w, h);

  const uniforms = {
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(w, h) },
    uRipples: { value: rippleArray },
    uTextMap: { value: wordTexture },
    uTextScale: { value: 1.0 },
    uTextOpacity: { value: 1.0 },
    uTextOffsetY: { value: 0.0 },
  };

  // Vincular escala y desvanecimiento de "PERFUMERÍA" a la Fase 1 de la carta 1 (antes de que entre la carta 2)
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const firstSlot = stage.closest('.showcase-slot');
  if (gsap && ScrollTrigger) {
    const textProxy = { scale: 1, opacity: 1, offsetY: 0 };
    gsap.to(textProxy, {
      scale: 0.84,
      opacity: 0,
      offsetY: 0.03,
      ease: 'power2.in',
      scrollTrigger: {
        trigger: firstSlot || stage,
        start: 'top top',
        end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
        scrub: 0.9,
      },
      onUpdate: () => {
        uniforms.uTextScale.value = textProxy.scale;
        uniforms.uTextOpacity.value = textProxy.opacity;
        uniforms.uTextOffsetY.value = textProxy.offsetY;
      },
    });
  }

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

  function spawnRipple(clientX, clientY, strength = 0.28) {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const u = (clientX - rect.left) / rect.width;
    const v = 1.0 - (clientY - rect.top) / rect.height;
    if (u < 0 || u > 1 || v < 0 || v > 1) return;

    const now = clock.getElapsedTime();
    rippleArray[rippleIndex].set(u, v, now, strength);
    rippleIndex = (rippleIndex + 1) % MAX_RIPPLES;
  }

  // Onda suave inicial
  setTimeout(() => {
    const rect = stage.getBoundingClientRect();
    spawnRipple(rect.left + rect.width * 0.5, rect.top + rect.height * 0.48, 0.26);
  }, 450);

  let isPressed = false;

  const onPointerMove = (e) => {
    const now = performance.now();
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const moved = Math.hypot(dx, dy);
    const minInterval = isPressed ? 34 : 52;
    const minMove = isPressed ? 4 : 8;

    if (now - lastSpawnTime > minInterval && moved > minMove) {
      lastSpawnTime = now;
      lastX = e.clientX;
      lastY = e.clientY;
      const base = isPressed ? 0.28 : 0.16;
      const cap = isPressed ? 0.48 : 0.36;
      const strength = Math.min(cap, base + moved * 0.0045);
      spawnRipple(e.clientX, e.clientY, strength);
    }
  };

  const onPointerDown = (e) => {
    isPressed = true;
    lastX = e.clientX;
    lastY = e.clientY;
    spawnRipple(e.clientX, e.clientY, 0.48);
  };

  const onPointerUp = () => {
    isPressed = false;
  };

  const onTouchMove = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    const now = performance.now();
    if (now - lastSpawnTime > 40) {
      lastSpawnTime = now;
      spawnRipple(touch.clientX, touch.clientY, 0.42);
    }
  };

  const onTouchStart = (e) => {
    const touch = e.touches?.[0];
    if (!touch) return;
    isPressed = true;
    spawnRipple(touch.clientX, touch.clientY, 0.5);
  };

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  stage.addEventListener('touchstart', onTouchStart, { passive: true });
  stage.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('touchend', onPointerUp, { passive: true });

  const onResize = () => {
    const nw = stage.clientWidth || window.innerWidth;
    const nh = stage.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setSize(nw, nh);
    uniforms.uResolution.value.set(nw, nh);
    wordTexture.dispose();
    wordTexture = createWordTexture(nw, nh);
    uniforms.uTextMap.value = wordTexture;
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
    window.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('touchstart', onTouchStart);
    stage.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onPointerUp);
    window.removeEventListener('resize', onResize);
    quad.geometry.dispose();
    wordTexture.dispose();
    material.dispose();
    renderer.dispose();
  };
}
