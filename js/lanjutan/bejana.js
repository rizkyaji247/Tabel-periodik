/* BEJANA: menggambar gelas beserta isinya. Tinggi cairan, warna, dan endapan selalu diambil dari isi gelas yang sebenarnya. */
function Bejana() {
  let w = null, lihat = null, tuju = null, part = [], keruh = 0, wKeruh = [255, 255, 255], gas = 0, wGas = [235, 242, 245], nyala = 0, wNyala = [255, 170, 80], alir = 0, wAlir = [160, 200, 220], padatAlir = false, buih = 0, asap = 0, kilat = 0;
  const HALUS = new Set(['Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag', 'Ni', 'Sn', 'Au', 'Pt', 'Ca', 'Li']);
  /* dari isi gelas ke hal yang perlu digambar */
  function ukur(g) {
    const v = Kimia.volCair(g), basah = Kimia.basah(g) || g.m.C2H5OH > 0, m = (g.x.minyak || 0) / 0.92, sab = !!g.x.sabun; let c = basah ? Kimia.warna(g) : [226, 184, 58];
    const bening = basah ? 1 - Math.min(1, (255 * 3 - c[0] - c[1] - c[2]) / 130) : 0; let a = 0.42 + 0.45 * (1 - bening); if (basah) c = baur(c, [150, 190, 208], bening * 0.85);
    const susu = Math.min(1, (g.x.susu || 0) / Math.max(v, 1) * 40), ragi = Math.min(1, (g.x.ragi || 0) / Math.max(v, 1) * 14), emul = m && sab ? Math.min(0.9, 0.3 + m / v) : 0;
    if (susu) { c = baur(c, [246, 243, 232], susu * 0.95); a = Math.max(a, 0.5 + susu * 0.48); } if (ragi) { c = baur(c, [190, 160, 118], ragi * 0.8); a = Math.max(a, 0.5 + ragi * 0.4); } if (emul) { c = baur(c, [240, 226, 170], emul); a = Math.max(a, 0.85); }
    const padat = Object.entries(g.s).map(([f, n]) => ({ f, g: n * Kimia.Mz(f), c: rgb(Zat.warnaZat(f)), logam: HALUS.has(f) })).filter(p => p.g > 0.002).sort((x, y) => y.g - x.g).slice(0, 4);
    if (g.x.dadih) padat.push({ f: 'dadih', g: g.x.dadih * 3, c: [250, 246, 232] }); if (g.x.ragi && !basah) padat.push({ f: 'ragi', g: g.x.ragi, c: [185, 143, 92] });
    return { isi: Math.min(1, (v - (sab ? 0 : m)) / (g.kap || Kimia.KAP)), minyak: sab ? 0 : Math.min(1, m / (g.kap || Kimia.KAP)), c, a, padat, T: g.T, basah, tutup: g.tutup, gas: Object.keys(g.g).length > 0 };
  }
  const tambah = (tipe, x, y, vx, vy, m, s, c, g = 0) => { if (part.length < 360) part.push({ tipe, x, y, vx, vy, t: 0, m, s, c, g }); };
  const O = {
    get isi() { return lihat; },
    set(g, langsung) { w = g; tuju = ukur(g); if (!lihat || langsung) { lihat = { ...tuju }; part = []; keruh = gas = nyala = asap = alir = buih = 0; } },
    tuang(warna, padat) { alir = 0.9; wAlir = rgb(warna); padatAlir = padat; },
    /* h = catatan perubahan dari mesin kimia */
    picu(h) {
      const mol = Object.entries(h.gas || {}).reduce((t, [f, n]) => f === 'H2O' ? t : t + n, 0); if (mol > 2e-5) { gas = Math.min(5, 1.2 + mol * 90); wGas = h.gas.Cl2 ? [190, 200, 70] : [238, 244, 247]; }
      const e = Object.keys(h.endap || {}).filter(f => Zat.PADAT[f] && Zat.PADAT[f].sukar && h.endap[f] * Kimia.Mz(f) > 0.004); if (e.length && Kimia.basah(h.akhir)) { keruh = 1; wKeruh = rgb(Zat.warnaZat(e[0])); }
      if (h.nyala) { nyala = 3; wNyala = rgb(h.nyala); if ((h.bakar || []).some(b => b.r && b.r.fx && b.r.fx.asap)) asap = 2.5; }
      if ((h.bakar || []).some(b => b.r) && !h.nyala) nyala = Math.max(nyala, 1); if (h.akhir.x.sabun && mol > 1e-4) buih = Math.min(1, buih + mol * 40);
    },
    percik() { kilat = 0.5; },
    /* k = {x, y, w, h}: ruang untuk badan bejana. o = {jenis, didih 0..1, pemanas 0..1, elektroda, gelembungE:[kiri,kanan]} */
    gambar(c, k, dt, t, o = {}) {
      if (!lihat) return; const L = lihat, T = tuju, s = Math.min(1, dt * 3.2);
      L.isi += (T.isi - L.isi) * s; L.minyak += (T.minyak - L.minyak) * s; L.c = baur(L.c, T.c, Math.min(1, dt * 2)); L.a += (T.a - L.a) * s; L.padat = T.padat; L.T = T.T; L.tutup = T.tutup; L.gas = T.gas;
      keruh = Math.max(0, keruh - dt * 0.16); gas = Math.max(0, gas - dt); nyala = Math.max(0, nyala - dt); asap = Math.max(0, asap - dt); alir = Math.max(0, alir - dt); buih = Math.max(0, buih - dt * 0.05); kilat = Math.max(0, kilat - dt);
      const { x, y, w: b, h: tg } = k, dasar = y + tg, jenis = o.jenis || 'gelas', erl = jenis === 'erlenmeyer', labu = jenis === 'labu', R = b / 2, cx = x + R, cyL = dasar - R, diam = TENANG.matches || !dt;
      const lebar = Y => { if (erl) { const q = jepit((dasar - Y) / (tg * 0.74), 0, 1); return b / 2 * (1 - q * 0.66); } if (labu) { const d = Y - cyL; return Math.abs(d) < R ? Math.max(b * 0.13, Math.sqrt(R * R - d * d)) : b * 0.13; } return R; };
      const jalur = () => { c.beginPath(); if (erl) { const l = b * 0.17, ya = dasar - tg * 0.74; c.moveTo(cx - l - 4, y); c.lineTo(cx - l, y + 6); c.lineTo(cx - l, ya); c.lineTo(x + 3, dasar - 14); c.quadraticCurveTo(x, dasar, x + 14, dasar); c.lineTo(x + b - 14, dasar); c.quadraticCurveTo(x + b, dasar, x + b - 3, dasar - 14); c.lineTo(cx + l, ya); c.lineTo(cx + l, y + 6); c.lineTo(cx + l + 4, y); }
        else if (labu) { const l = b * 0.13, a = Math.asin(0.26); c.moveTo(cx - l, y); c.lineTo(cx - l, cyL - R * Math.cos(a)); c.arc(cx, cyL, R, -Math.PI / 2 - a, -Math.PI / 2 + a, true); c.lineTo(cx + l, y); }
        else { const r = Math.min(16, b * 0.12); c.moveTo(x - 6, y - 4); c.quadraticCurveTo(x, y - 2, x, y + 7); c.lineTo(x, dasar - r); c.quadraticCurveTo(x, dasar, x + r, dasar); c.lineTo(x + b - r, dasar); c.quadraticCurveTo(x + b, dasar, x + b, dasar - r); c.lineTo(x + b, y + 7); c.quadraticCurveTo(x + b, y - 2, x + b + 6, y - 4); } };
      const pangkat = erl ? 0.72 : 1, ti = labu ? 2 * R * 0.86 : erl ? tg * 0.7 : tg * 0.86, naik = q => q <= 0 ? 0 : ti * q ** pangkat, muka = dasar - naik(L.isi), mukaM = dasar - naik(L.isi + L.minyak), adaCair = L.isi > 0.004;
      // aliran saat menuang
      if (alir > 0) { const ke = adaCair ? muka : dasar - 4, sx = cx - b * (erl || labu ? 0 : 0.2); if (padatAlir) { for (let i = 0; i < 3; i++) tambah('butir', sx + acak(-5, 5), y - 46, acak(-6, 6), acak(120, 200), 1.6, acak(1.5, 3), wAlir, 700); } else { c.strokeStyle = css(wAlir, 0.75); c.lineWidth = 5 * Math.min(1, alir * 3); c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, y - 52); c.lineTo(sx + Math.sin(t * 20) * 0.8, ke); c.stroke(); if (!diam && Math.random() < 0.5) tambah('gelembung', sx + acak(-12, 12), ke + 14, 0, -40, 0.5, acak(1.5, 3.5), [240, 248, 250]); } }
      c.save(); jalur(); c.clip();
      if (L.gas) { c.fillStyle = 'rgba(200,218,230,.06)'; c.fillRect(x, y, b, tg); }
      if (adaCair) {
        const g = c.createLinearGradient(0, muka, 0, dasar), wc = keruh > 0 ? baur(L.c, wKeruh, keruh * 0.75) : L.c, a = Math.max(L.a, keruh * 0.9), gel = q => diam ? 0 : Math.sin(q * 0.05 + t * 2) * 1.3 + ((o.didih || 0) + Math.min(1, gas)) * Math.sin(q * 0.17 + t * 11) * 1.8;
        g.addColorStop(0, css(baur(wc, [255, 255, 255], 0.14), a)); g.addColorStop(1, css(baur(wc, [0, 0, 0], 0.12), Math.min(1, a + 0.06))); c.fillStyle = g; c.beginPath(); c.moveTo(x, dasar); for (let i = 0; i <= b; i += 6) c.lineTo(x + i, muka + gel(i)); c.lineTo(x + b, dasar); c.closePath(); c.fill();
        c.strokeStyle = css(baur(wc, [255, 255, 255], 0.55), 0.7); c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= b; i += 6) i ? c.lineTo(x + i, muka + gel(i)) : c.moveTo(x, muka + gel(0)); c.stroke();
      }
      if (L.minyak > 0.002) { c.fillStyle = 'rgba(226,184,58,.88)'; c.fillRect(x, mukaM, b, muka - mukaM); c.fillStyle = 'rgba(255,235,160,.8)'; c.fillRect(x, mukaM, b, 1.5); }
      // padatan: logam berupa kepingan, lainnya tumpukan
      let alas = dasar - 2; const banyak = L.padat.length;
      L.padat.forEach((p, no) => {
        const pj = L.T > 520 && !L.basah ? jepit((L.T - 520) / 700, 0, 1) : 0, w = pj ? baur(p.c, L.T > 950 ? [255, 214, 140] : [255, 96, 32], pj) : p.c;
        if (p.logam && p.g > 0.02 && w) { const n = Math.min(14, 2 + Math.round(p.g * 2.2)); for (let i = 0; i < n; i++) { const q = lebar(dasar - 6) * 0.8, px = cx + ((i * 0.618 + no * 0.31) % 1 * 2 - 1) * q, py = alas - 4 - (i % 3) * 5, r = 4 + (i * 7 % 5) * 0.9; c.fillStyle = css(baur(w, [255, 255, 255], (i % 3) * 0.08)); c.beginPath(); c.moveTo(px - r, py + 2); c.lineTo(px - r * 0.3, py - r * 0.6); c.lineTo(px + r, py - 1); c.lineTo(px + r * 0.4, py + r * 0.55); c.closePath(); c.fill(); } return; }
        const tgi = jepit(3 + Math.sqrt(p.g) * 9, 3, tg * 0.3), q = lebar(dasar - 4) * (adaCair ? 0.96 : 0.72); c.fillStyle = css(w); c.beginPath(); c.moveTo(cx - q, alas + 2); c.bezierCurveTo(cx - q * 0.6, alas - tgi * (adaCair ? 0.95 : 0.4), cx - q * 0.3, alas - tgi, cx, alas - tgi); c.bezierCurveTo(cx + q * 0.3, alas - tgi, cx + q * 0.6, alas - tgi * (adaCair ? 0.95 : 0.4), cx + q, alas + 2); c.closePath(); c.fill();
        c.fillStyle = css(baur(w, [0, 0, 0], 0.22), 0.6); for (let i = 0; i < 26; i++) { const u = (i * 0.618) % 1 * 2 - 1; c.fillRect(cx + u * q * 0.85, alas - ((i * 0.37) % 1) * tgi * (1 - u * u) * 0.9, 1.6, 1.6); } alas -= tgi * 0.7;
      });
      // gelembung
      if (adaCair && dt) { const n = (gas > 0 ? 46 * Math.min(1.6, gas) : 0) + (o.didih || 0) * 60; for (let i = 0; i < 4; i++) if (Math.random() < n * dt / 4) { const q = lebar(dasar - 10) * 0.85; tambah('gelembung', cx + acak(-q, q), dasar - acak(4, 14), 0, acak(-150, -80), 3, acak(2, o.didih ? 6.5 : 4.5), wGas); } }
      if (o.elektroda && adaCair) [-1, 1].forEach((sg, i) => { const r = (o.gelembungE || [])[i] || 0; if (dt && Math.random() < r * dt) tambah('gelembung', cx + sg * R * 0.45 + acak(-7, 7), dasar - acak(14, Math.max(16, dasar - muka)), 0, acak(-80, -45), 3, acak(1.6, 3.6), o.warnaE ? o.warnaE[i] : wGas); });
      if (buih > 0 && adaCair) { const tb = buih * (muka - y) * 0.8; for (let i = 0; i < 70 * buih + 8; i++) { const u = (i * 0.618) % 1; c.fillStyle = `rgba(245,250,250,${0.35 + (i % 4) * 0.13})`; c.beginPath(); c.arc(x + u * b, muka - ((i * 0.377) % 1) * tb, 5 + i % 5, 0, 7); c.fill(); } }
      gambarPart(c, dt, muka, true); c.restore();
      if (o.elektroda) [-1, 1].forEach((sg, i) => { const ex = cx + sg * R * 0.45; c.fillStyle = '#5d6865'; c.fillRect(ex - 4, y - 34, 8, tg * 0.86 + 34); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(ex - 4, y - 34, 2, tg * 0.86 + 34); c.fillStyle = i ? '#c8453a' : '#3d5470'; c.beginPath(); c.roundRect(ex - 9, y - 46, 18, 15, 4); c.fill(); c.fillStyle = '#fff'; c.font = '700 13px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i ? '+' : '−', ex, y - 38); if (!i && L.lapis) { c.fillStyle = css(L.lapis); c.fillRect(ex - 7, muka + 4, 14, dasar - muka - 24); } });
      // kaca
      jalur(); c.strokeStyle = 'rgba(214,232,232,.85)'; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 5; c.beginPath(); if (labu) c.arc(cx, cyL, R - 7, 2.5, 3.6); else if (erl) { c.moveTo(cx - b * 0.2, dasar - tg * 0.62); c.lineTo(x + 18, dasar - 18); } else { c.moveTo(x + 9, y + 16); c.lineTo(x + 9, dasar - 20); } c.stroke();
      if (!labu && !erl && o.skala !== false) { c.strokeStyle = 'rgba(214,232,232,.5)'; c.fillStyle = 'rgba(214,232,232,.72)'; c.lineWidth = 1; c.font = '11px Archivo, sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle'; const kap = w && w.kap || Kimia.KAP; for (let v = 50; v <= 200; v += 50) { const Y = dasar - ti * v / kap; c.beginPath(); c.moveTo(x + b - 12, Y); c.lineTo(x + b - 2, Y); c.stroke(); if (tg > 150) c.fillText(v, x + b - 16, Y); } }
      if (L.tutup) { c.fillStyle = '#7a5b3c'; const q = labu ? b * 0.13 : erl ? b * 0.17 : R; c.beginPath(); c.roundRect(cx - q - 2, y - 12, q * 2 + 4, 14, 4); c.fill(); }
      // api, uap, asap di atas bejana
      const mulut = labu ? b * 0.12 : erl ? b * 0.16 : R * 0.8; if (dt && !L.tutup) { if (nyala > 0) for (let i = 0; i < 3; i++) if (Math.random() < 42 * dt) tambah('api', cx + acak(-mulut, mulut), adaCair ? muka : dasar - 10, acak(-12, 12), acak(-190, -90), acak(0.4, 0.9), acak(10, 20), wNyala); if (asap > 0 && Math.random() < 24 * dt) tambah('uap', cx + acak(-mulut, mulut), y + 10, acak(-14, 14), acak(-80, -40), acak(1.5, 2.6), acak(16, 30), [225, 225, 222]); const u = o.uap === false ? 0 : (o.didih || 0) * 16 + (L.T > 65 && L.basah ? 4 : 0); if (Math.random() < u * dt) tambah('uap', cx + acak(-mulut, mulut), y + 6, acak(-10, 10), acak(-60, -32), acak(1.4, 2.4), acak(12, 24), [222, 232, 235]); if (kilat > 0) for (let i = 0; i < 3; i++) tambah('percik', cx + acak(-20, 20), y + 20, acak(-200, 200), acak(-240, 60), acak(0.25, 0.5), 2, [255, 226, 150], 500); }
      gambarPart(c, dt, muka, false); L.muka = muka; L.dasar = dasar; L.cx = cx;
    },
    lapis(c) { if (lihat) lihat.lapis = c; }
  };
  function gambarPart(c, dt, muka, dalam) {
    const D = q => q.tipe === 'gelembung' || q.tipe === 'butir' && false;
    for (const q of part) {
      if (D(q) !== dalam) continue; q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const k = q.t / q.m; if (k >= 1) continue;
      if (q.tipe === 'gelembung') { if (q.y < muka) { q.t = q.m; continue; } q.x += Math.sin(q.t * 9 + q.s) * 0.5; c.strokeStyle = css(baur(q.c, [255, 255, 255], 0.4), 0.85); c.fillStyle = css(q.c, 0.22); c.lineWidth = 1; c.beginPath(); c.arc(q.x, q.y, q.s, 0, 7); c.fill(); c.stroke(); }
      else if (q.tipe === 'butir') { if (q.y > (lihat.isi > 0.004 ? muka : lihat.dasar || muka)) { q.t = q.m; continue; } c.fillStyle = css(q.c); c.beginPath(); c.arc(q.x, q.y, q.s, 0, 7); c.fill(); }
      else if (q.tipe === 'percik') { c.strokeStyle = css(q.c, 1 - k); c.lineWidth = q.s; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); c.stroke(); }
      else { const api = q.tipe === 'api', r = api ? q.s * (1 - k * 0.7) : q.s * (1 + k * 1.7), a = api ? 0.75 * (1 - k) : 0.17 * Math.sin(Math.PI * Math.min(1, k + 0.1)), g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); if (api) c.globalCompositeOperation = 'lighter'; g.addColorStop(0, css(api ? baur(q.c, [255, 255, 255], 0.5) : q.c, a)); g.addColorStop(1, css(q.c, 0)); c.fillStyle = g; c.beginPath(); c.arc(q.x, q.y, r, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
    }
    part = part.filter(q => q.t < q.m);
  }
  return O;
}
/* Latar meja dan pembakar, dipakai semua alat. */
const Latar = {
  meja(c, w, h, y = h - 26) { const g = c.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h * 0.45, Math.max(w, h) * 0.75); g.addColorStop(0, '#2b3b38'); g.addColorStop(1, '#141b19'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#0f1413'; c.fillRect(0, y, w, h - y); c.fillStyle = '#26302d'; c.fillRect(0, y, w, 1.5); },
  kaki(c, x0, x1, y, dasar) { c.strokeStyle = '#66736f'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.moveTo(x0 + 10, y); c.lineTo(x0 - 2, dasar); c.moveTo(x1 - 10, y); c.lineTo(x1 + 2, dasar); c.stroke(); },
  api(c, cx, y, dasar, k, t) { c.fillStyle = '#4a5653'; c.fillRect(cx - 8, y + 6, 16, dasar - y - 14); c.fillStyle = '#2b3331'; c.beginPath(); c.roundRect(cx - 30, dasar - 12, 60, 12, 4); c.fill(); if (k <= 0) return; const g = TENANG.matches ? 0 : Math.sin(t * 13) * 2, H = 14 + k * 26; [[1, `rgba(70,140,255,${0.5 + k * 0.25})`], [0.55, 'rgba(195,228,255,.92)']].forEach(([s, f]) => { c.fillStyle = f; c.beginPath(); c.moveTo(cx - 8 * s, y + 6); c.quadraticCurveTo(cx - (12 + k * 8) * s, y - H * 0.35 * s, cx + g * s, y - H * s); c.quadraticCurveTo(cx + (12 + k * 8) * s, y - H * 0.35 * s, cx + 8 * s, y + 6); c.closePath(); c.fill(); }); },
  teks(c, s, x, y, o = {}) { c.font = `${o.tebal ? 700 : 400} ${o.uk || 13}px Archivo, sans-serif`; c.textAlign = o.rata || 'center'; c.textBaseline = 'middle'; c.fillStyle = o.warna || '#aebbb5'; c.fillText(s, x, y); }
};
