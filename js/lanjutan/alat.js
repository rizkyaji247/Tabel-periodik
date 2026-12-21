/* ALAT UKUR: tiap alat menerima angka bacaan lalu menampilkannya. Tidak ada alat yang membuat angka sendiri. */
const Alat = (() => {
  const G = Grafik.TEMA.gelap;
  function Manometer(el) { // pengukur tekanan digital
    el.innerHTML = '<h3>Pengukur tekanan</h3><canvas aria-hidden="true"></canvas><p class="lcd"><b></b> <span></span></p><p class="ket-alat"></p>'; let d = null;
    const [b, s, k] = ['b', '.lcd span', '.ket-alat'].map(q => el.querySelector(q)), A = Math.PI * 0.8, Z = Math.PI * 2.2;
    const K = Grafik.Kanvas(el.querySelector('canvas'), (c, w, h) => {
      c.clearRect(0, 0, w, h); if (!d) return; const R = Math.min(w / 2 - 34, h * 0.62 - 12), x = w / 2, y = h * 0.62, sk = Grafik.garisSkala(0, d.maks, 5), S = v => A + (Z - A) * Math.max(0, Math.min(1, v / d.maks));
      c.lineWidth = 8; c.strokeStyle = '#2b3734'; c.beginPath(); c.arc(x, y, R, A, Z); c.stroke(); c.strokeStyle = d.warna; c.beginPath(); c.arc(x, y, R, A, S(d.nilai)); c.stroke();
      c.font = '12px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = G.teks; c.lineWidth = 1.5; c.strokeStyle = G.sumbu;
      for (const v of sk.h) { const a = S(v), C = Math.cos(a), N = Math.sin(a); c.beginPath(); c.moveTo(x + C * (R - 8), y + N * (R - 8)); c.lineTo(x + C * (R - 15), y + N * (R - 15)); c.stroke(); c.fillText(Angka.d(v, sk.d), x + C * (R + 19), y + N * (R + 13)); }
      const p = S(d.puncak); c.strokeStyle = '#eef2ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + Math.cos(p) * (R - 5), y + Math.sin(p) * (R - 5)); c.lineTo(x + Math.cos(p) * (R + 5), y + Math.sin(p) * (R + 5)); c.stroke();
      const a = S(d.nilai); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (R - 20), y + Math.sin(a) * (R - 20)); c.stroke(); c.fillStyle = '#eef2ee'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill();
    });
    return { baca(x) { d = x; b.textContent = Angka.f(x.nilai); s.textContent = x.satuan; k.textContent = `Tertinggi ${Angka.f(x.puncak)} ${x.satuan}`; K.segar(); } };
  }
  function Termometer(el) {
    el.innerHTML = '<h3>Termometer digital</h3><canvas aria-hidden="true"></canvas><p class="lcd"><b></b> <span></span></p><p class="ket-alat"></p>'; let d = null; const [b, s, k] = ['b', '.lcd span', '.ket-alat'].map(q => el.querySelector(q));
    const K = Grafik.Kanvas(el.querySelector('canvas'), (c, w, h) => {
      c.clearRect(0, 0, w, h); if (!d) return; const x = w / 2 - 12, y0 = h - 24, y1 = 10, sk = Grafik.garisSkala(0, d.maks, 4), Y = v => y0 - (y0 - y1) * Math.max(0, Math.min(1, v / d.maks));
      c.lineCap = 'round'; c.strokeStyle = '#2b3734'; c.lineWidth = 14; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1 + 5); c.stroke(); c.lineCap = 'butt'; c.strokeStyle = d.warna; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, Y(d.nilai)); c.stroke(); c.fillStyle = d.warna; c.beginPath(); c.arc(x, y0 + 6, 11, 0, 7); c.fill();
      c.font = '12px Archivo, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.strokeStyle = G.sumbu; c.lineWidth = 1.5; for (const v of sk.h) if (v) { c.beginPath(); c.moveTo(x + 11, Y(v)); c.lineTo(x + 18, Y(v)); c.stroke(); c.fillStyle = G.teks; c.fillText(Angka.d(v, sk.d), x + 23, Y(v)); }
      c.strokeStyle = '#eef2ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 11, Y(d.puncak)); c.lineTo(x + 11, Y(d.puncak)); c.stroke();
    });
    return { baca(x) { d = x; b.textContent = Angka.f(x.nilai); s.textContent = x.satuan; k.textContent = x.ket || `Tertinggi ${Angka.f(x.puncak)} ${x.satuan}`; K.segar(); } };
  }
  function Osiloskop(el) { // dua saluran; jendela waktu dan tinggi kotak bisa diatur
    el.innerHTML = `<header><h3>Osiloskop</h3><div class="leg"></div></header><canvas role="img" aria-label="Layar osiloskop: tekanan di dua sensor"></canvas>
      <div class="kenop"><label>Waktu per kotak<select data-k="t"></select></label><label>Tekanan per kotak<select data-k="p"></select></label><button type="button" class="sakelar" aria-pressed="false">Kunci saat gelombang tiba</button></div>`;
    const st = el.querySelector('[data-k=t]'), sp = el.querySelector('[data-k=p]'), kunci = el.querySelector('.sakelar'), leg = el.querySelector('.leg'); let d = null, tanda = '';
    const K = Grafik.Kanvas(el.querySelector('canvas'), (c, w, h) => {
      c.fillStyle = '#081210'; c.fillRect(0, 0, w, h); if (!d) return; const nx = 10, ny = 6, dt = +st.value, dp = +sp.value, kx = w / nx, ky = h / ny, terkunci = kunci.getAttribute('aria-pressed') === 'true' && d.tiba != null && d.t[d.sampai] >= d.tiba;
      const mulai = terkunci ? d.tiba - 2 * dt : Math.max(0, d.t[d.sampai] - 9 * dt); c.lineWidth = 1;
      for (let i = 1; i < nx; i++) { c.strokeStyle = '#1c2c28'; c.beginPath(); c.moveTo(i * kx, 0); c.lineTo(i * kx, h); c.stroke(); } for (let i = 1; i < ny; i++) { c.strokeStyle = i === ny - 1 ? '#3c5650' : '#1c2c28'; c.beginPath(); c.moveTo(0, i * ky); c.lineTo(w, i * ky); c.stroke(); }
      const X = t => (t - mulai) / dt * kx, Y = p => (ny - 1) * ky - (p - d.dasar) / dp * ky; c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); c.lineJoin = 'round';
      d.saluran.forEach(s => { c.strokeStyle = s.warna; c.lineWidth = 2; c.beginPath(); let a = false; for (let i = 0; i <= d.sampai; i++) { const x = X(d.t[i]); if (x < -kx || x > w + kx) continue; a ? c.lineTo(x, Y(s.y[i])) : c.moveTo(x, Y(s.y[i])); a = true; } c.stroke(); });
      if (terkunci) { c.strokeStyle = '#eef2ee'; c.setLineDash([4, 4]); c.lineWidth = 1; for (const t of [d.tiba, d.tibaB]) if (t != null && t <= d.t[d.sampai]) { c.beginPath(); c.moveTo(X(t), 0); c.lineTo(X(t), h); c.stroke(); } c.setLineDash([]); }
      c.restore(); c.font = '12px Archivo, sans-serif'; c.fillStyle = '#aebbb5'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('garis dasar ' + d.dasarTeks, 8, (ny - 1) * ky + 12); c.textAlign = 'right'; c.fillText(terkunci ? 'terkunci' : 'mengikuti waktu', w - 8, 13);
    });
    st.onchange = sp.onchange = () => K.segar(); kunci.onclick = () => { kunci.setAttribute('aria-pressed', kunci.getAttribute('aria-pressed') !== 'true'); K.segar(); };
    const langkah = (maks, sat) => { const h = []; let p = 10 ** Math.floor(Math.log10(maks / 200)); while (p < maks) { for (const x of [1, 2, 5]) if (x * p >= maks / 220 && x * p <= maks / 3) h.push(x * p); p *= 10; } return h.map(v => `<option value="${v}">${Angka.f(v, 1)} ${sat}</option>`).join(''); };
    const dekat = (s, v) => { let b = 0; [...s.options].forEach((o, i) => { if (Math.abs(Math.log(o.value / v)) < Math.abs(Math.log(s.options[b].value / v))) b = i; }); s.selectedIndex = b; };
    return { pasang({ tMaks, pMaks, satT, satP }) { st.innerHTML = langkah(tMaks, satT); sp.innerHTML = langkah(pMaks, satP); dekat(st, tMaks / 9); dekat(sp, pMaks / 4.2); }, baca(x) { d = x; const t = x.saluran.map(s => s.nama).join(); if (t !== tanda) { tanda = t; leg.innerHTML = x.saluran.map(s => `<span><i style="background:${s.warna}"></i>${s.nama}</span>`).join(''); } K.segar(); } };
  }
  return { Manometer, Termometer, Osiloskop };
})();
