/**
 * EFECTOS INTERACTIVOS AL CURSOR Y TÁCTIL/CLICK PRESIONADO PARA CARTAS 2 A 5 — YANIS5D
 * Cada efecto renderiza y distorsiona/ilumina también las letras gigantes detrás del producto:
 * - 02 Belleza:    Efecto 01 · Fluido Sedoso (fluid)
 * - 03 Hogar:      Efecto 09 · Caústicas de Luz cálidas en contraste (caustics)
 * - 04 Vestimenta: Efecto 10 · Ondas de Puntos reactivas (dots)
 * - 05 Calzado:    Efecto 03 · Tela / Seda Ondulante metálica (silk)
 */

import { initSmokeWebGL } from './smoke-webgl.js';
import { initGhostFibers } from './ghost-fibers.js';

const WORD_STYLES = {
  aurora: {
    top: 'rgba(246, 218, 218, 0.56)',
    mid: 'rgba(226, 168, 172, 0.28)',
    bot: 'rgba(226, 168, 172, 0.03)',
    glow: 'rgba(210, 245, 255, 0.9)',
  },
  paperplanes: {
    top: 'rgba(134, 80, 38, 0.58)',
    mid: 'rgba(166, 108, 60, 0.30)',
    bot: 'rgba(166, 108, 60, 0.03)',
    glow: 'rgba(255, 240, 206, 0.88)',
  },
  dotwave: {
    top: 'rgba(30, 96, 108, 0.58)',
    mid: 'rgba(47, 116, 128, 0.30)',
    bot: 'rgba(47, 116, 128, 0.03)',
    glow: 'rgba(240, 255, 255, 0.9)',
  },
  fluid: {
    top: 'rgba(104, 66, 152, 0.56)',
    mid: 'rgba(136, 96, 186, 0.30)',
    bot: 'rgba(136, 96, 186, 0.03)',
    glow: 'rgba(255, 248, 255, 0.72)',
  },
  silk: {
    top: 'rgba(46, 90, 70, 0.58)',
    mid: 'rgba(72, 120, 96, 0.30)',
    bot: 'rgba(72, 120, 96, 0.03)',
    glow: 'rgba(245, 255, 250, 0.85)',
  },
};

