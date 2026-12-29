'use strict';
/* Мини-игры. Каждая: init, update(dt), draw(), down/move/up/key */
let S = null;                       // текущее состояние мини-игры
const keys = {};
const steer = (x, dt, v) => clamp(x + ((keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0)) * v * dt, 40, W - 40);

/* после неудачи следующая попытка легче: медленнее и на сердечко больше */
const tries = () => save.got[cur] ? 0 : Math.min(3, (save.fail || {})[cur] || 0), ease = () => 1 - tries() * .09;
function base(extra) {
  return Object.assign({ t: 0, score: 0, lives: 3 + (save.bonus ? 1 : 0) + tries(), inv: 0, fx: [], shake: 0, end: 0 }, extra);
}
function pop(x, y, s, col) { S.fx.push({ x, y, s, col: col || '#fff', t: 0 }); }
function burst(x, y, cols, n) { for (let i = 0; i < (n || 12); i++) S.fx.push({ p: 1, x, y, vx: rnd(-150, 150), vy: rnd(-220, 40), c: pick(cols), t: 0 }); }
function fxStep(dt) {
  S.t += dt; S.inv = Math.max(0, S.inv - dt); S.shake = Math.max(0, S.shake - dt);
  for (const f of S.fx) { f.t += dt; if (f.p) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 420 * dt; } }
  S.fx = S.fx.filter(f => f.t < .9);
  if (S.end) { S.end += dt; if (S.end > 1.1) finish(); return true; }
  return false;
}
function fxDraw() {
  for (const f of S.fx) { g.globalAlpha = clamp(1.6 - f.t * 1.8, 0, 1); f.p ? circ(f.x, f.y, 3.4, f.c) : txt(f.s, f.x, f.y - f.t * 45, 19, f.col, { s: INK, lw: 5 }); }
  g.globalAlpha = 1;
}
function hurt(x, y, word) {
  if (S.inv || S.end || S.clear) return false;
  if (S.guard) { S.guard--; S.inv = 1.3; S.run = .01; snd('jump'); pop(x, y, S.gw, '#ffcf4a'); return true; }
  S.lives--; S.inv = 1.3; S.shake = .3; snd('bad'); if (navigator.vibrate) navigator.vibrate(60);
  pop(x, y, word || 'Ой!', '#ff9fb8'); if (S.lives <= 0) S.end = .01; return true;
}
const blink = () => S.inv && !S.end && (S.t * 12 | 0) % 2;

/* подсказки прямо в игре: белый кружок под полезным, бирка с крестиком или стрелкой, палец */
function good(x, y, r) { g.globalAlpha = .93; circ(x, y, r || 27, '#fff', '#ff8fb5', 2.500); g.globalAlpha = 1; }
function tag(o, x, y) { if (!o.tag) return; const bad = o.bad && !o.sw, col = bad ? '#e0304c' : '#23a565', q = Math.sin(S.t * 8) * 2; if (bad) { line([x - 25, y - 25, x + 25, y + 25], col, 5); line([x + 25, y - 25, x - 25, y + 25], col, 5); } else circ(x, y, 32 + q, null, col, 4); g.font = '800 15px Man'; const w = g.measureText(o.tag).width + 24, sd = x > W / 2 ? -1 : 1; if (w + 46 > (sd < 0 ? x : W - x)) label(o.tag, x, y + 54, bad ? '#ffd6de' : '#d3f7e0'); else label(o.tag, x + sd * (w / 2 + 40), y, bad ? '#ffd6de' : '#d3f7e0'); }
function label(t, x, y, bg) { g.font = '800 15px Man'; const w = g.measureText(t).width + 24; x = clamp(x, w / 2 + 6, W - w / 2 - 6); box(x - w / 2, y - 16, w, 32, 12, bg || '#fffaf0', INK, 2.500); txt(t, x, y + .5, 15, INK); }
function drag(t, y, x, ly) { const q = Math.sin(S.t * 2.6) * 70; g.globalAlpha = .5; line([x - 74, y - 12, x + 74, y - 12], '#fff', 5); g.globalAlpha = 1; finger(x + q, y, 0); label(t, x, ly || y + 52, '#ffe07f'); }
const fresh = () => !save.got[cur];

