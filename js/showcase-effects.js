/**
 * EFECTOS INTERACTIVOS AL CURSOR A PANTALLA COMPLETA PARA CARTAS 2 A 5 — YANIS5D
 * - 02 Belleza:    Efecto 01 · Fluido Sedoso (fluid)
 * - 03 Hogar:      Efecto 09 · Caústicas de Luz (caustics)
 * - 04 Vestimenta: Efecto 10 · Ondas de Puntos (dots)
 * - 05 Calzado:    Efecto 03 · Tela / Seda Ondulante (silk)
 * Solo anima la carta visible en pantalla (IntersectionObserver) para máximo rendimiento.
 */

export function initShowcaseEffects() {
  const canvases = [...document.querySelectorAll('.showcase-fx-canvas[data-fx]')];
  if (!canvases.length) return () => {};

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const items = [];

  canvases.forEach((canvas) => {
    const fx = canvas.dataset.fx;
    const card = canvas.closest('.showcase-card');
    if (!card) return;
    const ctx = canvas.getContext('2d');

    const state = {
      fx,
      card,
      canvas,
      ctx,
      w: window.innerWidth,
      h: window.innerHeight,
      visible: false,
      hover: false,
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      vx: 0,
      vy: 0,
      t: Math.random() * 12,
      trail: [],
    };

    const resize = () => {
      const rect = card.getBoundingClientRect();
      state.w = Math.max(320, Math.round(rect.width || window.innerWidth));
      state.h = Math.max(320, Math.round(rect.height || window.innerHeight));
      canvas.width = Math.round(state.w * dpr);
      canvas.height = Math.round(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMove = (e) => {
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      state.vx = (nx - state.tx) * 1.6;
      state.vy = (ny - state.ty) * 1.6;
      state.tx = nx;
      state.ty = ny;
      state.hover = true;

      if (fx === 'fluid') {
        state.trail.push({
          x: nx * state.w,
          y: ny * state.h,
          r: Math.min(state.w, state.h) * 0.055,
          a: 0.58,
          vx: state.vx * 26,
          vy: state.vy * 26,
        });
        if (state.trail.length > 34) state.trail.shift();
      }
    };

    const onLeave = () => {
      state.hover = false;
    };

    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave, { passive: true });

    state.resize = resize;
    state.destroy = () => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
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

  const renderItem = (s) => {
    const { ctx, w, h, fx } = s;
    s.t += 0.016;
    s.mx += (s.tx - s.mx) * 0.11;
    s.my += (s.ty - s.my) * 0.11;
    const px = s.mx * w;
    const py = s.my * h;

    ctx.clearRect(0, 0, w, h);

    if (fx === 'fluid') {
      // 01 · Fluido Sedoso (Belleza — Lavanda perlado y destellos suaves)
      if (!s.hover && s.trail.length < 4 && Math.random() < 0.08) {
        s.trail.push({
          x: w * (0.35 + Math.random() * 0.3),
          y: h * (0.35 + Math.random() * 0.3),
          r: Math.min(w, h) * 0.06,
          a: 0.24,
          vx: (Math.random() - 0.5) * 1.2,
          vy: (Math.random() - 0.5) * 1.2,
        });
      }
      for (let i = s.trail.length - 1; i >= 0; i--) {
        const p = s.trail[i];
        p.x += p.vx * 0.36 + Math.sin(s.t * 1.9 + i * 0.6) * 0.9;
        p.y += p.vy * 0.36 + Math.cos(s.t * 1.7 + i * 0.5) * 0.9;
        p.r += 2.1;
        p.a *= 0.955;
        if (p.a < 0.015) {
          s.trail.splice(i, 1);
          continue;
        }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(255, 250, 255, ${p.a * 0.85})`);
        g.addColorStop(0.45, `rgba(196, 158, 236, ${p.a * 0.44})`);
        g.addColorStop(0.78, `rgba(232, 188, 214, ${p.a * 0.18})`);
        g.addColorStop(1, 'rgba(196, 158, 236, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (fx === 'caustics') {
      // 09 · Caústicas de Luz (Hogar — Reflejos cálidos dorados y solares)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const baseAlpha = s.hover ? 0.42 : 0.18;
      const glowR = Math.min(w, h) * (s.hover ? 0.34 : 0.24);
      const glow = ctx.createRadialGradient(px, py, 0, px, py, glowR);
      glow.addColorStop(0, `rgba(255, 248, 232, ${baseAlpha * 0.72})`);
      glow.addColorStop(0.55, `rgba(248, 224, 186, ${baseAlpha * 0.28})`);
      glow.addColorStop(1, 'rgba(255, 244, 224, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 8; i++) {
        const ang = s.t * 0.55 + i * 0.82;
        const spread = Math.min(w, h) * 0.045;
        const cx = px + Math.cos(ang) * (spread + i * 16);
        const cy = py + Math.sin(ang * 1.15) * (spread * 0.85 + i * 13);
        const rx = 56 + i * 14 + Math.sin(s.t * 1.8 + i) * 18;
        const ry = rx * (0.48 + (i % 3) * 0.1);
        ctx.strokeStyle = `rgba(255, 250, 238, ${baseAlpha * (0.85 - i * 0.07)})`;
        ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, ang, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (fx === 'dots') {
      // 10 · Ondas de Puntos (Vestimenta — Rejilla fina botánica en relieve)
      const step = w < 640 ? 28 : 34;
      const influenceSq = (w < 640 ? 150 : 210) ** 2;
      const hoverBoost = s.hover ? 1 : 0.22;

      for (let y = step * 0.75; y < h; y += step) {
        for (let x = step * 0.75; x < w; x += step) {
          const dx = x - px;
          const dy = y - py;
          const dSq = dx * dx + dy * dy;
          const wave = Math.exp(-dSq / influenceSq) * hoverBoost;
          const idle = Math.sin(s.t * 1.4 + x * 0.012 + y * 0.012) * 0.15;
          const r = 1.45 + wave * 3.8 + Math.max(0, idle) * 0.5;
          let ox = 0;
          let oy = 0;
          if (wave > 0.01) {
            const d = Math.sqrt(dSq) + 18;
            ox = (dx / d) * wave * 14;
            oy = (dy / d) * wave * 14;
          }
          ctx.fillStyle = `rgba(52, 94, 76, ${0.14 + wave * 0.58})`;
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx === 'silk') {
      // 03 · Tela / Seda Ondulante (Calzado — Ondas de seda metálica rose-gold sobre azul noche)
      const lines = w < 640 ? 18 : 26;
      const stepX = w < 640 ? 24 : 20;
      const pullRadiusSq = (w < 640 ? 170 : 240) ** 2;
      const pullPower = s.hover ? 42 : 12;

      for (let i = 0; i < lines; i++) {
        const baseY = ((i + 0.5) / lines) * h;
        ctx.beginPath();
        for (let x = 0; x <= w + stepX; x += stepX) {
          const dx = x - px;
          const dy = baseY - py;
          const dSq = dx * dx + dy * dy;
          const pull = Math.exp(-dSq / pullRadiusSq) * pullPower;
          const wave =
            Math.sin(x * 0.0085 + s.t * 1.35 + i * 0.36) * 10 +
            Math.cos(x * 0.004 - s.t * 0.9 + i * 0.22) * 5;
          const y = baseY + wave + (dy / (Math.sqrt(dSq) + 28)) * pull;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle =
          i % 2 === 0 ? 'rgba(243, 213, 212, 0.22)' : 'rgba(182, 142, 166, 0.13)';
        ctx.lineWidth = i % 3 === 0 ? 1.5 : 1.0;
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
  };
}
