/* LAB KERJA: rak bahan, deretan gelas, isi gelas, dan catatan yang dipakai bersama oleh semua alat.
   Setiap alat (meja) menerima objek `lab` dan mengubah gelas yang sama, sehingga hasil satu alat bisa dibawa ke alat berikutnya. */
const LabKerja = (() => {
  const { kejadian, diam, isi, sebut, GASNYA } = Cerita, MAKS = 8, q = s => el.querySelector(s), aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let el, ist, suara, gelas = [], aktif = 0, bahan = 'air', kel = 'Sehari-hari', cari = '', catatan = [], sesi = null, alat = null, no = 0, tuangTerakhir = null; const terpasang = {}, daftar = {};
  const KEL = [...new Set(Zat.RAK.map(r => r.kel))];
  const gelasBaru = nama => { const w = Kimia.baru(nama || `Gelas ${++no}`); return w; };
  const kini = () => gelas[aktif], satuan = r => ({ g: 'gram', mL: 'mL', tetes: 'tetes' }[r.sat]);
  const warnaHex = w => { if (!Kimia.basah(w) && !(w.m.C2H5OH > 0)) return null; if (w.x.susu) return 'rgb(243,240,228)'; const c = Kimia.warna(w); return c.every(x => x > 244) ? 'rgb(150,190,208)' : `rgb(${c})`; };

  /* ---------- Tampilan bersama ---------- */
  function rak() {
    const k = cari.trim().toLowerCase(), L = Zat.RAK.filter(r => k ? (r.nama + ' ' + (r.f || '') + ' ' + r.kel).toLowerCase().includes(k) : r.kel === kel);
    q('.lk-kel').hidden = !!k; q('.lk-kel').innerHTML = KEL.map(x => `<button type="button" data-kel="${x}" aria-pressed="${x === kel}">${x}</button>`).join('');
    q('.lk-daftar').innerHTML = L.map(r => `<button type="button" data-bahan="${r.id}" aria-pressed="${r.id === bahan}"><i style="background:${r.warna}"></i><b>${aman(r.nama)}</b><small>${r.f ? Zat.cetak(r.f) : ''}</small></button>`).join('') || '<p class="redup">Bahan itu tidak ada di rak. Coba nama lain atau rumus kimianya.</p>';
  }
  function pilihan() { const r = Zat.PER_RAK[bahan], step = r.sat === 'g' ? 0.5 : r.sat === 'tetes' ? 1 : r.gas ? 25 : r.maks <= 30 ? 1 : 5; q('.lk-pilih').innerHTML = `<p><b>${aman(r.nama)}</b> ${aman(r.ket)}</p><label class="geser"><span>Jumlah</span><output>${r.awal} ${satuan(r)}</output><input type="range" class="lk-jumlah" min="${step}" max="${r.maks}" step="${step}" value="${r.awal}" aria-label="Jumlah ${aman(r.nama)}"></label><button type="button" class="utama lk-tuang">Tuang ke ${aman(kini().nama)}</button>`; }
  function deret() {
    q('.lk-gelas').innerHTML = gelas.map((g, i) => { const v = Kimia.volCair(g), c = warnaHex(g), p = Object.keys(g.s).filter(f => g.s[f] * Kimia.Mz(f) > 0.01), t = Math.min(100, v / Kimia.KAP * 100); return `<button type="button" data-gelas="${i}" aria-pressed="${i === aktif}"><span class="lk-ikon" aria-hidden="true">${c || g.x.minyak ? `<i style="height:${Math.max(8, t)}%;background:${c || '#e2b83a'}"></i>` : ''}${p.length ? `<u style="background:${Zat.warnaZat(p[0])}"></u>` : ''}</span><span><b>${aman(g.nama)}</b><small>${aman(sebut(g))}</small><small>${Kimia.kosong(g) ? '' : `${Cerita.mL(Kimia.volume(g))}, ${Angka.d(g.T, 0)} °C`}</small></span></button>`; }).join('') + (gelas.length < MAKS ? '<button type="button" class="lk-baru" data-baru>+ Gelas baru</button>' : '');
  }
  function sisi() {
    const g = kini(), L = isi(g), p = Kimia.pH(g); q('.lk-nama').textContent = `Isi ${g.nama}`;
    q('.lk-isi').innerHTML = Kimia.kosong(g) ? '<p class="redup">Gelas ini masih kosong. Pilih bahan di rak, lalu tuang.</p>' : `<dl>${L.map(x => `<div><dt>${x.warna ? `<i style="background:${x.warna}"></i>` : ''}${aman(x.nama)} <small>${x.rumus}</small></dt><dd>${x.teks}</dd></div>`).join('')}</dl>`;
    q('.lk-ukur').innerHTML = Kimia.kosong(g) ? '' : `<span>Suhu <b>${Angka.d(g.T, 1)} °C</b></span><span>${ist('ph', 'pH')} <b>${p == null ? '–' : Angka.d(p, 1)}</b></span><span>Volume <b>${Cerita.mL(Kimia.volume(g))}</b></span><span>Massa <b>${Angka.d(Kimia.massa(g), 1)} g</b></span>`;
    const lain = gelas.map((x, i) => [x, i]).filter(([, i]) => i !== aktif); q('.lk-pindah').hidden = Kimia.kosong(g); const s = q('.lk-ke'), v = s.value; s.innerHTML = lain.map(([x, i]) => `<option value="${i}">${aman(x.nama)}</option>`).join('') + (gelas.length < MAKS ? '<option value="baru">Gelas baru</option>' : ''); if ([...s.options].some(o => o.value === v)) s.value = v;
  }
  const segarSemua = h => { deret(); sisi(); const b = q('.lk-tuang'); if (b) b.textContent = `Tuang ke ${kini().nama}`; if (alat && terpasang[alat]) terpasang[alat].segar(h); };

  /* ---------- Menampilkan dan mencatat yang terjadi ---------- */
  function tampilKejadian(L, h) {
    const beda = h && Math.abs(h.dT) > 0.4 && h.masuk ? `<p class="lk-suhu">Suhu ${h.dT > 0 ? 'naik' : 'turun'} ${Angka.d(Math.abs(h.dT), 1)} °C karena ${ist(h.dT > 0 ? 'eksoterm' : 'endoterm', h.dT > 0 ? 'panas dilepas' : 'panas diserap')}.</p>` : '';
    q('.lk-hasil').innerHTML = L.map(x => `<article${x.kecil ? ' class="kecil-k"' : ''}><h3>${aman(x.judul)}</h3>${x.pers ? `<p class="lk-pers">${aman(x.pers)}</p>` : ''}<p>${aman(x.ket)}${x.k ? ` ${ist(x.k, 'Apa artinya?')}` : ''}</p></article>`).join('') + beda;
  }
  function tulis(aksi, L, h, namaAlat) { const g = kini(); catatan.push({ no: catatan.length + 1, gelas: g.nama, alat: namaAlat, aksi, hasil: L.map(x => x.judul), pers: L.filter(x => x.pers).map(x => x.pers), T: g.T, pH: Kimia.pH(g) }); if (catatan.length > 200) catatan.shift(); catat(); }
  function catat() { q('.lk-log').innerHTML = catatan.length ? `<table><thead><tr><th scope="col">No</th><th scope="col">Gelas</th><th scope="col">Yang dilakukan</th><th scope="col">Hasil</th><th scope="col">Suhu</th><th scope="col">pH</th></tr></thead><tbody>${[...catatan].reverse().slice(0, 40).map(c => `<tr><td>${c.no}</td><td>${aman(c.gelas)}</td><td>${aman(c.aksi)}</td><td>${aman(c.hasil.join('. ') || '–')}</td><td>${Angka.d(c.T, 1)} °C</td><td>${c.pH == null ? '–' : Angka.d(c.pH, 1)}</td></tr>`).join('')}</tbody></table>` : '<p class="redup">Belum ada catatan. Setiap langkah akan tercatat di sini.</p>'; q('.lk-buat').disabled = !catatan.length; }
  function bunyi(h, L) { if (h.nyala) suara.api(3); else if (Object.keys(h.gas).some(f => f !== 'H2O' && h.gas[f] > 5e-5)) suara.gelembung(2.4); else if (L.some(x => x.pers)) suara.berhasil(); }

  const lab = {
    get w() { return kini(); }, get gelas() { return gelas; }, get aktif() { return aktif; }, get bahan() { return bahan; }, get jumlah() { const e = q('.lk-jumlah'); return e ? +e.value : 0; }, aman, get ist() { return ist; }, get suara() { return suara; },
    /* satu tindakan selesai: tampilkan, catat, dan segarkan. Mengembalikan true bila boleh dijalankan. */
    selesai(h, aksi, namaAlat = daftar[alat].nama) {
      if (h.tolak) { q('.lk-hasil').innerHTML = `<article class="${h.bahaya ? 'awas' : 'kecil-k'}"><h3>${h.bahaya ? 'Tidak dijalankan' : 'Belum bisa'}</h3><p>${aman(h.tolak)}</p></article>`; suara.diam(); return false; }
      let L = kejadian(h); for (const b of h.bakar || []) if (b.tolak) L.push({ judul: 'Tidak dijalankan', ket: tolakBakar(b.tolak), kecil: 1 }); const ada = L.some(x => !x.kecil); if (!L.length) L = [diam(h)];
      tampilKejadian(L, h); tulis(aksi, L, h, namaAlat); if (ada) bunyi(h, L); segarSemua(h); return true;
    },
    /* tindakan yang berjalan terus (memanaskan, listrik): hanya kejadian baru yang ditambahkan ke catatan yang sama */
    mulaiSesi(aksi, namaAlat) { sesi = { judul: new Set(), L: [], baris: null, aksi, namaAlat: namaAlat || daftar[alat].nama }; },
    alirSesi(h) {
      if (!sesi) return; const baru = kejadian(h).filter(x => !sesi.judul.has(x.judul)); for (const b of h.bakar || []) if (b.tolak && !sesi.judul.has('Tidak dijalankan')) baru.push({ judul: 'Tidak dijalankan', ket: tolakBakar(b.tolak), kecil: 1 });
      if (h.berhenti) baru.push({ judul: 'Pemanasan dihentikan', ket: h.berhenti }); baru.forEach(x => { sesi.judul.add(x.judul); sesi.L.unshift(x); }); if (baru.length) { tampilKejadian(sesi.L, null); if (baru.some(x => x.pers)) bunyi(h, baru); }
      deret(); sisi(); return baru;
    },
    akhiriSesi(bawaan, tambahan) { if (!sesi) return; const s = sesi; sesi = null; tulis(s.aksi + (tambahan || ''), s.L.length ? [...s.L].reverse() : [{ judul: bawaan || 'Tidak ada zat baru' }], null, s.namaAlat); if (!s.L.length) tampilKejadian([{ judul: 'Tidak terjadi reaksi', ket: 'Isinya hanya berubah suhu atau menguap. Tidak ada zat baru yang terbentuk.' }]); segarSemua(); },
    catat(aksi, judul) { tulis(aksi, [{ judul }], null, daftar[alat].nama); },
    pesan(judul, ket, awas) { q('.lk-hasil').innerHTML = `<article class="${awas ? 'awas' : 'kecil-k'}"><h3>${judul}</h3><p>${ket}</p></article>`; },
    tambah(w, nama) { if (gelas.length >= MAKS) { const i = gelas.findIndex((g, i) => i !== aktif && Kimia.kosong(g)); if (i < 0) return null; if (nama) w.nama = namaUnik(nama, i); else w.nama = gelas[i].nama; gelas[i] = w; } else { w.nama = nama ? namaUnik(nama) : `Gelas ${++no}`; gelas.push(w); } deret(); sisi(); return w; },
    tempat() { return gelas.length < MAKS || gelas.some((g, i) => i !== aktif && Kimia.kosong(g)); },
    pilih(i) { berhentiAlat(); aktif = i; segarSemua(); },
    pilihanGelas(kecuali = -1, kosongJuga = true) { return gelas.map((g, i) => i === kecuali || (!kosongJuga && Kimia.kosong(g)) ? '' : `<option value="${i}">${aman(g.nama)}: ${aman(sebut(g))}</option>`).join(''); },
    tuangBahan(id, n) { const r = Zat.PER_RAK[id]; const h = Kimia.tuang(kini(), id, n); if (!h.tolak) suara.masuk(r.gas ? 'gas' : r.sat === 'g' ? 'serbuk' : 'cair'); const ok = lab.selesai(h, `Menuang ${Angka.d(n, n % 1 ? 1 : 0)} ${satuan(r)} ${Cerita.kecil(r.nama)}`, 'Rak bahan'); if (ok && terpasang[alat].tuang) terpasang[alat].tuang(r, h); return ok ? h : null; },
    segar: segarSemua, catatan
  };
  function tolakBakar(r) { return `Pada kondisi ini akan terbentuk ${Cerita.kecil(r.hasil || 'zat baru')}. Reaksinya bisa menghasilkan api hebat, ledakan, atau gas beracun, jadi tidak dijalankan di meja ini.`; }
  function namaUnik(n, kecuali = -1) { let a = n, i = 2; while (gelas.some((g, k) => k !== kecuali && g.nama === a)) a = `${n} ${i++}`; return a; }
  const berhentiAlat = () => { for (const k in terpasang) terpasang[k].sembunyi(); };

  /* ---------- Laporan ---------- */
  function susun() {
    const pakai = gelas.filter(g => !Kimia.kosong(g)), tambahan = Object.values(terpasang).flatMap(m => m.laporan ? m.laporan() || [] : []);
    return { judul: 'Laporan percobaan', anak: `Lab lanjutan, Meja Unsur. Dibuat ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}.`, kaki: 'Meja Unsur · hasil perhitungan, bukan pengukuran', bagian: [
      { judul: 'Langkah dan hasil', isi: [['tabel', ['No', 'Gelas', 'Yang dilakukan', 'Hasil', 'Suhu', 'pH'], catatan.map(c => [String(c.no), c.gelas, `${c.aksi} (${c.alat})`, c.hasil.join('. ') || '–', Angka.d(c.T, 1) + ' °C', c.pH == null ? '–' : Angka.d(c.pH, 1)]), [0.4, 0.9, 2, 2.2, 0.8, 0.5]]] },
      { judul: 'Persamaan reaksi', isi: [['daftar', [...new Set(catatan.flatMap(c => c.pers))].length ? [...new Set(catatan.flatMap(c => c.pers))] : ['Tidak ada reaksi kimia selama percobaan ini.']]] },
      { judul: 'Isi gelas di akhir', isi: pakai.length ? pakai.map(g => ['tabel', [g.nama, 'Jumlah'], isi(g).map(x => [`${x.nama}${x.rumus ? ` (${x.rumus})` : ''}`, x.teks]), [2, 1]]) : [['p', 'Semua gelas kosong.']] },
      ...tambahan,
      { judul: 'Jenis nilai', isi: [['daftar', ['Diukur dari percobaan nyata: tidak ada.', 'Dihitung: suhu, pH, massa, volume, kadar, endapan, gas, dan titik didih.', 'Dari literatur: tetapan asam, kelarutan, panas pembentukan, titik didih, dan panjang gelombang.', 'Digambarkan saja: bentuk gelembung, api, dan butiran.']]] },
      { judul: 'Penyederhanaan', isi: [['daftar', PENYEDERHANAAN]] },
      { judul: 'Sumber data', isi: [['tautan', SUMBER_LAB]] }] };
  }
  const PENYEDERHANAAN = ['Reaksi dalam larutan dianggap langsung selesai. Di dunia nyata sebagian berjalan pelan, misalnya karat dalam cuka.', 'Interaksi antar-ion diabaikan, jadi pH larutan pekat bisa meleset beberapa persepuluh.', 'Bahan dapur seperti cuka, susu, dan lemon dihitung dari zat utamanya saja.', 'Kelarutan beberapa garam yang jarang dipakai memakai angka perkiraan dan diberi keterangan.', 'Bentuk pita serapan warna diperkirakan dari letak puncaknya.', 'Untuk unsur yang datanya belum lengkap, meja ini menulis "Belum bisa dipastikan" dan tidak menebak hasilnya.', 'Waktu dipercepat sekitar 15 kali saat memanaskan.'];
  const SUMBER_LAB = [['Tabel kelarutan (Wikipedia)', 'https://en.wikipedia.org/wiki/Solubility_table'], ['Panas pembentukan standar (Wikipedia)', 'https://en.wikipedia.org/wiki/Standard_enthalpy_of_formation'], ['Potensial elektrode standar (Wikipedia)', 'https://en.wikipedia.org/wiki/Standard_electrode_potential_(data_page)'], ['Azeotrop (Wikipedia)', 'https://en.wikipedia.org/wiki/Azeotrope'], ['Indikator pH (Wikipedia)', 'https://en.wikipedia.org/wiki/PH_indicator'], ['Data senyawa (PubChem)', 'https://pubchem.ncbi.nlm.nih.gov/'], ['Garis spektrum atom (NIST)', 'https://www.nist.gov/pml/atomic-spectra-database']];

  function pasang(wadah, bantu) {
    el = wadah; ist = bantu.ist; suara = bantu.suara; for (let i = 0; i < 3; i++) gelas.push(gelasBaru());
    el.innerHTML = `<div class="lk-atas"><div class="lk-gelas" role="group" aria-label="Gelas yang dipakai"></div></div>
<div class="lk"><aside class="lk-rak"><header><h2>Rak bahan</h2><button type="button" class="lk-tutup-rak">Tutup</button></header><input type="search" class="lk-cari" placeholder="Cari bahan atau rumus" aria-label="Cari bahan"><div class="lk-kel tab" role="group" aria-label="Kelompok bahan"></div><div class="lk-daftar"></div><div class="lk-pilih"></div></aside>
<div class="lk-tengah"><header class="lm-judul"><h2 class="lk-alat"></h2><p class="lk-ringkas"></p><p class="lk-istilah"></p></header><div class="lk-meja"></div></div>
<aside class="lk-sisi"><section><h2>Yang terjadi</h2><div class="lk-hasil" role="status"><p class="redup">Tuang bahan ke gelas untuk memulai.</p></div></section><section><h2 class="lk-nama"></h2><div class="lk-ukur"></div><div class="lk-isi"></div><div class="lk-pindah"><label>Pindahkan <select class="lk-bagian"><option value="1">semua</option><option value="0.5">setengah</option><option value="0.25">seperempat</option></select></label><label>ke <select class="lk-ke"></select></label><button type="button" class="lk-kirim">Tuang</button><button type="button" class="lk-buang">Kosongkan gelas</button></div></section></aside></div>
<button type="button" class="utama lk-buka-rak">Ambil bahan</button>
<section class="ml-laporan"><header class="lm-judul"><h2>Catatan percobaan</h2><p>Terisi otomatis.</p></header><div class="lk-log gulir"></div><div class="tab ml-hk"><button type="button" class="lk-buat">Buat laporan</button><button type="button" class="lk-pdf" hidden>Unduh PDF</button><button type="button" class="lk-salin" hidden>Salin teks</button></div><p class="ml-status" role="status"></p><div class="ml-kertas" hidden></div></section>
<details class="lk-catat"><summary>Seberapa akurat meja ini?</summary><p>Semua angka dihitung dari tetapan yang diambil dari sumber ilmiah, bukan hasil pengukuran. Yang disederhanakan:</p><ul>${PENYEDERHANAAN.map(x => `<li>${x}</li>`).join('')}</ul></details>`;
    rak(); pilihan(); deret(); sisi(); catat();
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.kel) { kel = d.kel; rak(); q('.lk-daftar').scrollTop = 0; } else if (d.bahan) { bahan = d.bahan; el.querySelectorAll('[data-bahan]').forEach(x => x.setAttribute('aria-pressed', x === b)); pilihan(); }
      else if (d.gelas) lab.pilih(+d.gelas); else if ('baru' in d) { gelas.push(gelasBaru()); lab.pilih(gelas.length - 1); }
      else if (b.matches('.lk-tuang')) { const n = lab.jumlah; if (terpasang[alat].terima) { if (terpasang[alat].terima(bahan, n)) { tutupRak(); return; } } lab.tuangBahan(bahan, n); tutupRak(); }
      else if (b.matches('.lk-kirim')) pindahkan(); else if (b.matches('.lk-buang')) { berhentiAlat(); const n = kini().nama; gelas[aktif] = Object.assign(Kimia.baru(n)); tulis('Mengosongkan gelas', [{ judul: 'Gelas kosong' }], null, 'Meja'); lab.pesan('Gelas dikosongkan', 'Gelas sudah dibilas dan siap dipakai lagi.'); segarSemua(); }
      else if (b.matches('.lk-buka-rak')) { q('.lk-rak').classList.add('buka'); q('.lk-cari').focus({ preventScroll: true }); } else if (b.matches('.lk-tutup-rak')) tutupRak();
    });
    q('.lk-cari').addEventListener('input', e => { cari = e.target.value; rak(); }); q('.lk-pilih').addEventListener('input', e => { if (e.target.matches('.lk-jumlah')) q('.lk-pilih output').textContent = `${Angka.d(+e.target.value, +e.target.value % 1 ? 1 : 0)} ${satuan(Zat.PER_RAK[bahan])}`; });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') tutupRak(); });
    const st = t => { q('.ml-status').textContent = t; }, pesan = { ok: 'Berkas sudah disiapkan.', batal: 'Unduhan dibatalkan.', 'tidak-bisa': 'Unduhan tidak tersedia di tampilan ini. Pakai tombol salin.' }; let lap;
    q('.lk-buat').onclick = () => { lap = susun(); q('.ml-kertas').hidden = q('.lk-pdf').hidden = q('.lk-salin').hidden = false; Laporan.keHtml(lap, q('.ml-kertas')); st('Laporan sudah dibuat.'); };
    q('.lk-pdf').onclick = async () => { st('Menyiapkan PDF…'); st(pesan[await Laporan.unduh('laporan-percobaan.pdf', Laporan.kePdf(lap), 'application/pdf')]); };
    q('.lk-salin').onclick = async () => { try { await navigator.clipboard.writeText(Laporan.keTeks(lap)); st('Teks laporan sudah disalin.'); } catch { st('Browser menolak menyalin. Coba pilih teksnya secara manual.'); } };
  }
  const tutupRak = () => q('.lk-rak').classList.remove('buka');
  function pindahkan() {
    const fr = +q('.lk-bagian').value, ke = q('.lk-ke').value; berhentiAlat(); const asal = kini(); let i = +ke; if (ke === 'baru') { gelas.push(gelasBaru()); i = gelas.length - 1; }
    const tuju = gelas[i], h = Kimia.campurkan(tuju, asal, fr); if (h.tolak) { if (ke === 'baru') gelas.pop(); lab.selesai(h); return; } aktif = i; suara.masuk('cair'); lab.selesai(h, `Menuang ${fr === 1 ? 'seluruh' : fr === 0.5 ? 'setengah' : 'seperempat'} isi ${asal.nama} ke ${tuju.nama}`, 'Meja');
  }
  return {
    daftar(m) { daftar[m.id] = m; return m; }, ambil: id => daftar[id], get lab() { return lab; }, susun,
    buka(wadah, id, bantu) {
      if (!el) pasang(wadah, bantu); berhentiAlat(); alat = id; const m = daftar[id]; q('.lk-alat').textContent = m.nama; q('.lk-ringkas').textContent = m.ringkas; q('.lk-istilah').innerHTML = (m.istilah || []).map(k => ist(k)).join(' ');
      el.querySelectorAll('.lk-meja>div').forEach(d => { d.hidden = d.dataset.alat !== id; }); if (!terpasang[id]) { const d = document.createElement('div'); d.dataset.alat = id; q('.lk-meja').append(d); terpasang[id] = m.pasang(d, lab); } segarSemua();
    },
    sembunyi() { if (el) { berhentiAlat(); tutupRak(); } }, terpasang
  };
})();
