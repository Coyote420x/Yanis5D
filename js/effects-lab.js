/**
 * LABORATORIO TEMPORAL DE 70 EFECTOS INTERACTIVOS AL CURSOR / DEDO — YANIS5D
 * 14 mecánicas de efecto × 5 paletas de color = 70 cuadrados para elegir.
 * Solo se anima cada cuadrado cuando está visible en pantalla (rendimiento).
 */

const PALETTES = [
  { key: 'Rosé', grad: ['#fffafa', '#f8e3e6', '#e6bec6', '#cf98a4'], ink: [150, 86, 98], light: [255, 250, 250], dark: false },
  { key: 'Lavanda', grad: ['#fcfaff', '#ece1fb', '#d5bff0', '#b797dc'], ink: [104, 66, 152], light: [255, 250, 255], dark: false },
  { key: 'Arena', grad: ['#fdfaf5', '#f4e5d2', '#e0c29e', '#c59c72'], ink: [140, 86, 44], light: [255, 246, 230], dark: false },
  { key: 'Salvia', grad: ['#f8fbf9', '#e1ede6', '#bed7c9', '#94b7a5'], ink: [52, 98, 78], light: [250, 255, 252], dark: false },
  { key: 'Noche', grad: ['#252c40', '#181d2b', '#10131d', '#080a10'], ink: [243, 213, 212], light: [255, 236, 232], dark: true },
];

const FAMILIES = [
  { id: 'fluid', name: 'Fluido Sedoso', word: 'FLUIDO' },
  { id: 'glass', name: 'Lente de Cristal', word: 'LENTE' },
  { id: 'silk', name: 'Seda Ondulante', word: 'SEDA' },
  { id: 'mist', name: 'Humo Aromático', word: 'HUMO' },
  { id: 'spot', name: 'Foco Metálico', word: 'FOCO' },
  { id: 'stars', name: 'Polvo de Estrellas', word: 'BRILLO' },
  { id: 'aurora', name: 'Aurora Viva', word: 'AURORA' },
  { id: 'warp', name: 'Letras Magnéticas', word: 'ESTILO' },
  { id: 'caustic', name: 'Caústicas de Luz', word: 'LUZ' },
  { id: 'dots', name: 'Ondas de Puntos', word: 'PUNTOS' },
  { id: 'ripple', name: 'Ondas de Agua', word: 'AGUA' },
  { id: 'neon', name: 'Estela de Neón', word: 'NEÓN' },
  { id: 'needles', name: 'Campo Magnético', word: 'IMÁN' },
  { id: 'bubbles', name: 'Burbujas', word: 'BURBUJA' },
];

const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

