/* MEJA KERJA A: Tekanan & Fenomena Gelombang. Merangkai mesin, alat, grafik, penjelasan, dan laporan. */
const MejaGelombang = {
  id: 'gelombang', huruf: 'A', nama: 'Tekanan & gelombang', status: 'aktif', ikon: 'gelombang', ringkas: 'Ekspansi gas, deflagrasi, detonasi, dan gelombang kejut dalam model abstrak.',
  pasang(el, { ist, suara }) {
    const { MODEL } = Gelombang, WA = Grafik.TEMA.gelap.seri, ID = Object.keys(MODEL), q = s => el.querySelector(s), tertaut = t => t.replace(/\{(\w+)\|([^}]+)\}/g, (_, k, x) => ist(k, x));
    const atur = Object.fromEntries(ID.map(k => [k, { ujung: MODEL[k].ujung, ...Object.fromEntries(MODEL[k].atur.map(a => [a[0], a[5]])) }]));
    let id = 'gas', sA = 0.45, sB = 0.75, layar = 'p', rek = null, an = null, A = null, B = null, peta = {}, urutan = 0, tiap = 20, seret = null, data = null, kejadian = [], alatPilih = 'A';
    const m = () => MODEL[id], S = () => m().satuan, nilai = (v, j) => v == null ? null : v * S()[j][0], teks = (v, j) => v == null ? '–' : `${Angka.f(nilai(v, j))} ${S()[j][1]}`, posisi = x => S() === Gelombang.SI ? `${Angka.d(x, 2)} m` : `${Angka.d(x, 2)} L`;
    el.innerHTML = `
      <div class="ml-kepala"><div class="ml-model" role="group" aria-label="Pilih simulasi">${ID.map(k => `<button type="button" data-model="${k}"><b>${MODEL[k].nama}</b><small>${MODEL[k].kode}</small></button>`).join('')}</div><p class="ml-ringkas"></p></div>
      <div class="ml-atur"></div>
      <div class="ml-utama">
        <div class="ml-layar">
          <header><h3>Tabung percobaan</h3><div class="tab" role="group" aria-label="Warna menunjukkan"><button type="button" data-layar="p" aria-pressed="true">Tekanan</button><button type="button" data-layar="T" aria-pressed="false">Suhu</button></div></header>
          <canvas class="ml-tabung" role="img" aria-label="Tabung percobaan dengan sensor A dan B"></canvas>
          <canvas class="ml-xt" role="img" aria-label="Perambatan gelombang: posisi mendatar, waktu ke bawah"></canvas>
          <div class="ml-skala"><span class="s0"></span><i></i><span class="s1"></span></div><p class="ml-baca" role="status"></p>
          <div class="ml-sensor"><label>Sensor A <output class="oA"></output><input type="range" class="rA" min="5" max="97"></label><label>Sensor B <output class="oB"></output><input type="range" class="rB" min="5" max="97"></label></div>
          <h3 class="ml-hk">Garis waktu kejadian</h3><div class="ml-kejadian baris"></div>
        </div>
        <div class="ml-alat">
          <div class="tab" role="group" aria-label="Alat membaca sensor"><button type="button" data-baca="A" aria-pressed="true">Baca sensor A</button><button type="button" data-baca="B" aria-pressed="false">Baca sensor B</button></div>
          <div class="alat-ukur manometer"></div><div class="alat-ukur termometer"></div><div class="alat-ukur osiloskop"></div>
          <dl class="ml-tiba"></dl>
        </div>
      </div>
      <div class="ml-waktu">
        <button type="button" class="utama ml-main">Jalankan</button><button type="button" class="ml-ulang">Ulang</button>
        <label class="ml-geser"><span>Waktu simulasi <output></output></span><input type="range" min="0" step="1" value="0"></label>
        <select class="ml-laju" aria-label="Kecepatan putar"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="2">2×</option></select>
      </div>
      <div class="ml-grafik"><div class="gP"></div><div class="gT"></div><div class="gE"></div></div>
      <div class="ml-dua">
        <section class="ml-panel"><h3>Panel pengukuran ilmiah</h3><div class="ml-bukti"></div></section>
        <section class="ml-daq"><header><h3>Perekam data</h3><label>Ambil tiap <select><option value="5">5 langkah</option><option value="10">10 langkah</option><option value="20" selected>20 langkah</option><option value="40">40 langkah</option></select></label></header><div class="gulir"><table></table></div><p class="ml-jumlah"></p><div class="baris"><button type="button" class="ml-csv">Unduh CSV</button><button type="button" class="ml-salin-csv">Salin data</button></div></section>
      </div>
      <section class="ml-jelas"></section>
      <section class="ml-laporan"><h2>Laporan percobaan</h2><p class="ml-lap-info"></p><div class="baris"><button type="button" class="ml-buat">Buat laporan</button><button type="button" class="ml-pdf" hidden>Unduh PDF</button><button type="button" class="ml-salin" hidden>Salin teks</button></div><p class="ml-status" role="status"></p><article class="ml-kertas" hidden></article></section>`;

    const mano = Alat.Manometer(q('.manometer')), termo = Alat.Termometer(q('.termometer')), osi = Alat.Osiloskop(q('.osiloskop')), P = Pemutar(gambar);
    const lompat = i => { P.jeda(); P.ke(i); }, gP = Grafik.Bingkai(q('.gP'), { judul: 'Tekanan terhadap waktu', lompat }), gT = Grafik.Bingkai(q('.gT'), { judul: 'Suhu terhadap waktu', lompat }), gE = Grafik.Bingkai(q('.gE'), { judul: 'Energi terhadap waktu', lompat });
    const KIRI = 50, KANAN = 14, kolomX = w => [KIRI, w - KIRI - KANAN];

    /* ---------- Gambar tabung dan diagram perambatan ---------- */
    const tabung = Grafik.Kanvas(q('.ml-tabung'), (c, w, h) => {
      c.clearRect(0, 0, w, h); if (!rek) return; const [x0, lw] = kolomX(w), y0 = 44, th = h - 66, f = Math.round(P.f), X = x => x0 + x * lw;
      c.imageSmoothingEnabled = true; c.drawImage(peta[layar].k, 0, f, rek.N, 1, x0, y0, lw, th);
      c.fillStyle = 'rgba(255,255,255,.5)'; const J = an.J, aca = n => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); }; for (let b = 0; b < 6; b++) for (let j = 0; j < J; j++) { const n = b * J + j, w1 = aca(n), k1 = an.jejak[f * J + j], k2 = j < J - 1 ? an.jejak[f * J + j + 1] : k1, x = k1 + (k2 - k1) * w1; if (x >= 0 && x <= 1) { c.beginPath(); c.arc(X(x), y0 + 4 + (th - 8) * aca(n + 999), 1.3, 0, 7); c.fill(); } }
      c.strokeStyle = '#8fa39c'; c.lineWidth = 4; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x0 + lw, y0 - 2); c.lineTo(x0 - 2, y0 - 2); c.lineTo(x0 - 2, y0 + th + 2); c.lineTo(x0 + lw, y0 + th + 2); c.stroke(); if (atur[id].ujung === 'tutup') { c.beginPath(); c.moveTo(x0 + lw + 2, y0 - 4); c.lineTo(x0 + lw + 2, y0 + th + 4); c.stroke(); }
      if (id === 'kejut' && f === 0) { c.strokeStyle = '#eef2ee'; c.lineWidth = 2; c.beginPath(); c.moveTo(X(0.3), y0); c.lineTo(X(0.3), y0 + th); c.stroke(); }
      c.font = '13px Archivo, sans-serif'; c.textBaseline = 'middle'; c.lineWidth = 2;
      const tanda = (x, t, putus) => { if (!(x > 0.02 && x < 0.99)) return; c.strokeStyle = '#eef2ee'; c.setLineDash(putus ? [5, 4] : []); c.beginPath(); c.moveTo(X(x), y0); c.lineTo(X(x), y0 + th); c.stroke(); c.setLineDash([]); c.fillStyle = '#eef2ee'; const kn = x > 0.8 || putus; c.textAlign = kn ? 'right' : 'left'; c.fillText(t, X(x) + (kn ? -6 : 6), y0 + th + 13); };
      if (an.h.adaKejutTampil(f)) tanda(an.xKejut[f], 'muka kejut'); if (m().reaksi && f && an.xReaksi[f] < 0.985) tanda(an.xReaksi[f], 'muka reaksi', true);
      for (const [n, x, wr] of [['A', sA, WA[0]], ['B', sB, WA[1]]]) { c.strokeStyle = wr; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), 30); c.lineTo(X(x), y0 + 8); c.stroke(); c.fillStyle = wr; c.beginPath(); c.arc(X(x), 18, 13, 0, 7); c.fill(); c.fillStyle = '#0d1211'; c.textAlign = 'center'; c.font = '700 14px Archivo, sans-serif'; c.fillText(n, X(x), 18.5); }
    });
    function gambarXT(c, w, h, o) { // dipakai layar dan laporan
      const T = o.tema, x0 = KIRI, lw = w - KIRI - KANAN, y0 = 12, th = h - 46, tm = rek.t[rek.F - 1], X = x => x0 + x * lw, Y = t => y0 + th * t / tm, sampai = o.sampai;
      c.fillStyle = T.latar; c.fillRect(0, 0, w, h); c.drawImage(o.peta, 0, 0, rek.N, sampai + 1, x0, y0, lw, th * sampai / (rek.F - 1));
      c.font = '12px Archivo, sans-serif'; c.textBaseline = 'middle'; c.lineWidth = 1; c.fillStyle = T.teks; c.strokeStyle = T.sumbu; const st = Grafik.garisSkala(0, nilai(tm, 't'), 4); c.textAlign = 'right';
      for (const v of st.h) { const y = Y(v / S().t[0]); c.fillText(Angka.d(v, st.d), x0 - 7, y); } c.strokeRect(x0, y0, lw, th); c.textAlign = 'center'; for (const x of [0, 0.25, 0.5, 0.75, 1]) c.fillText(Angka.d(x, 2), X(x), y0 + th + 12);
      c.textAlign = 'right'; c.fillText(`Posisi (${S().x[1].replace('× ', '')})`, x0 + lw, y0 + th + 27); c.textAlign = 'left'; c.fillText(`Waktu ke bawah (${S().t[1]})`, 6, y0 + th + 27);
      c.save(); c.beginPath(); c.rect(x0, y0, lw, Math.max(1, th * sampai / (rek.F - 1))); c.clip();
      const asal = id === 'kejut' ? 0.3 : m().pemicu ? 0.04 : 0; c.strokeStyle = T.tinta; c.lineWidth = 1.5; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(X(asal), Y(0)); c.lineTo(X(1), Y((1 - asal) / Gelombang.c0)); c.stroke(); c.setLineDash([]);
      if (m().reaksi) { c.beginPath(); let a = false; for (let f = 1; f <= sampai; f += 2) if (an.xReaksi[f] < 0.985) { a ? c.lineTo(X(an.xReaksi[f]), Y(rek.t[f])) : c.moveTo(X(an.xReaksi[f]), Y(rek.t[f])); a = true; } c.lineWidth = 2; c.stroke(); }
      for (const [x, wr] of [[sA, T.seri[0]], [sB, T.seri[1]]]) { c.strokeStyle = wr; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), y0); c.lineTo(X(x), y0 + th); c.stroke(); } c.restore();
      if (!o.cetak) { c.strokeStyle = T.tinta; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, Y(rek.t[sampai])); c.lineTo(x0 + lw, Y(rek.t[sampai])); c.stroke(); }
    }
    const xt = Grafik.Kanvas(q('.ml-xt'), (c, w, h) => { if (rek) gambarXT(c, w, h, { tema: Grafik.TEMA.gelap, peta: peta[layar].k, sampai: Math.round(P.f) }); });

    /* ---------- Menghitung ---------- */
    function hitung() {
      const no = ++urutan, mod = m(), at = atur[id], g = Gas1D.jalankan(mod.siapkan(at)); P.jeda(); rek = null; q('.ml-main').disabled = true; q('.ml-ringkas').textContent = 'Menghitung simulasi…'; tutupLaporan();
      const langkah = () => { if (no !== urutan) return; const t0 = performance.now(); let h; do h = g.next(); while (!h.done && performance.now() - t0 < 24); if (!h.done) return setTimeout(langkah, 0); selesai(h.value); }; langkah();
      function selesai(r) {
        const a = Gelombang.analisis(r, mod, at); a.h.adaKejutTampil = f => a.h.adaKejut2 && a.xKejut[f] === a.xKejut[f]; a.h.adaKejut2 = !!a.h.Mkejut && id !== 'deflagrasi'; an = a; rek = r;
        const buat = (n, maks, tema) => { let mn = Infinity; for (const v of r[n]) if (v < mn) mn = v; return { k: Grafik.peta(r[n], r.N, r.F, mn, maks, tema), mn, maks }; };
        peta = { p: buat('p', a.h.pMaks), T: buat('T', a.h.TMaks), cetak: buat('p', a.h.pMaks, Grafik.TEMA.terang) };
        q('.ml-ringkas').textContent = mod.ringkas; q('.ml-main').disabled = false; q('.ml-geser input').max = r.F - 1; tulisSkala(); ukur(); osi.pasang({ tMaks: nilai(r.t[r.F - 1], 't'), pMaks: nilai(a.h.pMaks, 'p'), satT: S().t[1], satP: S().p[1] }); P.muat(r.F); isiJelas();
      }
    }
    function ukur() { // membaca kedua sensor dari rekaman
      A = Gelombang.sensor(rek, sA); B = Gelombang.sensor(rek, sB); const k = (a, j) => Float32Array.from(a, v => v * S()[j][0]); data = { t: Float64Array.from(rek.t, v => v * S().t[0]), pA: k(A.p, 'p'), pB: k(B.p, 'p'), rata: k(an.rata, 'p'), TA: k(A.T, 'T'), TB: k(B.T, 'T'), lepas: k(m().reaksi ? rek.lepas : rek.masuk, 'E'), gerak: k(rek.kinetik, 'E') };
      data.rekam = Perekam({ t: data.t, kolom: [['p A', 'p', data.pA], ['p B', 'p', data.pB], ['T A', 'T', data.TA], ['T B', 'T', data.TB]].map(([nama, j, y]) => ({ nama, satuan: S()[j][1], y })) });
      const mx = (...a) => Math.max(...a.map(x => x.reduce((s, v) => Math.max(s, v), 0))); data.pM = mx(data.pA, data.pB, data.rata) * 1.08; data.TM = mx(data.TA, data.TB) * 1.08; data.EM = Math.max(mx(data.lepas, data.gerak) * 1.08, 1e-6);
      const F = rek.F, ke = t => t == null ? null : Math.min(F - 1, Math.ceil(t / rek.t[F - 1] * (F - 1))), lewat = x => { for (let f = 1; f < F; f++) if (an.xReaksi[f] >= x) return f; return null; };
      kejadian = [['Gelombang tekanan di A', ke(A.tiba)], ['Gelombang tekanan di B', ke(B.tiba)]]; if (m().reaksi) kejadian.push(['Muka reaksi di A', lewat(sA)], ['Muka reaksi di B', lewat(sB)], ['Reaksi selesai', lewat(0.985)]); if (id === 'gas') kejadian.push(['Pelepasan gas selesai', ke(atur.gas.lama / S().t[0])]);
      kejadian = kejadian.filter(k => k[1] != null).sort((a, b) => a[1] - b[1]); q('.ml-kejadian').innerHTML = kejadian.map(([n, f]) => `<button type="button" data-ke="${f}">${n}<small>${Angka.f(data.t[f])} ${S().t[1]}</small></button>`).join('');
      q('.rA').value = sA * 100; q('.rB').value = sB * 100; q('.oA').textContent = posisi(sA); q('.oB').textContent = posisi(sB);
    }
    const tulisSkala = () => { const p = peta[layar]; q('.ml-skala .s0').textContent = teks(p.mn, layar); q('.ml-skala .s1').textContent = teks(p.maks, layar) + (m().pemicu ? ' atau lebih' : ''); };

    /* ---------- Menampilkan: semua alat membaca bingkai waktu yang sama ---------- */
    let kesimpulanLama = '';
    function gambar() {
      const mb = q('.ml-main'); mb.textContent = P.main ? 'Jeda' : P.f > 0 && P.f < P.F - 1 ? 'Lanjutkan' : P.f ? 'Putar lagi' : 'Jalankan'; if (!rek) return;
      const f = Math.round(P.f), kini = data.t[f], D = data; q('.ml-geser input').value = f; q('.ml-geser input').setAttribute('aria-valuetext', `${Angka.f(kini)} ${S().t[1]}`); q('.ml-geser output').textContent = `${Angka.f(kini)} dari ${Angka.f(D.t[P.F - 1])} ${S().t[1]}`;
      const s = alatPilih === 'A' ? [D.pA, D.TA, WA[0]] : [D.pB, D.TB, WA[1]], puncak = y => { let k = 0; for (let i = 0; i <= f; i++) if (y[i] > k) k = y[i]; return k; };
      mano.baca({ nilai: s[0][f], puncak: puncak(s[0]), maks: D.pM, satuan: S().p[1], warna: s[2] }); termo.baca({ nilai: s[1][f], puncak: puncak(s[1]), maks: D.TM, satuan: S().T[1], warna: s[2], ket: S() === Gelombang.SI ? `${Angka.d(s[1][f] - 273.15, 1)} °C, tertinggi ${Angka.f(puncak(s[1]))} K` : null });
      osi.baca({ t: D.t, sampai: f, dasar: nilai(1, 'p'), dasarTeks: teks(1, 'p'), tiba: A.tiba == null ? null : A.tiba * S().t[0], tibaB: B.tiba == null ? null : B.tiba * S().t[0], saluran: [{ nama: 'A', y: D.pA, warna: WA[0] }, { nama: 'B', y: D.pB, warna: WA[1] }] });
      const g = kejadian.map(k => ({ t: D.t[k[1]] })), u = { t: D.t, sampai: f, xSatuan: S().t[1], garis: g };
      gP.isi({ ...u, y: [0, D.pM, S().p[1]], seri: [{ nama: 'Sensor A', warna: WA[0], y: D.pA }, { nama: 'Sensor B', warna: WA[1], y: D.pB }, { nama: 'Rata-rata tabung', warna: WA[2], y: D.rata }] });
      gT.isi({ ...u, y: [0, D.TM, S().T[1]], seri: [{ nama: 'Sensor A', warna: WA[0], y: D.TA }, { nama: 'Sensor B', warna: WA[1], y: D.TB }] });
      gE.isi({ ...u, y: [0, D.EM, S().E[1]], seri: energiSeri() }); tabung.segar(); xt.segar();
      el.querySelectorAll('[data-ke]').forEach(b => b.classList.toggle('lewat', +b.dataset.ke <= f)); isiTabel(f); isiTiba(f); isiBukti(f); siapLaporan();
    }
    const energiSeri = () => [...(id === 'kejut' ? [] : [{ nama: m().reaksi ? 'Dilepas reaksi' : 'Dibawa gas masuk', warna: WA[0], y: data.lepas, ke: 0 }]), { nama: 'Energi gerak gas', warna: WA[1], y: data.gerak, ke: 1 }];
    function isiTabel(f) { const k = data.rekam.kolom, s = data.rekam.sampel(tiap, f), a = s.slice(-7); q('.ml-daq table').innerHTML = `<thead><tr><th scope="col">No</th><th scope="col">t (${S().t[1]})</th>${k.map(x => `<th scope="col">${x.nama} (${x.satuan})</th>`).join('')}</tr></thead><tbody>${a.map(r => `<tr><td>${r.n}</td>${r.nilai.map(v => `<td>${Angka.f(v)}</td>`).join('')}</tr>`).join('')}</tbody>`; q('.ml-jumlah').textContent = `${s.length} sampel terekam${s.length > 7 ? ', tujuh terakhir ditampilkan' : ''}.`; }
    const bedaTiba = () => { if (A.tiba == null || B.tiba == null || Math.abs(sB - sA) < 0.04) return null; const dt = B.tiba - A.tiba, v = Math.abs((sB - sA) / dt); return { dt: Math.abs(dt), v, M: v / Gelombang.c0 }; };
    function isiTiba(f) {
      const b = bedaTiba(), siap = b && rek.t[f] >= Math.max(A.tiba, B.tiba), tajam = !!an.h.Mkejut; q('.ml-tiba').innerHTML = `<div><dt>Selisih waktu A dan B</dt><dd>${siap ? teks(b.dt, 't') : 'menunggu'}</dd></div><div><dt>Kecepatan gelombang tekanan</dt><dd>${!siap ? 'menunggu' : tajam ? teks(b.v, 'v') : 'tidak ada muka tajam'}</dd></div><div><dt>Dibanding suara</dt><dd>${!siap ? 'menunggu' : tajam ? `${Angka.d(b.M, 2)} × (${ist('mach', 'Mach')})` : 'tekanan naik bertahap'}</dd></div>`;
    }
    const NAMA = { detonasi: 'Detonasi', deflagrasi: 'Deflagrasi', kejut: 'Gelombang kejut tanpa reaksi', merata: 'Ekspansi gas biasa', tetap: 'Tidak ada perubahan berarti' };
    function bukti() { const h = an.h, k = h.bukti; return [['Tekanan naik', k.naik, `sampai ${teks(h.pMaks, 'p')}`], ['Ada reaksi yang merambat', k.reaksi, k.reaksi ? 'energi dilepas sepanjang tabung' : 'tidak ada energi reaksi'], ['Muka reaksi lebih cepat dari suara', !!k.supersonik, k.reaksi ? `Mach ${Angka.d(h.Mreaksi, 2)} terhadap gas di depannya` : 'tidak ada muka reaksi'], ['Reaksi menempel pada gelombang kejut', !!(k.menempel && k.supersonik), k.supersonik ? `jarak rata-rata ${posisi(h.jarakFront)}` : k.reaksi ? 'gelombang tekanan berlari lebih dulu' : 'tidak ada reaksi']]; }
    const selisih = b => b.hasil == null ? '–' : `${Angka.d(Math.abs(b.hasil / b.nilai - 1) * 100, 1)}%`, tampilNilai = (v, j) => v == null ? '–' : j === 'M' ? Angka.f(v) : teks(v, j);
    function isiBukti(f) {
      const s = P.tamat ? 'ya' : 'belum' + (f > 0); if (s + urutan === kesimpulanLama) return; kesimpulanLama = s + urutan; const w = q('.ml-bukti');
      if (!P.tamat) { w.innerHTML = '<p class="redup">Kesimpulan muncul setelah simulasi berjalan sampai selesai.</p>'; return; }
      w.innerHTML = `<p class="ml-hasil"><small>Hasil pengenalan pola</small><b>${NAMA[an.h.jenis]}</b></p><ul class="ml-cek">${bukti().map(([n, y, k]) => `<li><b class="${y ? 'ya' : 'tidak'}">${y ? 'Ya' : 'Tidak'}</b><span>${n}<small>${k}</small></span></li>`).join('')}</ul>
        <div class="gulir"><table><thead><tr><th scope="col">Besaran</th><th scope="col">Simulasi</th><th scope="col">Rumus</th><th scope="col">Selisih</th></tr></thead><tbody>${an.teori.map(b => `<tr><th scope="row">${b.apa}<small>${b.rumus}</small></th><td>${tampilNilai(b.hasil, b.jenis)}</td><td>${tampilNilai(b.nilai, b.jenis)}</td><td>${selisih(b)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    const SI = () => S() === Gelombang.SI;
    function isiAtur() {
      const a = atur[id]; q('.ml-atur').innerHTML = m().atur.map(([k, n, mn, mx, st, , sat]) => `<label class="geser">${n} <output>${Angka.d(a[k], st < 0.1 ? 2 : st < 1 ? 1 : 0)} ${sat}</output><input type="range" data-atur="${k}" min="${mn}" max="${mx}" step="${st}" value="${a[k]}"></label>`).join('') + `<div class="ml-ujung"><span>Ujung kanan tabung</span><div class="tab" role="group" aria-label="Ujung kanan tabung"><button type="button" data-ujung="tutup" aria-pressed="${a.ujung === 'tutup'}">Tertutup</button><button type="button" data-ujung="terbuka" aria-pressed="${a.ujung === 'terbuka'}">Terbuka</button></div></div>`;
      el.querySelectorAll('[data-model]').forEach(b => b.setAttribute('aria-pressed', b.dataset.model === id));
    }
    function isiJelas() {
      const j = PENJELASAN_GELOMBANG[id]; q('.ml-jelas').innerHTML = `<h2>${m().nama}: apa yang terjadi</h2><div class="ml-jelas2"><div><h3>Penjelasan mudah</h3><p>${j.mudah}</p><h3>Coba ini</h3><p>${j.coba}</p></div><div><h3>Penjelasan teknis</h3><p>${tertaut(j.teknis)}</p><p class="ml-label ${SI() ? 'si' : 'rel'}">${SI() ? 'Angka dihitung dari persamaan gas ideal untuk udara, bukan hasil pengukuran.' : 'Model ilustrasi dengan medium fiktif, bukan data reaksi nyata. Karena itu satuannya kelipatan keadaan awal.'}</p></div></div>
        <div class="gulir"><table class="ml-beda"><thead><tr><th scope="col">Fenomena</th><th scope="col">Yang merambat</th><th scope="col">Dibanding suara</th><th scope="col">Bentuk tekanan</th></tr></thead><tbody>${[['gas', 'Ekspansi gas', 'Tidak ada reaksi, hanya gas bertambah', 'Pesan tekanan bergerak secepat suara', 'Naik merata'], ['deflagrasi', 'Deflagrasi', 'Reaksi, lewat panas dan pencampuran', 'Muka reaksi lebih lambat', 'Naik bertahap di belakang gelombang tekanan'], ['detonasi', 'Detonasi', 'Kejut dan reaksi bersama-sama', 'Lebih cepat', 'Lonjakan tajam, lalu turun'], ['kejut', 'Gelombang kejut', 'Lompatan tekanan, tanpa reaksi', 'Lebih cepat', 'Lompatan tajam']].map(r => `<tr${r[0] === id ? ' class="ini"' : ''}><th scope="row">${r[1]}</th>${r.slice(2).map(t => `<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Laporan ---------- */
    const KELAS = () => SI() ? 'Dihitung dari persamaan' : 'Simulasi konseptual';
    function susunLaporan() {
      const h = an.h, a = atur[id], b = bedaTiba(), t = i => teks(i, 't'), F = rek.F - 1, D = data, u = { t: D.t, sampai: F, xSatuan: S().t[1] }, pxt = tema => { const k = document.createElement('canvas'); k.width = 1320; k.height = 760; const c = k.getContext('2d'); c.scale(2, 2); gambarXT(c, 660, 380, { tema, peta: tema === Grafik.TEMA.terang ? peta.cetak.k : peta.p.k, sampai: F, cetak: true }); return k; };
      const hasil = [['Tekanan awal', teks(1, 'p'), 'Ditetapkan'], ['Tekanan tertinggi di sensor A', teks(A.puncak, 'p'), KELAS()], ['Tekanan tertinggi di sensor B', teks(B.puncak, 'p'), KELAS()], ['Tekanan rata-rata di akhir', teks(h.pRata, 'p'), KELAS()], ['Suhu tertinggi di sensor A', teks(A.T.reduce((x, y) => Math.max(x, y)), 'T'), KELAS()], ['Suhu tertinggi di sensor B', teks(B.T.reduce((x, y) => Math.max(x, y)), 'T'), KELAS()], ...(b ? [['Selisih waktu tiba A dan B', t(b.dt), KELAS()]] : []), ...(b && h.Mkejut ? [['Kecepatan gelombang tekanan dari A ke B', `${teks(b.v, 'v')} (Mach ${Angka.d(b.M, 2)})`, KELAS()]] : []), ...(m().reaksi ? [['Mach muka reaksi terhadap gas di depannya', Angka.d(h.Mreaksi, 2), KELAS()], ['Energi yang dilepas', teks(h.energi, 'E'), KELAS()]] : id === 'gas' ? [['Energi yang dibawa gas masuk', teks(h.energiMasuk, 'E'), KELAS()]] : [])];
      const tafsir = { merata: 'Tekanan naik hampir bersamaan di seluruh tabung. Penambahan gas lebih lambat daripada gelombang suara yang meratakan tekanan, jadi tidak terbentuk gelombang kejut.', kejut: id === 'gas' ? 'Gas dilepas lebih cepat daripada waktu yang dibutuhkan suara untuk meratakannya, sehingga terbentuk gelombang kejut. Ini bukan detonasi karena tidak ada reaksi yang merambat.' : 'Lompatan tekanan bergerak lebih cepat daripada suara tanpa reaksi kimia. Ini gelombang kejut, bukan detonasi.', deflagrasi: 'Muka reaksi merambat lebih lambat daripada suara dan gelombang tekanan berlari di depannya. Pola ini sesuai dengan deflagrasi.', detonasi: 'Muka reaksi bergerak lebih cepat daripada suara dan menempel di belakang gelombang kejut. Kedua ciri ini bersama-sama membedakan detonasi dari deflagrasi.', tetap: 'Perubahan tekanan terlalu kecil untuk ditafsirkan.' }[h.jenis];
      const angka = ([k, n, , , st, , sat]) => [n, `${Angka.d(a[k], st < 0.1 ? 2 : st < 1 ? 1 : 0)} ${sat}`];
      return { judul: `Laporan: ${m().nama}`, anak: `Meja Tekanan & Fenomena Gelombang, Meja Unsur. Dibuat ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}.`, kaki: SI() ? 'Meja Unsur · hasil perhitungan, bukan pengukuran' : 'Meja Unsur · model ilustrasi, bukan data reaksi nyata', bagian: [
        { judul: 'Tujuan', isi: [['p', PENJELASAN_GELOMBANG[id].tujuan]] },
        { judul: 'Jenis simulasi', isi: [['p', `${m().kode}, ${m().nama}. ${m().ringkas} ${SI() ? 'Gas ideal satu dimensi dalam satuan SI.' : 'Gas ideal satu dimensi dengan medium fiktif, dalam satuan kelipatan keadaan awal.'}`]] },
        { judul: 'Kondisi awal', isi: [['tabel', ['Besaran', 'Nilai'], [...m().atur.map(angka), ['Ujung kanan tabung', a.ujung === 'tutup' ? 'Tertutup' : 'Terbuka'], ['Panjang tabung', SI() ? '1 m' : '1 L (panjang acuan)'], ...(SI() ? [['Tekanan awal', '101,325 kPa'], ['Suhu awal', '293,15 K (20 °C)'], ['Kecepatan suara awal', teks(Gelombang.c0, 'v')]] : [['Tekanan, suhu, kecepatan suara awal', 'p₀, T₀, dan c₀ (acuan, bernilai 1)']]), ['Perbandingan kalor jenis (γ)', '1,4'], ['Letak sensor A dan B', `${posisi(sA)} dan ${posisi(sB)}`]], [1.3, 1]]] },
        { judul: 'Hasil pengukuran', isi: [['tabel', ['Besaran', 'Nilai', 'Jenis nilai'], hasil, [1.5, 1.2, 1]], ['p', 'Nilai yang diukur dari percobaan nyata: tidak ada. Alat ukur di halaman ini membaca hasil perhitungan komputer.'], ['tabel', ['Dibandingkan dengan rumus', 'Simulasi', 'Rumus', 'Selisih'], an.teori.map(x => [`${x.apa}: ${x.rumus}`, tampilNilai(x.hasil, x.jenis), tampilNilai(x.nilai, x.jenis), selisih(x)]), [2.2, 1, 1, 0.7]]] },
        { judul: 'Fenomena yang teramati', isi: [['daftar', [...bukti().map(([n, y, k]) => `${n}: ${y ? 'ya' : 'tidak'} (${k}).`), ...kejadian.map(([n, f]) => `${n} pada ${Angka.f(D.t[f])} ${S().t[1]}.`)]]] },
        { judul: 'Tafsiran ilmiah', isi: [['p', `Hasil pengenalan pola: ${NAMA[h.jenis]}. ${tafsir}`]] },
        { judul: 'Grafik', isi: [['grafik', 'Tekanan terhadap waktu', { ...u, y: [0, D.pM, S().p[1]], seri: [{ nama: 'Sensor A', warna: WA[0], y: D.pA }, { nama: 'Sensor B', warna: WA[1], y: D.pB }, { nama: 'Rata-rata tabung', warna: WA[2], y: D.rata }] }], ['grafik', 'Suhu terhadap waktu', { ...u, y: [0, D.TM, S().T[1]], seri: [{ nama: 'Sensor A', warna: WA[0], y: D.TA }, { nama: 'Sensor B', warna: WA[1], y: D.TB }] }], ['grafik', 'Energi terhadap waktu', { ...u, y: [0, D.EM, S().E[1]], seri: energiSeri() }], ['peta', 'Perambatan gelombang (warna menunjukkan tekanan)', pxt(Grafik.TEMA.gelap), `Garis putus-putus menunjukkan kecepatan suara awal.${m().reaksi ? ' Garis utuh menunjukkan muka reaksi.' : ''} Garis tegak menunjukkan sensor A dan B.`, pxt(Grafik.TEMA.terang)]].map(x => x[0] === 'grafik' ? [...x, x[2].seri] : x) },
        { judul: 'Asumsi model', isi: [['daftar', ['Aliran hanya ke satu arah, sepanjang tabung.', 'Gas ideal dengan γ tetap 1,4. Pada suhu tinggi, γ gas nyata berubah.', 'Tidak ada gesekan, kekentalan, atau panas yang hilang lewat dinding.', ...(id === 'deflagrasi' ? ['Kecepatan muka reaksi ditetapkan pengguna, bukan dihitung dari kimia.'] : []), ...(id === 'detonasi' ? ['Reaksi dimulai saat suhu melewati ambang buatan dan berjalan dengan laju buatan.', 'Bagian kiri tabung diberi pemicu buatan. Bagian itu tidak ikut dihitung sebagai puncak tekanan.'] : []), ...(id === 'gas' ? ['Gas tambahan masuk pada suhu awal, merata di 8% bagian kiri tabung.'] : []), ...(id === 'kejut' ? ['Sekat hilang seketika dan suhu di kedua sisi sama.'] : [])]]] },
        { judul: 'Keterbatasan ilmiah', isi: [['daftar', [`Perhitungan memakai ${rek.N} sel, jadi muka gelombang tampak selebar beberapa sel (sekitar ${Angka.d(300 / rek.N, 1)}% panjang tabung).`, 'Selisih terhadap rumus menunjukkan galat perhitungan, bukan ketidakpastian percobaan.', ...(SI() ? ['Belum dibandingkan dengan data percobaan.'] : [...(id === 'detonasi' ? ['Tekanan di titik akhir reaksi keluar sekitar 10% di atas teori karena pemicu buatan masih sedikit mendorong gelombang di tabung sependek ini.'] : []), 'Medium ini fiktif. Hasilnya tidak mewakili zat atau campuran mana pun, dan ketidakpastiannya terhadap reaksi nyata tidak diketahui.', 'Struktur nyata seperti turbulensi dan pola sel detonasi tidak muncul dalam satu dimensi.']), 'Tidak boleh dipakai untuk merancang alat atau menilai keselamatan.']]] },
        { judul: 'Rujukan', isi: [['tautan', RUJUKAN_MODEL[id].map(k => RUJUKAN_GELOMBANG[k])]] }] };
    }
    const berkas = () => `laporan-${id}`, status = t => { q('.ml-status').textContent = t; }; let lap = null, siapLama = null;
    function tutupLaporan() { lap = null; siapLama = null; q('.ml-kertas').hidden = q('.ml-pdf').hidden = q('.ml-salin').hidden = true; q('.ml-kertas').innerHTML = ''; status(''); }
    function siapLaporan() { if (siapLama === P.tamat) return; siapLama = P.tamat; q('.ml-buat').disabled = !P.tamat; q('.ml-lap-info').textContent = P.tamat ? 'Simulasi selesai. Laporan memuat kondisi awal, hasil, grafik, asumsi, dan rujukan.' : 'Jalankan simulasi sampai selesai dulu, lalu buat laporannya.'; }
    const pesanUnduh = { ok: 'Berkas sudah disiapkan.', batal: 'Unduhan dibatalkan.', 'tidak-bisa': 'Unduhan tidak tersedia di tampilan ini. Pakai tombol salin.' };
    const salin = async (t, ya) => { try { await navigator.clipboard.writeText(t); status(ya); } catch { status('Browser menolak menyalin. Coba pilih teksnya secara manual.'); } };
    q('.ml-buat').onclick = () => { lap = susunLaporan(); q('.ml-kertas').hidden = q('.ml-pdf').hidden = q('.ml-salin').hidden = false; Laporan.keHtml(lap, q('.ml-kertas')); status('Laporan sudah dibuat.'); };
    q('.ml-pdf').onclick = async () => { status('Menyiapkan PDF…'); status(pesanUnduh[await Laporan.unduh(berkas() + '.pdf', Laporan.kePdf(lap), 'application/pdf')]); };
    q('.ml-salin').onclick = () => salin(Laporan.keTeks(lap), 'Teks laporan sudah disalin.');
    const csv = () => data.rekam.csv(tiap, Math.round(P.f), S().t[1], [`${m().kode}: ${m().nama}`, SI() ? 'Dihitung dari persamaan, bukan hasil pengukuran' : 'Simulasi konseptual dengan medium fiktif, bukan data reaksi nyata', `Sensor A di ${posisi(sA)}, sensor B di ${posisi(sB)}`]), infoCsv = t => { q('.ml-jumlah').textContent = t; };
    q('.ml-csv').onclick = async () => infoCsv(pesanUnduh[await Laporan.unduh(`data-${id}.csv`, '\ufeff' + csv(), 'text/csv')]); q('.ml-salin-csv').onclick = async () => { try { await navigator.clipboard.writeText(csv()); infoCsv('Data sudah disalin.'); } catch { infoCsv('Browser menolak menyalin.'); } };

    /* ---------- Kendali ---------- */
    let tunda; const nanti = () => { clearTimeout(tunda); tunda = setTimeout(hitung, 220); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.model && d.model !== id) { id = d.model; [sA, sB] = id === 'gas' ? [0.45, 0.75] : [0.5, 0.8]; isiAtur(); hitung(); } if (d.ujung) { atur[id].ujung = d.ujung; isiAtur(); hitung(); } if (d.ke && rek) lompat(+d.ke);
      if (d.layar) { layar = d.layar; el.querySelectorAll('[data-layar]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (rek) { tulisSkala(); gambar(); } } if (d.baca) { alatPilih = d.baca; el.querySelectorAll('[data-baca]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (rek) gambar(); } });
    q('.ml-atur').addEventListener('input', e => { const k = e.target.dataset.atur; if (!k) return; const s = m().atur.find(x => x[0] === k); atur[id][k] = +e.target.value; e.target.parentElement.querySelector('output').textContent = `${Angka.d(+e.target.value, s[4] < 0.1 ? 2 : s[4] < 1 ? 1 : 0)} ${s[6]}`; nanti(); });
    q('.ml-main').onclick = () => { if (!rek) return; if (P.main) P.jeda(); else { if (P.f === 0 || P.f >= P.F - 1) { if (id === 'detonasi' || id === 'kejut') suara.ledak(); else if (id === 'gas') suara.uap(2.5); else suara.api(3); } P.mulai(); } };
    q('.ml-ulang').onclick = () => P.ulang(); q('.ml-laju').onchange = e => P.atur(+e.target.value); q('.ml-geser input').oninput = e => lompat(+e.target.value); q('.ml-daq select').onchange = e => { tiap = +e.target.value; if (rek) isiTabel(Math.round(P.f)); };
    const pindahSensor = (n, x) => { x = Math.round(Math.max(0.05, Math.min(0.97, x)) * 100) / 100; if (n === 'A') sA = x; else sB = x; if (!rek) return; ukur(); if (lap) tutupLaporan(); gambar(); };
    q('.rA').oninput = e => pindahSensor('A', e.target.value / 100); q('.rB').oninput = e => pindahSensor('B', e.target.value / 100);
    const kt = q('.ml-tabung'), xDari = (k, e) => { const r = k.getBoundingClientRect(); return (e.clientX - r.left - KIRI) / (r.width - KIRI - KANAN); };
    kt.addEventListener('pointerdown', e => { const x = xDari(kt, e); seret = Math.abs(x - sA) <= Math.abs(x - sB) ? 'A' : 'B'; kt.setPointerCapture(e.pointerId); pindahSensor(seret, x); }); kt.addEventListener('pointermove', e => { if (seret) pindahSensor(seret, xDari(kt, e)); }); kt.addEventListener('pointerup', () => { seret = null; }); kt.addEventListener('pointercancel', () => { seret = null; });
    const kx = q('.ml-xt'), fDari = e => { const r = kx.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(1, (e.clientY - r.top - 12) / (r.height - 46))) * (P.F - 1)); };
    kx.addEventListener('pointermove', e => { if (!rek) return; const x = Math.max(0, Math.min(1, xDari(kx, e))), f = Math.min(fDari(e), Math.round(P.f)); q('.ml-baca').textContent = `${posisi(x)}, ${teks(rek.t[f], 't')}: ${teks(Gas1D.baca(rek, 'p', f, x), 'p')}, ${teks(Gas1D.baca(rek, 'T', f, x), 'T')}`; }); const petunjuk = () => { q('.ml-baca').textContent = 'Arahkan kursor ke diagram untuk membaca satu titik. Garis putus-putus adalah kecepatan suara awal.'; }; kx.addEventListener('pointerleave', petunjuk); kx.addEventListener('click', e => { if (rek) lompat(fDari(e)); }); petunjuk();
    isiAtur(); hitung();
    return { sembunyi: () => P.jeda(), uji: { P, get rek() { return rek; }, get an() { return an; }, get data() { return data; }, susunLaporan } };
  }
};
