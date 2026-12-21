/* CERITA: mengubah hasil hitungan mesin kimia menjadi kalimat, persamaan, dan daftar isi gelas. */
const Cerita = (() => {
  const { KATION, ANION, PADAT, LOGAM, namaZat, cetak } = Zat, kecil = s => s.charAt(0).toLowerCase() + s.slice(1);
  const gr = n => n >= 1 ? Angka.d(n, 2) + ' g' : n >= 0.001 ? Angka.d(n * 1000, 0) + ' mg' : 'kurang dari 1 mg', mL = n => n >= 1000 ? Angka.d(n / 1000, 2) + ' L' : Angka.d(n, n < 10 ? 1 : 0) + ' mL';
  const kf = n => n === 1 ? '' : String(n), fpb = (a, b) => b ? fpb(b, a % b) : a, VGAS = 24465;
  const GASNYA = { H2: 'gas hidrogen', O2: 'gas oksigen', CO2: 'gas karbon dioksida', Cl2: 'gas klorin', Br2: 'uap bromin', NH3: 'gas amonia', SO3: 'gas belerang trioksida', H2O: 'uap air', HCl: 'gas hidrogen klorida', N2: 'gas nitrogen' };
  const lambang = k => k === 'OH' ? 'OH⁻' : k === 'NH4' ? 'NH₄⁺' : k === 'HCO3' ? 'HCO₃⁻' : k === 'H3Cit' ? 'C₆H₈O₇' : (KATION[k] ? KATION[k][3] : ANION[k][4]);
  const persEndap = f => { const p = PADAT[f]; return Object.entries(p.q).map(([k, n]) => kf(n) + lambang(k)).join(' + ') + ' → ' + cetak(f); };
  const mg = (f, n) => n * Kimia.Mz(f);

  function redoks([jenis, k, ion, o, hasil, x, z, ne]) { // logam mendesak ion logam lain
    const g = fpb(z, ne), a = ne / g, b = z / g, akhir = hasil ? kf(b) + hasil : kf(b) + 'Fe²⁺';
    return { judul: hasil ? `${namaZat(hasil)} terbentuk dari larutannya` : 'Besi(III) berubah menjadi besi(II)', pers: `${kf(a)}${k} + ${kf(b)}${KATION[o][3]} → ${kf(a)}${KATION[ion][3]} + ${akhir}`, ket: hasil ? `${namaZat(k)} lebih mudah melepas elektron daripada ${kecil(namaZat(hasil))}. Elektronnya pindah ke ion ${kecil(namaZat(hasil))}, sehingga ${kecil(namaZat(hasil))} menjadi padat dan ${kecil(namaZat(k))} larut.` : `${namaZat(k)} memberikan elektron kepada ion besi(III).`, k: 'oksidasiR' };
  }
  const CAT = {
    desak: redoks,
    asam: ([, k, ion, x, z]) => ({ judul: `${namaZat(k)} bereaksi dengan asam`, pers: z === 2 ? `${k} + 2H⁺ → ${KATION[ion][3]} + H₂` : `2${k} + ${2 * z}H⁺ → 2${KATION[ion][3]} + ${kf(z)}H₂`, ket: 'Logam memberikan elektron kepada ion hidrogen dari asam. Hidrogennya keluar sebagai gelembung.', k: 'asam' }),
    air: ([, k, ion, x, z]) => ({ judul: `${namaZat(k)} bereaksi dengan air`, pers: z === 2 ? `${k} + 2H₂O → ${KATION[ion][3]} + 2OH⁻ + H₂` : `2${k} + 2H₂O → 2${KATION[ion][3]} + 2OH⁻ + H₂`, ket: 'Logam ini cukup kuat mengambil tempat hidrogen dari air. Larutannya menjadi basa.', k: 'basa' }),
    basa: ([, k]) => ({ judul: `${namaZat(k)} larut dalam basa kuat`, pers: k === 'Al' ? '2Al + 2OH⁻ + 6H₂O → 2Al(OH)₄⁻ + 3H₂' : 'Zn + 2OH⁻ + 2H₂O → Zn(OH)₄²⁻ + H₂', ket: 'Basa kuat melarutkan lapisan pelindung di permukaan logam, lalu logamnya ikut bereaksi.', k: 'basa' }),
    pasif: () => ({ judul: 'Aluminium tertahan lapisan oksidanya', ket: 'Permukaan aluminium tertutup oksida tipis yang rapat. Tanpa ion klorida, asam, atau basa kuat, lapisan itu sulit ditembus.', k: 'oksidasiR', kecil: 1 }),
    iodin: () => ({ judul: 'Iodin terbentuk', pers: '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂', ket: 'Ion besi(III) mengambil elektron dari ion iodida.', k: 'oksidasiR' }),
    oksidasiBesi: () => ({ judul: 'Besi(II) teroksidasi', pers: '2Fe²⁺ + H₂O₂ + 2H⁺ → 2Fe³⁺ + 2H₂O', ket: 'Hidrogen peroksida mengambil elektron dari ion besi(II).', k: 'oksidasiR' }),
    peroksida: ([, , p]) => ({ judul: 'Hidrogen peroksida terurai', pers: '2H₂O₂ → 2H₂O + O₂', ket: `Penguraian ini dipercepat oleh ${p}.`, k: 'katalis' }),
    dadih: () => ({ judul: 'Susu menggumpal', ket: 'Pada pH di bawah sekitar 4,6, protein kasein kehilangan gaya tolaknya dan saling menempel menjadi gumpalan.', k: 'asam' }),
    urai: ([, f, ke]) => { const a = Object.entries(ke), m = [1, 2, 4].find(m => a.every(([, n]) => Math.abs(n * m - Math.round(n * m)) < 1e-9)) || 1; return { judul: `${namaZat(f)} terurai karena panas`, pers: `${kf(m)}${cetak(f)} → ${a.map(([p, n]) => kf(Math.round(n * m)) + cetak(p)).join(' + ')}`, ket: `Peruraian ini mulai pada sekitar ${Angka.d(Zat.URAI[f][0], 0)} °C.`, k: 'endoterm' }; },
    kering: () => ({ judul: 'Airnya habis', ket: 'Zat yang tidak ikut menguap tertinggal di dasar gelas.', k: 'didih' }),
    alkohol: () => ({ judul: 'Alkohol terbakar', pers: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O', ket: 'Uap alkohol terbakar dengan api biru yang hampir tidak terlihat. Api padam saat kadar alkoholnya terlalu rendah.', k: 'pembakaran' }),
    encer: ([, f]) => ({ judul: 'Tidak menyala', ket: `Kadar alkoholnya hanya sekitar ${Angka.d(f * 100, 0)}% menurut volume. Uapnya terlalu sedikit untuk terbakar pada suhu ini.`, k: 'pembakaran', kecil: 1 }),
    tertutup: () => ({ judul: 'Tidak dinyalakan', ket: 'Uap alkohol di gelas tertutup bisa meletup. Buka tutupnya dulu.', kecil: 1 }),
    ragi: () => ({ judul: 'Ragi mengubah gula menjadi alkohol', pers: 'C₁₂H₂₂O₁₁ + H₂O → 4C₂H₅OH + 4CO₂', ket: 'Proses ini disebut fermentasi. Ragi memakai enzim, dan gelembungnya adalah karbon dioksida.', k: 'enzim' }),
    ragiMati: () => ({ judul: 'Ragi berhenti bekerja', ket: 'Kadar alkoholnya sudah sekitar 14%, batas yang bisa ditahan ragi. Untuk membuatnya lebih pekat, larutan ini perlu didistilasi.', k: 'enzim', kecil: 1 }),
    karat: () => ({ judul: 'Besi berkarat', pers: '4Fe + 3O₂ + 2H₂O → 4FeO(OH)', ket: 'Besi bereaksi pelan dengan oksigen dan air. Garam membuatnya lebih cepat.', k: 'oksidasiR' }),
    karatTahan: () => ({ judul: 'Besi tidak berkarat', ket: 'Dalam larutan yang sangat basa, permukaan besi tertutup lapisan pelindung.', kecil: 1 }),
    kusam: () => ({ judul: 'Perak menjadi kusam', pers: '2Ag + S → Ag₂S', ket: 'Belerang membentuk lapisan hitam di permukaan perak.' }),
    katode: ([, k]) => k === 'H2' ? { judul: 'Hidrogen di kutub negatif', pers: '2H₂O + 2e⁻ → H₂ + 2OH⁻', ket: 'Air menerima elektron di elektrode ini.', k: 'elektrolisis' } : { judul: k === 'Fe3' ? 'Besi(III) menerima elektron' : `${namaZat(k)} menempel di kutub negatif`, pers: k === 'Fe3' ? 'Fe³⁺ + e⁻ → Fe²⁺' : `${KATION[k][3]} + ${kf(KATION[k][0])}e⁻ → ${k}`, ket: 'Ion bermuatan positif tertarik ke kutub negatif dan menerima elektron di sana.', k: 'elektrolisis' },
    anode: ([, k]) => k === 'O2' ? { judul: 'Oksigen di kutub positif', pers: '2H₂O → O₂ + 4H⁺ + 4e⁻', ket: 'Air melepas elektron di elektrode ini.', k: 'elektrolisis' } : { judul: { Cl: 'Klorin', Br: 'Bromin', I: 'Iodin' }[k] + ' di kutub positif', pers: `2${lambang(k)} → ${k}₂ + 2e⁻`, ket: k === 'Cl' ? 'Klorin beracun. Di dunia nyata percobaan ini hanya dilakukan di lemari asam.' : 'Ion ini melepas elektron lebih mudah daripada air.', k: 'elektrolisis' }
  };
  const JENIS_PADAT = f => !!(PADAT[f] && PADAT[f].sukar);

  /* h = catatan perubahan dari mesin -> daftar kejadian [{judul, pers, ket, k, kecil}] */
  function kejadian(h, aksi) {
    const L = [], ada = new Set(), taruh = o => { if (o && !ada.has(o.judul)) { ada.add(o.judul); L.push(o); } }, w = h.akhir, dari = new Set();
    for (const c of h.cat) { if (c[0] === 'desak' && c[4]) dari.add(c[4]); if (c[0] === 'urai') Object.keys(c[2]).forEach(f => dari.add(f)); if (c[0] === 'karat') dari.add('FeO(OH)'); if (c[0] === 'katode') dari.add(c[1]); }
    const setara = b => { const z = Kimia.muatan(b); return [Math.max(0, -z), Math.max(0, z) + (b.NH3 || 0)]; }, [a0, b0] = setara(h.awal.b), [a1, b1] = h.masuk ? setara(h.masuk.b) : [0, 0], asamBasa = h.masuk && Math.max(Math.min(a0, b1), Math.min(a1, b0)) > 1e-6 && Kimia.basah(h.akhir), padatBasa = h.masuk && Math.min(h.pH0 ?? 14, h.pHMasuk ?? 14) < 6 && Object.keys(h.larut).some(f => /\(OH\)|OH$|O$|O3$/.test(f) && PADAT[f] && !/[CNS]O/.test(f));
    const co2 = h.gas.CO2 > 2e-5 && !h.cat.some(c => ['urai', 'alkohol', 'ragi'].includes(c[0])) && !(h.bakar || []).some(b => b.r);
    if (asamBasa && !co2) taruh({ judul: 'Asam dan basa saling menetralkan', pers: w.b.NH3 ? 'NH₃ + H⁺ → NH₄⁺' : w.b.Ac ? 'CH₃COOH + OH⁻ → CH₃COO⁻ + H₂O' : 'H⁺ + OH⁻ → H₂O', ket: 'Hasilnya larutan garam dan air. Reaksi ini melepas panas.', k: 'asam' });
    else if (padatBasa) taruh({ judul: 'Padatan basa larut dalam asam', pers: (([f]) => { const p = PADAT[f], n = p.b.W || 0, z = Object.keys(p.b).filter(k => KATION[k]).reduce((t, k) => t + KATION[k][0] * p.b[k], 0); return `${cetak(f)} + ${kf(z)}H⁺ → ${Object.keys(p.b).filter(k => KATION[k]).map(k => kf(p.b[k]) + KATION[k][3]).join(' + ')} + ${kf(n)}H₂O`; })(Object.keys(h.larut).filter(f => /\(OH\)|OH$|O$|O3$/.test(f) && !/[CNS]O/.test(f))), ket: 'Asam memberikan ion hidrogen, sehingga padatannya larut menjadi garam dan air.', k: 'asam' });
    if (co2) taruh({ judul: 'Keluar gas karbon dioksida', pers: h.larut.CaCO3 ? 'CaCO₃ + 2H⁺ → Ca²⁺ + H₂O + CO₂' : h.T0 > 60 && !h.masuk ? '2HCO₃⁻ → CO₃²⁻ + H₂O + CO₂' : Object.keys(h.larut).some(f => /[^H]CO3/.test(f)) ? 'CO₃²⁻ + 2H⁺ → H₂O + CO₂' : 'HCO₃⁻ + H⁺ → H₂O + CO₂', ket: 'Asam bertemu karbonat. Asam karbonat yang terbentuk segera pecah menjadi air dan gas.', k: 'gasKeluar' });
    for (const c of h.cat) if (CAT[c[0]]) taruh(CAT[c[0]](c));
    for (const b of h.bakar || []) if (b.r) { const r = b.r; taruh({ judul: r.judul && !r.fx ? r.judul : r.hasil ? `${r.jenis || 'Reaksi'}: terbentuk ${kecil(String(r.hasil))}` : 'Reaksi kering', pers: r.pers.replace('->', '→').split(' ').map(x => cetak(x)).join(' '), ket: r.ket || 'Karbon mengambil oksigen dari oksida logam, sehingga tersisa logamnya.', k: r.jenis === 'Pembakaran' ? 'pembakaran' : 'oksidasiR' }); }
    for (const f in h.endap) { if (dari.has(f) || !PADAT[f] || mg(f, h.endap[f]) < 0.002) continue; if (h.cat.some(c => c[0] === 'kering') || (h.uap && !PADAT[f].sukar)) taruh({ judul: `${PADAT[f].nama} mengkristal`, ket: 'Airnya berkurang, sehingga tidak semua zat bisa tetap larut.', k: 'larutan' }); else taruh({ judul: `Terbentuk endapan ${kecil(PADAT[f].nama)}`, pers: persEndap(f), ket: PADAT[f].sukar ? `Zat ini sangat sedikit larut dalam air, jadi ion-ionnya bergabung menjadi padatan.${PADAT[f].kira ? ' Kelarutannya memakai angka perkiraan.' : ''}` : 'Larutannya sudah jenuh. Kelebihannya menjadi padatan.', k: 'endapan' }); }
    for (const f in h.larut) { const p = PADAT[f] || Zat.MOLEKUL[f]; if (!p || h.cat.some(c => c[0] === 'urai' && c[1] === f) || padatBasa || mg(f, h.larut[f]) < 0.002 || co2) continue; if (!h.masuk && !h.dT) continue; taruh({ judul: `${p.nama} larut`, pers: PADAT[f] ? `${cetak(f)} → ${Object.entries(p.q).map(([k, n]) => kf(n) + lambang(k)).join(' + ')}${p.b.W && !p.q.OH ? ` + ${kf(p.b.W)}H₂O` : ''}` : null, ket: PADAT[f] ? 'Kristalnya terpisah menjadi ion yang menyebar di dalam air.' : 'Molekulnya menyebar di antara molekul air.', k: 'larutan' }); }
    if (h.masuk && w.m.I2 > 0) taruh({ judul: 'Iodin sedikit larut', ket: 'Larutannya berwarna kuning kecokelatan.', k: 'larutan', kecil: 1 });
    const kena = (h.bent0 || 0); if (w.b.NH3 && w.b.Cu && h.masuk) { const s = Kimia.setimbang(w.b, w.T); if (s && (s.bent['Cu.NH3'] || 0) > (s.d.Cu || 0)) taruh({ judul: 'Larutan menjadi biru tua', pers: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺', ket: 'Empat molekul amonia menempel pada setiap ion tembaga dan mengubah warnanya.', k: 'larutan' }); }
    return L;
  }

  /* Alasan bila tidak ada yang bereaksi */
  function diam(h) {
    const w = h.akhir, m = h.masuk; if (!m) { const x = Object.keys(w.s).find(f => PER_SIM[f] && !['Au', 'Pt', 'Ag'].includes(f)); if (x && !Kimia.basah(w) && w.T > 100) return { judul: 'Belum bisa dipastikan', ket: `Data ${kecil(namaZat(x))} pada suhu setinggi ini belum ada di meja ini, jadi hasilnya tidak ditebak.` }; }
    if (!m) return { judul: 'Tidak terjadi apa-apa', ket: 'Belum ada reaksi pada kondisi ini.' };
    if (w.x.ragi && w.m.C12H22O11 && Kimia.basah(w)) return { judul: 'Ragi mulai bekerja pelan', ket: 'Ragi butuh waktu untuk mengubah gula. Di Meja reaksi, tekan "1 hari" atau "1 minggu" pada bagian Diamkan.' };
    if (h.kosongAwal) return { judul: 'Bahan sudah masuk ke gelas', ket: 'Tambahkan bahan lain, panaskan, atau bawa gelas ini ke alat lain.' };
    if (Object.keys(m.i).length && !Object.keys(m.s).length && !m.b.Ac && !m.b.Cl) return { judul: 'Indikator diteteskan', ket: Kimia.basah(w) ? 'Warnanya mengikuti pH larutan.' : 'Indikator baru menunjukkan warna bila ada airnya.' };
    if (w.x.minyak && Kimia.basah(w)) return w.x.sabun ? { judul: 'Minyak bercampur dengan air', ket: 'Sabun menghubungkan minyak dan air, sehingga minyak pecah menjadi tetes kecil.' } : { judul: 'Minyak tidak bercampur', ket: 'Minyak lebih ringan daripada air dan tidak larut di dalamnya, jadi mengapung di atas.' };
    const logam = Object.keys(w.s).find(f => LOGAM[f] || PER_SIM[f]), air = Kimia.basah(w), lab = labCampuran(w);
    if (lab) return lab;
    if (logam && air) { const p = Kimia.pH(w); if (!LOGAM[logam] && !['C', 'S', 'Si', 'Au', 'Pt', 'I2'].includes(logam)) return { judul: 'Belum bisa dipastikan', ket: `Data ${kecil(namaZat(logam))} dalam larutan belum ada di meja ini, jadi hasilnya tidak ditebak.` }; return { judul: `${namaZat(logam)} tidak bereaksi`, ket: LOGAM[logam] && LOGAM[logam][1] > 0 && p < 5 ? 'Logam ini lebih sulit melepas elektron daripada hidrogen, jadi asam biasa tidak melarutkannya.' : 'Tidak ada zat di larutan ini yang cukup kuat mengambil elektronnya pada kondisi ini.' }; }
    const tak = Object.keys(m.s)[0]; if (tak && air) return { judul: `${namaZat(tak)} tidak larut`, ket: 'Padatannya tetap di dasar gelas. Kamu bisa memisahkannya dengan saringan.' };
    if (!air) return { judul: 'Bahannya hanya bercampur', ket: 'Zat kering biasanya butuh air atau panas untuk bereaksi. Coba tambahkan air atau panaskan.' };
    return { judul: 'Tidak terjadi reaksi', ket: 'Bahannya hanya bercampur. Tidak ada endapan, gas, atau zat baru yang terbentuk.' };
  }
  const KE_LAB = { naohl: 'naoh' };
  function labCampuran(w) { // campuran yang tercatat di Lab campuran tetapi belum dihitung mesin ini
    const ids = Object.keys(w.asal).map(i => KE_LAB[i] || (i[0] === 'u' && PER_SIM[i.slice(1)] ? i.slice(1) : i)).filter(i => PER_SIM[i] || PER_BAHAN[i]); if (ids.length < 2 || ids.length !== Object.keys(w.asal).length) return null;
    const h = campur([...new Set(ids)], { t: w.T, api: false, listrik: false }); if (!['reaksi', 'syarat'].includes(h.jenis) || h.r.bahaya === 2 || !h.r.pers) return null;
    return { judul: 'Belum bereaksi di meja ini', ket: `Lab campuran mencatat reaksi untuk bahan ini: ${h.r.pers.replace('->', '→').split(' ').map(cetak).join(' ')}. ${h.jenis === 'syarat' ? 'Syaratnya belum terpenuhi. ' + h.ket.join(' ') : 'Reaksinya pelan atau belum dihitung di meja ini.'}` };
  }

  /* Ringkasan isi gelas: zat apa saja yang ada sekarang */
  function isi(w) {
    const L = [], b = w.b, v = Kimia.volCair(w) / 1000;
    if (Kimia.basah(w)) {
      const sp = Kimia.setimbang(b, w.T), kg = Kimia.kgAir(b), kat = {}, an = {}; for (const k in KATION) if (b[k] > 1e-7) kat[k] = b[k]; for (const a in ANION) if (b[a] > 1e-7) an[a] = b[a];
      if (b.NH3) { const nh4 = sp.d.NH4 * kg; if (nh4 > b.NH3 * 0.02) kat.NH4 = nh4; if (b.NH3 - nh4 > b.NH3 * 0.02) L.push({ nama: 'Amonia', rumus: 'NH₃', n: b.NH3 - nh4 }); }
      let z = Kimia.muatan(b) + (kat.NH4 || 0); if (z < -1e-7) kat.H = -z; else if (z > 1e-7) an.OH = z;
      if (an.CO3 && kat.H) { const x = Math.min(an.CO3, kat.H); an.HCO3 = x; an.CO3 -= x; kat.H -= x; const y = Math.min(an.HCO3, kat.H); if (y > 0) { an.HCO3 -= y; kat.H -= y; L.push({ nama: 'Karbon dioksida terlarut', rumus: 'CO₂', n: y }); } }
      const Z = { NH4: 1, H: 1 }, Y = { OH: 1, HCO3: 1 }, zk = k => Z[k] || KATION[k][0], ya = a => Y[a] || ANION[a][0], NK = { NH4: 'Amonium', H: 'Asam' }, NA = { OH: 'hidroksida', HCO3: 'bikarbonat' };
      const lemah = a => ['Ac', 'Cit', 'HCO3', 'CO3', 'F'].includes(a) ? 0 : 1;
      if (kat.H) for (const a of Object.keys(an).sort((p, q) => lemah(p) - lemah(q))) { const x = Math.min(kat.H / ya(a), an[a]); if (x > 1e-7) { kat.H -= x * ya(a); an[a] -= x; L.push({ nama: 'Asam ' + (NA[a] || ANION[a][3]), rumus: { Cl: 'HCl', SO4: 'H₂SO₄', Ac: 'CH₃COOH', Cit: 'C₆H₈O₇', NO3: 'HNO₃', F: 'HF', Br: 'HBr', I: 'HI' }[a] || '', n: x }); } } delete kat.H;
      const ka = Object.keys(kat).sort((p, q) => kat[q] * zk(q) - kat[p] * zk(p)); for (const k of ka) for (const a of Object.keys(an).sort((p, q) => an[q] * ya(q) - an[p] * ya(p))) { const q = Math.min(kat[k] * zk(k), an[a] * ya(a)); if (q < 1e-6) continue; kat[k] -= q / zk(k); an[a] -= q / ya(a); const g = fpb(zk(k), ya(a)), n = q * g / (zk(k) * ya(a)); L.push({ nama: `${NK[k] || KATION[k][2]} ${NA[a] || ANION[a][3]}`, rumus: rumusLarut(k, a, ya(a) / g, zk(k) / g), n }); }
      for (const f in w.m) L.push({ nama: Zat.MOLEKUL[f].nama, rumus: cetak(f), n: w.m[f] });
      const besar = Math.max(1e-6, ...L.map(x => x.n)); const T = L.filter(x => x.n > besar * 0.004).sort((x, y) => y.n - x.n).map(x => ({ ...x, jenis: 'larut', teks: x.rumus === 'C₂H₅OH' ? `${Angka.d(x.n * 58.4 / (v * 1000) * 100, 0)}% volume` : `${Angka.f(x.n / v, 2)} mol/L` }));
      L.length = 0; L.push({ nama: 'Air', rumus: 'H₂O', jenis: 'air', teks: mL((b.W || 0) * 18.07) }, ...T);
    } else for (const f in w.m) L.push({ nama: Zat.MOLEKUL[f].nama, rumus: cetak(f), jenis: 'larut', teks: gr(w.m[f] * Zat.MOLEKUL[f].M) });
    for (const f of Object.keys(w.s).sort((p, q) => mg(q, w.s[q]) - mg(p, w.s[p]))) if (mg(f, w.s[f]) > 0.0005) L.push({ nama: namaZat(f), rumus: cetak(f), jenis: 'padat', warna: Zat.warnaZat(f), teks: gr(mg(f, w.s[f])) });
    for (const f in w.x) L.push({ nama: Zat.LAIN[f], rumus: '', jenis: 'lain', teks: gr(w.x[f]) });
    for (const f in w.g) if (w.g[f] > 1e-6) L.push({ nama: namaZat(f), rumus: cetak(f), jenis: 'gas', teks: mL(w.g[f] * VGAS) });
    const ind = Object.keys(w.i).map(i => i === 'KU' ? 'air kubis ungu' : kecil(Zat.INDIKATOR[i][0])); if (ind.length) L.push({ nama: 'Indikator ' + ind.join(', '), rumus: '', jenis: 'lain', teks: 'sedikit' });
    return L;
  }
  function rumusLarut(k, a, nk, na) { if (k === 'NH4') return cetak(nk > 1 ? `(NH4)${nk}` : 'NH4') + cetak(a === 'OH' ? 'OH' : a === 'HCO3' ? 'HCO3' : ANION[a][5]); const s = k.replace(/\d/, ''), fa = a === 'OH' ? 'OH' : a === 'HCO3' ? 'HCO3' : ANION[a][5], poli = !['Cl', 'Br', 'I', 'F'].includes(a), A = na > 1 ? (poli ? `(${fa})${na}` : fa + na) : fa, K = s + (nk > 1 ? nk : ''); return cetak(a === 'Ac' ? A + K : K + A); }
  /* sebutan singkat untuk satu gelas */
  function sebut(w) {
    if (Kimia.kosong(w)) return 'Kosong'; const L = isi(w), p = L.filter(x => x.jenis === 'padat'), l = L.filter(x => x.jenis === 'larut'), bs = Kimia.basah(w);
    let t = bs ? (l.length ? (l[0].rumus === 'C₂H₅OH' && w.m.C2H5OH * 58.4 > w.b.W * 18 ? 'Alkohol' : 'Larutan ' + kecil(l[0].nama)) : 'Air') : l.length ? 'Alkohol' : p.length ? p[0].nama : L.length ? L[0].nama : 'Kosong'; if (bs && p.length) t += ' + ' + kecil(p[0].nama); if (bs && w.x.minyak) t += ' + minyak'; if (bs && (w.x.susu || w.x.dadih) && !l.length) t = 'Susu'; return t;
  }
  return { kejadian, diam, isi, sebut, gr, mL, GASNYA, lambang, kecil, persEndap };
})();
