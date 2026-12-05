/**
 * EFECTOS INTERACTIVOS AL CURSOR Y TÁCTIL/CLICK PRESIONADO PARA CARTAS 2 A 5 — YANIS5D
 * Cada efecto renderiza y distorsiona/ilumina también las letras gigantes detrás del producto:
 * - 02 Belleza:    Efecto 01 · Fluido Sedoso (fluid)
 * - 03 Hogar:      Efecto 09 · Caústicas de Luz cálidas en contraste (caustics)
 * - 04 Vestimenta: Efecto 10 · Ondas de Puntos reactivas (dots)
 * - 05 Calzado:    Efecto 03 · Tela / Seda Ondulante metálica (silk)
 */

const WORD_STYLES = {
  sparkle: {
    top: 'rgba(30, 96, 108, 0.58)',
    mid: 'rgba(47, 116, 128, 0.30)',
    bot: 'rgba(47, 116, 128, 0.03)',
    glow: 'rgba(240, 255, 255, 0.82)',
  },
  fluid: {
    top: 'rgba(104, 66, 152, 0.56)',
    mid: 'rgba(136, 96, 186, 0.30)',
    bot: 'rgba(136, 96, 186, 0.03)',
    glow: 'rgba(255, 248, 255, 0.72)',
  },
  caustics: {
    top: 'rgba(134, 80, 38, 0.58)',
    mid: 'rgba(166, 108, 60, 0.30)',
    bot: 'rgba(166, 108, 60, 0.03)',
    glow: 'rgba(255, 232, 192, 0.78)',
  },
  dots: {
    top: 'rgba(46, 90, 70, 0.58)',
    mid: 'rgba(72, 120, 96, 0.30)',
    bot: 'rgba(72, 120, 96, 0.03)',
    glow: 'rgba(26, 62, 46, 0.85)',
  },
  silk: {
    top: 'rgba(246, 218, 218, 0.56)',
    mid: 'rgba(226, 168, 172, 0.28)',
    bot: 'rgba(226, 168, 172, 0.03)',
    glow: 'rgba(255, 236, 232, 0.82)',
  },
};

