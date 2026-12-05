/**
 * LABORATORIO TEMPORAL DE 10 EFECTOS INTERACTIVOS AL CURSOR — YANIS5D
 * Permite probar visualmente los 10 efectos sobre degradados radiales para elegir los 4 definitivos.
 */

const EFFECTS_CONFIG = [
  {
    id: 'fluid',
    num: '01',
    name: 'Fluido Sedoso',
    sub: 'Tinta y remolinos líquidos',
    word: 'BELLEZA',
    dark: false,
    grad: ['#fcfaff', '#ece1fb', '#d5bff0', '#b797dc'],
    textColor: 'rgba(114, 78, 162, 0.34)',
  },
  {
    id: 'glass',
    num: '02',
    name: 'Cristal / Lente Líquida',
    sub: 'Refracción tipo vidrio',
    word: 'SERUM',
    dark: false,
    grad: ['#fffafa', '#f8e3e6', '#e6bec6', '#cf98a4'],
    textColor: 'rgba(148, 86, 98, 0.34)',
  },
  {
    id: 'silk',
    num: '03',
    name: 'Tela / Seda Ondulante',
    sub: 'Pliegues satinados 3D',
    word: 'ROPA',
    dark: false,
    grad: ['#f8fbf9', '#e1ede6', '#bed7c9', '#94b7a5'],
    textColor: 'rgba(58, 102, 82, 0.34)',
  },
  {
    id: 'mist',
    num: '04',
    name: 'Humo Aromático',
    sub: 'Velos cálidos y brasas',
    word: 'HOGAR',
    dark: false,
    grad: ['#fdfaf5', '#f4e5d2', '#e0c29e', '#c59c72'],
    textColor: 'rgba(145, 92, 48, 0.34)',
  },
  {
    id: 'spotlight',
    num: '05',
    name: 'Foco Metálico',
    sub: 'Brillo especular de estudio',
    word: 'CALZADO',
    dark: true,
    grad: ['#242b3e', '#171c2a', '#0f121c', '#080a10'],
    textColor: 'rgba(243, 213, 212, 0.22)',
  },
  {
    id: 'stardust',
    num: '06',
    name: 'Polvo de Estrellas',
    sub: 'Partículas bokeh magnéticas',
    word: 'BRILLO',
    dark: true,
    grad: ['#332128', '#23161b', '#170d11', '#0d0709'],
    textColor: 'rgba(243, 213, 212, 0.24)',
  },
  {
    id: 'aurora',
    num: '07',
    name: 'Aurora / Malla Viva',
    sub: 'Nubes de color orgánicas',
    word: 'AURA',
    dark: false,
    grad: ['#fdf9fc', '#f3e2f1', '#dec0e2', '#c299cc'],
    textColor: 'rgba(128, 78, 140, 0.32)',
  },
  {
    id: 'warp',
    num: '08',
    name: 'Tipografía Magnética',
    sub: 'Letras elásticas al cursor',
    word: 'ESTILO',
    dark: false,
    grad: ['#faf7f2', '#efe4d6', '#dcc8b1', '#c1a589'],
    textColor: 'rgba(120, 86, 56, 0.44)',
  },
  {
    id: 'caustics',
    num: '09',
    name: 'Caústicas de Luz',
    sub: 'Reflejos prismáticos suaves',
    word: 'LUZ',
    dark: false,
    grad: ['#f7fbfc', '#dff0f4', '#b9dce6', '#8ec0d0'],
    textColor: 'rgba(54, 108, 128, 0.34)',
  },
  {
    id: 'dots',
    num: '10',
    name: 'Ondas de Puntos',
    sub: 'Rejilla fina en relieve',
    word: 'MODA',
    dark: false,
    grad: ['#fbf6f6', '#eee0e1', '#d9c0c2', '#be9ca0'],
    textColor: 'rgba(124, 78, 86, 0.32)',
  },
];