const GAMES = {
  /* ---------- 1. Лифт ---------- */
  lift: {
    name: 'Лифт', goal: 1, place: 'Парадная', aim: 'Спустись с 35 этажа на первый',
    how: 'Лови подарки, облетай ёлки, коробки и гантели',
    init() { S = base({ x: W / 2, tx: W / 2, obj: [], next: fresh() ? 5.2 : .6, dist: 0, tut: fresh() ? 1 : 0, mv: 0, gw: 'Гав! Ёлка моя!' }); },
    update(dt) {
      if (fxStep(dt)) return;
      const v = Math.min(380, 175 + S.t * 4.2) * (S.ez = S.ez || ease()); S.dist += v * dt; S.prog = S.dist / (34 * 620); if (S.prog >= 1) S.win = 1;
      if (S.tut === 1 && S.t > .5) { S.tut = 2; S.obj.push({ k: 'gift', x: S.x > W / 2 ? S.x - 105 : S.x + 105, y: H + 30, vx: 0, r: 0, tag: 'Лови!' }); } if (S.tut === 2 && S.t > 2.7) { S.tut = 3; S.obj.push({ k: 'tree', bad: 1, x: S.x, y: H + 30, vx: 0, r: 0, tag: 'Облетай!' }); }
      S.tx = steer(S.tx, dt, 420); S.x += (S.tx - S.x) * Math.min(1, dt * 16);
      if ((S.next -= dt) < 0) {
        S.next = Math.max(.3, .68 - S.t * .006);
        const bad = Math.random() < Math.min(.62, .42 + S.t * .003);
        const k = bad ? pick(['tree', 'tree', 'crate', 'weight']) : !S.guard && S.t > 9 && Math.random() < .22 ? 'dog' : Math.random() < .35 ? 'gift' : 'mandarin';
        S.obj.push({ k, bad, x: rnd(38, W - 38), y: H + 30, vx: k === 'dog' ? pick([-70, 70]) : 0, r: rnd(-.2, .2) });
      }
      const cy = H * .27;
      for (const o of S.obj) {
        o.y -= v * dt; o.x += o.vx * dt; if (o.x < 30 || o.x > W - 30) { o.vx *= -1; o.x = clamp(o.x, 30, W - 30); }
        if (!o.off && Math.abs(o.x - S.x) < (o.bad ? 41 : 50) && Math.abs(o.y - cy) < (o.bad ? 48 : 56)) {
          if (o.bad) { if (hurt(S.x, cy - 60, { tree: 'Ёлка!', crate: 'Бум!', weight: 'Гантеля?!' }[o.k])) o.off = 1; }
          else { o.off = 1; const n = o.k === 'gift' ? 10 : 5; S.score += n; snd('good'); if (o.k === 'dog') { S.guard = 1; pop(S.x, cy - 60, 'Гав! Я с тобой', '#ffcf4a'); } else pop(o.x, cy - 50, '+' + n, '#ffcf4a'); }
        }
      }
      S.obj = S.obj.filter(o => !o.off && o.y > -40);
    },
    draw() {
      g.fillStyle = vgrad(0, H, '#4c5b9c', '#2b3569'); g.fillRect(0, 0, W, H);
      const fl = 620, off = S.dist % fl;
      for (let i = -1; i < H / 40 + 2; i++) { const y = i * 40 - S.dist % 40, od = (Math.floor(S.dist / 40) + i) & 1; g.fillStyle = '#1a215033'; g.fillRect(20, y, W - 40, 2.500); g.fillStyle = '#ffffff12'; g.fillRect(20, y + 2.500, W - 40, 1.500); for (let x = od ? 20 : 60; x < W - 20; x += 80) { g.fillStyle = '#1a215033'; g.fillRect(x, y, 2.500, 40); } }
      g.fillStyle = 'rgba(16,18,60,.4)'; g.fillRect(14, 0, 34, H); g.fillRect(W - 48, 0, 34, H);
      for (let i = 0; i < 3; i++) {
        const y = i * fl - off + H * .27 + 90, n = 35 - (((S.dist / fl | 0) + i) % 35 + 35) % 35;
        g.fillStyle = '#1f2858'; g.fillRect(0, y, W, 18); g.fillStyle = '#8996cf'; g.fillRect(0, y, W, 4);
        box(W / 2 - 58, y + 40, 116, 116, 14, '#ffffff14'); txt(n, W / 2, y + 92, 76, '#ffffff38'); txt('этаж', W / 2, y + 140, 15, '#ffffff66');
        for (const sx of [32, W - 84]) { box(sx, y + 190, 52, 76, 5, '#ffd873', INK, 3); box(sx + 6, y + 196, 40, 30, 3, '#ffeab4'); line([sx + 26, y + 190, sx + 26, y + 266], INK, 2.500); glow(sx + 26, y + 228, 90, WARM, .2); }
        for (const lx of [110, W - 110]) { box(lx - 13, y + 17, 26, 7, 3, '#ffe9a8', INK, 2); glow(lx, y + 30, 64, GOLD, .55); }
        garland(20, y + 22, W - 20, y + 22, 13, 13, S.t);
      }
      g.fillStyle = '#1b2450'; g.fillRect(0, 0, 14, H); g.fillRect(W - 14, 0, 14, H); line([19, 0, 19, H], '#8996cf', 3); line([W - 19, 0, W - 19, H], '#8996cf', 3);
      for (const o of S.obj) { if (!o.bad) good(o.x, o.y, 32); item(o.k, o.x, o.y, 1.25, o.k === 'dog' ? 0 : o.r + Math.sin(S.t * 3 + o.x) * .12); tag(o, o.x, o.y); }
      const cy = H * .27; glow(S.x, cy, 128, WARM, .5);
      for (let i = 0; i < 9; i++) { const y = H - ((S.t * 900 + i * 197) % (H + 120)); line([(i * 131 + 40) % (W - 60) + 30, y, (i * 131 + 40) % (W - 60) + 30, y + 34], '#ffffff1c', 2); }
      line([S.x - 12, 0, S.x - 12, cy - 50], '#c5cff5', 2.500); line([S.x + 12, 0, S.x + 12, cy - 50], '#c5cff5', 2.500);
      if (!blink()) at(S.x, cy, 1, () => {
        box(-42, -52, 84, 100, 10, vgrad(-52, 48, '#ffe7b0', '#d79a5e'), INK, 3); box(-35, -43, 70, 82, 5, vgrad(-43, 40, '#fffbe9', '#ffd79a'), INK, 2); glow(0, -36, 44, GOLD, .7); line([-30, 8, 30, 8], '#c98b4d', 3);
        masha(0, 38, 1.12, { t: S.t, pose: S.end ? 'stand' : 'cheer', sad: S.end, shadow: false }); if (S.guard) item('dog', 19, 24, .82, Math.sin(S.t * 9) * .08);
        box(-46, 40, 92, 12, 4, '#d92f6b', INK, 2.500); box(-22, -62, 44, 14, 4, INK); txt('↓', 0, -55, 12, '#ffcf4a');
      }, (S.tx - S.x) * -.0016);
      if (S.tut && S.mv < 40 && S.t < 6) drag('Веди лифт', cy + 96, W / 2);
      const fn = Math.max(1, 35 - (S.dist / fl | 0) % 35); box(W - 108, 62, 98, 34, 13, INK, '#ffcf4a', 2.500); txt(fn + ' этаж', W - 59, 79.500, 16, '#ffcf4a');
    },
    down(x) { this.move(x, 0, 1); }, move(x, y, d) { if (d) { x = clamp(x, 45, W - 45); S.mv += Math.abs(x - S.tx); S.tx = x; } }
  },

  /* ---------- 2. Лёд ---------- */
  ice: {
    name: 'Не поскользнись', goal: 1, place: 'Озеро Долгое', aim: 'Набери 1000 очков',
    how: 'Коснись, и Маша прыгнет. Второе касание в воздухе: ещё выше',
    init() { S = base({ y: 0, vy: 0, j: 0, obs: [], man: [], d: 0, nx: 520, hy: [], jumps: 0, gw: 'Кря, я пас!' }); },
    update(dt) {
      if (fxStep(dt)) return; if (S.run) S.run += dt;
      const v = Math.min(480, 205 + S.t * 5) * (S.ez = S.ez || ease()); S.v = v; S.d += v * dt; S.score += v * dt / 12; S.prog = S.score / 1000; if (S.prog >= 1) S.win = 1; S.hy.unshift([S.t, S.y]); if (S.hy.length > 60) S.hy.pop();
      S.vy += 1750 * dt; S.y += S.vy * dt; if (S.y > 0) { S.y = 0; S.vy = 0; S.j = 0; }
      S.nx -= v * dt;
      if (S.nx < W) {
        const k = S.t < 6 ? pick(['snow', 'duck']) : pick(['snow', 'duck', 'hole', S.t > 18 ? 'gull' : 'snow']);
        S.obs.push({ k, x: W + 60, vx: k === 'duck' ? 25 : k === 'gull' ? 60 : 0 });
        if (Math.random() < .75) for (let i = 0; i < 3; i++) S.man.push({ x: W + 60 + (i - 1) * 34 + (k === 'gull' ? 170 : 0), y: -(k === 'gull' ? 20 : 98 - Math.abs(i - 1) * 16) });
        S.nx = W + v * rnd(.95, 1.65);
      }
      const px = 92;
      for (const o of S.obs) {
        o.x -= (v + o.vx) * dt;
        const w = { snow: 27, duck: 21, hole: 30, gull: 24 }[o.k], dx = Math.abs(o.x - px);
        const hit = o.k === 'gull' ? dx < w + 6 && S.y < -48 : o.k === 'hole' ? dx < w - 4 && S.y > -4 : dx < w + 5 && S.y > -(o.k === 'snow' ? 22 : 25);
        if (!o.off && !o.ok && o.x < px - 34) { o.ok = 1; if (o.k === 'duck' && (S.guard || 0) < 3) { S.guard = (S.guard || 0) + 1; o.x = -99; snd('good'); pop(px + 30, G_Y() - 110, pick(['Кря! Я с тобой', 'Кря! Едем!', 'Возьми и меня']), '#ffcf4a'); } }
        if (hit && !o.off && hurt(px + 20, G_Y() - 90 + S.y, { snow: 'Сугроб!', duck: 'Кря!', hole: 'Брр!', gull: 'Чайка!' }[o.k])) o.off = 1;
      }
      for (const m of S.man) { m.x -= v * dt; if (!m.off && Math.abs(m.x - px) < 26 && Math.abs(m.y - (S.y - 32)) < 42) { m.off = 1; S.score += 5; snd('good'); pop(m.x, G_Y() + m.y, '+5', '#ffcf4a'); } }
      S.obs = S.obs.filter(o => o.x > -80); S.man = S.man.filter(m => !m.off && m.x > -30);
    },
    draw() {
      const gy = G_Y(); g.fillStyle = vgrad(0, gy, '#2f3f96', '#8a6cc0', '#ff9fae', '#ffd9a0'); g.fillRect(0, 0, W, gy); stars(S.t, 30, gy * .4); aurora(S.t, gy * .1, .34);
      glow(300, gy - 190, 170, '255,190,130', .8); circ(300, gy - 190, 36, '#fff3cf'); glow(300, gy - 190, 60, GOLD, .7);
      for (let i = 0; i < 3; i++) { const x = (((i * 210 - S.d * .02) % 620) + 620) % 620 - 110; g.globalAlpha = .5; for (const q of [[-34, 4, 15], [-10, -5, 22], [18, 0, 18], [40, 6, 12]]) ell(x + q[0], gy - 330 + i * 60 + q[1], q[2] * 1.500, q[2] * .55, '#ffe3e6'); g.globalAlpha = 1; }
      const L = (((-S.d * .05) % 640) + 640) % 640 - 120; lakhta(L, gy - 26, .95);
      const R = seeded(77);
      for (let i = 0; i < 9; i++) { const w = 62 + R() * 40, h = 60 + R() * 60, x = (((i * 88 - S.d * .16) % 792) + 792) % 792 - 130; g.globalAlpha = .92; house(x, gy - 16, w, h, 8, PANEL[i % 4], seeded(i + 5), { panel: 1 }); g.globalAlpha = 1; }
      for (let i = 0; i < 9; i++) pine((((i * 71 - S.d * .4) % 640) + 640) % 640 - 80, gy - 3, 1 + (i % 3) * .25, i % 4 === 0);
      g.fillStyle = '#fff'; g.fillRect(0, gy - 6, W, 8);
      g.fillStyle = vgrad(gy, H, '#ffe0c9', '#a9cdf5', '#4f82cf', '#3a5fb3'); g.fillRect(0, gy + 2, W, H - gy);
      at(300, gy + 60, 1, () => { g.scale(.5, 1); glow(0, 0, 130, '255,200,140', .7); });
      g.save(); g.globalAlpha = .2; g.translate(0, gy * 2 + 6); g.scale(1, -1); lakhta(L, gy - 26, .95); for (let i = 0; i < 9; i++) pine((((i * 71 - S.d * .4) % 640) + 640) % 640 - 80, gy - 3, 1 + (i % 3) * .25, i % 4 === 0); if (!blink()) masha(92, gy - 4 + S.y, 1.15, { t: S.t, pose: S.y < 0 ? 'jump' : 'walk', shadow: false, shadow0: 1 }); g.restore();
      for (let i = 0; i < 14; i++) { const x = (((i * 83 - S.d) % 580) + 580) % 580 - 90, y = gy + 26 + (i * 47 % Math.max(60, H - gy - 40)); line([x, y, x + 34 + i % 3 * 12, y - 6], '#ffffffaa', 3); }
      for (const o of S.obs) {
        if (o.k === 'snow') { g.beginPath(); g.moveTo(o.x - 34, gy + 6); g.bezierCurveTo(o.x - 28, gy - 40, o.x + 22, gy - 42, o.x + 34, gy + 6); g.closePath(); g.fillStyle = vgrad(gy - 36, gy + 6, '#fff', '#b7cdf5'); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); line([o.x + 4, gy - 24, o.x + 14, gy - 44], '#8b5a3a', 3); line([o.x + 9, gy - 35, o.x + 18, gy - 36], '#8b5a3a', 2); }
        else if (o.k === 'duck') duck(o.x, gy + 8, 1.15, S.t, true);
        else if (o.k === 'hole') { ell(o.x, gy + 13, 38, 9, '#fff', INK, 2); ell(o.x, gy + 13, 31, 6.5, '#2a5f9e'); }
        else gull(o.x, gy - 92, 1.15, S.t, true, true);
      }
      for (const m of S.man) item('mandarin', m.x, gy + m.y, .85, S.t * 2);
      if (!blink()) masha(92, gy + 10 + S.y, 1.15, { t: S.t, pose: S.y < 0 ? 'jump' : S.end ? 'stand' : 'walk', sad: S.end });
      for (let i = 0; i < (S.guard || 0); i++) { const q = S.hy.find(z => z[0] < S.t - .13 * (i + 1)); duck(62 - i * 25, gy + 11 + (q ? q[1] : 0) * .8, .8, S.t + i, false); }
      if (S.run) { duck(60 - S.run * 160, gy + 10 - Math.abs(Math.sin(S.run * 9)) * 22, .85, S.t * 2, true); if (S.run > 1) S.run = 0; }
      if (fresh() && S.jumps < 3) { const o = S.obs.find(q => q.x > 92), nr = o && o.x < 92 + (S.v || 205) * .42; if (S.y < -20 && S.j === 1) label('Ещё раз: выше', 210, gy - 150); else if (nr && !S.y) { label('Жми!', 190, gy - 130, '#ffe07f'); finger(190, gy - 90, S.t); } else if (!S.y) label('Касание: прыжок', 200, gy - 130); }
      if (!S.y && !S.end) for (let i = 0; i < 7; i++) { const u = (S.t * 3 + i / 7) % 1; g.globalAlpha = (1 - u) * .8; circ(82 - u * 46, gy + 10 - Math.sin(u * 3) * (8 + i * 2), 2.400 - u, '#fff'); } g.globalAlpha = 1;
      snowfall(S.t, 60);
    },
    down() { if (S.end) return; if (S.j < 2) { S.vy = S.j ? -560 : -640; S.y -= 1; S.j++; S.jumps++; snd('jump'); } },
    key(k) { if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') this.down(); }
  },

  /* ---------- 3. SkyNet ---------- */
  net: {
    name: 'Почини интернет', goal: 1, place: 'SkyNet', aim: 'Подключи 3 района',
    how: 'Поворачивай кабель касанием и соедини роутер со всеми домами',
    init() { S = base({ lv: 0, taps: 0 }); S.lives = 0; if (save.bonus) S.extra = 12; netLevel(); },
    update(dt) {
      if (fxStep(dt)) return;
      for (const c of S.cells) c.r += (c.rt - c.r) * Math.min(1, dt * 18);
      if (S.won) { S.won += dt; if (S.won > 1.4) netLevel(); return; }
      { const l = S.cells.filter(c => c.leaf); S.prog = (S.lv - 1 + l.filter(c => c.on).length / l.length) / 3; } if (S.say && (S.say.t += dt) > 1.6) S.say = null; S.time -= dt; if (S.time < 6 && (S.time + dt | 0) !== (S.time | 0)) snd('tick');
      if (S.time <= 0) { S.time = 0; S.end = .01; snd('bad'); pop(W / 2, H * .3, 'Звонят жильцы!', '#ff9fb8'); }
    },
    draw() {
      g.fillStyle = vgrad(0, H, '#202b63', '#3a2f7d'); g.fillRect(0, 0, W, H);
      stars(S.t, 46, H * .8); aurora(S.t, 40, .3);
      for (let i = 0; i < 6; i++) { g.globalAlpha = .55; house(i * 72 - 18, H + 6, 70, 66 + i * 31 % 44, 10, PANEL[i % 4], seeded(i + 21), { panel: 1 }); g.globalAlpha = 1; }
      const { n, m, z, ox, oy } = S;
      // полоса времени
      const p = clamp(S.time / S.max, 0, 1); box(24, oy - 58, W - 48, 18, 9, '#ffffff22', '#ffffff55', 2); if (p > .03) box(26, oy - 56, (W - 52) * p, 14, 7, p > .3 ? '#7fe0a3' : '#ff6f8f');
      txt((fresh() ? 'Район ' + S.lv + ' из 3' : 'Район ' + S.lv), 26, oy - 76, 15, '#cfd8ff', { a: 'left' }); txt(Math.ceil(S.time) + ' сек', W - 26, oy - 76, 15, '#cfd8ff', { a: 'right' });
      glow(W / 2, oy + m * z / 2, 250, '80,120,255', .4); box(ox - 10, oy - 10, n * z + 20, m * z + 20, 20, vgrad(oy, oy + m * z, '#1c2560', '#0e1338'), '#4d62c4', 2.500);
      S.cells.forEach((c, i) => {
        const x = ox + (i % n) * z, y = oy + (i / n | 0) * z, on = c.on;
        box(x + 2, y + 2, z - 4, z - 4, 11, on ? vgrad(y, y + z, '#4967cf', '#2c3f96') : vgrad(y, y + z, '#35417f', '#232c62')); g.fillStyle = '#ffffff1f'; g.fillRect(x + 12, y + 3.500, z - 24, 1.800);
        at(x + z / 2, y + z / 2, 1, () => {
          const col = on ? '#6ff0ff' : '#8b95c9';
          for (let d = 0; d < 4; d++) if (c.b >> d & 1) { const a = d * Math.PI / 2 - Math.PI / 2, X = Math.cos(a) * z * .47, Y = Math.sin(a) * z * .47; line([0, 0, X, Y], '#0d1335', z * .27); }
          for (let d = 0; d < 4; d++) if (c.b >> d & 1) { const a = d * Math.PI / 2 - Math.PI / 2, X = Math.cos(a) * z * .47, Y = Math.sin(a) * z * .47; line([0, 0, X, Y], col, z * .15); line([0, 0, X, Y], on ? '#e8ffff' : '#b9c2ea', z * .045); if (on) glow(X * .6, Y * .6, z * .42, CYAN, .42); }
          if (on) for (let d = 0; d < 4; d++) if (c.b >> d & 1) { const a = d * Math.PI / 2 - Math.PI / 2, q = (S.t * 1.4 + i * .13) % 1; circ(Math.cos(a) * z * .45 * q, Math.sin(a) * z * .45 * q, 2.4, '#fff'); }
        }, c.r * Math.PI / 2);
        const s = z / 62;
        if (i === S.src) at(x + z / 2, y + z / 2, s, () => { box(-19, -9, 38, 22, 6, '#fff', INK, 2.4); line([-12, -9, -15, -22], INK, 3); line([12, -9, 15, -22], INK, 3); for (let q = -1; q < 2; q++) circ(q * 9, 2, 2.7, (S.t * 4 + q | 0) % 3 ? '#3ddc84' : '#ffcf4a'); });
        else if (c.leaf) at(x + z / 2, y + z / 2 + 2, s, () => { if (on) glow(0, 0, 42, GOLD, .75); box(-14, -7, 28, 21, 2, on ? '#ffe9c0' : '#8791bf', INK, 2.4); poly([-18, -6, 0, -21, 18, -6], on ? '#ff6f9f' : '#5d679b', INK, 2.4); box(-8, -1, 6, 7, 1, on ? '#ffc21f' : '#39437c', INK, 1.3); box(3, -1, 6, 7, 1, on ? '#ffc21f' : '#39437c', INK, 1.3); });
      });
      if (S.say && !S.won) label(S.say.s, S.say.x, S.say.y - Math.min(1, S.say.t * 5) * z * .62, '#fff6cf');
      if (S.lv === 1 && S.taps < 5 && !S.won && !S.end && fresh()) { const i = netWrong(); if (i >= 0) { const x = ox + (i % n + .5) * z, y = oy + ((i / n | 0) + .5) * z; circ(x, y, z * .52 + Math.sin(S.t * 7) * 3, null, '#ffcf4a', 4); finger(x + 14, y + 20, S.t); if (S.taps < 2) label('Поверни кабель', x, y - z * .85, '#ffe07f'); } }
      const by = oy + m * z + 26;
      if (by + 90 < H) { masha(58, by + 80, 1.15, { t: S.t, pose: S.won ? 'cheer' : 'stand', happy: S.won, sad: S.end, hat: false }); const left = S.cells.filter(c => c.leaf && !c.on).length; box(104, by + 12, W - 128, 46, 16, '#fff', INK, 2.500); poly([108, by + 40, 92, by + 48, 114, by + 50], '#fff'); txt(S.won ? 'Интернет есть!' : S.end ? 'Алло, техподдержка?' : 'Домов без сети: ' + left, 104 + (W - 128) / 2, by + 36, 16, INK); }
    },
    down(x, y) {
      if (S.end || S.won) return; const cx = (x - S.ox) / S.z | 0, cy = (y - S.oy) / S.z | 0;
      if (x < S.ox || y < S.oy || cx >= S.n || cy >= S.m) return;
      const c = S.cells[cy * S.n + cx]; const was = S.cells.map(q => q.on); c.k = (c.k + 1) % 4; c.rt++; S.taps++; snd('click'); netFlow();
      { const i = S.cells.findIndex((q, j) => q.leaf && q.on && !was[j]); if (i >= 0) { snd('good'); S.say = { x: S.ox + (i % S.n + .5) * S.z, y: S.oy + ((i / S.n | 0) + .5) * S.z, t: 0, s: pick(['Ура, сериал!', 'Котики грузятся!', 'Мама, я в сети!', 'Ого, как быстро!', 'Наконец-то мемы!', 'Спасибо, Маша!'].filter(q => !S.say || q !== S.say.s)) }; } }
      if (S.cells.every(q => q.on)) {
        S.won = .01; if (S.lv >= 3) { S.prog = 1; S.win = 1; } const add = 100 + Math.round(S.time) * 2; S.score += add; snd('win'); pop(W / 2, S.oy + S.m * S.z / 2, '+' + add, '#ffcf4a'); burst(W / 2, S.oy + S.m * S.z / 2, ['#6ff0ff', '#ffcf4a', '#ff6f9f', '#7fe0a3'], 40);
      }
    }
  },

  /* ---------- 4. Мосты ---------- */
  bridge: {
    name: 'Разводные мосты', goal: 1, place: 'Нева', aim: 'Пройди 16 мостов',
    how: 'Веди кораблик в проём и не цепляй льдины. Чем ближе к краю, тем больше очков',
    init() { S = base({ mv: 0, ps: 0, x: W / 2, tx: W / 2, br: [], ob: [], d: 0, n: 0, next: 260, lane: W / 2 }); },
    update(dt) {
      if (fxStep(dt)) return;
      const v = Math.min(330, 135 + S.t * 2.6) * (S.ez = S.ez || ease()), by = H * .76; S.d += v * dt;
      S.tx = steer(S.tx, dt, 330); S.x += (S.tx - S.x) * Math.min(1, dt * 9);
      if ((S.next -= v * dt) < 0) {
        S.n++; S.next = 400; const gap = Math.max(92, 156 - S.n * 5);
        const prev = S.lane; S.lane = clamp(prev + pick([-1, 1]) * rnd(60, 170), 85, W - 85);
        S.br.push({ y: -70, c: S.lane, gap, n: S.n, sw: S.n > 6 ? 26 : 0 });
        for (let i = 0; i < 2 + (S.n > 4); i++) { const good = Math.random() < .5; S.ob.push({ k: good ? pick(['gift', 'mandarin']) : 'floe', x: rnd(50, W - 50), y: -190 - i * (110 - (S.n > 4) * 25), r: rnd(0, 6) }); }
      }
      for (const b of S.br) {
        b.y += v * dt; b.open = clamp((b.y + 40) / (H * .4), 0, 1); b.cx = b.c + Math.sin(S.t * 1.5 + b.n) * b.sw;
        if (!b.done && Math.abs(b.y - by) < 30) b.near = Math.min(b.near === undefined ? 99 : b.near, b.gap * b.open / 2 - 13 - Math.abs(S.x - b.cx));
        if (!b.done && Math.abs(b.y - by) < 30 && Math.abs(S.x - b.cx) > b.gap * b.open / 2 - 13 && hurt(S.x, by - 40, 'Бумс!')) b.hit = 1;
        if (!b.done && b.y > by + 34) { b.done = 1; S.ps++; S.prog = S.ps / 16; if (S.ps >= 16) S.win = 1; if (!b.hit) { const close = b.near < 16; S.score += close ? 20 : 10; snd(close ? 'win' : 'good'); pop(S.x, by - 40, close ? 'Впритирку! +20' : '+10', '#ffcf4a'); } }
      }
      for (const o of S.ob) {
        o.y += v * dt; if (!o.off && Math.abs(o.x - S.x) < 32 && Math.abs(o.y - by) < 38) {
          if (o.k === 'floe') { if (hurt(S.x, by - 40, 'Льдина!')) o.off = 1; }
          else { o.off = 1; const n = o.k === 'gift' ? 10 : 5; S.score += n; snd('good'); pop(o.x, by - 40, '+' + n, '#ffcf4a'); }
        }
      }
      S.br = S.br.filter(b => b.y < H + 60); S.ob = S.ob.filter(o => !o.off && o.y < H + 40);
    },
    draw() {
      g.fillStyle = vgrad(0, H, '#14265f', '#1f4c98', '#2f74bd'); g.fillRect(0, 0, W, H); at(W * .62, H * .3, 1, () => { g.scale(.34, 1); glow(0, 0, 330, MOON, .34); });
      for (let i = 0; i < 44; i++) { const y = ((i * 41.7 + S.d) % (H + 40)) - 20, x = (i * 97.3) % (W - 60) + 30, u = .5 + .5 * Math.sin(S.t * 3 + i * 2.1); g.globalAlpha = u * .5; ell(x, y, 11 + i % 4 * 5, 1.500, i % 5 ? '#a9d4ff' : '#ffe6a6'); } g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { const y = ((i * 67 + S.d) % (H + 40)) - 20, x = (i * 113) % W; line([x, y, x + 13, y - 4, x + 26, y], '#ffffff2e', 3); }
      for (const q of [0, 1]) { g.fillStyle = '#b9a6a0'; g.fillRect(q ? W - 20 : 0, 0, 20, H); g.fillStyle = '#e9ddd6'; g.fillRect(q ? W - 20 : 14, 0, 6, H); for (let i = -1; i < H / 90 + 1; i++) { const y = i * 90 + S.d % 90; glow(q ? W - 9 : 9, y, 48, WARM, .7); at(q ? W - 44 : 44, y + 6, 1, () => { g.scale(1, .3); glow(0, 0, 44, WARM, .5); }); circ(q ? W - 9 : 9, y, 5.500, '#fff0b8', INK, 1.500); } }
      for (const o of S.ob) if (o.k === 'floe') at(o.x, o.y, 1, () => { poly([-26, -4, -10, -19, 14, -16, 27, 0, 14, 17, -14, 15], '#e9f7ff', INK, 2); poly([-16, -3, -6, -12, 10, -10, 4, 2], '#fff'); }, Math.sin(o.r + S.t) * .2); else item(o.k, o.x, o.y + Math.sin(S.t * 4 + o.x) * 3, 1.05);
      // кораблик
      const by = H * .76;
      const ship = () => { if (blink()) return; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(S.x + q * 6, by - 40); g.quadraticCurveTo(S.x + q * 40, by + 20, S.x + q * (58 + Math.sin(S.t * 6) * 4), by + 120); g.strokeStyle = '#ffffff55'; g.lineWidth = 4; g.stroke(); } glow(S.x, by - 76, 74, GOLD, .5); at(S.x, by, 1, () => {
        poly([-15, 40, -4, 62 + Math.sin(S.t * 20) * 5, 0, 40, 5, 64 - Math.sin(S.t * 18) * 5, 15, 40], '#ffffff77');
        g.beginPath(); g.moveTo(0, -44); g.quadraticCurveTo(25, -18, 21, 38); g.lineTo(-21, 38); g.quadraticCurveTo(-25, -18, 0, -44); g.closePath(); const sg = g.createLinearGradient(-22, 0, 22, 0); sg.addColorStop(0, '#ff6d9c'); sg.addColorStop(1, '#a81c50'); g.fillStyle = sg; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.500; g.stroke();
        g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(17, -10, 15, 32); g.lineTo(-15, 32); g.quadraticCurveTo(-17, -10, 0, -30); g.closePath(); g.fillStyle = '#ffe3b3'; g.fill();
        masha(0, 30, .84, { t: S.t, pose: 'stand', shadow: false, back: !S.end, sad: S.end });
      }, clamp((S.tx - S.x) * .006, -.35, .35)); };
      ship();
      const NM = ['Дворцовый', 'Троицкий', 'Благовещенский', 'Литейный', 'Биржевой', 'Тучков', 'Большеохтинский', 'Володарский'];
      for (const b of S.br) {
        const half = b.gap * b.open / 2, up = b.open;
        for (const q of [-1, 1]) {
          const edge = b.cx + q * half, out = q < 0 ? -10 : W + 10, x0 = Math.min(edge, out), w = Math.abs(edge - out);
          g.fillStyle = '#0d173a44'; g.fillRect(x0, b.y + 14, w, 24);
          box(x0, b.y - 22, w, 44, 4, vgrad(b.y - 22, b.y + 22, '#8290cc', '#3d477c'), INK, 2.500); g.fillStyle = '#39426f'; g.fillRect(x0 + 2, b.y - 11, w - 4, 22); for (let i = 0; i < w; i += 22) { g.fillStyle = '#e9eefc88'; g.fillRect(q < 0 ? edge - 16 - i : edge + 6 + i, b.y - .8, 10, 1.600); } for (let i = 34; i < w; i += 62) { const X = q < 0 ? edge - i : edge + i; glow(X, b.y - 19, 30, WARM, .7); circ(X, b.y - 19, 3, '#fff0b8', INK, 1); }
          for (let i = 0; i < w - 8; i += 16) { const X = q < 0 ? edge - 8 - i : edge + 8 + i; line([X, b.y - 21, X, b.y - 14], '#a8b4e2', 2); line([X, b.y + 14, X, b.y + 21], '#a8b4e2', 2); }
          // поднятое крыло
          poly([edge, b.y - 22, edge, b.y + 22, edge - q * -8 * up, b.y + 10 - 30 * up, edge - q * -8 * up, b.y - 22 - 22 * up], '#ff8fb5', INK, 2.200);
          glow(edge + q * 14, b.y, 30, (S.t * 3 | 0) % 2 ? GOLD : PINK, .9); circ(edge + q * 14, b.y, 4, (S.t * 3 | 0) % 2 ? '#ffdf88' : '#ff6f8f', INK, 1.4);
        }
        const nm = NM[(b.n - 1) % NM.length] + ' мост', left = b.cx > W / 2; txt(nm, left ? 28 : W - 28, b.y, 14, '#fff', { a: left ? 'left' : 'right', s: '#2c3566', lw: 4 });
      }
      if (fresh() && S.ps < 2) { const b = S.br.find(q => !q.done); if (b && b.y > 40 && b.y < by - 50) { const a = b.y + 62 + Math.sin(S.t * 7) * 6; poly([b.cx, a - 22, b.cx + 17, a, b.cx + 6, a, b.cx + 6, a + 20, b.cx - 6, a + 20, b.cx - 6, a, b.cx - 17, a], '#ffcf4a', INK, 2.500); if (S.ps < 1) label('Сюда!', b.cx, a + 42, '#ffe07f'); } if (S.mv < 40 && S.t < 7) drag('Веди кораблик', by + 72, W / 2); }
    },
    down(x) { this.move(x, 0, 1); }, move(x, y, d) { if (d) { x = clamp(x, 44, W - 44); S.mv += Math.abs(x - S.tx); S.tx = x; } }
  },

  /* ---------- 5. Башня ---------- */
  tower: {
    name: 'Башня из торта', goal: 1, place: 'Крыши центра', aim: 'Построй 10 этажей',
    how: 'Коснись, и корж упадёт. Ставь ровно: что свисает, унесёт чайка',
    init() { S = base({ st: [{ x: W / 2, w: 190, c: 0 }], cam: 0, combo: 0, bits: [], drop: null, ph: 0 }); S.lives = 0; S.spare = (save.bonus ? 1 : 0) + tries(); },
    update(dt) {
      for (const b of S.bits) { b.y -= b.v * dt; b.v += 900 * dt; b.r += b.vr * dt; } S.bits = S.bits.filter(b => b.y > S.cam - 400);
      S.cam += (Math.max(0, S.st.length * 30 - H * .28) - S.cam) * Math.min(1, dt * 5);
      if (S.gl && (S.gl.t += dt) > 2.2) S.gl = null;
      if (fxStep(dt)) return;
      S.prog = (S.st.length - 1) / 10; if (S.prog >= 1) S.win = 1;
      S.ph += dt * Math.min(3.6, 1.35 + S.st.length * .055) * (S.ez = S.ez || ease());
      const top = S.st[S.st.length - 1];
      if (S.drop) {
        S.drop.v += 2600 * dt; S.drop.y -= S.drop.v * dt; const ty = S.st.length * 30;
        if (S.drop.y <= ty) {
          const d = S.drop, L = Math.max(d.x - top.w / 2, top.x - top.w / 2), R = Math.min(d.x + top.w / 2, top.x + top.w / 2), w = R - L; S.drop = null;
          const y = this.Y(ty) - 20;
          if (w < 8) {
            S.bits.push({ x: d.x, y: ty, w: top.w, v: 0, vr: rnd(-3, 3), r: 0, c: S.st.length }); snd('bad');
            if (S.spare) { S.spare--; pop(d.x, y, 'Курьер подстраховал!', '#ffcf4a'); } else { S.end = .01; pop(clamp(d.x, 60, W - 60), y, 'Плюх!', '#ff9fb8'); }
          } else if (Math.abs(d.x - top.x) < 6) {
            S.combo = Math.min(5, S.combo + 1); const add = 10 + 5 * S.combo; S.score += add; S.st.push({ x: top.x, w: Math.min(190, top.w + 8), c: S.st.length }); snd('win'); pop(top.x, y, 'Идеально! +' + add, '#ffcf4a'); burst(top.x, y + 20, ['#ffcf4a', '#fff', '#ff8fb5'], 16);
          } else {
            S.combo = 0; S.score += 10; S.st.push({ x: (L + R) / 2, w, c: S.st.length }); snd('good'); pop((L + R) / 2, y, '+10');
            const cw = top.w - w, s = d.x > top.x ? 1 : -1, bx = s > 0 ? R + cw / 2 : L - cw / 2; if (cw > 13 && !S.gl) { S.gl = { t: 0, s, x: bx, y: ty, w: Math.min(cw, 70), c: S.st.length - 1 }; } else S.bits.push({ x: bx, y: ty, w: cw, v: 0, vr: s * 4, r: 0, c: S.st.length - 1 });
          }
        }
      }
    },
    Y(h) { return H * .8 - h + S.cam; },
    hx() { return W / 2 + Math.sin(S.ph) * 112; },
    slab(x, y, w, c, r) {
      const col = [['#ffe2b5', '#ff8fb5'], ['#8a5238', '#fff4e0'], ['#ffd2df', '#d92f6b'], ['#fff1cf', '#7ed8c0'], ['#f7c98d', '#8f5cd6']][c % 5];
      at(x, y, 1, () => {
        box(-w / 2, -28, w, 30, Math.min(7, w / 3), col[0], INK, 2.400); g.save(); rr(-w / 2, -28, w, 30, Math.min(7, w / 3)); g.clip();
        g.fillStyle = col[1]; g.fillRect(-w / 2, -28, w, 9); for (let i = -w / 2 + 6; i < w / 2 + 8; i += 15) { g.beginPath(); g.arc(i, -19.500, 7, 0, Math.PI); g.fill(); }
        g.fillStyle = vgrad(-28, 2, 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(80,30,90,.26)'); g.fillRect(-w / 2, -28, w, 30); for (let i = 0; i < w / 13; i++) { g.fillStyle = ['#fff', '#7fd6ff', '#ffcf4a', '#8ee0a8'][(i + c) % 4]; g.fillRect(-w / 2 + 6 + i * 13, -26 + (i * 5 % 3), 4.500, 2); }
        g.restore(); box(-w / 2, -28, w, 30, Math.min(7, w / 3), null, INK, 2.400);
      }, r || 0);
    },
    draw() {
      const k = clamp(S.cam / 1500, 0, 1), mix = (a, b) => 'rgb(' + a.map((v, i) => Math.round(lerp(v, b[i], k))) + ')';
      g.fillStyle = vgrad(0, H, mix([62, 78, 158], [10, 12, 44]), mix([240, 158, 176], [52, 44, 120]), mix([255, 214, 160], [92, 76, 170])); g.fillRect(0, 0, W, H);
      g.globalAlpha = clamp(k * 2.5, 0, 1); for (let i = 0; i < 50; i++) circ((i * 73) % W, (i * 131 + S.cam * .1) % H, 1.2 + i % 2, '#fff'); g.globalAlpha = 1;
      aurora(S.t, 150, .15 + k * .5); glow(320, 130 + S.cam * .06, 130, MOON, .7); circ(320, 130 + S.cam * .06, 27, '#fff6da'); circ(312, 124 + S.cam * .06, 5, '#ecdcb4'); circ(328, 138 + S.cam * .06, 3.600, '#ecdcb4'); circ(325, 121 + S.cam * .06, 2.600, '#ecdcb4');
      const b1 = H * .82 + S.cam * .45; lakhta(56, b1, 1.05, 1); isaac(330, b1 + 6, 1.1);
      const b2 = H * .86 + S.cam * .75; for (let i = 0; i < 6; i++) house(i * 76 - 26, b2 + 20, 74, 62 + (i * 29 % 38), 12, PASTEL[i % 6], seeded(i + 9));
      for (let i = 0; i < 5; i++) { const y = -300 - i * 420 + S.cam * .9, x = ((i * 170 + S.t * 16) % (W + 140)) - 70; g.globalAlpha = .8; for (const q of [[-26, 4, 17], [0, -5, 24], [26, 4, 18]]) circ(x + q[0], y + q[1], q[2], '#fff'); g.globalAlpha = 1; gull(W - x, y + 130, 1, S.t + i, i % 2, i === 1); }
      garland(-4, b2 - 74, W + 4, b2 - 74, 18, 15, S.t); rainbowCat(((S.t * 62) % (W + 420)) - 90, 250 + Math.sin(S.t * 2) * 16 + (S.st.length < 9 ? -900 : 0), S.t); const base = this.Y(0) + 2; box(-10, base, W + 20, H, 0, vgrad(base, base + 180, '#d98a78', '#7d4560'), INK, 2.500); for (let i = 0; i < 9; i++) line([i * 52 - 10, base + 12, i * 52 - 10, base + 300], '#a95d52', 3); box(-10, base - 5, W + 20, 13, 5, '#fff', INK, 2);
      masha(46, base - 3, 1.02, { t: S.t, pose: S.combo ? 'cheer' : 'stand', happy: S.combo > 1, sad: S.end });
      S.st.forEach((b, i) => { const y = this.Y(i * 30); if (y > -40 && y < H + 60) this.slab(b.x, y - 2, b.w, b.c); });
      for (const b of S.bits) this.slab(b.x, this.Y(b.y), b.w, b.c, b.r);
      if (S.gl) { const q = S.gl, u = q.t < .35 ? 0 : q.t - .35, x = q.x + q.s * u * u * 170, y = this.Y(q.y) - u * 110, a = q.t < .35 ? 1 - q.t / .35 : 0; this.slab(x, y, q.w, q.c, Math.sin(q.t * 6) * .12); gull(x + q.s * a * 150, y - 40 - a * 120, 1.1, S.t * 1.6, q.s < 0, false); if (q.t > .3 && q.t < 1.5) label('Моё!', x, y - 88); }
      const top = S.st[S.st.length - 1], x = this.hx(), hy = 168;
      line([0, 92, W, 92], INK, 9); line([0, 92, W, 92], '#ffcf4a', 5); box(x - 17, 84, 34, 17, 5, '#ff6f9f', INK, 2.200);
      const n = S.st.length;
      if (S.drop) { line([x, 100, x, 128], INK, 2.500); this.slab(S.drop.x, this.Y(S.drop.y), top.w, n); }
      else if (!S.end) { line([x, 100, x, 126], INK, 2.500); line([x, 126, x - top.w * .36, hy - 28], INK, 2); line([x, 126, x + top.w * .36, hy - 28], INK, 2); this.slab(x, hy, top.w, n); }
      if (fresh() && n < 4 && !S.drop && !S.end && !S.clear) { const ok = Math.abs(x - top.x) < 15, ty = this.Y((n - 1) * 30) - 30; g.setLineDash([7, 8]); line([x - top.w / 2, hy + 8, x - top.w / 2, ty], ok ? '#7fe0a3' : '#ffffffaa', 2.500); line([x + top.w / 2, hy + 8, x + top.w / 2, ty], ok ? '#7fe0a3' : '#ffffffaa', 2.500); g.setLineDash([]); label(ok ? 'Отпускай!' : 'Жди...', W / 2, (hy + ty) / 2, ok ? '#a9f0c0' : '#fff'); }
      txt('Этажей: ' + (n - 1) + (fresh() ? ' из 10' : ''), W / 2, H - 26, 16, '#fff', { s: INK });
    },
    down() { if (S.drop || S.end) return; S.drop = { x: this.hx(), y: this.Y(0) - 168, v: 200 }; S.drop.y = H * .8 + S.cam - 168; snd('jump'); },
    key(k) { if (k === 'Space' || k === 'ArrowDown') this.down(); }
  },

  /* ---------- 6. Самокат ---------- */
  order: {
    name: 'Заказ в Самокате', goal: 1, place: 'Машин диван', aim: 'Собери 3 заказа',
    how: 'Лови еду в белых кружках, пропускай ерунду. Следи за курьером: он любит замены',
    init() { S = base({ x: W / 2, tx: W / 2, it: [], next: fresh() ? 99 : .8, ord: 0, bell: 0, cx: 200, cd: 1, pile: [], combo: 0, mv: 0, tut: fresh() ? 1 : 0, say: null, last: 0 }); this.order(); },
    order() { const o = ++S.ord, story = fresh(); S.need = Math.min(16, 3 + o * 3); S.have = 0; S.v = Math.min(400, 135 + o * 30) * ease(); S.gap = Math.max(.55, 1.2 - o * .1); S.sw = o < 2 ? 0 : Math.min(.4, .16 + o * .03); S.food = o < 2 ? .7 : .64; if (story && o === 2) S.show = 1; },
    talk(s, t) { S.say = { s, t: t || 1.8 }; },
    toss(k, o) { S.it.push(Object.assign({ k, bad: BADK.includes(k), x0: S.cx, xt: clamp(S.cx + rnd(-90, 90), 36, W - 36), x: S.cx, y: 156, r: rnd(-.3, .3), v: S.v * rnd(.94, 1.08) }, o || {})); S.th = .25; },
    update(dt) {
      if (fxStep(dt)) return;
      S.tx = steer(S.tx, dt, 430); S.x += (S.tx - S.x) * Math.min(1, dt * 14); if (S.th) S.th = Math.max(0, S.th - dt); if (S.say && (S.say.t -= dt) < 0) S.say = null;
      if (keys.ArrowLeft || keys.ArrowRight) S.mv += 200 * dt;
      S.cx += S.cd * 110 * dt; if (S.cx > W - 50) S.cd = -1; if (S.cx < 50) S.cd = 1; if (Math.random() < dt * .25) S.cd *= -1;
      const by = H - 128;
      if (S.bell) { S.bell -= dt; if (S.bell <= 0) { S.bell = 0; if (fresh() && S.ord === 3) { S.last = .01; this.talk('Последнее! Держите ровно!', 3); } else { this.order(); S.next = .5; } } }
      // первые секунды: показываем, что ловить и что нет
      if (S.tut === 1 && S.t > .9) { S.tut = 2; this.toss('syrok', { v: 135, xt: S.x > W / 2 ? 95 : W - 95, tag: 'Лови еду!', hang: 3 }); }
      if (S.tut === 2 && !S.it.length) { S.tut = 3; this.toss('brick', { v: 150, xt: S.x, tag: 'Кирпич мимо!' }); }
      if (S.tut === 3 && !S.it.length) { S.tut = 4; S.next = .3; }
      if (S.last) {
        S.last += dt; if (S.last > 1.6 && !S.it.some(o => o.cake)) this.toss('cake', { cake: 1, bad: false, v: 115, lx: rnd(130, W - 130), a: rnd(0, 6) });
        if ((S.lb = (S.lb || 3) - dt) < 0) { S.lb = 2.2; this.toss('brick', { v: 190 }); }
      } else if (!S.bell && (S.next -= dt) < 0) {
        S.next = S.gap * rnd(.9, 1.15); const food = Math.random() < S.food, end = food ? pick(FOODK) : pick(BADK);
        if (S.show) { S.show = 0; S.next = 3.4; this.toss('brick', { sw: 'champ', v: 135, tag: '⇄ Замена: всё наоборот!' }); this.talk('Небольшая замена!', 2.4); }
        else if (Math.random() < S.sw) this.toss(food ? pick(BADK) : pick(FOODK), { sw: end });
        else if (Math.random() < .05) this.toss('dill'); else this.toss(end);
      }
      for (const o of S.it) {
        const y0 = o.y, mid = 156 + (by - 156) * .45;
        if (o.hang && o.y > mid - 60 && S.mv < 40) { o.hang -= dt; if (o.hang < 0) o.hang = 0; o.y += Math.sin(S.t * 5) * 18 * dt; continue; }
        o.y += o.v * dt; o.r += dt * (o.cake ? 0 : .7); const u = clamp((o.y - 156) / 190, 0, 1); o.x = o.cake ? lerp(S.cx, o.lx, Math.min(1, u)) + Math.sin(S.t * 3.5 + o.a) * 90 * u : lerp(o.x0, o.xt, u * (2 - u));
        if (o.sw && o.y > mid) { o.k = o.sw; o.bad = BADK.includes(o.k); o.gift = !o.bad; o.sw = null; o.tag = o.tag && 'Это уже ловим!'; o.pf = .01; snd('puff'); tone(o.bad ? 300 : 500, 0, .12, .09, 'square', o.bad ? 150 : 900); if (o.bad && !S.say) this.talk(pick(['Сырка не было, положили ' + ACC[o.k], 'Заменили на ' + ACC[o.k], 'Почти то же самое!'])); }
        if (o.pf) o.pf += dt;
        if (y0 < by && o.y >= by - 8 && Math.abs(o.x - S.x) < (o.bad ? 42 : 50) && !o.off) {
          if (o.cake) { o.off = 1; S.prog = 1; S.win = 1; snd('win'); }
          else if (o.bad) { if (hurt(clamp(o.x, 90, W - 90), by - 26, o.k === 'brick' ? 'Кирпич. Свежий!' : o.k === 'sock' ? 'Один?!' : 'Это к чаю?')) { o.off = 1; S.combo = 0; } }
          else if (o.k === 'dill') { o.off = 1; S.score++; snd('good'); pop(o.x, by - 26, 'Укроп в подарок', '#8ee0a8'); }
          else {
            o.off = 1; S.have++; S.combo++; const m = S.combo >= 10 ? 3 : S.combo >= 5 ? 2 : 1, n = (o.gift ? 30 : 10) * m; S.score += n; snd('good'); pop(o.x, by - 26, '+' + n, '#ffcf4a'); S.pile.push(o.k); if (S.pile.length > 5) S.pile.shift();
            if (S.combo === 5) this.talk('Я в шоке! Очки ×2'); if (S.combo === 10) this.talk('Оставьте чаевые! ×3');
            if (S.have >= S.need && !S.bell) { S.score += 30; S.bell = 2.9; S.it.forEach(z => z.off = 1); if (S.lives < 3) S.lives++; snd('bell'); S.say = null; burst(S.x, by - 30, ['#ffcf4a', '#ff6f9f', '#7fd6ff'], 24); }
          }
        }
        if (o.cake && o.y > H - 40) { o.off = 1; this.talk('Ещё разок!', 2); S.last = .4; }
      }
      S.it = S.it.filter(o => !o.off && o.y < H + 30); if (!S.win) S.prog = Math.min(.97, (S.ord - 1 + S.have / S.need) / 3);
      if (S.bell && !S.pc) S.pc = 1; if (!S.bell && S.pc) { S.pc = 0; S.pile = []; }
    },
    draw() {
      g.fillStyle = vgrad(0, H, '#ffd9c2', '#ffc3cd'); g.fillRect(0, 0, W, H);
      for (let i = 0; i < 11; i++) { g.fillStyle = '#ffffff2b'; g.fillRect(i * 40, 0, 20, H); }
      glow(W / 2, 60, 260, WARM, .5); for (const px of [42, W - 42]) { box(px - 24, 268, 48, 60, 4, '#fff', INK, 2.400); box(px - 18, 274, 36, 48, 2, px < 99 ? '#a9d8c0' : '#ffe08a'); if (px < 99) at(px, 320, .19, () => lakhta0(0, 0, 1)); else at(px, 318, .42, () => isaac0(0, 0, 1)); }
      const wy = 214; box(W / 2 - 92, wy, 184, 176, 10, '#33417f', '#fff', 9); g.save(); rr(W / 2 - 88, wy + 4, 176, 168, 7); g.clip();
      for (let i = 0; i < 3; i++) house(W / 2 - 92 + i * 64, wy + 184, 62, 82 + i * 17 % 40, 9, PANEL[i], seeded(i + 3), { panel: 1 }); snowClip(W / 2 - 88, wy, 176, 176); g.restore();
      box(W / 2 - 92, wy, 184, 176, 10, null, INK, 2.500); line([W / 2, wy + 4, W / 2, wy + 172], '#fff', 6); box(W / 2 - 104, wy + 174, 208, 13, 5, '#fff', INK, 2.200);
      const fy = H - 62; g.fillStyle = vgrad(fy, H, '#d99a6c', '#8e5540'); g.fillRect(0, fy, W, 90); g.fillStyle = '#fff'; g.fillRect(0, fy - 9, W, 9); for (let i = 0; i < 6; i++) line([i * 80, fy + 4, i * 80 - 24, H], '#a96f49', 2.500);
      pine(42, fy + 8, 3, true);
      // полка, по которой ездит курьер
      box(-6, 172, W + 12, 11, 4, '#fff', INK, 2.400); garland(-6, 184, W + 6, 184, 11, 15, S.t); if (!S.bell) courier(S.cx, 172 - (S.th ? Math.sin(S.th * 12) * 6 : 0), 1.12, S.t, S.cd < 0);
      // диван
      if (!blink()) at(S.x, H - 40, 1, () => {
        ell(0, 6, 74, 10, '#1b24505c'); box(-62, -74, 124, 62, 18, vgrad(-74, -12, '#7f9bf5', '#3f5cc0'), INK, 2.500); for (const q of [-30, 0, 30]) circ(q, -62, 2.200, '#3450ad'); masha(0, -14, 1.12, { t: S.t, pose: 'hold', hat: false, home: true, shadow: false, happy: S.bell > 0 || S.combo > 4, sad: S.end });
        box(-52, -30, 104, 26, 9, vgrad(-30, -4, '#ffb0cc', '#e4588d'), INK, 2.400); for (let i = -40; i < 50; i += 20) line([i, -28, i, -6], '#fff8', 3); line([-50, -17, 50, -17], '#fff8', 3);
        for (const q of [-72, 48]) box(q, -48, 24, 48, 10, vgrad(-48, 0, '#93acff', '#4663c9'), INK, 2.500);
        S.pile.forEach((q, i) => item(q, -28 + i * 14, -108 - (i % 2) * 7, .74, (i - 2) * .12));
        poly([-44, -100, 44, -100, 34, -78, -34, -78], vgrad(-100, -78, '#ff6da3', '#d11d63'), INK, 2.600); for (let i = -28; i <= 28; i += 14) line([i, -97, i * .8, -81], '#ffb3cf', 2.500); box(-48, -105, 96, 8, 4, '#ff6fa3', INK, 2.400);
        for (const q of [-58, 58]) circ(q, 3, 6, '#39427a', INK, 2);
      });
      for (const o of S.it) {
        if (o.tag && !(o.bad && !o.sw)) { g.setLineDash([6, 8]); line([o.xt, o.y + 34, o.xt, H - 140], '#23a565', 2.500); g.setLineDash([]); }
        if (o.cake) { glow(o.x, o.y, 70, GOLD, .9); good(o.x, o.y, 36); cakePiece(o.x, o.y + 2, 1.7, true); }
        else { if (!o.bad && o.k !== 'dill') good(o.x, o.y, 28); item(o.k, o.x, o.y, 1.15, o.r); if (o.sw) { circ(o.x, o.y, 30 + Math.sin(S.t * 10) * 2, null, '#8a4bff', 3.500); at(o.x + 21, o.y - 21, 1, () => { circ(0, 0, 13, '#8a4bff', INK, 2); line([-6, -3, 6, -3, 3, -6.500], '#fff', 2.400); line([6, 4, -6, 4, -3, 7.500], '#fff', 2.400); }); } }
        if (o.pf && o.pf < .35) { const q = o.pf / .35; g.globalAlpha = 1 - q; for (let i = 0; i < 7; i++) circ(o.x + Math.cos(i * .9) * (14 + q * 26), o.y + Math.sin(i * .9) * (14 + q * 26), 11 * (1 - q * .5), '#fff'); g.globalAlpha = 1; }
        tag(o, o.x, o.y);
      }
      // заказ: сколько уже поймано
      const n = S.need, story = fresh() || S.win; box(112, 62, W - 124, 34, 13, '#fffaf0', INK, 2.500); txt(S.last ? 'Последний товар' : 'Заказ ' + S.ord + (story ? ' из 3' : ''), 124, 79.500, 14.500, INK, { a: 'left' }); if (!S.last) { const st = Math.min(13, 146 / n); for (let i = 0; i < n; i++) circ(W - 24 - (n - 1 - i) * st, 79, Math.min(4.600, st * .38), i < S.have ? '#ff3f86' : '#d5dbf0'); } else cakePiece(W - 34, 79, .85, true);
      if (S.combo >= 5) { circ(S.x + 62, H - 150, 19, '#ff3f86', INK, 2.500); txt(S.combo >= 10 ? '×3' : '×2', S.x + 62, H - 149, 17, '#fff'); }
      if (S.say && !S.bell) label(S.say.s, S.cx, 208, '#fff');
      if (S.tut && S.mv < 40 && S.t < 7) drag('Веди диван', H - 44, W / 2, H - 172);
      if (S.bell) { const k = Math.min(1, (2.9 - S.bell) * 3), T2 = 2.9 - S.bell; courier(W + 60 - k * 125, H - 58, 1.7, S.t, true); box(W / 2 - 138, H * .5 - 46, 276, 88, 20, '#fff', INK, 3); txt('Дзынь! Оцените доставку', W / 2, H * .5 - 22, 18, INK); for (let i = 0; i < 5; i++) star(W / 2 - 76 + i * 38, H * .5 + 14, T2 > .5 + i * .24 ? 15 + 5 * Math.max(0, 1 - (T2 - .5 - i * .24) * 5) : 13, T2 > .5 + i * .24); }
    },
    down(x) { this.move(x, 0, 1); }, move(x, y, d) { if (d) { x = clamp(x, 50, W - 50); S.mv += Math.abs(x - S.tx); S.tx = x; } }
  }
};
const FOODK = ['syrok', 'mandarin', 'champ', 'candle', 'milk', 'cheese', 'avocado', 'coffee'], BADK = ['brick', 'sock', 'weight'], ACC = { brick: 'кирпич', sock: 'носок', weight: 'гантелю' };
function star(x, y, r, on) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; p.push(x + Math.cos(a) * q, y + Math.sin(a) * q); } poly(p, on ? '#ffcf4a' : '#e3e7f5', INK, 2.200); }
const G_Y = () => H * .7;
function snowClip(x, y, w, h) { g.fillStyle = '#fffc'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc(x + (i * 53 + Math.sin(S.t + i) * 9) % w, y + (i * 41 + S.t * (24 + i % 5 * 5)) % h, 1.700, 0, TAU); g.fill(); } }

