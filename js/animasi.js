/* Semua animasi kanvas: model atom, wujud zat, gelas laboratorium, dan susunan ulang atom. */
const TENANG = matchMedia('(prefers-reduced-motion: reduce)');
const acak = (a, b) => a + Math.random() * (b - a);
const jepit = (x, a, b) => Math.max(a, Math.min(b, x));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const baur = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const terang = c => (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000;

/* Satu putaran animasi untuk semua kanvas yang sedang terlihat. */
const Panggung = {
  daftar: [],
  tambah(kanvas, gambar) {
    const p = { kanvas, gambar, w: 0, h: 0, tampak: false, c: kanvas.getContext('2d') };
    const ukur = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio || 1, 2); p.w = kanvas.clientWidth; p.h = kanvas.clientHeight;
      kanvas.width = p.w * d; kanvas.height = p.h * d; p.c.setTransform(d, 0, 0, d, 0, 0); if (p.w) gambar(p.c, p.w, p.h, 0, performance.now() / 1000);
    });
    ukur.observe(kanvas);
    const lihat = new IntersectionObserver(e => { p.tampak = e[e.length - 1].isIntersecting; });
    lihat.observe(kanvas); this.daftar.push(p); return p;
  },
  lalu: 0,
  putar(ms) {
    const dt = Math.min(0.05, (ms - Panggung.lalu) / 1000); Panggung.lalu = ms;
    for (const p of Panggung.daftar) if (p.tampak && p.w) p.gambar(p.c, p.w, p.h, dt, ms / 1000);
    requestAnimationFrame(Panggung.putar);
  }
};
requestAnimationFrame(Panggung.putar);

/* ---------- Model atom Bohr ---------- */
function ModelAtom(kanvas, { besar = false } = {}) {
  let u = null, sorot = null, sudut = 0, inti = null;
  function buatInti() { // jumlah proton dan neutron sesuai isotopnya
    const R = besar ? 25 : 17, s = 4, k = document.createElement('canvas'); k.width = k.height = R * 2 * s + 8;
    const c = k.getContext('2d'), A = u.A, r = Math.min(R * 0.95 / Math.sqrt(A) * 1.25, 7);
    c.scale(s, s); c.translate(R + 1, R + 1);
    let sisaP = u.z;
    for (let i = A - 1; i >= 0; i--) {
      const j = Math.sqrt((i + 0.5) / A) * (A === 1 ? 0 : Math.min(R - r, Math.sqrt(A) * r * 0.95)), a = i * 2.39996;
      const p = sisaP > 0 && (i * u.z) % A < u.z || sisaP > i; if (p) sisaP--;
      c.beginPath(); c.arc(Math.cos(a) * j, Math.sin(a) * j, r, 0, 7); c.fillStyle = p ? '#ef6b4e' : '#8f9c97'; c.fill();
      if (r > 1.6) { c.lineWidth = 0.35; c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke(); }
    }
    inti = { k, R };
  }
  Panggung.tambah(kanvas, (c, w, h, dt) => {
    c.clearRect(0, 0, w, h); if (!u) return;
    if (!TENANG.matches) sudut += dt;
    const cx = w / 2, cy = h / 2, maks = Math.min(w, h) / 2 - 7, R = inti.R, n = u.kulit.length, jarak = (maks - R - 5) / Math.max(n, 2);
    c.drawImage(inti.k, cx - R - 1, cy - R - 1, R * 2 + 2, R * 2 + 2);
    u.kulit.forEach((jml, i) => {
      const r = R + 5 + jarak * (i + (n === 1 ? 0.9 : 0.75)), aktif = !sorot || sorot.kulit === i, luar = i === n - 1;
      c.beginPath(); c.arc(cx, cy, r, 0, 7); c.lineWidth = sorot && aktif ? 1.8 : 1; c.strokeStyle = aktif ? 'rgba(190,212,204,.42)' : 'rgba(190,212,204,.13)'; c.stroke();
      const v = (i % 2 ? -1 : 1) * 0.75 / (1 + i * 0.45), ukuran = jepit(jarak * 0.2, 1.7, besar ? 5 : 3.6);
      for (let e = 0; e < jml; e++) {
        const a = sudut * v + e / jml * Math.PI * 2 + i, kena = sorot && aktif && e >= sorot.dari && e < sorot.dari + sorot.n;
        c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, kena ? ukuran * 1.45 : ukuran, 0, 7);
        c.fillStyle = sorot ? (kena ? '#ffd9a8' : aktif ? 'rgba(143,208,193,.55)' : 'rgba(143,208,193,.2)') : luar ? '#ffd9a8' : '#8fd0c1'; c.fill();
      }
    });
  });
  return {
    set(x) { u = x; sorot = null; buatInti(); },
    sorot(orb) { // misalnya '2p'; null untuk mematikan
      if (!orb) { sorot = null; return; }
      const q = orb[0]; let dari = 0;
      for (const s of 'spdf') { const k = u.konf.find(([o]) => o === q + s); if (s === orb[1]) { sorot = { kulit: +q - 1, dari, n: k ? k[1] : 0 }; return; } if (k) dari += k[1]; }
    }
  };
}