function drawRadialBg(ctx, w, h, colors) {
  const g = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.05, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.45, colors[1]);
  g.addColorStop(0.78, colors[2]);
  g.addColorStop(1, colors[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawBaseWord(ctx, w, h, word, color, offsetX = 0, offsetY = 0, scale = 1) {
  ctx.save();
  ctx.translate(w * 0.5 + offsetX, h * 0.5 + offsetY);
  ctx.scale(scale, scale);
  ctx.font = `500 ${Math.round(w * 0.175)}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(word, 0, 0);
  ctx.restore();
}

export function initEffectsLab() {
  const grid = document.getElementById('effectsLabGrid');
  if (!grid) return () => {};

  grid.innerHTML = EFFECTS_CONFIG.map(
    (ef) => `
    <article class="effect-tile ${ef.dark ? 'effect-tile--dark' : ''}" data-effect-id="${ef.id}">
      <canvas class="effect-tile__canvas"></canvas>
      <div class="effect-tile__meta">
        <span class="effect-tile__num">${ef.num}</span>
        <div>
          <h3 class="effect-tile__name">${ef.name}</h3>
          <p class="effect-tile__sub">${ef.sub}</p>
        </div>
      </div>
    </article>
  `
  ).join('');

  const tiles = [...grid.querySelectorAll('.effect-tile')];
  const controllers = [];

  tiles.forEach((tile, index) => {
    const cfg = EFFECTS_CONFIG[index];
    const canvas = tile.querySelector('.effect-tile__canvas');
    const ctx = canvas.getContext('2d');
    let w = 280;
    let h = 280;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const state = {
      hover: false,
      mx: 0.5,
      my: 0.5,
      tx: 0.5,
      ty: 0.5,
      vx: 0,
      vy: 0,
      t: Math.random() * 10,
      trail: [],
      particles: Array.from({ length: 34 }, () => ({
        x: Math.random(),
        y: Math.random(),
        bx: Math.random(),
        by: Math.random(),
        r: 1.8 + Math.random() * 4.5,
        a: 0.25 + Math.random() * 0.6,
        vx: 0,
        vy: 0,
        sp: 0.3 + Math.random() * 0.7,
      })),
      mist: Array.from({ length: 18 }, (_, i) => ({
        x: (i / 18) + Math.random() * 0.08,
        y: Math.random(),
        r: 32 + Math.random() * 46,
        vy: 0.0014 + Math.random() * 0.0018,
        vx: (Math.random() - 0.5) * 0.0008,
      })),
    };

    const resize = () => {
      const rect = tile.getBoundingClientRect();
      w = Math.max(200, Math.round(rect.width));
      h = Math.max(200, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onMove = (e) => {
      const r = tile.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      state.vx = (nx - state.tx) * 1.4;
      state.vy = (ny - state.ty) * 1.4;
      state.tx = nx;
      state.ty = ny;
      state.hover = true;
      state.trail.push({ x: nx * w, y: ny * h, r: 22, a: 0.65, vx: state.vx * 18, vy: state.vy * 18 });
      if (state.trail.length > 26) state.trail.shift();
    };
    const onLeave = () => {
      state.hover = false;
    };

    tile.addEventListener('pointermove', onMove, { passive: true });
    tile.addEventListener('pointerleave', onLeave, { passive: true });

    const render = () => {
      state.t += 0.018;
      state.mx += (state.tx - state.mx) * 0.14;
      state.my += (state.ty - state.my) * 0.14;
      const px = state.mx * w;
      const py = state.my * h;

      drawRadialBg(ctx, w, h, cfg.grad);

      if (cfg.id === 'fluid') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor, (state.mx - 0.5) * -10, (state.my - 0.5) * -10);
        for (let i = state.trail.length - 1; i >= 0; i--) {
          const p = state.trail[i];
          p.x += p.vx * 0.35 + Math.sin(state.t * 2 + i) * 0.6;
          p.y += p.vy * 0.35 + Math.cos(state.t * 2 + i) * 0.6;
          p.r += 1.35;
          p.a *= 0.945;
          if (p.a < 0.02) {
            state.trail.splice(i, 1);
            continue;
          }
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          g.addColorStop(0, `rgba(255, 250, 255, ${p.a * 0.85})`);
          g.addColorStop(0.5, `rgba(196, 152, 232, ${p.a * 0.45})`);
          g.addColorStop(1, 'rgba(196, 152, 232, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (cfg.id === 'glass') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        const rad = state.hover ? 66 : 42;
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.clip();
        drawRadialBg(ctx, w, h, cfg.grad);
        drawBaseWord(ctx, w, h, cfg.word, 'rgba(130, 62, 78, 0.62)', (w * 0.5 - px) * 0.22, (h * 0.5 - py) * 0.22, 1.24);
        const sheen = ctx.createRadialGradient(px - rad * 0.3, py - rad * 0.3, 4, px, py, rad);
        sheen.addColorStop(0, 'rgba(255,255,255,0.55)');
        sheen.addColorStop(0.65, 'rgba(255,255,255,0.08)');
        sheen.addColorStop(1, 'rgba(255,255,255,0.38)');
        ctx.fillStyle = sheen;
        ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.stroke();
      } else if (cfg.id === 'silk') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        const lines = 18;
        for (let i = 0; i < lines; i++) {
          const baseY = (i / (lines - 1)) * h;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            const dx = x - px;
            const dy = baseY - py;
            const d = Math.hypot(dx, dy);
            const pull = Math.exp(-(d * d) / 6800) * (state.hover ? 26 : 9);
            const wave = Math.sin(x * 0.025 + state.t * 1.8 + i * 0.45) * 6;
            const y = baseY + wave + (dy / (d + 18)) * pull;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.42)' : 'rgba(62, 108, 86, 0.16)';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      } else if (cfg.id === 'mist') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        state.mist.forEach((m) => {
          m.y -= m.vy;
          m.x += m.vx + Math.sin(state.t + m.y * 5) * 0.0007;
          if (m.y < -0.2) {
            m.y = 1.15;
            m.x = Math.random();
          }
          const mxp = m.x * w;
          const myp = m.y * h;
          const dx = mxp - px;
          const dy = myp - py;
          const d = Math.hypot(dx, dy);
          if (state.hover && d < 110) {
            m.x += (dx / (d + 10)) * 0.006;
            m.y += (dy / (d + 10)) * 0.006;
          }
          const g = ctx.createRadialGradient(mxp, myp, 0, mxp, myp, m.r);
          g.addColorStop(0, 'rgba(255, 248, 236, 0.42)');
          g.addColorStop(0.6, 'rgba(232, 198, 158, 0.16)');
          g.addColorStop(1, 'rgba(232, 198, 158, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(mxp, myp, m.r, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (cfg.id === 'spotlight') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        const spot = ctx.createRadialGradient(px, py, 6, px, py, state.hover ? 140 : 95);
        spot.addColorStop(0, 'rgba(243, 213, 212, 0.48)');
        spot.addColorStop(0.45, 'rgba(212, 146, 154, 0.18)');
        spot.addColorStop(1, 'rgba(15, 18, 28, 0)');
        ctx.fillStyle = spot;
        ctx.fillRect(0, 0, w, h);
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, state.hover ? 105 : 70, 0, Math.PI * 2);
        ctx.clip();
        drawBaseWord(ctx, w, h, cfg.word, 'rgba(255, 228, 224, 0.72)');
        ctx.restore();
      } else if (cfg.id === 'stardust') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        state.particles.forEach((p) => {
          const x = p.x * w;
          const y = p.y * h;
          const dx = x - px;
          const dy = y - py;
          const d = Math.hypot(dx, dy);
          if (state.hover && d < 95) {
            p.vx += (dx / (d + 8)) * 0.0032;
            p.vy += (dy / (d + 8)) * 0.0032;
          }
          p.vx += (p.bx - p.x) * 0.015;
          p.vy += (p.by - p.y) * 0.015;
          p.vx *= 0.88;
          p.vy *= 0.88;
          p.x += p.vx;
          p.y += p.vy + Math.sin(state.t * p.sp + p.bx * 6) * 0.0005;

          const rx = p.x * w;
          const ry = p.y * h;
          const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, p.r * 2.4);
          g.addColorStop(0, `rgba(255, 232, 226, ${p.a})`);
          g.addColorStop(1, 'rgba(226, 168, 172, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(rx, ry, p.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (cfg.id === 'aurora') {
        const blobs = [
          { x: px, y: py, r: 120, c: 'rgba(255, 200, 232, 0.55)' },
          { x: w * 0.3 + Math.sin(state.t) * 35 + (px - w * 0.5) * 0.25, y: h * 0.35 + Math.cos(state.t) * 28, r: 135, c: 'rgba(182, 148, 240, 0.45)' },
          { x: w * 0.72 + Math.cos(state.t * 0.8) * 30, y: h * 0.65 + Math.sin(state.t * 0.8) * 28, r: 130, c: 'rgba(252, 212, 188, 0.48)' },
        ];
        blobs.forEach((b) => {
          const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
          g.addColorStop(0, b.c);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        });
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
      } else if (cfg.id === 'warp') {
        const chars = cfg.word.split('');
        const fontSize = Math.round(w * 0.17);
        ctx.font = `600 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const spacing = fontSize * 0.68;
        const startX = w * 0.5 - ((chars.length - 1) * spacing) / 2;
        chars.forEach((ch, idx) => {
          const cx = startX + idx * spacing;
          const cy = h * 0.5;
          const dx = cx - px;
          const dy = cy - py;
          const d = Math.hypot(dx, dy);
          const force = state.hover ? Math.max(0, 1 - d / 110) : 0;
          const ox = (dx / (d + 12)) * force * 24;
          const oy = (dy / (d + 12)) * force * 26;
          const sc = 1 + force * 0.35;
          ctx.save();
          ctx.translate(cx + ox, cy + oy);
          ctx.scale(sc, sc);
          ctx.fillStyle = force > 0.1 ? 'rgba(92, 58, 34, 0.85)' : cfg.textColor;
          ctx.fillText(ch, 0, 0);
          ctx.restore();
        });
      } else if (cfg.id === 'caustics') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        for (let i = 0; i < 6; i++) {
          const ang = state.t * 0.7 + i * 1.05;
          const cx = px + Math.cos(ang) * (28 + i * 11);
          const cy = py + Math.sin(ang * 1.2) * (24 + i * 9);
          const r = 42 + Math.sin(state.t * 2 + i) * 14;
          ctx.strokeStyle = `rgba(255, 255, 255, ${state.hover ? 0.52 : 0.24})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, r, r * 0.55, ang, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      } else if (cfg.id === 'dots') {
        drawBaseWord(ctx, w, h, cfg.word, cfg.textColor);
        const step = 20;
        for (let y = step; y < h; y += step) {
          for (let x = step; x < w; x += step) {
            const dx = x - px;
            const dy = y - py;
            const d = Math.hypot(dx, dy);
            const wave = Math.exp(-(d * d) / 4200) * (state.hover ? 1 : 0.25);
            const r = 1.4 + wave * 3.4;
            const ox = (dx / (d + 16)) * wave * 8;
            const oy = (dy / (d + 16)) * wave * 8;
            ctx.fillStyle = `rgba(126, 74, 84, ${0.18 + wave * 0.62})`;
            ctx.beginPath();
            ctx.arc(x + ox, y + oy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    controllers.push({ resize, render, tile, onMove, onLeave });
  });

  const onResize = () => controllers.forEach((c) => c.resize());
  window.addEventListener('resize', onResize);

  let rafId = 0;
  let visible = false;
  const observer = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
    },
    { threshold: 0.05 }
  );
  observer.observe(grid);

  // Render inicial inmediato + loop solo cuando la sección es visible
  controllers.forEach((c) => c.render());
  const loop = () => {
    rafId = requestAnimationFrame(loop);
    if (visible) controllers.forEach((c) => c.render());
  };
  loop();

  return () => {
    cancelAnimationFrame(rafId);
    observer.disconnect();
    window.removeEventListener('resize', onResize);
    controllers.forEach((c) => {
      c.tile.removeEventListener('pointermove', c.onMove);
      c.tile.removeEventListener('pointerleave', c.onLeave);
    });
  };
}
