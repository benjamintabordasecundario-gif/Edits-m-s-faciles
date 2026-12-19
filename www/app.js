(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const W = 540, H = 960, PI = Math.PI, lerp = (a, b, t) => a + (b - a) * t;
const cv = $('#cv'), cx = cv.getContext('2d'); cv.width = W; cv.height = H;
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const sc = mk(), scx = sc.getContext('2d'), tR = mk(), tC = mk();
let AC = null; const ac = () => AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
const h = (t, a = {}, ...k) => { const e = document.createElement(t); Object.assign(e, a); k.flat().forEach(c => e.append(c)); return e; };
const reset = (p, ...k) => { while (p.firstChild) p.removeChild(p.firstChild); k.forEach(x => p.append(x)); };
const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

/* ---------- Estado ---------- */
const S = { bpm: 130, swing: 0, wm: '', music: null, musicName: '', musicVol: .8, scenes: [], si: 0, li: -1, t: 0 };
const newScene = () => ({ beats: 8, bg: 'pueblo', bgi: null, bl0: 0, bl1: 0, tr: 'flash', fx: { zoom: .5, shake: 0, rgb: 0, vig: .3 }, layers: [] });
const L = o => Object.assign({ x: .5, y: .5, sc: 1, r: 0, b: 'rebote', bi: .6 }, o);
const loadImg = f => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = URL.createObjectURL(f); });
const NAME = { img: 'Imagen ', txt: 'Texto ', char: 'Personaje ', chat: 'Chat ' };

/* Proyecto de ejemplo (parecido al video de referencia) */
(() => {
  const a = newScene(); a.tr = 'none';
  a.layers.push(L({ k: 'char', col: '#d11a1a', hat: true, gl: true, sc: 1.1, y: .6 }), L({ k: 'txt', txt: 'En este pueblo', fs: 80, col: '#ffd400', st: '#000000', y: .88, b: 'zoom', bi: .4 }));
  const b = newScene(); b.bg = 'rayos'; b.fx = { zoom: .8, shake: .3, rgb: .4, vig: .6 };
  b.layers.push(L({ k: 'char', col: '#5a0000', hat: true, gl: false, sc: 1.1, y: .62 }), L({ k: 'txt', txt: 'En este\npueblo', fs: 120, col: '#ff2020', st: '#220000', y: .2, b: 'balanceo', bi: .5 }));
  const c = newScene(); c.bg = 'pasillo'; c.bl0 = 18; c.bl1 = 0; c.fx.vig = .2;
  c.layers.push(L({ k: 'char', col: '#d11a1a', hat: true, gl: true, sc: .8, x: .65, y: .66 }));
  const d = newScene(); d.bg = 'chat'; d.tr = 'fade'; d.fx = { zoom: 0, shake: 0, rgb: 0, vig: 0 };
  d.layers.push(L({ k: 'chat', b: 'none', lines: 'Gelo: En este pueblo\nCuris: Jeje buena pibe +1\nCubito: Borra la cuenta we\nCamilete: Agarra la pala bro' }));
  S.scenes = [a, b, c, d];
})();