/* ---------- Partikel padat, cair, gas ---------- */
function ModelWujud(kanvas) {
  let warna = [200, 200, 200], w0 = 'padat'; const N = 60, b = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), vx: acak(-1, 1), vy: acak(-1, 1), a: acak(0, 6) }));
  Panggung.tambah(kanvas, (c, w, h, dt, t) => {
    c.clearRect(0, 0, w, h); const r = 7, kol = 12;
    b.forEach((p, i) => {
      const gx = w / 2 + (i % kol - (kol - 1) / 2) * r * 2.05, gy = h - 10 - r - Math.floor(i / kol) * r * 2.05;
      if (w0 === 'gas') { if (!TENANG.matches) { p.x += p.vx * dt * 0.55; p.y += p.vy * dt * 0.8; } if (p.x < 0 || p.x > 1) { p.vx *= -1; p.x = jepit(p.x, 0, 1); } if (p.y < 0 || p.y > 1) { p.vy *= -1; p.y = jepit(p.y, 0, 1); } p.tx = r + p.x * (w - 2 * r); p.ty = r + p.y * (h - 2 * r); }
      else if (w0 === 'cair') { const g = Math.floor(w / (r * 2.3)); p.tx = r + 4 + (i % g) * ((w - 2 * r - 8) / (g - 1)) + Math.sin(t * 1.3 + p.a) * 7; p.ty = h - 9 - r - Math.floor(i / g) * r * 2.1 + Math.cos(t * 1.7 + p.a * 2) * 4; }
      else if (w0) { p.tx = gx + Math.sin(t * 16 + p.a) * 0.9; p.ty = gy + Math.cos(t * 14 + p.a) * 0.9; }
      else { p.tx = gx; p.ty = -30; }
      if (p.px === undefined || TENANG.matches) { p.px = p.tx; p.py = p.ty; }
      const l = Math.min(1, dt * (w0 === 'gas' ? 5 : 4)); p.px += (p.tx - p.px) * l; p.py += (p.ty - p.py) * l;
      c.beginPath(); c.arc(p.px, p.py, r, 0, 7); c.fillStyle = css(warna); c.fill(); c.beginPath(); c.arc(p.px - 2, p.py - 2, 2.2, 0, 7); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill();
    });
  });
  return { set(hex, wj) { const x = rgb(hex); warna = terang(x) < 90 ? baur(x, [255, 255, 255], 0.28) : x; w0 = wj; } };
}

