'use strict';
const $ = id => document.getElementById(id), ov = $('ov');
/* ---------- память ---------- */
const KEY = 'masha35'; let save = { got: {}, rec: {}, bonus: 0, seen: 0, cake: 0, gull: 0 };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (save.pend) { save.got[save.pend] = 1; delete save.pend; }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const IDS = ['order', 'lift', 'ice', 'net', 'bridge', 'tower'];
const cakeOpen = () => pieces() === 6 && !!(save.lak || save.cake);
const pieces = () => IDS.filter(k => save.got[k]).length;

/* ---------- звук ---------- */
let AC = null, muted = false, mGain = null;
try { muted = localStorage.getItem(KEY + 'mute') === '1'; } catch (e) {}
function audio() {
  if (!AC) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} try { AC = new (window.AudioContext || window.webkitAudioContext)(); mGain = AC.createGain(); mGain.gain.value = muted ? 0 : 1; const z = AC.createDynamicsCompressor(); z.threshold.value = -8; z.ratio.value = 6; mGain.connect(z); z.connect(AC.destination); song('box'); } catch (e) { return; } }
  if (AC.state !== 'running') AC.resume().catch(() => {});
}
function tone(f, at0, d, v, type, f2, dest) {
  if (!AC || (muted && !dest)) return; const o = AC.createOscillator(), q = AC.createGain(), t = AC.currentTime + at0;
  o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  q.gain.setValueAtTime(0.0001, t); q.gain.linearRampToValueAtTime(v, t + .012); q.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(q); q.connect(dest || mGain); o.start(t); o.stop(t + d + .03);
}
function snd(k) {
  if (k === 'good') { tone(660, 0, .1, .13); tone(990, .06, .14, .12); }
  else if (k === 'bad') tone(210, 0, .3, .16, 'sawtooth', 80);
  else if (k === 'jump') tone(320, 0, .15, .11, 'triangle', 640);
  else if (k === 'click') tone(520, 0, .05, .1, 'square');
  else if (k === 'tick') tone(880, 0, .06, .1, 'square');
  else if (k === 'puff') tone(500, 0, .12, .08, 'sine', 180);
  else if (k === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .08, .2, .12));
  else if (k === 'bell') { tone(988, 0, .5, .15, 'sine'); tone(784, .28, .7, .15, 'sine'); }
  else if (k === 'boom') tone(140, 0, .5, .14, 'triangle', 45);
}
// финал: та самая мелодия, что Юле понравилась, без изменений
const HB = [[60, .75], [60, .25], [62, 1], [60, 1], [65, 1], [64, 2], [60, .75], [60, .25], [62, 1], [60, 1], [67, 1], [65, 2], [60, .75], [60, .25], [72, 1], [69, 1], [65, 1], [64, 1], [62, 1], [70, .75], [70, .25], [69, 1], [65, 1], [67, 1], [65, 2.5]];
const hz = n => 440 * Math.pow(2, (n - 69) / 12); let hbOut = null;
function happyBirthday() { if (!AC || AC.state !== 'running') return .5; hbOut = AC.createGain(); hbOut.connect(mGain); let t = .1; for (const [n, d] of HB) { tone(hz(n), t, d * .46 + .1, .13, 0, 0, hbOut); tone(hz(n - 12), t, d * .46, .05, 'sine', 0, hbOut); t += d * .46; } return t + 1.4; }

/* ---------- окно ---------- */
let vw, vh, k = 1, dpr = 1, cap = 2.5;
function fit() {
  const w = innerWidth, h = innerHeight; let sw = w, sh = h;
  if (w / h > .66) { sh = Math.min(h - (h > 560 ? 36 : 0), 920); sw = Math.round(sh * .56); document.body.classList.add('big'); if (h <= 560) document.body.classList.remove('big'); } else document.body.classList.remove('big');
  const st = $('stage').style; st.width = sw + 'px'; st.height = sh + 'px'; st.left = (w - sw) / 2 + 'px'; st.top = (h - sh) / 2 + 'px';
  k = sw / W; H = sh / k; dpr = Math.min(window.devicePixelRatio || 1, cap, 1150 / sw); cv.width = Math.round(sw * dpr); cv.height = Math.round(sh * dpr); vw = sw; vh = sh;
}
addEventListener('resize', () => { fit(); if (scene === play && cur === 'lakhta' && S) GAMES.lakhta.geo(); }); fit(); cv.addEventListener('contextrestored', () => { redrawAll(); if (scene === map) buildMap(); });

/* ---------- панели ---------- */
let overlay = false, ovDown = false, ovT = 0;
function show(html, clear) { ov.innerHTML = html; ov.className = 'on' + (clear ? ' clear' : ''); overlay = true; ovDown = false; ovT = performance.now() + (S && S.fin ? 700 : 200); const b = ov.querySelector('button'); if (b && matchMedia('(hover:hover)').matches) b.focus({ preventScroll: true }); }
function hide() { ov.className = ''; ov.innerHTML = ''; overlay = false; if (document.activeElement) document.activeElement.blur(); }
ov.addEventListener('pointerdown', () => { const n = performance.now(); ovDown = n > ovT; if (!ovDown) ovT = Math.max(ovT, n + 380); }); // частые касания из игры не нажимают кнопки
ov.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || (e.detail && !ovDown)) return; audio(); snd('click'); const f = ACT[b.dataset.a]; if (f) f(b.dataset.v); });
const card = (h, body, btns) => `<div class="card" role="dialog"><h2>${h}</h2>${body}<div class="row">${btns.map(b => `<button class="${b[2] || ''}" data-a="${b[0]}" data-v="${b[3] || ''}">${b[1]}</button>`).join('')}</div></div>`;
const ACT = {
  start() { if (!history.state) hold(); hide(); go(story); },
  play(v) { hide(); cur = v; go(play); GAMES[v].init(); if (save.bonus) { save.bonus = 0; store(); } },
  again(v) { ACT.play(v || cur); },
  map() { hide(); go(map); },
  close() { hide(); },
  help(v) { ACT_help(v); },
  cake() { hide(); go(cake); },
  cakeGo(v) { hide(); cakeStart(v === 'mic'); },
  party() { hide(); go(party); },
  tele(v) { hide(); if (scene !== map) go(map); ACT_help(v); },
  list() { openList(); },
  gift() { hide(); save.got[cur] = 1; map.fly = { t: 0, n: IDS.indexOf(cur) }; store(); snd('bell'); go(map); },
  fin() { snd('win'); show(card('Конец', `<p>Торт съеден, свечки задуты, рекорды остались. Их можно улучшать хоть до следующего дня рождения</p><div class="recs">${SPOTS.map(i => `<span>${GAMES[i].name}</span><b>${save.rec[i] || 0}</b>`).join('')}</div>`, [['map', 'Улучшать рекорды'], ['party', 'Ещё раз салют', 'alt']])); }
};
function ACT_help(v) {
  const G = GAMES[v], r = save.rec[v];
  if (v === 'lakhta') { const n = pieces(); if (n < 6) return show(card('Лахта Центр', `<p>Самая высокая башня Европы пока молчит. Она заиграет, когда соберёшь все 6 кусочков</p><p class="sub">Сейчас: ${n} из 6</p>`, [['close', 'Понятно']])); return show(card(G.name, `<p>${G.how}</p>${save.lak ? `<p class="sub">Игра на рекорд: быстрее и три жизни${r ? '. Рекорд: ' + r : ''}</p>` : ''}`, [['play', save.lak ? 'На рекорд' : 'Играть', '', v], ['close', 'Потом', 'alt']])); }
  show(card(G.name, `<p>${G.how}</p><p class="sub">${save.got[v] ? 'Кусочек уже твой, теперь игра на рекорд' : G.aim + ', и кусочек твой'}${r ? '. Рекорд: ' + r : ''}</p>${save.bonus ? '<div class="badge">Бонус от курьера включён</div>' : ''}`, [['play', save.got[v] ? 'На рекорд' : 'Поехали', '', v], ['close', 'Потом', 'alt']]));
}
const won = () => scene === play && S && (S.clear || S.done), hold = () => { try { history.pushState(1, ''); } catch (e) {} };
function openList() {
  show(`<div class="card" role="dialog"><h2>Все игры</h2><p class="sub">Кусочков торта: ${pieces()} из 6</p><div class="list">${IDS.map(i => `<button data-a="tele" data-v="${i}"><span>${GAMES[i].name}</span><i>${save.rec[i] ? 'рекорд ' + save.rec[i] : save.got[i] ? 'готово' : 'ещё не играла'}</i></button>`).join('')}${pieces() === 6 ? `<button data-a="tele" data-v="lakhta"><span>Огни Лахты</span><i>${save.rec.lakhta ? 'рекорд ' + save.rec.lakhta : 'башня ждёт'}</i></button>` : ''}${cakeOpen() ? `<button data-a="cake"><span>Задуть свечки</span><i>${save.cake ? 'рекорд ' + save.cake.toFixed(1) + ' с' : 'торт ждёт'}</i></button>` : ''}</div><div class="row"><button data-a="close">${scene === play ? 'Продолжить игру' : 'Закрыть'}</button>${scene === play ? '<button class="alt" data-a="map">Выйти на карту</button>' : ''}</div></div>`);
}
$('bList').onclick = () => { audio(); if (scene === title || scene === story || won()) return; if (overlay) { if (!(scene === play && S && S.fin)) hide(); return; } openList(); };
function muteUI() { $('sOn').style.display = muted ? 'none' : ''; $('sOff').style.display = muted ? '' : 'none'; if (mGain) mGain.gain.value = muted ? 0 : 1; }
$('bSnd').onclick = () => { audio(); muted = !muted; try { localStorage.setItem(KEY + 'mute', muted ? '1' : '0'); } catch (e) {} muteUI(); };