/* ---------- Fondos ---------- */
const poly = (c, p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.fill(); };
const BG = {
  negro: c => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); },
  blanco: c => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); },
  chat: c => { c.fillStyle = '#262626'; c.fillRect(0, 0, W, H); },
  pueblo(c) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f6b7d8'); g.addColorStop(.42, '#bfe6ff'); g.addColorStop(.43, '#9ad46a'); g.addColorStop(.6, '#6a6f78'); g.addColorStop(1, '#4d525a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const cols = ['#ff5a5a', '#ffd23f', '#4cc3ff', '#7be36b', '#ff9d3f'];
    for (let i = 0; i < 9; i++) { c.fillStyle = cols[i % 5]; c.fillRect(i * 62 - 10, 340 + (i % 3) * 16, 60, 92); }
    c.fillStyle = '#fff8'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(70 + i * 140, 90 + (i % 2) * 40, 80, 26, 0, 0, 2 * PI); c.fill(); }
  },
  rayos(c, t) {
    const g = c.createRadialGradient(270, 480, 50, 270, 480, 620);
    g.addColorStop(0, '#e01010'); g.addColorStop(1, '#2a0000'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    let s = Math.floor(t * 10) * 7919 + 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    c.strokeStyle = '#ff7a7a'; c.lineWidth = 3; c.shadowColor = '#f00'; c.shadowBlur = 12;
    for (let k = 0; k < 7; k++) { let x = r() * W, y = 0; c.beginPath(); c.moveTo(x, y); while (y < H) { y += 40 + r() * 60; x += (r() - .5) * 120; c.lineTo(x, y); } c.stroke(); }
    c.shadowBlur = 0;
  },
  pasillo(c) {
    poly(c, [[0, 0], [W, 0], [340, 380], [200, 380]], '#e9e9e9');
    poly(c, [[0, H], [W, H], [340, 470], [200, 470]], '#d8b27a');
    poly(c, [[0, 0], [200, 380], [200, 470], [0, H]], '#cfcfcf');
    poly(c, [[W, 0], [340, 380], [340, 470], [W, H]], '#bdbdbd');
    poly(c, [[200, 380], [340, 380], [340, 470], [200, 470]], '#f4f4f4');
    c.strokeStyle = 'rgba(120,80,30,.35)'; c.lineWidth = 2;
    for (let i = 1; i < 10; i++) { const d = Math.pow(i / 10, 2), y = 470 + d * (H - 470); c.beginPath(); c.moveTo(lerp(200, 0, d), y); c.lineTo(lerp(340, W, d), y); c.stroke(); }
    const door = (side, z0, z1, col) => {
      const P = z => { const x = side < 0 ? lerp(0, 200, z) : lerp(W, 340, z), t = lerp(0, 380, z), b = lerp(H, 470, z); return [x, t + (b - t) * .26, b]; };
      const a = P(z0), b = P(z1);
      poly(c, [[a[0], a[1]], [b[0], b[1]], [b[0], b[2]], [a[0], a[2]]], col);
    };
    door(-1, .1, .3, '#8b5a2b'); door(1, .35, .55, '#3b6ea8'); door(-1, .6, .75, '#8b5a2b');
  }
};
function drawBg(c, s, t) {
  if (s.bg === 'img' && s.bgi) {
    const i = s.bgi, k = Math.max(W / i.width, H / i.height);
    c.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k);
  } else (BG[s.bg] || BG.negro)(c, t);
}

