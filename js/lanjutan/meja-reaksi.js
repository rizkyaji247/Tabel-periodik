/* MEJA REAKSI: memanaskan, memberi listrik, menyulut, menutup, mendinginkan, dan mendiamkan isi gelas. */
const MejaReaksi = LabKerja.daftar({ id: 'reaksi', nama: 'Meja reaksi', ikon: 'gelas', kerja: true, status: 'aktif', ringkas: 'Tuang, panaskan, beri listrik, atau sulut isi gelas.', istilah: ['elektrolisis', 'fermentasi'], alat: [],
  pasang(el, lab) {
    const API = { mati: [0, 0], kecil: [120, 320], sedang: [300, 700], besar: [700, 1150] }, DETAK = 0.2, CEPAT = 15; // watt, suhu tertinggi °C
    el.innerHTML = `<canvas class="lk-layar" role="img" aria-label="Gelas di atas pembakar"></canvas><p class="lk-lcd" role="status"></p>
<div class="lk-kendali"><fieldset><legend>Pembakar</legend><div class="tab">${Object.keys(API).map(k => `<button type="button" data-api="${k}" aria-pressed="${k === 'mati'}">${{ mati: 'Mati', kecil: 'Kecil', sedang: 'Sedang', besar: 'Besar' }[k]}</button>`).join('')}</div></fieldset>
<fieldset><legend>Listrik dan api</legend><div class="tab"><button type="button" class="r-listrik" aria-pressed="false">Alirkan listrik</button><button type="button" class="r-api">Percikan api</button></div></fieldset>
<fieldset><legend>Gelas</legend><div class="tab"><button type="button" class="r-tutup">Tutup gelas</button><button type="button" class="r-dingin">Dinginkan</button></div></fieldset>
<fieldset><legend>Diamkan</legend><div class="tab"><button type="button" data-jam="24">1 hari</button><button type="button" data-jam="168">1 minggu</button></div></fieldset></div>`;
    const q = s => el.querySelector(s), B = Bejana(); let api = 'mati', listrik = false, jam = null, waktu = 0, didih = 0, gE = [0, 0], warnaE = null, terakhir = null, arus = 0, diamT = 0;
    const layar = Panggung.tambah(q('canvas'), (c, w, h, dt, t) => {
      Latar.meja(c, w, h); const bw = Math.min(w * 0.5, 230), bh = Math.min(h * 0.56, 230), dasar = h - 92, k = { x: (w - bw) / 2, y: dasar - bh, w: bw, h: bh }, daya = API[api][0] / 700;
      Latar.kaki(c, k.x - 18, k.x + bw + 18, dasar + 5, h - 26); Latar.api(c, w / 2, dasar + 40, h - 24, api === 'mati' ? 0 : 0.35 + daya * 0.65, t); B.gambar(c, k, dt, t, { didih, elektroda: listrik, gelembungE: gE, warnaE });
    });
    const gambar = () => { if (layar.w && !layar.tampak) layar.gambar(layar.c, layar.w, layar.h, 0, performance.now() / 1000); };
    function lcd() { const g = lab.w, d = Kimia.titikDidih(g); q('.lk-lcd').innerHTML = `<span>Suhu <b>${Angka.d(g.T, 1)} °C</b></span><span>pH <b>${Kimia.pH(g) == null ? '–' : Angka.d(Kimia.pH(g), 1)}</b></span><span>Titik didih <b>${d ? Angka.d(d.T, 1) + ' °C' : '–'}</b></span>${listrik ? `<span>Arus <b>${Angka.d(arus, 2)} A</b></span>` : ''}${g.tutup ? `<span>Tekanan <b>${Angka.d(Kimia.tekanan(g), 0)} kPa</b></span>` : ''}`; q('.r-tutup').textContent = g.tutup ? 'Buka gelas' : 'Tutup gelas'; }
    function detak() {
      const g = lab.w, dt = DETAK * CEPAT; waktu += dt; let h = null;
      if (api !== 'mati') { const [P, maks] = API[api]; h = Kimia.panaskan(g, P * dt * Math.max(0, 1 - Math.max(0, g.T - 100) / (maks - 100)), {}, maks); if (h.tolak) { setApi('mati'); lab.selesai(h); return; } const n = (h.uap.W || 0) + (h.uap.C2H5OH || 0); didih = n > 0 ? 1 : 0; lab.alirSesi(h); if (Object.keys(h.gas).length || h.bakar.length || h.cat.length) B.picu(h); if (h.berhenti) { setApi('mati'); return; } }
      else didih = 0;
      if (listrik) { h = Kimia.listrik(g, 2 * dt * 2.5); if (h.tolak) { setListrik(false); lab.selesai(h); return; } arus = h.arus; const e = arus > 0.02 ? 30 * arus / 2 + 6 : 0; gE = [h.cat.some(c => c[0] === 'katode' && c[1] === 'H2') ? e : 0, h.cat.some(c => c[0] === 'anode' && c[1] !== 'I') ? e * 0.7 : 0]; warnaE = [[238, 244, 247], h.gas.Cl2 ? [205, 215, 80] : [238, 244, 247]]; const lg = h.cat.find(c => c[0] === 'katode' && c[1] !== 'H2' && c[1] !== 'Fe3'); if (lg) B.lapis(rgb(Zat.warnaZat(lg[1]))); lab.alirSesi(h); if (arus < 0.01) { setListrik(false, h.logam ? 'Logam menghantarkan listrik, tetapi tidak berubah menjadi zat lain. Kalau ada larutannya, baru terjadi elektrolisis.' : 'Isi gelas hampir tidak menghantarkan listrik karena tidak ada cukup ion yang bisa bergerak.'); return; } }
      if (api === 'mati') Kimia.ruang(g, dt); B.set(g); lcd(); gambar(); if (++diamT % 3 === 0 && api === 'mati' && !listrik) lab.segar(); if (api === 'mati' && !listrik && Math.abs(g.T - 25) < 0.05) hentikan(); 
    }
    const jalan = () => { if (!jam) jam = setInterval(detak, DETAK * 1000); }, hentikan = () => { clearInterval(jam); jam = null; didih = 0; };
    function setApi(k) { if (k === api) return; const dulu = api; api = k; el.querySelectorAll('[data-api]').forEach(b => b.setAttribute('aria-pressed', b.dataset.api === k)); if (k === 'mati') { didih = 0; lab.akhiriSesi(null, ` sampai ${Angka.d(lab.w.T, 0)} °C`); } else { if (dulu === 'mati') { setListrik(false); waktu = 0; lab.mulaiSesi('Memanaskan gelas'); lab.pesan('Sedang dipanaskan', 'Perhatikan suhu dan perubahan di dalam gelas.'); lab.suara.api(1.5); } } jalan(); }
    function setListrik(y, ket) { if (y === listrik) return; listrik = y; gE = [0, 0]; q('.r-listrik').setAttribute('aria-pressed', y); q('.r-listrik').textContent = y ? 'Matikan listrik' : 'Alirkan listrik'; if (y) { setApi('mati'); B.lapis(null); lab.mulaiSesi('Mengalirkan listrik'); lab.pesan('Listrik mengalir', 'Dua batang karbon dicelupkan ke gelas.'); lab.suara.listrik(1.5); jalan(); } else { lab.akhiriSesi(); B.lapis(null); if (ket) lab.pesan('Tidak terjadi elektrolisis', ket); } }
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const g = lab.w, d = b.dataset; if (Kimia.kosong(g)) { lab.pesan('Gelasnya masih kosong', 'Tuang bahan dari rak dulu.'); return; }
      if (d.api) setApi(d.api); else if (b.matches('.r-listrik')) setListrik(!listrik);
      else { setApi('mati'); setListrik(false);
        if (b.matches('.r-api')) { B.percik(); lab.suara.kilat(); const h = Kimia.percik(g); if (!h.tolak) B.picu(h); if (!h.tolak && !h.cat.length && !h.bakar.length) { lab.selesai({ ...h, masuk: null }, 'Memberi percikan api'); lab.pesan('Tidak menyala', 'Tidak ada zat yang bisa terbakar pada kondisi ini.'); } else lab.selesai(h, 'Memberi percikan api'); jalan(); }
        else if (b.matches('.r-tutup')) { g.tutup = !g.tutup; if (!g.tutup) g.g = {}; lab.pesan(g.tutup ? 'Gelas ditutup' : 'Gelas dibuka', g.tutup ? 'Gas yang terbentuk sekarang tertahan di dalam, jadi tekanannya bisa naik.' : 'Gas di dalamnya keluar ke udara.'); lab.segar(); }
        else if (b.matches('.r-dingin')) { const T0 = g.T, h = Kimia.ruang(g, 1e7); lab.selesai(h, `Mendinginkan dari ${Angka.d(T0, 0)} °C ke 25 °C`); }
        else if (d.jam) { const h = Kimia.diamkan(g, +d.jam); if (!h.tolak) B.picu(h); lab.selesai(h, `Mendiamkan ${d.jam === '24' ? '1 hari' : '1 minggu'} pada 25 °C`); } }
    });
    return {
      segar(h) { B.set(lab.w, terakhir !== lab.w); if (terakhir !== lab.w) B.lapis(null); terakhir = lab.w; if (h && h.gas && h.masuk) B.picu(h); if (Math.abs(lab.w.T - 25) > 0.3) jalan(); lcd(); gambar(); },
      tuang(r) { B.tuang(r.warna, r.sat === 'g'); }, sembunyi() { setApi('mati'); setListrik(false); hentikan(); }, uji: { detak, setApi, setListrik, B }
    };
  }
});
