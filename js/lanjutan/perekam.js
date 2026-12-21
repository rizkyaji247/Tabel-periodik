/* WAKTU DAN PEREKAM DATA: memutar rekaman simulasi dan mengambil sampel darinya. Dipakai bersama oleh semua meja. */
function Pemutar(berubah) { // satu-satunya sumber "waktu sekarang" untuk semua alat
  let F = 1, f = 0, main = false, laju = 1, lalu = 0, tamat = false; const LAMA = 12; // detik tayang pada kecepatan 1×
  const kabar = () => berubah(P);
  function putar(ms) { if (!main) return; const dt = Math.min(0.1, (ms - lalu) / 1000); lalu = ms; P.maju(dt); if (main) requestAnimationFrame(putar); }
  const P = {
    get f() { return f; }, get F() { return F; }, get main() { return main; }, get laju() { return laju; }, get tamat() { return tamat; }, LAMA,
    muat(n) { F = n; f = 0; main = false; tamat = false; kabar(); },
    mulai() { if (f >= F - 1) f = 0; if (!main) { main = true; lalu = performance.now(); requestAnimationFrame(putar); } kabar(); },
    jeda() { main = false; kabar(); }, ulang() { main = false; f = 0; kabar(); },
    ke(x) { f = Math.max(0, Math.min(F - 1, x)); if (f >= F - 1) { tamat = true; main = false; } kabar(); },
    maju(dt) { P.ke(f + dt * laju * (F - 1) / LAMA); }, atur(l) { laju = l; kabar(); }
  };
  return P;
}
function Perekam({ t, kolom }) { // kolom: [{nama, satuan, y, angka}]
  const F = t.length, barisKe = i => [t[i], ...kolom.map(k => k.y[i])];
  return {
    kolom, sampel(tiap, sampai) { const h = []; for (let i = 0; i <= sampai; i += tiap) h.push({ i, n: h.length + 1, nilai: barisKe(i) }); return h; },
    csv(tiap, sampai, satuanT, catatan) { const b = v => String(+v.toPrecision(6)); return [...catatan.map(x => '# ' + x), ['No', `Waktu (${satuanT})`, ...kolom.map(k => `${k.nama} (${k.satuan})`)].join(';'), ...this.sampel(tiap, sampai).map(s => [s.n, ...s.nilai.map(b)].join(';').replace(/\./g, ','))].join('\r\n'); }, F
  };
}
