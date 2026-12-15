// Shared drawing helpers for the postcard painters in scenes.js.
// Everything is plain canvas 2D; the seeded rng keeps decorative detail
// identical between the two panels of a pair. The finish helpers at the
// bottom (vignette, grain, sparkle) are applied by every painter so the
// four postcards share one printed-postcard feel.

export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circ(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.stroke();
}

export function txt(c, s, x, y, size, fill, align = 'center', weight = 700, family = '"Segoe UI", system-ui, sans-serif') {
  c.font = `${weight} ${size}px ${family}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(s, x, y);
}

export function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
}

export function glow(c, x, y, r, colour) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

// A five-point star centred on (x, y).
export function star(c, x, y, r, fill, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

// A simple leaf: two quadratic curves meeting at the tip.
export function leaf(c, x, y, len, ang, fill) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.5, -len * 0.32, len, 0);
  c.quadraticCurveTo(len * 0.5, len * 0.32, 0, 0);
  c.fillStyle = fill;
  c.fill();
  line(c, 2, 0, len - 3, 0, 'rgba(0,0,0,0.18)', 1.4);
  // Side veins so big leaves read as foliage, not flat teardrops.
  for (const f of [0.3, 0.52, 0.74]) {
    line(c, len * f, 0, len * (f + 0.16), -len * 0.17, 'rgba(0,0,0,0.13)', 1.1);
    line(c, len * f, 0, len * (f + 0.16), len * 0.17, 'rgba(255,255,255,0.14)', 1.1);
  }
  c.restore();
}

// A hanging paper lantern with ribs and a tassel.
export function lantern(c, x, y, r, body, rib = 'rgba(0,0,0,0.22)') {
  glow(c, x, y, r * 2.6, 'rgba(255,190,90,0.20)');
  ell(c, x, y, r, r * 0.82, body);
  c.save();
  c.beginPath();
  c.ellipse(x, y, r, r * 0.82, 0, 0, Math.PI * 2);
  c.clip();
  c.strokeStyle = rib;
  c.lineWidth = 1.4;
  for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(f) * r + 1, r * 0.82, 0, 0, Math.PI * 2);
    c.stroke();
  }
  ell(c, x - r * 0.35, y - r * 0.35, r * 0.34, r * 0.2, 'rgba(255,255,255,0.35)', -0.6);
  // Warm core where the flame sits, and a soft shade along the belly.
  ell(c, x, y + r * 0.08, r * 0.42, r * 0.34, 'rgba(255,244,200,0.4)');
  ell(c, x, y + r * 0.62, r * 0.8, r * 0.3, 'rgba(0,0,0,0.13)');
  c.restore();
  rr(c, x - r * 0.34, y - r * 0.95, r * 0.68, 5, 2);
  c.fillStyle = '#5b3a1e';
  c.fill();
  line(c, x, y + r * 0.82, x, y + r * 1.25, '#d9a441', 2.4);
  circ(c, x, y + r * 1.3, 3, '#d9a441');
}

// A pine tree: trunk plus layered, slightly drooping boughs.
export function pine(c, x, y, h, dark, light, snow = false) {
  const w = h * 0.42;
  c.fillStyle = '#4a3220';
  c.fillRect(x - h * 0.035, y - h * 0.16, h * 0.07, h * 0.16);
  for (let i = 0; i < 4; i++) {
    const ty = y - h * (0.12 + i * 0.22);
    const tw = w * (1 - i * 0.2);
    poly(c, [[x - tw / 2, ty], [x + tw / 2, ty], [x, ty - h * 0.34]], i % 2 ? light : dark);
    // Drooping branch strokes along each tier's lower edge.
    c.strokeStyle = 'rgba(0,0,0,0.22)';
    c.lineWidth = Math.max(1.4, h * 0.014);
    c.lineCap = 'round';
    for (let j = -2; j <= 2; j++) {
      if (!j) continue;
      c.beginPath();
      c.moveTo(x + j * tw * 0.16, ty - h * 0.1);
      c.quadraticCurveTo(x + j * tw * 0.22, ty - h * 0.03, x + j * tw * 0.24, ty + h * 0.015);
      c.stroke();
    }
    if (snow) {
      poly(c, [[x - tw * 0.22, ty - h * 0.2], [x + tw * 0.22, ty - h * 0.2], [x, ty - h * 0.34]], 'rgba(240,248,255,0.9)');
    }
  }
}

// A cloud made of overlapping puffs, flat-bottomed, with a shaded belly
// and a lit top so it sits in the sky instead of floating on it.
export function cloud(c, x, y, s, fill) {
  ell(c, x, y + 6 * s, 44 * s, 13 * s, 'rgba(120,110,150,0.18)');
  ell(c, x, y, 46 * s, 17 * s, fill);
  ell(c, x - 30 * s, y + 5 * s, 30 * s, 13 * s, fill);
  ell(c, x + 32 * s, y + 5 * s, 32 * s, 14 * s, fill);
  ell(c, x + 2 * s, y - 12 * s, 30 * s, 16 * s, fill);
  ell(c, x - 6 * s, y - 16 * s, 20 * s, 9 * s, 'rgba(255,255,255,0.5)');
}

// Soft printed-postcard vignette: darkens the panel corners a touch so
// the eye settles in the middle where the hunt happens.
export function vignette(c, w, h, strength = 0.16) {
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.78);
  g.addColorStop(0, 'rgba(10,6,24,0)');
  g.addColorStop(1, `rgba(10,6,24,${strength})`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

// Seeded paper grain: a few hundred near-invisible specks, identical on
// both panels because the caller passes the scene's fixed-seed rng.
export function grain(c, R, w, h, n = 260) {
  for (let i = 0; i < n; i++) {
    const x = R() * w, y = R() * h;
    circ(c, x, y, 0.9 + R() * 0.9, R() > 0.5 ? 'rgba(255,252,240,0.05)' : 'rgba(20,14,40,0.05)');
  }
}

// A four-point glint (water sparkle, snow glint, glass shine).
export function sparkle(c, x, y, r, colour = 'rgba(255,255,255,0.85)') {
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y);
  c.quadraticCurveTo(x, y, x, y - r);
  c.fillStyle = colour;
  c.fill();
}

// A soft contact shadow under a foreground prop.
export function groundShadow(c, x, y, rx, ry = rx * 0.22, alpha = 0.28) {
  ell(c, x, y, rx, ry, `rgba(16,12,32,${alpha})`);
}