export function initShowcaseEffects() {
  const canvases = [...document.querySelectorAll('.showcase-fx-canvas[data-fx]')];
  if (!canvases.length) return () => {};

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const items = [];
  const webglCleanups = [];

  canvases.forEach((canvas) => {
    const fx = canvas.dataset.fx;
    if (fx === 'aurora') {
      webglCleanups.push(initSmokeWebGL(canvas));
      return;
    }
    if (fx === 'ghostfibers') {
      webglCleanups.push(initGhostFibers(canvas));
      return;
    }
    const word = (canvas.dataset.word || '').trim();
    const card = canvas.closest('.showcase-card');
    const slot = card?.closest('.showcase-slot');
    if (!card) return;

    const domWord = card.querySelector('.bg-word');
    if (domWord && word) {
      domWord.style.opacity = '0';
      domWord.dataset.renderedInWater = 'true';
    }

    const ctx = canvas.getContext('2d');

    const state = {
      fx,
      word,
      style: WORD_STYLES[fx] || WORD_STYLES.fluid,
      card,
      canvas,
      ctx,
      w: window.innerWidth,
      h: window.innerHeight,
      visible: false,
      hover: false,
      pressed: false,
      pressEnergy: 0,
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      vx: 0,
      vy: 0,
      t: Math.random() * 12,
      trail: [],
      textScale: 1,
      textOpacity: 1,
      textOffsetY: 0,
    };

    // Sincronizar desaparición y escala de las letras en Fase 1 (igual que Perfumería)
    if (gsap && ScrollTrigger && slot && word) {
      const proxy = { scale: 1, opacity: 1, offsetY: 0 };
      gsap.to(proxy, {
        scale: 0.84,
        opacity: 0,
        offsetY: -24,
        ease: 'power2.in',
        scrollTrigger: {
          trigger: slot,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 0.85)}`,
          scrub: 0.9,
          invalidateOnRefresh: true,
        },
        onUpdate: () => {
          state.textScale = proxy.scale;
          state.textOpacity = proxy.opacity;
          state.textOffsetY = proxy.offsetY;
        },
      });
    }

    const resize = () => {
      const rect = card.getBoundingClientRect();
      state.w = Math.max(320, Math.round(rect.width || window.innerWidth));
      state.h = Math.max(320, Math.round(rect.height || window.innerHeight));
      canvas.width = Math.round(state.w * dpr);
      canvas.height = Math.round(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pushFluid = (x, y, boost = 1) => {
      state.trail.push({
        x,
        y,
        r: Math.min(state.w, state.h) * (0.055 * boost),
        a: Math.min(0.82, 0.55 * boost),
        vx: state.vx * 26,
        vy: state.vy * 26,
      });
      if (state.trail.length > 38) state.trail.shift();
    };

    const updatePoint = (clientX, clientY, isDown = false) => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (clientY - r.top) / r.height));
      state.vx = (nx - state.tx) * 1.6;
      state.vy = (ny - state.ty) * 1.6;
      state.tx = nx;
      state.ty = ny;
      state.hover = true;
      if (isDown) state.pressed = true;
      if (fx === 'fluid') {
        pushFluid(nx * state.w, ny * state.h, state.pressed ? 1.4 : 1);
      }
    };

    const onPointerMove = (e) => updatePoint(e.clientX, e.clientY, false);
    const onPointerDown = (e) => {
      state.pressed = true;
      state.pressEnergy = 1;
      updatePoint(e.clientX, e.clientY, true);
    };
    const onPointerUp = () => {
      state.pressed = false;
    };
    const onLeave = () => {
      state.hover = false;
      state.pressed = false;
    };
    const onTouchStart = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      state.pressed = true;
      state.pressEnergy = 1;
      updatePoint(t.clientX, t.clientY, true);
    };
    const onTouchMove = (e) => {
      const t = e.touches?.[0];
      if (!t) return;
      updatePoint(t.clientX, t.clientY, true);
    };

    card.addEventListener('pointermove', onPointerMove, { passive: true });
    card.addEventListener('pointerdown', onPointerDown, { passive: true });
    card.addEventListener('pointerleave', onLeave, { passive: true });
    card.addEventListener('touchstart', onTouchStart, { passive: true });
    card.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('touchend', onPointerUp, { passive: true });

    state.resize = resize;
    state.destroy = () => {
      card.removeEventListener('pointermove', onPointerMove);
      card.removeEventListener('pointerdown', onPointerDown);
      card.removeEventListener('pointerleave', onLeave);
      card.removeEventListener('touchstart', onTouchStart);
      card.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('touchend', onPointerUp);
    };
    items.push(state);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const match = items.find((it) => it.card === entry.target);
        if (match) match.visible = entry.isIntersecting;
      });
    },
    { threshold: 0.02 }
  );
  items.forEach((it) => observer.observe(it.card));

  const onResize = () => items.forEach((it) => it.resize());
  window.addEventListener('resize', onResize);

  function drawInteractiveWord(s, px, py, activeStrength) {
    if (!s.word || s.textOpacity <= 0.01) return;
    const { ctx, w, h, fx, style } = s;
    const chars = s.word.split('');
    const maxFont = Math.min(w * (chars.length <= 5 ? 0.22 : chars.length > 8 ? 0.118 : 0.145), chars.length <= 5 ? 255 : 178);
    const fontSize = Math.max(40, Math.round(maxFont * s.textScale));

    ctx.save();
    ctx.globalAlpha = s.textOpacity;
    ctx.font = `500 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const widths = chars.map((ch) => ctx.measureText(ch).width + fontSize * 0.055);
    const totalW = widths.reduce((a, b) => a + b, 0);
    let cursorX = (w - totalW) * 0.5;
    const centerY = h * 0.5 + s.textOffsetY;

    const grad = ctx.createLinearGradient(0, -fontSize * 0.44, 0, fontSize * 0.46);
    grad.addColorStop(0, style.top);
    grad.addColorStop(0.52, style.mid);
    grad.addColorStop(1, style.bot);

    const radius = Math.min(w, h) * (s.pressed ? 0.34 : 0.25);

    chars.forEach((ch, idx) => {
      const cw = widths[idx];
      const cx = cursorX + cw * 0.5;
      cursorX += cw;

      const dx = cx - px;
      const dy = centerY - py;
      const dist = Math.hypot(dx, dy);
      const inf = Math.max(0, 1 - dist / radius) * activeStrength;

      let ox = 0;
      let oy = 0;
      let sc = 1;
      let rot = 0;

      if (fx === 'fluid') {
        ox = Math.sin(s.t * 2.2 + idx * 0.7) * inf * 10 + (dx / (dist + 24)) * inf * 14;
        oy = Math.cos(s.t * 2.0 + idx * 0.7) * inf * 12 + (dy / (dist + 24)) * inf * 12;
        sc = 1 + inf * 0.08;
      } else if (fx === 'caustics') {
        ox = Math.sin(s.t * 2.6 + idx) * inf * 7;
        oy = Math.cos(s.t * 2.2 + idx * 0.8) * inf * 8;
        sc = 1 + inf * 0.1;
      } else if (fx === 'dots') {
        ox = (dx / (dist + 22)) * inf * 20;
        oy = (dy / (dist + 22)) * inf * 22;
        sc = 1 + inf * 0.14;
      } else if (fx === 'fireslats') {
        let pushX = 0;
        let pushY = 0;
        for (let k = 0; k < s.trail.length; k++) {
          const nd = s.trail[k];
          const ndx = cx - nd.x;
          const ndy = centerY - nd.y;
          const ndist = Math.hypot(ndx, ndy);
          if (ndist < nd.r * 1.45) {
            const wgt = (1 - ndist / (nd.r * 1.45)) * nd.a;
            pushX += nd.vx * wgt * 0.85 + (ndx / (ndist + 28)) * wgt * 14;
            pushY += nd.vy * wgt * 0.85 + (ndy / (ndist + 28)) * wgt * 14;
          }
        }
        ox = pushX + (dx / (dist + 30)) * inf * 8;
        oy = pushY + (dy / (dist + 30)) * inf * 8;
        sc = 1 + inf * 0.1;
      } else if (fx === 'paperplanes') {
        ox = Math.sin(s.t * 1.8 + idx * 0.5) * (3 + inf * 10) + (s.curVx || 0) * inf * 0.25;
        oy = Math.cos(s.t * 1.5 + idx * 0.6) * (3 + inf * 9);
        sc = 1 + inf * 0.08;
      } else if (fx === 'dotwave') {
        ox = (dx / (dist + 26)) * inf * 12 + (s.curVx || 0) * inf * 0.45;
        oy = (dy / (dist + 26)) * inf * 12 + (s.curVy || 0) * inf * 0.45;
        sc = 1 + inf * 0.09;
      } else if (fx === 'paperplanes') {
      // Líneas punteadas aleatorias tipo avioncito de papel empujadas por el viento del cursor (Calzado)
      drawInteractiveWord(s, px, py, activeStrength);
      if (!s.planes) {
        const spawnPlane = (fromCursor = false) => {
          const leftToRight = Math.random() < 0.5;
          const startX = fromCursor ? px : leftToRight ? -40 : w + 40;
          const startY = fromCursor ? py : h * (0.15 + Math.random() * 0.7);
          const ang = fromCursor
            ? (Math.random() - 0.5) * Math.PI * 1.4
            : leftToRight
              ? (Math.random() - 0.5) * 0.5
              : Math.PI + (Math.random() - 0.5) * 0.5;
          const speed = 2.6 + Math.random() * 2.4;
          return {
            x: startX,
            y: startY,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            pts: [],
            life: 1,
          };
        };
        s.spawnPlane = spawnPlane;
        s.planes = [spawnPlane(false), spawnPlane(false), spawnPlane(false)];
      }

      if ((s.moved || s.pressed) && s.t - (s.lastPlane || 0) > 0.22) {
        s.lastPlane = s.t;
        if (s.planes.length < 7) s.planes.push(s.spawnPlane(true));
      } else if (s.planes.length < 3 && Math.random() < 0.04) {
        s.planes.push(s.spawnPlane(false));
      }

      for (let i = s.planes.length - 1; i >= 0; i--) {
        const pl = s.planes[i];
        // Viento del cursor empuja ligeramente la trayectoria
        const dx = pl.x - px;
        const dy = pl.y - py;
        const d = Math.hypot(dx, dy);
        if ((s.hover || s.pressed) && d < 170) {
          pl.vx += (dx / (d + 20)) * 0.14 + (s.curVx || 0) * 0.008;
          pl.vy += (dy / (d + 20)) * 0.14 + (s.curVy || 0) * 0.008;
        }
        pl.x += pl.vx;
        pl.y += pl.vy + Math.sin(s.t * 2.5 + i) * 0.45;
        pl.pts.push({ x: pl.x, y: pl.y });
        if (pl.pts.length > 42) pl.pts.shift();

        // Dibujar línea punteada + pequeño avioncito en la punta
        if (pl.pts.length > 2) {
          ctx.save();
          ctx.setLineDash([6, 7]);
          ctx.strokeStyle = 'rgba(138, 84, 42, 0.48)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          pl.pts.forEach((pt, k) => {
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.setLineDash([]);

          const ang = Math.atan2(pl.vy, pl.vx);
          ctx.translate(pl.x, pl.y);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(120, 70, 32, 0.72)';
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, -4.5);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-6, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        if (pl.x < -120 || pl.x > w + 120 || pl.y < -120 || pl.y > h + 120) {
          s.planes.splice(i, 1);
        }
      }
      s.moved = false;
    } else if (fx === 'aurora') {
        ox = Math.sin(s.t * 1.9 + idx * 0.55) * (4 + inf * 12);
        oy = Math.cos(s.t * 1.6 + idx * 0.65) * (4 + inf * 11) + (dy / (dist + 34)) * inf * 10;
        sc = 1 + inf * 0.08;
      } else if (fx === 'silk') {
        const wave = Math.sin(cx * 0.012 + s.t * 1.6 + idx * 0.4) * (4 + inf * 14);
        oy = wave + (dy / (dist + 30)) * inf * 18;
        rot = Math.sin(s.t * 1.5 + idx) * inf * 0.06;
        sc = 1 + inf * 0.07;
      }

      ctx.save();
      ctx.translate(cx + ox, centerY + oy);
      if (rot) ctx.rotate(rot);
      ctx.scale(sc, sc);
      ctx.fillStyle = grad;
      ctx.fillText(ch, 0, 0);

      if (inf > 0.08) {
        ctx.globalAlpha = s.textOpacity * inf * 0.55;
        ctx.fillStyle = style.glow;
        ctx.fillText(ch, 0, 0);
      }
      ctx.restore();
    });

    ctx.restore();
  }

  const renderItem = (s) => {
    const { ctx, w, h, fx } = s;
    s.t += 0.017;
    s.mx += (s.tx - s.mx) * (s.pressed ? 0.2 : 0.12);
    s.my += (s.ty - s.my) * (s.pressed ? 0.2 : 0.12);
    s.pressEnergy += ((s.pressed ? 1 : 0) - s.pressEnergy) * 0.12;

    const px = s.mx * w;
    const py = s.my * h;
    const activeStrength = s.hover || s.pressed ? 1 + s.pressEnergy * 0.65 : 0.18;

    ctx.clearRect(0, 0, w, h);

    if (fx === 'fluid') {
      // 01 · Fluido Sedoso (Belleza — Lavanda perlado + remolinos sedosos)
      if (s.pressed && Math.random() < 0.55) {
        s.trail.push({
          x: px + (Math.random() - 0.5) * 14,
          y: py + (Math.random() - 0.5) * 14,
          r: Math.min(w, h) * 0.072,
          a: 0.72,
          vx: (Math.random() - 0.5) * 3,
          vy: (Math.random() - 0.5) * 3,
        });
        if (s.trail.length > 40) s.trail.shift();
      } else if (!s.hover && s.trail.length < 4 && Math.random() < 0.08) {
        s.trail.push({
          x: w * (0.32 + Math.random() * 0.36),
          y: h * (0.34 + Math.random() * 0.32),
          r: Math.min(w, h) * 0.06,
          a: 0.26,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
        });
      }

      drawInteractiveWord(s, px, py, activeStrength);

      for (let i = s.trail.length - 1; i >= 0; i--) {
        const p = s.trail[i];
        p.x += p.vx * 0.36 + Math.sin(s.t * 1.9 + i * 0.6) * 0.95;
        p.y += p.vy * 0.36 + Math.cos(s.t * 1.7 + i * 0.5) * 0.95;
        p.r += 2.2;
        p.a *= 0.952;
        if (p.a < 0.015) {
          s.trail.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255, 248, 255, ${p.a * 0.85})`);
        g.addColorStop(0.45, `rgba(168, 120, 224, ${p.a * 0.48})`);
        g.addColorStop(0.78, `rgba(218, 166, 206, ${p.a * 0.22})`);
        g.addColorStop(1, 'rgba(168, 120, 224, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx === 'fireslats') {
      // Efecto viscoso tipo miel / magma de fuego sobre Azul Noche (Hogar)
      if (s.moved || s.pressed) {
        s.trail.push({
          x: px,
          y: py,
          r: Math.min(w, h) * (s.pressed ? 0.14 : 0.1),
          a: s.pressed ? 0.92 : 0.72,
          vx: (s.curVx || 0) * 0.18,
          vy: (s.curVy || 0) * 0.18,
        });
        if (s.trail.length > 26) s.trail.shift();
      }

      for (let i = s.trail.length - 1; i >= 0; i--) {
        const nd = s.trail[i];
        nd.x += nd.vx * 0.25;
        nd.y += nd.vy * 0.25;
        nd.vx *= 0.92;
        nd.vy *= 0.92;
        nd.r += 1.1;
        nd.a *= 0.965;
        if (nd.a < 0.02) {
          s.trail.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(nd.x, nd.y, 0, nd.x, nd.y, nd.r * 1.5);
        g.addColorStop(0, `rgba(255, 168, 72, ${nd.a * 0.34})`);
        g.addColorStop(0.45, `rgba(224, 72, 28, ${nd.a * 0.22})`);
        g.addColorStop(1, 'rgba(180, 36, 14, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, nd.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const spotR = Math.min(w, h) * (s.hover || s.pressed ? 0.26 : 0.15);
      const sg = ctx.createRadialGradient(px, py, 0, px, py, spotR);
      sg.addColorStop(0, `rgba(255, 206, 118, ${s.hover || s.pressed ? 0.28 : 0.12})`);
      sg.addColorStop(0.55, `rgba(226, 82, 32, ${s.hover || s.pressed ? 0.16 : 0.06})`);
      sg.addColorStop(1, 'rgba(226, 82, 32, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, w, h);

      drawInteractiveWord(s, px, py, activeStrength);
      s.moved = false;
    } else if (fx === 'dotwave') {
      // Matriz densa con física de resortes, tirones, estiramiento direccional y letras reactivas (Calzado)
      drawInteractiveWord(s, px, py, activeStrength);
      const spacing = w < 640 ? 22 : 21;
      const baseR = 1.25;
      const influenceR = w < 640 ? 165 : 220;
      const influenceSq = influenceR * influenceR;
      const stiffness = 0.052;
      const damping = 0.905;
      const pullStrength = 0.58;

      const curSpeed = Math.hypot(px - (s.prevPx ?? px), py - (s.prevPy ?? py));
      const mvx = px - (s.prevPx ?? px);
      const mvy = py - (s.prevPy ?? py);
      s.prevPx = px;
      s.prevPy = py;
      s.smoothSpeed = (s.smoothSpeed || 0) + (Math.min(curSpeed, 48) - (s.smoothSpeed || 0)) * 0.075;
      s.curVx *= 0.85;
      s.curVy *= 0.85;

      const cols = Math.ceil(w / spacing);
      const rows = Math.ceil(h / spacing);
      if (!s.springGrid || s.springCols !== cols || s.springRows !== rows) {
        s.springCols = cols;
        s.springRows = rows;
        s.springGrid = [];
        for (let r = 0; r < rows; r++) {
          const oy = (r + 0.5) * spacing;
          for (let c = 0; c < cols; c++) {
            const ox = (c + 0.5) * spacing;
            s.springGrid.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0 });
          }
        }
      }

      const speedFactor = Math.min(1, (s.smoothSpeed || 0) / 22);
      const maxDim = Math.max(w, h) * 0.56;
      const cx0 = w * 0.5;
      const cy0 = h * 0.5;

      for (let i = 0; i < s.springGrid.length; i++) {
        const pt = s.springGrid[i];
        const dx = pt.x - px;
        const dy = pt.y - py;
        const dSq = dx * dx + dy * dy;
        let prox = 0;

        if (dSq < influenceSq && (s.hover || s.pressed)) {
          const d = Math.sqrt(dSq);
          prox = 1 - d / influenceR;
          pt.vx += mvx * prox * pullStrength * (1 + s.pressEnergy * 0.5);
          pt.vy += mvy * prox * pullStrength * (1 + s.pressEnergy * 0.5);
        }

        pt.vx = (pt.vx + (pt.ox - pt.x) * stiffness) * damping;
        pt.vy = (pt.vy + (pt.oy - pt.y) * stiffness) * damping;
        pt.x += pt.vx;
        pt.y += pt.vy;

        const edgeDist = Math.hypot(pt.ox - cx0, pt.oy - cy0);
        const vignette = Math.max(0.14, 1 - Math.pow(edgeDist / maxDim, 1.55));

        const restBoost = prox * 1.35;
        const speedBoost = prox * speedFactor * 2.3;
        const radius = baseR + restBoost + speedBoost;

        const activeMix = Math.min(1, prox * (0.65 + speedFactor * 0.55));
        const rCol = Math.round(30 + (20 - 30) * activeMix);
        const gCol = Math.round(96 + (168 - 96) * activeMix);
        const bCol = Math.round(108 + (182 - 108) * activeMix);
        const alpha = (0.18 + activeMix * 0.68) * vignette;

        // Estiramiento direccional de unos milisegundos según su velocidad antes de volver a círculo
        const velMag = Math.hypot(pt.vx, pt.vy);
        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
        if (velMag > 0.25) {
          const stretch = 1 + Math.min(2.1, velMag * 0.24);
          const ang = Math.atan2(pt.vy, pt.vx);
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, radius * stretch, radius / Math.sqrt(stretch), ang, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx === 'paperplanes') {
      // Estelas punteadas largas de lado a lado + recorrido punteado del mouse (máx 4s) (Calzado)
      drawInteractiveWord(s, px, py, activeStrength);
      const nowSec = performance.now() / 1000;

      if (!s.planes) {
        const spawnPlane = () => {
          const leftToRight = Math.random() < 0.5;
          const startX = leftToRight ? -30 : w + 30;
          const startY = h * (0.14 + Math.random() * 0.72);
          const ang = leftToRight ? (Math.random() - 0.5) * 0.36 : Math.PI + (Math.random() - 0.5) * 0.36;
          const speed = 3.2 + Math.random() * 1.8;
          return {
            x: startX,
            y: startY,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            pts: [],
            exitedAt: 0,
            leftToRight,
          };
        };
        s.spawnPlane = spawnPlane;
        s.planes = [spawnPlane(), spawnPlane()];
        s.mousePath = [];
      }

      if (s.planes.length < 3 && Math.random() < 0.025) {
        s.planes.push(s.spawnPlane());
      }

      // Recorrido punteado dibujado por el mouse (dura máx 4 segundos en pantalla)
      if ((s.moved || s.pressed) && (!s.lastMp || Math.hypot(px - s.lastMp.x, py - s.lastMp.y) > 9)) {
        const pt = { x: px, y: py, t: nowSec };
        s.mousePath.push(pt);
        s.lastMp = pt;
      }
      s.mousePath = s.mousePath.filter((p) => nowSec - p.t <= 4.0);
      if (s.mousePath.length > 1) {
        ctx.save();
        ctx.setLineDash([5, 7]);
        ctx.lineWidth = 1.7;
        for (let i = 1; i < s.mousePath.length; i++) {
          const a = s.mousePath[i - 1];
          const b = s.mousePath[i];
          if (Math.hypot(b.x - a.x, b.y - a.y) > 90) continue;
          const fade = Math.max(0, 1 - (nowSec - b.t) / 4.0);
          ctx.strokeStyle = `rgba(138, 84, 42, ${fade * 0.55})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Avioncitos cruzando de un extremo a otro; su estela completa aguanta ~3s tras salir
      for (let i = s.planes.length - 1; i >= 0; i--) {
        const pl = s.planes[i];
        const dx = pl.x - px;
        const dy = pl.y - py;
        const d = Math.hypot(dx, dy);
        if ((s.hover || s.pressed) && d < 180) {
          pl.vx += (dx / (d + 25)) * 0.1 + (s.curVx || 0) * 0.006;
          pl.vy += (dy / (d + 25)) * 0.1 + (s.curVy || 0) * 0.006;
        }

        const outOfScreen = pl.x < -40 || pl.x > w + 40;
        if (outOfScreen && !pl.exitedAt) {
          pl.exitedAt = nowSec;
        }

        if (!pl.exitedAt) {
          pl.x += pl.vx;
          pl.y += pl.vy + Math.sin(s.t * 2.1 + i) * 0.4;
          pl.pts.push({ x: pl.x, y: pl.y });
        }

        const tailAlpha = pl.exitedAt ? Math.max(0, 1 - (nowSec - pl.exitedAt) / 3.0) : 1;

        if (pl.pts.length > 2 && tailAlpha > 0.01) {
          ctx.save();
          ctx.setLineDash([7, 8]);
          ctx.strokeStyle = `rgba(138, 84, 42, ${0.46 * tailAlpha})`;
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          pl.pts.forEach((pt, k) => {
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.setLineDash([]);

          if (!pl.exitedAt) {
            const ang = Math.atan2(pl.vy, pl.vx);
            ctx.translate(pl.x, pl.y);
            ctx.rotate(ang);
            ctx.fillStyle = 'rgba(120, 70, 32, 0.78)';
            ctx.beginPath();
            ctx.moveTo(9, 0);
            ctx.lineTo(-6, -4.5);
            ctx.lineTo(-3, 0);
            ctx.lineTo(-6, 4.5);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();
        }

        if (pl.exitedAt && nowSec - pl.exitedAt >= 3.0) {
          s.planes.splice(i, 1);
        }
      }
      s.moved = false;
    } else if (fx === 'aurora') {
      // Humo vivo / ondas suaves en Azul Noche que se revuelven en blanco al pasar el cursor (Hogar)
      if (!s.smoke) {
        s.smoke = Array.from({ length: 22 }, (_, i) => ({
          x: Math.random(),
          y: Math.random(),
          r: 0.14 + Math.random() * 0.14,
          vx: (Math.random() - 0.5) * 0.0008,
          vy: -0.0005 - Math.random() * 0.0007,
          ph: i * 0.7,
          whiteMix: 0,
        }));
      }

      s.smoke.forEach((m) => {
        m.x += m.vx + Math.sin(s.t * 0.7 + m.ph) * 0.0006;
        m.y += m.vy;
        if (m.y < -0.25) {
          m.y = 1.25;
          m.x = Math.random();
        }
        if (m.x < -0.25) m.x = 1.25;
        if (m.x > 1.25) m.x = -0.25;

        const mx = m.x * w;
        const my = m.y * h;
        const d = Math.hypot(mx - px, my - py);
        if ((s.hover || s.pressed) && d < w * 0.28) {
          const inf = 1 - d / (w * 0.28);
          m.x += ((s.curVx || 0) / w) * inf * 0.12 + ((mx - px) / (d + 20)) * inf * 0.004;
          m.y += ((s.curVy || 0) / h) * inf * 0.12 + ((my - py) / (d + 20)) * inf * 0.004;
          m.whiteMix = Math.min(1, m.whiteMix + inf * 0.28);
        }
        m.whiteMix *= 0.94;

        const rad = Math.min(w, h) * m.r;
        const g = ctx.createRadialGradient(mx, my, 0, mx, my, rad);
        const rCol = Math.round(48 + (245 - 48) * m.whiteMix);
        const gCol = Math.round(64 + (246 - 64) * m.whiteMix);
        const bCol = Math.round(108 + (252 - 108) * m.whiteMix);
        const alpha = 0.16 + m.whiteMix * 0.24;
        g.addColorStop(0, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`);
        g.addColorStop(0.6, `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha * 0.35})`);
        g.addColorStop(1, `rgba(${rCol}, ${gCol}, ${bCol}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(mx, my, rad, 0, Math.PI * 2);
        ctx.fill();
      });

      drawInteractiveWord(s, px, py, activeStrength);
      s.moved = false;
      } else if (fx === 'fireslats') {
        let pushX = 0;
        let pushY = 0;
        for (let k = 0; k < s.trail.length; k++) {
          const nd = s.trail[k];
          const ndx = cx - nd.x;
          const ndy = centerY - nd.y;
          const ndist = Math.hypot(ndx, ndy);
          if (ndist < nd.r * 1.45) {
            const wgt = (1 - ndist / (nd.r * 1.45)) * nd.a;
            pushX += nd.vx * wgt * 0.85 + (ndx / (ndist + 28)) * wgt * 14;
            pushY += nd.vy * wgt * 0.85 + (ndy / (ndist + 28)) * wgt * 14;
          }
        }
        ox = pushX + (dx / (dist + 30)) * inf * 8;
        oy = pushY + (dy / (dist + 30)) * inf * 8;
        sc = 1 + inf * 0.1;
      } else if (fx === 'paperplanes') {
        ox = Math.sin(s.t * 1.8 + idx * 0.5) * (3 + inf * 10) + (s.curVx || 0) * inf * 0.25;
        oy = Math.cos(s.t * 1.5 + idx * 0.6) * (3 + inf * 9);
        sc = 1 + inf * 0.08;
      } else if (fx === 'dotwave') {
        ox = (dx / (dist + 26)) * inf * 12 + (s.curVx || 0) * inf * 0.45;
        oy = (dy / (dist + 26)) * inf * 12 + (s.curVy || 0) * inf * 0.45;
        sc = 1 + inf * 0.09;
      } else if (fx === 'paperplanes') {
      // Líneas punteadas aleatorias tipo avioncito de papel empujadas por el viento del cursor (Calzado)
      drawInteractiveWord(s, px, py, activeStrength);
      if (!s.planes) {
        const spawnPlane = (fromCursor = false) => {
          const leftToRight = Math.random() < 0.5;
          const startX = fromCursor ? px : leftToRight ? -40 : w + 40;
          const startY = fromCursor ? py : h * (0.15 + Math.random() * 0.7);
          const ang = fromCursor
            ? (Math.random() - 0.5) * Math.PI * 1.4
            : leftToRight
              ? (Math.random() - 0.5) * 0.5
              : Math.PI + (Math.random() - 0.5) * 0.5;
          const speed = 2.6 + Math.random() * 2.4;
          return {
            x: startX,
            y: startY,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            pts: [],
            life: 1,
          };
        };
        s.spawnPlane = spawnPlane;
        s.planes = [spawnPlane(false), spawnPlane(false), spawnPlane(false)];
      }

      if ((s.moved || s.pressed) && s.t - (s.lastPlane || 0) > 0.22) {
        s.lastPlane = s.t;
        if (s.planes.length < 7) s.planes.push(s.spawnPlane(true));
      } else if (s.planes.length < 3 && Math.random() < 0.04) {
        s.planes.push(s.spawnPlane(false));
      }

      for (let i = s.planes.length - 1; i >= 0; i--) {
        const pl = s.planes[i];
        // Viento del cursor empuja ligeramente la trayectoria
        const dx = pl.x - px;
        const dy = pl.y - py;
        const d = Math.hypot(dx, dy);
        if ((s.hover || s.pressed) && d < 170) {
          pl.vx += (dx / (d + 20)) * 0.14 + (s.curVx || 0) * 0.008;
          pl.vy += (dy / (d + 20)) * 0.14 + (s.curVy || 0) * 0.008;
        }
        pl.x += pl.vx;
        pl.y += pl.vy + Math.sin(s.t * 2.5 + i) * 0.45;
        pl.pts.push({ x: pl.x, y: pl.y });
        if (pl.pts.length > 42) pl.pts.shift();

        // Dibujar línea punteada + pequeño avioncito en la punta
        if (pl.pts.length > 2) {
          ctx.save();
          ctx.setLineDash([6, 7]);
          ctx.strokeStyle = 'rgba(138, 84, 42, 0.48)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          pl.pts.forEach((pt, k) => {
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.setLineDash([]);

          const ang = Math.atan2(pl.vy, pl.vx);
          ctx.translate(pl.x, pl.y);
          ctx.rotate(ang);
          ctx.fillStyle = 'rgba(120, 70, 32, 0.72)';
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-6, -4.5);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-6, 4.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        if (pl.x < -120 || pl.x > w + 120 || pl.y < -120 || pl.y > h + 120) {
          s.planes.splice(i, 1);
        }
      }
      s.moved = false;
    } else if (fx === 'aurora') {
        ox = Math.sin(s.t * 1.9 + idx * 0.55) * (4 + inf * 12);
        oy = Math.cos(s.t * 1.6 + idx * 0.65) * (4 + inf * 11) + (dy / (dist + 34)) * inf * 10;
        sc = 1 + inf * 0.08;
      } else if (fx === 'silk') {
      // React Bits · Threads / Seda Ondulante mejorada (Ropa — Hilos de seda en verde salvia y brillo perla)
      drawInteractiveWord(s, px, py, activeStrength);

      const lines = w < 640 ? 20 : 28;
      const stepX = w < 640 ? 20 : 18;
      const pullRadiusSq = (w < 640 ? 190 : 270) ** 2;
      const pullPower = (s.hover || s.pressed ? 48 : 14) + s.pressEnergy * 32;

      for (let i = 0; i < lines; i++) {
        const baseY = ((i + 0.5) / lines) * h;
        ctx.beginPath();
        for (let x = 0; x <= w + stepX; x += stepX) {
          const dx = x - px;
          const dy = baseY - py;
          const dSq = dx * dx + dy * dy;
          const pull = Math.exp(-dSq / pullRadiusSq) * pullPower;
          const wave =
            Math.sin(x * 0.0085 + s.t * 1.45 + i * 0.36) * 11 +
            Math.cos(x * 0.004 - s.t * 0.95 + i * 0.22) * 5;
          const y = baseY + wave + (dy / (Math.sqrt(dSq) + 28)) * pull;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(48, 94, 74, ${0.24 + s.pressEnergy * 0.16})`
            : `rgba(255, 255, 255, ${0.42 + s.pressEnergy * 0.16})`;
        ctx.lineWidth = i % 3 === 0 ? 1.65 : 1.05;
        ctx.stroke();
      }
    }
  };

  let rafId = 0;
  const tick = () => {
    rafId = requestAnimationFrame(tick);
    for (const it of items) {
      if (it.visible) renderItem(it);
    }
  };
  items.forEach((it) => renderItem(it));
  tick();

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('resize', onResize);
    items.forEach((it) => it.destroy());
    webglCleanups.forEach((fn) => fn?.());
  };
}

// Red muy sutil para la parte negra final (Quiénes somos)
export function initCatalogNet() {
  const canvas = document.getElementById('catalogNetCanvas');
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let w = 0, h = 0, dpr = 1;
  let nodes = [];
  const pointer = { x: -9999, y: -9999, active: false };

  function buildNodes() {
    const count = Math.min(72, Math.max(36, Math.round((w * h) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.3 + Math.random() * 1.2,
    }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(1, window.innerWidth);
    h = Math.max(1, window.innerHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNodes();
  }

  resize();
  const onResize = () => resize();
  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };
  const onLeave = () => { pointer.active = false; };

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerleave', onLeave);

  let raf = 0;
  function tick() {
    raf = requestAnimationFrame(tick);
    ctx.clearRect(0, 0, w, h);

    const accent = getComputedStyle(document.documentElement).getPropertyValue('--theme-accent').trim() || '#A8666C';
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      if (pointer.active) {
        const dx = pointer.x - a.x;
        const dy = pointer.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140 && dist > 1) {
          a.x -= (dx / dist) * 0.35;
          a.y -= (dy / dist) * 0.35;
        }
      }

      ctx.globalAlpha = 0.52;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();

      if (pointer.active) {
        const pd = Math.hypot(pointer.x - a.x, pointer.y - a.y);
        if (pd < 180) {
          ctx.globalAlpha = (1 - pd / 180) * 0.34;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 165) {
          ctx.globalAlpha = (1 - d / 165) * 0.28;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerleave', onLeave);
  };
}

export function initFooterNet() {
  const canvas = document.getElementById('footerNetCanvas');
  const footer = canvas?.closest('.showcase-footer-card');
  if (!canvas || !footer) return () => {};

  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let w = 800;
  let h = 400;
  let visible = false;
  let mx = -9999;
  let my = -9999;

  const nodes = Array.from({ length: 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00045,
    vy: (Math.random() - 0.5) * 0.00045,
  }));

  const resize = () => {
    const r = footer.getBoundingClientRect();
    w = Math.max(300, Math.round(r.width));
    h = Math.max(200, Math.round(r.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const onMove = (e) => {
    const r = footer.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
  };
  const onLeave = () => {
    mx = -9999;
    my = -9999;
  };
  footer.addEventListener('pointermove', onMove, { passive: true });
  footer.addEventListener('pointerleave', onLeave, { passive: true });
  window.addEventListener('resize', resize);

  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
  }, { threshold: 0.01 });
  io.observe(footer);

  let rafId = 0;
  const loop = () => {
    rafId = requestAnimationFrame(loop);
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x = (a.x + a.vx + 1) % 1;
      a.y = (a.y + a.vy + 1) % 1;
      const ax = a.x * w;
      const ay = a.y * h;
      if (Math.hypot(ax - mx, ay - my) < 140) {
        ctx.strokeStyle = 'rgba(243, 213, 212, 0.11)';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(mx, my);
        ctx.stroke();
      }
      for (let j = i + 1; j < nodes.length; j++) {
        const bx = nodes[j].x * w;
        const by = nodes[j].y * h;
        const d = Math.hypot(ax - bx, ay - by);
        if (d < 150) {
          ctx.strokeStyle = `rgba(243, 213, 212, ${(1 - d / 150) * 0.08})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
      ctx.fillStyle = 'rgba(243, 213, 212, 0.14)';
      ctx.beginPath();
      ctx.arc(ax, ay, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  loop();

  return () => {
    cancelAnimationFrame(rafId);
    io.disconnect();
    footer.removeEventListener('pointermove', onMove);
    footer.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
