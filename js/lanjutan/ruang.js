/* RUANG LAB LANJUTAN: daftar meja kerja. Menambah meja baru cukup menambah satu objek di daftar ini
   dengan status 'aktif' dan fungsi pasang(el, bantuan) yang mengembalikan { sembunyi() }. */
const RuangLanjutan = (() => {
  /* Meja dengan kerja:true berbagi rak bahan, gelas, dan catatan yang sama (lihat lab-kerja.js). Meja gelombang sengaja terpisah dan tidak menerima bahan. */
  const MEJA = [
    ...['reaksi', 'titrasi', 'kalorimetri', 'distilasi', 'spektroskopi', 'mikroskop'].map(LabKerja.ambil),
    MejaGelombang,
    { id: 'riset', nama: 'Meja kosong', status: 'cadangan', ikon: 'kosong', ringkas: 'Sengaja dikosongkan untuk ide berikutnya.', alat: [] }
  ].filter(Boolean);
  const IKON = { gelas: 'M10 6h20M12 6v24a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4V6M12 19h16M17 25h.1M22 28h.1', gelombang: 'M3 20h7l4-14 6 22 4-12h13', buret: 'M18 3v16M22 3v16M18 19l2 4 2-4M20 25v3M14 34l4-6h4l4 6zM16 8h8', kalori: 'M10 12h20v22H10zM14 12V8h12v4M20 5v20M17 25h6', labu: 'M12 6v10a9 9 0 1 0 8 0V6M20 10l14 12v8M10 6h12', spektrum: 'M4 20h10l6-8 6 16zM26 15l10-5M27 19l9-1M28 23l8 4', mikroskop: 'M16 6l8 14M13 8l6-4 8 14-6 4zM27 14a12 12 0 0 1-4 18M10 33h22M14 26h10', kosong: 'M6 22h28M9 22v12M31 22v12' };
  let el = null, bantu = null, kini = null; const terpasang = {};
  const diam = () => { LabKerja.sembunyi(); if (kini && terpasang[kini]) terpasang[kini].sembunyi(); };
  function pilih(id) {
    diam(); kini = id; el.querySelectorAll('[data-meja]').forEach(b => b.setAttribute('aria-pressed', b.dataset.meja === id)); el.querySelectorAll('.lm-ruang').forEach(r => { r.hidden = r.dataset.ruang !== (MEJA.find(x => x.id === id).kerja ? 'kerja' : id); });
    if (MEJA.find(x => x.id === id).kerja) { LabKerja.buka(el.querySelector('[data-ruang="kerja"]'), id, bantu); return; }
    const m = MEJA.find(x => x.id === id), r = el.querySelector(`[data-ruang="${id}"]`); if (r.childElementCount) return;
    if (m.status === 'aktif') { r.innerHTML = `<header class="lm-judul"><h2>Tekanan & fenomena gelombang</h2><p>Model abstrak tanpa nama zat atau takaran, terpisah dari Lab campuran.</p></header><div></div>`; terpasang[id] = m.pasang(r.lastElementChild, bantu); }
    else r.innerHTML = `<div class="lm-kosong"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${IKON[m.ikon]}"/></svg><div><h2>${m.nama}</h2><p>${m.ringkas}</p>${m.alat.length ? `<h3>Alat yang direncanakan</h3><ul>${m.alat.map(a => `<li>${a}</li>`).join('')}</ul><p class="lm-segera">Segera hadir. Meja ini belum bisa dipakai.</p>` : '<p class="lm-segera">Belum ada rencana isi.</p>'}</div></div>`;
  }
  return {
    MEJA, terpasang,
    buka(wadah, bantuan) { if (el) return; el = wadah; bantu = bantuan; el.innerHTML = `<div class="lm-denah" role="group" aria-label="Pilih meja kerja">${MEJA.map(m => `<button type="button" data-meja="${m.id}" class="${m.status}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${IKON[m.ikon]}"/></svg><b>${m.nama}</b>${m.status === 'cadangan' ? '<small>Cadangan</small>' : ''}</button>`).join('')}</div><div class="lm-ruang" data-ruang="kerja" hidden></div>${MEJA.filter(m => !m.kerja).map(m => `<div class="lm-ruang" data-ruang="${m.id}" hidden></div>`).join('')}`; el.querySelector('.lm-denah').addEventListener('click', e => { const b = e.target.closest('[data-meja]'); if (b) pilih(b.dataset.meja); }); pilih(MEJA[0].id); },
    sembunyi: diam
  };
})();
