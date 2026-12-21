/* MESIN KIMIA lab kerja: tanpa tampilan. Semua alat memakai fungsi di sini, sehingga isi gelas selalu satu dan sama.
   Isi wadah: b = ion terlarut + W (air) dalam mol, m = molekul terlarut, i = indikator, s = padatan, g = gas (bila ditutup), x = zat campuran (gram).
   H⁺ tidak disimpan: jumlahnya selalu mengikuti keseimbangan muatan. OH⁻ dihitung sebagai W − H⁺. Dengan cara ini jumlah tiap atom tetap.
   Penyederhanaan: tanpa koreksi aktivitas ion, laju reaksi tidak dihitung kecuali yang disebut, dan kesetimbangan tercapai saat diaduk. */
const Kimia = (() => {
  const { KATION, ANION, KOMPLEKS, PADAT, MOLEKUL, LOGAM, URAI, SPEKTRUM, INDIKATOR, PER_RAK, HF, molar } = Zat;
  const EPS = 1e-12, R = 8.314, KAP = 250, V_TUTUP = 0.5;
  const jml = (o, k, n) => { const v = (o[k] || 0) + n; if (v < EPS) delete o[k]; else o[k] = v; };
  const ln = Math.log, p10 = x => 10 ** x;
  let nomor = 0;
  const baru = (nama = '') => ({ id: ++nomor, nama, T: 25, tutup: false, b: {}, m: {}, i: {}, s: {}, g: {}, x: {}, asal: {}, larutLn: {} });
  const salin = w => JSON.parse(JSON.stringify(w));

  /* akar fungsi menurun f pada [a,b] (metode Chandrupatla) */
  function akar(f, a, b, tol = 1e-10, fa = f(a), fb = f(b)) {
    if (fa * fb > 0) return Math.abs(fa) < Math.abs(fb) ? a : b;
    let c = a, fc = fa, t = 0.5;
    for (let n = 0; n < 80; n++) {
      const x = a + t * (b - a), fx = f(x);
      if (fx * fa > 0) { c = a; fc = fa; } else { c = b; b = a; fc = fb; fb = fa; }
      a = x; fa = fx; const m = Math.abs(fa) < Math.abs(fb) ? a : b;
      if (fa === 0 || Math.abs(b - a) < tol * (Math.abs(m) + 1e-14)) return m;
      const xi = (a - b) / (c - b), ph = (fa - fb) / (fc - fb);
      t = ph * ph < xi && (1 - ph) ** 2 < 1 - xi ? fa / (fb - fa) * fc / (fb - fc) + (c - a) / (b - a) * fa / (fc - fa) * fb / (fc - fb) : 0.5;
      t = Math.min(0.99, Math.max(0.01, t));
    }
    return a;
  }

  /* ---------- Spesiasi: dari jumlah total ion ke bentuk yang benar-benar ada pada suatu pH ---------- */
  const HID = { Fe3: 2.2, Al: 5, Sn: 3.4, Cu: 7.5, Zn: 9, Fe2: 9.5, Ni: 9.9 }; // logam yang menarik OH⁻ dari air, sehingga larutannya asam
  const kata = T => { const K = T + 273.15; return 4470.99 / K - 6.0875 + 0.01706 * K; };
  function spes(b, kg, pH, pKw) {
    const h = p10(-pH), oh = p10(pH - pKw), oh25 = p10(pH - 13.995), d = {}, beb = {}, bent = {}; let q = h - oh;
    const lig = {}; // bentuk bebas pengikat per mol total bebas
    for (const a in ANION) if (b[a]) {
      const [y, pk] = ANION[a], c = b[a] / kg; let s = 1, t = 1; const isi = [1]; for (let i = pk.length - 1; i >= 0; i--) { t *= h / p10(-pk[i]); isi.unshift(t); s += t; }
      lig[a] = [c, 1 / s, isi.map(v => v / s), y];
    }
    if (b.NH3) lig.NH3 = [b.NH3 / kg, 1 / (1 + p10(Zat.pkNH4 - pH)), null, 0];
    const L = {}; for (const a in lig) L[a] = lig[a][0] * lig[a][1];
    const M = []; for (const k in KATION) if (b[k]) M.push([k, b[k] / kg, KATION[k][0], (KOMPLEKS[k] || []).filter(([p]) => p === 'OH' || b[p])]);
    const pakai = M.filter(m => m[3].some(x => x[0] !== 'OH'));
    const D = (m, l) => { let v = 1 + (HID[m[0]] ? p10(-HID[m[0]]) / h : 0); for (const [p, n, lb] of m[3]) v += p10(lb) * (p === 'OH' ? oh25 : l[p]) ** n; return v; };
    if (pakai.length) for (let putar = 0; putar < 12; putar++) { // bagi pengikat (NH3, asetat, sitrat) dengan logam
      let ubah = 0;
      for (const a of ['NH3', 'Ac', 'Cit']) if (lig[a] && pakai.some(m => m[3].some(x => x[0] === a))) {
        const [c, f] = lig[a], g = y => { const l = { ...L, [a]: Math.exp(y) }; let t = l[a] / f; for (const m of pakai) for (const [p, n, lb] of m[3]) if (p === a) t += n * m[1] * p10(lb) * l[a] ** n / D(m, l); return ln(c / t); };
        const atas = ln(c * f), y = akar(g, atas - 60, atas, 1e-11); ubah = Math.max(ubah, Math.abs(y - ln(L[a]))); L[a] = Math.exp(y);
      }
      if (ubah < 1e-8) break;
    }
    for (const m of M) {
      const [k, c, z, kom] = m, v = D(m, L), f = c / v; d[k] = f; q += z * f;
      if (HID[k]) { const n = f * p10(-HID[k]) / h; q += (z - 1) * n; bent[k + 'OH'] = n; }
      for (const [p, n, lb] of kom) { const x = f * p10(lb) * (p === 'OH' ? oh25 : L[p]) ** n; q += (z - n * (p === 'NH3' ? 0 : p === 'Cit' ? 3 : 1)) * x; bent[k + '.' + p] = x; }
    }
    for (const a in lig) if (a !== 'NH3') { const [, f, isi, y] = lig[a], tot = L[a] / f; d[a] = L[a]; isi.forEach((v, i) => { q -= (y - isi.length + 1 + i) * v * tot; beb[a + i] = v * tot; }); }
    if (lig.NH3) { d.NH3 = L.NH3; d.NH4 = L.NH3 * p10(Zat.pkNH4 - pH); q += d.NH4; }
    d.H = h; d.OH = oh; d.OH25 = oh25; d.HCO3 = beb.CO31; d.H2CO3 = beb.CO30; d.H3Cit = beb.Cit0;
    return { d, beb, bent, q, pH };
  }
  const kgAir = b => Math.max(0, (b.W || 0) * 0.018015);
  function setimbang(b, T) { const kg = kgAir(b), pKw = kata(T); if (kg < 1e-7) return null; const pH = akar(x => spes(b, kg, x, pKw).q, -1.5, 15.5, 1e-9); return spes(b, kg, pH, pKw); }
  const muatan = b => { let z = 0; for (const k in KATION) z += KATION[k][0] * (b[k] || 0); for (const a in ANION) z -= ANION[a][0] * (b[a] || 0); return z; };
  const basah = w => kgAir(w.b) > 1e-5;
  const pH = w => basah(w) ? setimbang(w.b, w.T).pH : null;

  /* ---------- Larut, mengendap, dan gas CO2 ---------- */
  const kH = T => 0.0334 * Math.exp(2400 * (1 / (T + 273.15) - 1 / 298.15));
  const lnQ = (p, sp) => { let t = 0; for (const k in p.q) t += p.q[k] * ln(Math.max(sp.d[k === 'OH' && !p.larut ? 'OH25' : k] || 0, 1e-300)); return t; };
  function larutkan(w, lepas) {
    if (!basah(w)) return;
    let calon = []; const cari = () => { const c = []; for (const f in PADAT) { const p = PADAT[f]; if (p.larutSaja && !w.s[f]) continue; if (w.s[f] || Object.keys(p.b).every(k => (w.b[k] || 0) > 1e-9)) c.push(p); } return c; };
    const T = Math.min(w.T, 100), skala = Object.keys(w.b).reduce((t, k) => k === 'W' ? t : t + w.b[k], 0) + Object.values(w.s).reduce((a, x) => a + x, 0) + 1e-9;
    const geser = (p, x, b) => { const n = { ...b }; for (const k in p.b) n[k] = Math.max(0, (n[k] || 0) - p.b[k] * x); return n; };
    const pco = () => w.tutup ? null : w.T >= 95 ? 0.002 : 1;
    for (let putar = 0; putar < 60; putar++) {
      let ubah = 0; const c = cari(), beda = c.length !== calon.length; calon = c;
      const urut = calon.map(p => { const sp = setimbang(w.b, T); return sp ? [p, lnQ(p, sp) - p.lnK(T)] : [p, 0]; }).sort((a, b) => (w.s[b[0].f] ? 1 : 0) - (w.s[a[0].f] ? 1 : 0) || b[1] - a[1]);
      for (const [p] of urut) {
        const g = x => { const n = geser(p, x, w.b), sp = kgAir(n) > 1e-7 && setimbang(n, T); return sp ? lnQ(p, sp) - p.lnK(T) : -500; };
        const ada = w.s[p.f] || 0, g0 = g(0); let x = 0;
        if (g0 > (!ada && p.q.OH ? 2.5 : 1e-6) && !p.larutSaja) { // hidroksida butuh sedikit kelewat jenuh untuk mulai mengendap
          let maks = Infinity; for (const k in p.b) maks = Math.min(maks, (w.b[k] || 0) / p.b[k]); maks *= 1 - 1e-12; x = akar(g, 0, maks, 1e-9, g0); }
        else if (g0 < -1e-6 && ada > 0) { const gh = g(-ada); x = gh <= 0 ? -ada : akar(g, -ada, 0, 1e-9, gh, g0); }
        if (Math.abs(x) > 1e-13) { w.b = geser(p, x, w.b); for (const k in w.b) if (w.b[k] < 1e-13) delete w.b[k]; if (x <= -ada * (1 - 1e-9)) delete w.s[p.f]; else jml(w.s, p.f, x); ubah = Math.max(ubah, Math.abs(x)); }
      }
      /* padatan yang kurang stabil berubah menjadi yang lebih stabil (misalnya hidroksida menjadi karbonat) */
      for (const f of Object.keys(w.s)) for (const p of calon) {
        const a = PADAT[f]; if (!a || p === a || p.larutSaja || !w.s[f] || !w.s[p.f] && lnQ(p, setimbang(w.b, T)) - p.lnK(T) < -20) continue; const k = Object.keys(a.b).find(k => k !== 'W' && k !== 'NH3' && p.b[k]); if (!k) continue;
        const r = p.b[k] / a.b[k], pin = x => geser(p, x, geser(a, -x * r, w.b)), g = x => { const n = pin(x), sp = kgAir(n) > 1e-7 && setimbang(n, T); return sp ? (lnQ(p, sp) - p.lnK(T)) / p.b[k] - (lnQ(a, sp) - a.lnK(T)) / a.b[k] : -500; };
        const g0 = g(0); if (!(g0 > 1e-4)) continue; let maks = w.s[f] / r; for (const j in p.b) { const bersih = p.b[j] - (a.b[j] || 0) * r; if (bersih > 0) maks = Math.min(maks, (w.b[j] || 0) / bersih * (1 - 1e-9)); }
        if (!(maks > 1e-12)) continue; const gm = g(maks), x = gm >= 0 ? maks : akar(g, 0, maks, 1e-8, g0, gm); if (!(x > 1e-12)) continue;
        w.b = pin(x); if (x * r >= w.s[f] * (1 - 1e-9)) delete w.s[f]; else jml(w.s, f, -x * r); jml(w.s, p.f, x); ubah = Math.max(ubah, x);
      }
      if (w.b.CO3 > 1e-9 || w.g.CO2) {
        const gs = { b: { CO3: 1, W: -1 } }, ada = w.g.CO2 || 0, P = x => pco() ?? Math.max(1e-9, (ada + x) * R * (w.T + 273.15) / (Math.max(0.05, V_TUTUP - volume(w) / 1000) * 101.325));
        const g = x => { const n = geser(gs, x, w.b), sp = kgAir(n) > 1e-7 && setimbang(n, T); return sp && sp.d.H2CO3 ? ln(sp.d.H2CO3) - ln(kH(T) * P(x)) : -500; };
        const g0 = g(0); let x = 0;
        if (g0 > 1e-6) x = akar(g, 0, (w.b.CO3 || 0) * (1 - 1e-12), 1e-9, g0); else if (g0 < -1e-6 && w.tutup && ada > 0) { const gh = g(-ada); x = gh <= 0 ? -ada : akar(g, -ada, 0, 1e-9, gh, g0); }
        if (Math.abs(x) > 1e-13) { w.b = geser(gs, x, w.b); keluar(w, lepas, 'CO2', x); ubah = Math.max(ubah, Math.abs(x)); }
      }
      if (ubah < skala * 1e-7 && !beda) break;
    }
    /* molekul padat: gula dan iodin */
    for (const f in MOLEKUL) { const z = MOLEKUL[f]; if (!z.larut) continue; const batas = Zat.interp(z.larut, T) * kgAir(w.b) * 10 / z.M, tot = (w.s[f] || 0) + (w.m[f] || 0); if (!tot) continue; const l = Math.min(tot, batas); jml(w.m, f, l - (w.m[f] || 0)); jml(w.s, f, tot - l - (w.s[f] || 0)); }
  }
  const keluar = (w, lepas, f, n) => { if (w.tutup) jml(w.g, f, n); else if (lepas) lepas[f] = (lepas[f] || 0) + n; };

  /* ---------- Perpindahan elektron dalam larutan ---------- */
  function redoks(w, lepas, cat) {
    if (!basah(w)) return false; let jalan = false;
    const kenaPH = (k, tuju) => { const n = w.s[k], ion = LOGAM[k][0], f = x => { const sp = setimbang({ ...w.b, [ion]: (w.b[ion] || 0) + x }, w.T); return tuju - sp.pH; }; return f(n) >= 0 ? n : akar(f, 0, n, 1e-7); };
    for (const k of Object.keys(LOGAM).filter(k => w.s[k]).sort((a, b) => LOGAM[a][1] - LOGAM[b][1])) {
      const [ion, E] = LOGAM[k], z = KATION[ion][0];
      for (const [o, Eo, ne, hasil] of [['Ag', 0.8, 1, 'Ag'], ['Fe3', 0.771, 1, null], ['Cu', 0.337, 2, 'Cu'], ['Sn', -0.13, 2, 'Sn'], ['Ni', -0.257, 2, 'Ni'], ['Fe2', -0.44, 2, 'Fe']]) {
        if (!w.s[k] || !(w.b[o] > 1e-7) || o === ion || Eo - E < 0.05 || E < -2.6) continue;
        if (k === 'Al' && !((w.b.Cl || 0) > 1e-4)) { cat.push(['pasif']); continue; }
        const x = Math.min(w.s[k], w.b[o] * ne / z), y = x * z / ne; jml(w.s, k, -x); jml(w.b, ion, x); jml(w.b, o, -y); if (hasil) jml(w.s, hasil, y); else jml(w.b, 'Fe2', y);
        cat.push(['desak', k, ion, o, hasil, x, z, ne]); jalan = true;
      }
      if (!w.s[k]) continue;
      const p = pH(w); let x = 0, cara = 'asam';
      if (E < -2.5) { x = Math.min(w.s[k], (w.b.W || 0) * 0.45 / z); cara = 'air'; }
      else if (E < -0.7 && p < 5.5 && !(k === 'Al' && p > 4)) x = kenaPH(k, 6); else if (E < -0.2 && p < 3.5) x = kenaPH(k, 5); else if (k === 'Sn' && p < 0.8) x = kenaPH(k, 1);
      else if (k === 'Mg' && w.T >= 70 && p < 10) { x = kenaPH(k, 10.3); cara = 'air'; }
      else if (k === 'Al' && p > 12.2) { x = kenaPH(k, 12); cara = 'basa'; } else if (k === 'Zn' && p > 13.7) { x = kenaPH(k, 13.5); cara = 'basa'; }
      if (x > 1e-7) { jml(w.s, k, -x); jml(w.b, ion, x); keluar(w, lepas, 'H2', x * z / 2); cat.push([cara, k, ion, x, z]); jalan = true; }
    }
    if (w.b.Fe3 > 1e-6 && w.b.I > 1e-6) { const x = Math.min(w.b.Fe3, w.b.I); jml(w.b, 'Fe3', -x); jml(w.b, 'Fe2', x); jml(w.b, 'I', -x); jml(w.m, 'I2', x / 2); cat.push(['iodin', x]); jalan = true; }
    if (w.m.H2O2 > 1e-7) {
      if (w.b.Fe2 > 1e-7) { const x = Math.min(w.m.H2O2, w.b.Fe2 / 2); jml(w.m, 'H2O2', -x); jml(w.b, 'Fe2', -2 * x); jml(w.b, 'Fe3', 2 * x); jml(w.b, 'W', 2 * x); cat.push(['oksidasiBesi', x]); jalan = true; }
      const pemicu = w.x.ragi ? 'enzim katalase dalam ragi' : w.b.Fe3 > 1e-6 ? 'ion besi' : w.s.MnO2 ? 'mangan dioksida' : w.s.Ag || w.s.Pt ? 'permukaan logam' : w.T > 75 ? 'panas' : null;
      if (w.m.H2O2 > 1e-7 && pemicu && !(pemicu.startsWith('enzim') && w.T > 60)) { const x = w.m.H2O2; delete w.m.H2O2; jml(w.b, 'W', x); keluar(w, lepas, 'O2', x / 2); cat.push(['peroksida', x, pemicu]); jalan = true; }
    }
    return jalan;
  }

  /* ---------- Energi, massa, volume ---------- */
  const Hsol = f => { if (HF[f] != null) return HF[f]; const p = PADAT[f]; if (!p) return 0; let t = 0; for (const k in p.q) t += p.q[k] * (k === 'OH' ? Zat.H_OH : k === 'NH4' ? Zat.H_NH4 : k === 'HCO3' ? -689.9 : k === 'H3Cit' ? -1525.8 : KATION[k] ? KATION[k][1] : ANION[k][2].at(-1)); if (f.includes('·')) t += (p.b.W || 0) * Zat.H_AIR; return t; };
  const HGAS = { H2: 0, O2: 0, N2: 0, H2O: -241.8 };
  function entalpi(w, lepas = {}) { // kJ, keadaan baku 25 °C
    let t = 0; const sp = basah(w) && setimbang(w.b, w.T), kg = kgAir(w.b);
    if (sp) {
      const { d, beb, bent } = sp; let h = 0;
      for (const k in KATION) if (d[k] && w.b[k]) h += d[k] * KATION[k][1];
      for (const k in HID) if (bent[k + 'OH']) h += bent[k + 'OH'] * (KATION[k][1] + Zat.H_AIR + 45);
      for (const k in KOMPLEKS) for (const [p, , , H] of KOMPLEKS[k]) if (bent[k + '.' + p]) h += bent[k + '.' + p] * H;
      for (const a in ANION) if (w.b[a]) ANION[a][2].forEach((H, i) => h += (beb[a + i] || 0) * H);
      if (w.b.NH3) h += d.NH3 * Zat.H_NH3 + d.NH4 * Zat.H_NH4;
      h += d.OH * Zat.H_OH; t += h * kg;
      let hb = 0; for (const k in w.b) if (KATION[k]) hb += KATION[k][0] * w.b[k]; // OH⁻ mengambil satu air
      const ohTotal = d.OH + Object.keys(HID).reduce((t, k) => t + (bent[k + 'OH'] || 0), 0) + 4 * ((bent['Al.OH'] || 0) + (bent['Zn.OH'] || 0));
      const asamC = w.b.CO3 ? (beb.CO30 || 0) : 0; // CO2(aq) = H2CO3 − H2O
      t += ((w.b.W || 0) - ohTotal * kg + asamC * kg) * Zat.H_AIR;
    } else { for (const k in w.b) t += w.b[k] * (k === 'W' ? Zat.H_AIR : KATION[k] ? KATION[k][1] : k === 'NH3' ? Zat.H_NH3 : ANION[k][2].at(-1)); }
    for (const f in w.m) t += w.m[f] * MOLEKUL[f].Haq; for (const f in w.s) t += w.s[f] * (MOLEKUL[f] ? MOLEKUL[f].H : Hsol(f));
    for (const o of [w.g, lepas]) for (const f in o) t += o[f] * (HGAS[f] ?? HF[f] ?? 0);
    return t;
  }
  const M_ION = { W: 18.015, NH3: 17.031 }; for (const k in KATION) M_ION[k] = molar(k.replace(/\d/, '')); for (const a in ANION) M_ION[a] = molar(ANION[a][5]);
  const mLarut = w => { let t = 0; for (const k in w.b) t += w.b[k] * M_ION[k]; return t - muatan(w.b) * 1.008; };
  const Mz = f => (PADAT[f] || MOLEKUL[f] || {}).M || molar(f);
  const mPadat = w => Object.entries(w.s).reduce((t, [f, n]) => t + n * Mz(f), 0);
  const massa = w => mLarut(w) + mPadat(w) + Object.entries(w.m).reduce((t, [f, n]) => t + n * MOLEKUL[f].M, 0) + Object.values(w.x).reduce((a, b) => a + b, 0) + Object.entries(w.g).reduce((t, [f, n]) => t + n * molar(f), 0);
  const volCair = w => (w.b.W || 0) * 18.07 + (w.m.C2H5OH || 0) * 56.5 + (w.m.C12H22O11 || 0) * 211 + (w.x.minyak || 0) / 0.92 + (w.x.sabun || 0) + ((w.x.susu || 0) + (w.x.dadih || 0)) * 0.75;
  const volume = w => volCair(w) + mPadat(w) / 2.4 + (w.x.ragi || 0);
  const kapasitas = w => (w.b.W || 0) * 75.3 + (w.m.C2H5OH || 0) * 112 + (w.m.C12H22O11 || 0) * 425 + mPadat(w) * 0.85 + ((w.x.minyak || 0) + (w.x.sabun || 0)) * 2 + ((w.x.susu || 0) + (w.x.dadih || 0) + (w.x.ragi || 0)) * 1.5 + (w.cp ?? 25);
  const kosong = w => massa(w) < 1e-6 && !Object.keys(w.i).length;

  /* ---------- Penolakan demi keselamatan ---------- */
  const oksida = f => /O\d*$/.test(f) && !['SiO2', 'MgO', 'CaO', 'Al2O3'].includes(f);
  function larang(w) {
    const air = basah(w), s = w.s, ada = f => (s[f] || 0) > 0;
    if (air && ['Na', 'K', 'Rb', 'Cs'].some(ada)) return 'Logam ini bereaksi sangat hebat dengan air dan bisa meledak, jadi tidak dijalankan di meja ini. Penjelasannya ada di halaman Lab campuran.';
    if (air && ada('Li') && pH({ ...w, b: { ...w.b, Li: undefined } }) < 4) return 'Litium dengan asam bereaksi terlalu hebat, jadi tidak dijalankan di meja ini.';
    if (w.b.NH3 && (w.m.I2 || ada('I2'))) return 'Iodin tidak boleh dicampur dengan amonia karena hasilnya berbahaya. Campuran ini tidak dijalankan.';
    if (['Al', 'Mg', 'Ti', 'Zn'].some(ada) && Object.keys(s).some(oksida) && !air) return 'Serbuk logam dengan oksida logam bisa menyala sangat hebat. Campuran kering ini tidak dijalankan.';
    return null;
  }
  const larangPanas = w => {
    if (w.b.Ag && w.b.NH3) return 'Larutan perak dengan amonia tidak boleh dipanaskan atau dikeringkan karena sisa keringnya bisa meledak.';
    if (!basah(w) && Object.keys(w.s).some(f => /NO3/.test(f))) return 'Garam nitrat kering tidak dipanaskan di meja ini karena bisa menguatkan pembakaran dan mengeluarkan gas beracun.';
    if (!basah(w) && !w.tutup && ['K', 'Rb', 'Cs'].some(f => w.s[f] > 0)) return 'Logam ini mudah menyala sendiri di udara, jadi tidak dipanaskan di meja ini.';
    return larang(w);
  };

  /* ---------- Menyelesaikan reaksi, lalu mencatat apa yang berubah ---------- */
  function bereskan(w, awal, H0, lepas, cat) {
    const lanjut = () => { for (let n = 0; n < 12; n++) { larutkan(w, lepas); if (!redoks(w, lepas, cat)) break; } };
    const T0 = w.T; lanjut();
    if (w.x.susu && basah(w) && pH(w) < 4.7) { w.x.dadih = (w.x.dadih || 0) + w.x.susu * 0.75; w.x.susu *= 0.25; if (w.x.susu < 0.02 * w.x.dadih || awal.x.dadih) { w.x.dadih += w.x.susu; delete w.x.susu; } cat.push(['dadih']); }
    const dH = entalpi(w, lepas) - H0; w.T = Math.max(-5, Math.min(T0 - dH * 1000 / kapasitas(w), 104)); if (!basah(w)) w.T = T0;
    if (Math.abs(w.T - T0) > 0.3) lanjut();
    return susun(awal, w, lepas, cat, dH, T0);
  }
  function susun(awal, w, lepas, cat, dH, T0) {
    const endap = {}, larut = {}; for (const f of new Set([...Object.keys(awal.s), ...Object.keys(w.s)])) { const d = (w.s[f] || 0) - (awal.s[f] || 0); if (d > 1e-7) endap[f] = d; else if (d < -1e-7) larut[f] = -d; }
    const gas = {}; for (const f in lepas) if (lepas[f] > 1e-7) gas[f] = lepas[f]; for (const f in w.g) if (w.g[f] - (awal.g[f] || 0) > 1e-7) gas[f] = (gas[f] || 0) + w.g[f] - (awal.g[f] || 0);
    return { awal, akhir: w, endap, larut, gas, cat, dH, dT: w.T - T0, T0, pH0: pH(awal), pH1: pH(w) };
  }
  const gabung = (a, b, fr = 1) => { for (const o of ['b', 'm', 'i', 's', 'g', 'x']) for (const k in b[o]) jml(a[o], k, b[o][k] * fr); Object.assign(a.asal, b.asal); };

  /* bahan dari rak -> wadah sementara */
  function dariRak(id, n, T = 25) {
    const r = PER_RAK[id], w = baru(r.nama); w.T = T; w.asal[id] = 1;
    if (r.padat) w.s[r.padat] = n / Mz(r.padat); else if (r.gas) { w.g[r.gas] = n / 24465; w.tutup = true; } else for (const o in r.isi) for (const k in r.isi[o]) w[o][k] = r.isi[o][k] * n;
    return w;
  }
  /* tuang isi b (sebagian fr) ke a. Mengembalikan catatan perubahan, atau {tolak} bila tidak boleh atau tidak muat. */
  function campurkan(a, b, fr = 1) {
    const uji = salin(a); gabung(uji, b, fr); uji.tutup = a.tutup || Object.keys(b.g).length > 0;
    if (volume(uji) > (a.kap || KAP)) return { tolak: `Gelasnya sudah penuh. Muatannya paling banyak ${a.kap || KAP} mL.` };
    const l = larang(uji); if (l) return { tolak: l, bahaya: true };
    const Ca = kapasitas(a), Cb = kapasitas({ ...b, cp: 0 }) * fr, H0 = entalpi(a) + entalpi(b) * fr, awal = salin(a); const bagian = salin(b); for (const o of ['b', 'm', 'i', 's', 'g', 'x']) for (const k in bagian[o]) bagian[o][k] *= fr;
    awal.sebelum = bagian;
    for (const o of ['b', 'm', 'i', 's', 'g', 'x']) for (const k in b[o]) jml(b[o], k, -b[o][k] * fr);
    gabung(a, bagian); a.tutup = uji.tutup; a.T = (a.T * Ca + b.T * Cb) / (Ca + Cb);
    const semu = { ...awal, s: { ...awal.s } }; for (const k in bagian.s) jml(semu.s, k, bagian.s[k]);
    const h = bereskan(a, semu, H0, {}, []); h.pH0 = pH(awal); h.kosongAwal = kosong(awal); h.masuk = bagian; h.pHMasuk = pH(bagian); return h;
  }
  const tuang = (w, id, n) => campurkan(w, dariRak(id, n));

  /* ---------- Didih dan penguapan ---------- */
  const Pet = T => 10 ** (8.20417 - 1642.89 / (T + 230.3)), Pair = T => 10 ** (8.07131 - 1730.63 / (T + 233.426)), P1 = 760;
  const gama = x => { const A = 1.6798, B = 0.9227, y = 1 - x; if (x <= 0) return [Math.exp(A), 1]; if (y <= 0) return [1, Math.exp(B)]; return [Math.exp(A * (B * y / (A * x + B * y)) ** 2), Math.exp(B * (A * x / (A * x + B * y)) ** 2)]; };
  /* suhu didih dan susunan uap campuran etanol (e) dan air (a), dengan zat terlarut (z) yang tidak menguap */
  function didih(e, a, z = 0) { const n = e + a + z; if (e + a <= 0) return null; const [ge, ga] = gama(e / (e + a)), xe = e / n, xa = a / n, f = T => P1 - xe * ge * Pet(T) - xa * ga * Pair(T); const T = akar(f, 60, 180, 1e-9); return { T, ye: xe * ge * Pet(T) / P1 }; }
  const zarah = w => { const sp = basah(w) && setimbang(w.b, Math.min(w.T, 100)); let t = (w.m.C12H22O11 || 0) + (w.m.H2O2 || 0); if (sp) for (const k in w.b) if (k !== 'W') t += w.b[k]; return t + (sp ? sp.d.H * kgAir(w.b) : 0); };
  /* titik embun: suhu uap dengan susunan ye. Cairan pertama yang mengembun dicari dengan iterasi. */
  function embunFraksi(ye, T) { let x = ye; for (let i = 0; i < 30; i++) { const [ge, ga] = gama(x), a = ye / (ge * Pet(T)), b = (1 - ye) / (ga * Pair(T)); x = a / (a + b); } const [ge, ga] = gama(x); return ye / (ge * Pet(T)) + (1 - ye) / (ga * Pair(T)); }
  const titikDidih = w => didih(w.m.C2H5OH || 0, w.b.W || 0, zarah(w));

  /* Uapkan kira-kira n mol pada titik didih. Mengembalikan mol uap tiap zat (nama memakai komponen: W, C2H5OH, NH3, Ac, Cl). */
  function uapkan(w, n, pelat = 1, info = {}) { // pelat = banyaknya penguapan ulang di dalam kolom fraksinasi
    const e = w.m.C2H5OH || 0, a = w.b.W || 0; let d = didih(e, a, zarah(w)); if (!d) return {};
    for (let i = 1; i < pelat; i++) d = didih(d.ye, 1 - d.ye);
    info.T = didih(d.ye, 1 - d.ye) && akar(T => 1 - P1 * (d.ye > 1e-9 ? embunFraksi(d.ye, T) : 1 / Pair(T)), 100.5, 77, 1e-8);
    n = Math.min(n, (e + a) * 0.04 + 2e-5); const u = { C2H5OH: Math.min(e, n * d.ye) }; u.W = Math.min(a, n - u.C2H5OH);
    const sp = setimbang(w.b, 100), kg = kgAir(w.b);
    if (w.b.NH3 && sp) u.NH3 = Math.min(w.b.NH3, n * 13 * sp.d.NH3 * kg / (e + a));
    if (w.b.Ac && sp) u.Ac = Math.min(w.b.Ac, n * 0.72 * (sp.beb.Ac0 || 0) * kg / (e + a));
    if (w.b.Cl && sp) { const hcl = Math.min(sp.d.H, sp.d.Cl); if (hcl > 6.0) u.Cl = Math.min(w.b.Cl, n * hcl * kg / (e + a) * Math.min(1.3, 1 + (hcl - 6.9) * 0.6)); }
    for (const k in u) if (!(u[k] > 0)) delete u[k]; else jml(k === 'C2H5OH' ? w.m : w.b, k, -u[k]);
    return u;
  }
  const Q_UAP = { W: 40.7, C2H5OH: 38.6, NH3: 23, Ac: 24, Cl: 60 };
  /* air tinggal sedikit sekali: susun semua ion yang tersisa menjadi padatan */
  function keringkan(w, uap) {
    const b = w.b, asam = ['CO3', 'Ac', 'Cl', 'Br', 'NO3', 'F'];
    if (b.NH3) { const lebih = b.NH3 - Math.max(0, -muatan(b)); if (lebih > EPS) { jml(b, 'NH3', -lebih); uap.NH3 = (uap.NH3 || 0) + lebih; } }
    for (const a of asam) { const z = muatan(b) + (b.NH3 || 0); if (z >= -EPS || !b[a]) continue; const x = Math.min(b[a], -z / ANION[a][0]); jml(b, a, -x); uap[a] = (uap[a] || 0) + x; if (a === 'CO3') jml(b, 'W', x); }
    const z = muatan(b) + (b.NH3 || 0), q = { ...b, NH4: b.NH3 || 0, OH: Math.max(0, z) }; delete q.W; delete q.NH3; if (q.Cit) { q.H3Cit = Math.min(q.Cit, Math.max(0, -z / 3)); q.Cit -= q.H3Cit; }
    const T = Math.min(w.T, 100), daftar = Object.values(PADAT).filter(p => (!p.larutSaja || p.f === 'CuSO4') && !p.q.HCO3 && !p.f.includes('·')).sort((x, y) => x.lnK(T) - y.lnK(T));
    for (const p of daftar) { let x = Infinity; for (const k in p.q) x = Math.min(x, (q[k] || 0) / p.q[k]); if (x > EPS && x < Infinity) { for (const k in p.q) q[k] -= p.q[k] * x; jml(w.s, p.f, x); } }
    uap.W = (uap.W || 0) + Math.max(0, (b.W || 0) - Math.max(0, z)); w.b = {};
    for (const f in w.m) if (f !== 'C2H5OH') { jml(w.s, f, w.m[f]); delete w.m[f]; }
  }

  /* ---------- Reaksi kering: memakai daftar reaksi yang sama dengan Lab campuran ---------- */
  const GAS = new Set(['CO2', 'CO', 'SO2', 'SO3', 'O2', 'N2', 'H2', 'NO', 'NH3', 'HCl', 'CH4']);
  const TAMBAHAN = [{ id: 'cuo-c', judul: 'Tembaga oksida dan karbon', syarat: { min: 800 }, pers: '2CuO + C -> 2Cu + CO2', bahaya: 1 }, { id: 'fe2o3-c', judul: 'Bijih besi dan karbon', syarat: { min: 950 }, pers: '2Fe2O3 + 3C -> 4Fe + 3CO2', bahaya: 1 }];
  const KERING = [...REAKSI.filter(r => r.pers && r.isi.every(i => PER_SIM[i] || i === 'lilin') && !r.syarat.listrik && !(r.syarat.min < 100 && !r.syarat.api) && !(r.syarat.maks <= 400)), ...TAMBAHAN].map(r => ({ ...r, sisi: uraiPers(r.pers) }));
  const PASANGAN = KERING.filter(r => r.sisi[0].every(({ f }) => !GAS.has(f)));
  KERING.sort((a, b) => PASANGAN.includes(b) - PASANGAN.includes(a));
  function kering(w, api, bagian = 1) {
    const hasil = []; if (basah(w)) return hasil;
    const udara = w.tutup ? {} : { O2: Infinity, N2: Infinity }, punya = f => (w.s[f] || 0) + (w.g[f] || 0) + (udara[f] || 0);
    const terlindung = new Set(); for (const r of PASANGAN) if (r.sisi[0].every(({ f }) => (w.s[f] || 0) > 1e-6)) r.sisi[0].forEach(({ f }) => terlindung.add(f)); // zat yang tercampur rapat bereaksi dulu dengan pasangannya
    for (const r of KERING) {
      const [kiri, kanan] = r.sisi; if (!kiri.every(({ f }) => punya(f) > 1e-9) || kiri.every(({ f }) => GAS.has(f)) || (!PASANGAN.includes(r) && kiri.some(({ f }) => terlindung.has(f)))) continue;
      if (!(w.T >= r.syarat.min || (api && r.syarat.api))) continue;
      if (r.bahaya === 2 || r.fx?.ledak) { hasil.push({ tolak: r }); continue; }
      let x = Math.min(...kiri.map(({ n, f }) => punya(f) / n)) * bagian; if (!(x > 1e-10) || x === Infinity) continue;
      let H = 0; for (const { n, f } of kiri) { if (w.s[f]) jml(w.s, f, -n * x); else if (w.g[f]) jml(w.g, f, -n * x); H -= n * x * (GAS.has(f) ? HGAS[f] ?? HF[f] ?? 0 : Hsol(f)); }
      const keluarGas = {}; for (const { n, f } of kanan) { H += n * x * (f === 'H2O' ? -241.8 : GAS.has(f) ? HGAS[f] ?? HF[f] ?? 0 : Hsol(f)); if (f === 'H2O') { if (w.tutup) jml(w.b, 'W', n * x); else keluarGas.H2O = n * x; } else if (GAS.has(f)) { if (w.tutup) jml(w.g, f, n * x); keluarGas[f] = n * x; } else jml(w.s, f, n * x); }
      if (kanan.every(({ f }) => f === 'H2O' || GAS.has(f) || HF[f] != null)) w.T = Math.min(1500, w.T - H * 1000 / kapasitas(w) * 0.35); // sebagian besar panas lari ke udara
      hasil.push({ r, x, H, gas: keluarGas });
    }
    return hasil;
  }
  function uraikan(w, lepas, cat) {
    for (const f of Object.keys(w.s)) {
      const u = URAI[f]; if (!u || w.T < u[0]) continue; const [t, ke] = u, air = basah(w); if (air && t > 100) continue;
      let H = -Hsol(f); for (const p in ke) H += ke[p] * (p === 'H2O' ? (air ? Zat.H_AIR : -241.8) : GAS.has(p) ? HGAS[p] ?? HF[p] : Hsol(p));
      const x = H > 0 ? Math.min(w.s[f], kapasitas(w) * Math.max(w.T - t, 0.5) / (H * 1000)) : w.s[f] * 0.5, n = w.s[f] - x < 1e-6 ? w.s[f] : x;
      jml(w.s, f, -n); for (const p in ke) { if (p === 'H2O') { if (air || w.tutup) jml(w.b, 'W', ke[p] * n); else lepas.H2O = (lepas.H2O || 0) + ke[p] * n; } else if (GAS.has(p)) keluar(w, lepas, p, ke[p] * n); else jml(w.s, p, ke[p] * n); }
      w.T = Math.max(Math.min(t, w.T), w.T - H * n * 1000 / kapasitas(w)); cat.push(['urai', f, ke, n]);
    }
  }
  /* Garam yang akan terurai di atas suhu ini, tetapi data peruraiannya belum ada di sini. Pemanasan berhenti di batas ini supaya hasilnya tidak ditebak. */
  function batasData(w) {
    let T = Infinity, zat = null; for (const f in w.s) {
      const p = PADAT[f]; if (!p || URAI[f] || w.s[f] < 1e-6) continue; const k = p.q || {}, berat = Object.keys(k).some(x => ['Al', 'Zn', 'Fe2', 'Fe3', 'Ni', 'Sn', 'Cu', 'Ag'].includes(x));
      const t = k.Cit || f === 'C6H8O7' ? 170 : k.NH4 || k.NH3 ? 200 : k.Ac ? 300 : berat && (k.CO3 || /OH/.test(f)) ? 150 : berat && k.SO4 ? 600 : berat && (k.Cl || k.Br || k.I || k.F) ? 300 : k.CO3 && (k.Sr || k.Ba) ? 1000 : Infinity; if (t < T) { T = t; zat = f; }
    }
    return { T, zat };
  }
  /* Beri panas q joule. uap = mol zat yang mendidih keluar. */
  function panaskan(w, q, uap = {}, maksT = 1200, pelat = 1) {
    const awal = salin(w), lepas = {}, cat = [], T0 = w.T, info = {}; let berhenti = null; const l = q > 0 && larangPanas(w); if (l) return { tolak: l, bahaya: true };
    for (let n = 0; n < 400 && q > 0.01; n++) {
      const cair = (w.b.W || 0) + (w.m.C2H5OH || 0) > 1e-5, C = kapasitas(w);
      if (!cair) { const bt = batasData(w); if (bt.T < maksT) { maksT = Math.max(bt.T, Math.min(w.T, maksT)); if (w.T + q / C >= bt.T) berhenti = `${Zat.namaZat(bt.zat)} mulai terurai atau menguap pada suhu yang lebih tinggi. Data hasilnya belum ada di meja ini, jadi pemanasan berhenti di ${Math.round(maksT)} °C.`; } const naik = Math.min(q / C, Math.max(0, maksT - w.T)); w.T += naik; q = 0; break; }
      if (w.tutup && w.T > 60) { berhenti = 'Gelas tertutup tidak dipanaskan sampai mendidih karena tekanannya bisa memecahkan gelas. Buka tutupnya dulu.'; break; }
      const d = titikDidih(w); if (maksT <= d.T) { w.T = Math.min(maksT, w.T + q / C); q = 0; break; }
      if (w.T < d.T - 0.02) { const pakai = Math.min(q, (d.T - w.T) * C); w.T += pakai / C; q -= pakai; if (w.b.CO3 || Object.keys(w.s).length) larutkan(w, lepas); continue; }
      const so4 = w.b.SO4 && basah(w) ? setimbang(w.b, 100).d.H : 0;
      if (so4 > 4 && w.b.SO4 / kgAir(w.b) > 4) { berhenti = 'Air hampir habis dan yang tersisa asam sulfat pekat. Pemanasan dihentikan karena berbahaya.'; break; }
      const u = uapkan(w, q / 40700, pelat, info); let pakai = 0; for (const k in u) { uap[k] = (uap[k] || 0) + u[k]; pakai += u[k] * Q_UAP[k] * 1000; } q -= pakai; w.T = titikDidih(w)?.T ?? w.T; if (pakai <= 0) break;
      const ion = Object.keys(w.b).reduce((t, k) => k === 'W' ? t : t + w.b[k], 0) + Object.values(w.m).reduce((a, b) => a + b, 0) - (w.m.C2H5OH || 0);
      if ((w.b.W || 0) < Math.max(2e-4, ion * 0.35) && (w.m.C2H5OH || 0) < 1e-3) { if (w.m.C2H5OH) { uap.C2H5OH = (uap.C2H5OH || 0) + w.m.C2H5OH; delete w.m.C2H5OH; } keringkan(w, uap); cat.push(['kering']); }
      else if (n % 4 === 0) larutkan(w, lepas);
    }
    larutkan(w, lepas); redoks(w, lepas, cat); uraikan(w, lepas, cat); const bakar = kering(w, false, 0.5);
    const h = susun(awal, w, lepas, cat, 0, T0); return Object.assign(h, { uap, bakar, berhenti, Tuap: info.T });
  }
  /* mendingin (atau menghangat) ke arah suhu ruang */
  function ruang(w, detik, k = 1) { const awal = salin(w), lepas = {}, cat = [], T0 = w.T; w.T = 25 + (w.T - 25) * Math.exp(-detik * 0.45 * k / kapasitas(w)); if (Math.abs(w.T - 25) < 0.02) w.T = 25; if (Math.abs(w.T - (w.larutLn.T ?? 25)) > 0.5) { w.larutLn.T = w.T; larutkan(w, lepas); } return susun(awal, w, lepas, cat, 0, T0); }

  /* ---------- Percikan api ---------- */
  function percik(w) {
    const l = larangPanas(w); if (l) return { tolak: l, bahaya: true };
    const awal = salin(w), lepas = {}, cat = [], T0 = w.T, e = w.m.C2H5OH || 0; let nyala = null, bakar = [];
    if (e > 0) {
      const frak = x => x * 58.4 / (x * 58.4 + (w.b.W || 0) * 18.07), f0 = frak(e);
      if (w.tutup) cat.push(['tertutup']);
      else if (f0 >= 0.45) { const sisa = 0.2 * (w.b.W || 0) * 18.07 / 0.8 / 58.4, x = Math.max(0, e - sisa); jml(w.m, 'C2H5OH', -x); lepas.CO2 = 2 * x; lepas.H2O = 3 * x; w.T = Math.min(75, w.T + 25); nyala = '#6f9cff'; cat.push(['alkohol', x, f0]); }
      else cat.push(['encer', f0]);
    } else if (!basah(w)) { bakar = kering(w, true, 1); const r = bakar.find(b => b.r); if (r) nyala = r.r.fx?.api || '#ffb35c'; }
    larutkan(w, lepas); return Object.assign(susun(awal, w, lepas, cat, 0, T0), { bakar, nyala });
  }

  /* ---------- Listrik (elektrode karbon) ---------- */
  function daya(w) { if (!basah(w)) return 0; const sp = setimbang(w.b, w.T); let t = sp.d.H * 3.5 + sp.d.OH * 2; for (const k in sp.d) if (KATION[k]) t += sp.d[k] * KATION[k][0] * 0.55; for (const a in ANION) if (w.b[a]) ANION[a][2].forEach((_, i) => t += (sp.beb[a + i] || 0) * (ANION[a][0] - ANION[a][1].length + i) * 0.65); if (sp.d.NH4) t += sp.d.NH4 * 0.73; return t * 10; } // S/m, perkiraan
  function listrik(w, coulomb) {
    const l = larangPanas(w); if (l && !/nitrat/.test(l)) return { tolak: l, bahaya: true };
    const awal = salin(w), lepas = {}, cat = [], T0 = w.T, s = daya(w), I = Math.min(2, 0.35 * s);
    if (!basah(w)) return Object.assign(susun(awal, w, lepas, cat, 0, T0), { arus: 0, logam: Object.keys(w.s).some(f => LOGAM[f]) });
    let e = coulomb * I / 2 / 96485; if (I < 0.01) return Object.assign(susun(awal, w, lepas, cat, 0, T0), { arus: I });
    for (let n = 0; n < 30 && e > 1e-9; n++) {
      const kg = kgAir(w.b), kation = [['Ag', 1, 'Ag'], ['Fe3', 1, null], ['Cu', 2, 'Cu'], ['Sn', 2, 'Sn'], ['Ni', 2, 'Ni'], ['Zn', 2, 'Zn']].find(([k]) => (w.b[k] || 0) / kg > 0.002);
      const anion = [['I', 0.005], ['Br', 0.05], ['Cl', 0.5]].find(([a, c]) => (w.b[a] || 0) / kg > c), langkah = Math.min(e, kation ? w.b[kation[0]] * kation[1] * 0.25 + 1e-8 : e, anion ? w.b[anion[0]] * 0.25 + 1e-8 : e);
      if (kation) { const [k, z, f] = kation; jml(w.b, k, -langkah / z); if (f) jml(w.s, f, langkah / z); else jml(w.b, 'Fe2', langkah); cat.push(['katode', k, langkah]); } else { keluar(w, lepas, 'H2', langkah / 2); cat.push(['katode', 'H2', langkah]); }
      if (anion) { const a = anion[0]; jml(w.b, a, -langkah); if (a === 'I') jml(w.m, 'I2', langkah / 2); else keluar(w, lepas, a + '2', langkah / 2); cat.push(['anode', a, langkah]); } else { jml(w.b, 'W', -langkah / 2); keluar(w, lepas, 'O2', langkah / 4); cat.push(['anode', 'O2', langkah]); }
      if (!kation) jml(w.b, 'W', 0); e -= langkah;
    }
    larutkan(w, lepas); return Object.assign(susun(awal, w, lepas, cat, 0, T0), { arus: I });
  }

  /* ---------- Didiamkan: hal-hal yang butuh waktu lama ---------- */
  function diamkan(w, jam) {
    const awal = salin(w), lepas = {}, cat = [], T0 = w.T; w.T = 25;
    if (w.x.ragi && w.m.C12H22O11 && basah(w)) {
      const v = volCair(w), maks = Math.max(0, 0.14 * v / 58.4 - (w.m.C2H5OH || 0)) / 4, x = Math.min(w.m.C12H22O11 * (1 - Math.exp(-jam / 30)), maks, w.x.ragi * jam * 2e-4);
      if (x > 1e-7) { jml(w.m, 'C12H22O11', -x); jml(w.m, 'C2H5OH', 4 * x); jml(w.b, 'W', -x); keluar(w, lepas, 'CO2', 4 * x); cat.push(['ragi', x]); } else if (maks < 1e-6) cat.push(['ragiMati']);
    }
    if (w.s.Fe && basah(w) && !w.tutup) { const x = w.s.Fe * (1 - Math.exp(-jam / 1500)) * ((w.b.Cl || 0) > 0.001 ? 3 : 1); if (x > 1e-8 && pH(w) < 11) { jml(w.s, 'Fe', -x); jml(w.s, 'FeO(OH)', x); jml(w.b, 'W', -x / 2); cat.push(['karat', x]); } else cat.push(['karatTahan']); }
    if (jam >= 24) for (const k of ['Ag']) if (w.s[k] && w.s.S && !basah(w)) { const x = Math.min(w.s.Ag / 2, w.s.S) * 0.1; jml(w.s, 'Ag', -2 * x); jml(w.s, 'S', -x); jml(w.s, 'Ag2S', x); cat.push(['kusam', x]); }
    larutkan(w, lepas); return susun(awal, w, lepas, cat, 0, T0);
  }

  /* ---------- Pemisahan ---------- */
  function saring(w) { const residu = baru('Sisa di kertas'); residu.T = w.T; residu.asal = { ...w.asal }; for (const o of ['s']) { residu.s = w.s; w.s = {}; } for (const k of ['ragi', 'dadih']) if (w.x[k]) { residu.x[k] = w.x[k]; delete w.x[k]; } return residu; }
  function corong(w) { const atas = baru('Lapisan atas'); atas.T = w.T; atas.asal = { ...w.asal }; if (w.x.minyak && !w.x.sabun) { atas.x.minyak = w.x.minyak; delete w.x.minyak; return atas; } return null; }
  function magnet(w) { const r = baru('Tertarik magnet'); r.T = w.T; r.asal = { ...w.asal }; for (const f of ['Fe', 'Ni', 'Co', 'Fe3O4']) if (w.s[f]) { r.s[f] = w.s[f]; delete w.s[f]; } return r; }
  /* embun uap -> masuk wadah penampung */
  function embunkan(tampung, u, T = 25) { const w = baru(); w.T = T; for (const k in u) if (k === 'C2H5OH') w.m[k] = u[k]; else w.b[k] = u[k]; const Ca = kapasitas(tampung), Cb = kapasitas({ ...w, cp: 0 }), T0 = tampung.T; gabung(tampung, w); tampung.T = (T0 * Ca + T * Cb) / (Ca + Cb); larutkan(tampung, {}); }

  /* ---------- Cahaya: serapan dan warna larutan ---------- */
  function penyerap(w) { // [kunci spektrum, M]
    const v = volCair(w) / 1000; if (!(v > 0) || !basah(w)) return []; const sp = setimbang(w.b, w.T), k = kgAir(w.b) / v, r = [], t = (n, c) => { if (c > 1e-12) r.push([n, c]); };
    t('Cu', (sp.d.Cu || 0) * k); t('CuNH3', (sp.bent['Cu.NH3'] || 0) * k); t('Ni', (sp.d.Ni || 0) * k); t('NiNH3', (sp.bent['Ni.NH3'] || 0) * k); t('Fe2', (sp.d.Fe2 || 0) * k); t('Fe3', ((sp.d.Fe3 || 0) * 0.15 + (sp.bent.Fe3OH || 0) + (sp.bent['Fe3.Ac'] || 0) * 2 + (sp.bent['Fe3.Cit'] || 0) * 0.6) * k); t('I2', (w.m.I2 || 0) / v);
    for (const i in w.i) { const c = w.i[i] / v; if (i === 'KU') { const p = sp.pH, pk = [3, 6.3, 8.2, 11.3], f = [1, 0, 0, 0, 0]; let s = 1, u = 1; pk.forEach((q, n) => { u *= p10(p - q); f[n + 1] = u; s += u; }); f.forEach((x, n) => t('KU' + (n + 1), c * x / s)); } else { const [, pk, a, bb] = INDIKATOR[i], fb = 1 / (1 + p10(pk - sp.pH)); if (a) t(a, c * (1 - fb)); if (bb) t(bb, c * fb * (i === 'PP' && sp.pH > 12.5 ? Math.max(0.05, 1 - (sp.pH - 12.5) * 0.7) : 1)); } }
    return r;
  }
  const serapan = (py, nm) => { let a = 0; for (const [k, c] of py) for (const [p, e, l] of SPEKTRUM[k]) a += c * e * Math.exp(-(((nm - p) / l) ** 2) / 2); return a; };
  const g1 = (x, m, a, b) => Math.exp(-(((x - m) / (x < m ? a : b)) ** 2) / 2);
  const CIE = Array.from({ length: 31 }, (_, i) => { const n = 400 + i * 10; return [n, 1.056 * g1(n, 599.8, 37.9, 31) + 0.362 * g1(n, 442, 16, 26.7) - 0.065 * g1(n, 501.1, 20.4, 26.2), 0.821 * g1(n, 568.8, 46.9, 40.5) + 0.286 * g1(n, 530.9, 16.3, 31.1), 1.217 * g1(n, 437, 11.8, 36) + 0.681 * g1(n, 459, 26, 13.8)]; });
  const XYZ0 = CIE.reduce((t, [, x, y, z]) => [t[0] + x, t[1] + y, t[2] + z], [0, 0, 0]);
  function warnaDari(py, cm = 4) { // cahaya putih menembus larutan -> [r,g,b] 0..255
    let X = 0, Y = 0, Z = 0; for (const [n, x, y, z] of CIE) { const t = p10(-serapan(py, n) * cm); X += x * t; Y += y * t; Z += z * t; }
    X *= 0.9505 / XYZ0[0]; Y /= XYZ0[1]; Z *= 1.089 / XYZ0[2];
    return [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z].map(v => { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)); });
  }
  const warna = w => warnaDari(penyerap(w));

  const tekanan = w => w.tutup ? 101.325 + Object.values(w.g).reduce((a, b) => a + b, 0) * R * (w.T + 273.15) / Math.max(0.05, V_TUTUP - volume(w) / 1000) : 101.325;
  function atom(w, lepas = {}) { // untuk menguji hukum kekekalan
    const t = {}, tb = (f, n) => { const a = hitungAtom(f); for (const s in a) t[s] = (t[s] || 0) + a[s] * n; };
    for (const k in w.b) tb(k === 'W' ? 'H2O' : k === 'NH3' ? 'NH3' : ANION[k] ? ANION[k][5] : k.replace(/\d/, ''), w.b[k]); t.H = (t.H || 0) - muatan(w.b);
    for (const o of [w.s, w.m, w.g, lepas]) for (const f in o) tb(f, o[f]); return t;
  }
  return { baru, salin, dariRak, tuang, campurkan, panaskan, ruang, percik, listrik, diamkan, saring, corong, magnet, embunkan, uapkan, didih, titikDidih, pH, basah, massa, mPadat, volume, volCair, kapasitas, kosong, setimbang, spes, larutkan, redoks, entalpi, penyerap, serapan, warna, warnaDari, tekanan, daya, atom, zarah, kgAir, Mz, muatan, KAP, KERING, larang, larangPanas };
})();