/* ---------- Capas ---------- */
function drawChar(c, l, gb) {
  const sw = Math.sin(PI * gb) * .6, R = (x, y, w, hh, f) => { c.fillStyle = f; c.fillRect(x, y, w, hh); };
  R(-60, 95, 55, 150, '#222'); R(5, 95, 55, 150, '#222');
  [[-1, .3 + sw], [1, -(.3 - sw)]].forEach(([d, a]) => {
    c.save(); c.translate(d * 78, -60); c.rotate(a); R(-20, 0, 40, 140, l.col); R(-20, 130, 40, 34, '#bbb'); c.restore();
  });
  R(-65, -85, 130, 185, l.col); R(-8, -75, 16, 95, '#900');
  R(-50, -195, 100, 105, '#c9c9c9');
  c.strokeStyle = '#222'; c.lineWidth = 5; c.beginPath(); c.arc(0, -125, 28, .15 * PI, .85 * PI); c.stroke();
  if (l.gl) { c.fillStyle = '#ffc400'; [-22, 22].forEach(x => { c.beginPath(); c.arc(x, -155, 14, 0, 2 * PI); c.fill(); }); }
  else { c.fillStyle = '#fff'; [-22, 22].forEach(x => { c.beginPath(); c.arc(x, -155, 13, 0, 2 * PI); c.fill(); c.fillStyle = '#f22'; c.beginPath(); c.arc(x, -155, 6, 0, 2 * PI); c.fill(); c.fillStyle = '#fff'; }); }
  if (l.hat) { const hc = l.col; R(-90, -212, 180, 18, hc); R(-52, -262, 104, 56, hc); R(-52, -218, 104, 10, '#111'); }
}
function drawChat(c, l, lt) {
  const lb = lt * S.bpm / 60;
  (l.lines || '').split('\n').filter(Boolean).forEach((ln, i) => {
    const a = lb - i * 2; if (a < 0) return;
    const k = Math.min(1, a * 3), n = ln.split(':')[0], m = ln.split(':').slice(1).join(':').trim();
    let hs = 0; for (const ch of n) hs = (hs * 31 + ch.charCodeAt(0)) % 360;
    c.save(); c.translate(-230 + (i % 2 ? 70 : 0), -330 + i * 130); c.scale(.6 + .4 * k, .6 + .4 * k); c.globalAlpha = k;
    c.fillStyle = `hsl(${hs},70%,55%)`; c.beginPath(); c.arc(40, 40, 40, 0, 2 * PI); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 36px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n.trim()[0] || '?', 40, 42);
    c.textAlign = 'left'; c.fillStyle = '#aaa'; c.font = 'bold 26px sans-serif'; c.fillText(n.trim(), 96, 22);
    c.fillStyle = '#fff'; c.font = 'bold 34px sans-serif'; c.fillText(m, 96, 64); c.restore();
  });
}
function drawLayer(c, l, gb, lt) {
  let x = l.x * W, y = l.y * H, r = l.r * PI / 180, sx = l.sc, sy = l.sc;
  const a = Math.abs(Math.sin(PI * gb)), pu = Math.pow(1 - gb % 1, 3), i = l.bi;
  switch (l.b) {
    case 'rebote': y -= a * 60 * i; sx *= 1 + .08 * i * (1 - a); sy *= 1 - .08 * i * (1 - a); break;
    case 'zoom': { const m = 1 + .25 * i * pu; sx *= m; sy *= m; break; }
    case 'balanceo': r += Math.sin(PI * gb) * .25 * i; x += Math.sin(PI * gb) * 30 * i; break;
    case 'shake': x += (Math.random() - .5) * 20 * i; y += (Math.random() - .5) * 20 * i; break;
    case 'giro': r += gb * PI * i; break;
  }
  c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy);
  if (l.k === 'img' && l.img) { const w = 420, hh = w * l.img.height / l.img.width; c.drawImage(l.img, -w / 2, -hh / 2, w, hh); }
  else if (l.k === 'char') drawChar(c, l, gb);
  else if (l.k === 'chat') drawChat(c, l, lt);
  else if (l.k === 'txt') {
    c.font = `900 ${l.fs}px Impact,"Arial Black",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const T = (l.txt || '').split('\n');
    T.forEach((s, j) => {
      const yy = (j - (T.length - 1) / 2) * l.fs * 1.05;
      c.fillStyle = '#000'; for (let k = 9; k > 0; k--) c.fillText(s, k, yy + k);
      c.lineWidth = l.fs / 8; c.strokeStyle = l.st; c.strokeText(s, 0, yy); c.fillStyle = l.col; c.fillText(s, 0, yy);
    });
  }
  c.restore();
}

/* ---------- Render de un fotograma ---------- */
const bd = () => 60 / S.bpm;
const total = () => S.scenes.reduce((a, s) => a + s.beats, 0) * bd();
const starts = i => S.scenes.slice(0, i).reduce((a, s) => a + s.beats, 0) * bd();
function sceneAt(t) {
  let a = 0;
  for (let i = 0; i < S.scenes.length; i++) { const d = S.scenes[i].beats * bd(); if (t < a + d || i === S.scenes.length - 1) return { i, s: S.scenes[i], lt: t - a, d }; a += d; }
}
function tint(t, col) {
  const c = t.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.drawImage(sc, 0, 0);
  c.globalCompositeOperation = 'multiply'; c.fillStyle = col; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
}
function draw(t) {
  t = Math.max(0, t); S.t = t;
  const { s, lt, d } = sceneAt(t), gb = t * S.bpm / 60, pu = Math.pow(1 - gb % 1, 3);
  scx.save(); scx.fillStyle = '#000'; scx.fillRect(0, 0, W, H);
  const bl = lerp(s.bl0, s.bl1, Math.min(1, lt / d));
  scx.filter = bl > 0 ? `blur(${bl}px)` : 'none'; drawBg(scx, s, t); scx.filter = 'none';
  s.layers.forEach(l => drawLayer(scx, l, gb, lt));
  if (s.fx.vig > 0) {
    const g = scx.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, H * .62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.85 * s.fx.vig})`); scx.fillStyle = g; scx.fillRect(0, 0, W, H);
  }
  scx.restore();
  const k = Math.max(0, 1 - lt / .3); let tz = 0, ts = 0, tg = 0, fl = 0, fd = 0;
  if (lt < .3) switch (s.tr) { case 'flash': fl = k; break; case 'fade': fd = k; break; case 'zoom': tz = .5 * k * k; break; case 'shake': ts = k * 30; break; case 'glitch': tg = k * 30; }
  const z = 1 + .07 * s.fx.zoom * pu + tz, sh = s.fx.shake * 10 * pu + ts, rg = s.fx.rgb * 14 * pu + tg;
  cx.save(); cx.fillStyle = '#000'; cx.fillRect(0, 0, W, H);
  cx.translate(W / 2 + (Math.random() - .5) * sh * 2, H / 2 + (Math.random() - .5) * sh * 2); cx.scale(z, z); cx.translate(-W / 2, -H / 2);
  if (rg > .5) { tint(tR, '#f00'); tint(tC, '#0ff'); cx.globalCompositeOperation = 'lighter'; cx.drawImage(tR, rg, 0); cx.drawImage(tC, -rg, 0); }
  else cx.drawImage(sc, 0, 0);
  cx.restore();
  if (fl) { cx.fillStyle = `rgba(255,255,255,${fl})`; cx.fillRect(0, 0, W, H); }
  if (fd) { cx.fillStyle = `rgba(0,0,0,${fd})`; cx.fillRect(0, 0, W, H); }
  if (S.wm) { cx.font = 'bold 26px sans-serif'; cx.textAlign = 'left'; cx.fillStyle = 'rgba(255,255,255,.45)'; cx.fillText(S.wm, 24, H - 30); }
}

