/**
 * ESCENA 3D INTERACTIVA CON THREE.JS + GSAP SCROLLTRIGGER — YANIS5D
 * Partículas y anillos metálicos Rose Gold en profundidad 3D vinculados al scroll.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function initThreeScene() {
  const canvas = document.getElementById('threeSceneCanvas');
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!canvas || !gsap || !ScrollTrigger) return null;

  // 1. Escena, cámara y renderer con fondo transparente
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

  // 2. Iluminación Rose Gold cálida
  const ambientLight = new THREE.AmbientLight(0xfff0ee, 1.3);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xf7d2cd, 2.2);
  keyLight.position.set(5, 6, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xd99b9f, 3.2, 24);
  rimLight.position.set(-4, -3, 4);
  scene.add(rimLight);

  // 3. Grupo principal 3D controlado por el scroll
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  // Materiales Rose Gold satinados
  const roseGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd49a9d,
    metalness: 0.78,
    roughness: 0.24,
    transparent: true,
    opacity: 0.42,
  });

  const champagneMat = new THREE.MeshStandardMaterial({
    color: 0xf3d5d4,
    metalness: 0.65,
    roughness: 0.2,
    transparent: true,
    opacity: 0.5,
  });

  // Anillos orbitales 3D en diferentes profundidades Z
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.018, 16, 96), roseGoldMat);
  ring1.position.set(0, 0, -1.8);
  ring1.rotation.set(0.35, 0.2, 0);
  worldGroup.add(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.014, 16, 110), champagneMat);
  ring2.position.set(0, -0.4, -4.5);
  ring2.rotation.set(-0.5, 0.4, 0.2);
  worldGroup.add(ring2);

  // Esferas / perlas flotantes en profundidad 3D
  const isMobile = window.innerWidth < 768;
  const pearlGeom = new THREE.SphereGeometry(0.14, 24, 24);
  const pearlPositions = [
    [-3.1, 1.6, -1.5, 0.9],
    [3.3, -1.3, -2.2, 1.2],
    [-2.4, -2.1, -3.5, 0.7],
    [2.6, 2.0, -4.2, 1.0],
    [0.6, -2.5, -5.8, 0.85],
    [-3.6, 0.2, -6.5, 1.1],
  ];

  const pearls = pearlPositions.map(([x, y, z, scale], idx) => {
    const mesh = new THREE.Mesh(pearlGeom, idx % 2 === 0 ? roseGoldMat : champagneMat);
    mesh.position.set(x, y, z);
    mesh.scale.setScalar(scale);
    worldGroup.add(mesh);
    return { mesh, baseY: y, phase: idx * 1.1 };
  });

  // 4. Partículas 3D (polvo estelar Rose Gold) distribuidas a lo largo del eje Z
  const particleCount = isMobile ? 110 : 220;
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
    size: isMobile ? 0.055 : 0.048,
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeom, particleMat);
  worldGroup.add(particles);

  // 5. Vinculación total con el Scroll via GSAP ScrollTrigger
  gsap.to(camera.position, {
    z: 3.2,
    y: -0.6,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2,
    },
  });

  gsap.to(worldGroup.rotation, {
    y: Math.PI * 0.85,
    x: 0.28,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.4,
    },
  });

  gsap.to(ring1.rotation, {
    x: Math.PI * 1.1,
    z: 0.9,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.1,
    },
  });

  // Cambio sutil de brillo de partículas al entrar en la sección oscura (Calzado)
  const calzadoSection = document.getElementById('calzado');
  if (calzadoSection) {
    ScrollTrigger.create({
      trigger: calzadoSection,
      start: 'top 60%',
      onEnter: () => gsap.to(particleMat, { opacity: 0.88, duration: 0.6 }),
      onLeaveBack: () => gsap.to(particleMat, { opacity: 0.58, duration: 0.6 }),
    });
  }

  // 6. Parallax suave con el puntero del mouse
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.8;
    pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 0.6;
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  // 7. Resize responsivo
  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
  };
  window.addEventListener('resize', onResize);

  // 8. Loop de animación optimizado con Clock
  const clock = new THREE.Clock();
  let rafId = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    pointer.x += (pointer.targetX - pointer.x) * 0.05;
    pointer.y += (pointer.targetY - pointer.y) * 0.05;
    camera.position.x = pointer.x;
    camera.lookAt(0, 0, -2);

    // Flotación orgánica continua de perlas y partículas
    pearls.forEach((p) => {
      p.mesh.position.y = p.baseY + Math.sin(elapsed * 0.9 + p.phase) * 0.22;
    });

    particles.rotation.y = elapsed * 0.025;
    ring2.rotation.z = elapsed * 0.06;

    renderer.render(scene, camera);
  };
  animate();

  // Función de limpieza por si se desmonta
  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    pearlGeom.dispose();
    particleGeom.dispose();
    ring1.geometry.dispose();
    ring2.geometry.dispose();
    roseGoldMat.dispose();
    champagneMat.dispose();
    particleMat.dispose();
    renderer.dispose();
  };
}
