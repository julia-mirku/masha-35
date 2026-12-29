'use strict';
/* Рисование: всё векторное, без картинок */
const W = 400; let H = 760;
const cv = document.getElementById('c');
let g = cv.getContext('2d', { alpha: false });
const TAU = Math.PI * 2, INK = '#1b2450';
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function seeded(s) { const f = () => { f.id = 0; return (s = (s * 16807) % 2147483647) / 2147483647; }; f.id = s; return f; }
/* Сложные рисунки рисуются один раз и дальше берутся готовыми, чтобы не тормозило на планшете */
const BANK = {}; let CHIM = null;
function stamp(key, x, y, l, t, w, h, f) {
  let c = BANK[key];
  if (!c) { c = BANK[key] = document.createElement('canvas'); c.width = Math.ceil(w * 2.5); c.height = Math.ceil(h * 2.5); const keep = g; g = c.getContext('2d'); g.scale(2.5, 2.5); g.translate(l, t); f(); relight(-l, -t, w, h, 1); g = keep; }
  g.drawImage(c, x - l, y - t, w, h);
}

function rr(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function box(x, y, w, h, r, fill, stroke, lw) {
  rr(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
}
function circ(x, y, r, fill, stroke, lw) {
  g.beginPath(); g.arc(x, y, r, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
}
function ell(x, y, a, b, fill, stroke, lw) {
  g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
}
function poly(p, fill, stroke, lw) {
  g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.stroke(); }
}
function line(p, stroke, lw) {
  g.beginPath(); for (let i = 0; i < p.length; i += 2) i ? g.lineTo(p[i], p[i + 1]) : g.moveTo(p[0], p[1]);
  g.strokeStyle = stroke; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
}
function txt(s, x, y, size, fill, o) {
  o = o || {};
  g.font = (o.w || 800) + ' ' + size + 'px Man,system-ui,sans-serif';
  g.textAlign = o.a || 'center'; g.textBaseline = 'middle';
  if (o.s) { g.strokeStyle = o.s; g.lineWidth = o.lw || 5; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = fill; g.fillText(s, x, y);
}
function vgrad(y0, y1, ...cs) {
  const q = g.createLinearGradient(0, y0, 0, y1);
  cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q;
}
function at(x, y, s, f, rot) { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (s !== 1) g.scale(s, s); f(); g.restore(); }

/* Маша: начало координат у ступней, рост около 66 */
const HAIR = '#c98f4e', HAIR2 = '#a87038', ROOT = '#5b3d2c', TIP = '#e3b46c', SKIN = '#ffdac6', COAT = '#84284c', COAT2 = '#651c39';
function masha(x, y, s, o) {
  o = o || {}; if (o.shadow !== false) ell(x, y, 15 * s, 4.4 * s, '#1b24504d');
  const q = Object.assign({}, o, { shadow: false }); lit(x, y, s, 42, 88, 84, 98, () => masha0(0, 0, 1, q));
  if (!o.back && !o.home && !o.shadow0) { const u = ((o.t || 0) * .45) % 1; g.globalAlpha = (1 - u) * .3; circ(x + (o.flip ? -1 : 1) * (9 + u * 13) * s, y - (39 + u * 9) * s, (2 + u * 5) * s, '#fff'); g.globalAlpha = 1; }
}
function masha0(x, y, s, o) {
  o = o || {}; const t = o.t || 0, pose = o.pose || 'stand';
  const walk = pose === 'walk', sw = walk ? Math.sin(t * 11) : 0;
  const bob = walk ? Math.abs(Math.cos(t * 11)) * 2 : Math.sin(t * 2.4) * .6;
  g.save(); g.translate(x, y); g.scale(s * (o.flip ? -1 : 1), s); if (o.rot) g.rotate(o.rot);
  g.lineCap = 'round';
  const hg = vgrad(-66, -18, ROOT, '#8a5d38', HAIR, TIP, TIP), hg2 = vgrad(-62, -10, ROOT, '#7d5433', HAIR2, HAIR, HAIR);
  const top = o.home ? '#2c3a6e' : COAT;
  if (o.shadow !== false) ell(0, 0, 14, 4, '#1b245033');
  // ноги
  const leg = (lx, k) => {
    const up = Math.max(0, k) * 5;
    line([lx, -15, lx + k * 4, -4 - up], '#39427a', 6);
    box(lx + k * 4 - 4, -7 - up, 10, 7, 3, '#fff', INK, 1.3);
  };
  if (pose === 'jump') { leg(-5, .9); leg(5, -.9); }
  else if (pose !== 'sit') { leg(-5, sw); leg(5, -sw); }
  g.translate(0, -bob);
  // волосы сзади
  const hs = walk ? sw * 1.5 : Math.sin(t * 1.7);
  g.beginPath(); g.moveTo(-17, -46); g.bezierCurveTo(-22, -30, -20 + hs, -20, -15 + hs, -13);
  g.quadraticCurveTo(0, -8, 15 + hs, -13); g.bezierCurveTo(20 + hs, -20, 22, -30, 17, -46); g.closePath();
  g.fillStyle = hg2; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  // пальто или футболка
  g.beginPath(); g.moveTo(-9, -34); g.lineTo(-14, -12); g.quadraticCurveTo(0, -8, 14, -12); g.lineTo(9, -34); g.closePath();
  g.fillStyle = top; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
  if (o.home) poly([-5.500, -35, 5.500, -35, 0, -25], SKIN); else { line([0, -28, 0, -11], COAT2, 1.4); for (const by of [-23, -17]) { circ(3.2, by, 1.4, '#ffdc7a', INK, .7); } g.beginPath(); g.moveTo(-14, -13.500); g.quadraticCurveTo(0, -9.500, 14, -13.500); g.strokeStyle = INK; g.lineWidth = 5.400; g.stroke(); g.strokeStyle = '#fff4ee'; g.lineWidth = 3.200; g.stroke(); poly([-8, -20, -4, -20.500, -4, -17.500, -8, -17], '#651c39'); }
  // руки
  const arm = (sx, dx, dy) => { line([sx, -31, sx + dx, -31 + dy], INK, 8); line([sx, -31, sx + dx, -31 + dy], top, 5.2); circ(sx + dx, -31 + dy, 3, o.home ? SKIN : '#fff', INK, 1.2); };
  if (pose === 'cheer') { const a = Math.sin(t * 9) * 2; arm(-9, -9, -13 + a); arm(9, 9, -13 - a); }
  else if (pose === 'hold') { arm(-9, 3, 12); arm(9, -3, 12); }
  else if (pose === 'jump') { arm(-9, -9, -6); arm(9, 9, -6); }
  else { arm(-9, -4 + sw * 4, 13); arm(9, 4 - sw * 4, 13); }
  // голова
  if (o.back) {
    circ(0, -47, 17, ROOT, INK, 1.6);
    g.beginPath(); g.moveTo(-16, -46); g.lineTo(-13 + hs, -17); g.quadraticCurveTo(0, -12, 13 + hs, -17); g.lineTo(16, -46); g.closePath(); g.fillStyle = hg; g.fill();
    line([-5, -40, -4 + hs, -20], HAIR2, 1.4); line([5, -40, 4 + hs, -20], HAIR2, 1.4);
  } else {
    circ(0, -46, 15.5, SKIN, INK, 1.6);
    // шарф
    if (!o.home) { box(-10, -35, 20, 6.5, 3, '#ffcf4a', INK, 1.4); box(4, -31, 6, 11, 2, '#ffcf4a', INK, 1.4); }
    else { g.beginPath(); g.arc(0, -33, 5, .3, Math.PI - .3); g.strokeStyle = '#e8b93c'; g.lineWidth = 1; g.stroke(); }
    const bl = (t % 3.7) < .12;
    if (bl || o.happy) { for (const e of [-6, 6]) { g.beginPath(); g.arc(e, -44, 3, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke(); } }
    else for (const e of [-6, 6]) {
      ell(e, -45, 3.7, 4.5, '#fff'); ell(e, -44.7, 3, 3.9, vgrad(-48.6, -40.8, '#4e7a74', '#a6cfc0')); circ(e, -44.6, 1.7, '#172b29'); circ(e + 1.1, -46.2, 1.15, '#fff'); circ(e - 1, -43, .6, '#ffffffcc');
      const q = e < 0 ? -1 : 1; line(o.sad ? [e - q * 2.6, -49.6, e + q * .6, -49.2, e + q * 3.6, -46.8] : [e - q * 2.8, -48.2, e, -49.5, e + q * 2.8, -48.4, e + q * 4.6, -49.4], INK, 1.2);
    }
    ell(-9.5, -39.8, 3.2, 2.2, '#ff7f8e66'); ell(9.5, -39.8, 3.2, 2.2, '#ff7f8e66'); g.beginPath(); g.arc(.4, -42.6, 1.300, .3, 2.500); g.strokeStyle = '#e0997f'; g.lineWidth = 1; g.stroke();
    if (o.sad) { g.beginPath(); g.arc(0, -36.2, 2.8, Math.PI, 0); g.strokeStyle = '#b5434f'; g.lineWidth = 1.6; g.stroke(); }
    else { g.beginPath(); g.arc(0, -40.5, 3.2, .25, Math.PI - .25); g.strokeStyle = '#b5434f'; g.lineWidth = 1.7; g.stroke(); }
    // пряди
    g.fillStyle = hg; g.strokeStyle = INK; g.lineWidth = 1.4;
    for (const q of [-1, 1]) {
      g.beginPath(); g.moveTo(q * 1, -62); g.bezierCurveTo(q * 12, -62, q * 19, -54, q * 17.5, -40);
      g.quadraticCurveTo(q * 18 + hs, -28, q * 14 + hs, -21); g.quadraticCurveTo(q * 11, -30, q * 13.5, -42);
      g.quadraticCurveTo(q * 12, -52, q * 1, -56); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(q * 9, -57); g.quadraticCurveTo(q * 16, -48, q * 15.4, -38); g.quadraticCurveTo(q * 15.6 + hs, -30, q * 14 + hs, -25); g.strokeStyle = '#ffe3a855'; g.lineWidth = 1.6; g.stroke();
    }
  }
  if (!o.back) for (const q of [-1, 1]) line(o.sad ? [q * 3.2, -54, q * 6, -52.6, q * 9, -50.6] : [q * 3.4, -52, q * 6.4, -53, q * 9.2, -51.8], '#6b452e', 1.300);
  if (o.hat !== false) {
    g.beginPath(); g.moveTo(-16.5, -52); g.bezierCurveTo(-16, -71, 16, -71, 16.5, -52); g.closePath();
    g.fillStyle = '#ff6f9f'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
    for (const q of [-10, -5, 0, 5, 10]) { g.beginPath(); g.moveTo(q * 1.15, -55); g.quadraticCurveTo(q * 1.05, -62, q * .6, -65.500); g.strokeStyle = '#d9447a'; g.lineWidth = 1.300; g.stroke(); }
    box(-18, -56, 36, 7.5, 3.7, '#fff', INK, 1.6); for (let q = -14; q <= 14; q += 4) line([q, -54, q, -51], '#cdd8f3', 1.200); for (let q = 0; q < 8; q++) circ(Math.cos(q * TAU / 8) * 4, -69 + Math.sin(q * TAU / 8) * 4, 2.400, '#fff', INK, 1.200); circ(0, -69, 4.600, '#fff');
  } else if (o.party) {
    poly([-8, -60, 8, -60, 1, -80], '#7fd6ff', INK, 1.6); circ(1, -80, 3.2, '#ffcf4a', INK, 1.2);
  }
  g.restore();
}

/* Курьер на велосипеде */
function courier(x, y, s, t, flip) { ell(x, y + 1, 23 * s, 4.500 * s, '#1b24504d'); lit(x, y, s, 32, 62, 64, 72, () => courier0(0, 0, 1, t, flip)); glow(x + (flip ? -17 : 17) * s, y - 22 * s, 26 * s, GOLD, .5); }
function courier0(x, y, s, t, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  for (const wx of [-13, 13]) { circ(wx, -7, 7.5, '#fff', INK, 2.2); at(wx, -7, 1, () => { line([-6, 0, 6, 0], '#8a94bd', 1); line([0, -6, 0, 6], '#8a94bd', 1); }, t * 8); }
  line([-13, -7, -2, -18, 9, -18, 13, -7], '#5b2bbf', 2.6); line([9, -18, 11, -24, 15, -24], INK, 2);
  box(-22, -46, 17, 19, 4, '#ff3f86', INK, 1.6); at(-13.500, -36, 1, () => { if (flip) g.scale(-1, 1); txt('С', 0, 0, 11, '#fff'); });
  line([-3, -20, 2 + Math.sin(t * 8) * 2, -9], '#39427a', 5);
  line([-3, -22, 1, -34], INK, 12); line([-3, -22, 1, -34], '#ff3f86', 9.500); line([1, -32, 11, -25], '#ff3f86', 4.5);
  circ(3, -44, 7.5, SKIN, INK, 1.6); circ(6, -44, 1.1, INK);
  g.beginPath(); g.arc(3, -45.500, 8, Math.PI, 0); g.closePath(); g.fillStyle = '#ff3f86'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
  g.restore();
}

/* Предметы, центр в нуле, размер около 36 */
const ART = {
  gift() { box(-14, -9, 28, 23, 3, '#ff6f9f', INK, 2); box(-16, -14, 32, 9, 3, '#ff8fb5', INK, 2); g.fillStyle = '#ffcf4a'; g.fillRect(-3, -13, 6, 26); ell(-6, -18, 6, 4, '#ffcf4a', INK, 1.6); ell(6, -18, 6, 4, '#ffcf4a', INK, 1.6); },
  mandarin() { circ(0, 2, 13, '#ff9a2e', INK, 2); ell(6, -11, 7, 3.5, '#5dbb63', INK, 1.6); circ(-5, -3, 2.5, '#ffc685'); },
  tree() { poly([0, -26, 13, -6, 7, -6, 17, 12, -17, 12, -7, -6, -13, -6], '#2f9a68', INK, 2); g.fillStyle = '#9a6238'; g.fillRect(-4, 12, 8, 7); circ(-4, 0, 2.5, '#ff6f9f'); circ(5, 5, 2.5, '#ffcf4a'); circ(1, -11, 2.2, '#7fd6ff'); poly([0, -32, 2.500, -26, 0, -23, -2.500, -26], '#ffcf4a'); },
  crate() { box(-17, -15, 34, 31, 3, '#d59a5b', INK, 2); g.fillStyle = '#f1cd96'; g.fillRect(-4, -14, 8, 29); line([-15, -4, 15, -4], '#b87b40', 1.6); },
  dog() { ell(0, 4, 16, 10, '#f4efe8', INK, 2); ell(-5, 2, 6, 5, '#b67b4e'); circ(13, -7, 9, '#f4efe8', INK, 2); ell(7, -9, 3.5, 7, '#b67b4e', INK, 1.4); circ(16, -8, 1.5, INK); circ(21, -5, 2.3, INK); line([-15, 0, -21, -9], INK, 3); for (const l of [-9, -3, 5, 10]) line([l, 11, l, 17], INK, 3.4); },
  syrok() { g.save(); g.rotate(-.25); box(-17, -9, 34, 18, 4, '#3f7de0', INK, 2); g.fillStyle = '#fff'; g.fillRect(-10, -5, 20, 10); txt('СЫРОК', 0, .5, 5.6, '#3f7de0'); line([-17, -5, -20, -7], INK, 2); g.restore(); },
  champ() { box(-6, -6, 12, 25, 4, '#2c7a57', INK, 2); box(-3.500, -20, 7, 16, 2, '#ffcf4a', INK, 1.8); g.fillStyle = '#fff3c4'; g.fillRect(-5, 3, 10, 8); },
  candle() { for (const q of [-8, 0, 8]) { box(q - 2.500, -6, 5, 22, 1.5, ['#7fd6ff', '#ff8fb5', '#8ee0a8'][(q + 8) / 8], INK, 1.5); flame(q, -8, 1, 0); } },
  milk() { poly([-10, -8, 0, -18, 10, -8], '#dfeaff', INK, 2); box(-10, -8, 20, 25, 1, '#fff', INK, 2); g.fillStyle = '#4b9cf0'; g.fillRect(-9, 1, 18, 8); },
  cheese() { poly([-17, 6, 10, -13, 17, 0, 17, 13, -17, 13], '#ffcf4a', INK, 2); circ(3, 5, 3, '#e5a51f'); circ(11, 8, 2, '#e5a51f'); circ(-7, 9, 2, '#e5a51f'); },
  avocado() { g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(9, -14, 14, 0, 12, 8); g.bezierCurveTo(9, 20, -9, 20, -12, 8); g.bezierCurveTo(-14, 0, -9, -14, 0, -18); g.fillStyle = '#d8ec95'; g.fill(); g.strokeStyle = '#3d7a35'; g.lineWidth = 4; g.stroke(); circ(0, 7, 6, '#8a5530'); },
  coffee() { poly([-10, -10, 10, -10, 7, 17, -7, 17], '#fff', INK, 2); box(-12, -15, 24, 6, 2, '#6b4226', INK, 1.8); poly([-9, -2, 9, -2, 8, 8, -8, 8], '#c78d5b'); },
  brick() { box(-17, -9, 34, 19, 2, '#c8553d', INK, 2); line([-15, 0, 15, 0], '#93392a', 1.5); line([0, -8, 0, 0], '#93392a', 1.5); line([-8, 0, -8, 9], '#93392a', 1.5); line([8, 0, 8, 9], '#93392a', 1.5); },
  dill() { for (const q of [-9, -4, 0, 4, 9]) { line([0, 16, q, -12], '#2f9a4c', 2.4); circ(q, -13, 3.4, '#55c46c'); circ(q * .7, -4, 2.6, '#55c46c'); } box(-4, 6, 8, 5, 1, '#ff6f9f', INK, 1.4); },
  sock() { g.beginPath(); g.moveTo(-8, -17); g.lineTo(5, -17); g.lineTo(5, 3); g.lineTo(14, 8); g.quadraticCurveTo(17, 17, 6, 16); g.lineTo(-5, 12); g.quadraticCurveTo(-9, 9, -8, 3); g.closePath(); g.fillStyle = '#9b7be0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line([-6, -10, 4, -10], '#fff', 3); },
  feed() { box(-13, -15, 26, 32, 4, '#59c0a8', INK, 2); txt('КОРМ', 0, -6, 7, '#fff'); circ(0, 7, 5, '#fff'); poly([-5, 5, -4, -1, 0, 3], '#fff'); poly([5, 5, 4, -1, 0, 3], '#fff'); circ(-2, 7, 1, INK); circ(2, 7, 1, INK); },
  weight() { box(-9, -3, 18, 6, 1, '#fff', INK, 1.8); box(-18, -11, 10, 22, 3, '#ff7a4d', INK, 2); box(8, -11, 10, 22, 3, '#ff7a4d', INK, 2); }
};
const NAMES = { syrok: 'сырок', mandarin: 'мандарин', champ: 'шампанское', candle: 'свечки', milk: 'молоко', cheese: 'сыр', avocado: 'авокадо', coffee: 'кофе', brick: 'кирпич', dill: 'укроп', sock: 'носок', feed: 'корм', weight: 'гантеля' };
function item(k, x, y, s, rot) { at(x, y, s || 1, () => stamp('it' + k, 0, 0, 28, 36, 56, 60, () => { ART[k](); g.globalCompositeOperation = 'source-atop'; ell(-6, -9, 8, 5, '#ffffff40'); g.globalCompositeOperation = 'source-over'; }), rot); }

function flame(x, y, s, t) {
  const w = Math.sin(t * 13 + x) * 1.3;
  at(x, y, s, () => {
    g.beginPath(); g.moveTo(w, -11); g.quadraticCurveTo(5.5, -3, 0, 1); g.quadraticCurveTo(-5.5, -3, w, -11); g.fillStyle = '#ff9a2e'; g.fill();
    ell(0, -2.300, 1.7, 2.8, '#fff2b0');
  });
}
function duck(x, y, s, t, flip) { ell(x, y + 1, 14 * s, 3 * s, '#1b245040'); lit(x, y, s, 30, 34, 60, 40, () => duck0(0, 0, 1, t, flip)); }
function duck0(x, y, s, t, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  const b = Math.sin(t * 9) * 1.5;
  line([-3, -4, -4 - b, 0], '#f0a020', 3); line([4, -4, 4 + b, 0], '#f0a020', 3);
  ell(0, -11, 14, 8.5, '#a9835f', INK, 2); poly([-13, -14, -20, -19, -12, -8], '#8b6848', INK, 1.6); ell(-1, -11, 7, 4.5, '#8b6848');
  circ(11, -22, 7, '#2f8f63', INK, 2); poly([17, -23, 25, -20, 17, -18], '#f5b52e', INK, 1.5); circ(13, -23.500, 1.4, '#fff');
  g.restore();
}
function gull(x, y, s, t, flip, food) { lit(x, y, s, 42, 32, 84, 58, () => gull0(0, 0, 1, t, flip, food)); }
function gull0(x, y, s, t, flip, food) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  const f = Math.sin(t * 9) * 8;
  poly([-2, -2, -14, -12 - f, -26, -5 - f, -10, 4], '#eef3ff', INK, 1.8); poly([4, -2, 12, -14 - f, 25, -8 - f, 10, 4], '#c7d3ee', INK, 1.8);
  ell(0, 2, 13, 6.5, '#fff', INK, 1.8); circ(12, -3, 5.5, '#fff', INK, 1.8); poly([16, -4, 24, -1, 16, 1], '#ffb52e', INK, 1.3); circ(13, -4, 1.1, INK);
  if (food) at(24, 5, 1, () => { box(-5, -6, 10, 18, 5, '#f0d2a0', INK, 1.5); g.fillStyle = '#5dbb63'; g.fillRect(-4, -6, 8, 3); g.fillStyle = '#fff'; g.fillRect(-4.500, 3, 9, 8); }, .3);
  g.restore();
}
function heart(x, y, s, on) {
  at(x, y, s, () => {
    g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-15, -3, -7, -13, 0, -5); g.bezierCurveTo(7, -13, 15, -3, 0, 8);
    g.fillStyle = on ? '#ff4f7f' : '#ffffff55'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  });
}
function cakePiece(x, y, s, on) {
  const p = g.globalAlpha; if (!on) g.globalAlpha = p * .33;
  const z = s > 2 ? 5 : 1.5; at(x, y, s / z, () => stamp('piece' + z, 0, 0, 18 * z, 22 * z, 36 * z, 38 * z, () => { g.scale(z, z); poly([-14, 2, 9, -9, 15, 2, 15, 13, -14, 13], '#f7d49d', INK, 2); poly([-14, 2, 9, -9, 15, 2], '#fffdf6', INK, 2); box(-13, 6, 27, 3, 0, '#ffcf4a'); g.beginPath(); g.moveTo(5, -3); g.bezierCurveTo(-4, -8, -1, -17, 5, -15); g.bezierCurveTo(12, -17, 14, -8, 5, -3); g.fillStyle = '#ee2f45'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.600; g.stroke(); poly([5, -14, 0, -17, 4, -18, 6, -20, 7, -17, 10, -17], '#5dbb4e'); }));
  g.globalAlpha = p;
}
/* Дом Петербурга с фасадом. x,y: левый нижний угол */
const PASTEL = ['#f6cf7d', '#f2b49b', '#a9d8c0', '#f3dda6', '#b6cdee', '#eab6c3'], PANEL = ['#e9e4dc', '#dfe5ef', '#efe0cf', '#d6e2e4'];
function house(x, y, w, h, d, col, R, o) {
  if (R.id) { const id = R.id; stamp(['h', w, h, d, col, id, o ? 1 : 0].join(), x, y, 12, h + d + 14, w + 28, h + d + 26, () => { const q = seeded(id); q(); house0(0, 0, w, h, d, col, q, o); }); return; }
  house0(x, y, w, h, d, col, R, o);
}
function car(x, y, c, dir, t) {
  ell(x, y + 1, 25, 4.500, '#1b24504d');
  stamp('car' + c + dir, x, y, 28, 26, 56, 32, () => { g.scale(dir, 1); g.beginPath(); g.moveTo(-23, -4); g.lineTo(-22, -11); g.quadraticCurveTo(-13, -13, -10, -20); g.lineTo(7, -20); g.quadraticCurveTo(12, -13, 21, -11); g.lineTo(23, -4); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.800; g.stroke(); poly([-8, -12, -6.500, -17.500, -1, -17.500, -1, -12], '#d9f1ff', INK, 1.200); poly([1, -12, 1, -17.500, 5.500, -17.500, 9, -12], '#d9f1ff', INK, 1.200); for (const w of [-13, 13]) { circ(w, -3, 5, '#2a2f55', INK, 1.500); circ(w, -3, 2, '#c9d3ee'); } box(-10, -23, 17, 3.500, 1.600, '#fff'); circ(21, -8, 1.900, '#fff6c8'); circ(-22, -8, 1.600, '#ff5a6e'); });
  glow(x + dir * 38, y - 5, 30, GOLD, .5); glow(x - dir * 23, y - 8, 9, '255,70,90', .7);
}
function lamp(x, y) { line([x, y, x, y - 30], '#2d3566', 2.600); line([x - 5, y - 30, x + 5, y - 30], '#2d3566', 2.200); circ(x, y - 33, 3.500, '#fff0b8', INK, 1.200); ell(x, y, 5, 1.800, '#2d356655'); glow(x, y - 33, 20, GOLD, .9); at(x, y + 3, 1, () => { g.scale(1, .42); glow(0, 0, 58, WARM, .5); }); }
function house0(x, y, w, h, d, col, R, o) {
  o = o || {}; const pan = o.panel;
  g.globalAlpha = .28; poly([x + w, y - h * .55, x + w + 14, y - h * .35, x + w + 14, y + 6, x + 8, y + 6, x, y], '#2b2f78'); g.globalAlpha = 1;
  // крыша со снегом
  box(x, y - h - d, w, d + 6, 4, vgrad(y - h - d, y - h, '#ffffff', '#cfdcf8'), INK, 1.8);
  g.fillStyle = '#b9c9ef'; for (let i = 0; i < 3; i++) ell(x + w * (.22 + i * .28), y - h - d * .45 + i % 2 * 4, w * .1, 2.4, '#b9c9ef99');
  if (R() > .3) { if (CHIM) CHIM.push([x + w * .2 + 5, y - h - d - 11]); box(x + w * .2, y - h - d - 7, 10, 15, 1, '#b9685c', INK, 1.5); box(x + w * .2 - 1.5, y - h - d - 10, 13, 5, 2, '#fff', INK, 1.3); }
  // фасад
  box(x, y - h, w, h, 2, col, INK, 1.8); g.save(); g.beginPath(); g.rect(x + 1, y - h, w - 2, h - 1); g.clip();
  g.fillStyle = vgrad(y - h, y, 'rgba(255,255,255,.24)', 'rgba(255,255,255,0)', 'rgba(70,40,120,.24)'); g.fillRect(x, y - h, w, h);
  if (pan) { for (let i = 1; i * 34 < w; i++) line([x + i * 34, y - h, x + i * 34, y], '#4a4a8a26', 1.4); }
  else { g.fillStyle = '#ffffff66'; g.fillRect(x, y - h, 4, h); g.fillRect(x + w - 5, y - h, 4, h); g.fillStyle = '#fff9'; g.fillRect(x, y - h * .46, w, 2.4); g.fillStyle = '#6b507a55'; g.fillRect(x, y - 6, w, 6); }
  g.restore();
  const cols = Math.max(2, Math.round(w / 17)), rows = Math.max(1, Math.round((h - 12) / 16)), cw = (w - 8) / cols;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + 4 + cw * c + cw / 2 - 4, wy = y - h + 8 + r * ((h - 12) / rows);
    if (r === rows - 1 && c === (cols >> 1)) { glow(wx + 4, y - 9, 17, WARM, .7); box(wx - 1.5, y - 14, 11, 14, pan ? 1 : 5, '#7a4132', INK, 1.3); circ(wx + 6.5, y - 6, .9, '#ffd873'); box(wx - 3.500, y - 17, 15, 3.4, 1.4, '#fff', INK, 1); continue; }
    const on = R() > .4, tone = R();
    if (on) glow(wx + 4, wy + 5, 11, WARM, .38);
    box(wx - .8, wy - .8, 9.6, 11, pan ? 1 : 3.4, pan ? '#ffffffd0' : '#fffdf2');
    box(wx, wy, 8, 9.500, pan ? .6 : 2.800, on ? vgrad(wy, wy + 9.5, tone > .8 ? '#ffb7c9' : '#fff1ae', tone > .8 ? '#ff8fae' : '#ffb63f') : vgrad(wy, wy + 9.5, '#6d84c8', '#3f4f96'));
    if (!on) line([wx + 1.8, wy + 6, wx + 4.500, wy + 2], '#ffffff66', 1); else if (tone < .16) { circ(wx + 4, wy + 5.500, 1.700, '#7a4a35'); g.fillStyle = '#7a4a35'; g.fillRect(wx + 2, wy + 7, 4, 2.500); }
    line([wx + 4, wy, wx + 4, wy + 9.5], '#6a5a8a80', .9);
    g.fillStyle = '#fff'; g.fillRect(wx - 1.4, wy + 9.2, 10.8, 1.700);
    if (pan && c % 3 === 1 && r % 2 === 0 && r < rows - 1) { box(wx - 3, wy + 6.4, 14, 6, 1, ['#8fb7e8', '#f0a7a0', '#a6d8b6'][(c + r) % 3], INK, 1); }
  }
  // карниз, сосульки, огоньки
  box(x - 2.500, y - h - 2.500, w + 5, 6, 2.6, '#fff', INK, 1.3); for (let i = 5; i < w - 4; i += 7 + R() * 9) poly([x + i, y - h + 3, x + i + 3.4, y - h + 3, x + i + 1.7, y - h + 6 + R() * 6], '#dff2ff');
  if (R() > .5) for (let i = 6; i < w - 3; i += 8) { const cc = (i / 8 | 0) % 4; glow(x + i, y - h + 6, 6, [GOLD, PINK, CYAN, '120,240,160'][cc], .7); circ(x + i, y - h + 6, 1.4, ['#ffe9a8', '#ff9cc0', '#b4f1ff', '#b8f5c8'][cc]); }
}
function pine(x, y, s, big) { if (g.canvas !== cv) return pine0(x, y, s, big); stamp('p' + s + !!big, x, y, 20 * s, 56 * s, 40 * s, 64 * s, () => pine0(0, 0, s, big)); }
function pine0(x, y, s, big) {
  at(x, y, s, () => {
    ell(0, 1, 11, 3.5, '#5a6da533'); g.fillStyle = '#8b5a3a'; g.fillRect(-2.500, -7, 5, 8);
    const pg = vgrad(-40, -4, '#4fb58c', '#1f6e5c'); poly([0, -23, 14, -5, 7, -7, 0, -4, -7, -7, -14, -5], pg, INK, 1.5); poly([0, -32, 12, -14, 6, -16, 0, -13, -6, -16, -12, -14], pg, INK, 1.5); poly([0, -40, 9, -24, 4, -26, 0, -23, -4, -26, -9, -24], pg, INK, 1.5);
    poly([0, -40, 5, -31, 0, -33, -5, -31], '#fff'); poly([-8, -17, -12, -14, -4, -14], '#fff'); poly([9, -10, 14, -5, 4, -5], '#fff');
    if (big) { for (const q of [[-5, -10, PINK], [4, -18, GOLD], [1, -28, CYAN], [7, -8, PINK], [0, -41, GOLD]]) glow(q[0], q[1], q[1] < -40 ? 12 : 7, q[2], .8); poly([0, -46, 1.500, -42.500, 5, -42, 2.300, -39.700, 3.200, -36, 0, -38, -3.200, -36, -2.300, -39.700, -5, -42, -1.500, -42.500], '#ffe27a', INK, 1); circ(-5, -10, 2, '#ff6f9f'); circ(4, -18, 2, '#ffcf4a'); circ(1, -28, 1.7, '#7fd6ff'); circ(7, -8, 2, '#ff6f9f'); }
  });
}
function spas(x, y, s) {
  at(x, y, s, () => {
    box(-32, -44, 64, 44, 2, '#d9785c', INK, 2); for (let i = -24; i <= 24; i += 16) { g.beginPath(); g.moveTo(i - 5, -8); g.lineTo(i - 5, -24); g.arc(i, -24, 5, Math.PI, 0); g.lineTo(i + 5, -8); g.closePath(); g.fillStyle = '#ffe7b8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); }
    const on = (dx, h, w, c, d) => { box(dx - w * .55, -h, w * 1.1, h - 42, 1, '#f3c39a', INK, 1.6); g.beginPath(); g.moveTo(dx - w * .55, -h); g.bezierCurveTo(dx - w * 1.5, -h - w, dx - w * .2, -h - w * 1.5, dx, -h - w * 2.3); g.bezierCurveTo(dx + w * .2, -h - w * 1.5, dx + w * 1.5, -h - w, dx + w * .55, -h); g.closePath(); g.strokeStyle = INK; g.lineWidth = 3.600; g.stroke(); g.fillStyle = c; g.fill(); g.save(); g.clip(); for (let q = -4; q < 5; q++) line([dx + q * 6 - 12, -h, dx + q * 6 + 12, -h - w * 2.3], d, 2.4); g.restore(); line([dx, -h - w * 2.3, dx, -h - w * 2.3 - 7], INK, 1.6); };
    on(-22, 56, 11, '#3f8fd6', '#fff'); on(22, 56, 11, '#4bb487', '#ffe08a'); on(0, 74, 15, '#ffcf4a', '#e0554f');
  });
}
/* Лахта Центр */
function lakhta(x, y, s, lit) { stamp('l' + s + !!lit, x, y, 54 * s, 222 * s, 108 * s, 234 * s, () => lakhta0(0, 0, s, lit)); glow(x, y - 214 * s, 26 * s, '255,120,140', .35 + .35 * Math.sin(performance.now() / 420)); glow(x, y - 60 * s, 90 * s, CYAN, .13); }
function lakhta0(x, y, s, lit) {
  at(x, y, s, () => {
    ell(0, 0, 34, 7, '#5a6da533');
    g.beginPath(); g.moveTo(-22, 0); g.bezierCurveTo(-24, -70, -10, -150, 0, -215); g.bezierCurveTo(10, -150, 24, -70, 22, 0); g.closePath();
    const q = g.createLinearGradient(-22, 0, 22, 0); q.addColorStop(0, '#6d8fd0'); q.addColorStop(.45, '#c9e2ff'); q.addColorStop(1, '#5b78bd');
    g.fillStyle = q; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    g.save(); g.clip();
    for (let i = 0; i < 24; i++) line([-24, -i * 9, 24, -i * 9 - 8], lit ? '#ffe9a088' : '#ffffff55', 1.3);
    g.restore();
    line([-8, 0, -9, -70, 0, -205], '#ffffff88', 1.6); line([9, 0, 10, -70, 1, -205], '#1b245044', 1.6);
    box(-46, -17, 92, 17, 5, '#a9c5ee', INK, 1.8); for (let i = -40; i < 40; i += 9) box(i, -12, 5, 7, 1, '#ffe08a');
  });
}
function isaac(x, y, s) { stamp('i' + s, x, y, 52 * s, 120 * s, 104 * s, 126 * s, () => isaac0(0, 0, s)); }
function isaac0(x, y, s) {
  at(x, y, s, () => {
    box(-46, -34, 92, 34, 2, '#d8cbb8', INK, 2); poly([-26, -34, 26, -34, 0, -50], '#c9baa3', INK, 2);
    for (let i = -20; i <= 20; i += 10) box(i - 2.500, -32, 5, 32, 1, '#b36f5c', INK, 1);
    box(-17, -66, 34, 20, 2, '#d8cbb8', INK, 2); for (let i = -12; i <= 12; i += 8) line([i, -63, i, -49], '#b36f5c', 3);
    g.beginPath(); g.moveTo(-19, -66); g.bezierCurveTo(-19, -100, 19, -100, 19, -66); g.closePath(); g.fillStyle = '#ffc93e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    line([-8, -70, -5, -87], '#fff0b5', 2.500); box(-4, -102, 8, 12, 2, '#ffc93e', INK, 1.6); line([0, -102, 0, -114], INK, 2);
  });
}
function admiral(x, y, s) {
  at(x, y, s, () => {
    box(-62, -26, 124, 26, 2, '#ffd36b', INK, 2); for (let i = -54; i < 54; i += 13) if (Math.abs(i + 4) > 16) box(i, -20, 7, 10, 1, '#fff', INK, 1);
    box(-17, -46, 34, 46, 2, '#ffe09a', INK, 2); g.beginPath(); g.arc(0, 0, 9, Math.PI, 0); g.fillStyle = '#7a4a35'; g.fill();
    box(-11, -62, 22, 16, 1, '#fff', INK, 1.8); poly([-9, -62, 9, -62, 0, -124], '#ffc93e', INK, 1.8); poly([-6, -124, 7, -124, 3, -130, -2, -130], '#ffc93e', INK, 1.2);
  });
}