/* ---------- Funk: sonidos ---------- */
const F = { tracks: [], cur: -1 };
const mkTrack = (n, t, v) => ({ n, t, v, m: false, s: Array(16).fill(0) });
F.tracks = [mkTrack('Bombo', 'kick', 1), mkTrack('Caja', 'snare', .8), mkTrack('Hi-hat', 'hat', .5), mkTrack('Cowbell', 'cow', .6), mkTrack('Bajo 808', 'bass', .9), mkTrack('Bocina', 'horn', .5)];
const PRE = {
  'Tamborzão': { kick: [0, 3, 6, 10, 13], snare: [4, 7, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14], cow: [3, 6, 11, 14], bass: [0, 6, 10], horn: [] },
  'Mandelão': { kick: [0, 3, 8, 11], snare: [4, 12], hat: [2, 6, 10, 14], cow: [2, 6, 10, 14], bass: [0, 8], horn: [0] }
};
const noiseBuf = c => { if (!c._n) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; c._n = b; } return c._n; };
function hit(c, o, t, tr, v) {
  const g = c.createGain(); g.connect(o);
  const e = (d, a) => { g.gain.setValueAtTime(a, t); g.gain.exponentialRampToValueAtTime(.001, t + d); };
  const osc = (ty, f0, f1, d) => { const x = c.createOscillator(); x.type = ty; x.frequency.setValueAtTime(f0, t); if (f1) x.frequency.exponentialRampToValueAtTime(f1, t + d); x.connect(g); x.start(t); x.stop(t + d + .05); };
  const noi = (d, ft, fq) => { const n = c.createBufferSource(); n.buffer = noiseBuf(c); const f = c.createBiquadFilter(); f.type = ft; f.frequency.value = fq; n.connect(f); f.connect(g); n.start(t); n.stop(t + d + .05); };
  switch (tr.t) {
    case 'kick': e(.35, v); osc('sine', 160, 40, .3); break;
    case 'snare': e(.2, v * .8); noi(.2, 'highpass', 1500); osc('triangle', 200, 120, .12); break;
    case 'hat': e(.06, v * .5); noi(.06, 'highpass', 7500); break;
    case 'cow': e(.18, v * .5); osc('square', 560, 0, .18); osc('square', 845, 0, .18); break;
    case 'bass': e(.6, v); osc('sine', 55, 38, .55); break;
    case 'horn': e(.35, v * .35); [440, 554, 659].forEach(f => osc('sawtooth', f, 0, .35)); break;
    case 'smp': { g.gain.value = v; const s = c.createBufferSource(); s.buffer = tr.buf; s.connect(g); s.start(t); }
  }
}
const sched = (c, o, t, step) => F.tracks.forEach(tr => { if (tr.s[step] && !tr.m) hit(c, o, t, tr, tr.v); });
const master = (c, out) => { const k = c.createDynamicsCompressor(); k.connect(out || c.destination); return k; };
async function renderAudio(dur) {
  const sr = 44100, oc = new OfflineAudioContext(2, Math.ceil(dur * sr), sr), m = master(oc), b = bd() / 4;
  for (let i = 0; i * b < dur; i++) sched(oc, m, i * b + (i % 2 ? S.swing * b * .33 : 0), i % 16);
  if (S.music) { const s = oc.createBufferSource(), g = oc.createGain(); g.gain.value = S.musicVol; s.buffer = S.music; s.connect(g); g.connect(m); s.start(0); }
  return oc.startRendering();
}
let fp = null;
const mark = s => $$('.st').forEach(b => b.classList.toggle('cur', +b.dataset.s === s));
function funkStop() { if (fp) { clearInterval(fp.id); fp = null; mark(-1); const b = $('#fplay'); if (b) b.textContent = '▶ Escuchar'; } }
function funkPlay() {
  stop(true); const c = ac(); c.resume(); const m = master(c), b = bd() / 4; let st = 0, nt = c.currentTime + .08;
  fp = { id: setInterval(() => {
    while (nt < c.currentTime + .15) {
      const s2 = st, tt = nt + (st % 2 ? S.swing * b * .33 : 0); sched(c, m, tt, st);
      setTimeout(() => fp && mark(s2), Math.max(0, (tt - c.currentTime) * 1000)); nt += b; st = (st + 1) % 16;
    }
  }, 25) };
  $('#fplay').textContent = '■ Parar';
}

