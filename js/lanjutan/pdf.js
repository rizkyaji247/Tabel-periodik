/* PEMBUAT PDF kecil tanpa pustaka luar: teks Helvetica, simbol, garis, gambar JPEG, dan tautan. */
const PDFKecil = (() => {
  const N = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const B = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  const SIM = { 'γ': [0x67, 411], 'ρ': [0x72, 549], 'λ': [0x6c, 549], '√': [0xd6, 549], '≈': [0xbb, 549], '→': [0xae, 987], '≤': [0xa3, 549], '≥': [0xb3, 549], '−': [0x2d, 549], 'Δ': [0x44, 612] };
  const WIN = { '×': [0xd7, 584], '²': [0xb2, 333], '³': [0xb3, 333], '°': [0xb0, 400], '±': [0xb1, 584], '–': [0x96, 556], '—': [0x97, 1000], '·': [0xb7, 278], '•': [0x95, 350], '’': [0x92, 222], '“': [0x93, 333], '”': [0x94, 333], '…': [0x85, 1000], 'é': [0xe9, 556], 'ö': [0xf6, 556], '\u00a0': [32, 278] };
  function potong(teks, tebal) { // pecah menjadi potongan per jenis huruf
    const h = []; for (const ch of teks) {
      let f = tebal ? 'F2' : 'F1', b, w, bawah = false; const k = ch.charCodeAt(0), s = '₀₁₂₃₄₅₆₇₈₉'.indexOf(ch);
      if (s >= 0) { b = 48 + s; w = 556 * 0.68; bawah = true; } else if (SIM[ch]) { [b, w] = SIM[ch]; f = 'F3'; } else if (WIN[ch]) [b, w] = WIN[ch]; else if (k >= 32 && k < 127) { b = k; w = (tebal ? B : N)[k - 32]; } else { b = 63; w = 556; }
      const a = h[h.length - 1]; if (a && a.f === f && a.bawah === bawah) { a.b.push(b); a.w += w; } else h.push({ f, b: [b], w, bawah });
    } return h;
  }
  const lebar = (t, uk, tebal) => potong(t, tebal).reduce((s, p) => s + p.w, 0) * uk / 1000;
  const esc = b => b.map(x => x === 40 || x === 41 || x === 92 ? '\\' + String.fromCharCode(x) : String.fromCharCode(x)).join('');
  const n = v => +v.toFixed(3) + '';
  const wrn = s => { if (s[0] === '#') return [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16) / 255).map(n).join(' '); return s.match(/[\d.]+/g).slice(0, 3).map(x => n(x / 255)).join(' '); };
  function bungkus(t, uk, tebal, maks) { const h = []; for (const par of t.split('\n')) { let b = ''; for (let k of par.split(' ')) { while (lebar(k, uk, tebal) > maks) { let i = k.length; while (i > 1 && lebar(k.slice(0, i), uk, tebal) > maks) i--; if (b) h.push(b); b = ''; h.push(k.slice(0, i)); k = k.slice(i); } const c = b ? b + ' ' + k : k; if (b && lebar(c, uk, tebal) > maks) { h.push(b); b = k; } else b = c; } h.push(b); } return h; }
  function buat(judul) {
    const W = 595.28, H = 841.89, hal = [], gbr = []; let isi, taut;
    const teks = (x, y, t, uk, { tebal, warna = '#151b19', balik } = {}) => { let q = x; for (const p of potong(t, tebal)) { const u = p.bawah ? uk * 0.68 : uk, dy = p.bawah ? uk * 0.16 : 0; isi.push(`BT ${wrn(warna)} rg /${p.f} ${n(u)} Tf 1 0 0 ${balik ? -1 : 1} ${n(q)} ${n(balik ? y + dy : H - y - dy)} Tm (${esc(p.b)}) Tj ET`); q += p.w * uk / 1000; } };
    const D = {
      W, H, lebar, bungkus, halaman() { isi = []; taut = []; hal.push({ isi, taut }); }, get jumlah() { return hal.length; }, teks,
      kotak(x, y, w, h, warna) { isi.push(`${wrn(warna)} rg ${n(x)} ${n(H - y - h)} ${n(w)} ${n(h)} re f`); }, garis(x1, y1, x2, y2, warna, t = 0.7) { isi.push(`${wrn(warna)} RG ${t} w ${n(x1)} ${n(H - y1)} m ${n(x2)} ${n(H - y2)} l S`); },
      tautan(x, y, w, h, url) { taut.push([n(x), n(H - y - h), n(x + w), n(H - y), url]); },
      gambar(kanvas, x, y, w, h) { const d = atob(kanvas.toDataURL('image/jpeg', 0.93).split(',')[1]); gbr.push({ d, w: kanvas.width, h: kanvas.height }); isi.push(`q ${n(w)} 0 0 ${n(h)} ${n(x)} ${n(H - y - h)} cm /G${gbr.length} Do Q`); },
      ke(i) { isi = hal[i].isi; taut = hal[i].taut; },
      pena(x, y, sk, fn) { // meniru perintah gambar kanvas supaya grafik yang sama bisa masuk PDF sebagai garis tajam
        isi.push(`q ${n(sk)} 0 0 ${n(-sk)} ${n(x)} ${n(H - y)} cm 1 j`); let jalur = [];
        const c = { fillStyle: '#000000', strokeStyle: '#000000', lineWidth: 1, font: '12px', textAlign: 'left', textBaseline: 'alphabetic', beginPath() { jalur = []; }, moveTo(a, b) { jalur.push(`${n(a)} ${n(b)} m`); }, lineTo(a, b) { jalur.push(`${n(a)} ${n(b)} l`); },
          arc(a, b, r) { const k = r * 0.5523; jalur.push(`${n(a + r)} ${n(b)} m ${n(a + r)} ${n(b + k)} ${n(a + k)} ${n(b + r)} ${n(a)} ${n(b + r)} c ${n(a - k)} ${n(b + r)} ${n(a - r)} ${n(b + k)} ${n(a - r)} ${n(b)} c ${n(a - r)} ${n(b - k)} ${n(a - k)} ${n(b - r)} ${n(a)} ${n(b - r)} c ${n(a + k)} ${n(b - r)} ${n(a + r)} ${n(b - k)} ${n(a + r)} ${n(b)} c`); },
          stroke() { isi.push(`${wrn(c.strokeStyle)} RG ${n(c.lineWidth)} w`, ...jalur, 'S'); }, fill() { isi.push(`${wrn(c.fillStyle)} rg`, ...jalur, 'f'); }, fillRect(a, b, w, h) { isi.push(`${wrn(c.fillStyle)} rg ${n(a)} ${n(b)} ${n(w)} ${n(h)} re f`); }, setLineDash(a) { isi.push(`[${a.join(' ')}] 0 d`); },
          fillText(t, a, b) { const uk = parseFloat(c.font.match(/([\d.]+)px/)[1]), l = lebar(t, uk); teks(c.textAlign === 'right' ? a - l : c.textAlign === 'center' ? a - l / 2 : a, c.textBaseline === 'middle' ? b + uk * 0.35 : b, t, uk, { warna: c.fillStyle, balik: true }); } };
        fn(c); isi.push('Q');
      },
      hasil() {
        const ob = [], tambah = s => ob.push(s), aliran = (kepala, d) => `<<${kepala}/Length ${d.length}>>\nstream\n${d}\nendstream`; // nomor objek = urutan + 1
        const P = 7 + gbr.length; tambah('<</Type/Catalog/Pages 2 0 R/Lang(id)>>'); tambah(`<</Type/Pages/Count ${hal.length}/Kids[${hal.map((_, i) => `${P + i * 2} 0 R`).join(' ')}]>>`);
        tambah('<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'); tambah('<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'); tambah('<</Type/Font/Subtype/Type1/BaseFont/Symbol>>'); tambah(`<</Title(${judul.replace(/[^ -~]/g, '-').replace(/[()\\]/g, '')})/Creator(Meja Unsur)>>`);
        gbr.forEach(g => tambah(aliran(`/Type/XObject/Subtype/Image/Width ${g.w}/Height ${g.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, g.d)));
        hal.forEach((h, i) => { tambah(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Contents ${P + i * 2 + 1} 0 R/Resources<</Font<</F1 3 0 R/F2 4 0 R/F3 5 0 R>>${gbr.length ? '/XObject<<' + gbr.map((_, j) => `/G${j + 1} ${7 + j} 0 R`).join('') + '>>' : ''}>>/Annots[${h.taut.map(t => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${t.slice(0, 4).join(' ')}]/A<</S/URI/URI(${encodeURI(decodeURI(t[4])).replace(/[()\\]/g, m => '\\' + m)})>>>>`).join('')}]>>`); tambah(aliran('', h.isi.join('\n'))); });
        let s = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const pos = ob.map((o, i) => { const p = s.length; s += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; }), x = s.length;
        s += `xref\n0 ${ob.length + 1}\n0000000000 65535 f \n${pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${ob.length + 1}/Root 1 0 R/Info 6 0 R>>\nstartxref\n${x}\n%%EOF`;
        const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u;
      }
    };
    return D;
  }
  return { buat };
})();
