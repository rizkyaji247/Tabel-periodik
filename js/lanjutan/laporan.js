/* LAPORAN PERCOBAAN: menerima daftar bagian dari meja mana pun, lalu menampilkannya sebagai halaman, teks, atau PDF.
   Isi bagian: ['p', teks] · ['daftar', [teks]] · ['tabel', kepala, baris, lebarRelatif] · ['grafik', judul, opsi, legenda] · ['peta', judul, kanvas, keterangan] · ['tautan', [[nama, url]]] */
const Laporan = (() => {
  const aman = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function keHtml(L, el) {
    el.innerHTML = `<header><h2>${aman(L.judul)}</h2><p>${aman(L.anak)}</p></header>` + L.bagian.map((b, i) => `<section><h3>${i + 1}. ${aman(b.judul)}</h3>${b.isi.map((x, j) => ({
      p: () => `<p>${aman(x[1])}</p>`, daftar: () => `<ul>${x[1].map(t => `<li>${aman(t)}</li>`).join('')}</ul>`,
      tabel: () => `<div class="gulir"><table><thead><tr>${x[1].map(t => `<th scope="col">${aman(t)}</th>`).join('')}</tr></thead><tbody>${x[2].map(r => `<tr>${r.map((t, k) => k ? `<td>${aman(t)}</td>` : `<th scope="row">${aman(t)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`,
      grafik: () => `<figure><figcaption>${aman(x[1])}</figcaption><canvas data-g="${i},${j}" role="img" aria-label="${aman(x[1])}"></canvas><p class="leg">${x[3].map(s => `<span><i style="background:${s.warna}"></i>${aman(s.nama)}</span>`).join('')}</p></figure>`,
      peta: () => `<figure><figcaption>${aman(x[1])}</figcaption><div data-g="${i},${j}"></div><p>${aman(x[3])}</p></figure>`,
      tautan: () => `<ul>${x[1].map(([t, u]) => `<li><a href="${aman(u)}" target="_blank" rel="noopener">${aman(t)}</a></li>`).join('')}</ul>` })[x[0]]()).join('')}</section>`).join('');
    el.querySelectorAll('[data-g]').forEach(k => { const [i, j] = k.dataset.g.split(','), x = L.bagian[i].isi[j]; if (x[0] === 'grafik') Grafik.Kanvas(k, (c, w, h) => Grafik.garis(c, w, h, x[2])); else { const s = x[2]; s.setAttribute('role', 'img'); s.setAttribute('aria-label', x[1]); k.append(s); } });
  }
  function keTeks(L) {
    return [L.judul, L.anak, ...L.bagian.flatMap((b, i) => ['', `${i + 1}. ${b.judul}`, ...b.isi.flatMap(x => x[0] === 'p' ? [x[1]] : x[0] === 'daftar' ? x[1].map(t => '- ' + t) : x[0] === 'tabel' ? [x[1].join(' | '), ...x[2].map(r => r.join(' | '))] : x[0] === 'tautan' ? x[1].map(([t, u]) => `- ${t}: ${u}`) : [`[Grafik: ${x[1]}]`])])].join('\n');
  }
  function kePdf(L) {
    const D = PDFKecil.buat(L.judul), M = 54, W = D.W - 2 * M, BAWAH = D.H - 58; let y = 0; const RED = '#4a5652';
    const baru = () => { D.halaman(); y = M; }, muat = h => { if (y + h > BAWAH) baru(); };
    const par = (t, uk = 10.5, o = {}) => { const x = M + (o.masuk || 0); for (const [i, b] of D.bungkus(t, uk, o.tebal, W - (o.masuk || 0)).entries()) { muat(uk * 1.45); if (o.butir && !i) D.teks(x - 11, y + uk, '•', uk); D.teks(x, y + uk, b, uk, o); y += uk * 1.45; } y += o.jarak ?? 5; };
    baru(); par(L.judul, 21, { tebal: true, jarak: 2 }); par(L.anak, 10.5, { warna: RED, jarak: 6 }); D.garis(M, y, M + W, y, '#c65233', 1.5); y += 14;
    L.bagian.forEach((b, i) => {
      const f = b.isi[0][0]; muat(f === 'grafik' || f === 'peta' ? 235 : 60); y += 4; par(`${i + 1}. ${b.judul}`, 13, { tebal: true, jarak: 3 });
      for (const x of b.isi) {
        if (x[0] === 'p') par(x[1]);
        else if (x[0] === 'daftar') { x[1].forEach(t => par(t, 10.5, { masuk: 13, butir: true, jarak: 1.5 })); y += 4; }
        else if (x[0] === 'tautan') { x[1].forEach(([t, u]) => { par(t, 10.5, { masuk: 13, butir: true, jarak: 0 }); for (const g of D.bungkus(u, 9, false, W - 13)) { muat(13); D.teks(M + 13, y + 9, g, 9, { warna: '#0f6b5b' }); D.tautan(M + 13, y, D.lebar(g, 9), 12, u); y += 12.5; } y += 3; }); }
        else if (x[0] === 'tabel') {
          const uk = 9.3, tot = x[3].reduce((a, c) => a + c, 0), l = x[3].map(v => v / tot * W); let kx = M; const posisi = l.map(v => { const p = kx; kx += v; return p; });
          const baris = (r, tebal) => { const sel = r.map((t, k) => D.bungkus(t, uk, tebal || !k, l[k] - 8)), h = Math.max(...sel.map(s => s.length)) * uk * 1.35 + 7; if (y + h > BAWAH) { baru(); if (!tebal) baris(x[1], true); } if (tebal) D.kotak(M, y, W, h, '#eef1ef'); sel.forEach((s, k) => s.forEach((t, q) => D.teks(posisi[k] + 4, y + 3 + uk + q * uk * 1.35, t, uk, { tebal: tebal || !k }))); y += h; D.garis(M, y, M + W, y, '#d3d9d6', 0.6); };
          baris(x[1], true); x[2].forEach(r => baris(r)); y += 9;
        } else if (x[0] === 'grafik') {
          const sk = W / 660, h = 210 * sk; muat(h + 40); D.teks(M, y + 10.5, x[1], 10.5, { tebal: true }); y += 16; const o = { ...x[2], tema: Grafik.TEMA.terang, seri: x[2].seri.map((s, k) => ({ ...s, warna: Grafik.TEMA.terang.seri[s.ke ?? k] })) };
          D.pena(M, y, sk, c => Grafik.garis(c, 660, 210, o)); y += h + 3; let q = M; o.seri.forEach(s => { D.kotak(q, y + 3, 12, 3, s.warna); D.teks(q + 16, y + 8, s.nama, 9, { warna: RED }); q += 28 + D.lebar(s.nama, 9); }); y += 20;
        } else if (x[0] === 'peta') { const h = W * x[4].height / x[4].width; muat(h + 34); D.teks(M, y + 10.5, x[1], 10.5, { tebal: true }); y += 16; D.gambar(x[4], M, y, W, h); y += h + 4; par(x[3], 9, { warna: RED, jarak: 8 }); }
      }
    });
    for (let i = 0; i < D.jumlah; i++) { D.ke(i); D.teks(M, D.H - 32, L.kaki, 8.5, { warna: RED }); const t = `Halaman ${i + 1} dari ${D.jumlah}`; D.teks(M + W - D.lebar(t, 8.5), D.H - 32, t, 8.5, { warna: RED }); }
    return D.hasil();
  }
  /* Di versi artifact, unduhan harus lewat izin halaman; di versi lokal memakai tautan unduh biasa. */
  const izin = window.claude && window.claude.use ? window.claude.use('downloads') : null;
  async function unduh(nama, data, tipe) {
    const blob = new Blob([data], { type: tipe });
    if (izin) { const d = await izin; if (!d) return 'tidak-bisa'; try { await d.save({ filename: nama, data: blob }); return 'ok'; } catch (e) { return ['declined', 'rate_limited'].includes(e && e.code) ? 'batal' : 'tidak-bisa'; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); return 'ok';
  }
  return { keHtml, keTeks, kePdf, unduh };
})();
