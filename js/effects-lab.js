/**
 * LABORATORIO DE 100 EFECTOS VISUALES ÚNICOS E INDEPENDIENTES — YANIS5D
 * Cada número (01 al 100) es una mecánica visual distinta que reacciona al cursor,
 * clic sostenido o dedo presionado. Solo anima los cuadrados visibles en pantalla.
 */

const PALETTES = [
  { grad: ['#fffafa', '#f8e3e6', '#e6bec6', '#cf98a4'], ink: [148, 84, 96], hi: [255, 250, 250], dark: false },
  { grad: ['#fcfaff', '#ece1fb', '#d5bff0', '#b797dc'], ink: [104, 66, 152], hi: [255, 250, 255], dark: false },
  { grad: ['#fdfaf5', '#f4e5d2', '#e0c29e', '#c59c72'], ink: [138, 84, 42], hi: [255, 246, 230], dark: false },
  { grad: ['#f8fbf9', '#e1ede6', '#bed7c9', '#94b7a5'], ink: [48, 94, 74], hi: [250, 255, 252], dark: false },
  { grad: ['#f4fbfc', '#d4eaed', '#a6d2d8', '#78b2bc'], ink: [30, 96, 108], hi: [242, 254, 255], dark: false },
  { grad: ['#252c40', '#181d2b', '#10131d', '#080a10'], ink: [243, 213, 212], hi: [255, 236, 232], dark: true },
  { grad: ['#2b1a24', '#1d1018', '#13090f', '#090407'], ink: [245, 200, 212], hi: [255, 232, 240], dark: true },
  { grad: ['#162624', '#0e1a18', '#081110', '#040908'], ink: [188, 235, 224], hi: [232, 255, 250], dark: true },
];

