/**
 * ESCENA 3D INTERACTIVA CON THREE.JS + GSAP SCROLLTRIGGER — YANIS5D
 * Modelo 3D real del frasco Ccori Rosé con giro 360° vinculado al scroll
 * y partículas finas Rose Gold.
 */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

function createBottleLabelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base Rose Gold satinada metálica
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#c8888d');
  grad.addColorStop(0.28, '#dfa7ab');
  grad.addColorStop(0.5, '#b8767b');
  grad.addColorStop(0.75, '#e2aeb2');
  grad.addColorStop(1, '#a9686e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Micro brillo satinado sutil
  const sheen = ctx.createRadialGradient(512, 230, 30, 512, 230, 360);
  sheen.addColorStop(0, 'rgba(255, 240, 238, 0.35)');
  sheen.addColorStop(1, 'rgba(255, 240, 238, 0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Tipografía frontal centrada (en la cara frontal del cilindro/lathe)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#241719';

  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('CCORI', 512, 235);

  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('R O S É', 512, 268);

  ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = 'rgba(36, 23, 25, 0.78)';
  ctx.fillText('P A R F U M', 512, 296);

  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#241719';
  ctx.fillText('Y A N B A L', 512, 376);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createCcoriBottle3D() {
  const bottleGroup = new THREE.Group();

  // Perfil curvo escultural estilo Ccori Rosé (base estrecha -> hombros anchos -> cuello)
  const points = [
    new THREE.Vector2(0.0, -1.05),
    new THREE.Vector2(0.42, -1.05),
    new THREE.Vector2(0.48, -0.92),
    new THREE.Vector2(0.68, -0.58),
    new THREE.Vector2(1.06, -0.15),
    new THREE.Vector2(1.16, 0.1),
    new THREE.Vector2(1.08, 0.3),
    new THREE.Vector2(0.74, 0.48),
    new THREE.Vector2(0.32, 0.6),
    new THREE.Vector2(0.28, 0.72),
    new THREE.Vector2(0.0, 0.72),
  ];

  const bodyGeom = new THREE.LatheGeometry(points, 72);
  // Orientar la costura del UV hacia atrás para que el texto quede exactamente al frente
  bodyGeom.rotateY(-Math.PI * 0.5);

  const labelTexture = createBottleLabelTexture();
  const bodyMat = new THREE.MeshPhysicalMaterial({
    map: labelTexture,
    color: 0xf7dede,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });

  const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
  // Aplanar ligeramente en Z para dar la silueta elegante de frasco
  bodyMesh.scale.set(1.05, 1.0, 0.52);
  bottleGroup.add(bodyMesh);

  // Collarín metálico Rose Gold espejo
  const collarGeom = new THREE.CylinderGeometry(0.32, 0.34, 0.2, 48);
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0xe6b4b6,
    metalness: 0.92,
    roughness: 0.14,
  });
  const collarMesh = new THREE.Mesh(collarGeom, metalMat);
  collarMesh.position.y = 0.8;
  collarMesh.scale.set(1.0, 1.0, 0.72);
  bottleGroup.add(collarMesh);

  // Tapón esférico Rose Gold pulido
  const capGeom = new THREE.SphereGeometry(0.36, 48, 48);
  const capMesh = new THREE.Mesh(capGeom, metalMat);
  capMesh.position.y = 1.2;
  bottleGroup.add(capMesh);

  return {
    group: bottleGroup,
    dispose: () => {
      bodyGeom.dispose();
      collarGeom.dispose();
      capGeom.dispose();
      labelTexture.dispose();
      bodyMat.dispose();
      metalMat.dispose();
    },
  };
}

