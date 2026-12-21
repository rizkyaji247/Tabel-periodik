/* GRAFIK: hanya menggambar angka yang diberikan. Tidak tahu apa pun tentang simulasinya.
   Bisa menggambar ke kanvas layar maupun ke halaman PDF (keduanya punya perintah gambar yang sama). */
const Angka = {
  f(v, angka = 3) { if (v == null || !isFinite(v)) return '–'; const a = Math.abs(v), d = a === 0 ? 0 : Math.max(0, Math.min(5, angka - 1 - Math.floor(Math.log10(a)))); return v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'); },
  d(v, d) { return v == null || !isFinite(v) ? '–' : v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−'); }
};
const Grafik = (() => {
  const TEMA = {
    gelap: { latar: '#0d1211', kisi: '#26312e', sumbu: '#5c6f69', teks: '#aebbb5', tinta: '#eef2ee', tangga: [[13, 18, 17], [94, 42, 30], [214, 88, 60], [255, 217, 168]], seri: ['#d08a2e', '#2ba58f', '#8b8fe8'] },
    terang: { latar: '#ffffff', kisi: '#e2e6e4', sumbu: '#8a9691', teks: '#4a5652', tinta: '#151b19', tangga: [[255, 250, 244], [250, 196, 150], [205, 82, 52], [82, 24, 14]], seri: ['#b06a10', '#00896f', '#5a5fd0'] }
  };
  function garisSkala(a, b, n = 4) { // angka bulat untuk sumbu
    if (!(b > a)) b = a + 1; const k = (b - a) / n, p = 10 ** Math.floor(Math.log10(k)), l = [1, 2, 2.5, 5, 10].find(x => x * p >= k) * p, h = []; for (let v = Math.ceil(a / l - 1e-9) * l; v <= b + l * 1e-6; v += l) h.push(Math.abs(v) < l * 1e-6 ? 0 : v); return { h, d: Math.max(0, -Math.floor(Math.log10(l) + 1e-9) + (String(+(l / p).toFixed(2)).includes('.') ? 1 : 0)) };
  }
  const PAD = { l: 50, r: 14, t: 24, b: 34 };
  /* o: { t, seri:[{nama,warna,y}], sampai, y:[min,maks,satuan], xSatuan, tema, kursor, garis:[{t,nama}], xNama (bawaan 'Waktu'), xMin, titik:[[x,y]] } */
  function garis(c, w, h, o) {
    const T = o.tema || TEMA.gelap, x0 = PAD.l, x1 = w - PAD.r, y0 = h - PAD.b, y1 = PAD.t, tm = o.t[o.t.length - 1], [a, b, sat] = o.y, xm = o.xMin || 0;
    const X = t => x0 + (x1 - x0) * (t - xm) / (tm - xm), Y = v => y0 - (y0 - y1) * (v - a) / (b - a);
    c.fillStyle = T.latar; c.fillRect(0, 0, w, h); c.font = '12px Archivo, sans-serif'; c.lineWidth = 1; c.textBaseline = 'middle';
    const gy = garisSkala(a, b, h > 170 ? 4 : 3), gx = garisSkala(xm, tm, w > 420 ? 6 : 4);
    for (const v of gy.h) { c.strokeStyle = T.kisi; c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); c.stroke(); c.fillStyle = T.teks; c.textAlign = 'right'; c.fillText(Angka.d(v, gy.d), x0 - 7, Y(v)); }
    c.strokeStyle = T.sumbu; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke();
    c.textAlign = 'center'; for (const v of gx.h) if (X(v) < x1 - 2 || v === xm) c.fillText(Angka.d(v, gx.d), X(v), y0 + 11);
    c.textAlign = 'right'; c.fillText((o.xNama || 'Waktu') + ' (' + o.xSatuan + ')', x1, y0 + 25); c.textAlign = 'left'; c.fillText(sat, 6, 11);
    for (const g of o.garis || []) if (g.t <= o.t[o.sampai] || g.selalu) { c.strokeStyle = T.sumbu; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(g.t), y0); c.lineTo(X(g.t), y1); c.stroke(); c.setLineDash([]); }
    o.seri.forEach(s => { c.strokeStyle = s.warna; c.lineWidth = 2; c.lineJoin = 'round'; if (s.putus) c.setLineDash([6, 4]); c.beginPath(); for (let i = 0; i <= o.sampai; i++) { const y = Math.max(y1 - 4, Math.min(y0, Y(s.y[i]))); i ? c.lineTo(X(o.t[i]), y) : c.moveTo(X(o.t[i]), y); } c.stroke(); c.setLineDash([]); });
    for (const [px, py] of o.titik || []) { c.fillStyle = T.latar; c.beginPath(); c.arc(X(px), Y(py), 6.5, 0, 7); c.fill(); c.fillStyle = T.tinta; c.beginPath(); c.arc(X(px), Y(py), 4.5, 0, 7); c.fill(); }
    c.lineWidth = 1; if (!o.t.length || o.sampai < 0) return;
    if (o.kursor != null) { c.strokeStyle = T.tinta; c.beginPath(); c.moveTo(X(o.t[o.kursor]), y0); c.lineTo(X(o.t[o.kursor]), y1); c.stroke(); }
    const u = o.kursor ?? o.sampai; o.seri.forEach(s => { c.fillStyle = T.latar; c.beginPath(); c.arc(X(o.t[u]), Y(s.y[u]), 6, 0, 7); c.fill(); c.fillStyle = s.warna; c.beginPath(); c.arc(X(o.t[u]), Y(s.y[u]), 4, 0, 7); c.fill(); });
  }
  /* Ubah data [baris waktu × kolom posisi] menjadi gambar warna. */
  const PANGKAT = 0.6;
  function warna(tangga, q) { q = Math.max(0, Math.min(1, q)) * (tangga.length - 1); const i = Math.min(tangga.length - 2, Math.floor(q)), s = q - i; return [0, 1, 2].map(k => tangga[i][k] + (tangga[i + 1][k] - tangga[i][k]) * s); }
  function peta(data, N, F, min, maks, tema = TEMA.gelap) {
    const k = document.createElement('canvas'); k.width = N; k.height = F; const c = k.getContext('2d'), im = c.createImageData(N, F), d = im.data, lut = Array.from({ length: 256 }, (_, i) => warna(tema.tangga, i / 255));
    for (let i = 0; i < N * F; i++) { const q = lut[Math.round(255 * Math.max(0, Math.min(1, (data[i] - min) / (maks - min))) ** PANGKAT)]; d[i * 4] = q[0]; d[i * 4 + 1] = q[1]; d[i * 4 + 2] = q[2]; d[i * 4 + 3] = 255; }
    c.putImageData(im, 0, 0); return k;
  }
  const nilaiSkala = (q, min, maks) => min + (maks - min) * q ** (1 / PANGKAT);

  /* Kanvas yang ikut ukuran layar; digambar ulang hanya bila diminta. */
  function Kanvas(el, gambar) {
    const c = el.getContext('2d'); let w = 0, h = 0;
    const segar = () => { if (w && h) gambar(c, w, h); };
    new ResizeObserver(() => { const d = Math.min(devicePixelRatio || 1, 2), W = el.clientWidth, H = el.clientHeight; if (!W || !H) return; w = W; h = H; el.width = w * d; el.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); segar(); }).observe(el);
    return { segar, get w() { return w; }, get h() { return h; } };
  }
  /* Grafik garis interaktif: judul, legenda, garis bidik, dan klik untuk melompat ke waktu itu. */
  function Bingkai(el, { judul, lompat }) {
    el.classList.add('grafik'); el.innerHTML = `<header><h3>${judul}</h3><div class="leg"></div></header><canvas role="img" aria-label="${judul}"></canvas><p class="baca-g" role="status"></p>`;
    const kv = el.querySelector('canvas'), leg = el.querySelector('.leg'), baca = el.querySelector('.baca-g'); let o = null, kursor = null, tanda = '';
    const K = Kanvas(kv, (c, w, h) => { if (o) garis(c, w, h, { ...o, kursor: kursor == null ? null : Math.min(kursor, o.sampai) }); });
    const teks = () => { if (!o) return; const i = Math.min(kursor ?? o.sampai, o.sampai); baca.textContent = `${Angka.f(o.t[i])} ${o.xSatuan}: ` + o.seri.map(s => `${s.nama} ${Angka.f(s.y[i])}`).join(' · ') + ' ' + o.y[2]; };
    const dari = e => { const r = kv.getBoundingClientRect(), q = (e.clientX - r.left - PAD.l) / (r.width - PAD.l - PAD.r), a = o.xMin || 0, x = a + Math.max(0, Math.min(1, q)) * (o.t[o.t.length - 1] - a); if (!o.tidakRata) return Math.round(Math.max(0, Math.min(1, q)) * (o.t.length - 1)); let n = 0; o.t.forEach((v, i) => { if (Math.abs(v - x) < Math.abs(o.t[n] - x)) n = i; }); return n; };
    kv.addEventListener('pointermove', e => { if (o) { kursor = dari(e); K.segar(); teks(); } }); kv.addEventListener('pointerleave', () => { kursor = null; K.segar(); teks(); }); kv.addEventListener('click', e => { if (o && lompat) lompat(dari(e)); });
    return { isi(baru) { o = baru; const t = o.seri.map(s => s.nama + s.warna).join(); if (t !== tanda) { tanda = t; leg.innerHTML = o.seri.map(s => `<span><i style="background:${s.warna}"></i>${s.nama}</span>`).join(''); } K.segar(); teks(); } };
  }
  return { TEMA, garis, peta, warna, nilaiSkala, Kanvas, Bingkai, garisSkala };
})();
