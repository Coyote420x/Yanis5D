/**
 * ESCENA 3D INTERACTIVA CON THREE.JS + GSAP SCROLLTRIGGER — YANIS5D
 * Partículas finas Rose Gold en profundidad 3D vinculadas al scroll.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function initThreeScene() {
  const canvas = document.getElementById('threeSceneCanvas');
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!canvas || !gsap || !ScrollTrigger) return null;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Partículas sutiles Rose Gold distribuidas en profundidad Z
  const isMobile = window.innerWidth < 768;
  const particleCount = isMobile ? 90 : 180;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;
  }

  const particleGeom = new THREE.BufferGeometry();
  particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0xc98a8e,
    size: isMobile ? 0.045 : 0.04,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeom, particleMat);
  worldGroup.add(particles);

  // Avance de cámara en eje Z vinculado al scroll
  gsap.to(camera.position, {
    z: 3.4,
    y: -0.5,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
    },
  });

  gsap.to(worldGroup.rotation, {
    y: Math.PI * 0.65,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.4,
    },
  });

  // Más brillo en la sección oscura (Calzado)
  const calzadoSection = document.getElementById('calzado');
  if (calzadoSection) {
    ScrollTrigger.create({
      trigger: calzadoSection,
      start: 'top 60%',
      onEnter: () => gsap.to(particleMat, { opacity: 0.8, duration: 0.6 }),
      onLeaveBack: () => gsap.to(particleMat, { opacity: 0.48, duration: 0.6 }),
    });
  }

  // Parallax suave con el puntero
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
    pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 0.45;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  const clock = new THREE.Clock();
  let rafId = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;
    camera.position.x = pointer.x;
    camera.lookAt(0, 0, -2);

    particles.rotation.y = elapsed * 0.02;
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    particleGeom.dispose();
    particleMat.dispose();
    renderer.dispose();
  };
}
