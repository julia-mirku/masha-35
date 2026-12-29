'use strict';
/* Лахта Центр: Маша играет «С днём рождения» прямо на этажах башни */
const LK_N = [-5, -3, -1, 0, 2, 4, 5, 7], LK_C = ['#ff5a6e', '#ff9f38', '#ffd93b', '#6fdc7c', '#3fd6c0', '#5ab6ff', '#a77bff', '#ff7ad0'], LK_G = ['255,90,110', '255,159,56', '255,217,59', '111,220,124', '63,214,192', '90,182,255', '167,123,255', '255,122,208'];
const LK_T = [-5, -5, -3, -5, 0, -1, -5, -5, -3, -5, 2, 0, -5, -5, 7, 4, 0, -1, -3, 5, 5, 4, 0, 2, 0].map(n => LK_N.indexOf(n));
const LK_W = [['С днём', 'рож', 'де', 'нья', 'те', 'бя'], ['С днём', 'рож', 'де', 'нья', 'те', 'бя'], ['С днём', 'рож', 'де', 'ни', 'я,', 'Ма', 'ша'], ['С днём', 'рож', 'де', 'нья', 'те', 'бя']], LK_S = [0, 6, 12, 19, 25], LK_GAP = { 1: 1, 4: 1, 7: 1, 10: 1 };
const LK_CH = { 2: [48, 64, 67], 5: [43, 62, 65], 8: [43, 62, 65], 11: [48, 64, 67], 14: [48, 64, 70], 17: [41, 65, 69], 21: [48, 64, 67], 23: [43, 62, 65], 24: [48, 64, 67] };
GAMES.lakhta = {
  name: 'Огни Лахты', goal: 0, place: 'Лахта Центр',
  how: 'Башня знает одну песню. Нажимай на этаж, который загорелся, и сыграй её для всего города',
  init() { S = base({ i: 0, w: 0, li: LK_N.map(() => 0), combo: 0, rec: !!save.lak, n: 0, done: 0, miss: 0 }); if (!S.rec) S.lives = 0; this.geo(); },
  geo() {
    const b = H * .77, s = Math.min(2.7, (H * .77 - 104) / 216), y0 = b - 20 * s, h = (H * .77 - 124 - 20 * s) / 8; this.b = b; this.s = s; this.y0 = y0; this.h = h;
    const hw = q => { let a = 0, z = 1; for (let i = 0; i < 14; i++) { const m = (a + z) / 2, y = 3 * (1 - m) * (1 - m) * m * 70 + 3 * (1 - m) * m * m * 150 + m * m * m * 215; y < q ? a = m : z = m; } const m = a; return Math.pow(1 - m, 3) * 22 + 3 * Math.pow(1 - m, 2) * m * 24 + 3 * (1 - m) * m * m * 10; };
    this.poly = LK_N.map((_, r) => { const a = (20 * s + r * h) / s, z = (20 * s + (r + 1) * h - 3) / s; return [W / 2 - hw(a) * s, b - a * s, W / 2 + hw(a) * s, b - a * s, W / 2 + hw(z) * s, b - z * s, W / 2 - hw(z) * s, b - z * s]; });
  },
  lim() { return Math.max(.62, 1.75 - S.n * .02); },
  update(dt) {
    if (fxStep(dt)) return; for (let i = 0; i < 8; i++) S.li[i] = Math.max(0, S.li[i] - dt * 1.7); S.w += dt;
    if (S.done) { S.done += dt; if ((S.fw = (S.fw || 0) - dt) < 0) { S.fw = .32; burst(rnd(50, W - 50), rnd(H * .12, H * .5), LK_C, 26); snd('boom'); } for (let i = 0; i < 8; i++) if ((S.done * 9 | 0) % 8 === i) S.li[i] = 1; if (S.done > 4.2) { save.lak = 1; finish(); } return; }
    if (S.rec && S.w > this.lim()) { S.w = 0; S.combo = 0; hurt(W / 2, this.y0 - LK_T[S.i] * this.h - 40, 'Не успела!'); }
  },
  ring(r, i) { if (!AC) return; const f = 440 * Math.pow(2, (LK_N[r] + 72 - 69) / 12); tone(f, 0, 1.1, .2, 'sine'); tone(f * 2.76, 0, .4, .05, 'sine'); tone(f / 2, 0, .5, .07); const c = LK_CH[i]; if (c) c.forEach((n, j) => tone(440 * Math.pow(2, (n - 69) / 12), j * .03, 1.2, j ? .045 : .11, 'triangle')); },
  down(x, y) {
    if (S.done || S.end) return; const q = (this.y0 - y) / this.h, r = clamp(Math.floor(q), 0, 7), t = LK_T[S.i]; if (q < -.8 || q > 9) return;
    if (r === t || (q > t - .4 && q < t + 1.4)) {
      const fast = Math.max(0, Math.round(5 - S.w * 4)); S.combo++; S.n++; const add = 10 + fast; S.score += add; S.li[t] = 1; this.ring(t, S.i); burst(W / 2, this.y0 - (t + .5) * this.h, [LK_C[t], '#fff'], 8); if (fast > 2 && S.combo % 5 === 0) pop(W / 2, this.y0 - (t + 1) * this.h, pick(['Браво!', 'Маэстро!', 'Чисто!', 'Вот это слух!']), '#ffcf4a');
      S.i++; S.w = 0; if (S.i === 25) { if (S.rec) { S.i = 0; pop(W / 2, H * .3, 'На бис!', '#ffcf4a'); snd('win'); } else { S.done = .01; save.lak = 1; store(); snd('win'); } }
    } else { S.combo = 0; S.miss++; S.li[r] = .5; tone(150, 0, .16, .12, 'triangle', 110); if (S.rec) hurt(x, y - 20, 'Мимо!'); else pop(x, y - 20, 'Ля-ля... не то', '#cfd8ff'); }
  },
  move() {}, key(c) { const n = c.startsWith('Digit') ? +c[5] - 1 : c === 'Space' ? LK_T[S.i] : -1; if (n >= 0 && n < 8) this.down(W / 2, this.y0 - (n + .5) * this.h); },
  draw() {
    g.fillStyle = vgrad(0, H * .82, '#0b1036', '#27307c', '#7d4f9c'); g.fillRect(0, 0, W, H); stars(S.t, 60, H * .5); aurora(S.t, H * .1, .3 + (S.done ? .3 : 0));
    const b = this.b; g.globalAlpha = .75; for (let i = 0; i < 7; i++) house(i * 64 - 26, b + 2, 62, 40 + (i * 37 % 34), 9, PANEL[i % 4], seeded(i + 61), { panel: 1 }); g.globalAlpha = 1;
    g.fillStyle = vgrad(b, H, '#22408f', '#101d52'); g.fillRect(0, b, W, H - b); g.fillStyle = '#eef3ff'; g.fillRect(0, b - 2, W, 7);
    const cur = S.done || S.end ? -1 : LK_T[S.i], nx = S.done || S.end || (S.rec && S.n > 40) ? -1 : LK_T[(S.i + 1) % 25];
    // лучи
    for (let r = 0; r < 8; r++) { const y = this.y0 - (r + .5) * this.h, a = Math.max(S.li[r], r === cur ? .62 + .25 * Math.sin(S.t * 9) : 0); if (a > .03) at(W / 2, y, 1, () => { g.scale(1, this.h * .62 / 230); glow(0, 0, 230, LK_G[r], Math.min(1, a)); }); }
    lakhta(W / 2, b, this.s, 1);
    for (let r = 0; r < 8; r++) { const p = this.poly[r], y = this.y0 - (r + .5) * this.h, a = Math.max(.3, S.li[r], r === cur ? .8 + .2 * Math.sin(S.t * 9) : 0); g.globalAlpha = Math.min(1, a) * .9; poly(p, LK_C[r]); g.globalAlpha = 1; for (let q = 0; q < 6; q++) { const x = W / 2 + Math.cos(q * 2.4 + r) * Math.max(0, p[4] - W / 2 - 4) * .9 - 2.5; g.globalAlpha = .35 + a * .6; g.fillStyle = '#fff6cf'; g.fillRect(x, y - this.h * .28 + q % 3 * this.h * .22, 5, 4); } g.globalAlpha = 1; }
    if (nx >= 0 && nx !== cur) { const y = this.y0 - (nx + .5) * this.h; g.globalAlpha = .5; circ(W / 2, y, 11, null, '#fff', 2); g.globalAlpha = 1; }
    if (cur >= 0) {
      const y = this.y0 - (cur + .5) * this.h, u = S.rec ? 1 - S.w / this.lim() : .5 + .5 * Math.sin(S.t * 6), R = 21; glow(W / 2, y, 60, LK_G[cur], .9); circ(W / 2, y, R, '#fff', INK, 3); circ(W / 2, y, R + 3 + Math.max(0, u) * 19, null, LK_C[cur], 4); at(W / 2, y, 1, () => { ell(-4, 7, 5.500, 4.200, INK); line([.5, 7, .5, -10, 9, -6], INK, 3); });
      if (!S.rec && S.n < 4) { finger(W / 2 + 34, y + 26, S.t); box(W / 2 + 62, y - 17, 108, 32, 12, '#fffaf0', INK, 2.500); txt(['Жми сюда!', 'Ещё раз!', 'И выше!', 'Играешь!'][S.n], W / 2 + 116, y, 15, INK); }
    }
    if (S.done) { glow(80, H * .3, 110, GOLD, .5); glow(W - 80, H * .42, 110, GOLD, .5); slant('35', 80, H * .3, 92, -.06, S.t, '#ffd93b'); slant('35', W - 80, H * .42, 92, .06, S.t, '#ffd93b'); }
    // караоке
    const ph = LK_S.findIndex((v, i) => S.i < LK_S[i + 1]), P = ph < 0 ? 3 : ph, by = b + 26; box(16, by, W - 32, 46, 16, '#fffaf0', INK, 3); g.font = '800 20px Man'; let out = [], X = 0; LK_W[P].forEach((w, i) => { const sp = (i === 1 || (P === 2 ? i === 5 : i === 4)) ? 7 : 0; X += sp; out.push([w, X]); X += g.measureText(w).width; });
    out.forEach(([w, x], i) => { const on = S.i > LK_S[P] + i || S.done, now = S.i === LK_S[P] + i && !S.done; txt(w, W / 2 - X / 2 + x, by + 24, 20, on ? '#d92f6b' : now ? INK : '#9aa3c9', { a: 'left' }); });
    masha(52, H - 12, .86, { t: S.t, pose: S.li.some(v => v > .55) || S.done ? 'cheer' : 'stand', happy: S.combo > 2 || S.done, sad: S.end });
    duck(330, H - 16, 1.1, S.t, true); duck(364, H - 10, .85, S.t + 1, true);
  }
};
/* палец-подсказка */
function finger(x, y, t) { const q = Math.abs(Math.sin(t * 4)) * 9; at(x + q, y + q, 1, () => { box(-7, -20, 14, 30, 7, '#ffdac6', INK, 2.500); box(-14, 2, 30, 26, 10, '#ffdac6', INK, 2.500); box(-6, -4, 12, 14, 4, '#ffdac6'); line([3, 8, 3, 16], '#d99a86', 2); line([9, 9, 9, 16], '#d99a86', 2); }, -.5); }