/* ---------- Gelas laboratorium ---------- */
function Gelas(kanvas) {
  let isi = [], part = [], suhu = 25, listrik = false, fx = null, mulai = 0, umur = 99, hasil = null, buih = 0, kabut = 0, guncang = 0, kilat = 0;
  let level = 0, warnaCair = [127, 185, 220], endap = null, serbukAkhir = null, G = {};
  const cairKah = o => o.w === 'cair' || (o.w === 'padat' && o.air);
  const pijar = (c, t) => t < 550 ? c : baur(c, t < 1000 ? baur([150, 30, 14], [255, 110, 30], (t - 550) / 450) : baur([255, 110, 30], [255, 232, 180], jepit((t - 1000) / 1200, 0, 1)), jepit((t - 450) / 700, 0, 0.85));

  function buat(id) {
    const z = zat(id), w = wujudZat(id, suhu), o = { id, w, air: !!(z.bahan && z.bahan.air), warna: rgb(z.warna), alfa: 1, butir: [] };
    const n = w === 'gas' ? 26 : w === 'serbuk' ? 60 : 5;
    for (let i = 0; i < n; i++) o.butir.push({ u: acak(0.1, 0.9), v: Math.random(), y: acak(-160, -20) - (w === 'serbuk' ? i * 2 : 0), vy: 0, s: w === 'serbuk' ? acak(1.6, 3) : acak(13, 21), a: acak(0, 6), sudut: Array.from({ length: 7 }, () => acak(0.75, 1.1)), dx: acak(-1, 1), dy: acak(-1, 1) });
    return o;
  }
  const target = () => {
    if (hasil && hasil.leleh) return { l: 0.34, c: hasil.leleh };
    const ca = isi.filter(o => cairKah(o) && o.id !== 'minyak'), m = isi.some(o => o.id === 'minyak' && cairKah(o));
    const l = ca.length ? 0.3 + 0.13 * Math.min(ca.length, 3) : 0; let c = ca.length ? ca.map(o => o.warna).reduce((a, b) => a.map((x, i) => x + b[i])).map(x => x / ca.length) : [226, 184, 58];
    const q = ca.find(o => o.id === 'kubis'); if (q && !hasil) c = q.warna;
    if (hasil && hasil.cair) c = hasil.cair;
    return { l: l || (m ? 0.3 : 0), c: l ? pijar(c, ca.some(o => o.air) ? 0 : suhu) : c, minyak: m && l && !(hasil && hasil.emulsi), beku: ca.length && ca.every(o => o.w === 'padat') && !(hasil && hasil.cair) };
  };
  const tambah = (tipe, x, y, vx, vy, umurnya, s, w, g = 0) => { if (part.length < 420) part.push({ tipe, x, y, vx, vy, t: 0, m: umurnya, s, w, g }); };

  function pancar(dt, permukaan) {
    const { x, y, bw, dasar } = G, mid = x + bw / 2, p = n => Math.random() < n * dt, aktif = umur < 4.2;
    if (!fx || !aktif) return;
    const cair = level > 0.05, api = fx.api && rgb(fx.api);
    const sx = fx.lari ? G.lx : mid, lebar = fx.lari ? 14 : bw * 0.32, asalY = cair ? permukaan : dasar - 8;
    if (api) for (let i = 0; i < 3; i++) if (p(38)) tambah('api', sx + acak(-lebar, lebar), asalY, acak(-14, 14), acak(-170, -80), acak(0.4, 0.95), acak(9, 21), api);
    if (fx.percik && p(70)) tambah('percik', mid + acak(-20, 20), dasar - 12, acak(-190, 190), acak(-380, -140), acak(0.5, 1.1), 2, rgb(fx.percik), 480);
    if (fx.gas) { const w = rgb(fx.gas); for (let i = 0; i < 2; i++) if (p(32)) cair ? tambah('gelembung', fx.lari ? sx + acak(-12, 12) : x + acak(0.12, 0.88) * bw, fx.lari ? permukaan + acak(2, 16) : dasar - acak(4, 30), 0, acak(-120, -50), 3, acak(2, 5.5), w) : tambah('asap', mid + acak(-lebar, lebar), dasar - 14, acak(-14, 14), acak(-70, -35), acak(1.4, 2.6), acak(12, 24), w); }
    if (fx.asap && p(26)) tambah('asap', mid + acak(-lebar, lebar), asalY - 4, acak(-20, 20), acak(-90, -45), acak(1.6, 3), acak(16, 32), rgb(fx.asap));
    if (fx.uap && p(14)) tambah('uap', mid + acak(-bw * 0.35, bw * 0.35), asalY, acak(-12, 12), acak(-70, -40), acak(1.4, 2.4), acak(14, 26), [225, 235, 238]);
    if (fx.endapan && p(75)) tambah('endap', x + acak(0.08, 0.92) * bw, permukaan + acak(4, 40), acak(-6, 6), acak(25, 60), 2.6, acak(1.6, 3.2), rgb(fx.endapan));
    if (fx.larut && p(60)) tambah('larut', x + acak(0.2, 0.8) * bw, dasar - acak(4, 18), acak(-30, 30), acak(-60, -15), acak(0.8, 1.7), acak(1.4, 2.6), isi[0] ? isi[0].warna : [255, 255, 255]);
    if (fx.elektro) fx.elektro.forEach((w, i) => { if (w && p(i ? 16 : 34)) tambah('gelembung', x + bw * (i ? 0.72 : 0.28) + acak(-7, 7), dasar - acak(18, 70), 0, acak(-90, -50), 3, acak(2, 4.5), rgb(w)); });
  }

  function gambarPartikel(c, dt, permukaan) {
    for (const q of part) {
      q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.m; if (k >= 1) continue;
      if (q.tipe === 'api') { c.globalCompositeOperation = 'lighter'; const r = q.s * (1 - k * 0.75); const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, css(baur(q.w, [255, 255, 255], 0.5), 0.75 * (1 - k))); g.addColorStop(1, css(q.w, 0)); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
      else if (q.tipe === 'percik') { c.strokeStyle = css(q.w, 1 - k); c.lineWidth = q.s; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); c.stroke(); }
      else if (q.tipe === 'asap' || q.tipe === 'uap') { const r = q.s * (1 + k * 1.8), a = (q.tipe === 'uap' ? 0.16 : 0.3) * Math.sin(Math.PI * Math.min(1, k + 0.1)); const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); g.addColorStop(0, css(q.w, a)); g.addColorStop(1, css(q.w, 0)); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); }
      else if (q.tipe === 'gelembung') { q.x += Math.sin(q.t * 9 + q.s) * 0.5; if (q.y < permukaan) { q.t = q.m; continue; } c.strokeStyle = css(baur(q.w, [255, 255, 255], 0.4), 0.85); c.fillStyle = css(q.w, 0.28); c.lineWidth = 1.1; c.beginPath(); c.arc(q.x, q.y, q.s, 0, 7); c.fill(); c.stroke(); }
      else { if (q.tipe === 'endap' && q.y > G.dasar - 5) { q.t = q.m; continue; } c.fillStyle = css(q.w, q.tipe === 'larut' ? 1 - k : 0.95); c.beginPath(); c.arc(q.x, q.y, q.s, 0, 7); c.fill(); }
    }
    part = part.filter(q => q.t < q.m);
  }

  function gundukan(c, w, tinggi, alfa) { // tumpukan serbuk
    const { x, bw, dasar } = G; c.fillStyle = css(w, alfa); c.beginPath(); c.moveTo(x + 12, dasar - 3);
    c.bezierCurveTo(x + bw * 0.25, dasar - 3 - tinggi * 0.3, x + bw * 0.34, dasar - 3 - tinggi, x + bw * 0.5, dasar - 3 - tinggi);
    c.bezierCurveTo(x + bw * 0.66, dasar - 3 - tinggi, x + bw * 0.75, dasar - 3 - tinggi * 0.3, x + bw - 12, dasar - 3); c.closePath(); c.fill();
    c.fillStyle = `rgba(0,0,0,${0.16 * alfa})`; c.beginPath(); c.moveTo(x + bw * 0.52, dasar - 3 - tinggi); c.bezierCurveTo(x + bw * 0.66, dasar - 3 - tinggi, x + bw * 0.75, dasar - 3 - tinggi * 0.3, x + bw - 12, dasar - 3); c.lineTo(x + bw * 0.58, dasar - 3); c.closePath(); c.fill();
  }

  function gambarNyala(c, w, h) { // pembakar di bawah gelas
    const cx = w / 2, y = G.dasar + 32, k = jepit(Math.log10(Math.max(suhu, 1) / 30) / 1.9, 0, 1), t = performance.now() / 1000;
    c.fillStyle = '#3a4441'; c.fillRect(cx - 9, y, 18, h - y - 8); c.fillStyle = '#566360'; c.fillRect(cx - 9, y, 6, h - y - 8); c.fillStyle = '#2b3331'; c.beginPath(); c.roundRect(cx - 34, h - 14, 68, 9, 3); c.fill();
    if (k <= 0) return;
    const tg = 8 + k * 22, g = TENANG.matches ? 0 : Math.sin(t * 13) * 2;
    [[1, `rgba(70,140,255,${0.55 + k * 0.2})`], [0.55, 'rgba(190,226,255,.9)']].forEach(([s, f]) => { c.fillStyle = f; c.beginPath(); c.moveTo(cx - 8 * s, y); c.quadraticCurveTo(cx - (13 + k * 10) * s, y - tg * 0.5 * s, cx + g, y - (tg + g) * s); c.quadraticCurveTo(cx + (13 + k * 10) * s, y - tg * 0.5 * s, cx + 8 * s, y); c.fill(); });
  }

  function jalurGelas(c) { const { x, y, bw, dasar } = G, r = 16; c.beginPath(); c.moveTo(x - 7, y - 5); c.quadraticCurveTo(x, y - 3, x, y + 8); c.lineTo(x, dasar - r); c.quadraticCurveTo(x, dasar, x + r, dasar); c.lineTo(x + bw - r, dasar); c.quadraticCurveTo(x + bw, dasar, x + bw, dasar - r); c.lineTo(x + bw, y + 8); c.quadraticCurveTo(x + bw, y - 3, x + bw + 7, y - 5); }

  Panggung.tambah(kanvas, (c, w, h, dt, t) => {
    const bw = Math.min(w * 0.52, 270), bh = Math.min(h * 0.6, 290), dasar = h - 74; G = { x: (w - bw) / 2, y: dasar - bh, bw, bh, dasar, lx: G.lx || w / 2 };
    const { x, y } = G; umur += dt;
    // latar: dinding dan meja
    let g = c.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.45, Math.max(w, h) * 0.75); g.addColorStop(0, '#2b3b38'); g.addColorStop(1, '#141b19'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#0f1413'; c.fillRect(0, h - 26, w, 26); c.fillStyle = '#26302d'; c.fillRect(0, h - 27, w, 1.5);
    c.save();
    if (guncang > 0 && !TENANG.matches) { c.translate(acak(-1, 1) * guncang * 9, acak(-1, 1) * guncang * 7); guncang = Math.max(0, guncang - dt * 1.7); }
    // kaki tiga
    c.strokeStyle = '#55625e'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 18, dasar + 4); c.lineTo(x + bw + 18, dasar + 4); c.moveTo(x - 6, dasar + 4); c.lineTo(x - 20, h - 26); c.moveTo(x + bw + 6, dasar + 4); c.lineTo(x + bw + 20, h - 26); c.stroke();
    gambarNyala(c, w, h);

    const T = target(), sebelum = level; level += (T.l - level) * Math.min(1, dt * 2.4 || 1); if (sebelum < 0.02 && T.l) warnaCair = T.c; warnaCair = baur(warnaCair, T.c, Math.min(1, dt * 1.6 || 1));
    const permukaan = dasar - level * bh, umurFx = jepit(umur / 3.2, 0, 1), hapus = hasil && !hasil.lapis && !hasil.tetap;
    c.save(); jalurGelas(c); c.clip();
    // gas
    for (const o of isi) if (o.w === 'gas') {
      const a = hapus ? 1 - umurFx : 1; if (a <= 0) continue; c.fillStyle = css(o.warna, 0.07 * a); c.fillRect(x, y, bw, permukaan - y);
      for (const b of o.butir) { if (!TENANG.matches) { b.u += b.dx * dt * 0.16; b.v += b.dy * dt * 0.16; } if (b.u < 0.04 || b.u > 0.96) b.dx *= -1; if (b.v < 0 || b.v > 1) b.dy *= -1; b.u = jepit(b.u, 0.04, 0.96); b.v = jepit(b.v, 0, 1); c.beginPath(); c.arc(x + b.u * bw, y + 8 + b.v * Math.max(8, permukaan - y - 18), 3.4, 0, 7); c.fillStyle = css(baur(o.warna, [255, 255, 255], 0.15), 0.62 * a); c.fill(); }
    }
    // cairan
    if (level > 0.01) {
      const gel = s => TENANG.matches || T.beku ? 0 : Math.sin(s * 0.045 + t * 2.1) * 2.2 + (fx && umur < 4 ? Math.sin(s * 0.13 + t * 9) * 1.8 : 0);
      c.beginPath(); c.moveTo(x, dasar); for (let i = 0; i <= bw; i += 6) c.lineTo(x + i, permukaan + gel(i)); c.lineTo(x + bw, dasar); c.closePath();
      g = c.createLinearGradient(0, permukaan, 0, dasar); const wc = T.beku ? baur(warnaCair, [240, 248, 252], 0.6) : warnaCair; g.addColorStop(0, css(baur(wc, [255, 255, 255], 0.16), hasil && hasil.leleh ? 1 : 0.8)); g.addColorStop(1, css(baur(wc, [0, 0, 0], 0.22), hasil && hasil.leleh ? 1 : 0.86)); c.fillStyle = g; c.fill();
      if (T.beku) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { const a = x + bw * (0.1 + i * 0.15), b = permukaan + ((i * 37) % 60) + 8; c.beginPath(); c.moveTo(a, b); c.lineTo(a + 22, b + 16); c.lineTo(a + 12, b + 34); c.stroke(); } }
      if (T.minyak) { const q = c.createLinearGradient(0, permukaan - 34, 0, permukaan + 2); q.addColorStop(0, '#efcb5c'); q.addColorStop(1, '#cf9f27'); c.fillStyle = q; c.globalAlpha = 0.92; c.fillRect(x, permukaan - 34, bw, 36); c.globalAlpha = 1; }
    }
    // padatan dan serbuk
    isi.forEach((o, no) => {
      if (o.w !== 'padat' && o.w !== 'serbuk' || o.air) return;
      const a = hapus ? 1 - umurFx : 1; if (a <= 0) return;
      const lp = hasil && hasil.lapis && o.id === hasil.lapisId, wr = pijar(lp ? baur(o.warna, hasil.lapis, umurFx) : o.warna, suhu);
      if (fx && fx.lari && o.id === hasil.lapisId && umur < 3.4) { G.lx = x + bw * (0.5 + 0.36 * Math.sin(umur * 3.1) * Math.cos(umur * 1.3)); c.fillStyle = css(baur(wr, [255, 255, 255], 0.2)); c.beginPath(); c.arc(G.lx, permukaan - 3, 11 * (1 - umur / 4), 0, 7); c.fill(); return; }
      if (fx && fx.lari && o.id === hasil.lapisId) return;
      let diam = 0;
      o.butir.forEach((b, i) => {
        const lantai = o.w === 'serbuk' ? dasar - 5 - Math.max(0, 15 - Math.abs(b.u - 0.5) * 46) * b.v : dasar - 2 - b.s * 0.8 - (i > 2 ? b.s * 1.25 : 0), py = y + b.y;
        if (py < lantai) { b.vy += (py > permukaan && level > 0.05 ? 260 : 900) * dt; if (py > permukaan && level > 0.05) b.vy = Math.min(b.vy, 130); b.y += b.vy * dt; if (TENANG.matches || !dt) b.y = lantai - y; } else { b.y = lantai - y; b.vy = 0; diam++; }
        const px = o.w === 'serbuk' ? x + 14 + b.u * (bw - 28) : x + bw * (i > 2 ? 0.4 + (i - 3) * 0.2 : 0.27 + i * 0.23) + (no - (isi.length - 1) / 2) * 15 + b.dx * 5, yy = y + b.y;
        c.fillStyle = css(baur(wr, [0, 0, 0], (i % 3) * 0.07), a);
        if (o.w === 'serbuk') { c.beginPath(); c.arc(px, yy, b.s, 0, 7); c.fill(); return; }
        const titik = b.sudut.map((r, k) => [px + Math.cos(b.a + k * 0.8976) * b.s * r, yy + Math.sin(b.a + k * 0.8976) * b.s * r * 0.85]);
        c.beginPath(); titik.forEach(([p, q], k) => k ? c.lineTo(p, q) : c.moveTo(p, q)); c.closePath(); c.fill();
        c.fillStyle = `rgba(255,255,255,${0.24 * a})`; c.beginPath(); c.moveTo(...titik[4]); c.lineTo(...titik[5]); c.lineTo(...titik[6]); c.lineTo(px, yy); c.closePath(); c.fill();
      });
      if (o.w === 'serbuk' && diam > 40) gundukan(c, wr, 17 + 4 * no, a);
    });
    if (hasil) {
      if (serbukAkhir) gundukan(c, pijar(serbukAkhir, Math.min(suhu, 1200)), 26 * umurFx, umurFx);
      if (endap) { c.fillStyle = css(endap); c.beginPath(); c.moveTo(x, dasar); for (let i = 0; i <= bw; i += 8) c.lineTo(x + i, dasar - umurFx * (14 + Math.sin(i * 0.07) * 3)); c.lineTo(x + bw, dasar); c.fill(); }
    }
    pancar(TENANG.matches ? 0 : dt, permukaan - (T.minyak ? 34 : 0));
    if (listrik) [0.28, 0.72].forEach((f, i) => { c.fillStyle = '#6f7a78'; c.fillRect(x + bw * f - 5, y - 40, 10, dasar - y + 14); c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + bw * f - 5, y - 40, 3, dasar - y + 14); });
    c.restore();
    if (listrik) [0.28, 0.72].forEach((f, i) => { c.fillStyle = '#6f7a78'; c.fillRect(x + bw * f - 5, y - 40, 10, 44); c.fillStyle = i ? '#c8453a' : '#2f3a49'; c.beginPath(); c.roundRect(x + bw * f - 13, y - 58, 26, 22, 4); c.fill(); c.fillStyle = '#fff'; c.font = '700 17px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(i ? '+' : '−', x + bw * f, y - 41); });
    // pijar
    if (fx && fx.pijar && umur < 4.4) { const a = Math.sin(Math.PI * jepit(umur / 4.4, 0, 1)) * (TENANG.matches ? 0.5 : 0.62 + Math.sin(t * 11) * 0.06), p = rgb(fx.pijar); g = c.createRadialGradient(w / 2, dasar - 16, 4, w / 2, dasar - 16, bw * 0.9); g.addColorStop(0, css(p, a)); g.addColorStop(1, css(p, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    // buih
    if (fx && fx.buih) {
      const penuh = fx.luber ? bh * 0.62 + 46 : bh * 0.3; buih += ((umur < 5 ? penuh : penuh * 0.45) - buih) * Math.min(1, dt * (umur < 5 ? 1.5 : 0.35) || 1);
      const w0 = rgb(fx.buih), atas = permukaan - buih; c.save(); if (!fx.luber) { jalurGelas(c); c.clip(); }
      for (let i = 0; i < 130; i++) { const v = ((i * 0.618) % 1), py = permukaan + 4 - v * buih, luar = py < y ? 1 + (y - py) / 90 : 1, px = w / 2 + (((i * 0.7548) % 1) - 0.5) * (bw - 6) * luar, r = 6 + (i % 7) * 1.5 + (TENANG.matches ? 0 : Math.sin(t * 2 + i) * 0.7); c.fillStyle = css(baur(w0, [255, 255, 255], (i % 5) * 0.12), 0.88); c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,90,86,.22)'; c.lineWidth = 0.8; c.stroke(); }
      if (fx.luber && atas < y) for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const turun = jepit((umur - 1.6) / 2.5, 0, 1) * 120; c.fillStyle = css(w0, 0.95); c.beginPath(); c.arc(w / 2 + s * (bw / 2 + 8 + (i % 3) * 5), y - 6 + i / 12 * turun, 8 + (i % 4) * 2, 0, 7); c.fill(); }
      c.restore();
    }
    gambarPartikel(c, dt, permukaan);
    // kaca
    jalurGelas(c); c.strokeStyle = 'rgba(214,234,229,.72)'; c.lineWidth = 2.6; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.1)'; c.beginPath(); c.roundRect(x + 9, y + 18, 9, bh - 50, 5); c.fill();
    c.strokeStyle = 'rgba(214,234,229,.4)'; c.lineWidth = 1.3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x + bw - (i % 2 ? 15 : 25), dasar - i * bh * 0.14); c.lineTo(x + bw - 5, dasar - i * bh * 0.14); c.stroke(); }
    if (suhu < 0) { const d = jepit(-suhu / 100, 0.25, 1); c.fillStyle = `rgba(232,246,252,${0.5 * d})`; for (let i = 0; i < 70; i++) { const s = i % 2 ? x - 1 : x + bw + 1; c.beginPath(); c.arc(s + ((i * 13) % 7 - 3), dasar - ((i * 53) % 100) / 100 * bh * 0.85, 1.4 + (i % 4) * 0.7, 0, 7); c.fill(); } }
    if (fx && fx.kilat && umur < 0.9) { c.strokeStyle = `rgba(205,222,255,${1 - umur / 0.9})`; c.lineWidth = 3; c.beginPath(); let px = w / 2, py = 0; c.moveTo(px, py); while (py < dasar - 20) { py += acak(16, 30); px += acak(-22, 22); px = jepit(px, x + 20, x + bw - 20); c.lineTo(px, py); } c.stroke(); }
    c.restore();
    if (kilat > 0) { c.fillStyle = `rgba(255,248,230,${kilat * 0.5})`; c.fillRect(0, 0, w, h); kilat = Math.max(0, kilat - dt * 1.8); }
  });

  return {
    set(ids, t, ls) {
      const berubah = ids.join() !== isi.map(o => o.id).join(); suhu = t; listrik = ls;
      if (berubah || hasil) { if (hasil) isi = []; fx = null; hasil = null; endap = null; serbukAkhir = null; buih = 0; part = []; const lama = isi; isi = ids.map(id => lama.find(o => o.id === id) || buat(id)); }
      isi = isi.map(o => { const w = wujudZat(o.id, t); if (w === o.w) return o; const b = buat(o.id); if (w !== 'gas') b.butir.forEach(q => { q.y = 1e4; }); return b; });
    },
    reaksi(r, api) {
      fx = r.fx; umur = 0; buih = 0; const logam = r.isi.find(i => PER_SIM[i] && isi.some(o => o.id === i && (o.w === 'padat')));
      hasil = { tetap: !Object.keys(fx).length || !!fx.minyak, lapis: fx.lapis && rgb(fx.lapis), lapisId: logam, leleh: fx.leleh && rgb(fx.leleh), cair: fx.cair && rgb(fx.cair), emulsi: !!fx.cair };
      endap = fx.endapan ? rgb(fx.endapan) : null; serbukAkhir = fx.padat ? rgb(fx.padat) : null;
      if (TENANG.matches) { umur = 3.3; return; }
      if (api) for (let i = 0; i < 18; i++) tambah('percik', w2(), G.y + 20, acak(-120, 120), acak(-140, 60), acak(0.3, 0.6), 1.8, [255, 214, 150], 300);
      if (fx.ledak) { guncang = 1; kilat = 1; const p = rgb(fx.api || '#ffe2b0'); for (let i = 0; i < 70; i++) { const a = acak(0, 6.28), v = acak(80, 420); tambah(i % 3 ? 'api' : 'percik', w2(), G.dasar - G.bh * 0.45, Math.cos(a) * v, Math.sin(a) * v, acak(0.4, 0.9), i % 3 ? acak(16, 34) : 2.4, p, i % 3 ? 0 : 300); } }
      if (fx.kilat) kilat = 0.7;
    }
  };
  function w2() { return G.x + G.bw / 2; }
}