/* ---------- сцены ---------- */
let scene, cur = null, T = 0, iris = 1;
function go(s) { if (scene && scene.leave) scene.leave(); scene = s; T = 0; iris = 0; S = s === play ? S : null; if (s.enter) s.enter(); $('bList').style.visibility = s === title || s === story ? 'hidden' : 'visible'; }

const title = {
  enter() { show('<div class="row start"><button data-a="start">Играть</button></div>', true); },
  draw() {
    g.fillStyle = vgrad(0, H, '#121a52', '#4a3f9c', '#c26bb0', '#ffb89a'); g.fillRect(0, 0, W, H); stars(T, 70, H * .5); aurora(T, H * .24, .62); glow(74, H * .4, 150, MOON, .5); circ(74, H * .4, 25, '#fff6da'); circ(67, H * .392, 5, '#ecdcb4'); circ(81, H * .41, 3.500, '#ecdcb4'); glow(W / 2, H * .74, 300, '255,150,120', .5);
    lakhta(330, H * .72, 1.25, 1); isaac(74, H * .73, 1.15);
    for (let i = 0; i < 6; i++) house(i * 72 - 18, H * .8, 70, 60 + (i * 31 % 42), 14, PASTEL[i % 6], seeded(i + 2));
    garland(-6, H * .685, W + 6, H * .69, 22, 17, T); g.fillStyle = vgrad(H * .78, H, '#ffffff', '#b9c8f2'); g.beginPath(); g.moveTo(0, H * .8); g.quadraticCurveTo(W / 2, H * .76, W, H * .81); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    pine(38, H * .86, 1.8, true); pine(366, H * .87, 2.1, true);
    lamp(118, H * .845); lamp(284, H * .845); glow(W / 2, H * .8, 150, WARM, .38);
    masha(W / 2, H * .865, 2.7, { t: T, pose: 'cheer' });
    vignette(); bounce('МАША', W / 2, H * .17, 78, '#fff', T); bounce('35 YEARS LATER', W / 2, H * .17 + 62, 31, '#ffcf4a', T + 1);
    snowfall(T, 60);
  }
};
function bounce(s, x, y, size, col, t) {
  g.font = '800 ' + size + 'px Man,system-ui,sans-serif'; const ws = [...s].map(c => g.measureText(c).width + size * .03); let X = x - ws.reduce((a, b) => a + b, 0) / 2;
  [...s].forEach((c, i) => { at(X + ws[i] / 2, y + Math.sin(t * 2.2 + i * .7) * size * .06, 1, () => { txt(c, size * .03, size * .07, size, INK, { s: INK, lw: size * .24 }); txt(c, 0, 0, size, col, { s: INK, lw: size * .17 }); }, Math.sin(i * 2.3 + 1) * .07); X += ws[i]; });
}
const LINES = ['29 декабря. Маша просыпается, а\u00a0торта\u00a0нет', 'Ночью его кусочки разлетелись по\u00a0всему Питеру', 'Собери 6 кусочков, и\u00a0можно задувать свечки'];
const storyLine = i => { const n = pieces(); return i < 2 || !n ? LINES[i] : n < 6 ? `${n} из\u00a06 уже нашлись. Ищем остальные!` : 'Все 6 кусочков нашлись! Торт\u00a0снова\u00a0дома'; };
const story = {
  update() { if (T > 3) { const i = (T - 3) / 3.4 | 0; if (i > 2) end(); } },
  draw() {
    if (T < 3) {
      const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#ff9f38'); q.addColorStop(.45, '#ffe45c'); q.addColorStop(1, '#ffb03e'); g.fillStyle = q; g.fillRect(0, 0, W, H); glow(W / 2, H * .45, 300, '255,245,170', .5);
      const cs = ['#4bb75c', '#c03f9a', '#2d9d94', '#ff6f8f', '#ff7d2e', '#3f8fe0']; [[60, .12, 58], [330, .2, 74], [200, .1, 34], [40, .34, 40], [360, .44, 44], [70, .74, 76], [300, .72, 56], [190, .86, 66], [375, .9, 50], [30, .95, 40], [180, .27, 30]].forEach((b, i) => bloom(b[0], b[1] * H + Math.sin(T * 1.300 + i) * 6, b[2], cs[i % 6], 6, T * (i % 2 ? .16 : -.16) + i));
      slant('35', W / 2, H * .4, 124, -.05, T); slant('years', W / 2, H * .4 + 100, 74, -.05, T); slant('later...', W / 2 + 4, H * .4 + 184, 70, -.05, T); vignette();
      return;
    }
    const t = T - 3, i = Math.min(2, t / 3.4 | 0), q = t - i * 3.4;
    g.fillStyle = vgrad(0, H, '#ffd9c2', '#f7b4c6'); g.fillRect(0, 0, W, H); const fy = H * .74;
    g.fillStyle = vgrad(fy, H, '#d99a6c', '#8e5540'); g.fillRect(0, fy, W, H); ell(200, fy + 46, 150, 24, '#d9447a'); ell(200, fy + 46, 134, 19, '#ff8fb5'); ell(200, fy + 46, 104, 13, '#ffd0e0'); g.fillStyle = '#fff'; g.fillRect(0, fy - 8, W, 9);
    glow(200, fy - 470, 260, WARM, .5); garland(-6, fy - 440, W + 6, fy - 440, 20, 15, T); box(110, fy - 390, 180, 170, 10, vgrad(fy - 390, fy - 220, '#17205c', '#6a5bb8'), '#fff', 9); g.save(); rr(114, fy - 386, 172, 162, 6); g.clip(); lakhta(200, fy - 215, .66, 1); g.restore(); line([200, fy - 388, 200, fy - 222], '#fff', 5); box(100, fy - 220, 200, 12, 5, '#fff', INK, 2);
    pine(52, fy + 14, 3, true);
    box(222, fy - 46, 130, 12, 5, '#8a5a3c', INK, 2.500); line([236, fy - 34, 236, fy + 22], INK, 6); line([338, fy - 34, 338, fy + 22], INK, 6); ell(287, fy - 48, 44, 8, '#fff', INK, 2.200);
    if (i === 0) txt('?', 287, fy - 86 + Math.sin(T * 5) * 4, 54, '#d92f6b', { s: '#fff', lw: 8 });
    if (i === 1) for (let n = 0; n < 6; n++) { const a = n * TAU / 6 + .4, d = q * 100; cakePiece(287 + Math.cos(a) * d - 40 * Math.min(1, q), fy - 80 + Math.sin(a) * d - q * 20, 1.5, true); }
    if (i === 2) for (let n = 0; n < 6; n++) cakePiece(62 + n * 55, fy - 440 + Math.sin(T * 4 + n) * 6, 1.45, q > n * .3 && (!pieces() || !!save.got[IDS[n]]));
    masha(150, fy + 44, 2.1, { t: T, pose: i === 2 ? 'cheer' : 'stand', home: true, hat: false, sad: i < 2 });
    vignette(); box(20, H - 134, W - 40, 88, 22, '#fffaf0', INK, 3.500); const words = storyLine(i).split(' '), rows = ['']; g.font = '800 18px Man'; words.forEach(w => { const l = rows.length - 1; if (g.measureText(rows[l] + ' ' + w).width > W - 84) rows.push(w); else rows[l] = (rows[l] + ' ' + w).trim(); }); rows.forEach((r, n) => txt(r, W / 2, H - 90 + (n - (rows.length - 1) / 2) * 25, 18, INK));
    txt('Касание: дальше', W / 2, H - 24, 13, '#fff');
  },
  down() { if (T < .5) return; if (T < 3) T = 3; else T = 3 + (((T - 3) / 3.4 | 0) + 1) * 3.4; snd('click'); }, key() { this.down(); }
};
function end() { save.seen = 1; store(); go(map); }