function drawBg(s) {
  const { ctx, w, h, pal } = s;
  const g = ctx.createRadialGradient(w * 0.5, h * 0.48, w * 0.05, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
  g.addColorStop(0, pal.grad[0]);
  g.addColorStop(0.45, pal.grad[1]);
  g.addColorStop(0.78, pal.grad[2]);
  g.addColorStop(1, pal.grad[3]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function wordFont(s) {
  const n = s.word.length;
  return Math.round(Math.min(s.w * (n > 6 ? 0.175 : 0.22), 74));
}

// Dibuja la palabra con degradado vertical; fx(idx, cx, cy) devuelve {ox,oy,sc,rot,glow}
function drawWord(s, fx, alphaMul = 1) {
  const { ctx, w, h, pal } = s;
  const size = wordFont(s);
  ctx.save();
  ctx.font = `500 ${size}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...s.word];
  const widths = chars.map((c) => ctx.measureText(c).width + size * 0.05);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = (w - total) / 2;
  const cy = h * 0.46;
  const grad = ctx.createLinearGradient(0, -size * 0.44, 0, size * 0.46);
  grad.addColorStop(0, rgba(pal.ink, 0.56 * alphaMul));
  grad.addColorStop(0.52, rgba(pal.ink, 0.3 * alphaMul));
  grad.addColorStop(1, rgba(pal.ink, 0.04 * alphaMul));

  chars.forEach((ch, i) => {
    const cw = widths[i];
    const cx = x + cw / 2;
    x += cw;
    const t = fx ? fx(i, cx, cy) : null;
    ctx.save();
    ctx.translate(cx + (t?.ox || 0), cy + (t?.oy || 0));
    if (t?.rot) ctx.rotate(t.rot);
    const sc = t?.sc || 1;
    ctx.scale(sc, sc);
    ctx.fillStyle = grad;
    ctx.fillText(ch, 0, 0);
    if (t?.glow) {
      ctx.globalAlpha = Math.min(1, t.glow);
      ctx.fillStyle = rgba(pal.light, 0.8);
      ctx.fillText(ch, 0, 0);
    }
    ctx.restore();
  });
  ctx.restore();
}

const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

const DRAW = {
  fluid(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    const k = 0.8 + v * 0.12;
    if (s.pressed && Math.random() < 0.5) s.trail.push({ x: px, y: py, r: w * 0.07 * k, a: 0.7, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3 });
    if (!s.hover && s.trail.length < 3 && Math.random() < 0.06) s.trail.push({ x: w * (0.3 + Math.random() * 0.4), y: h * (0.3 + Math.random() * 0.4), r: w * 0.06, a: 0.24, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5) });
    drawWord(s, (i, cx, cy) => {
      const inf = Math.max(0, 1 - dist(cx, cy, px, py) / (w * 0.35)) * s.act;
      return { ox: Math.sin(s.t * 2 + i) * inf * 5, oy: Math.cos(s.t * 2 + i) * inf * 5, sc: 1 + inf * 0.08 };
    });
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i];
      p.x += p.vx * 0.4 + Math.sin(s.t * 2 + i) * 0.7;
      p.y += p.vy * 0.4 + Math.cos(s.t * 1.8 + i) * 0.7;
      p.r += 1.6;
      p.a *= 0.95;
      if (p.a < 0.02) { s.trail.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, rgba(pal.light, p.a * 0.85));
      g.addColorStop(0.5, rgba(pal.ink, p.a * 0.42));
      g.addColorStop(1, rgba(pal.ink, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  glass(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s);
    const rad = (s.hover || s.pressed ? 0.26 : 0.16) * w * (0.85 + v * 0.1);
    // lente: redibujar palabra ampliada dentro del círculo
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.clip();
    drawBg(s);
    ctx.translate(px, py);
    ctx.scale(1.35, 1.35);
    ctx.translate(-px, -py);
    drawWord(s, null, 1.5);
    ctx.restore();
    const sh = ctx.createRadialGradient(px - rad * 0.3, py - rad * 0.35, 2, px, py, rad);
    sh.addColorStop(0, rgba(pal.light, 0.5));
    sh.addColorStop(0.7, rgba(pal.light, 0.06));
    sh.addColorStop(1, rgba(pal.light, 0.3));
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = rgba(pal.light, 0.75);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  },
  silk(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s, (i, cx) => ({ oy: Math.sin(cx * 0.03 + s.t * 1.6) * 3 * s.act }));
    const lines = 12 + v * 3;
    const pull = (s.hover || s.pressed ? 34 : 9) + s.press * 22;
    for (let i = 0; i < lines; i++) {
      const by = ((i + 0.5) / lines) * h;
      ctx.beginPath();
      for (let x = 0; x <= w + 14; x += 14) {
        const dx = x - px, dy = by - py, d2 = dx * dx + dy * dy;
        const p = Math.exp(-d2 / (w * w * 0.07)) * pull;
        const y = by + Math.sin(x * 0.03 + s.t * 1.4 + i * 0.4) * 6 + (dy / (Math.sqrt(d2) + 20)) * p;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 ? rgba(pal.ink, 0.16) : rgba(pal.light, 0.4);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  },
  mist(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s);
    if (!s.mist) s.mist = Array.from({ length: 14 + v * 2 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: w * (0.1 + Math.random() * 0.14), vy: 0.0012 + Math.random() * 0.0016 }));
    s.mist.forEach((m) => {
      m.y -= m.vy * (1 + s.press);
      m.x += Math.sin(s.t + m.y * 6) * 0.0006;
      if (m.y < -0.2) { m.y = 1.15; m.x = Math.random(); }
      const mx = m.x * w, my = m.y * h;
      const d = dist(mx, my, px, py);
      if (s.act > 0.5 && d < w * 0.4) { m.x += ((mx - px) / (d + 8)) * 0.006; m.y += ((my - py) / (d + 8)) * 0.006; }
      const g = ctx.createRadialGradient(mx, my, 0, mx, my, m.r);
      g.addColorStop(0, rgba(pal.light, pal.dark ? 0.16 : 0.34));
      g.addColorStop(1, rgba(pal.light, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, m.r, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  spot(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s, null, 0.7);
    const r = w * (s.hover || s.pressed ? 0.42 : 0.3) * (0.85 + v * 0.08);
    const g = ctx.createRadialGradient(px, py, 4, px, py, r);
    g.addColorStop(0, rgba(pal.light, pal.dark ? 0.4 : 0.5));
    g.addColorStop(0.5, rgba(pal.ink, 0.12));
    g.addColorStop(1, rgba(pal.light, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(px, py, r * 0.62, 0, Math.PI * 2);
    ctx.clip();
    drawWord(s, null, 1.9);
    ctx.restore();
  },
  stars(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s);
    if (!s.parts) s.parts = Array.from({ length: 26 + v * 6 }, () => { const x = Math.random(), y = Math.random(); return { x, y, bx: x, by: y, r: 1.2 + Math.random() * 3, a: 0.3 + Math.random() * 0.6, vx: 0, vy: 0, ph: Math.random() * 6 }; });
    s.parts.forEach((p) => {
      const x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      if (s.act > 0.5 && d < w * 0.3) { p.vx += ((x - px) / (d + 8)) * 0.003; p.vy += ((y - py) / (d + 8)) * 0.003; }
      p.vx += (p.bx - p.x) * 0.014; p.vy += (p.by - p.y) * 0.014;
      p.vx *= 0.88; p.vy *= 0.88;
      p.x += p.vx; p.y += p.vy;
      const tw = 0.6 + 0.4 * Math.sin(s.t * 2 + p.ph);
      const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 2.4);
      g.addColorStop(0, rgba(pal.dark ? pal.light : pal.ink, p.a * tw));
      g.addColorStop(1, rgba(pal.light, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r * 2.4, 0, Math.PI * 2);
      ctx.fill();
    });
  },
  aurora(s) {
    const { ctx, w, h, px, py, pal, t } = s;
    const blobs = [
      [px, py, w * 0.42, pal.light, 0.5],
      [w * 0.3 + Math.sin(t) * w * 0.12 + (px - w / 2) * 0.2, h * 0.35 + Math.cos(t) * h * 0.1, w * 0.46, pal.ink, 0.26],
      [w * 0.72 + Math.cos(t * 0.8) * w * 0.1, h * 0.65 + Math.sin(t * 0.8) * h * 0.1, w * 0.44, pal.ink, 0.2],
    ];
    blobs.forEach(([x, y, r, c, a]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgba(c, a));
      g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    drawWord(s);
  },
  warp(s) {
    const { w, px, py } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py);
      const f = Math.max(0, 1 - d / (w * 0.32)) * s.act;
      return { ox: ((cx - px) / (d + 12)) * f * 16, oy: ((cy - py) / (d + 12)) * f * 18, sc: 1 + f * 0.3, glow: f * 0.6 };
    }, 1.3);
  },
  caustic(s) {
    const { ctx, w, px, py, pal, v } = s;
    drawWord(s);
    ctx.save();
    const a = (s.hover || s.pressed ? 0.55 : 0.25) + s.press * 0.2;
    for (let i = 0; i < 7; i++) {
      const ang = s.t * 0.6 + i * 0.85;
      const cx = px + Math.cos(ang) * (w * 0.04 + i * 9);
      const cy = py + Math.sin(ang * 1.15) * (w * 0.035 + i * 8);
      const rx = w * (0.1 + i * 0.04 + v * 0.01) + Math.sin(s.t * 2 + i) * 6;
      ctx.strokeStyle = i % 2 ? rgba(pal.light, a * 0.9) : rgba(pal.ink, a * 0.6);
      ctx.lineWidth = i % 2 ? 1.4 : 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, rx * 0.5, ang, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  },
  dots(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py);
      const f = Math.max(0, 1 - d / (w * 0.3)) * s.act;
      return { ox: ((cx - px) / (d + 14)) * f * 10, oy: ((cy - py) / (d + 14)) * f * 10, sc: 1 + f * 0.1 };
    });
    const step = 16 + v * 2;
    const boost = (s.hover || s.pressed ? 1 : 0.22) + s.press * 0.6;
    for (let y = step * 0.6; y < h; y += step) {
      for (let x = step * 0.6; x < w; x += step) {
        const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy;
        const wv = Math.exp(-d2 / (w * w * 0.045)) * boost;
        const d = Math.sqrt(d2) + 14;
        ctx.fillStyle = rgba(pal.ink, 0.14 + Math.min(0.7, wv * 0.6));
        ctx.beginPath();
        ctx.arc(x + (dx / d) * wv * 9, y + (dy / d) * wv * 9, 1.2 + wv * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
  ripple(s) {
    const { ctx, px, py, pal, v } = s;
    drawWord(s, (i, cx, cy) => {
      let oy = 0;
      s.rips.forEach((r) => { const d = Math.abs(dist(cx, cy, r.x, r.y) - r.r); oy += Math.exp(-d * d / 300) * r.a * 8 * Math.sin(d); });
      return { oy };
    });
    if ((s.moved || s.pressed) && s.t - (s.lastRip || 0) > 0.07) { s.rips.push({ x: px, y: py, r: 2, a: s.pressed ? 1 : 0.7 }); s.lastRip = s.t; if (s.rips.length > 14) s.rips.shift(); }
    s.moved = false;
    for (let i = s.rips.length - 1; i >= 0; i--) {
      const r = s.rips[i];
      r.r += 1.8 + v * 0.3; r.a *= 0.965;
      if (r.a < 0.03) { s.rips.splice(i, 1); continue; }
      ctx.strokeStyle = rgba(pal.dark ? pal.light : pal.ink, r.a * 0.5);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = rgba(pal.light, r.a * 0.5);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.78, 0, Math.PI * 2); ctx.stroke();
    }
  },
  neon(s) {
    const { ctx, px, py, pal, v } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.pts.push({ x: px, y: py, a: 1 }); if (s.pts.length > 40) s.pts.shift(); }
    s.moved = false;
    s.pts.forEach((p) => (p.a *= 0.94));
    s.pts = s.pts.filter((p) => p.a > 0.04);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < s.pts.length; i++) {
      const a = s.pts[i - 1], b = s.pts[i];
      ctx.strokeStyle = rgba(pal.dark ? pal.light : pal.ink, b.a * 0.85);
      ctx.shadowColor = rgba(pal.dark ? pal.light : pal.ink, 0.8);
      ctx.shadowBlur = 10 + v * 2;
      ctx.lineWidth = 1 + b.a * (3 + v * 0.5);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  },
  needles(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s);
    const step = 20 + v * 2;
    ctx.lineCap = 'round';
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        const ang = Math.atan2(py - y, px - x);
        const d = dist(x, y, px, py);
        const len = (5 + Math.max(0, 1 - d / (w * 0.5)) * (s.act > 0.5 ? 9 : 3)) * (1 + s.press * 0.4);
        ctx.strokeStyle = rgba(pal.ink, 0.2 + Math.max(0, 1 - d / (w * 0.4)) * 0.5);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5);
        ctx.lineTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5);
        ctx.stroke();
      }
    }
  },
  bubbles(s) {
    const { ctx, w, h, px, py, pal, v } = s;
    drawWord(s);
    if (!s.bubs) s.bubs = Array.from({ length: 16 + v * 3 }, () => ({ x: Math.random(), y: Math.random(), r: 4 + Math.random() * 11, vy: 0.0015 + Math.random() * 0.002, ph: Math.random() * 6 }));
    s.bubs.forEach((b) => {
      b.y -= b.vy * (1 + s.press * 1.5);
      if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); }
      let x = b.x * w + Math.sin(s.t + b.ph) * 6;
      const y = b.y * h;
      const d = dist(x, y, px, py);
      if (s.act > 0.5 && d < w * 0.28) x += ((x - px) / (d + 6)) * (w * 0.28 - d) * 0.25;
      ctx.strokeStyle = rgba(pal.dark ? pal.light : pal.ink, 0.38);
      ctx.fillStyle = rgba(pal.light, 0.1);
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(pal.light, 0.7);
      ctx.beginPath(); ctx.arc(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.22, 0, Math.PI * 2); ctx.fill();
    });
  },
};

export function initEffectsLab() {
  const grid = document.getElementById('effectsLabGrid');
  if (!grid) return () => {};

  const specs = [];
  let n = 0;
  FAMILIES.forEach((fam) => {
    PALETTES.forEach((pal, v) => {
      n += 1;
      specs.push({ num: String(n).padStart(2, '0'), fam, pal, v });
    });
  });

  grid.innerHTML = specs
    .map(
      (sp) => `
    <article class="effect-tile ${sp.pal.dark ? 'effect-tile--dark' : ''}">
      <canvas class="effect-tile__canvas"></canvas>
      <div class="effect-tile__meta">
        <span class="effect-tile__num">${sp.num}</span>
        <div>
          <h3 class="effect-tile__name">${sp.fam.name}</h3>
          <p class="effect-tile__sub">${sp.pal.key}</p>
        </div>
      </div>
    </article>`
    )
    .join('');

  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const tiles = [...grid.querySelectorAll('.effect-tile')];
  const items = tiles.map((tile, i) => {
    const sp = specs[i];
    const canvas = tile.querySelector('canvas');
    const s = {
      tile, canvas, ctx: canvas.getContext('2d'), fam: sp.fam, pal: sp.pal, v: sp.v, word: sp.fam.word,
      w: 260, h: 260, visible: false, sized: false,
      hover: false, pressed: false, press: 0, act: 0.2,
      tx: 0.5, ty: 0.5, mx: 0.5, my: 0.5, px: 130, py: 130,
      t: Math.random() * 10, trail: [], rips: [], pts: [], moved: false,
    };

    const size = () => {
      const r = tile.getBoundingClientRect();
      s.w = Math.max(160, Math.round(r.width));
      s.h = Math.max(160, Math.round(r.height));
      canvas.width = Math.round(s.w * dpr);
      canvas.height = Math.round(s.h * dpr);
      s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.sized = true;
    };
    s.size = size;

    const point = (cx, cy) => {
      const r = tile.getBoundingClientRect();
      s.tx = Math.max(0, Math.min(1, (cx - r.left) / r.width));
      s.ty = Math.max(0, Math.min(1, (cy - r.top) / r.height));
      s.hover = true;
      s.moved = true;
      if (s.fam.id === 'fluid') s.trail.push({ x: s.tx * s.w, y: s.ty * s.h, r: s.w * 0.06, a: 0.55, vx: 0, vy: 0 });
      if (s.trail.length > 36) s.trail.shift();
    };
    const onMove = (e) => point(e.clientX, e.clientY);
    const onDown = (e) => { s.pressed = true; point(e.clientX, e.clientY); };
    const onUp = () => { s.pressed = false; };
    const onLeave = () => { s.hover = false; s.pressed = false; };
    const onTs = (e) => { const t = e.touches[0]; if (t) { s.pressed = true; point(t.clientX, t.clientY); } };
    const onTm = (e) => { const t = e.touches[0]; if (t) point(t.clientX, t.clientY); };
    tile.addEventListener('pointermove', onMove, { passive: true });
    tile.addEventListener('pointerdown', onDown, { passive: true });
    tile.addEventListener('pointerleave', onLeave, { passive: true });
    tile.addEventListener('touchstart', onTs, { passive: true });
    tile.addEventListener('touchmove', onTm, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('touchend', onUp, { passive: true });
    s.destroy = () => {
      tile.removeEventListener('pointermove', onMove);
      tile.removeEventListener('pointerdown', onDown);
      tile.removeEventListener('pointerleave', onLeave);
      tile.removeEventListener('touchstart', onTs);
      tile.removeEventListener('touchmove', onTm);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('touchend', onUp);
    };
    return s;
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        const it = items.find((x) => x.tile === en.target);
        if (!it) return;
        it.visible = en.isIntersecting;
        if (it.visible && !it.sized) it.size();
      });
    },
    { threshold: 0.01, rootMargin: '80px' }
  );
  items.forEach((it) => io.observe(it.tile));

  const onResize = () => items.forEach((it) => it.sized && it.size());
  window.addEventListener('resize', onResize);

  const render = (s) => {
    s.t += 0.017;
    s.mx += (s.tx - s.mx) * (s.pressed ? 0.22 : 0.13);
    s.my += (s.ty - s.my) * (s.pressed ? 0.22 : 0.13);
    s.press += ((s.pressed ? 1 : 0) - s.press) * 0.12;
    s.act = s.hover || s.pressed ? 1 + s.press * 0.6 : 0.2;
    s.px = s.mx * s.w;
    s.py = s.my * s.h;
    s.ctx.clearRect(0, 0, s.w, s.h);
    drawBg(s);
    DRAW[s.fam.id](s);
  };

  let raf = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    for (const it of items) if (it.visible && it.sized) render(it);
  };
  loop();

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    window.removeEventListener('resize', onResize);
    items.forEach((it) => it.destroy());
  };
}