const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const dist = (x1, y1, x2, y2) => Math.hypot(x1 - x2, y1 - y2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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

function drawWord(s, fx, alphaMul = 1) {
  const { ctx, w, h, pal } = s;
  const n = s.word.length;
  const size = Math.round(Math.min(w * (n > 7 ? 0.145 : n > 5 ? 0.175 : 0.21), 64));
  ctx.save();
  ctx.font = `500 ${size}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const chars = [...s.word];
  const widths = chars.map((c) => ctx.measureText(c).width + size * 0.045);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = (w - total) / 2;
  const cy = h * 0.45;
  const grad = ctx.createLinearGradient(0, -size * 0.44, 0, size * 0.46);
  grad.addColorStop(0, rgba(pal.ink, 0.56 * alphaMul));
  grad.addColorStop(0.52, rgba(pal.ink, 0.3 * alphaMul));
  grad.addColorStop(1, rgba(pal.ink, 0.04 * alphaMul));

  chars.forEach((ch, i) => {
    const cw = widths[i];
    const cx = x + cw / 2;
    x += cw;
    const t = fx ? fx(i, cx, cy, chars.length) : null;
    ctx.save();
    ctx.translate(cx + (t?.ox || 0), cy + (t?.oy || 0));
    if (t?.rot) ctx.rotate(t.rot);
    ctx.scale(t?.sx || t?.sc || 1, t?.sy || t?.sc || 1);
    ctx.fillStyle = t?.color || grad;
    ctx.fillText(ch, 0, 0);
    if (t?.glow) {
      ctx.globalAlpha = clamp(t.glow, 0, 1);
      ctx.fillStyle = rgba(pal.hi, 0.85);
      ctx.fillText(ch, 0, 0);
    }
    ctx.restore();
  });
  ctx.restore();
}

function initArr(s, key, count, fn) {
  if (!s[key]) s[key] = Array.from({ length: count }, (_, i) => fn(i));
  return s[key];
}

// 100 EFECTOS TOTALMENTE DISTINTOS
const EFFECTS = [
  // 01-15: FLUIDOS, LÍQUIDOS Y ONDAS
  ['Ondas de Agua', 'AGUA', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s, (i, cx, cy) => {
      let oy = 0;
      s.rips.forEach((r) => { const d = Math.abs(dist(cx, cy, r.x, r.y) - r.r); oy += Math.exp(-d * d / 260) * r.a * 7 * Math.sin(d); });
      return { oy };
    });
    if ((s.moved || s.pressed) && s.t - (s.lr || 0) > 0.07) { s.rips.push({ x: px, y: py, r: 2, a: s.pressed ? 1 : 0.7 }); s.lr = s.t; if (s.rips.length > 14) s.rips.shift(); }
    for (let i = s.rips.length - 1; i >= 0; i--) {
      const r = s.rips[i]; r.r += 1.9; r.a *= 0.96;
      if (r.a < 0.03) { s.rips.splice(i, 1); continue; }
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, r.a * 0.5); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = rgba(pal.hi, r.a * 0.45);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.76, 0, Math.PI * 2); ctx.stroke();
    }
  }],
  ['Fluido Sedoso', 'SEDA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    if (s.moved || s.pressed) { s.trail.push({ x: px, y: py, r: w * 0.06, a: s.pressed ? 0.8 : 0.5, vx: s.vx * 18, vy: s.vy * 18 }); if (s.trail.length > 34) s.trail.shift(); }
    drawWord(s, (i, cx, cy) => { const f = Math.max(0, 1 - dist(cx, cy, px, py) / (w * 0.35)) * s.act; return { ox: Math.sin(s.t * 2 + i) * f * 6, oy: Math.cos(s.t * 2 + i) * f * 6 }; });
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.x += p.vx * 0.35 + Math.sin(s.t * 2 + i) * 0.7; p.y += p.vy * 0.35 + Math.cos(s.t * 2 + i) * 0.7; p.r += 1.6; p.a *= 0.95;
      if (p.a < 0.02) { s.trail.splice(i, 1); continue; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, rgba(pal.hi, p.a * 0.8)); g.addColorStop(0.5, rgba(pal.ink, p.a * 0.4)); g.addColorStop(1, rgba(pal.ink, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Lente de Cristal', 'LENTE', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const rad = (s.hover || s.pressed ? 0.25 : 0.15) * w;
    ctx.save(); ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.clip();
    drawBg(s); ctx.translate(px, py); ctx.scale(1.38, 1.38); ctx.translate(-px, -py); drawWord(s, null, 1.5); ctx.restore();
    const sh = ctx.createRadialGradient(px - rad * 0.3, py - rad * 0.3, 2, px, py, rad);
    sh.addColorStop(0, rgba(pal.hi, 0.5)); sh.addColorStop(0.7, rgba(pal.hi, 0.06)); sh.addColorStop(1, rgba(pal.hi, 0.32));
    ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rgba(pal.hi, 0.75); ctx.lineWidth = 1.4; ctx.stroke();
  }],
  ['Burbujas', 'AIRE', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const bs = initArr(s, 'bs', 18, () => ({ x: Math.random(), y: Math.random(), r: 4 + Math.random() * 11, vy: 0.0014 + Math.random() * 0.002, ph: Math.random() * 6 }));
    bs.forEach((b) => {
      b.y -= b.vy * (1 + s.press * 1.5); if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); }
      let x = b.x * w + Math.sin(s.t + b.ph) * 6, y = b.y * h, d = dist(x, y, px, py);
      if (s.act > 0.4 && d < w * 0.28) x += ((x - px) / (d + 6)) * (w * 0.28 - d) * 0.3;
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.4); ctx.fillStyle = rgba(pal.hi, 0.12); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = rgba(pal.hi, 0.7); ctx.beginPath(); ctx.arc(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.22, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Gotas de Lluvia', 'LLUVIA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ds = initArr(s, 'ds', 22, () => ({ x: Math.random(), y: Math.random(), l: 10 + Math.random() * 14, sp: 0.009 + Math.random() * 0.01 }));
    ctx.lineCap = 'round';
    ds.forEach((p) => {
      p.y += p.sp * (1 + s.press); if (p.y > 1.1) { p.y = -0.1; p.x = Math.random(); }
      let x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      let dx = s.act > 0.4 && d < w * 0.28 ? ((x - px) / (d + 8)) * 14 : 0;
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.36); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.lineTo(x + dx * 1.2, y + p.l); ctx.stroke();
    });
  }],
  ['Marea Líquida', 'MAREA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let l = 0; l < 4; l++) {
      ctx.beginPath();
      const base = h * (0.58 + l * 0.1);
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) {
        const d = Math.abs(x - px);
        const bump = Math.exp(-(d * d) / (w * w * 0.05)) * (py - base) * 0.35 * s.act;
        ctx.lineTo(x, base + Math.sin(x * 0.03 + s.t * (1.5 + l * 0.4) + l) * 8 + bump);
      }
      ctx.lineTo(w, h); ctx.closePath();
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.07 + l * 0.03); ctx.fill();
    }
  }],
  ['Remolino Vórtice', 'GIRO', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const ps = initArr(s, 'vor', 42, (i) => ({ a: (i / 42) * Math.PI * 2, r: 16 + (i % 7) * 14, sp: 0.02 + (i % 5) * 0.008 }));
    ps.forEach((p) => {
      p.a += p.sp * (1 + s.press * 1.8);
      const rad = p.r * (0.6 + s.act * 0.35);
      const x = px + Math.cos(p.a) * rad, y = py + Math.sin(p.a) * rad;
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.45);
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Lámpara de Lava', 'LAVA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    const bs = initArr(s, 'lv', 7, (i) => ({ x: 0.2 + (i % 3) * 0.3, y: Math.random(), r: w * (0.12 + (i % 3) * 0.05), vy: (i % 2 ? 1 : -1) * 0.0018 }));
    bs.forEach((b) => {
      b.y += b.vy; if (b.y < 0.1 || b.y > 0.9) b.vy *= -1;
      let bx = b.x * w + (px - w / 2) * 0.18 * s.act, by = b.y * h + (py - h / 2) * 0.18 * s.act;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, b.r);
      g.addColorStop(0, rgba(pal.ink, 0.34)); g.addColorStop(0.7, rgba(pal.ink, 0.18)); g.addColorStop(1, rgba(pal.ink, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
    });
    drawWord(s);
  }],
  ['Acuarela Viva', 'ARTE', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.trail.push({ x: px, y: py, r: 8, a: 0.45, ang: Math.random() * 6 }); if (s.trail.length > 26) s.trail.shift(); }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.r += 0.9; p.a *= 0.965;
      if (p.a < 0.02) { s.trail.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
      ctx.fillStyle = rgba(pal.ink, p.a * 0.35);
      ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }],
  ['Escarcha Cristal', 'HIELO', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.trail.push({ x: px, y: py, r: 10 + Math.random() * 14, a: 0.75, rot: Math.random() * 3 }); if (s.trail.length > 24) s.trail.shift(); }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.a *= 0.955; if (p.a < 0.03) { s.trail.splice(i, 1); continue; }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.strokeStyle = rgba(pal.hi, p.a * 0.7); ctx.lineWidth = 1.2;
      for (let k = 0; k < 3; k++) { ctx.rotate(Math.PI / 3); ctx.beginPath(); ctx.moveTo(-p.r, 0); ctx.lineTo(p.r, 0); ctx.stroke(); }
      ctx.restore();
    }
  }],
  ['Ondas Cuadradas', 'PULSO', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if ((s.moved || s.pressed) && s.t - (s.lr || 0) > 0.1) { s.rips.push({ x: px, y: py, r: 6, a: 0.7 }); s.lr = s.t; if (s.rips.length > 10) s.rips.shift(); }
    for (let i = s.rips.length - 1; i >= 0; i--) {
      const r = s.rips[i]; r.r += 2.1; r.a *= 0.955; if (r.a < 0.03) { s.rips.splice(i, 1); continue; }
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, r.a * 0.5); ctx.lineWidth = 1.4;
      ctx.strokeRect(r.x - r.r, r.y - r.r, r.r * 2, r.r * 2);
    }
  }],
  ['Espejismo Calor', 'CALOR', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py); const f = Math.max(0, 1 - d / (w * 0.38)) * s.act;
      return { ox: Math.sin(s.t * 9 + cy * 0.1) * f * 8, oy: Math.cos(s.t * 7 + i) * f * 4 };
    });
    for (let y = 16; y < h; y += 16) {
      const d = Math.abs(y - py); if (d > w * 0.35) continue;
      ctx.strokeStyle = rgba(pal.hi, (1 - d / (w * 0.35)) * 0.25 * s.act); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, y + Math.sin(s.t * 8 + y) * 3); ctx.lineTo(w, y); ctx.stroke();
    }
  }],
  ['Salpicadura', 'GOTAS', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) {
      for (let k = 0; k < (s.pressed ? 3 : 1); k++) {
        const a = Math.random() * Math.PI * 2, sp = 1.2 + Math.random() * 2.5;
        s.trail.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1, r: 2 + Math.random() * 3, a: 0.8 });
      }
      if (s.trail.length > 45) s.trail.splice(0, s.trail.length - 45);
    }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.a *= 0.95;
      if (p.a < 0.03) { s.trail.splice(i, 1); continue; }
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, p.a * 0.7);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Efervescencia', 'FIZZ', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const fs = initArr(s, 'fz', 38, () => ({ x: Math.random(), y: Math.random(), r: 1.2 + Math.random() * 2.5, sp: 0.004 + Math.random() * 0.005 }));
    fs.forEach((p) => {
      p.y -= p.sp; if (p.y < 0) { p.y = 1; p.x = Math.random(); }
      const x = p.x * w, y = p.y * h, near = dist(x, y, px, py) < w * 0.25 && s.act > 0.4;
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, near ? 0.8 : 0.3); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, p.r * (near ? 1.8 : 1), 0, Math.PI * 2); ctx.stroke();
    });
  }],
  ['Mercurio Líquido', 'METAL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const g = ctx.createRadialGradient(px - 12, py - 12, 2, px, py, w * (s.hover || s.pressed ? 0.22 : 0.13));
    g.addColorStop(0, rgba(pal.hi, 0.92)); g.addColorStop(0.55, rgba(pal.ink, 0.45)); g.addColorStop(0.85, rgba(pal.hi, 0.35)); g.addColorStop(1, rgba(pal.ink, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.2) {
      const r = w * (s.hover || s.pressed ? 0.18 : 0.11) + Math.sin(a * 4 + s.t * 3) * 5;
      const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.fill();
  }],

  // 16-30: LUZ, BRILLOS, NEÓN Y ÓPTICA
  ['Foco Metálico', 'FOCO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s, null, 0.65);
    const r = w * (s.hover || s.pressed ? 0.42 : 0.28);
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, rgba(pal.hi, 0.55)); g.addColorStop(0.5, rgba(pal.ink, 0.14)); g.addColorStop(1, rgba(pal.hi, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.beginPath(); ctx.arc(px, py, r * 0.62, 0, Math.PI * 2); ctx.clip(); drawWord(s, null, 1.9); ctx.restore();
  }],
  ['Caústicas Solares', 'SOLAR', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const a = s.hover || s.pressed ? 0.55 : 0.26;
    for (let i = 0; i < 7; i++) {
      const ang = s.t * 0.6 + i * 0.85;
      const cx = px + Math.cos(ang) * (w * 0.04 + i * 9), cy = py + Math.sin(ang * 1.15) * (w * 0.035 + i * 8);
      const rx = w * (0.1 + i * 0.038) + Math.sin(s.t * 2 + i) * 6;
      ctx.strokeStyle = i % 2 ? rgba(pal.hi, a * 0.85) : rgba(pal.ink, a * 0.55);
      ctx.lineWidth = i % 2 ? 1.4 : 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * 0.5, ang, 0, Math.PI * 2); ctx.stroke();
    }
  }],
  ['Estela de Neón', 'NEÓN', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.pts.push({ x: px, y: py, a: 1 }); if (s.pts.length > 36) s.pts.shift(); }
    s.pts.forEach((p) => (p.a *= 0.93)); s.pts = s.pts.filter((p) => p.a > 0.04);
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 1; i < s.pts.length; i++) {
      const a = s.pts[i - 1], b = s.pts[i];
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, b.a * 0.9);
      ctx.shadowColor = rgba(pal.hi, 0.9); ctx.shadowBlur = 12; ctx.lineWidth = 1.5 + b.a * 4;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.restore();
  }],
  ['Rayos Láser', 'LÁSER', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const corners = [[0, 0], [w, 0], [0, h], [w, h]];
    corners.forEach(([cx, cy], i) => {
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.25 + s.act * 0.25); ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px + Math.sin(s.t * 3 + i) * 6, py + Math.cos(s.t * 3 + i) * 6); ctx.stroke();
    });
    ctx.fillStyle = rgba(pal.hi, 0.7); ctx.beginPath(); ctx.arc(px, py, 5 + s.press * 4, 0, Math.PI * 2); ctx.fill();
  }],
  ['Prisma Arcoíris', 'PRISMA', (s) => {
    const { ctx, w, px, py } = s;
    drawWord(s);
    const cols = ['255,140,165', '255,205,130', '160,230,190', '140,195,255', '210,160,255'];
    cols.forEach((c, i) => {
      const ang = -0.35 + i * 0.17 + (px / w - 0.5) * 0.6;
      ctx.strokeStyle = `rgba(${c}, ${0.28 + s.act * 0.22})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(ang) * w, py + Math.sin(ang) * w); ctx.stroke();
    });
  }],
  ['Destellos 4 Puntas', 'GLOW', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const st = initArr(s, 'st4', 16, () => ({ x: Math.random(), y: Math.random(), r: 5 + Math.random() * 9, ph: Math.random() * 6 }));
    st.forEach((p) => {
      const x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      const boost = Math.max(0.25, 1 - d / (w * 0.4)) * (0.6 + 0.4 * Math.sin(s.t * 2.5 + p.ph));
      const r = p.r * (0.7 + boost * 0.9);
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, boost * 0.75); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
    });
  }],
  ['Aurora Boreal', 'AURORA', (s) => {
    const { ctx, w, h, px, py, pal, t } = s;
    [[px, py, w * 0.4, pal.hi, 0.45], [w * 0.3 + Math.sin(t) * w * 0.12, h * 0.35, w * 0.44, pal.ink, 0.24], [w * 0.72, h * 0.68 + Math.cos(t) * h * 0.1, w * 0.42, pal.ink, 0.2]].forEach(([x, y, r, c, a]) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    drawWord(s);
  }],
  ['Eclipse Solar', 'ECLIPSE', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const r = w * 0.14;
    const g = ctx.createRadialGradient(px, py, r * 0.7, px, py, r * 2.1);
    g.addColorStop(0, rgba(pal.hi, 0.75)); g.addColorStop(0.5, rgba(pal.ink, 0.25)); g.addColorStop(1, rgba(pal.ink, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r * 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = pal.dark ? '#0a0b12' : rgba(pal.ink, 0.75); ctx.beginPath(); ctx.arc(px, py, r * 0.72, 0, Math.PI * 2); ctx.fill();
  }],
  ['Luciérnagas', 'FUEGO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ff = initArr(s, 'ff', 22, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.004, vy: (Math.random() - 0.5) * 0.004, ph: Math.random() * 6 }));
    ff.forEach((p) => {
      if (s.act > 0.45) { p.vx += (px / w - p.x) * 0.0005; p.vy += (py / h - p.y) * 0.0005; }
      p.vx = clamp(p.vx * 0.98, -0.008, 0.008); p.vy = clamp(p.vy * 0.98, -0.008, 0.008);
      p.x = (p.x + p.vx + 1) % 1; p.y = (p.y + p.vy + 1) % 1;
      const a = 0.4 + 0.5 * Math.sin(s.t * 3 + p.ph), gx = p.x * w, gy = p.y * h;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 10); g.addColorStop(0, rgba(pal.hi, a)); g.addColorStop(1, rgba(pal.hi, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(gx, gy, 10, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Destello Anamórfico', 'CINE', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const g = ctx.createLinearGradient(0, py, w, py);
    g.addColorStop(0, rgba(pal.hi, 0)); g.addColorStop(clamp(px / w, 0.05, 0.95), rgba(pal.hi, 0.65 * s.act)); g.addColorStop(1, rgba(pal.hi, 0));
    ctx.fillStyle = g; ctx.fillRect(0, py - 2, w, 4);
    const g2 = ctx.createRadialGradient(px, py, 0, px, py, w * 0.18);
    g2.addColorStop(0, rgba(pal.hi, 0.65)); g2.addColorStop(1, rgba(pal.hi, 0));
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(px, py, w * 0.18, 0, Math.PI * 2); ctx.fill();
  }],
  ['Escáner de Luz', 'SCAN', (s) => {
    const { ctx, w, h, py, pal } = s;
    drawWord(s, null, 0.55);
    const y = s.hover || s.pressed ? py : ((Math.sin(s.t * 1.4) * 0.5 + 0.5) * h);
    const g = ctx.createLinearGradient(0, y - 34, 0, y + 34);
    g.addColorStop(0, rgba(pal.hi, 0)); g.addColorStop(0.5, rgba(pal.hi, 0.55)); g.addColorStop(1, rgba(pal.hi, 0));
    ctx.fillStyle = g; ctx.fillRect(0, y - 34, w, 68);
    ctx.save(); ctx.beginPath(); ctx.rect(0, y - 28, w, 56); ctx.clip(); drawWord(s, null, 1.8); ctx.restore();
  }],
  ['Bokeh Flotante', 'BOKEH', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const bks = initArr(s, 'bk', 18, () => ({ x: Math.random(), y: Math.random(), r: 10 + Math.random() * 18, a: 0.12 + Math.random() * 0.2 }));
    bks.forEach((b, i) => {
      const x = b.x * w + (px - w / 2) * (0.08 + (i % 4) * 0.04) * s.act, y = b.y * h + (py - h / 2) * (0.08 + (i % 4) * 0.04) * s.act;
      ctx.fillStyle = rgba(pal.hi, b.a); ctx.strokeStyle = rgba(pal.hi, b.a * 1.5); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }],
  ['Arcos Eléctricos', 'RAYO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    if (s.act < 0.35) return;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); let x = w / 2, y = h / 2; ctx.moveTo(x, y);
      for (let st = 1; st <= 6; st++) {
        const t = st / 6;
        ctx.lineTo(x + (px - x) * t + (Math.random() - 0.5) * 24, y + (py - y) * t + (Math.random() - 0.5) * 24);
      }
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.55); ctx.lineWidth = 1.4; ctx.stroke();
    }
  }],
  ['Pétalos de Luz', 'FLOR', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const cnt = 8, r = w * (0.14 + s.press * 0.06);
    for (let i = 0; i < cnt; i++) {
      const a = (i / cnt) * Math.PI * 2 + s.t * 0.9;
      ctx.save(); ctx.translate(px + Math.cos(a) * r * 0.65, py + Math.sin(a) * r * 0.65); ctx.rotate(a);
      ctx.fillStyle = rgba(pal.hi, 0.32 * s.act + 0.12);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.55, r * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }],
  ['Halo en Texto', 'HALO', (s) => {
    const { ctx, w, px, py, pal } = s;
    ctx.save();
    ctx.shadowColor = rgba(pal.hi, 0.95); ctx.shadowBlur = 12 + s.act * 18;
    drawWord(s, (i, cx, cy) => ({ glow: Math.max(0, 1 - dist(cx, cy, px, py) / (w * 0.4)) * s.act }));
    ctx.restore();
  }],

  // 31-45: PARTÍCULAS Y FÍSICA
  ['Polvo de Estrellas', 'POLVO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ps = initArr(s, 'ps', 34, () => { const x = Math.random(), y = Math.random(); return { x, y, bx: x, by: y, r: 1.5 + Math.random() * 2.8, vx: 0, vy: 0 }; });
    ps.forEach((p) => {
      const x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      if (s.act > 0.45 && d < w * 0.32) { p.vx += ((x - px) / (d + 8)) * 0.003; p.vy += ((y - py) / (d + 8)) * 0.003; }
      p.vx = (p.vx + (p.bx - p.x) * 0.015) * 0.88; p.vy = (p.vy + (p.by - p.y) * 0.015) * 0.88;
      p.x += p.vx; p.y += p.vy;
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.65);
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Constelación', 'RED', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ns = initArr(s, 'cs', 22, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.0015, vy: (Math.random() - 0.5) * 0.0015 }));
    ns.forEach((n) => { n.x = (n.x + n.vx + 1) % 1; n.y = (n.y + n.vy + 1) % 1; });
    for (let i = 0; i < ns.length; i++) {
      const ax = ns[i].x * w, ay = ns[i].y * h;
      if (dist(ax, ay, px, py) < w * 0.32) {
        ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.45); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(px, py); ctx.stroke();
      }
      for (let j = i + 1; j < ns.length; j++) {
        const bx = ns[j].x * w, by = ns[j].y * h, d = dist(ax, ay, bx, by);
        if (d < w * 0.24) { ctx.strokeStyle = rgba(pal.ink, (1 - d / (w * 0.24)) * 0.35); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); }
      }
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.7); ctx.beginPath(); ctx.arc(ax, ay, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Órbita Planetaria', 'ÓRBITA', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const os = initArr(s, 'or', 9, (i) => ({ r: 16 + i * 9, sp: 0.015 + (9 - i) * 0.004, a: i * 0.7, sz: 2 + (i % 3) }));
    os.forEach((o) => {
      o.a += o.sp * (1 + s.press);
      ctx.strokeStyle = rgba(pal.ink, 0.16); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(px, py, o.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.75);
      ctx.beginPath(); ctx.arc(px + Math.cos(o.a) * o.r, py + Math.sin(o.a) * o.r, o.sz, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Confeti al Viento', 'FIESTA', (s) => {
    const { ctx, w, h, px, py } = s;
    drawWord(s);
    const cols = ['#e6959c', '#a98be0', '#e3b574', '#6eb898', '#68b6c7'];
    const cf = initArr(s, 'cf', 28, (i) => ({ x: Math.random(), y: Math.random(), c: cols[i % 5], sp: 0.002 + Math.random() * 0.002, r: Math.random() * 6 }));
    cf.forEach((p) => {
      p.y = (p.y + p.sp) % 1.05; p.r += 0.05;
      let x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      if (s.act > 0.45 && d < w * 0.3) x += ((x - px) / (d + 8)) * 18;
      ctx.save(); ctx.translate(x, y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-3.5, -2, 7, 4); ctx.restore();
    });
  }],
  ['Nieve Soplada', 'NIEVE', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sn = initArr(s, 'sn', 36, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.5, sp: 0.0015 + Math.random() * 0.002 }));
    sn.forEach((p) => {
      p.y = (p.y + p.sp) % 1;
      let x = p.x * w + (s.act > 0.4 ? (px - w / 2) * 0.08 : 0), y = p.y * h;
      ctx.fillStyle = rgba(pal.hi, 0.78); ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Brasas Ascendentes', 'BRASA', (s) => {
    const { ctx, w, h, px, py } = s;
    drawWord(s);
    const em = initArr(s, 'em', 32, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 2.4, sp: 0.003 + Math.random() * 0.004 }));
    em.forEach((p) => {
      p.y -= p.sp * (1 + s.press * 1.4); if (p.y < 0) { p.y = 1; p.x = Math.random(); }
      let x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      if (s.act > 0.4 && d < w * 0.3) x += (px - x) * 0.04;
      ctx.fillStyle = 'rgba(235, 132, 62, 0.75)'; ctx.beginPath(); ctx.arc(x, y, p.r, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Fuegos Artificiales', 'CHISPA', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if ((s.moved || s.pressed) && Math.random() < 0.25) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.trail.push({ x: px, y: py, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6, a: 1 }); }
      if (s.trail.length > 60) s.trail.splice(0, s.trail.length - 60);
    }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.x += p.vx; p.y += p.vy; p.vx *= 0.96; p.vy *= 0.96; p.a *= 0.93;
      if (p.a < 0.03) { s.trail.splice(i, 1); continue; }
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, p.a); ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Enjambre Seguidor', 'VUELO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sw = initArr(s, 'sw', 24, (i) => ({ x: w / 2, y: h / 2, vx: 0, vy: 0, sp: 0.03 + (i % 5) * 0.012, ang: i }));
    sw.forEach((p) => {
      const tx = px + Math.cos(s.t * 2 + p.ang) * 24, ty = py + Math.sin(s.t * 2 + p.ang) * 24;
      p.vx = (p.vx + (tx - p.x) * p.sp) * 0.82; p.vy = (p.vy + (ty - p.y) * p.sp) * 0.82;
      p.x += p.vx; p.y += p.vy;
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.72); ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Anillo Repulsor', 'CAMPO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const cols = 10, rows = 10;
    for (let y = 1; y < rows; y++) for (let x = 1; x < cols; x++) {
      const bx = (x / cols) * w, by = (y / rows) * h, d = dist(bx, by, px, py), rad = w * 0.28;
      let ox = 0, oy = 0;
      if (d < rad && s.act > 0.35) { const f = (rad - d) * 0.6; ox = ((bx - px) / (d + 1)) * f; oy = ((by - py) / (d + 1)) * f; }
      ctx.fillStyle = rgba(pal.ink, 0.45); ctx.beginPath(); ctx.arc(bx + ox, by + oy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Pozo de Gravedad', 'GRAV', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const gs = initArr(s, 'gv', 26, () => ({ x: Math.random() * w, y: Math.random() * h }));
    gs.forEach((p) => {
      const dx = px - p.x, dy = py - p.y, d = Math.hypot(dx, dy);
      p.x += (dx / (d + 8)) * (1.2 + s.press * 2); p.y += (dy / (d + 8)) * (1.2 + s.press * 2);
      if (d < 8) { p.x = Math.random() * w; p.y = Math.random() * h; }
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.6); ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Espiral de Partículas', 'ESPIRAL', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    for (let i = 0; i < 36; i++) {
      const a = i * 0.42 + s.t * 2, r = i * (w * 0.009) * (0.6 + s.act * 0.3);
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 1 - i / 38);
      ctx.beginPath(); ctx.arc(px + Math.cos(a) * r, py + Math.sin(a) * r, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Lluvia Digital', 'CÓDIGO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const cols = 14, dr = initArr(s, 'mat', cols, () => Math.random() * h);
    ctx.font = '11px monospace';
    dr.forEach((y, i) => {
      const x = (i + 0.5) * (w / cols);
      dr[i] = (y + (Math.abs(x - px) < 40 ? 4.2 : 1.8)) % (h + 20);
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, Math.abs(x - px) < 40 ? 0.85 : 0.28);
      ctx.fillText(String.fromCharCode(65 + ((i + Math.floor(s.t * 5)) % 26)), x, dr[i]);
    });
  }],
  ['Duna de Arena', 'ARENA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sd = initArr(s, 'sd', 55, () => ({ x: Math.random(), y: Math.random(), bx: 0, by: 0 }));
    sd.forEach((p) => {
      if (!p.bx) { p.bx = p.x; p.by = p.y; }
      const x = p.x * w, y = p.y * h, d = dist(x, y, px, py);
      if (d < w * 0.25 && s.act > 0.4) { p.x += ((x - px) / (d + 10)) * 0.015; p.y += ((y - py) / (d + 10)) * 0.015; }
      p.x += (p.bx - p.x) * 0.03; p.y += (p.by - p.y) * 0.03;
      ctx.fillStyle = rgba(pal.ink, 0.55); ctx.fillRect(p.x * w, p.y * h, 2, 2);
    });
  }],
  ['Átomo 3D', 'ÁTOMO', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const rx = w * 0.22, ry = w * 0.08;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(px, py); ctx.rotate((i * Math.PI) / 3 + s.t * 0.4);
      ctx.strokeStyle = rgba(pal.ink, 0.36); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.stroke();
      const ea = s.t * (2.2 + i * 0.5);
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.85);
      ctx.beginPath(); ctx.arc(Math.cos(ea) * rx, Math.sin(ea) * ry, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }],
  ['Telaraña Dinámica', 'TRAMA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const anc = [[0, 0], [w / 2, 0], [w, 0], [w, h / 2], [w, h], [w / 2, h], [0, h], [0, h / 2]];
    ctx.strokeStyle = rgba(pal.ink, 0.34); ctx.lineWidth = 1;
    anc.forEach(([ax, ay]) => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(px, py); ctx.stroke(); });
    for (let r = 0.25; r <= 0.75; r += 0.25) {
      ctx.beginPath();
      anc.forEach(([ax, ay], i) => { const x = px + (ax - px) * r, y = py + (ay - py) * r; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); });
      ctx.closePath(); ctx.stroke();
    }
  }],

  // 46-60: TELAS, LÍNEAS, ONDAS Y REJILLAS
  ['Tela Ondulante', 'TELA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let i = 0; i < 16; i++) {
      const by = ((i + 0.5) / 16) * h; ctx.beginPath();
      for (let x = 0; x <= w; x += 14) {
        const dx = x - px, dy = by - py, d2 = dx * dx + dy * dy;
        const p = Math.exp(-d2 / (w * w * 0.07)) * (s.hover || s.pressed ? 34 : 9);
        const y = by + Math.sin(x * 0.03 + s.t * 1.5 + i * 0.4) * 6 + (dy / (Math.sqrt(d2) + 20)) * p;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i % 2 ? rgba(pal.ink, 0.18) : rgba(pal.hi, 0.42); ctx.lineWidth = 1.2; ctx.stroke();
    }
  }],
  ['Ondas de Puntos', 'PUNTOS', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const step = 18;
    for (let y = step * 0.6; y < h; y += step) for (let x = step * 0.6; x < w; x += step) {
      const dx = x - px, dy = y - py, d2 = dx * dx + dy * dy, wv = Math.exp(-d2 / (w * w * 0.05)) * s.act;
      const d = Math.sqrt(d2) + 14;
      ctx.fillStyle = rgba(pal.ink, 0.16 + clamp(wv * 0.6, 0, 0.7));
      ctx.beginPath(); ctx.arc(x + (dx / d) * wv * 9, y + (dy / d) * wv * 9, 1.3 + wv * 2.8, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Brújula Magnética', 'IMÁN', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const step = 22; ctx.lineCap = 'round';
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) {
      const ang = Math.atan2(py - y, px - x), len = 5 + Math.max(0, 1 - dist(x, y, px, py) / (w * 0.5)) * 8;
      ctx.strokeStyle = rgba(pal.ink, 0.38); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * len * 0.5, y - Math.sin(ang) * len * 0.5); ctx.lineTo(x + Math.cos(ang) * len * 0.5, y + Math.sin(ang) * len * 0.5); ctx.stroke();
    }
  }],
  ['Cuerdas Vibrantes', 'NOTA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let i = 1; i <= 9; i++) {
      const y0 = (i / 10) * h, d = Math.abs(py - y0), amp = Math.max(0, 1 - d / 36) * 18 * s.act;
      ctx.beginPath(); ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(px, y0 + Math.sin(s.t * 18 + i) * amp, w, y0);
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.25 + amp * 0.03); ctx.lineWidth = 1.4; ctx.stroke();
    }
  }],
  ['Rejilla Elástica', 'MALLA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const n = 9, pt = (ix, iy) => {
      const x = (ix / n) * w, y = (iy / n) * h, d = dist(x, y, px, py), f = Math.exp(-(d * d) / (w * w * 0.06)) * 22 * s.act;
      return [x + ((x - px) / (d + 12)) * f, y + ((y - py) / (d + 12)) * f];
    };
    ctx.strokeStyle = rgba(pal.ink, 0.24); ctx.lineWidth = 1;
    for (let y = 0; y <= n; y++) { ctx.beginPath(); for (let x = 0; x <= n; x++) { const [px1, py1] = pt(x, y); if (x === 0) ctx.moveTo(px1, py1); else ctx.lineTo(px1, py1); } ctx.stroke(); }
    for (let x = 0; x <= n; x++) { ctx.beginPath(); for (let y = 0; y <= n; y++) { const [px1, py1] = pt(x, y); if (y === 0) ctx.moveTo(px1, py1); else ctx.lineTo(px1, py1); } ctx.stroke(); }
  }],
  ['Curvas Topográficas', 'MAPA', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    for (let i = 1; i <= 7; i++) {
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.2; a += 0.25) {
        const r = i * (w * 0.065) + Math.sin(a * 3 + s.t + i) * 7 + Math.cos(a * 2 - s.t) * 4;
        const x = px + Math.cos(a) * r, y = py + Math.sin(a) * r * 0.78;
        if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(pal.ink, 0.28 - i * 0.025); ctx.lineWidth = 1.2; ctx.stroke();
    }
  }],
  ['Espiral Hipnótica', 'VÓRTEX', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 12; a += 0.22) {
      const r = a * (w * 0.012);
      const x = px + Math.cos(a - s.t * 3) * r, y = py + Math.sin(a - s.t * 3) * r;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.34); ctx.lineWidth = 1.3; ctx.stroke();
  }],
  ['Efecto Moiré', 'MOIRÉ', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    ctx.strokeStyle = rgba(pal.ink, 0.22); ctx.lineWidth = 1;
    for (let r = 12; r < w; r += 12) { ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, Math.PI * 2); ctx.stroke(); }
    ctx.strokeStyle = rgba(pal.hi, 0.34);
    for (let r = 12; r < w; r += 12) { ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke(); }
  }],
  ['Laberinto Truchet', 'TRAZO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sz = 28; ctx.strokeStyle = rgba(pal.ink, 0.3); ctx.lineWidth = 1.6;
    for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
      const flip = dist(x + sz / 2, y + sz / 2, px, py) < w * 0.25 && s.act > 0.4;
      ctx.beginPath();
      if (((x / sz + y / sz) % 2 === 0) !== flip) { ctx.arc(x, y, sz / 2, 0, Math.PI / 2); ctx.moveTo(x + sz, y + sz / 2); ctx.arc(x + sz, y + sz, sz / 2, Math.PI, Math.PI * 1.5); }
      else { ctx.arc(x + sz, y, sz / 2, Math.PI / 2, Math.PI); ctx.moveTo(x, y + sz / 2); ctx.arc(x, y + sz, sz / 2, -Math.PI / 2, 0); }
      ctx.stroke();
    }
  }],
  ['Ecualizador Audio', 'RITMO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const n = 16, bw = w / n;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * bw, f = Math.exp(-Math.pow((cx - px) / (w * 0.25), 2)) * s.act;
      const bh = 10 + f * (h - py) * 0.65 + Math.abs(Math.sin(s.t * 4 + i * 0.6)) * 16;
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.3 + f * 0.4);
      ctx.fillRect(cx - bw * 0.28, h - bh, bw * 0.56, bh);
    }
  }],
  ['Osciloscopio', 'ONDA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const env = Math.exp(-Math.pow((x - px) / (w * 0.32), 2)) * s.act;
        const y = h / 2 + Math.sin(x * (0.04 + k * 0.02) + s.t * (4 + k)) * (8 + env * 34);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.45 - k * 0.1); ctx.lineWidth = 1.6; ctx.stroke();
    }
  }],
  ['Cortina de Flecos', 'FLECO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let x = 14; x < w; x += 14) {
      const d = Math.abs(x - px), push = Math.exp(-(d * d) / 1800) * (px > x ? -24 : 24) * s.act;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + push, py, x + push * 0.5, h * 0.78);
      ctx.strokeStyle = rgba(pal.ink, 0.28); ctx.lineWidth = 1.4; ctx.stroke();
    }
  }],
  ['Malla Triangular', 'POLY', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sz = 44;
    for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
      const d = dist(x + sz / 2, y + sz / 2, px, py), lit = Math.max(0, 1 - d / (w * 0.42)) * s.act;
      ctx.strokeStyle = rgba(pal.ink, 0.14 + lit * 0.3); ctx.fillStyle = rgba(pal.hi, lit * 0.24);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sz, y); ctx.lineTo(x + sz / 2, y + sz); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }],
  ['Diana Pulsante', 'DIANA', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    for (let i = 1; i <= 6; i++) {
      const r = ((i * 22 + s.t * 24) % (w * 0.5));
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, (1 - r / (w * 0.5)) * 0.5); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
    }
  }],
  ['Retícula Precisión', 'MIRA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.35); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, h); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
    ctx.save(); ctx.translate(px, py); ctx.rotate(s.t);
    ctx.strokeRect(-18, -18, 36, 36); ctx.restore();
  }],

  // 61-75: GEOMETRÍA, MOSAICOS Y 3D
  ['Panal Hexagonal', 'PANAL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const r = 20, dx = r * 1.5, dy = r * Math.sqrt(3);
    for (let col = 0; col * dx < w + r; col++) for (let row = 0; row * dy < h + r; row++) {
      const cx = col * dx, cy = row * dy + (col % 2 ? dy / 2 : 0), lit = Math.max(0, 1 - dist(cx, cy, px, py) / (w * 0.35)) * s.act;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; const x = cx + Math.cos(a) * r * (0.85 + lit * 0.2), y = cy + Math.sin(a) * r * (0.85 + lit * 0.2); if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.closePath(); ctx.strokeStyle = rgba(pal.ink, 0.14 + lit * 0.45); ctx.fillStyle = rgba(pal.hi, lit * 0.28); ctx.fill(); ctx.stroke();
    }
  }],
  ['Mosaico Vivo', 'PIXEL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sz = 22;
    for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
      const lit = Math.max(0, 1 - dist(x + sz / 2, y + sz / 2, px, py) / (w * 0.32)) * s.act;
      if (lit < 0.05) continue;
      ctx.fillStyle = rgba(pal.hi, lit * 0.4);
      const pad = (1 - lit) * sz * 0.4;
      ctx.fillRect(x + pad, y + pad, sz - pad * 2, sz - pad * 2);
    }
  }],
  ['Cubos 3D', 'CUBOS', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sp = 36;
    for (let y = sp; y < h; y += sp) for (let x = sp; x < w; x += sp) {
      const lit = Math.max(0, 1 - dist(x, y, px, py) / (w * 0.35)) * s.act, lift = lit * 12;
      ctx.strokeStyle = rgba(pal.ink, 0.24 + lit * 0.4); ctx.fillStyle = rgba(pal.hi, lit * 0.32);
      ctx.fillRect(x - 8, y - 8 - lift, 16, 16); ctx.strokeRect(x - 8, y - 8 - lift, 16, 16);
    }
  }],
  ['Caleidoscopio', 'KALEI', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ang = Math.atan2(py - h / 2, px - w / 2), d = dist(px, py, w / 2, h / 2) * 0.65;
    for (let i = 0; i < 6; i++) {
      const a = ang + (i * Math.PI) / 3;
      const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d;
      ctx.fillStyle = rgba(pal.hi, 0.45); ctx.strokeStyle = rgba(pal.ink, 0.4);
      ctx.beginPath(); ctx.arc(x, y, 10 + s.press * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }],
  ['Campo de Rombos', 'ROMBO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sp = 28;
    for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) {
      const a = Math.atan2(py - y, px - x), lit = Math.max(0, 1 - dist(x, y, px, py) / (w * 0.35)) * s.act;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = rgba(pal.ink, 0.2 + lit * 0.5);
      ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(0, 4); ctx.lineTo(-7, 0); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }],
  ['Esfera 3D Puntos', 'ESFERA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const R = w * 0.28, ry = s.t + (px / w - 0.5) * 3, rx = (py / h - 0.5) * 2;
    for (let i = 0; i < 60; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 60), th = Math.PI * (1 + Math.sqrt(5)) * i + ry;
      const x = R * Math.sin(phi) * Math.cos(th), y = R * Math.cos(phi), z = R * Math.sin(phi) * Math.sin(th);
      const y2 = y * Math.cos(rx) - z * Math.sin(rx), z2 = y * Math.sin(rx) + z * Math.cos(rx);
      const sc = (z2 + R * 1.6) / (R * 2.6);
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, clamp(sc * 0.85, 0.15, 0.9));
      ctx.beginPath(); ctx.arc(w / 2 + x, h / 2 + y2, 1.5 + sc * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Túnel 3D', 'TÚNEL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let i = 0; i < 8; i++) {
      const p = ((i / 8 + s.t * 0.25) % 1), sz = p * w * 0.9;
      const cx = w / 2 + (px - w / 2) * (1 - p), cy = h / 2 + (py - h / 2) * (1 - p);
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, (1 - p) * 0.45); ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - sz / 2, cy - sz / 2, sz, sz);
    }
  }],
  ['Origami Flotante', 'ORIGAMI', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ts = initArr(s, 'og', 14, (i) => ({ x: Math.random(), y: Math.random(), r: 10 + Math.random() * 12, a: i }));
    ts.forEach((t) => {
      t.a += 0.015; let x = t.x * w, y = t.y * h, d = dist(x, y, px, py);
      if (d < w * 0.3 && s.act > 0.4) { x += ((x - px) / (d + 8)) * 16; y += ((y - py) / (d + 8)) * 16; }
      ctx.save(); ctx.translate(x, y); ctx.rotate(t.a);
      ctx.fillStyle = rgba(pal.hi, 0.45); ctx.strokeStyle = rgba(pal.ink, 0.35);
      ctx.beginPath(); ctx.moveTo(0, -t.r); ctx.lineTo(t.r * 0.86, t.r * 0.5); ctx.lineTo(-t.r * 0.86, t.r * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    });
  }],
  ['Vitral Luminoso', 'VITRAL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const pts = initArr(s, 'vt', 10, () => [Math.random() * w, Math.random() * h]);
    pts.forEach(([x, y]) => {
      const lit = Math.max(0, 1 - dist(x, y, px, py) / (w * 0.4)) * s.act;
      ctx.strokeStyle = rgba(pal.ink, 0.25); ctx.fillStyle = rgba(pal.hi, lit * 0.35);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.lineTo(w - x, h - y); ctx.closePath(); ctx.fill(); ctx.stroke();
    });
  }],
  ['Engranajes', 'MOTOR', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const gs = [[w * 0.34, h * 0.42, 32, 1], [w * 0.63, h * 0.56, 26, -1.2]];
    gs.forEach(([gx, gy, r, dir]) => {
      const sp = 1 + Math.max(0, 1 - dist(gx, gy, px, py) / (w * 0.5)) * 2 * s.act;
      ctx.save(); ctx.translate(gx, gy); ctx.rotate(s.t * dir * sp);
      ctx.strokeStyle = rgba(pal.ink, 0.35); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2); ctx.stroke();
      for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.fillStyle = rgba(pal.ink, 0.3); ctx.fillRect(-3, -r, 6, r * 0.35); }
      ctx.restore();
    });
  }],
  ['Flechas Seguidoras', 'RUMBO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sp = 28;
    for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) {
      const a = Math.atan2(py - y, px - x);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.fillStyle = rgba(pal.ink, 0.34);
      ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }],
  ['Efecto Dominó', 'DOMINÓ', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const n = 11;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * w, y = h * 0.65, d = Math.abs(x - px);
      const tilt = d < w * 0.3 && s.act > 0.4 ? ((x - px) / (w * 0.3)) * 1.1 : 0;
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
      ctx.fillStyle = rgba(pal.ink, 0.38); ctx.fillRect(-3, -24, 6, 28); ctx.restore();
    }
  }],
  ['Mandala Vivo', 'MANDALA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const r = w * 0.25 + dist(px, py, w / 2, h / 2) * 0.18;
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(s.t * 0.4 + px * 0.005);
    ctx.strokeStyle = rgba(pal.ink, 0.28); ctx.lineWidth = 1.2;
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.ellipse(r * 0.45, 0, r * 0.45, r * 0.14, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.restore();
  }],
  ['Espirógrafo', 'TRAZAR', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const k = 3 + Math.round((px / w) * 4), R = w * 0.24;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 4; a += 0.08) {
      const x = w / 2 + Math.cos(a) * R * 0.6 + Math.cos(a * k + s.t) * R * 0.35;
      const y = h / 2 + Math.sin(a) * R * 0.6 + Math.sin(a * k + s.t) * R * 0.35;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.36); ctx.lineWidth = 1.2; ctx.stroke();
  }],
  ['Tablero Curvo', 'AJEDREZ', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    const sz = 28;
    for (let y = 0; y < h; y += sz) for (let x = 0; x < w; x += sz) {
      if (((x / sz + y / sz) % 2) === 0) continue;
      const lit = Math.max(0, 1 - dist(x + sz / 2, y + sz / 2, px, py) / (w * 0.35)) * s.act;
      ctx.fillStyle = rgba(pal.ink, 0.06 + lit * 0.14);
      ctx.fillRect(x + lit * 4, y + lit * 4, sz - lit * 8, sz - lit * 8);
    }
    drawWord(s);
  }],

  // 76-90: TIPOGRAFÍA CINÉTICA Y ARTE
  ['Letras Magnéticas', 'MAGNET', (s) => {
    const { w, px, py } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py), f = Math.max(0, 1 - d / (w * 0.36)) * s.act;
      return { ox: ((cx - px) / (d + 12)) * f * 18, oy: ((cy - py) / (d + 12)) * f * 20, sc: 1 + f * 0.28, glow: f * 0.6 };
    }, 1.2);
  }],
  ['Texto Líquido', 'FLUIDO', (s) => {
    const { w, px, py } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py), f = Math.max(0, 1 - d / (w * 0.4)) * s.act;
      return { oy: Math.sin(s.t * 4 + i * 0.8) * (4 + f * 16), rot: Math.cos(s.t * 3 + i) * f * 0.15 };
    });
  }],
  ['Glitch RGB', 'GLITCH', (s) => {
    const { px, py, w } = s;
    const f = (s.hover || s.pressed ? 1 : 0.25) + s.press;
    const shift = Math.sin(s.t * 24) * 4 * f;
    drawWord(s, () => ({ ox: -shift, color: 'rgba(235,60,100,0.45)' }));
    drawWord(s, () => ({ ox: shift, color: 'rgba(60,200,235,0.45)' }));
    drawWord(s);
  }],
  ['Eco Fantasma', 'ECO', (s) => {
    const { w, h, px, py } = s;
    const dx = (px - w / 2) * 0.16 * s.act, dy = (py - h / 2) * 0.16 * s.act;
    for (let k = 3; k >= 1; k--) drawWord(s, () => ({ ox: dx * k, oy: dy * k }), 0.22 / k);
    drawWord(s);
  }],
  ['Texto 3D Inclinado', 'TITÁN', (s) => {
    const { w, h, px, py } = s;
    const sx = 1 - Math.abs(px / w - 0.5) * 0.35 * s.act, rot = (px / w - 0.5) * 0.2 * s.act;
    drawWord(s, () => ({ sx, rot, oy: (py / h - 0.5) * 14 * s.act }));
  }],
  ['Texto Partido', 'CORTE', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    const split = (px / w - 0.5) * 26 * s.act;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h * 0.45); ctx.clip();
    drawWord(s, () => ({ ox: split })); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, h * 0.45, w, h); ctx.clip();
    drawWord(s, () => ({ ox: -split })); ctx.restore();
    ctx.strokeStyle = rgba(pal.hi, 0.5 * s.act); ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(w, py); ctx.stroke();
  }],
  ['Lluvia de Letras', 'LETRAS', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const ls = initArr(s, 'll', 18, (i) => ({ x: Math.random(), y: Math.random(), c: 'YANIS5D'[i % 7], sp: 0.002 + Math.random() * 0.002 }));
    ctx.font = '12px "Cormorant Garamond", serif';
    ls.forEach((l) => {
      l.y = (l.y + l.sp) % 1; const x = l.x * w, y = l.y * h, near = dist(x, y, px, py) < 55;
      ctx.fillStyle = rgba(pal.ink, near ? 0.85 : 0.28); ctx.fillText(l.c, x, y);
    });
  }],
  ['Texto Revelado', 'OCULTO', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s, null, 0.18);
    const r = w * (s.hover || s.pressed ? 0.28 : 0.16);
    ctx.save(); ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.clip();
    drawWord(s, null, 2.2); ctx.restore();
    ctx.strokeStyle = rgba(pal.hi, 0.5); ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
  }],
  ['Rebote de Letras', 'SALTO', (s) => {
    const { w, px, py } = s;
    drawWord(s, (i, cx, cy) => {
      const d = dist(cx, cy, px, py), f = Math.max(0, 1 - d / (w * 0.3)) * s.act;
      return { oy: -Math.abs(Math.sin(s.t * 5 + i)) * f * 24, sy: 1 + f * 0.25 };
    });
  }],
  ['Pincelada Dorada', 'ORO', (s) => {
    const { ctx, px, py } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.pts.push({ x: px, y: py, a: 1 }); if (s.pts.length > 28) s.pts.shift(); }
    s.pts.forEach((p) => (p.a *= 0.94)); s.pts = s.pts.filter((p) => p.a > 0.04);
    ctx.lineCap = 'round';
    for (let i = 1; i < s.pts.length; i++) {
      ctx.strokeStyle = `rgba(214, 164, 74, ${s.pts[i].a * 0.75})`; ctx.lineWidth = s.pts[i].a * 10;
      ctx.beginPath(); ctx.moveTo(s.pts[i - 1].x, s.pts[i - 1].y); ctx.lineTo(s.pts[i].x, s.pts[i].y); ctx.stroke();
    }
  }],
  ['Pintura Espejo', 'ESPEJO', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.pts.push({ x: px, y: py, a: 1 }); if (s.pts.length > 24) s.pts.shift(); }
    s.pts.forEach((p) => (p.a *= 0.94)); s.pts = s.pts.filter((p) => p.a > 0.04);
    s.pts.forEach((p) => {
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, p.a * 0.55);
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.arc(w - p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    });
  }],
  ['Tiza Pastel', 'SUAVE', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { for (let k = 0; k < 4; k++) s.trail.push({ x: px + (Math.random() - 0.5) * 14, y: py + (Math.random() - 0.5) * 14, a: 0.6 }); if (s.trail.length > 50) s.trail.splice(0, 4); }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.a *= 0.95; if (p.a < 0.03) { s.trail.splice(i, 1); continue; }
      ctx.fillStyle = rgba(pal.hi, p.a * 0.65); ctx.fillRect(p.x, p.y, 3, 3);
    }
  }],
  ['Sello Floral', 'FLORES', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if ((s.moved || s.pressed) && s.t - (s.lf || 0) > 0.14) { s.trail.push({ x: px, y: py, a: 0.85, r: 8 }); s.lf = s.t; if (s.trail.length > 14) s.trail.shift(); }
    for (let i = s.trail.length - 1; i >= 0; i--) {
      const p = s.trail[i]; p.a *= 0.96; if (p.a < 0.04) { s.trail.splice(i, 1); continue; }
      ctx.fillStyle = rgba(pal.hi, p.a * 0.6);
      for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * p.r, p.y + Math.sin(a) * p.r, 4, 0, Math.PI * 2); ctx.fill(); }
    }
  }],
  ['Cinta Caligráfica', 'CINTA', (s) => {
    const { ctx, px, py, pal } = s;
    drawWord(s);
    if (s.moved || s.pressed) { s.pts.push({ x: px, y: py, a: 1 }); if (s.pts.length > 22) s.pts.shift(); }
    s.pts.forEach((p) => (p.a *= 0.95)); s.pts = s.pts.filter((p) => p.a > 0.05);
    for (let i = 1; i < s.pts.length; i++) {
      ctx.strokeStyle = rgba(pal.ink, s.pts[i].a * 0.45); ctx.lineWidth = Math.sin((i / s.pts.length) * Math.PI) * 14;
      ctx.beginPath(); ctx.moveTo(s.pts[i - 1].x, s.pts[i - 1].y); ctx.lineTo(s.pts[i].x, s.pts[i].y); ctx.stroke();
    }
  }],
  ['Trama Halftone', 'TRAMA', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sp = 18;
    for (let y = sp / 2; y < h; y += sp) for (let x = sp / 2; x < w; x += sp) {
      const r = (1 - clamp(dist(x, y, px, py) / (w * 0.5), 0, 1)) * 6.5 * s.act + 0.8;
      ctx.fillStyle = rgba(pal.ink, 0.3); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  }],

  // 91-100: ESPECIALES, NATURALEZA Y CÓSMICOS
  ['Viaje Hiperespacio', 'ESPACIO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const st = initArr(s, 'hs', 32, () => ({ a: Math.random() * Math.PI * 2, d: 4 + Math.random() * 80, sp: 1.5 + Math.random() * 2.5 }));
    st.forEach((p) => {
      p.d += p.sp * (1 + s.press * 2); if (p.d > w * 0.7) p.d = 4;
      const x1 = px + Math.cos(p.a) * p.d, y1 = py + Math.sin(p.a) * p.d;
      const x2 = px + Math.cos(p.a) * (p.d + 10), y2 = py + Math.sin(p.a) * (p.d + 10);
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, p.d / (w * 0.7)); ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    });
  }],
  ['Portal Luminoso', 'PORTAL', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const r = w * (0.18 + s.press * 0.06);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + s.t * 3;
      ctx.strokeStyle = rgba(pal.hi, 0.55); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py, r, a, a + 0.25); ctx.stroke();
    }
  }],
  ['Hélice ADN', 'ADN', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const amp = 24 + (px / w - 0.5) * 20 * s.act;
    for (let y = 20; y < h - 20; y += 16) {
      const x1 = w / 2 + Math.sin(y * 0.04 + s.t * 2) * amp, x2 = w / 2 - Math.sin(y * 0.04 + s.t * 2) * amp;
      ctx.strokeStyle = rgba(pal.ink, 0.28); ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.65); ctx.beginPath(); ctx.arc(x1, y, 2.5, 0, Math.PI * 2); ctx.arc(x2, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Pulso Cardíaco', 'LATIDO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    ctx.beginPath();
    for (let x = 0; x <= w; x += 4) {
      const d = x - px, spike = Math.exp(-(d * d) / 160) * Math.sin(d * 0.35) * 34 * s.act;
      const y = py * 0.4 + h * 0.3 + spike;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.65); ctx.lineWidth = 1.8; ctx.stroke();
  }],
  ['Pétalos de Cerezo', 'SAKURA', (s) => {
    const { ctx, w, h, px, py } = s;
    drawWord(s);
    const sk = initArr(s, 'sk', 18, () => ({ x: Math.random(), y: Math.random(), sp: 0.0016 + Math.random() * 0.0018, ph: Math.random() * 6 }));
    sk.forEach((p) => {
      p.y = (p.y + p.sp) % 1.05; let x = p.x * w + Math.sin(s.t + p.ph) * 12, y = p.y * h;
      if (s.act > 0.4 && dist(x, y, px, py) < w * 0.3) x += (x > px ? 14 : -14);
      ctx.save(); ctx.translate(x, y); ctx.rotate(s.t + p.ph);
      ctx.fillStyle = 'rgba(236, 152, 174, 0.7)'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    });
  }],
  ['Circuito Eléctrico', 'CHIP', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const sp = 36; ctx.strokeStyle = rgba(pal.ink, 0.25); ctx.lineWidth = 1.2;
    for (let y = sp; y < h; y += sp) for (let x = sp; x < w; x += sp) {
      const near = dist(x, y, px, py) < w * 0.32 && s.act > 0.4;
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, near ? 0.85 : 0.25);
      ctx.beginPath(); ctx.arc(x, y, near ? 3 : 1.8, 0, Math.PI * 2); ctx.fill();
      if (near) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, y); ctx.lineTo(px, py); ctx.stroke(); }
    }
  }],
  ['Reflejo en Agua', 'REFLEJO', (s) => {
    const { ctx, w, h, py, pal } = s;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h * 0.56); ctx.clip(); drawWord(s); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, h * 0.56, w, h); ctx.clip();
    ctx.translate(0, h * 1.12); ctx.scale(1, -0.8); drawWord(s, (i, cx) => ({ ox: Math.sin(s.t * 4 + i) * (2 + s.act * 4) }), 0.55); ctx.restore();
    ctx.strokeStyle = rgba(pal.hi, 0.45); ctx.beginPath(); ctx.moveTo(0, h * 0.56 + (py - h / 2) * 0.05); ctx.lineTo(w, h * 0.56); ctx.stroke();
  }],
  ['Péndulos en Onda', 'PÉNDULO', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    for (let i = 1; i <= 10; i++) {
      const x = (i / 11) * w, len = 45 + i * 7 + (py / h - 0.5) * 18 * s.act;
      const bx = x + Math.sin(s.t * (1.2 + i * 0.12)) * 16;
      ctx.strokeStyle = rgba(pal.ink, 0.24); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(bx, len); ctx.stroke();
      ctx.fillStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.7); ctx.beginPath(); ctx.arc(bx, len, 4, 0, Math.PI * 2); ctx.fill();
    }
  }],
  ['Fragmentos 3D', 'CRISTAL', (s) => {
    const { ctx, w, h, px, py, pal } = s;
    drawWord(s);
    const fr = initArr(s, 'fr', 12, (i) => ({ x: Math.random(), y: Math.random(), a: i }));
    fr.forEach((f) => {
      f.a += 0.012 + s.press * 0.03;
      const x = f.x * w + (px - w / 2) * 0.1 * s.act, y = f.y * h + (py - h / 2) * 0.1 * s.act;
      ctx.save(); ctx.translate(x, y); ctx.rotate(f.a);
      ctx.fillStyle = rgba(pal.hi, 0.36); ctx.strokeStyle = rgba(pal.ink, 0.4);
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(10, 4); ctx.lineTo(-6, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    });
  }],
  ['Supernova', 'NOVA', (s) => {
    const { ctx, w, px, py, pal } = s;
    drawWord(s);
    const rays = 18;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + s.t * 0.7, len = w * (0.16 + Math.sin(s.t * 3 + i) * 0.06) * (0.6 + s.act * 0.5);
      ctx.strokeStyle = rgba(pal.dark ? pal.hi : pal.ink, 0.48); ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); ctx.stroke();
    }
  }],
];