/* ---------- карта ---------- */
const MW = 1300, MH = 1500, CELL = 20, GW = MW / CELL, GH = MH / CELL;
const v0 = (x, y, w, h) => { if (w > h) { g.fillRect(x, y + 7, w, 5); g.fillRect(x, y + h - 12, w, 5); } };
const PTS = { order: [325, 372], lift: [470, 372], ice: [800, 640], net: [1120, 400], bridge: [740, 1016], tower: [810, 1392], lakhta: [245, 984] }, SPOTS = [...IDS, 'lakhta'];
const LABEL = { order: 'Машин диван', lift: 'Парадная', ice: 'Озеро Долгое', net: 'SkyNet', bridge: 'Нева', tower: 'Крыши центра', lakhta: 'Лахта' };
const ROADS = [[190, 380, 1300, 38], [190, 700, 1300, 38], [170, 1010, 1300, 34], [120, 1400, 1300, 36], [560, -10, 38, 1520, 1], [930, -10, 38, 1520, 1]];
let smoke = [], foot = [], cars = null, base0 = null, grid = null, M = { x: 398, y: 412, path: [], dir: 1, back: false, walk: false }, cou, gl, near = null, stick = null, camX = 0, camY = 0, say = null;
function buildMap() {
  const Z = 2; base0 = document.createElement('canvas'); base0.width = MW * Z; base0.height = MH * Z; const keep = g; g = base0.getContext('2d'); g.scale(Z, Z);
  grid = new Uint8Array(GW * GH); const block = (x, y, w, h) => { for (let j = Math.max(0, y / CELL | 0); j < Math.min(GH, Math.ceil((y + h) / CELL)); j++) for (let i = Math.max(0, x / CELL | 0); i < Math.min(GW, Math.ceil((x + w) / CELL)); i++) grid[j * GW + i] = 1; };
  const R = seeded(2912); CHIM = []; { const q = g.createLinearGradient(0, 0, MW, MH); q.addColorStop(0, '#c6d2f7'); q.addColorStop(.5, '#b2c0ee'); q.addColorStop(1, '#a9aee6'); g.fillStyle = q; } g.fillRect(0, 0, MW, MH);
  for (let i = 0; i < 210; i++) { const x = R() * MW, y = R() * MH, a = 22 + R() * 50, b = 7 + R() * 13; ell(x, y + 3, a, b, '#8f9dd833'); ell(x, y, a, b, '#dce5ff66'); } for (let i = 0; i < 900; i++) { g.fillStyle = R() > .5 ? '#ffffffcc' : '#8c9ad688'; g.fillRect(R() * MW, R() * MH, 1.600, 1.600); }
  // залив
  const gulf = () => { g.beginPath(); g.moveTo(0, 480); g.bezierCurveTo(120, 520, 90, 640, 150, 730); g.bezierCurveTo(200, 830, 110, 930, 140, 1080); g.lineTo(140, 1190); g.bezierCurveTo(90, 1280, 120, 1400, 60, 1500); g.lineTo(0, 1500); g.closePath(); };
  gulf(); g.strokeStyle = '#e6edff'; g.lineWidth = 15; g.stroke(); { const q = g.createLinearGradient(0, 480, 170, 1500); q.addColorStop(0, '#234a9a'); q.addColorStop(1, '#17306f'); g.fillStyle = q; } g.fill();
  g.fillStyle = '#fff'; g.fillRect(120, 1066, MW, 12); g.fillRect(120, 1190, MW, 12); g.fillStyle = '#b3a3a5'; g.fillRect(140, 1074, MW, 9); g.fillRect(120, 1185, MW, 9); { const q = g.createLinearGradient(0, 1083, 0, 1185); q.addColorStop(0, '#17306f'); q.addColorStop(.5, '#2a5bb0'); q.addColorStop(1, '#1d3f88'); g.fillStyle = q; } g.fillRect(138, 1083, MW, 102); { const q = g.createLinearGradient(136, 0, 300, 0); q.addColorStop(0, '#1d3f88'); q.addColorStop(1, 'rgba(29,63,136,0)'); g.fillStyle = q; g.fillRect(136, 1083, 170, 102); }
  for (let i = 0; i < 60; i++) { const x = R() * MW, y = 1092 + R() * 82; line([x, y, x + 9, y - 3, x + 18, y], '#ffffff4d', 2.200); } for (let i = 0; i < 22; i++) { const x = 8 + R() * 60, y = 560 + R() * 900; line([x, y, x + 9, y - 3, x + 18, y], '#ffffff4d', 2.200); }
  for (let i = 0; i < 16; i++) { const x = 180 + R() * 1080, y = 1100 + R() * 68; if (Math.abs(x - 579) > 60 && Math.abs(x - 949) > 60) ell(x, y, 9 + R() * 13, 5 + R() * 4, '#eaf6ff'); }
  block(0, 1070, MW, 125); for (let y = 480; y < MH; y += 20) block(0, y, y < 560 ? 90 : y < 1000 ? 170 : 130, 20);
  // дороги
  for (const [x, y, w, h] of ROADS) { box(x - 7, y - 5, w + 14, h + 14, 7, '#7f8dcc66'); box(x - 5, y - 5, w + 10, h + 10, 6, '#eef3ff'); }
  for (const [x, y, w, h] of ROADS) { g.fillStyle = '#7883b6'; g.fillRect(x, y, w, h); g.fillStyle = '#6671a6'; v0(x, y, w, h); }
  for (const o of ROADS) if (o[4]) { g.fillStyle = '#7883b6'; g.fillRect(o[0], o[1], o[2], o[3]); g.fillStyle = '#6671a6'; g.fillRect(o[0] + 7, o[1], 5, o[3]); g.fillRect(o[0] + 26, o[1], 5, o[3]); }
  for (const [x, y, w, h, v] of ROADS) for (let i = 10; i < (v ? h : w); i += 34) { g.fillStyle = '#f4f7ff'; v ? g.fillRect(x + w / 2 - 1.500, y + i, 3, 16) : g.fillRect(x + i, y + h / 2 - 1.500, 16, 3); }
  for (const bx of [560, 930]) { for (let i = 0; i < 4; i++) box(bx - 13, 1088 + i * 26, 64, 13, 5, '#8c97bd'); g.fillStyle = '#8b96c6'; g.fillRect(bx - 6, 1064, 50, 140); g.fillStyle = '#7883b6'; g.fillRect(bx, 1060, 38, 148); for (const q of [bx - 9, bx + 41]) { box(q, 1062, 6, 144, 3, '#5c6a9d'); for (let i = 0; i < 5; i++) { glow(q + 3, 1072 + i * 31, 24, WARM, .8); circ(q + 3, 1072 + i * 31, 3.200, '#ffdf88', INK, 1); } } for (let j = 1060; j < 1210; j += 20) for (let i = bx; i < bx + 40; i += 20) grid[(j / 20 | 0) * GW + (i / 20 | 0)] = 0; }
  // озеро
  ell(762, 566, 140, 68, '#7f8dcc55'); ell(760, 560, 134, 66, '#f3f7ff'); { const q = g.createLinearGradient(640, 505, 880, 615); q.addColorStop(0, '#d7f3ff'); q.addColorStop(.5, '#8cc6f0'); q.addColorStop(1, '#5a8fd6'); ell(760, 560, 124, 57, q); } for (let i = 0; i < 12; i++) { const a = R() * TAU, r = R() * .8, x = 760 + Math.cos(a) * 112 * r, y = 560 + Math.sin(a) * 48 * r; line([x, y, x + 20, y - 5], '#ffffffcc', 2.500); }
  for (let j = 500; j < 620; j += 20) { const q = Math.sqrt(Math.max(0, 1 - Math.pow((j + 10 - 560) / 64, 2))) * 126; block(760 - q, j, 2 * q, 20); }
  const occ = [[300, 150, 215, 215], [320, 430, 150, 130], [1000, 170, 220, 210], [620, 480, 285, 190], [140, 720, 200, 280], [150, 380, 130, 60], [240, 1210, 250, 160], [610, 1210, 90, 150], [980, 1215, 180, 160], [715, 1220, 190, 160], [610, 600, 160, 90], [985, 470, 130, 90], [690, 960, 100, 60], [600, 170, 100, 130]];
  const hits = (x, y, w, h) => occ.some(o => x < o[0] + o[2] && x + w > o[0] && y < o[1] + o[3] && y + h > o[1]) || ROADS.some(o => x < o[0] + o[2] + 12 && x + w > o[0] - 12 && y < o[1] + o[3] + 14 && y + h > o[1] - 8) || (y + h > 1050 && y < 1212) || (x < 185 && y + h > 440);
  // дома
  for (let y = 130; y < 1480; y += 14) for (let x = 60; x < 1230; x += 12) {
    const south = y > 760, w = south ? 60 + (R() * 26 | 0) : 72 + (R() * 36 | 0), h = south ? 42 + (R() * 14 | 0) : 58 + (R() * 28 | 0), d = 22;
    if (R() > .5 || hits(x - 9, y - h - d - 10, w + 18, h + d + 26)) continue;
    house(x, y, w, h, d, south ? PASTEL[R() * 6 | 0] : PANEL[R() * 4 | 0], R, { panel: !south }); occ.push([x - 9, y - h - d - 10, w + 18, h + d + 26]); block(x, y - h - d + 6, w, h + d - 8);
  }
  // главные места
  house(300, 362, 215, 172, 30, '#f3e2cf', seeded(7), { panel: 1 }); block(300, 170, 215, 180); for (const x of [318, 463]) { box(x - 3, 322, 34, 6, 2, '#d92f6b', INK, 1.600); box(x + 3, 330, 22, 32, 2, '#7a3f55', INK, 1.800); circ(x + 20, 347, 1.700, '#ffcf4a'); }
  box(364, 184, 86, 21, 6, '#fff', INK, 2); txt('Королёва', 407, 195, 13.500, INK);
  house(322, 552, 146, 74, 26, '#f8fbff', seeded(12)); block(322, 460, 146, 86); box(378, 484, 34, 34, 7, '#fff', '#e0304c', 3); g.fillStyle = '#e0304c'; g.fillRect(391.500, 489, 7, 24); g.fillRect(383, 497.500, 24, 7);
  house(1004, 376, 212, 122, 32, '#a9bdf2', seeded(31)); block(1004, 230, 212, 135); box(1040, 238, 140, 34, 9, '#2f3aa8', INK, 2.500); txt('SkyNet', 1110, 256, 21, '#fff'); line([1190, 224, 1190, 178], INK, 3); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(1190, 180, 9 + i * 8, -2.300, -.84); g.strokeStyle = '#3f6fe0'; g.lineWidth = 3; g.stroke(); } circ(1190, 179, 4, '#ff6f8f', INK, 1.500);
  box(606, 236, 84, 54, 8, '#dfe6f6', INK, 2.200); box(618, 258, 60, 32, 3, '#5a6cae', INK, 1.800); circ(648, 226, 17, '#2f6be0', INK, 2.200); txt('М', 648, 227.500, 20, '#fff'); block(606, 236, 84, 48);
  box(996, 496, 104, 48, 6, '#ffcf4a', INK, 2.200); for (let i = 0; i < 6; i++) box(993 + i * 18.500, 490, 18.500, 15, 4, i % 2 ? '#fff' : '#e0304c', INK, 1.300); txt('ШАВЕРМА', 1048, 526, 14.500, INK); block(996, 490, 104, 50);
  lakhta(245, 975, 1.05, 1); block(195, 930, 100, 45); block(220, 760, 50, 180);
  isaac(365, 1360, 1.2); block(310, 1230, 110, 128); admiral(1070, 1362, 1.15); block(1000, 1330, 142, 30); block(1050, 1240, 40, 100);
  for (let i = 0; i < 3; i++) house(718 + i * 62, 1366, 60, 58 + i * 13 % 22, 26, PASTEL[(i * 2 + 1) % 6], seeded(i + 40)); block(718, 1270, 186, 88);
  spas(658, 1360, 1.05); block(622, 1260, 72, 98);
  // ёлки
  for (let i = 0; i < 420; i++) { const x = 200 + R() * 1080, y = 90 + R() * 1390, s = .8 + R() * .6; if (hits(x - 10, y - 34, 20, 36)) continue; pine(x, y, s, R() > .75); occ.push([x - 22, y - 20, 44, 24]); }
  pine(400, 430 + 260, 1.700, true); glow(400, 650, 70, GOLD, .45);
  for (const [x, y, w, h, v] of ROADS) if (!v) for (let i = 60; i < w - 40; i += 124) { const lx = x + i; if (Math.abs(lx - 579) > 34 && Math.abs(lx - 949) > 34 && !IDS.some(q => Math.abs(PTS[q][0] - lx) < 52 && Math.abs(PTS[q][1] - y) < 70)) lamp(lx, y - 3); }
  glow(1110, 256, 120, '90,130,255', .55); glow(1048, 478, 70, WARM, .5); glow(648, 226, 50, '80,150,255', .8); glow(395, 501, 60, '255,120,140', .45); at(1110, 400, 1, () => { g.scale(1, .35); glow(0, 0, 130, '110,140,255', .6); }); const ch = CHIM; CHIM = null; smoke = ch.filter((_, i) => i % 2 === 0);
  g = keep;
}
const free = (x, y) => { const i = x / CELL | 0, j = y / CELL | 0; return x > 12 && y > 30 && x < MW - 12 && y < MH - 8 && !grid[j * GW + i]; };
function pathTo(tx, ty) {
  let a = (M.y / CELL | 0) * GW + (M.x / CELL | 0), b = -1, bd = 1e9;
  const prev = new Int32Array(GW * GH).fill(-1), q = [a]; prev[a] = a;
  for (let h = 0; h < q.length; h++) {
    const c = q[h], cx = c % GW, cy = c / GW | 0, d = Math.hypot(cx * CELL + 10 - tx, cy * CELL + 10 - ty); if (d < bd) { bd = d; b = c; }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 1 || ny < 2 || nx >= GW - 1 || ny >= GH) continue; const n = ny * GW + nx; if (grid[n] || prev[n] >= 0 || (dx && dy && (grid[cy * GW + nx] || grid[ny * GW + cx]))) continue; prev[n] = c; q.push(n); }
  }
  const p = []; while (b !== a && b >= 0) { p.unshift([b % GW * CELL + 10, (b / GW | 0) * CELL + 12]); b = prev[b]; }
  if (bd < 16 && p.length && free(tx, ty)) p[p.length - 1] = [tx, ty]; return p;
}
const ROUTE = [[579, 399], [579, 719], [949, 719], [949, 1027], [579, 1027], [579, 1417], [949, 1417], [949, 399]];
const px1 = document.createElement('canvas'); px1.width = px1.height = 1;
function mapLost() { if (g.isContextLost && /Chrome/.test(navigator.userAgent)) return false; try { const q = px1.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, 1, 1); q.drawImage(base0, 300, 300, 1, 1, 0, 0, 1, 1); return q.getImageData(0, 0, 1, 1).data[3] === 0; } catch (e) { return false; } }
const map = {
  enter() { if (base0 && mapLost()) redrawAll(); if (!base0) buildMap(); stick = null; M.path = []; near = null; for (const i of SPOTS) if (Math.hypot(PTS[i][0] - M.x, PTS[i][1] + 14 - M.y) < 27) near = i; if (!near && save.cake && Math.hypot(398 - M.x, 392 - M.y) < 22) near = 'cake'; if (!cou) { cou = { i: 2, x: 700, y: 719, wait: 0, flip: false }; gl = { x: 1000, y: 620, a: 0 }; } camX = clamp(M.x - W / 2, 0, MW - W); camY = clamp(M.y - H * .52, 0, MH - H); if (pieces() === 6 && !save.met) { save.met = 1; store(); setTimeout(() => { if (scene === map) { snd('bell'); show(card('Дзынь! Курьер', '<p>Торт собран, свечки доставлены! Осталось позвать весь город на праздник. Сыграй ему на Лахта Центре</p>', [['play', 'На Лахту!', '', 'lakhta'], ['close', 'Дойду сама', 'alt']])); } }, 2600); } },
  leave() { this.fly = null; say = null; },
  update(dt) {
    if (this.fly && !overlay) this.fly.t += dt;
    if (!cars) cars = [[300, 410, '#ffcf4a', 1, 74], [1100, 393, '#ff6f9f', -1, 60], [800, 730, '#7fd6ff', 1, 82], [420, 712, '#8ee0a8', -1, 66], [700, 1428, '#ff9a5a', 1, 70], [1000, 1410, '#c9a2ff', -1, 58], [1000, 1034, '#fff', 1, 64]];
    for (const c of cars) { const ax = (M.x - c[0]) * c[3], stop = Math.abs(M.y - c[1]) < 26 && ax > -8 && ax < 66; c[5] = lerp(c[5] === undefined ? 1 : c[5], stop ? 0 : 1, Math.min(1, dt * 6)); c[0] += c[3] * c[4] * c[5] * dt; if (c[0] > MW + 40) c[0] = 200; if (c[0] < 200) c[0] = c[3] > 0 ? 200 : MW + 40; }
    if (M.walk) { const l = foot[foot.length - 1]; if (!l || Math.hypot(l[0] - M.x, l[1] - M.y) > 13) { foot.push([M.x, M.y, foot.length % 2 ? 3 : -3, T]); if (foot.length > 44) foot.shift(); } }
    let dx = 0, dy = 0; if (!overlay) { dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0); dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0); }
    if (stick && stick.on) { dx = stick.dx; dy = stick.dy; } let sp = 175; const l = Math.hypot(dx, dy); M.walk = false;
    if (l > .15) { M.path = []; dx /= Math.max(1, l); dy /= Math.max(1, l); }
    else if (M.path.length && !overlay) { const [px, py] = M.path[0]; dx = px - M.x; dy = py - M.y; const d = Math.hypot(dx, dy); if (d < 5) { M.path.shift(); dx = dy = 0; M.walk = true; } else { dx /= d; dy /= d; } } else dx = dy = 0;
    if (dx || dy) { const nx = M.x + dx * sp * dt, ny = M.y + dy * sp * dt, by = M.path.length > 0; if (by || free(nx, M.y)) M.x = nx; if (by || free(M.x, ny)) M.y = ny; M.walk = true; if (Math.abs(dx) > .1) M.dir = dx > 0 ? 1 : -1; M.back = dy < -.75; }
    camX += (clamp(M.x - W / 2, 0, MW - W) - camX) * Math.min(1, dt * 7); camY += (clamp(M.y - H * .52, 0, MH - H) - camY) * Math.min(1, dt * 7);
    if (say) { say.t -= dt; if (say.t < 0) say = null; } if (overlay) return;
    // места
    let n = null; for (const i of SPOTS) if (Math.hypot(PTS[i][0] - M.x, PTS[i][1] + 14 - M.y) < 27) n = i; if (cakeOpen() && Math.hypot(398 - M.x, 392 - M.y) < 22) n = 'cake';
    if (n && n !== near) { near = n; M.path = []; stick = null; snd('good'); if (n === 'cake') show(card('Торт ждёт', '<p>Все кусочки на месте. 35 свечек горят, пора задувать</p>', [['cake', 'К торту!'], ...(save.cake ? [['party', 'Салют и поздравление', 'alt']] : []), ['close', 'Потом', 'alt']])); else ACT_help(n); } if (!n) near = null;
    // курьер
    if (cou.wait > 0) cou.wait -= dt; const [cx, cy] = ROUTE[cou.i], cd = Math.hypot(cx - cou.x, cy - cou.y); if (cd < 4) cou.i = (cou.i + 1) % ROUTE.length; else { cou.x += (cx - cou.x) / cd * 92 * dt; cou.y += (cy - cou.y) / cd * 92 * dt; if (Math.abs(cx - cou.x) > 5) cou.flip = cx < cou.x; }
    if (cou.wait <= 0 && !save.bonus && Math.hypot(cou.x - M.x, cou.y - M.y) < 42) { cou.wait = 25; save.bonus = 1; store(); snd('win'); say = { s: 'Бонус на следующую игру!', t: 2.8 }; }
    // чайка с шавермой
    gl.a += dt * .33; gl.x = 1010 + Math.cos(gl.a) * 190; gl.y = 610 + Math.sin(gl.a * 1.7) * 110; if (!gl.cd && Math.hypot(gl.x - M.x, gl.y - 20 - M.y + 40) < 48) { gl.cd = 20; save.gull++; store(); snd('good'); say = { s: 'Чайка: «Моя шаверма!»', t: 2.6 }; } gl.cd = Math.max(0, (gl.cd || 0) - dt);
  },
  draw() {
    const x = Math.round(camX * k * dpr) / (k * dpr), y = Math.round(camY * k * dpr) / (k * dpr), h = Math.min(H, MH - y); g.fillStyle = '#e8effb'; g.fillRect(0, 0, W, H); g.drawImage(base0, x * 2, y * 2, W * 2, h * 2, 0, 0, W, h);
    g.save(); g.translate(-x, -y); const vis = (a, b, m) => a > x - m && a < x + W + m && b > y - m && b < y + H + m;
    for (let i = 0; i < 46; i++) { const a = 130 + (i * 173.3 + T * 5) % 1160, b = 1092 + i * 37 % 86; if (!vis(a, b, 30) || Math.abs(a - 579) < 34 || Math.abs(a - 949) < 34) continue; g.globalAlpha = .28 + .28 * Math.sin(T * 2.300 + i * 2); ell(a, b, 9 + i % 4 * 4, 1.400, i % 4 ? '#9fcbff' : '#ffe0a0'); } for (let i = 0; i < 24; i++) { const a = 10 + i * 31 % 90, b = 560 + i * 89 % 900; if (!vis(a, b, 30)) continue; g.globalAlpha = .28 + .28 * Math.sin(T * 2 + i * 2); ell(a, b, 11, 1.400, '#9fcbff'); } g.globalAlpha = 1;
    foot.forEach((f, i) => { if (vis(f[0], f[1], 10)) { g.globalAlpha = i / 44 * .5; ell(f[0] + f[2], f[1] - 1, 2.600, 1.700, '#5a68ad'); } }); g.globalAlpha = 1;
    for (const [i, c] of smoke.entries()) if (vis(c[0], c[1] - 20, 40)) for (let j = 0; j < 4; j++) { const u = (T * .22 + j / 4 + i * .13) % 1; g.globalAlpha = (1 - u) * .42; circ(c[0] + Math.sin(u * 5 + i) * 5 + u * 13, c[1] - u * 40, 3 + u * 8, '#f2f4ff'); } g.globalAlpha = 1;
    if (vis(407, 320, 150)) garland(300, 214, 515, 214, 13, 15, T); if (vis(1110, 300, 160)) garland(1004, 300, 1216, 300, 12, 13, T + 1); for (const ry of [470, 640, 790, 930, 1260, 1340]) for (const rx of [556, 926]) if (vis(rx, ry, 60)) garland(rx, ry, rx + 46, ry, 7, 6, T + ry);
    if (M.path.length) { const e = M.path[M.path.length - 1]; ell(e[0], e[1], 13 + Math.sin(T * 7) * 3, 6 + Math.sin(T * 7) * 1.5, null, '#ff3f86', 3); }
    duck(690 + Math.sin(T * .3) * 22, 552, .72, T, Math.cos(T * .3) < 0); duck(822 + Math.sin(T * .4 + 2) * 18, 574, .62, T, Math.cos(T * .4 + 2) < 0);
    for (const i of SPOTS) { const [a, b] = PTS[i], on = i === 'lakhta' ? save.lak : save.got[i]; if (!vis(a, b, 70)) continue; at(a, b + 14, 1, () => { g.scale(1, .5); glow(0, 0, 48, on ? '110,240,160' : PINK, .75); }); ell(a, b + 14, 22 + Math.sin(T * 4) * 2, 9, on ? '#7fe0a355' : '#ff6f9f55', on ? '#35ad70' : '#ff3f86', 2.500); }
    const draw = [[M.y, () => masha(M.x, M.y, .92, { t: T, pose: M.walk ? 'walk' : 'stand', flip: M.dir < 0, back: M.back && M.walk })], [cou.y, () => courier(cou.x, cou.y, .95, T, cou.flip)], ...(cars || []).filter(c => vis(c[0], c[1], 50)).map(c => [c[1], () => car(c[0], c[1], c[2], c[3], T)])].sort((a, b) => a[0] - b[0]); draw.forEach(d => d[1]());
    for (const i of SPOTS) this.pin(PTS[i][0], PTS[i][1], LABEL[i], i === 'lakhta' ? save.lak : save.got[i], i.length, false, i); if (cakeOpen()) this.pin(398, 378, 'Торт', false, 1, true);
    gull(gl.x, gl.y - 40, 1, T, Math.sin(gl.a) > 0, true);
    if (say) { g.font = '800 14px Man'; const w = g.measureText(say.s).width + 26, sx = clamp(M.x, x + w / 2 + 8, x + W - w / 2 - 8); box(sx - w / 2, M.y - 112, w, 32, 13, '#fff', INK, 2.500); txt(say.s, sx, M.y - 95.500, 14, INK); }
    g.restore(); snowfall(T, 64, .95); vignette();
    // счёт
    box(10, 12, 208, 44, 15, '#fffaf0', INK, 3); IDS.forEach((i, n) => cakePiece(32 + n * 33, 34, .92, save.got[i] && !(this.fly && this.fly.n === n))); if (save.bonus) { box(10, 64, 126, 28, 11, '#ff3f86', INK, 2.500); txt('Бонус с собой', 73, 78.500, 13.500, '#fff'); }
    // стрелка к ближайшему
    if (!overlay && !M.walk) { const c = cakeOpen() ? (save.cake ? [] : [[398, 378]]) : pieces() === 6 ? [PTS.lakhta] : IDS.filter(i => !save.got[i]).map(i => PTS[i]); let b = null, bd = 1e9; for (const p of c) { const d = Math.hypot(p[0] - M.x, p[1] - M.y); if (d < bd) { bd = d; b = p; } } if (b && (b[0] < x + 20 || b[0] > x + W - 20 || b[1] < y + 70 || b[1] > y + H - 20)) { const a = Math.atan2(b[1] - M.y, b[0] - M.x); at(M.x - x + Math.cos(a) * 82, M.y - y - 30 + Math.sin(a) * 82, 1 + Math.sin(T * 6) * .1, () => poly([18, 0, -9, -14, -3, 0, -9, 14], '#ff3f86', INK, 2.800), a); } }
    if (this.fly) { const f = this.fly; const u = clamp((f.t - .5) / .9, 0, 1), e = u * u * (3 - 2 * u); cakePiece(lerp(M.x - x, 32 + f.n * 33, e), lerp(M.y - y - 96, 34, e) - Math.sin(e * Math.PI) * 50, lerp(2.4, .92, e), true); if (f.t > .5 && !f.s) { f.s = 1; snd('jump'); } if (u >= 1) { this.fly = null; snd('win'); say = { s: 'Уже ' + pieces() + ' из 6!', t: 2.4 }; } }
    if (stick && stick.on) { circ(stick.x, stick.y, 46, '#ffffff55', '#1b245066', 3); circ(stick.x + stick.dx * 32, stick.y + stick.dy * 32, 20, '#ffcf4a', INK, 3); }
    else if (!pieces() && T < 14 && !overlay && !M.walk) { box(W / 2 - 158, H - 84, 316, 50, 17, '#fffaf0', INK, 3); txt(matchMedia('(hover:hover)').matches ? 'Кликни на кусочек, и Маша пойдёт' : 'Коснись кусочка, и Маша пойдёт', W / 2, H - 58, 14, INK); }
  },
  pin(a, b, label, on, ph, big, id) {
    const y = b - 34 + Math.sin(T * 3 + ph) * 4; if (a < camX - 80 || a > camX + W + 80 || y < camY - 60 || y > camY + H + 60) return; glow(a, y, big ? 60 : 40, on ? '110,240,160' : GOLD, .6); poly([a - 7, y + 12, a + 7, y + 12, a, y + 23], INK); circ(a, y, big ? 23 : 17, on ? vgrad(y - 17, y + 17, '#b4f7cc', '#4cc583') : vgrad(y - 17, y + 17, '#ffe795', '#ffb02e'), INK, 2.800);
    if (on && save.cake) star(a, y + .5, 11, true); else if (on) line([a - 7, y, a - 2, y + 6, a + 8, y - 6], INK, 3.500); else if (id === 'lakhta') { const c = pieces() === 6 ? INK : '#8a7a55'; ell(a - 3.5, y + 6, 5, 3.8, c); line([a + .5, y + 6, a + .5, y - 9, a + 8, y - 6], c, 2.800); } else cakePiece(a, y, big ? 1.15 : .8, true);
    g.font = '800 13.5px Man'; const w = g.measureText(label).width + 16; box(a - w / 2, y - (big ? 50 : 43), w, 22, 9, '#fff', INK, 2.200); txt(label, a, y - (big ? 38.500 : 31.500), 13.500, INK);
  },
  down(x, y) { if (overlay) return; stick = { x, y, dx: 0, dy: 0, on: false }; },
  move(x, y, d) { if (!d || !stick) return; const dx = x - stick.x, dy = y - stick.y, l = Math.hypot(dx, dy); if (l > 14) stick.on = true; if (stick.on) { const q = Math.max(46, l); stick.dx = dx / q; stick.dy = dy / q; } },
  up(x, y) { if (stick && !stick.on && !overlay) { let tx = x + camX, ty = y + camY; for (const i of SPOTS) if (Math.abs(tx - PTS[i][0]) < 48 && ty > PTS[i][1] - 82 && ty < PTS[i][1] + 28) { tx = PTS[i][0]; ty = PTS[i][1] + 14; if (near === i) { ACT_help(i); stick = null; return; } } if (cakeOpen() && Math.abs(tx - 398) < 32 && ty > 290 && ty < 400) { tx = 398; ty = 392; if (near === 'cake') near = null; } M.path = pathTo(tx, ty); } stick = null; }
};