/* ---------- Atom berganti pasangan ---------- */
const WARNA_ATOM = { H: '#f1f4f5', C: '#6a7278', N: '#5b8def', O: '#e2553f', F: '#9ccf5a', Cl: '#67b84a', Br: '#a5402a', I: '#8f52b8', Na: '#a98be6', K: '#8f63d6', Li: '#c77bd9', S: '#e3c93c', P: '#e08a3a', Ca: '#7fc4a8', Mg: '#8fd08a', Fe: '#d98a4e', Cu: '#c4764a', Zn: '#8d9bb8', Al: '#b9a7a2', Ag: '#d3d8db', Si: '#c9a46a' };
function AtomReaksi(kanvas, kabari) {
  let atom = [], t0 = 0, R = 13, aktif = false, waktu = 0;
  function susun(sisi, w, h) { // -> [{sim,x,y}] dan garis ikatan
    const mol = []; sisi.forEach(({ n, f }) => { for (let i = 0; i < n; i++) { const a = hitungAtom(f), d = []; for (const s in a) for (let k = 0; k < a[s]; k++) d.push(s); d.sort((p, q) => (p === 'H') - (q === 'H') || (p === 'O') - (q === 'O')); mol.push(d); } });
    const bentuk = mol.map(d => {
      const p = [], r = s => s === 'H' ? R * 0.72 : R;
      if (d.length === 2) p.push([-r(d[0]) * 0.85, 0], [r(d[1]) * 0.85, 0]);
      else if (d.length === 3 && d[0] === 'O') p.push([0, 0], [-R * 1.15, R * 0.95], [R * 1.15, R * 0.95]);
      else if (d.length <= 7) { p.push([0, 0]); for (let i = 1; i < d.length; i++) { const a = (i - 1) / (d.length - 1) * Math.PI * 2 + (d.length === 3 ? 0 : Math.PI / 2); p.push([Math.cos(a) * R * 1.65, Math.sin(a) * R * 1.65]); } }
      else d.forEach((_, i) => { const a = i * 2.39996, j = Math.sqrt(i) * R * 1.32; p.push([Math.cos(a) * j, Math.sin(a) * j]); });
      const rr = Math.max(...p.map(([a, b]) => Math.hypot(a, b))) + R; return { d, p, rr };
    });
    const baris = [[]]; let lebar = 0;
    bentuk.forEach(b => { if (lebar + b.rr * 2 + 12 > w - 16 && baris[baris.length - 1].length) { baris.push([]); lebar = 0; } baris[baris.length - 1].push(b); lebar += b.rr * 2 + 12; });
    const tg = baris.map(b => Math.max(...b.map(q => q.rr)) * 2 + 8), total = tg.reduce((a, b) => a + b, 0); let y = (h - total) / 2; const out = [];
    baris.forEach((b, i) => { let x = (w - b.reduce((a, q) => a + q.rr * 2 + 12, -12)) / 2; b.forEach(q => { q.p.forEach(([a, c], k) => out.push({ sim: q.d[k], x: x + q.rr + a, y: y + tg[i] / 2 + c })); x += q.rr * 2 + 12; }); y += tg[i]; });
    return { out, total };
  }
  let persNow = null;
  function hitung(w, h) {
    const [ki, ka] = uraiPers(persNow); let a, b; R = 14;
    do { a = susun(ki, w, h); b = susun(ka, w, h); R -= 0.75; } while ((a.total > h - 8 || b.total > h - 8) && R > 3.5); R += 0.75;
    const sisa = a.out.slice(); atom = b.out.map(q => { const i = sisa.findIndex(s => s.sim === q.sim), s = sisa.splice(i, 1)[0]; return { sim: q.sim, x0: s.x, y0: s.y, x1: q.x, y1: q.y, d: Math.random() * 0.35, l: acak(-1, 1) }; });
    atom.sort((p, q) => (p.sim === 'H') - (q.sim === 'H'));
  }
  let ukuran = '';
  Panggung.tambah(kanvas, (c, w, h, dt) => {
    c.clearRect(0, 0, w, h); if (!aktif) return;
    if (ukuran !== w + 'x' + h) { ukuran = w + 'x' + h; hitung(w, h); }
    waktu += dt; const f = TENANG.matches ? 9 : waktu, tahap = f < 1.3 ? 0 : f < 3.1 ? 1 : 2; if (tahap !== t0) { t0 = tahap; kabari(tahap); }
    for (const a of atom) {
      let k = jepit((f - 1.3 - a.d) / 1.4, 0, 1); k = k * k * (3 - 2 * k); const x = a.x0 + (a.x1 - a.x0) * k + Math.sin(k * Math.PI) * a.l * 26, y = a.y0 + (a.y1 - a.y0) * k + Math.sin(k * Math.PI) * a.l * -18, r = a.sim === 'H' ? R * 0.72 : R;
      const w0 = rgb(WARNA_ATOM[a.sim] || PER_SIM[a.sim].warna); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = css(w0); c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(0,0,0,.5)'; c.stroke();
      if (r > 6) { c.fillStyle = terang(w0) > 135 ? '#101413' : '#fff'; c.font = `600 ${r * (a.sim.length > 1 ? 0.95 : 1.15)}px Archivo, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(a.sim, x, y + 0.5); c.textBaseline = 'alphabetic'; }
    }
  });
  return { set(p) { persNow = p; aktif = !!p; waktu = 0; t0 = -1; ukuran = ''; }, ulang() { waktu = 0; } };
}
