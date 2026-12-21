/* LAPISAN FISIKA untuk meja Tekanan & Fenomena Gelombang.
   Berisi empat model abstrak, rumus pembanding, dan analisis hasil. Tidak menyentuh tampilan.
   Tidak ada nama zat, campuran, atau takaran: "gas" di sini adalah gas ideal dengan γ = 1,4.
   Model gas dan kejut memakai satuan SI (udara, tabung 1 m). Deflagrasi dan detonasi memakai medium fiktif, jadi hasilnya kelipatan keadaan awal. */
const Gelombang = (() => {
  const g = 1.4, R = 287.05, T0 = 293.15, P0 = 101.325, L = 1, akar = Math.sqrt(R * T0), c0 = Math.sqrt(g);
  const SI = { nama: 'SI', p: [P0, 'kPa'], T: [T0, 'K'], v: [akar, 'm/s'], t: [1000 * L / akar, 'ms'], x: [L, 'm'], E: [P0 * L, 'kJ/m²'] };
  const REL = { nama: 'relatif', p: [1, '× p₀'], T: [1, '× T₀'], v: [1 / c0, '× c₀'], t: [c0, '× L/c₀'], x: [1, '× L'], E: [1, '× p₀L'] };

  /* ---------- Rumus pembanding ---------- */
  const kejut = M => ({ p: (2 * g * M * M - (g - 1)) / (g + 1), r: (g + 1) * M * M / ((g - 1) * M * M + 2), get T() { return this.p / this.r; } }); // hubungan kejut normal (NASA)
  function tabungKejut(P) { // tabung kejut ideal, suhu kedua sisi sama: cari Mach sehingga tekanan pendorong = P
    let a = 1, b = 10; for (let i = 0; i < 80; i++) { const M = (a + b) / 2, k = 1 - (g - 1) / (g + 1) * (M - 1 / M); const x = k <= 0 ? Infinity : kejut(M).p * k ** (-2 * g / (g - 1)); if (x < P) a = M; else b = M; } return a;
  }
  function cj(q) { // Chapman–Jouguet, γ sama di kedua sisi, q dalam satuan R·T₀
    const H = (g * g - 1) * q / (2 * g), M = Math.sqrt(1 + H) + Math.sqrt(H), p = (1 + g * M * M) / (1 + g), r = (1 + g) * M * M / (1 + g * M * M); return { M, p, r, T: p / r };
  }
  const volumeTetap = q => 1 + (g - 1) * q;                 // tekanan akhir / p₀ setelah semua terbakar di wadah tertutup
  const tekananTetap = q => 1 + (g - 1) / g * q;            // suhu hasil / T₀ bila tekanannya tetap
  const lamaBakar = (S, q, tutup) => { let t = 0; const pe = volumeTetap(q); for (let i = 0; i < 400; i++) t += 1 / 400 / (S * (tutup ? (1 + (pe - 1) * (i + 0.5) / 400) ** (1 / g) : tekananTetap(q))); return t; };

  /* ---------- Empat model ---------- */
  const MODEL = {
    gas: {
      id: 'gas', kode: 'Model A', nama: 'Ekspansi gas', satuan: SI, reaksi: false,
      ringkas: 'Gas ditambahkan di ujung kiri tabung. Titik putih menandai gas yang sudah ada sejak awal. Tidak ada reaksi yang merambat.',
      atur: [['jumlah', 'Jumlah gas tambahan', 0.2, 2, 0.1, 1, '× isi awal'], ['lama', 'Lama pelepasan', 3, 120, 1, 60, 'ms']],
      ujung: 'tutup',
      siapkan({ jumlah, lama, ujung }) {
        const tau = lama / SI.t[0], lebar = 0.08;
        return { N: 240, ujung, akhir: ujung === 'tutup' ? Math.max(tau * 1.25, 3) : tau + 4 * L / c0 + 0.6, awal: () => ({ r: 1, p: 1 }),
          sumber(k, dt, t) { if (t >= tau) return; const d = Math.min(dt, tau - t) * jumlah / tau, n = Math.round(lebar * k.N), rr = d / (n * k.dx); for (let i = k.G; i < k.G + n; i++) { k.r[i] += rr; k.E[i] += rr * g / (g - 1); } k.masuk += d; k.energiMasuk += d * g / (g - 1); } };
      },
      teori: ({ jumlah, ujung }) => [ujung === 'tutup' ? { apa: 'Tekanan akhir', nilai: 1 + g * jumlah, jenis: 'p', rumus: 'p = p₀ (1 + γ·n)', ukur: 'pRata' } : { apa: 'Tekanan akhir', nilai: 1, jenis: 'p', rumus: 'p → p₀ karena ujungnya terbuka, dirata-rata satu ayunan', ukur: 'pRata' }]
    },
    deflagrasi: {
      id: 'deflagrasi', kode: 'Model B', nama: 'Deflagrasi', satuan: REL, reaksi: true,
      ringkas: 'Front reaksi merambat lebih lambat daripada suara di dalam medium fiktif.',
      atur: [['q', 'Energi reaksi', 4, 16, 1, 10, '× R·T₀'], ['S', 'Kecepatan rambat', 0.04, 0.15, 0.01, 0.08, '× c₀']],
      ujung: 'tutup',
      siapkan({ q, S, ujung }) {
        const s = S * c0, w = 0.025;
        return { N: 240, ujung, akhir: lamaBakar(s, q, ujung === 'tutup') * 1.18, awal: () => ({ r: 1, p: 1 }),
          sumber(k, dt) {
            const xf = k.simpan.xf ?? 0.01, d = Math.min(k.N - 1, Math.max(0, Math.round((xf + 1.5 * w) / k.dx))), maju = xf + (k.u[d + k.G] + s) * dt; k.simpan.xf = Math.max(xf, maju);
            for (let i = 0; i < k.N; i++) { const j = i + k.G, tuju = Math.min(1, Math.max(0, (k.simpan.xf - (i + 0.5) * k.dx) / w + 0.5)), dz = tuju - k.y[j]; if (dz > 0) { k.z[j] += k.r[j] * dz; k.E[j] += k.r[j] * dz * q; k.lepas += k.r[j] * dz * q * k.dx; } }
          } };
      },
      teori: ({ q, S, ujung }) => [ujung === 'tutup' ? { apa: 'Tekanan akhir', nilai: volumeTetap(q), jenis: 'p', rumus: 'p = p₀ [1 + (γ−1) q/RT₀]', ukur: 'pRata' } : { apa: 'Suhu hasil', nilai: tekananTetap(q), jenis: 'T', rumus: 'T = T₀ [1 + (γ−1) q/(γRT₀)]', ukur: 'THasil' }, { apa: 'Kecepatan muka reaksi terhadap gas di depannya', nilai: S * c0, jenis: 'v', rumus: 'nilai yang diatur (di bawah c₀)', ukur: 'Sreaksi' }]
    },
    detonasi: {
      id: 'detonasi', kode: 'Model C', nama: 'Detonasi', satuan: REL, reaksi: true,
      ringkas: 'Gelombang kejut memicu reaksi, dan reaksi menopang kejutnya. Medium fiktif.',
      atur: [['q', 'Energi reaksi', 6, 20, 1, 12, '× R·T₀']],
      ujung: 'terbuka', pemicu: 0.1, // bagian kiri berisi pemicu buatan, tidak ikut dihitung sebagai puncak
      siapkan({ q, ujung }) {
        const C = cj(q), D = C.M * c0, vn = kejut(C.M), Ti = 1 + 0.25 * (vn.T - 1), K = 90 * D / 5; // laju reaksi √(1−λ) supaya selesai dalam waktu terbatas
        return { N: 800, ujung, akhir: 1.45 / D, awal: x => x < 0.04 ? { r: 3.3 * C.p / C.T, p: 3.3 * C.p, z: 1 } : { r: 1, p: 1 },
          sumber(k, dt) { for (let i = k.G; i < k.G + k.N; i++) if (k.y[i] < 1 && k.p[i] / k.r[i] > Ti) { const s = Math.max(0, Math.sqrt(1 - k.y[i]) - K * dt / 2), dz = 1 - k.y[i] - s * s; k.z[i] += k.r[i] * dz; k.E[i] += k.r[i] * dz * q; k.lepas += k.r[i] * dz * q * k.dx; } } };
      },
      teori: ({ q }) => { const C = cj(q); return [{ apa: 'Kecepatan detonasi', nilai: C.M * c0, jenis: 'v', rumus: 'M = √(1+H) + √H, H = (γ²−1)q/(2γRT₀)', ukur: 'vKejut' }, { apa: 'Tekanan Chapman–Jouguet', nilai: C.p, jenis: 'p', rumus: 'p = p₀ (1 + γM²)/(1 + γ)', ukur: 'pCJ' }, { apa: 'Puncak von Neumann', nilai: kejut(C.M).p, jenis: 'p', rumus: 'hubungan kejut normal pada M detonasi', ukur: 'pPuncakFront' }]; }
    },
    kejut: {
      id: 'kejut', kode: 'Model D', nama: 'Gelombang kejut', satuan: SI, reaksi: false,
      ringkas: 'Sekat antara udara bertekanan tinggi dan udara biasa dibuka. Tidak ada reaksi.',
      atur: [['P', 'Tekanan sisi kiri', 2, 20, 1, 8, '× p₀']],
      ujung: 'terbuka',
      siapkan: ({ P, ujung }) => ({ N: 500, ujung, akhir: 1.05, awal: x => x < 0.3 ? { r: P, p: P } : { r: 1, p: 1 } }),
      teori: ({ P }) => { const M = tabungKejut(P), k = kejut(M); return [{ apa: 'Kecepatan kejut', nilai: M * c0, jenis: 'v', rumus: 'persamaan tabung kejut ideal', ukur: 'vKejut' }, { apa: 'Tekanan di belakang kejut', nilai: k.p, jenis: 'p', rumus: 'p₂/p₁ = [2γM² − (γ−1)]/(γ+1)', ukur: 'pBelakang' }, { apa: 'Suhu di belakang kejut', nilai: k.T, jenis: 'T', rumus: 'T₂/T₁ = (p₂/p₁)/(ρ₂/ρ₁)', ukur: 'TBelakang' }]; }
    }
  };

  /* ---------- Analisis: semua kesimpulan dihitung dari rekaman ---------- */
  const lereng = (t, x) => { const n = t.length; if (n < 4) return null; const a = t.reduce((s, v) => s + v, 0) / n, b = x.reduce((s, v) => s + v, 0) / n; let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { s1 += (t[i] - a) * (x[i] - b); s2 += (t[i] - a) ** 2; } return s2 ? s1 / s2 : null; };
  const JARAK = 6; // lebar sel untuk mengenali lompatan tajam
  function analisis(rek, model, aturan) {
    const { N, F, dx } = rek, xKejut = new Float32Array(F).fill(NaN), lompat = new Float32Array(F), mulai = Math.round((model.pemicu || 0) * N), xReaksi = new Float32Array(F).fill(NaN), rata = new Float32Array(F), pMaks = new Float32Array(F), arah = new Int8Array(F);
    for (let f = 0; f < F; f++) {
      const o = f * N; let s = 0, mx = 0, besar = 0, di = -1;
      for (let i = 0; i < N; i++) { const v = rek.p[o + i]; s += v; if (i >= mulai && v > mx) mx = v; if (i < N - JARAK) { const w = rek.p[o + i + JARAK], q = Math.max(v, w) / Math.min(v, w) - 1; if (q > besar) { besar = q; di = i; } } }
      rata[f] = s / N; pMaks[f] = mx;
      if (besar > 0.15 && f) { let a = di, b = 0; for (let i = di; i < di + JARAK; i++) { const d = Math.abs(rek.p[o + i + 1] - rek.p[o + i]); if (d > b) { b = d; a = i; } } xKejut[f] = (a + 1) * dx; lompat[f] = besar + 1; arah[f] = rek.p[o + di] > rek.p[o + di + JARAK] ? 1 : -1; }
      if (model.reaksi) for (let i = N - 1; i >= 0; i--) if (rek.z[o + i] >= 0.5) { const n = i < N - 1 ? rek.z[o + i + 1] : 0; xReaksi[f] = Math.min(1, (i + 0.5 + (rek.z[o + i] - 0.5) / Math.max(1e-6, rek.z[o + i] - n)) * dx); break; }
    }
    const akhirDari = model.id === 'gas' && aturan.ujung === 'terbuka' ? Math.max(1, Math.ceil((1 - 4 / c0 / rek.t[F - 1]) * (F - 1))) : Math.floor(F * 0.85); // tabung terbuka berayun dengan periode 4L/c
    const h = { pMaks: Math.max(...pMaks), pRata: rata.slice(akhirDari).reduce((a, b) => a + b, 0) / (F - akhirDari), pRataMaks: Math.max(...rata) }; let TM = 0; for (let f = 0; f < F; f++) for (let i = mulai; i < N; i++) if (rek.T[f * N + i] > TM) TM = rek.T[f * N + i]; h.TMaks = TM;
    // kejut ke kanan sebelum mencapai ujung
    let i0 = 0; const tk = [], xk = []; for (let f = 1; f < F; f++) { if (arah[f] === 1 && xKejut[f] > 0.4 && xKejut[f] < 0.93) { if (xk.length && xKejut[f] < xk[xk.length - 1] - 0.05) break; tk.push(rek.t[f]); xk.push(xKejut[f]); i0 = f; } else if (xk.length > 5) break; }
    if (tk.length >= 6) {
      h.vKejut = lereng(tk, xk); h.Mkejut = h.vKejut / c0; const fs = tk.length > 3 ? i0 - 1 : i0, x = xKejut[fs], j = Math.min(N - 1, Math.max(0, Math.round(x / dx) - 1 - Math.round(N * 0.03)));
      h.pBelakang = rek.p[fs * N + j]; h.TBelakang = rek.T[fs * N + j]; h.lompat = lompat[fs];
      let pk = 0; for (let f = i0 - Math.min(tk.length - 1, 60); f <= i0; f++) for (let i = 0; i < N; i++) if (rek.p[f * N + i] > pk && Math.abs((i + 0.5) * dx - xKejut[f]) < 0.05) pk = rek.p[f * N + i]; h.pPuncakFront = pk;
      if (!(h.Mkejut > 1)) { delete h.vKejut; delete h.Mkejut; }
    }
    if (model.reaksi) {
      // S: Mach muka reaksi; sr: laju massa yang bereaksi dibagi kerapatan gas di depannya
      const t = [], x = [], S = [], sr = []; for (let f = 1; f < F; f++) if (xReaksi[f] > 0.3 && xReaksi[f] < 0.8) { t.push(rek.t[f]); x.push(xReaksi[f]); if (t.length > 1) { const j = Math.min(N - 1, Math.round((xReaksi[f] + 0.06) / dx)), T = rek.T[f * N + j], v = (x[x.length - 1] - x[x.length - 2]) / (t[t.length - 1] - t[t.length - 2]) - rek.u[f * N + j]; S.push(v / Math.sqrt(g * T)); const w = Math.min(N - 1, Math.round((xReaksi[f] + 0.03) * N)); sr.push((rek.lepas[f] - rek.lepas[f - 1]) / aturan.q / (rek.t[f] - rek.t[f - 1]) / (rek.p[f * N + w] / rek.T[f * N + w])); } }
      h.vReaksi = lereng(t, x); S.sort((a, b) => a - b); h.Mreaksi = S[S.length >> 1]; h.Sreaksi = sr.reduce((a, b) => a + b, 0) / sr.length; h.jarakFront = h.vKejut ? Math.abs(x[x.length >> 1] - xKejut[rek.t.findIndex(v => v >= t[t.length >> 1])]) : null;
      if (h.vKejut) { const fs = rek.t.findIndex(v => v >= t[t.length - 1]); for (let i = Math.min(N - 1, Math.floor(xReaksi[fs] * N)); i > 0; i--) if (rek.z[fs * N + i] >= 0.9995) { h.pCJ = rek.p[fs * N + i]; break; } } // titik tempat reaksi selesai
      const f = Math.floor(F * 0.45); let n = 0, s = 0; for (let i = Math.round(N * 0.1); i < N; i++) if ((i + 0.5) * dx < xReaksi[f] - 0.06) { s += rek.T[f * N + i]; n++; } h.THasil = n ? s / n : null;
    }
    let tak = 0; for (let f = Math.floor(F * 0.05); f < F; f++) { let a = 1e9, b = 0; for (let i = 0; i < N; i++) { const v = rek.p[f * N + i]; if (v < a) a = v; if (v > b) b = v; } tak = Math.max(tak, b / a - 1); } h.takRata = tak;
    h.energi = rek.lepas[F - 1]; h.energiMasuk = rek.masuk[F - 1];
    const adaKejut = !!h.Mkejut, reaksi = h.energi > 0;
    h.jenis = reaksi && adaKejut && h.Mreaksi > 1 && h.jarakFront < 0.12 ? 'detonasi' : reaksi ? 'deflagrasi' : adaKejut ? 'kejut' : h.pRataMaks > 1.02 ? 'merata' : 'tetap';
    h.bukti = { naik: h.pMaks > 1.02, reaksi, adaKejut, supersonik: reaksi ? h.Mreaksi > 1 : null, menempel: reaksi && adaKejut ? h.jarakFront < 0.12 : null };
    // jejak butir penanda yang terbawa aliran
    const J = 64, jejak = new Float32Array(J * F); for (let j = 0; j < J; j++) jejak[j] = (j + 0.5) / J; for (let f = 1; f < F; f++) { const dt = rek.t[f] - rek.t[f - 1]; for (let j = 0; j < J; j++) { const x0 = jejak[(f - 1) * J + j], u1 = Gas1D.baca(rek, 'u', f - 1, x0), u2 = Gas1D.baca(rek, 'u', f, Math.min(1, x0 + u1 * dt)); jejak[f * J + j] = x0 > 1 ? 2 : Math.max(0, x0 + (u1 + u2) / 2 * dt); } }
    const teori = model.teori(aturan).map(b => ({ ...b, hasil: b.ukur ? h[b.ukur] ?? null : null }));
    return { h, xKejut, xReaksi, rata, pMaks, jejak, J, teori };
  }
  /* Waktu tekanan di satu titik naik dari 10% sampai 90% puncaknya, dan waktu tiba gelombang (melewati 50% lompatan pertama). */
  function sensor(rek, x) {
    const n = rek.F, v = new Float32Array(n), T = new Float32Array(n); let mx = 0; for (let f = 0; f < n; f++) { v[f] = Gas1D.baca(rek, 'p', f, x); T[f] = Gas1D.baca(rek, 'T', f, x); if (v[f] > mx) mx = v[f]; }
    let tiba = null, laju = 0; for (let f = 1; f < n; f++) { if (tiba === null && v[f] > v[0] * 1.15) tiba = rek.t[f - 1] + (rek.t[f] - rek.t[f - 1]) * (v[0] * 1.15 - v[f - 1]) / (v[f] - v[f - 1]); laju = Math.max(laju, (v[f] - v[f - 1]) / (rek.t[f] - rek.t[f - 1])); }
    return { p: v, T, puncak: mx, tiba, laju };
  }
  return { MODEL, analisis, sensor, kejut, cj, tabungKejut, volumeTetap, tekananTetap, g, c0, SI, REL, T0, P0 };
})();