/* ---------- мини-игра ---------- */
const play = {
  update(dt) {
    if (overlay || !S || S.fin) return; const G = GAMES[cur];
    if (S.clear) { S.clear += dt; S.inv = 0; fxStep(dt); if (S.clear > .5 && S.clear < 1.7 && Math.random() < dt * 7) burst(rnd(60, W - 60), rnd(H * .2, H * .5), ['#ffcf4a', '#ff6f9f', '#7fd6ff', '#7fe0a3'], 14); if (S.clear > 2.6) finish(); return; }
    G.update(dt); if (S.fin) return;
    if (G.goal && !save.got[cur] && S.win) { S.clear = .01; S.end = 0; save.pend = cur; store(); snd('win'); setTimeout(() => snd('win'), 420); }
    const r = save.rec[cur]; if (save.got[cur] && r && S.score > r && !S.nr) { S.nr = 1; snd('win'); pop(W / 2, H * .32, 'Новый рекорд!', '#ffcf4a'); }
  },
  draw() {
    if (!S) return; g.save(); if (S.shake) g.translate(rnd(-5, 5), rnd(-5, 5)); GAMES[cur].draw(); vignette(); fxDraw(); g.restore();
    const s = Math.floor(S.score) + ''; g.font = '800 25px Man'; const w = Math.max(74, g.measureText(s).width + 32); box(10, 12, w, 44, 15, '#fffaf0', INK, 3); txt(s, 10 + w / 2, 35, 25, INK);
    const G = GAMES[cur]; if (cur !== 'lakhta' && !save.got[cur]) { const p = clamp(S.prog || 0, 0, 1); box(w + 18, 20, 86, 28, 11, '#1b2450cc', '#ffffff88', 1.500); if (p > .02) box(w + 21, 23, 80 * p, 22, 8, p >= 1 ? '#7fe0a3' : '#ff6f9f'); cakePiece(w + 101, 34, .85, p >= 1); } else if (cur !== 'lakhta' || S.rec) { const b = Math.max(save.rec[cur] || 0, S.score | 0); box(w + 18, 20, 116, 28, 11, S.nr ? '#ff3f86' : '#1b2450cc'); txt(S.nr ? 'Рекорд!' : 'Рекорд ' + b, w + 76, 34.500, 13.500, '#fff'); }
    if (S.lives > 0 || !['net', 'tower', 'lakhta'].includes(cur)) for (let i = 0; i < Math.max(3, S.lives); i++) heart(26 + i * 28, 77, .92, i < S.lives);
    if (S.clear) {
      const t = S.clear, u = clamp(t * 2.4, 0, 1), sz = 5.2 * (1 + Math.sin(u * Math.PI) * .25) * Math.min(1, u * 1.3) * (t > 2.1 ? Math.max(.2, 1 - (t - 2.1) * 1.9) : 1), y = H * .4 - (t > 2.1 ? (t - 2.1) * 420 : 0);
      g.fillStyle = 'rgba(16,20,60,' + Math.min(.62, t * 1.5) + ')'; g.fillRect(-9, -9, W + 18, H + 18);
      at(W / 2, y, 1, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12, R = 250 * u; poly([0, 0, Math.cos(a) * R, Math.sin(a) * R, Math.cos(a + .2) * R, Math.sin(a + .2) * R], '#ffd86a2e'); } }, t * .5);
      glow(W / 2, y, 190 * u, GOLD, .7); cakePiece(W / 2, y, sz, true); fxDraw();
      if (t > .35) { bounce('КУСОЧЕК ТВОЙ!', W / 2, H * .4 + 128, 37, '#ffcf4a', S.t); IDS.forEach((i, n) => cakePiece(W / 2 - 100 + n * 40, H * .4 + 186, 1.05, save.got[i] || i === cur)); }
    }
  },
  down(x, y) { if (!overlay && S && !S.fin && !S.end && !S.clear) GAMES[cur].down(x, y); }, move(x, y, d) { const G = GAMES[cur]; if (!overlay && G.move && !S.clear) G.move(x, y, d); }, key(c) { if (!overlay && GAMES[cur].key && !S.fin && !S.clear) GAMES[cur].key(c); }
};
function finish() {
  if (S.fin) return; S.fin = true; delete save.pend; const G = GAMES[cur], sc = Math.floor(S.score), old = save.rec[cur] || 0, best = sc > old, first = !save.got[cur] && !!S.win && cur !== 'lakhta'; if (best) save.rec[cur] = sc; if (!first && G.goal && !save.got[cur]) { save.fail = save.fail || {}; save.fail[cur] = (save.fail[cur] || 0) + 1; } if (first) { save.got[cur] = 1; map.fly = { t: 0, n: IDS.indexOf(cur) }; } store(); if (first || (best && old)) snd('win');
  const left = 6 - pieces(), num = `<div class="num">${sc}</div><p class="sub">Рекорд: ${save.rec[cur] || 0}</p>`;
  if (cur === 'lakhta') { const f = !S.rec; return show(card(f ? 'Лахта сияет!' : best && old ? 'Новый рекорд!' : 'Концерт окончен', f ? '<p>Тебя услышал весь Питер, и гости уже в пути. Осталось главное: задуть 35 свечек</p>' : num, f ? [['cake', 'К торту!'], ['map', 'Ещё погуляю', 'alt']] : [['again', 'Ещё раз'], ['map', 'На карту', 'alt']])); }
  if (first) return show(card(left ? 'Есть кусочек торта!' : 'Торт собран!', `<div class="badge">Игра пройдена<br>${left ? 'Осталось кусочков: ' + left : 'Все 6 кусочков у тебя'}</div><p>Теперь здесь можно играть без конца и улучшать свой рекорд: ${save.rec[cur] || 0}</p>`, [['map', left ? 'За следующим' : 'Дальше'], ['again', 'Играть на рекорд', 'alt']]));
  if (!save.got[cur]) { const n = save.fail[cur]; return show(card(n > 2 ? 'Курьер спешит на помощь' : 'Почти!', `<div class="badge no">Пройдено ${Math.min(99, Math.round((S.prog || 0) * 100))}%</div><p>${n > 2 ? 'Он может сам привезти этот кусочек, чтобы свечки не ждали. А игра останется здесь, на рекорд' : 'В следующий раз будет полегче'}</p>`, n > 2 ? [['gift', 'Пусть привезёт'], ['again', 'Ещё попытка', 'alt']] : [['again', 'Ещё раз'], ['map', 'На карту', 'alt']])); }
  show(card(best && old ? 'Новый рекорд!' : 'Неплохо!', num, [['again', 'Ещё раз'], ['map', 'На карту', 'alt']]));
}