export function initThreeScene() {
  const canvas = document.getElementById('threeSceneCanvas');
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;

  if (!canvas || !gsap || !ScrollTrigger) return null;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.08, 6.2);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  // Iluminación de estudio de 3 puntos para realzar metal y curvas 3D
  const ambientLight = new THREE.AmbientLight(0xfff4f2, 1.45);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff0ec, 2.4);
  keyLight.position.set(4.5, 5.5, 6);
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0xf3c6c8, 3.4, 20);
  fillLight.position.set(-4.5, 1.2, 4.5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffdfb8, 1.9);
  rimLight.position.set(0.5, 3.5, -5);
  scene.add(rimLight);

  // Frasco 3D protagonista
  const bottle3D = createCcoriBottle3D();
  const bottleAnchor = new THREE.Group();
  bottleAnchor.add(bottle3D.group);
  scene.add(bottleAnchor);

  const isMobile = window.innerWidth < 768;
  const baseScale = isMobile ? 0.92 : 1.18;
  bottle3D.group.scale.setScalar(baseScale);
  bottle3D.group.rotation.z = 0.16; // Inclinación editorial elegante

  // Partículas sutiles Rose Gold en profundidad
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const particleCount = isMobile ? 70 : 140;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
  }

  const particleGeom = new THREE.BufferGeometry();
  particleGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const particleMat = new THREE.PointsMaterial({
    color: 0xc98a8e,
    size: isMobile ? 0.042 : 0.036,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeom, particleMat);
  worldGroup.add(particles);

  // Entrada inicial suave
  gsap.from(bottle3D.group.scale, {
    x: baseScale * 0.85,
    y: baseScale * 0.85,
    z: baseScale * 0.85,
    duration: 1.1,
    ease: 'power3.out',
  });

  // Giro 360° REAL en su eje + crecimiento vinculado al scroll en la portada
  const perfumeStagePin = document.getElementById('perfumeStagePin');
  if (perfumeStagePin) {
    const bottleScrollTl = gsap.timeline({
      scrollTrigger: {
        trigger: perfumeStagePin,
        start: 'top top',
        end: '+=85%',
        scrub: 1,
      },
    });

    bottleScrollTl
      .fromTo(
        bottle3D.group.rotation,
        { y: 0, z: 0.16, x: 0.04 },
        { y: Math.PI * 2, z: -0.05, x: -0.08, ease: 'none', duration: 1 },
        0
      )
      .fromTo(
        bottle3D.group.scale,
        { x: baseScale, y: baseScale, z: baseScale },
        { x: baseScale * 1.22, y: baseScale * 1.22, z: baseScale * 1.22, ease: 'none', duration: 1 },
        0
      );

    // Al bajar hacia el catálogo, el frasco 3D sube suavemente fuera de pantalla
    gsap.to(bottleAnchor.position, {
      y: 5.8,
      ease: 'none',
      scrollTrigger: {
        trigger: '#perfumeria-coleccion',
        start: 'top 95%',
        end: 'top 25%',
        scrub: 0.8,
      },
    });
  }

  // Avance sutil de partículas al recorrer toda la página
  gsap.to(worldGroup.rotation, {
    y: Math.PI * 0.6,
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.4,
    },
  });

  // Más brillo de partículas en la sección oscura (Calzado)
  const calzadoSection = document.getElementById('calzado');
  if (calzadoSection) {
    ScrollTrigger.create({
      trigger: calzadoSection,
      start: 'top 60%',
      onEnter: () => gsap.to(particleMat, { opacity: 0.78, duration: 0.6 }),
      onLeaveBack: () => gsap.to(particleMat, { opacity: 0.42, duration: 0.6 }),
    });
  }

  // Inclinación interactiva con el mouse
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const onPointerMove = (e) => {
    pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 0.45;
    pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 0.35;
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

    pointer.x += (pointer.targetX - pointer.x) * 0.06;
    pointer.y += (pointer.targetY - pointer.y) * 0.06;

    // Flotación continua + respuesta suave al puntero
    bottleAnchor.position.x = pointer.x * 0.45;
    bottle3D.group.position.y = Math.sin(elapsed * 1.6) * 0.08 + pointer.y * 0.25;

    camera.position.x = pointer.x * 0.25;
    camera.lookAt(0, 0, 0);

    particles.rotation.y = elapsed * 0.02;
    renderer.render(scene, camera);
  };
  animate();

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('resize', onResize);
    bottle3D.dispose();
    particleGeom.dispose();
    particleMat.dispose();
    renderer.dispose();
  };
}