/* ---------- Reproducir / grabar ---------- */
let pl = null;
const mime = () => ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
function stop(abort) {
  if (!pl) return; const p = pl; pl = null; try { p.src.stop(); } catch (e) { }
  if (p.mr && p.mr.state !== 'inactive') { if (abort) p.mr.onstop = null; p.mr.stop(); }
  $('#pb').textContent = '▶'; msg(null);
}
function msg(t) { $('#msg').hidden = !t; if (t) $('#msg p').textContent = t; }
async function play(rec) {
  stop(true); funkStop(); const c = ac(); await c.resume(); const T = total();
  msg('Preparando el audio…'); let buf;
  try { buf = await renderAudio(T); } catch (e) { msg('No se pudo preparar el audio'); setTimeout(() => msg(null), 1500); return; }
  if (T - S.t < .2) S.t = 0;
  const src = c.createBufferSource(); src.buffer = buf; let mr = null; const chunks = [];
  const from = rec ? 0 : S.t;
  if (rec) {
    const dst = c.createMediaStreamDestination(); src.connect(dst);
    const st = cv.captureStream(30); dst.stream.getAudioTracks().forEach(x => st.addTrack(x));
    const mt = mime(); mr = new MediaRecorder(st, mt ? { mimeType: mt, videoBitsPerSecond: 5e6 } : {});
    mr.ondataavailable = e => e.data.size && chunks.push(e.data);
    mr.onstop = () => save(new Blob(chunks, { type: mr.mimeType || 'video/webm' }));
    draw(0); mr.start(500); msg('Grabando el video… no cierres la app');
  } else { src.connect(c.destination); msg(null); }
  const t0 = c.currentTime + .1 - from; src.start(c.currentTime + .1, from); pl = { src, mr };
  $('#pb').textContent = '❚❚';
  const loop = () => {
    if (!pl || pl.src !== src) return;
    const t = c.currentTime - t0;
    if (t >= T) { stop(); draw(rec ? T : 0); return; }
    draw(t); $('#tm').value = t; $('#tl').textContent = fmt(t) + ' / ' + fmt(T);
    const i = sceneAt(t).i; if (i !== S.si && !rec) { S.si = i; S.li = -1; buildScene(); buildLayers(); }
    requestAnimationFrame(loop);
  };
  loop();
}
async function save(blob) {
  const name = `funk-edit-${Date.now()}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`, C = window.Capacitor, P = C && C.Plugins;
  if (C && C.isNativePlatform && C.isNativePlatform() && P.Filesystem && P.Share) {
    const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
    try { const r = await P.Filesystem.writeFile({ path: name, data, directory: 'CACHE' }); await P.Share.share({ title: name, url: r.uri }); } catch (e) { alert('No se pudo guardar: ' + e.message); }
  } else { const a = h('a', { href: URL.createObjectURL(blob), download: name }); a.click(); }
}