/* ---------- торт ---------- */
let C = null, mic = null;
const FRUIT = {
  straw() { g.beginPath(); g.moveTo(0, 17); g.bezierCurveTo(-17, 6, -16, -11, -5, -11); g.quadraticCurveTo(0, -13, 5, -11); g.bezierCurveTo(16, -11, 17, 6, 0, 17); g.closePath(); g.fillStyle = vgrad(-12, 17, '#ff6a5e', '#d3162f'); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.800; g.stroke(); g.beginPath(); g.moveTo(0, 10); g.bezierCurveTo(-8, 4, -8, -6, 0, -6); g.bezierCurveTo(8, -6, 8, 4, 0, 10); g.fillStyle = '#ffb9a8'; g.fill(); for (const q of [[-9, -3], [9, -3], [-7, 4], [7, 4], [-3, 12], [3, 12]]) ell(q[0], q[1], .9, 1.400, '#ffe08a'); poly([0, -9, -10, -13, -4, -14, -2, -19, 1, -14, 8, -16, 6, -12, 11, -9], '#5dbb4e', INK, 1.300); },
  kiwi() { circ(0, 0, 14, '#8b6a3c', INK, 1.800); circ(0, 0, 12, '#8fd03c'); circ(0, 0, 9, '#a9e04f'); ell(0, 0, 4.500, 3.600, '#f4f7d5'); for (let i = 0; i < 13; i++) { const a = i * TAU / 13; ell(Math.cos(a) * 6.800, Math.sin(a) * 6.800, 1.100, 1.100, '#24301a'); } },
  black() { for (const q of [[0, -5], [-5, -2], [5, -2], [-3, 3], [3, 3], [0, 0], [0, 6]]) { circ(q[0], q[1], 4, '#33265e', INK, 1); circ(q[0] - 1.200, q[1] - 1.300, 1.100, '#8d7fd0'); } },
  rasp() { for (const q of [[0, -5], [-5, -2], [5, -2], [-3, 3], [3, 3], [0, 0], [0, 6]]) { circ(q[0], q[1], 4, '#d81e4a', '#7a1233', 1); circ(q[0] - 1.200, q[1] - 1.300, 1.100, '#ff9ab0'); } },
  pine() { poly([-12, 9, 8, -13, 15, 5, 2, 14], vgrad(-13, 14, '#fff07a', '#f2b829'), INK, 1.800); line([-6, 6, 8, -7], '#d99a1e88', 1.300); line([0, 9, 10, -1], '#d99a1e88', 1.300); }
};
function bloom(x, y, r, c, lw, rot) { at(x, y, 1, () => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i * TAU / 60, q = r * (.72 + .28 * Math.cos(a * 6)); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); circ(0, 0, r * .24, null, c, lw); }, rot || 0); }
function slant(str, x, y, size, rot, t, col) { col = col || '#1d4fb4'; at(x, y, 1, () => { g.transform(1, 0, -.16, 1, 0, 0); g.font = '800 ' + size + 'px Man'; const ws = [...str].map(c => g.measureText(c).width + size * .02); let X = -ws.reduce((a, b) => a + b, 0) / 2; [...str].forEach((c, i) => { at(X + ws[i] / 2, (i % 2 ? -1 : 1) * size * .035 + (t === undefined ? 0 : Math.sin(t * 2.500 + i * .6) * size * .05), 1, () => txt(c, 0, 0, size * (i % 3 === 1 ? 1.060 : 1), col, { s: col, lw: size * .05 }), ((i * 7) % 5 - 2) * .035); X += ws[i]; }); }, rot); }
const TA = 164, TB = 112;
function drawCake(cy) {
  ell(W / 2, cy + 142, 190, 30, '#1b245040');
  const zig = (rx, ry, y, c) => { g.beginPath(); for (let i = 0; i <= 120; i++) { const a = i * TAU / 120, q = i % 2 ? 1 : .965; g.lineTo(W / 2 + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.500; g.stroke(); }; zig(190, 128, cy + 50, vgrad(cy - 60, cy + 180, '#ffe7a0', '#c98f2f'));
  // бока в миндале
  g.beginPath(); g.moveTo(W / 2 - TA, cy); g.lineTo(W / 2 - TA, cy + 46); g.ellipse(W / 2, cy + 46, TA, TB, 0, Math.PI, 0, true); g.lineTo(W / 2 + TA, cy); g.closePath(); const q = g.createLinearGradient(36, 0, 364, 0); q.addColorStop(0, '#ffeccb'); q.addColorStop(.5, '#f7cf97'); q.addColorStop(1, '#c98d5a'); g.fillStyle = q; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  for (let i = 0; i < 74; i++) { const a = Math.PI * (.02 + .96 * i / 73), h = 12 + i * 17 % 32; at(W / 2 + Math.cos(a) * (TA - 3), cy + Math.sin(a) * (TB - 3) + h, 1, () => ell(0, 0, 6.500, 3.300, i % 3 ? '#fff0d2' : '#e9b877', '#a8703f', 1), i * 1.300); }
  // крем
  ell(W / 2, cy, TA, TB, null, INK, 5); { const z = g.createRadialGradient(W / 2 - 40, cy - 40, 10, W / 2, cy, 170); z.addColorStop(0, '#ffffff'); z.addColorStop(1, '#f6e6d8'); ell(W / 2, cy, TA, TB, z); }
  for (let i = 0; i < 34; i++) { const a = i * TAU / 34, x = W / 2 + Math.cos(a) * (TA - 5), y = cy + Math.sin(a) * (TB - 5); ell(x + 1, y + 3, 14, 10, '#dcc0b8'); ell(x, y, 13, 9, '#fffdf8'); g.beginPath(); g.arc(x, y, 5, a, a + 4); g.strokeStyle = '#e7cfc4'; g.lineWidth = 1.800; g.stroke(); }
  // табличка
  rr(W / 2 - 91, cy - 45, 182, 90, 36); g.strokeStyle = '#e3cbbd'; g.lineWidth = 17; g.stroke(); g.strokeStyle = '#fffdf8'; g.lineWidth = 13; g.stroke();
  rr(W / 2 - 88, cy - 42, 176, 84, 33); const p = g.createLinearGradient(112, cy - 42, 288, cy + 42); p.addColorStop(0, '#ffb545'); p.addColorStop(.5, '#ffe65e'); p.addColorStop(1, '#ffc04a'); g.fillStyle = p; g.fill(); g.save(); g.clip();
  bloom(W / 2 + 6, cy - 31, 14, '#4bb75c', 2.400, .3); bloom(W / 2 + 70, cy - 22, 17, '#c03f9a', 2.600, .8); bloom(W / 2 + 40, cy + 32, 17, '#2d9d94', 2.600); bloom(W / 2 - 56, cy + 30, 18, '#ff6f8f', 2.600, .5); bloom(W / 2 - 74, cy - 30, 13, '#ff8a3c', 2.400); g.restore();
  slant('35 years later...', W / 2, cy + 1, 22, .06);
  // фрукты
  const F = ['straw', 'rasp', 'pine', 'straw', 'black', 'kiwi']; for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (i + .5) * TAU / 18, f = F[i % 6], sc = f === 'black' || f === 'rasp' ? .95 : .9; const x = W / 2 + Math.cos(a) * (TA - 19), y = cy + Math.sin(a) * (TB - 15); ell(x + 2, y + 9, 12, 5, '#7a3a4a33'); at(x, y, sc, FRUIT[f], f === 'straw' ? Math.cos(a) * .7 : a); }
}
function makeCandles() { const c = []; for (let i = 0; i < 35; i++) { const a = -Math.PI / 2 + i * TAU / 35, z = i % 2 ? 1 : .955; c.push({ x: W / 2 + Math.cos(a) * 121 * z, dy: Math.sin(a) * 78 * z, on: true, hp: 1, c: ['#7fd6ff', '#ff8fb5', '#8ee0a8', '#ffcf4a'][i % 4] }); } return c.sort((a, b) => a.dy - b.dy); }
const cakeY = () => Math.max(H * .53, 372);
function cakeStart(useMic) {
  C.go = true; C.t = 0;
  if (useMic && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) (() => { try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) {} })(), navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(st => { if (scene !== cake) { st.getTracks().forEach(t => t.stop()); return; } audio(); const an = AC.createAnalyser(); an.fftSize = 1024; AC.createMediaStreamSource(st).connect(an); mic = { st, an, buf: new Uint8Array(an.fftSize) }; C.mic = true; C.t = 0; }).catch(() => { C.note = 'Микрофон закрыт, туши пальцем'; if (C.c.every(c => c.on)) C.t = 0; });
}
const cake = {
  enter() { S = base({}); C = { c: makeCandles(), t: 0, go: false, last: null, wind: 0, acc: 0, relit: false }; show(card('35 свечек', '<p>Задуй все как можно быстрее. Можно по-настоящему подуть в микрофон, можно водить пальцем по огонькам</p><p class="sub">Звук никуда не отправляется и не записывается</p>', [['cakeGo', 'Дуть в микрофон', '', 'mic'], ['cakeGo', 'Тушить пальцем', 'alt', 'tap']])); },
  leave() { if (mic) { mic.st.getTracks().forEach(t => t.stop()); mic = null; } try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {} S = null; },
  puff(c) { if (!c.on || !C.go || C.done) return; c.on = false; c.off = C.t; snd('puff'); S.fx.push({ p: 1, x: c.x, y: cakeY() + c.dy - 34, vx: rnd(-12, 12), vy: -190, c: '#cfd6ee', t: .1 }); },
  update(dt) {
    fxStep(dt); if (!C.go || overlay) return; if (!C.done) C.t += dt; C.wind = Math.max(0, C.wind - dt * 2.500);
    if (mic) { mic.an.getByteTimeDomainData(mic.buf); let q = 0; for (const v of mic.buf) q += (v - 128) * (v - 128); const r = Math.sqrt(q / mic.buf.length) / 128; C.floor = C.floor === undefined ? r : r < C.floor ? r : lerp(C.floor, r, dt * .05); if (r > Math.max(.07, C.floor * 2.500)) { C.wind = Math.min(1.500, C.wind + dt * 7); C.acc += dt * (11 + r * 45); while (C.acc > 1) { C.acc--; const on = C.c.filter(c => c.on); if (on.length) this.puff(pick(on)); } } }
    const on = C.c.filter(c => c.on).length;
    if (!on && !C.relit) { C.relit = true; C.re = .7; } if (C.re) { C.re -= dt; if (C.re <= 0) { C.re = 0; for (let i = 0; i < 5; i++) { const c = C.c[(i * 8 + 3) % 35]; c.on = true; c.hp = 1; } C.note = 'Ой, они волшебные! Ещё разок'; C.noteT = 2.400; snd('jump'); } }
    else if (!on && C.relit && !C.done) { C.done = .01; if (!save.cake || C.t < save.cake) save.cake = +C.t.toFixed(1); store(); snd('win'); burst(W / 2, cakeY() - 40, ['#ffcf4a', '#ff6f9f', '#7fd6ff', '#7fe0a3'], 60); }
    if (C.done) { C.done += dt; if (C.done > 1.700) { const t = C.t; go(party); party.time = t; } }
  },
  draw() {
    const cy = cakeY(), n = C.c.filter(c => c.on).length, lum = n / 35; g.fillStyle = vgrad(0, H, '#1a1f4c', '#3b2a66'); g.fillRect(0, 0, W, H);
    const q = g.createRadialGradient(W / 2, cy - 30, 10, W / 2, cy - 30, 330); q.addColorStop(0, `rgba(255,190,110,${.2 + lum * .55})`); q.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) glow((i * 97 + Math.sin(T * .3 + i) * 14) % W, (i * 71) % (H * .5) + 60, 16 + i % 4 * 9, [GOLD, PINK, CYAN, WARM][i % 4], .2 + .14 * Math.sin(T + i)); garland(-6, 190, W + 6, 190, 18, 15, T);
    for (let i = 0; i < 9; i++) { const x = i * 50, y = 116 + Math.sin(i / 8 * Math.PI) * 24; if (i < 8) line([x, y, x + 50, 116 + Math.sin((i + 1) / 8 * Math.PI) * 24], '#8f9ad0', 2); poly([x + 12, y + 3, x + 40, y + 3, x + 26, y + 34], ['#ff6f9f', '#ffcf4a', '#7fd6ff', '#7fe0a3'][i % 4], INK, 2); }
    masha(W / 2, cy - 84, 1.9, { t: T, pose: C.done ? 'cheer' : 'stand', home: true, hat: false, party: true, happy: C.done || C.wind > .3, shadow: false });
    const ty = cy + 60; box(-20, ty, W + 40, H, 0, '#8a4f78', INK, 3); for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(i * 50, ty + 4, 25, 0, Math.PI); g.fillStyle = '#fff4e0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); } g.fillStyle = '#fff4e0'; g.fillRect(-5, ty, W + 10, 6);
    stamp('cake', 0, cy, 0, 130, W, 330, () => drawCake(0));
    C.c.forEach((c, i) => { const y = cy + c.dy; box(c.x - 3, y - 25, 6, 27, 2, c.c, INK, 1.600); line([c.x, y - 25, c.x, y - 29], INK, 1.600); if (c.on) { glow(c.x, y - 34, 24 + Math.sin(T * 11 + i) * 2, WARM, .62); g.save(); g.translate(c.x, y - 28); g.transform(1, 0, Math.sin(T * 7 + i) * .1 - C.wind * .5, 1, 0, 0); flame(0, 0, 1.15, T + i); g.restore(); } });
    vignette(); fxDraw();
    if (C.go) { box(10, 12, 92, 44, 15, '#fffaf0', INK, 3); txt(C.t.toFixed(1) + ' с', 56, 35, 21, INK); box(110, 12, 100, 44, 15, '#ffcf4a', INK, 3); txt(n + ' из 35', 160, 35, 18, INK); if (!C.done) { const s = C.note || (mic ? 'Дуй в телефон! Пальцем тоже можно' : 'Води пальцем по огонькам'); box(24, H - 82, W - 48, 48, 17, '#fffaf0', INK, 3); txt(s, W / 2, H - 57, 15.500, INK); } }
  },
  hit(x, y, d) { const cy = cakeY(); for (const c of C.c) if (c.on && Math.hypot(c.x - x, cy + c.dy - 30 - y) < 21) { c.hp -= d; if (c.hp <= 0) this.puff(c); } },
  down(x, y) { if (overlay || !C.go) return; C.last = [x, y]; this.hit(x, y, .5); }, move(x, y, d) { if (!d || !C.last || !C.go) return; const [a, b] = C.last, l = Math.hypot(x - a, y - b), n = Math.ceil(l / 9); for (let i = 1; i <= n; i++) this.hit(lerp(a, x, i / n), lerp(b, y, i / n), l / n / 34); C.wind = Math.min(1, C.wind + l / 200); C.last = [x, y]; }, up() { if (C) C.last = null; }
};
const party = {
  time: 0,
  enter() { this.f = []; this.n = 0; this.shown = false; this.hb = 0; },
  leave() { if (hbOut) { hbOut.gain.value = 0; hbOut = null; } },
  update(dt) {
    if ((this.hb -= dt) <= 0) this.hb = happyBirthday();
    if ((this.n -= dt) < 0) { this.n = rnd(.35, .8); this.f.push({ x: rnd(50, W - 50), y: rnd(H * .1, H * .36), t: 0, c: pick(['#ffcf4a', '#ff6f9f', '#7fd6ff', '#8ee0a8', '#c9a2ff']), k: pick([1, 2]) }); if (T > 1) snd('boom'); } this.f.forEach(f => f.t += dt); this.f = this.f.filter(f => f.t < 1.800);
    if (T > 2.6 && !this.shown) { this.shown = true; const sum = IDS.reduce((a, i) => a + (save.rec[i] || 0), 0); show(card('Маша, с 35-летием!', `<p>Пусть ветер с Невы дует только в спину, мосты сводятся ровно к твоему приходу, а солнце заглядывает в Питер чаще, чем обещали. Пусть в каждом заказе будет то, чего хотелось, и что-то хорошее сверху</p><p>И пусть 35 years later всё самое интересное только начинается</p><p>Юля</p><p class="sub">${this.time ? 'Свечки: ' + this.time.toFixed(1) + ' с. ' : ''}Сумма рекордов: ${sum}</p>`, [['close', 'Смотреть салют'], ['fin', 'Дальше', 'alt']]), true); }
  },
  draw() {
    g.fillStyle = vgrad(0, H, '#0d1238', '#2b2f78', '#7a4f95'); g.fillRect(0, 0, W, H); stars(T, 80, H * .55); aurora(T, H * .06, .4);
    for (const f of this.f) { glow(f.x, f.y, 150, { '#ffcf4a': GOLD, '#ff6f9f': PINK, '#7fd6ff': CYAN, '#8ee0a8': '120,240,160', '#c9a2ff': '190,140,255' }[f.c], clamp(1 - f.t * .8, 0, .8)); const p = Math.min(1, f.t / .7), e = 1 - Math.pow(1 - p, 3); g.globalAlpha = clamp(1.900 - f.t * 1.150, 0, 1); for (let r = 1; r <= 2; r++) for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + r * .2, d = e * (r * 38 + f.k * 10); line([f.x + Math.cos(a) * d * .8, f.y + Math.sin(a) * d * .8 + f.t * f.t * 16, f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + f.t * f.t * 18], r === 1 ? '#fff' : f.c, 3); } g.globalAlpha = 1; }
    const b = H * .56; lakhta(318, b, 1.15, 1); isaac(78, b + 4, 1); for (let i = 0; i < 6; i++) house(i * 72 - 18, b + 52, 70, 50 + (i * 31 % 32), 12, PASTEL[i % 6], seeded(i + 2)); garland(-6, b - 14, W + 6, b - 14, 16, 16, T); g.fillStyle = vgrad(b + 50, H, '#dfe7ff', '#8d9bdc'); g.fillRect(0, b + 50, W, H); lamp(28, b + 74); lamp(232, b + 74); rainbowCat(((T * 55) % (W + 420)) - 90, b - 150 + Math.sin(T * 2) * 14, T); gull(58 + Math.sin(T * .7) * 18, b + 20 + Math.sin(T * 1.6) * 8, 1.05, T, Math.cos(T * .7) < 0, true); item('dog', 226, b + 112 - Math.abs(Math.sin(T * 5)) * 9, 1.35, 0); courier(330, b + 118, 1.500, T, true); if (T > 1 && !overlay) { label('Заказ № 35 доставлен', 288, b + 176); for (let i = 0; i < 5; i++) star(238 + i * 24, b + 146, 10, T % 6 > 1 + i * .3); } masha(W / 2 - 30, b + 128, 2, { t: T, pose: 'cheer', happy: true }); duck(64, b + 124, 1.200, T, false); snowfall(T, 60); vignette();
    if (this.shown && !overlay) { box(W / 2 - 140, H - 76, 280, 46, 17, '#fffaf0', INK, 3); txt('Касание: дальше', W / 2, H - 52, 16, INK); }
  },
  down() { if (this.shown && !overlay) ACT.fin(); }
};