function netLevel() {
  const lv = ++S.lv, n = lv < 3 ? 4 : lv < 6 ? 5 : 6, m = lv < 2 ? 4 : lv < 4 ? 5 : lv < 7 ? 6 : 7;
  S.won = 0; S.n = n; S.m = m; S.z = Math.min((W - 44) / n, (H - 330) / m, 78); S.ox = (W - n * S.z) / 2; S.oy = Math.max(156, (H - m * S.z) / 2 - 20);
  const N = n * m, cells = Array.from({ length: N }, () => ({ b: 0, k: 0, r: 0, rt: 0 }));
  const src = (m >> 1) * n + (n >> 1), seen = new Set([src]), st = [src], D = [-n, 1, n, -1];
  while (st.length) {
    const i = Math.random() < .7 ? st.length - 1 : Math.random() * st.length | 0, c = st[i], o = [];
    for (let d = 0; d < 4; d++) { const e = c + D[d]; if (e < 0 || e >= N || (d === 1 && c % n === n - 1) || (d === 3 && c % n === 0) || seen.has(e)) continue; o.push(d); }
    if (!o.length) { st.splice(i, 1); continue; }
    const d = pick(o), e = c + D[d]; cells[c].b |= 1 << d; cells[e].b |= 1 << (d + 2) % 4; seen.add(e); st.push(e);
  }
  cells.forEach((c, i) => { c.leaf = i !== src && [1, 2, 4, 8].includes(c.b); c.k = c.b === 15 ? 0 : 1 + (Math.random() * 3 | 0); if ((c.b === 5 || c.b === 10) && c.k === 2) c.k = 1; c.r = c.rt = c.k; });
  S.cells = cells; S.src = src; S.max = S.time = Math.max(20, N * 3.6 * Math.pow(.93, lv - 1)) * (1 + tries() * .25) + (S.extra || 0); S.extra = 0; netFlow();
}
function netWrong() { // первая неверная плитка, если идти от роутера
  const { cells, n, src } = S, D = [-n, 1, n, -1], rot = c => ((c.b << c.k) | (c.b >> (4 - c.k))) & 15, seen = new Set([src]), q = [src];
  while (q.length) { const c = q.shift(); if (rot(cells[c]) !== cells[c].b) return c; for (let d = 0; d < 4; d++) if (cells[c].b >> d & 1 && !seen.has(c + D[d])) { seen.add(c + D[d]); q.push(c + D[d]); } } return -1;
}
function netFlow() {
  const { cells, n, m, src } = S, D = [-n, 1, n, -1], N = n * m, rot = c => ((c.b << c.k) | (c.b >> (4 - c.k))) & 15;
  cells.forEach(c => c.on = false); const q = [src]; cells[src].on = true;
  while (q.length) { const c = q.pop(); for (let d = 0; d < 4; d++) { if (!(rot(cells[c]) >> d & 1)) continue; const e = c + D[d]; if (e < 0 || e >= N || (d === 1 && c % n === n - 1) || (d === 3 && c % n === 0)) continue; if (!cells[e].on && rot(cells[e]) >> (d + 2) % 4 & 1) { cells[e].on = true; q.push(e); } } }
}

