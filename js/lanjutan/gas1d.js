/* MESIN SIMULASI: gas ideal satu dimensi di dalam tabung.
   Menyelesaikan persamaan Euler (kekekalan massa, momentum, energi) ditambah satu variabel kemajuan reaksi λ (0 = segar, 1 = habis bereaksi).
   Metode: volume hingga MUSCL-Hancock, pembatas minmod, fluks HLLC. Tidak menyentuh tampilan sama sekali.

   Satuan di dalam mesin tanpa dimensi: panjang tabung = 1, ρ₀ = 1, p₀ = 1, maka T/T₀ = p/ρ dan c₀ = √γ.
   Pengubahan ke satuan tampilan ada di model-gelombang.js.

   buat({ N, g, awal(x) -> {r,u,p,z}, ujung: 'tutup'|'terbuka', akhir, bingkai, sumber(k, dt, t) }) -> generator
   Generator menghasilkan kemajuan 0..1, lalu mengembalikan rekaman. */
const Gas1D = (() => {
  const minmod = (a, b) => a * b <= 0 ? 0 : Math.abs(a) < Math.abs(b) ? a : b;

  function* jalankan({ N = 400, g = 1.4, awal, ujung = 'tutup', akhir, bingkai = 480, sumber = null, cfl = 0.4 }) {
    const G = 2, M = N + 2 * G, dx = 1 / N, A = () => new Float64Array(M);
    const r = A(), m = A(), E = A(), z = A(), u = A(), p = A(), y = A();            // kekal: r,m,E,z ; primitif: u,p,y=λ
    const lr = A(), lu = A(), lp = A(), ly = A(), rr = A(), ru = A(), rp = A(), ry = A(); // nilai di sisi kiri/kanan sel
    const f0 = A(), f1 = A(), f2 = A(), f3 = A();
    for (let i = G; i < N + G; i++) {
      const s = awal((i - G + 0.5) * dx); r[i] = s.r; m[i] = s.r * (s.u || 0); E[i] = s.p / (g - 1) + 0.5 * s.r * (s.u || 0) ** 2; z[i] = s.r * (s.z || 0);
    }
    const F = bingkai + 1, rek = { N, F, dx, g, t: new Float64Array(F), p: new Float32Array(N * F), T: new Float32Array(N * F), u: new Float32Array(N * F), z: new Float32Array(N * F), lepas: new Float64Array(F), masuk: new Float64Array(F), kinetik: new Float64Array(F), dalam: new Float64Array(F), langkah: 0 };
    const k = { N, G, dx, g, r, m, E, z, u, p, y, lepas: 0, masuk: 0, energiMasuk: 0, simpan: {} }; // diberikan ke fungsi sumber
    const primitif = () => { for (let i = G; i < N + G; i++) { if (r[i] < 1e-6) r[i] = 1e-6; u[i] = m[i] / r[i]; p[i] = Math.max(1e-6, (g - 1) * (E[i] - 0.5 * m[i] * u[i])); y[i] = Math.min(1, Math.max(0, z[i] / r[i])); } };
    const tepi = () => {
      for (let j = 0; j < G; j++) {
        const a = G - 1 - j, b = G + j, c = N + G + j, d = N + G - 1 - j;
        r[a] = r[b]; u[a] = -u[b]; p[a] = p[b]; y[a] = y[b];                             // ujung kiri selalu dinding
        if (ujung === 'tutup') { r[c] = r[d]; u[c] = -u[d]; p[c] = p[d]; y[c] = y[d]; }
        else { const e = N + G - 1, cs = Math.sqrt(g * p[e] / r[e]); r[c] = r[e]; u[c] = u[e]; y[c] = y[e]; p[c] = u[e] >= cs ? p[e] : 1; } // terbuka ke udara luar p₀
      }
    };
    function catat(n, t) {
      rek.t[n] = t; let ek = 0, ed = 0; const o = n * N;
      for (let i = 0; i < N; i++) { const j = i + G; rek.p[o + i] = p[j]; rek.T[o + i] = p[j] / r[j]; rek.u[o + i] = u[j]; rek.z[o + i] = y[j]; ek += 0.5 * r[j] * u[j] * u[j]; ed += p[j] / (g - 1); }
      rek.kinetik[n] = ek * dx; rek.dalam[n] = ed * dx; rek.lepas[n] = k.lepas; rek.masuk[n] = k.energiMasuk;
    }
    primitif(); catat(0, 0);
    let t = 0, n = 1; const jeda = akhir / bingkai;
    while (n < F) {
      let v = 0; for (let i = G; i < N + G; i++) { const s = Math.abs(u[i]) + Math.sqrt(g * p[i] / r[i]); if (s > v) v = s; }
      let dt = cfl * dx / v, catatan = false; const target = n * jeda;
      if (t + dt >= target) { dt = target - t; catatan = true; }
      tepi();
      for (let i = 1; i < M - 1; i++) { // kemiringan lalu maju setengah langkah (Hancock)
        const dr = minmod(r[i] - r[i - 1], r[i + 1] - r[i]) / 2, du = minmod(u[i] - u[i - 1], u[i + 1] - u[i]) / 2, dp = minmod(p[i] - p[i - 1], p[i + 1] - p[i]) / 2, dy = minmod(y[i] - y[i - 1], y[i + 1] - y[i]) / 2, h = dt / dx;
        const r2 = r[i] - h * (u[i] * dr + r[i] * du), u2 = u[i] - h * (u[i] * du + dp / r[i]), p2 = p[i] - h * (u[i] * dp + g * p[i] * du), y2 = y[i] - h * u[i] * dy;
        const aman = r2 - Math.abs(dr) > 1e-6 && p2 - Math.abs(dp) > 1e-6;
        if (aman) { lr[i] = r2 - dr; rr[i] = r2 + dr; lu[i] = u2 - du; ru[i] = u2 + du; lp[i] = p2 - dp; rp[i] = p2 + dp; ly[i] = y2 - dy; ry[i] = y2 + dy; }
        else { lr[i] = rr[i] = r[i]; lu[i] = ru[i] = u[i]; lp[i] = rp[i] = p[i]; ly[i] = ry[i] = y[i]; }
      }
      for (let i = G; i <= N + G; i++) { // fluks HLLC di batas antara sel i-1 dan i
        const ra = rr[i - 1], ua = ru[i - 1], pa = rp[i - 1], ya = ry[i - 1], rb = lr[i], ub = lu[i], pb = lp[i], yb = ly[i];
        const ca = Math.sqrt(g * pa / ra), cb = Math.sqrt(g * pb / rb), Ea = pa / (g - 1) + 0.5 * ra * ua * ua, Eb = pb / (g - 1) + 0.5 * rb * ub * ub;
        const Sa = Math.min(ua - ca, ub - cb), Sb = Math.max(ua + ca, ub + cb);
        const S = (pb - pa + ra * ua * (Sa - ua) - rb * ub * (Sb - ub)) / (ra * (Sa - ua) - rb * (Sb - ub));
        if (Sa >= 0) { f0[i] = ra * ua; f1[i] = ra * ua * ua + pa; f2[i] = ua * (Ea + pa); }
        else if (Sb <= 0) { f0[i] = rb * ub; f1[i] = rb * ub * ub + pb; f2[i] = ub * (Eb + pb); }
        else if (S >= 0) { const q = ra * (Sa - ua) / (Sa - S); f0[i] = ra * ua + Sa * (q - ra); f1[i] = ra * ua * ua + pa + Sa * (q * S - ra * ua); f2[i] = ua * (Ea + pa) + Sa * (q * (Ea / ra + (S - ua) * (S + pa / (ra * (Sa - ua)))) - Ea); }
        else { const q = rb * (Sb - ub) / (Sb - S); f0[i] = rb * ub + Sb * (q - rb); f1[i] = rb * ub * ub + pb + Sb * (q * S - rb * ub); f2[i] = ub * (Eb + pb) + Sb * (q * (Eb / rb + (S - ub) * (S + pb / (rb * (Sb - ub)))) - Eb); }
        f3[i] = f0[i] * (f0[i] >= 0 ? ya : yb);
      }
      const h = dt / dx;
      for (let i = G; i < N + G; i++) { r[i] -= h * (f0[i + 1] - f0[i]); m[i] -= h * (f1[i + 1] - f1[i]); E[i] -= h * (f2[i + 1] - f2[i]); z[i] -= h * (f3[i + 1] - f3[i]); }
      primitif(); if (sumber) { sumber(k, dt, t); primitif(); }
      t += dt; rek.langkah++;
      if (catatan) { t = target; catat(n++, t); if (n % 6 === 0) yield n / F; }
    }
    return rek;
  }

  /* Baca satu besaran di posisi x (0..1) pada bingkai f (boleh pecahan). */
  function baca(rek, nama, f, x) {
    const a = rek[nama], N = rek.N, q = Math.max(0, Math.min(N - 1.001, x * N - 0.5)), i = Math.floor(q), s = q - i, f0 = Math.max(0, Math.min(rek.F - 1, Math.floor(f))), f1 = Math.min(rek.F - 1, f0 + 1), w = Math.max(0, Math.min(1, f - f0));
    const n = k => a[k * N + i] * (1 - s) + a[k * N + i + 1] * s;
    return n(f0) * (1 - w) + n(f1) * w;
  }
  return { jalankan, baca, sekaligus(o) { const g = jalankan(o); let h; do h = g.next(); while (!h.done); return h.value; } };
})();