/* ---------- ввод ---------- */
let pid = null; const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
cv.addEventListener('pointerdown', e => { e.preventDefault(); audio(); stick = null; pid = e.pointerId; try { cv.setPointerCapture(pid); } catch (x) {} if (scene.down) scene.down(...pos(e)); });
cv.addEventListener('pointermove', e => { if (pid === null && e.pointerType === 'touch') pid = e.pointerId; if (scene.move && (e.pointerId === pid)) scene.move(...pos(e), true); });
const pu = e => { if (e.pointerId !== pid) return; pid = null; if (scene.up) scene.up(...pos(e)); }; cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', e => { if (e.pointerId === pid) { pid = null; stick = null; } });
document.addEventListener('touchmove', e => { if (!ov.contains(e.target)) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.code === 'Escape' && scene !== title && scene !== story) { $('bList').onclick(); return; } if (e.target.tagName === 'BUTTON') return; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (!keys[e.code]) { audio(); if (scene.key && !overlay) scene.key(e.code); } keys[e.code] = true; }); addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const q in keys) keys[q] = false; });
document.addEventListener('visibilitychange', () => {
  if (AC) document.hidden ? AC.suspend().catch(() => {}) : AC.resume().catch(() => {});
  if (document.hidden) { if (scene === play && S && !S.fin && !won() && !overlay) openList(); pid = null; stick = null; if (mic) { mic.st.getTracks().forEach(t => t.stop()); mic = null; } }
  else if (base0 && mapLost()) { redrawAll(); if (scene === map) buildMap(); }
});
/* «Назад» на телефоне открывает список, а не выкидывает из игры. Второй раз подряд выходит */
let backT = -9e9; addEventListener('popstate', () => { const n = performance.now(); if (scene === title || n - backT < 2500) { history.back(); return; } backT = n; hold(); if (!overlay && scene !== story && !won()) openList(); });