function rainbowCat(x, y, t) {
  if (y < -40) return; ['#ff5a6e', '#ff9f38', '#ffe45c', '#6fdc7c', '#5ab6ff', '#a77bff'].forEach((c, i) => { g.beginPath(); for (let q = 0; q <= 240; q += 12) g.lineTo(x - 14 - q, y - 13 + i * 5 + Math.sin(q * .07 + t * 9) * 3); g.strokeStyle = c; g.lineWidth = 5.400; g.lineCap = 'butt'; g.stroke(); });
  lit(x, y, 1.1, 30, 26, 60, 50, () => { for (const l of [-11, -4, 6, 13]) line([l, 10, l + Math.sin(t * 12 + l) * 3, 17], INK, 4); box(-18, -13, 36, 25, 10, '#fff4e4', INK, 2); for (const q of [[-8, -4], [0, 4], [-10, 5], [2, -6]]) circ(q[0], q[1], 1.800, '#ff6f9f'); poly([4, -10, 6, -20, 13, -13, 19, -20, 23, -9], '#8d97c4', INK, 2); circ(14, -3, 10.500, '#8d97c4', INK, 2); circ(10, -4, 1.700, INK); circ(18, -4, 1.700, INK); circ(8, 0, 1.900, '#ff9fb8'); circ(20, 0, 1.900, '#ff9fb8'); line([12, 0, 14, 2, 16, 0], INK, 1.300); });
}