export function initEffectsLab() {
  const grid = document.getElementById('effectsLabGrid');
  if (!grid) return () => {};

  grid.innerHTML = EFFECTS.map(([name, word], idx) => {
    const pal = PALETTES[idx % PALETTES.length];
    const num = String(idx + 1).padStart(2, '0');
    return `
      <article class="effect-tile ${pal.dark ? 'effect-tile--dark' : ''}">
        <canvas class="effect-tile__canvas"></canvas>
        <div class="effect-tile__meta">
          <span class="effect-tile__num">${num}</span>
          <div>
            <h3 class="effect-tile__name">${name}</h3>
            <p class="effect-tile__sub">Efecto #${num}</p>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const tiles = [...grid.querySelectorAll('.effect-tile')];
  const items = tiles.map((tile, i) => {
    const [, word, drawFn] = EFFECTS[i];
    const pal = PALETTES[i % PALETTES.length];
    const canvas = tile.querySelector('canvas');
    const s = {
      tile, canvas, ctx: canvas.getContext('2d'), pal, word, drawFn,
      w: 240, h: 240, visible: false, sized: false,
      hover: false, pressed: false, press: 0, act: 0.25,
      tx: 0.5, ty: 0.5, mx: 0.5, my: 0.5, vx: 0, vy: 0, px: 120, py: 120,
      t: Math.random() * 10, trail: [], rips: [], pts: [], moved: false,
    };

    const size = () => {
      const r = tile.getBoundingClientRect();
      s.w = Math.max(150, Math.round(r.width));
      s.h = Math.max(150, Math.round(r.height));
      canvas.width = Math.round(s.w * dpr);
      canvas.height = Math.round(s.h * dpr);
      s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      s.sized = true;
    };
    s.size = size;

    const point = (cx, cy) => {
      const r = tile.getBoundingClientRect();
      const nx = clamp((cx - r.left) / r.width, 0, 1);
      const ny = clamp((cy - r.top) / r.height, 0, 1);
      s.vx = nx - s.tx; s.vy = ny - s.ty;
      s.tx = nx; s.ty = ny; s.hover = true; s.moved = true;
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
    { threshold: 0.01, rootMargin: '100px' }
  );
  items.forEach((it) => io.observe(it.tile));

  const onResize = () => items.forEach((it) => it.sized && it.size());
  window.addEventListener('resize', onResize);

  const render = (s) => {
    s.t += 0.017;
    s.mx += (s.tx - s.mx) * (s.pressed ? 0.22 : 0.14);
    s.my += (s.ty - s.my) * (s.pressed ? 0.22 : 0.14);
    s.press += ((s.pressed ? 1 : 0) - s.press) * 0.12;
    s.act = s.hover || s.pressed ? 1 + s.press * 0.6 : 0.24;
    s.px = s.mx * s.w;
    s.py = s.my * s.h;
    s.ctx.clearRect(0, 0, s.w, s.h);
    drawBg(s);
    s.drawFn(s);
    s.moved = false;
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
