'use strict';
/* Музыка: деньрожденная мелодия, в каждом месте в своём стиле.
   Песня один раз считается в отдельном потоке (игра в это время не тормозит) и дальше играет по кругу */
function musicCore() {
const HBD = [[-1, -5], [-.25, -5], [0, -3], [1, -5], [2, 0], [3, -1, 2], [5, -5], [5.75, -5], [6, -3], [7, -5], [8, 2], [9, 0, 2], [11, -5], [11.75, -5], [12, 7], [13, 4], [14, 0], [15, -1], [16, -3, 1], [17, 5], [17.75, 5], [18, 4], [19, 0], [20, 2], [21, 0, 2.4]];
const HBC = ['I', 'V', 'V', 'I', 'I7', 'IV', 'IV2', 'I'];
// «Он славный добрый парень»: старая народная мелодия, которую тоже поют на дни рождения
const JA = [[-1, 4], [0, 4, 2], [2, 4], [3, 4], [4, 2], [5, 4], [6, 5, 3], [9, 4, 2], [11, 4], [12, 2, 2], [14, 2], [15, 2], [16, 0], [17, 2], [18, 4, 3], [21, 0, 2], [23, 2], [24, 4, 2], [26, 4], [27, 4], [28, 2], [29, 4], [30, 5, 3], [33, 9, 2], [35, 9], [36, 7, 2], [38, 7], [39, 7], [40, 5], [41, 2], [42, 0, 5]];
const JB = [[-1, 7], [0, 7, 2], [2, 7], [3, 9, 2], [5, 9], [6, 7, 5], [11, 7], [12, 7, 2], [14, 7], [15, 9, 2], [17, 9], [18, 7, 5]];
const CH = { I: [0, 4, 7], I7: [0, 4, 10], IV: [-7, 0, 5, 9], V: [-5, 2, 5, 11] };
const STYLE = {
  box: { m: 3, bpm: 118, key: 72, lead: 'box', comp: 'arp', c: 'box', form: 'iAbA' },
  walk: { m: 4, bpm: 126, key: 65, lead: 'whistle', comp: 'swing', c: 'uke', form: 'iAbA', drum: 'swing' },
  jolly: { m: 3, bpm: 252, key: 65, lead: 'uke', comp: 'waltz', c: 'uke', form: 'J', drum: 'tamb' },
  kazoo: { m: 4, bpm: 138, key: 67, lead: 'kazoo', comp: 'oom', c: 'uke', form: 'iAbA', drum: 'clap' },
  lift: { m: 4, bpm: 122, key: 65, lead: 'rhodes', comp: 'bossa', c: 'rhodes', form: 'iAbA', drum: 'bossa' },
  skate: { m: 3, bpm: 176, key: 67, lead: 'bell', comp: 'waltz', c: 'pizz', form: 'iAbA', drum: 'tamb' },
  chip: { m: 4, bpm: 144, key: 72, lead: 'chip', comp: 'chip', c: 'chip2', form: 'iAbA', drum: 'chip' },
  boat: { m: 3, bpm: 150, key: 65, lead: 'accord', comp: 'waltz', c: 'accord2', form: 'iAbA' },
  circus: { m: 4, bpm: 152, key: 67, lead: 'marimba', comp: 'oom', c: 'pizz', form: 'iAbA', drum: 'circus' },
  wish: { m: 3, bpm: 88, key: 72, lead: 'box', comp: 'arp', c: 'box', form: 'iA' },
  party: { m: 4, bpm: 132, key: 67, lead: 'brass', comp: 'oom', c: 'uke', form: 'iAbA', drum: 'party', bells: 1 }
};
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const third = n => { const o = Math.floor(n / 12), i = SCALE.indexOf(n - o * 12), j = i - 2; return i < 0 ? n - 4 : SCALE[(j + 7) % 7] + 12 * (o + (j < 0 ? -1 : 0)); };
/* ноты песни: [инструмент, доля, длина, высота, громкость] */
function score(name) {
  const s = STYLE[name], ev = [], m = s.m, K = s.key; let bar = 0;
  const put = (i, b, d, n, v) => ev.push([i, b, d, n, v]);
  const to4 = b => { const q = Math.floor(b / 3), r = b - q * 3; return q * 4 + (r >= 2 ? (q % 2 ? 3 : 2) + r - 2 : r); };
  const lead = (L, at0, up, inst, v, harm, conv) => L.forEach((n, i) => {
    const b = conv ? to4(n[0]) : n[0], nx = L[i + 1], e = n[2] ? (conv ? to4(n[0] + n[2] - .01) : n[0] + n[2]) : nx ? (conv ? to4(nx[0]) : nx[0]) : b + 1;
    put(inst, at0 + b, Math.max(.2, (e - b) * .94), K + up + n[1], v); if (harm) put(inst, at0 + b, Math.max(.2, (e - b) * .94), K + up + third(n[1]), v * .5);
  });
  const chord = (c, b0, len, full) => {
    const t = c === 'I7' && !full ? CH.I7 : CH[c === 'I7' ? 'I' : c], root = { I: 0, I7: 0, IV: 5, V: 7 }[c], lo = K - 24 - (K > 69 ? 12 : 0) + root - (root > 5 ? 12 : 0), ct = t.slice(-3).map(n => K + n - (K > 69 ? 12 : 0)), C = s.comp;
    const hit = (b, d, v) => ct.forEach(n => put(s.c, b0 + b, d, n, v));
    if (C === 'waltz') { put('bass', b0, .9, lo, .5); if (len > 1) hit(1, .4, .15); if (len > 2) hit(2, .4, .12); }
    else if (C === 'arp') { put('bass', b0, 1.8, lo + 12, .26); for (let i = 0; i < len * 2; i++) put(s.c, b0 + i / 2, 1, ct[[0, 1, 2, 1, 2, 1][i % 6]], i ? .1 : .13); }
    else if (C === 'oom') { for (let b = 0; b < len; b += 2) { put('bass', b0 + b, .6, b % 4 ? lo + (lo < 40 ? 7 : -5) : lo, .55); hit(b + 1, .3, .17); if (b % 4) hit(b + 1.5, .2, .09); } }
    else if (C === 'swing') { [0, 4, 7, 9].slice(0, len).forEach((n, b) => put('bass', b0 + b, .8, lo + n, .46)); for (let b = 1; b < len; b += 2) hit(b, .3, .16); }
    else if (C === 'bossa') { put('bass', b0, 1.3, lo, .5); if (len > 2) { put('bass', b0 + 1.5, .5, lo + 7, .34); put('bass', b0 + 2, 1.3, lo + 7, .44); put('bass', b0 + 3.5, .5, lo, .32); } for (const b of [0, 1.5, 3]) if (b < len) hit(b, .7, .1); }
    else if (C === 'chip') { for (let i = 0; i < len * 2; i++) put('cbass', b0 + i / 2, .42, lo + (i % 2 ? 12 : 0), .26); for (let i = 0; i < len * 4; i++) put(s.c, b0 + i / 4, .2, ct[i % 3], .055); }
  };
  const chords = (at0, fill) => HBC.forEach((c, i) => { const b = at0 + i * m; if (c === 'IV2') { chord('I', b, m === 3 ? 2 : 2); chord('V', b + 2, m - 2); } else chord(c, b, m, fill); });
  const drums = (at0, n, big) => {
    if (!s.drum) return; for (let q = 0; q < n; q++) for (let b = 0; b < m; b++) {
      const t = at0 + q * m + b, D = s.drum, e = b % 2 === 0;
      if (D === 'tamb') { if (b) put('tamb', t, .1, 0, b === 1 ? .1 : .07); }
      else if (D === 'swing') { put('hat', t, .1, 0, e ? .05 : .11); if (!e) put('hat', t + .67, .1, 0, .06); if (e) put('kick', t, .2, 0, .3); }
      else if (D === 'bossa') { put('hat', t, .1, 0, .07); put('hat', t + .5, .1, 0, .045); if (b === 0 || b === 2) put('kick', t, .2, 0, .26); if (b === 1) put('rim', t, .1, 0, .16); if (b === 2) put('rim', t + .5, .1, 0, .16); }
      else if (D === 'chip') { if (e) put('kick', t, .15, 0, .34); else put('clap', t, .1, 0, .14); put('hat', t + .5, .06, 0, .07); }
      else { if (e) put('kick', t, .2, 0, .42); else put('clap', t, .15, 0, D === 'circus' ? .16 : .24); put(D === 'party' ? 'tamb' : 'hat', t + .5, .08, 0, .08); if (big && b === m - 1 && q % 4 === 3) put('clap', t + .5, .1, 0, .18); }
    }
  };
  if (s.form === 'J') {
    const J = [['I', 'I'], ['IV', 'I'], ['V', 'V'], ['I', 'I'], ['I', 'I'], ['IV', 'IV'], ['V', 'V'], ['I', 'I']], M2 = [['I', 'IV'], ['I', 'I'], ['I', 'IV'], ['I', 'V']]; const run = (P, L, inst, h) => { lead(L, bar * 3, inst === 'whistle' ? 0 : 12, inst, inst === 'whistle' ? .34 : .4, h); P.flat().forEach((c, i) => chord(c, (bar + i) * 3, 3, 1)); drums(bar * 3, P.length * 2); bar += P.length * 2; };
    chord('I', 0, 3, 1); chord('V', 3, 3); chord('I', 6, 3, 1); chord('I', 9, 3, 1); drums(0, 4); bar = 4; run(J, JA, 'whistle'); run(M2, JB, 'uke', 1); run(J, JA, 'box', 1);
    return { ev, beats: bar * 3, bpm: s.bpm };
  }
  let rep = 0;
  for (const f of s.form) {
    if (f === 'i') { const n = m === 3 ? 4 : 2; for (let i = 0; i < n; i++) chord(i === n - 1 ? 'V' : 'I', i * m, m, 1); drums(0, n); bar = n; continue; }
    const at0 = bar * m; chords(at0, f === 'b'); drums(at0, 8, 1);
    if (f === 'A') { const up = s.key > 69 ? 0 : ['whistle', 'bell', 'marimba', 'rhodes'].includes(s.lead) ? 12 : 0; lead(HBD, at0, up, s.lead, .42, rep > 0, m === 4); if (s.bells && rep) lead(HBD, at0, 12, 'bell', .16, 0, m === 4); rep++; }
    else { // проигрыш: лёгкие переливы по тем же аккордам
      const R = m === 3 ? [[0, 0], [.5, 1], [1, 2], [1.5, 3], [2, 2], [2.5, 1]] : [[0, 2], [.5, 1], [1, 2], [2, 3], [2.5, 2], [3, 1]], R2 = m === 3 ? [[0, 3], [1, 2], [2, 1]] : [[0, 3], [1, 2], [1.5, 1], [2, 0]];
      HBC.forEach((c, i) => { const t = CH[c === 'I7' || c === 'IV2' ? 'I' : c].slice(-3), nt = [...t, t[0] + 12], base = K > 69 ? K : K + 12; for (const [b, j] of i % 2 ? R2 : R) put(s.lead === 'kazoo' || s.lead === 'brass' || s.lead === 'accord' ? 'marimba' : s.lead, at0 + i * m + b, .45, base + nt[j], .27); });
    }
    bar += 8;
  }
  return { ev, beats: bar * m, bpm: s.bpm };
}
/* звук инструментов: волна собирается из гармоник, шумы для ударных */
const SR = 32000, NOTE = {}, NZ = new Float32Array(SR); { let q = 7; for (let i = 0; i < SR; i++) { q = (q * 16807) % 2147483647; NZ[i] = q / 1073741824 - 1; } }
function wave(kind, f, cut, bp) { // один период: пила или квадрат, срезанные фильтром
  const N = 1024, w = new Float32Array(N + 1), m = Math.min(40, SR * .45 / f | 0); for (let h = 1; h <= m; h++) { if (kind === 'sq' && h % 2 === 0) continue; const x = h * f, a = (kind === 'tri' ? (h % 2 ? 1 / h / h : 0) : 1 / h) * (bp ? 1 / Math.sqrt(1 + Math.pow(.9 * (x / bp - bp / x), 2)) : 1 / Math.sqrt(1 + Math.pow(x / cut, 4))) * .64; if (a < .002) continue; for (let i = 0; i <= N; i++) w[i] += a * Math.sin(i * h * 2 * Math.PI / N); } return w;
}
function note(name, d, n) {
  const id = name + '|' + d.toFixed(2) + '|' + n; if (NOTE[id]) return NOTE[id];
  const f = 440 * Math.pow(2, (n - 69) / 12), parts = []; let L = .1;
  const sin = (fr, v, dec, sus, att, vib) => parts.push({ w: 0, fr, v, dec, sus, att: att || .004, vib }), tab = (w, fr, v, dec, sus, att, vib) => parts.push({ w, fr, v, dec, sus, att: att || .004, vib });
  if (name === 'box') { sin(f, .8, 1.5); sin(f * 3, .18, .5); sin(f * 5.4, .07, .16); }
  else if (name === 'bell') { sin(f, .7, 1.3); sin(f * 2.76, .2, .6); sin(f * 5.4, .09, .25); }
  else if (name === 'marimba') { sin(f, 1, .5); sin(f * 4, .25, .1); }
  else if (name === 'uke') { tab(wave('saw', f, 2600), f, .6, .5); sin(f, .3, .7); }
  else if (name === 'pizz') { tab(wave('saw', f, 1500), f, .6, .24); sin(f, .35, .32); }
  else if (name === 'whistle') { sin(f, .8, 0, 1, .04, .008); sin(f * 2, .07, 0, 1, .05); }
  else if (name === 'kazoo') { const w = wave('saw', f, 0, 1300); tab(w, f, .75, 0, 1, .03, .012); tab(w, f * 1.005, .3, 0, 1, .03, .012); }
  else if (name === 'rhodes') { sin(f, .8, 1.1 + d * .3); sin(f * 2, .12, .4); sin(f * 7, .05, .07); }
  else if (name === 'accord' || name === 'accord2') { const w = wave('saw', f, name === 'accord' ? 2300 : 1300), v = name === 'accord' ? .36 : .28; tab(w, f * .996, v, 0, 1, .04); tab(w, f * 1.005, v, 0, 1, .04); }
  else if (name === 'brass') { const w = wave('saw', f, 1900); tab(w, f, .42, 0, 1, .03, .004); tab(w, f * 1.006, .34, 0, 1, .03); tab(wave('saw', f, 4200), f, .3, .22); }
  else if (name === 'chip') { tab(wave('sq', f, 5000), f, .36, 0, 1); }
  else if (name === 'chip2') tab(wave('sq', f, 4000), f, .7, .12);
  else if (name === 'cbass') tab(wave('tri', f, 4000), f, 1.5, 0, 1);
  else if (name === 'bass') { tab(wave('tri', f, 1800), f, 1, .3 + d * .5); sin(f, .5, .25 + d * .5); }
  else if (name === 'rim') sin(1700, 1, .04);
  for (const p of parts) L = Math.max(L, p.sus ? d + .08 : p.dec); if (name === 'kick') L = .24; if (['hat', 'tamb', 'clap'].includes(name)) L = .16;
  const o = new Float32Array(Math.ceil(L * SR));
  for (const p of parts) {
    const M = Math.min(o.length, Math.ceil((p.sus ? d + .08 : p.dec) * SR)), A = p.att * SR, E = d * SR, k = p.sus ? 1 : Math.pow(.0006, 1 / (p.dec * SR)); let ph = 0, e = p.v;
    for (let i = 0; i < M; i++) { const st = p.fr / SR * (p.vib ? 1 + p.vib * Math.min(1, i / 6400) * Math.sin(i * .00108) : 1); ph += st; if (ph >= 1) ph -= ph | 0; e *= k; const a = i < A ? i / A : p.sus && i > E ? Math.max(0, 1 - (i - E) / (.07 * SR)) : !p.sus && i > M - 200 ? (M - i) / 200 : 1; let y; if (p.w) { const x = ph * 1024, j = x | 0; y = p.w[j] + (p.w[j + 1] - p.w[j]) * (x - j); } else y = Math.sin(ph * 6.283185307); o[i] += y * e * a; }
  }
  if (name === 'kick') { let ph = 0; for (let i = 0; i < o.length; i++) { const t = i / SR; ph += (46 + 90 * Math.exp(-t * 28)) / SR; o[i] = Math.sin(ph * 6.283) * Math.exp(-t * 17) * Math.min(1, i / 60); } }
  else if (name === 'hat' || name === 'tamb') { const q = name === 'hat' ? 75 : 34; let p1 = 0, p2 = 0; for (let i = 0; i < o.length; i++) { const x = NZ[(i * 3 + 11) % SR], h = x - p1; p1 = x; const u = h - p2; p2 = h; o[i] = u * .34 * Math.exp(-i / SR * q); } }
  else if (name === 'clap') { let lo = 0, hi = 0; for (let i = 0; i < o.length; i++) { const x = NZ[(i + 777) % SR]; lo += (x - lo) * .34; hi += (lo - hi) * .13; const t = i / SR; o[i] = (lo - hi) * 2.1 * (Math.exp(-t * 34) * .8 + (t < .022 ? Math.abs(Math.sin(t * 430)) * .4 : 0)); } }
  return NOTE[id] = o;
}
function render(name) {
  const { ev, beats, bpm } = score(name), sp = 60 / bpm, N = Math.round(beats * sp * SR), z = new Float32Array(N);
  // запись по кругу: хвост последних нот ложится на начало, поэтому круг без щелчка
  for (const [i, b, d, n, v] of ev) { const a = note(i, Math.round(d * sp * 50) / 50, n); let p = ((Math.round(b * sp * SR) % N) + N) % N; for (let j = 0; j < a.length; j++) { z[p] += a[j] * v; if (++p === N) p = 0; } }
  const w = new Float32Array(N); for (const [D, fb] of [[1187, .74], [1433, .72], [1733, .7], [2011, .68]]) { const q = new Float32Array(D); let p = 0, lp = 0; for (let c = 0; c < 2; c++) for (let i = c ? 0 : Math.max(0, N - SR); i < N; i++) { const y = q[p]; lp += (y - lp) * .5; q[p] = z[i] + lp * fb; if (++p === D) p = 0; if (c) w[i] += y; } }
  let e = 0; for (let i = 0; i < N; i++) { z[i] = z[i] + w[i] * .07; e += z[i] * z[i]; } const q = .15 / Math.sqrt(e / N || 1); for (let i = 0; i < N; i++) { const s = z[i] * q, a = s < 0 ? -s : s; z[i] = a > .5 ? Math.sign(s) * (.5 + .45 * Math.tanh((a - .5) / .45)) : s; }
  for (const q in NOTE) delete NOTE[q];
  return z;
}
return { render, score, STYLE, SR };
}
const SONGS = {}, WAIT = {}; let WK = null, CORE = null;
try { WK = new Worker(URL.createObjectURL(new Blob(['const M=(' + musicCore + ')();onmessage=e=>{const z=M.render(e.data);postMessage([e.data,z],[z.buffer])}'], { type: 'text/javascript' }))); WK.onmessage = e => { WAIT[e.data[0]](e.data[1]); }; WK.onerror = () => { WK = null; for (const n in WAIT) if (!WAIT[n].ok) WAIT[n](here(n)); }; } catch (e) { WK = null; }
const here = n => (CORE = CORE || musicCore()).render(n);
function song(name) {
  return SONGS[name] || (SONGS[name] = new Promise(ok => { WAIT[name] = z => { WAIT[name].ok = 1; ok(z); }; if (WK) WK.postMessage(name); else setTimeout(() => WAIT[name](here(name)), 30); }).then(z => { const b = AC.createBuffer(1, z.length, 32000); b.getChannelData(0).set(z); return b; }));
}
/* проигрыватель: плавно меняет песню при смене места */
const MAPLIST = ['walk', 'party', 'box', 'jolly'], PLACE = { order: 'kazoo', lift: 'lift', ice: 'skate', net: 'chip', bridge: 'boat', tower: 'circus' };
const PL = { on: null, busy: false, src: null, gain: null, map: 0 };
function stopSong(f) { if (PL.src) { const s = PL.src, q = PL.gain, t = AC.currentTime; s.onended = null; q.gain.cancelScheduledValues(t); q.gain.setValueAtTime(q.gain.value, t); q.gain.linearRampToValueAtTime(0, t + f); try { s.stop(t + f + .05); } catch (e) {} } PL.src = PL.gain = null; PL.on = null; }
function wantSong() {
  if (scene === cake) return mic ? null : 'wish'; if (scene === party) return null; if (scene === play) return PLACE[cur] || null;
  return scene === map ? MAPLIST[PL.map % MAPLIST.length] : 'box';
}
function music() {
  if (!AC || AC.state !== 'running') return; const w = wantSong(); if (w === PL.on) return; if (!w) { if (PL.on) stopSong(.15); return; } if (PL.busy) return;
  PL.busy = true; song(w).then(b => {
    PL.busy = false; if (wantSong() !== w) return; stopSong(.5); PL.on = w; if (!b) return; const s = AC.createBufferSource(), q = AC.createGain(), t = AC.currentTime; s.buffer = b; const list = scene === map; s.loop = !list;
    q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(scene === cake ? .6 : scene === play ? .62 : .78, t + .35); s.connect(q); q.connect(mGain); s.start(); PL.src = s; PL.gain = q;
    if (list) s.onended = () => { if (PL.src === s) { PL.src = PL.gain = null; PL.on = null; PL.map++; } };
    const nx = [MAPLIST[(PL.map + 1) % MAPLIST.length], ...Object.values(PLACE), 'wish'].find(n => !SONGS[n]); if (nx) setTimeout(() => song(nx), 2500);
  }).catch(() => { PL.busy = false; });
}