export function initShowcaseEffects() {
  const canvases = [...document.querySelectorAll('.showcase-fx-canvas[data-fx]')];
  if (!canvases.length) return () => {};

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const items = [];

  canvases.forEach((canvas) => {
    const fx = canvas.dataset.fx;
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
    const maxFont = Math.min(w * (chars.length > 8 ? 0.118 : 0.145), 178);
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
    } else if (fx === 'caustics') {
      // 09 · Caústicas de Luz (Hogar — Ámbar y bronce contrastado visible incluso en el centro claro)
      drawInteractiveWord(s, px, py, activeStrength);

      const baseAlpha = (s.hover || s.pressed ? 0.58 : 0.26) + s.pressEnergy * 0.24;
      const glowR = Math.min(w, h) * (s.hover || s.pressed ? 0.34 : 0.22);
      const glow = ctx.createRadialGradient(px, py, 0, px, py, glowR);
      glow.addColorStop(0, `rgba(182, 114, 54, ${baseAlpha * 0.36})`);
      glow.addColorStop(0.55, `rgba(214, 156, 98, ${baseAlpha * 0.16})`);
      glow.addColorStop(1, 'rgba(182, 114, 54, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 8; i++) {
        const ang = s.t * 0.6 + i * 0.8;
        const spread = Math.min(w, h) * (0.042 + s.pressEnergy * 0.015);
        const cx = px + Math.cos(ang) * (spread + i * 15);
        const cy = py + Math.sin(ang * 1.15) * (spread * 0.85 + i * 12);
        const rx = 52 + i * 14 + Math.sin(s.t * 1.9 + i) * 18;
        const ry = rx * (0.48 + (i % 3) * 0.1);

        // Anillo ámbar oscuro para contraste en centro claro + brillo crema sutil
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(148, 86, 38, ${baseAlpha * (0.72 - i * 0.05)})`
            : `rgba(255, 246, 228, ${baseAlpha * (0.85 - i * 0.06)})`;
        ctx.lineWidth = i % 2 === 0 ? 2.1 : 1.5;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, ang, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (fx === 'dots') {
      // 10 · Ondas de Puntos (Vestimenta — Rejilla botánica reactiva al cursor/dedo)
      drawInteractiveWord(s, px, py, activeStrength);

      const step = w < 640 ? 26 : 34;
      const influenceSq = (w < 640 ? 165 : 225) ** 2;
      const hoverBoost = (s.hover || s.pressed ? 1 : 0.24) + s.pressEnergy * 0.7;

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
            ox = (dx / d) * wave * 15;
            oy = (dy / d) * wave * 15;
          }
          ctx.fillStyle = `rgba(46, 88, 70, ${0.15 + Math.min(0.75, wave * 0.58)})`;
          ctx.beginPath();
          ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (fx === 'sparkle') {
      // 06 · Destellos (Accesorios — brillos dorados y turquesa que huyen y vuelven al cursor/dedo)
      drawInteractiveWord(s, px, py, activeStrength);
      if (!s.stars) {
        s.stars = Array.from({ length: w < 640 ? 34 : 52 }, () => {
          const x = Math.random();
          const y = Math.random();
          return { x, y, bx: x, by: y, r: 1.4 + Math.random() * 3.2, a: 0.35 + Math.random() * 0.55, vx: 0, vy: 0, ph: Math.random() * 6, gold: Math.random() < 0.45 };
        });
      }
      s.stars.forEach((p) => {
        const x = p.x * w;
        const y = p.y * h;
        const dx = x - px;
        const dy = y - py;
        const d = Math.hypot(dx, dy);
        if ((s.hover || s.pressed) && d < 150) {
          p.vx += (dx / (d + 8)) * 0.0034 * (1 + s.pressEnergy);
          p.vy += (dy / (d + 8)) * 0.0034 * (1 + s.pressEnergy);
        }
        p.vx += (p.bx - p.x) * 0.014;
        p.vy += (p.by - p.y) * 0.014;
        p.vx *= 0.88;
        p.vy *= 0.88;
        p.x += p.vx;
        p.y += p.vy;
        const tw = 0.55 + 0.45 * Math.sin(s.t * 2.2 + p.ph);
        const rx = p.x * w;
        const ry = p.y * h;
        const col = p.gold ? '214, 164, 74' : '47, 116, 128';
        const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, p.r * 3);
        g.addColorStop(0, `rgba(${col}, ${p.a * tw})`);
        g.addColorStop(1, `rgba(${col}, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(rx, ry, p.r * 3, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 3) {
          ctx.strokeStyle = `rgba(${col}, ${p.a * tw * 0.8})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(rx - p.r * 3, ry);
          ctx.lineTo(rx + p.r * 3, ry);
          ctx.moveTo(rx, ry - p.r * 3);
          ctx.lineTo(rx, ry + p.r * 3);
          ctx.stroke();
        }
      });
    } else if (fx === 'silk') {
      // 03 · Tela / Seda Ondulante (Calzado — Ondas satinadas rose-gold sobre azul noche)
      drawInteractiveWord(s, px, py, activeStrength);

      const lines = w < 640 ? 18 : 26;
      const stepX = w < 640 ? 22 : 20;
      const pullRadiusSq = (w < 640 ? 185 : 250) ** 2;
      const pullPower = (s.hover || s.pressed ? 44 : 12) + s.pressEnergy * 28;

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
          i % 2 === 0
            ? `rgba(243, 213, 212, ${0.24 + s.pressEnergy * 0.16})`
            : `rgba(182, 142, 166, ${0.14 + s.pressEnergy * 0.1})`;
        ctx.lineWidth = i % 3 === 0 ? 1.55 : 1.05;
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