/* ---------- цикл ---------- */
let lastT = 0;
function frame(n) {
  quality(n - lastT); const dt = Math.min(.04, (n - lastT) / 1000 || 0); lastT = n; T += dt; requestAnimationFrame(frame); const was = scene; if (scene.update) scene.update(dt); if (scene !== was && scene.update) scene.update(0); music();
  g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0); scene.draw();
  if (iris < 1) { iris = Math.min(1, iris + dt * 2.200); const r = Math.pow(iris, 1.800) * Math.hypot(W, H) * .56; g.beginPath(); g.rect(-5, -5, W + 10, H + 10); g.arc(W / 2, H / 2, r, 0, TAU, true); g.fillStyle = '#141a45'; g.fill(); }
}
muteUI();
const h = location.hash.slice(1); if (h === 'tort') go(cake); else if (h === 'salut') go(party); else if (h === 'lahta') ACT.play('lakhta'); else if (h === 'snachala') { save = { got: {}, rec: {}, bonus: 0, seen: 0, cake: 0, gull: 0 }; store(); history.replaceState(null, '', location.pathname); go(title); } else go(title);
(document.fonts ? Promise.race([Promise.all([document.fonts.load('800 20px Man', 'Маша'), document.fonts.load('800 20px Man', '35')]), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).catch(() => {}).then(() => { buildMap(); requestAnimationFrame(frame); });