/* ---------- Interfaz: controles ---------- */
const FL = (lab, inp, out) => h('label', { className: 'f' }, h('span', { textContent: lab }), inp, out || '');
function rng(lab, o, k, min, max, step, cb) {
  const i = h('input', { type: 'range', min, max, step, value: o[k] }), u = h('output');
  const up = () => u.textContent = (+i.value).toFixed(step < 1 ? 2 : 0); up();
  i.oninput = () => { o[k] = +i.value; up(); cb && cb(); draw(S.t); }; return FL(lab, i, u);
}
function sel(lab, o, k, opts, cb) {
  const i = h('select'); opts.forEach(([v, n]) => i.append(h('option', { value: v, textContent: n, selected: o[k] == v })));
  i.onchange = () => { o[k] = i.value; cb && cb(); draw(S.t); }; return FL(lab, i);
}
function txt(lab, o, k, rows) {
  const i = rows ? h('textarea', { rows, value: o[k] }) : h('input', { type: 'text', value: o[k] });
  i.oninput = () => { o[k] = i.value; draw(S.t); }; return FL(lab, i);
}
const col = (lab, o, k) => { const i = h('input', { type: 'color', value: o[k] }); i.oninput = () => { o[k] = i.value; draw(S.t); }; return FL(lab, i); };
const chk = (lab, o, k) => { const i = h('input', { type: 'checkbox', checked: !!o[k] }); i.onchange = () => { o[k] = i.checked; draw(S.t); }; return FL(lab, i); };
const btn = (t, f, c) => h('button', { textContent: t, onclick: f, className: c || '' });
const pick = (accept, cb) => { const i = h('input', { type: 'file', accept }); i.onchange = () => i.files[0] && cb(i.files[0]); i.click(); };
const seek = t => { stop(true); $('#tm').value = t; draw(t); $('#tl').textContent = fmt(t) + ' / ' + fmt(total()); };
const updTotal = () => { $('#tm').max = total(); $('#tl').textContent = fmt(S.t) + ' / ' + fmt(total()); };

function buildScene() {
  const p = $('#sp'); reset(p, h('h3', { textContent: 'ESCENAS' })); const s = S.scenes[S.si];
  const go = i => { S.si = i; S.li = -1; seek(starts(i) + .4); buildScene(); buildLayers(); };
  const chips = h('div', { className: 'chips' });
  S.scenes.forEach((x, i) => chips.append(btn(i + 1, () => go(i), i === S.si ? 'on' : '')));
  chips.append(
    btn('＋', () => { S.scenes.push(newScene()); updTotal(); go(S.scenes.length - 1); }),
    btn('Duplicar', () => { S.scenes.splice(S.si + 1, 0, { ...s, fx: { ...s.fx }, layers: s.layers.map(l => ({ ...l })) }); updTotal(); go(S.si + 1); }),
    btn('Borrar', () => { if (S.scenes.length > 1) { S.scenes.splice(S.si, 1); updTotal(); go(Math.max(0, S.si - 1)); } }));
  p.append(chips, rng('Duración (tiempos)', s, 'beats', 2, 32,
