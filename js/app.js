/* Antarmuka: navigasi, tabel, panel unsur, lab, kamus, misi. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const aman = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => String(n).replace('.', ',').replace('-', '−');
const atas = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const rumusHtml = f => f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
const simpan = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const muat = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

/* ---------- Istilah yang bisa diklik ---------- */
const ist = (k, t) => `<button type="button" class="ist" data-k="${k}">${t || KAMUS[k][0]}</button>`;
const ALIAS = { 'gas mulia': 'mulia', 'titik leleh': 'leleh', 'titik didih': 'didih', 'titik beku': 'leleh', semikonduktor: 'semikonduktor', metaloid: 'metaloid', nonlogam: 'nonlogam', radioaktif: 'radioaktif', isotop: 'isotop', kerapatan: 'kerapatan', elektron: 'elektron', proton: 'proton', neutron: 'neutron', katalis: 'katalis', enzim: 'enzim', endapan: 'endapan', mengendap: 'endapan', indikator: 'indikator', senyawa: 'senyawa', 'bersifat asam': 'asam', 'bersifat basa': 'basa', 'basa lemah': 'basa', 'basa kuat': 'basa', molekul: 'molekul', ion: 'ion', paduan: 'paduan', 'inti atom': 'inti', larutan: 'larutan' };
const POLA = new RegExp('(?<![\\p{L}])(' + Object.keys(ALIAS).sort((a, b) => b.length - a.length).join('|') + ')(?![\\p{L}])', 'giu');
function taut(teks) { // beri tautan pada kemunculan pertama setiap istilah
  const sudah = new Set();
  return aman(teks).replace(POLA, m => { const k = ALIAS[m.toLowerCase()]; if (sudah.has(k)) return m; sudah.add(k); return ist(k, m); });
}
const pop = $('#pop');
function bukaPop(b) {
  const [j, , arti, contoh] = KAMUS[b.dataset.k]; pop.innerHTML = `<b>${j}</b>${arti}<em>${contoh}</em>`; pop.hidden = false;
  const r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px'; pop.style.top = (r.bottom + h + 12 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - h - 8)) + 'px';
}
document.addEventListener('click', e => { const b = e.target.closest('.ist'); if (b) bukaPop(b); else if (!e.target.closest('#pop')) pop.hidden = true; });
addEventListener('scroll', () => { pop.hidden = true; }, true);

/* ---------- Skala suhu: lebih rapat di sekitar suhu sehari-hari ---------- */
const skala = maks => [[0, -200], [300, 0], [450, 100], [600, 400], [1000, maks]];
const keSuhu = (v, maks) => { const s = skala(maks); for (let i = 1; i < s.length; i++) if (v <= s[i][0]) { const [a, b] = s[i - 1], [c, d] = s[i]; return Math.round(b + (v - a) / (c - a) * (d - b)); } return maks; };
const keGeser = (t, maks) => { const s = skala(maks); for (let i = 1; i < s.length; i++) if (t <= s[i][1]) { const [a, b] = s[i - 1], [c, d] = s[i]; return Math.round(a + (t - b) / (d - b) * (c - a)); } return 1000; };
const teksSuhu = t => `${fmtSuhu(t)} (${Math.round(t + 273.15).toLocaleString('id-ID')} K)`;
const MAKS_T = 6000, MAKS_L = 2000;

/* ---------- Tabel ---------- */
let suhuT = 25, mode = 'kat', saring = '', kelompok = null;
const atomIntip = ModelAtom($('#intip-atom'));
const tabel = $('#tabel');
tabel.insertAdjacentHTML('beforeend', UNSUR.map(u => `<button type="button" class="sel" data-z="${u.z}" style="grid-area:${u.br}/${u.kl}" aria-label="${u.nama}, simbol ${u.sim}, nomor ${u.z}"><i>${u.z}</i><b>${u.sim}</b><span>${u.nama.split(' (')[0]}</span></button>`).join('') +
  '<div class="tanda" style="grid-area:6/3">57–71</div><div class="tanda" style="grid-area:7/3">89–103</div>');
const sel = $$('.sel');
const WARNA_W = { padat: ['#46535a', 'Padat'], cair: ['#1f6fa8', 'Cair'], gas: ['#8c5626', 'Gas'], null: ['#2b3230', 'Belum diketahui'] };
const namaWujud = { padat: 'padat', cair: 'cair', gas: 'gas', serbuk: 'padat (serbuk)' };
const konfRingkas = u => { const m = MULIA.find(([z]) => z < u.z); if (!m) return ['', u.konf]; const inti = new Set(PER_SIM[m[1]].konf.map(([o]) => o)); return [`[${m[1]}] `, u.konf.filter(([o]) => !inti.has(o))]; };
const tulisKonf = k => k.map(([o, n]) => o + atas(n)).join(' ');
const urutKulit = k => [...k].sort((a, b) => a[0][0] - b[0][0] || 'spdf'.indexOf(a[0][1]) - 'spdf'.indexOf(b[0][1]));

function warnai() {
  sel.forEach((b, i) => {
    const u = UNSUR[i]; let w = KATEGORI[u.kat][1];
    if (mode === 'wujud') w = WARNA_W[wujud(u, suhuT)][0];
    if (mode === 'en') w = u.en === null ? '#2b3230' : css(u.en < 2 ? baur([35, 49, 61], [122, 74, 82], (u.en - 0.7) / 1.3) : baur([122, 74, 82], [200, 82, 44], (u.en - 2) / 2));
    b.style.setProperty('--w', w); b.classList.toggle('pudar', (!!saring && !cocokCari(u, saring)) || (!!kelompok && mode === 'kat' && u.kat !== kelompok));
  });
}
function legenda() {
  $('#legenda').innerHTML = mode === 'kat' ? Object.entries(KATEGORI).map(([k, [n, w]]) => `<button type="button" data-kel="${k}" aria-pressed="${kelompok === k}" style="--w:${w}"><s></s>${n}</button>`).join('')
    : mode === 'wujud' ? Object.values(WARNA_W).map(([w, n]) => `<span style="--w:${w};display:flex;gap:8px;align-items:center;margin-right:14px"><s></s>${n}</span>`).join('') + '<span style="color:var(--redup)">Geser suhu untuk melihat unsur meleleh dan mendidih.</span>'
    : `<span>Lemah (0,7)</span><span class="skala"></span><span>Kuat (4,0)</span>&nbsp;${ist('en', 'Apa itu keelektronegatifan?')}`;
}
$('#legenda').onclick = e => { const b = e.target.closest('[data-kel]'); if (!b) return; kelompok = kelompok === b.dataset.kel ? null : b.dataset.kel; legenda(); warnai(); $('#cari-info').textContent = kelompok ? KATEGORI[kelompok][2] : ''; };

function intip(u) {
  atomIntip.set(u); const [aw, k] = konfRingkas(u);
  $('#intip-teks').innerHTML = `<h2>${u.nama}</h2><p>${KATEGORI[u.kat][0]} · nomor ${u.z} · ${namaWujud[wujud(u, suhuT)] || 'wujud belum diketahui'}${wujud(u, suhuT) ? ' pada ' + fmtSuhu(suhuT) : ''}</p><p class="konf">${aw}${tulisKonf(k)}</p><p class="panjang">${u.ket}</p>`;
}
let intipU = PER_SIM.In;
tabel.addEventListener('pointerover', e => { const b = e.target.closest('.sel'); if (b) intip(intipU = UNSUR[b.dataset.z - 1]); });
tabel.addEventListener('focusin', e => { const b = e.target.closest('.sel'); if (b) intip(intipU = UNSUR[b.dataset.z - 1]); });
tabel.addEventListener('click', e => { const b = e.target.closest('.sel'); if (b) location.hash = 'unsur-' + b.dataset.z; });
tabel.addEventListener('keydown', e => { // tombol panah berpindah kotak
  const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key], b = e.target.closest('.sel'); if (!d || !b) return; e.preventDefault();
  let { br, kl } = UNSUR[b.dataset.z - 1];
  for (let i = 0; i < 18; i++) { br += d[0]; kl += d[1]; const t = UNSUR.find(u => u.br === br && u.kl === kl); if (t) return sel[t.z - 1].focus(); }
});

const INGGRIS = { sodium: 'Na', potassium: 'K', iron: 'Fe', copper: 'Cu', silver: 'Ag', gold: 'Au', tin: 'Sn', lead: 'Pb', mercury: 'Hg', tungsten: 'W', zinc: 'Zn', chlorine: 'Cl', oxygen: 'O', hydrogen: 'H', carbon: 'C', nitrogen: 'N', sulfur: 'S', sulphur: 'S', phosphorus: 'P', platinum: 'Pt', nickel: 'Ni', manganese: 'Mn', aluminum: 'Al', silicon: 'Si', cobalt: 'Co', chromium: 'Cr', arsenic: 'As', antimony: 'Sb', iodine: 'I', yodium: 'I', merkuri: 'Hg', silikon: 'Si', belerang: 'S', platinum2: 'Pt', oksigin: 'O', klor: 'Cl', fluor: 'F', brom: 'Br' };
const cocokCari = (u, q) => { q = q.toLowerCase(); const n = u.nama.toLowerCase(); return (q.length < 3 ? n.startsWith(q) : n.includes(q)) || u.sim.toLowerCase() === q || String(u.z) === q || Object.keys(INGGRIS).some(k => q.length > 2 && k.startsWith(q) && INGGRIS[k] === u.sim); };
$('#cari').oninput = e => {
  saring = e.target.value.trim(); warnai(); const info = $('#cari-info'); info.textContent = ''; if (!saring) return;
  const ada = UNSUR.filter(u => cocokCari(u, saring)), pas = ada.find(u => u.sim.toLowerCase() === saring.toLowerCase());
  if (ada.length) { const p = pas || ada[0]; intip(intipU = p); info.innerHTML = `${ada.length} unsur ditemukan. <button type="button" data-ke="${p.z}">Buka ${p.nama}</button>`; }
  else { const q = saring.toLowerCase(), mirip = q.length <= 2 ? UNSUR.filter(u => { const s = u.sim.toLowerCase(); return s === [...q].reverse().join('') || (s.length === 2 && q.length === 2 && s[1] === q[1]); }).sort((a, b) => (b.sim.toLowerCase() === [...q].reverse().join('')) - (a.sim.toLowerCase() === [...q].reverse().join(''))).slice(0, 5) : [];
    info.innerHTML = `Tidak ada unsur "${aman(saring)}".` + (mirip.length ? ' Mungkin maksudmu ' + mirip.map(u => `<button type="button" data-ke="${u.z}">${u.sim} (${u.nama})</button>`).join('') : ''); }
};
$('#cari').onkeydown = e => { if (e.key === 'Enter') { const b = $('#cari-info [data-ke]'); if (b) b.click(); } };
$('#cari-info').onclick = e => { const b = e.target.closest('[data-ke]'); if (b) location.hash = 'unsur-' + b.dataset.ke; };
$('#mode').onchange = e => { mode = e.target.value; kelompok = null; legenda(); warnai(); };
function aturSuhuT(t, dariGeser) { suhuT = t; if (!dariGeser) $('#suhuT').value = keGeser(t, MAKS_T); $('#suhuT-teks').textContent = teksSuhu(t); warnai(); intip(intipU); }
$('#suhuT').oninput = e => { aturSuhuT(keSuhu(+e.target.value, MAKS_T), true); if (mode !== 'wujud') { mode = $('#mode').value = 'wujud'; kelompok = null; legenda(); warnai(); } };

/* ---------- Cara membaca ---------- */
{
  const u = PER_SIM.Si;
  $('#anatomi').innerHTML = `<div class="anatomi"><div class="ubin" style="--w:${KATEGORI.ml[1]}"><span>14</span><b>Si</b><span>Silikon<br>28,085</span></div><dl>
    <dt>14: ${ist('nomor', 'nomor atom')}</dt><dd>Ada 14 proton di dalam intinya.</dd>
    <dt>Si: ${ist('simbol', 'simbol unsur')}</dt><dd>Singkatan resmi yang sama di seluruh dunia.</dd>
    <dt>28,085: ${ist('massa', 'massa atom')}</dt><dd>Berat rata-rata satu atomnya, dalam satuan u.</dd>
    <dt>Warna kotak</dt><dd>Menunjukkan kelompoknya: metaloid.</dd></dl></div>
    <p>Beberapa simbol tidak mirip nama Indonesianya karena berasal dari bahasa Latin: Fe (ferrum) untuk besi, Au (aurum) untuk emas, dan Pb (plumbum) untuk timbal.</p>`;
}
const artiOrb = (o, n) => `<b>${o}${atas(n)}</b> dibaca: angka <b>${o[0]}</b> = kulit ke-${o[0]}, huruf <b>${o[1]}</b> = subkulit ${o[1]} (muat ${MUAT[o[1]]}), angka kecil <b>${n}</b> = berisi ${n} elektron.`;
const kursi = (o, n) => `<div class="kursi" aria-hidden="true">${Array.from({ length: MUAT[o[1]] }, (_, i) => `<u class="${i < n ? 'isi' : ''}"></u>`).join('')}</div>`;
function pasangOrb(wadah, konf, pilih, saat) {
  const gambar = i => { const [o, n] = konf[i]; wadah.innerHTML = `<div class="orb">${konf.map(([a, b], j) => `<button type="button" data-i="${j}" aria-pressed="${j === i}">${a}<sup>${b}</sup></button>`).join('')}</div>${kursi(o, n)}<p class="jelas">${artiOrb(o, n)}</p>`; saat && saat(o); };
  wadah.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { gambar(+b.dataset.i); wadah.querySelector(`[data-i="${b.dataset.i}"]`).focus(); } }; gambar(pilih);
}
pasangOrb($('#contoh-konf'), PER_SIM.Ne.konf, 2);

/* ---------- Panel unsur ---------- */
const panel = $('#panel'); let asalFokus = null, mAtom, mWujud;
panel.innerHTML = `<div id="p-kepala"></div><div class="p-isi"><div id="p-1"></div>
  <div class="p-anim"><div><h3>Susunan atom</h3><canvas id="p-atom" role="img" aria-label="Animasi model atom"></canvas><p class="kecilteks" id="p-atom-t"></p></div>
  <div><h3>Wujud</h3><canvas id="p-wujud" role="img" aria-label="Animasi susunan partikel"></canvas><label class="geser"><span id="p-suhu-t"></span><input id="p-suhu" type="range" min="0" max="1000"></label><p class="kecilteks" id="p-wujud-t"></p></div></div>
  <div><h3>${ist('konfigurasi', 'Konfigurasi elektron')}</h3><div id="p-konf"></div><p class="kecilteks" id="p-konf-t" style="color:var(--redup);margin-top:10px"></p></div>
  <dl class="cerita" id="p-cerita"></dl><div><h3>Data lengkap dan artinya</h3><dl class="data" id="p-data" style="margin-top:10px"></dl></div><div id="p-reaksi"></div></div>`;
mAtom = ModelAtom($('#p-atom'), { besar: true }); mWujud = ModelWujud($('#p-wujud'));
let pU = null;
function panelWujud(t) {
  const w = wujud(pU, t); mWujud.set(pU.warna, w); $('#p-suhu-t').innerHTML = `Suhu <output>${teksSuhu(t)}</output>`;
  $('#p-wujud-t').innerHTML = w ? { padat: `<b>Padat.</b> Atomnya bergetar di tempat dan tersusun rapat.`, cair: `<b>Cair.</b> Atomnya masih berdekatan tetapi bisa saling bergeser.`, gas: `<b>Gas.</b> Atom atau molekulnya bergerak bebas dan berjauhan.` }[w] + (pU.kira ? ' Suhu perubahannya masih berupa perkiraan.' : '') : 'Belum diketahui. Unsur ini baru dibuat beberapa atom saja dan cepat meluruh.';
}
$('#p-suhu').oninput = e => panelWujud(keSuhu(+e.target.value, MAKS_T));
const valensi = u => u.sim === 'He' ? '2' : u.golongan && (u.golongan <= 2 || u.golongan >= 13) ? String(u.golongan > 2 ? u.golongan - 10 : u.golongan) : null;
function tampilUnsur(u) {
  pU = u; const [nk, wk, kk] = KATEGORI[u.kat]; panel.style.setProperty('--w', wk);
  $('#p-kepala').innerHTML = `<div class="p-atas"><div class="p-nav"><button type="button" data-geser="-1" ${u.z === 1 ? 'disabled' : ''}>Sebelumnya</button><button type="button" data-geser="1" ${u.z === 118 ? 'disabled' : ''}>Berikutnya</button><button type="button" class="tutup">Tutup</button></div>
    <div class="p-id"><b>${u.sim}</b><div><h2 id="p-nama">${u.nama}</h2><p>Nomor ${u.z} · ${nk}</p></div></div></div>`;
  $('#p-1').innerHTML = `<p class="p-ket">${taut(u.ket)}</p>${u.bahaya ? `<p class="bahaya" style="margin-top:14px"><b>Hati-hati.</b> ${taut(u.bahaya)}</p>` : ''}`;
  mAtom.set(u); $('#p-atom-t').innerHTML = `Bola merah di tengah adalah ${ist('proton', 'proton')} (${u.z}), bola abu-abu ${ist('neutron', 'neutron')} (${u.A - u.z}). Titik yang bergerak adalah ${ist('elektron', 'elektron')} (${u.z}); kulit terluarnya berwarna krem. Gambar ini ${ist('model', 'model Bohr')} yang disederhanakan.`;
  const tw = suhuT; $('#p-suhu').value = keGeser(tw, MAKS_T); panelWujud(tw);
  const k = urutKulit(u.konf); pasangOrb($('#p-konf'), k, k.length - 1, null);
  $('#p-konf').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && pU === u) mAtom.sorot(k[b.dataset.i][0]); });
  const [aw, kr] = konfRingkas(u);
  $('#p-konf-t').innerHTML = (aw ? `Penulisan singkatnya: <b style="color:var(--ink)">${aw}${tulisKonf(kr)}</b>. ${ist('ringkas', 'Mengapa memakai kurung siku?')} ` : '') + 'Tekan salah satu bagian untuk menyorot elektronnya pada gambar atom.' +
    (u.z >= 21 ? ' Subkulit 4s terisi lebih dulu daripada 3d, walaupun nomor kulitnya lebih besar.' : '') + (KECUALI[u.sim] ? ' Susunan elektron unsur ini sedikit menyimpang dari aturan umum karena susunan ini lebih stabil.' : '') + (u.z >= 104 ? ' Konfigurasi ini berasal dari perhitungan dan belum terbukti lewat percobaan.' : '');
  $('#p-cerita').innerHTML = [['Dipakai untuk', u.guna], ['Terdapat di', u.ada], ['Asal nama', u.asal], ['Penemuan', u.tahun === 'kuno' ? u.penemu : `${u.tahun}, ${u.penemu}`], ['Tahukah kamu', u.fakta], ['Kelompok ' + nk.toLowerCase(), kk]].map(([a, b]) => `<div><dt>${a}</dt><dd>${taut(b)}</dd></div>`).join('');
  const v = valensi(u), sub = u.leleh !== null && u.leleh === u.didih, kiraan = u.kira ? ' (perkiraan)' : '';
  $('#p-data').innerHTML = [
    ['nomor', 'Nomor atom', u.z, `Jumlah proton di intinya: ${u.z}.`],
    ['massa', 'Massa atom', num(u.massa) + ' u', u.radio && !/\./.test(u.massa) ? 'Tidak punya isotop stabil. Angka ini adalah nomor massa isotop yang umurnya terpanjang.' : `Kira-kira ${Math.max(1, Math.round(u.massa / 1.008))} kali berat atom hidrogen.`],
    ['isotop', u.radio ? 'Isotop utama' : 'Isotop terbanyak', `${u.sim}-${u.A}`, `${u.z} proton + ${u.A - u.z} neutron = ${u.A}.`],
    ['golongan', 'Golongan', u.golongan ?? '–', u.golongan ? `Berada di kolom ke-${u.golongan}.` : `Termasuk deret ${nk.toLowerCase()} yang ditulis terpisah di bawah tabel.`],
    ['periode', 'Periode', u.periode, `Berada di baris ke-${u.periode}, jadi memakai ${u.periode} kulit elektron.`],
    ['blok', 'Blok', u.blok, `Bagian tabel tempat subkulit ${u.blok} sedang terisi.`],
    ['kulit', 'Elektron per kulit', u.kulit.join(', '), 'Dibaca dari kulit terdalam ke kulit terluar.'],
    ['valensi', 'Elektron valensi', v ?? 'Bervariasi', v ? (u.golongan === 18 ? 'Kulit terluarnya penuh, jadi hampir tidak bereaksi.' : `${v} elektron terluar ini ikut serta saat bereaksi.`) : 'Pada unsur ini, elektron dari kulit yang lebih dalam bisa ikut berikatan.'],
    ['oksidasi', 'Bilangan oksidasi', u.oks ? num(u.oks).replace(/-/g, '−') : 'Belum diketahui', u.oks === '0' ? 'Tidak membentuk senyawa biasa.' : u.oks ? 'Jumlah elektron yang biasanya dilepas (+) atau diambil (−).' : 'Belum ada percobaan yang memastikan.'],
    ['en', 'Keelektronegatifan', u.en === null ? 'Tidak ada data' : num(u.en), u.en === null ? 'Unsur ini tidak punya nilai yang disepakati.' : u.en >= 2.8 ? 'Kuat menarik elektron.' : u.en >= 1.8 ? 'Sedang dalam menarik elektron.' : 'Lemah menarik elektron, cenderung melepaskannya.'],
    [sub ? 'sublim' : 'leleh', sub ? 'Titik sublimasi' : 'Titik leleh', u.leleh === null ? (u.sim === 'He' ? 'Tidak ada' : 'Belum diketahui') : num(u.leleh) + ' °C', (sub ? 'Langsung berubah dari padat menjadi gas.' : u.leleh === null ? (u.sim === 'He' ? 'Helium tidak membeku pada tekanan udara biasa.' : 'Jumlah atomnya terlalu sedikit untuk diukur.') : 'Di atas suhu ini, zatnya mencair.') + (u.leleh !== null ? kiraan : '')],
    ...(sub ? [] : [['didih', 'Titik didih', u.didih === null ? 'Belum diketahui' : num(u.didih) + ' °C', u.didih === null ? 'Belum ada pengukuran yang pasti.' : 'Di atas suhu ini, zatnya menjadi gas.' + kiraan]]),
    ['kerapatan', 'Kerapatan', u.rapat === null ? 'Belum diketahui' : num(u.rapat) + ' g/cm³', u.rapat === null ? 'Belum ada pengukuran yang pasti.' : u.rapat < 0.01 ? `Berupa gas. ${u.rapat < 0.001225 ? 'Lebih ringan' : 'Lebih berat'} daripada udara.` : u.rapat < 1 ? 'Lebih ringan daripada air, jadi bisa mengapung.' : `Sekitar ${num(Math.round(u.rapat * 10) / 10)} kali lebih berat daripada air untuk ukuran yang sama.`]
  ].map(([k2, l, n, a]) => `<div><dt>${ist(k2, l)}</dt><dd class="nilai">${n}</dd><dd class="arti">${a}</dd></div>`).join('');
  const rs = reaksiDengan(u.sim);
  $('#p-reaksi').innerHTML = `<h3>Di lab</h3>` + (rs.length ? `<div class="p-reaksi">${rs.slice(0, 8).map(r => `<button type="button" data-r="${r.id}"><span>${r.isi.map(i => zat(i).nama.split(' (')[0]).join(' + ')}</span><small>${r.hasil}</small></button>`).join('')}</div>` : `<p style="color:var(--redup)">Belum ada reaksi untuk unsur ini di daftar kami.</p>`) + (u.z < 84 ? `<button type="button" id="p-lab" style="margin-top:10px">Masukkan ${u.nama.split(' (')[0]} ke gelas</button>` : '');
  panel.scrollTop = 0;
}
function bukaPanel(z) { if (panel.hidden) asalFokus = document.activeElement; panel.hidden = false; $('#tirai').hidden = false; document.body.style.overflow = 'hidden'; tampilUnsur(UNSUR[z - 1]); panel.querySelector('.tutup').focus({ preventScroll: true }); }
function tutupPanel() { if (panel.hidden) return; panel.hidden = true; $('#tirai').hidden = true; document.body.style.overflow = ''; if (asalFokus) asalFokus.focus({ preventScroll: true }); }
panel.addEventListener('click', e => {
  const g = e.target.closest('[data-geser]'), r = e.target.closest('[data-r]');
  if (g) location.hash = 'unsur-' + (pU.z + +g.dataset.geser); else if (e.target.closest('.tutup')) location.hash = 'tabel';
  else if (r) keReaksi(PER_REAKSI[r.dataset.r]); else if (e.target.id === 'p-lab') { isi = [pU.sim]; segar(); location.hash = 'lab'; }
});
$('#tirai').onclick = () => { location.hash = 'tabel'; };
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!pop.hidden) pop.hidden = true; else if (!panel.hidden) location.hash = 'tabel'; }
  if (e.key === 'Tab' && !panel.hidden) { const f = [...panel.querySelectorAll('button:not(:disabled),input')], a = f[0], b = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); } }
});

/* ---------- Lab ---------- */
let awal = {}; try { awal = JSON.parse(sessionStorage.getItem('lab')) || {}; } catch {}
let isi = (awal.isi || ['soda', 'cuka']).filter(zat), suhu = awal.suhu ?? 25, api = !!awal.api, listrik = !!awal.listrik, rak = 'bahan', misiKini = null, sudahCampur = false;
let temuan = new Set(muat('temuan', []).filter(i => PER_REAKSI[i])), selesai = new Set(muat('misi', []));
const gelas = Gelas($('#gelas'));

function gambarRak() {
  const q = $('#cari-rak').value.trim().toLowerCase(), d = $('#rak'); d.className = rak === 'unsur' ? 'u' : '';
  const l = rak === 'unsur' ? UNSUR.filter(u => !q || cocokCari(u, q)).map(u => [u.sim, u.sim, u.nama.split(' (')[0], KATEGORI[u.kat][1]])
    : BAHAN.filter(b => (q || (rak === 'lab') === !!b.lab) && (!q || (b.nama + ' ' + (b.rumus || '')).toLowerCase().includes(q))).map(b => [b.id, b.nama, b.rumus ? rumusHtml(b.rumus) : 'campuran', b.warna]);
  d.innerHTML = l.map(([id, a, b, w]) => `<button type="button" draggable="true" data-id="${id}" aria-pressed="${isi.includes(id)}" style="--w:${w}"><b>${a}</b><small>${b}</small></button>`).join('') || '<p style="grid-column:1/-1;color:var(--redup);padding:8px">Tidak ditemukan. Coba tab lain.</p>';
}
$('.tab').onclick = e => { const b = e.target.closest('[data-rak]'); if (!b) return; rak = b.dataset.rak; $('#cari-rak').value = ''; $$('.tab button').forEach(x => x.setAttribute('aria-pressed', x === b)); gambarRak(); $('#rak').scrollTo(0, 0); };
$('#cari-rak').oninput = gambarRak;
function masukkan(id) {
  if (!zat(id)) return; if (isi.includes(id)) isi = isi.filter(x => x !== id);
  else if (isi.length >= 4) { pesan('Gelas sudah penuh', 'Satu gelas memuat paling banyak empat bahan. Keluarkan satu dulu.'); return; } else { isi = [...isi, id]; Suara.masuk(wujudZat(id, suhu)); }
  segar();
}
$('#rak').onclick = e => { const b = e.target.closest('[data-id]'); if (b) { const id = b.dataset.id; masukkan(id); const n = $(`#rak [data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); } };
$('#rak').addEventListener('dragstart', e => { const b = e.target.closest('[data-id]'); if (b) e.dataTransfer.setData('text/plain', b.dataset.id); });
const kotak = $('#gelas-kotak');
kotak.addEventListener('dragover', e => { e.preventDefault(); kotak.classList.add('jatuh'); }); kotak.addEventListener('dragleave', () => kotak.classList.remove('jatuh'));
kotak.addEventListener('drop', e => { e.preventDefault(); kotak.classList.remove('jatuh'); const id = e.dataTransfer.getData('text/plain'); if (!isi.includes(id)) masukkan(id); });

/* Perbarui gelas dan kembalikan panel hasil ke keadaan siap. */
function segar(geser) {
  sudahCampur = false; gelas.set(isi, suhu, listrik); if (!geser) { gambarRak(); $('#suhuL').value = keGeser(suhu, MAKS_L); }
  $('#suhuL-teks').textContent = teksSuhu(suhu); $('#api').setAttribute('aria-pressed', api); $('#listrik').setAttribute('aria-pressed', listrik); $('#campur').disabled = !isi.length;
  $('#isi').innerHTML = isi.length ? isi.map(i => `<button type="button" data-buang="${i}" aria-label="Keluarkan ${zat(i).nama}">${zat(i).nama.split(' (')[0]} ×</button>`).join('') : '<p>Gelas masih kosong. Pilih bahan dari rak.</p>';
  $('#hasil').innerHTML = isi.length ? `<h2>Isi gelas</h2><dl class="data">${isi.map(i => { const z = zat(i), w = wujudZat(i, suhu); return `<div style="grid-template-columns:minmax(0,1fr)"><dt><b>${z.nama}</b>${z.rumus ? ' · ' + rumusHtml(z.rumus) : ''} · ${namaWujud[w]}</dt><dd class="arti">${taut(z.ket)}${DWIATOM.has(i) ? ` Di alam, atomnya selalu berpasangan menjadi ${rumusHtml(i + '2')}.` : ''}</dd></div>`; }).join('')}</dl><p style="color:var(--redup)">Tekan Campurkan untuk melihat yang terjadi.</p>` : `<h2>Mulai dari rak</h2><p style="color:var(--redup)">Tekan bahan untuk memasukkannya, atau seret ke gelas. Bisa juga memilih kombinasi di bawah.</p>`;
  atomR = null; try { sessionStorage.setItem('lab', JSON.stringify({ isi, suhu, api, listrik })); } catch {}
}
$('#isi').onclick = e => { const b = e.target.closest('[data-buang]'); if (b) { isi = isi.filter(x => x !== b.dataset.buang); segar(); } };
$('#suhuL').oninput = e => { suhu = keSuhu(+e.target.value, MAKS_L); segar(true); };
$('#suhu-cepat').innerHTML = [[-78, 'Es kering'], [-10, 'Beku'], [25, 'Ruang'], [37, 'Tubuh'], [100, 'Mendidih'], [180, 'Oven'], [900, 'Pembakar'], [1600, 'Tungku']].map(([t, n]) => `<button type="button" data-t="${t}">${n} ${num(t)}°</button>`).join('');
$('#suhu-cepat').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { suhu = +b.dataset.t; segar(); } };
$('#api').onclick = () => { api = !api; segar(); }; $('#listrik').onclick = () => { listrik = !listrik; segar(); };
$('#kosongkan').onclick = () => { isi = []; api = listrik = false; suhu = 25; segar(); };

/* Nama zat hasil, supaya setiap rumus bisa dijelaskan. */
const NAMA = { CO2: 'karbon dioksida', SO2: 'belerang dioksida', P4O10: 'fosforus pentoksida', MgO: 'magnesium oksida', Na2O2: 'natrium peroksida', Na2O: 'natrium oksida', KO2: 'kalium superoksida', Li2O: 'litium oksida', RbO2: 'rubidium superoksida', CsO2: 'sesium superoksida', SrO: 'stronsium oksida', BaO: 'barium oksida', Al2O3: 'aluminium oksida', Fe3O4: 'besi(II,III) oksida', 'FeO(OH)': 'besi oksida hidroksida, bagian utama karat', CuO: 'tembaga(II) oksida', ZnO: 'seng oksida', HgO: 'raksa(II) oksida', NO: 'nitrogen monoksida', TiO2: 'titanium dioksida', B2O3: 'boron oksida', CO: 'karbon monoksida', HClO: 'asam hipoklorit', HF: 'hidrogen fluorida', HBr: 'hidrogen bromida', HI: 'hidrogen iodida', XeF4: 'xenon tetrafluorida', FeS: 'besi(II) sulfida', ZnS: 'seng sulfida', Cu2S: 'tembaga(I) sulfida', Ag2S: 'perak sulfida', HgS: 'raksa(II) sulfida', MgS: 'magnesium sulfida', Al2S3: 'aluminium sulfida', Na2S: 'natrium sulfida', PbS: 'timbal(II) sulfida', Li3N: 'litium nitrida', Mg3N2: 'magnesium nitrida', SiC: 'silikon karbida', CH3COONa: 'natrium asetat', Na3C6H5O7: 'natrium sitrat', NH4Cl: 'amonium klorida', H2CO3: 'asam karbonat', AgCl: 'perak klorida', NaNO3: 'natrium nitrat', HNO3: 'asam nitrat', 'Cu(OH)2': 'tembaga(II) hidroksida', Na2SO4: 'natrium sulfat', FeSO4: 'besi(II) sulfat', ZnSO4: 'seng sulfat', MgSO4: 'magnesium sulfat', CuSO4: 'tembaga(II) sulfat', 'Cu(NO3)2': 'tembaga(II) nitrat', Na2CO3: 'natrium karbonat', H2SO4: 'asam sulfat', NH2Cl: 'kloramina', 'Ca(CH3COO)2': 'kalsium asetat', 'Mg(CH3COO)2': 'magnesium asetat', 'Zn(CH3COO)2': 'seng asetat', 'Fe(CH3COO)2': 'besi(II) asetat', 'Fe(CH3COO)3': 'besi(III) asetat', FeCl3: 'besi(III) klorida', FeCl2: 'besi(II) klorida', CuCl2: 'tembaga(II) klorida', NiCl2: 'nikel klorida', SnCl2: 'timah(II) klorida', AlCl3: 'aluminium klorida', AlBr3: 'aluminium bromida', AlI3: 'aluminium iodida', ZnI2: 'seng iodida', HCl: 'hidrogen klorida; di dalam air menjadi asam klorida' };
function namaRumus(f) {
  const b = BAHAN.find(x => x.rumus === f); if (NAMA[f]) return NAMA[f]; if (b) return b.nama.toLowerCase();
  const u = f.match(/^([A-Z][a-z]?)2?$/); if (u && PER_SIM[u[1]]) return namaU(u[1]) + (f.endsWith('2') ? ', dua atom yang berpasangan' : '');
  let m = f.match(/^([A-Z][a-z]?)(\(OH\)2|OH)$/); if (m) return namaU(m[1]) + ' hidroksida';
  m = f.match(/^([A-Z][a-z]?)(F|Cl|Br|I)2?$/); return m ? namaU(m[1]) + ' ' + IDA[m[2]] : '';
}
window.namaRumus = namaRumus;
const persHtml = p => p.split(' -> ').map(s => s.split(' + ').map(x => { const [, n, f] = x.match(/^(\d*)(.+)$/); return `<span style="white-space:nowrap">${n}${rumusHtml(f)}</span>`; }).join(' + ')).join(' <i>→</i> ');
const BAHAYA_T = ['Bisa dicoba bersama orang dewasa.', 'Hanya untuk laboratorium dengan guru.', 'Berbahaya. Jangan pernah mencobanya sungguhan.'];
const ENERGI_T = { 1: () => ist('eksoterm', 'Melepas panas'), '-1': () => ist('endoterm', 'Menyerap panas'), 0: () => 'Hampir tidak ada perubahan panas' };
let atomR = null;
function pesan(j, isiHtml) { $('#hasil').innerHTML = `<h2>${j}</h2><div style="display:grid;gap:10px;color:#d2dbd6">${isiHtml}</div>`; }
const tombolR = r => `<button type="button" data-r="${r.id}">${r.isi.map(i => zat(i).nama.split(' (')[0]).join(' + ')}</button>`;

function fenomenaHtml(r) {
  const f = fenomena(r), l = [f.gelembung ? 'Bergelembung' : f.gas && 'Mengeluarkan gas', f.cepat && 'Gas keluar cepat', f.panas && ist('eksoterm', 'Melepas panas'), f.bakar ? 'Terbakar' : f.nyala && 'Bisa menyala', f.ledak && ist('ledakan', 'Bisa meledak'), f.gas && ist('tekanan', 'Tekanan naik jika ditutup')].filter(Boolean);
  return l.length ? `<div><h3>Yang terjadi</h3><ul class="fenomena">${l.map(x => `<li>${x}</li>`).join('')}</ul></div>` : '';
}
const awasTekanan = r => fenomena(r).gas ? `<p class="aman s2"><b>Jangan pernah di wadah tertutup.</b> Gasnya terus bertambah dan menekan dinding wadah, sehingga tutupnya bisa terlempar atau wadahnya pecah.${r.bahaya ? '' : ' Pakai wadah yang terbuka lebar.'}</p>` : '';
function tampilReaksi(r, udara, tambahan = []) {
  const [ki, ka] = r.pers ? uraiPers(r.pers) : [], jml = r.pers && jumlahSisi(ki), total = r.pers && Object.values(jml).reduce((a, b) => a + b, 0);
  const rumus = r.pers ? [...new Map([...ki, ...ka].map(x => [x.f, namaRumus(x.f)]))] : [];
  $('#hasil').innerHTML = `<h2>${r.hasil}</h2><div class="sorotan"><span>${r.jenis}</span>${r.energi === 1 ? '' : `<span>${ENERGI_T[r.energi]()}</span>`}</div>${fenomenaHtml(r)}
    <p>${taut(r.ket)}${udara ? ' Oksigen untuk reaksi ini diambil dari udara.' : ''}</p>${tambahan.includes('air') ? '<p>Air yang kamu tambahkan hanya melarutkan atau mengencerkan bahan. Reaksinya tetap sama, tetapi bisa menjadi lebih lambat.</p>' : ''}${tambahan.includes('udara') ? '<p>Udara di sekitarnya tidak mengubah reaksi utama ini.</p>' : ''}
    ${r.pers ? `<div><div class="pers">${persHtml(r.pers)}</div></div><dl class="arti-rumus">${rumus.map(([f, n]) => `<div><dt>${rumusHtml(f)}</dt><dd>${n}</dd></div>`).join('')}</dl>
    <p class="hitung">Dibaca: bahan di kiri panah berubah menjadi hasil di kanan. Angka besar adalah ${ist('koefisien', 'jumlah molekul')}, angka kecil adalah ${ist('rumus', 'jumlah atom')}.</p>` : ''}
    ${r.pers && total <= 90 ? `<div class="atom-kotak"><header><h3 id="tahap">Sebelum reaksi</h3><button type="button" id="ulang">Putar ulang</button></header><canvas id="atom-r" role="img" aria-label="Animasi atom berganti pasangan"></canvas><p class="hitung">Atomnya hanya berganti pasangan. Jumlahnya tetap: ${Object.entries(jml).map(([s, n]) => `${n} ${s}`).join(', ')}. Bentuk molekul disederhanakan.</p></div>` : r.pers ? `<p class="hitung">Reaksi ini melibatkan ${total} atom, terlalu banyak untuk digambar satu per satu. Jumlah atom di kedua sisi tetap sama.</p>` : ''}
    ${r.hari ? `<div><h3>Di sekitar kita</h3><p>${taut(r.hari)}</p></div>` : ''}
    <p class="aman s${r.bahaya}">${BAHAYA_T[r.bahaya]}</p>${awasTekanan(r)}${sumberHtml(r.id)}`;
  const k = $('#atom-r'); if (k) { Panggung.daftar = Panggung.daftar.filter(p => p.kanvas.isConnected); atomR = AtomReaksi(k, t => { $('#tahap').textContent = ['Sebelum reaksi', 'Atom berganti pasangan', 'Setelah reaksi'][t]; }); atomR.set(r.pers); }
}
function jalankan() {
  if (!isi.length) return; if (sudahCampur) segar(); const h = campur(isi, { t: suhu, api, listrik }); sudahCampur = true;
  if (h.jenis === 'reaksi') {
    gelas.reaksi(h.r, api && h.r.syarat.api); Suara.untuk(h.r.fx); tampilReaksi(h.r, h.pakaiUdara && h.r.isi.includes('O'), h.tambahan);
    if (!temuan.has(h.r.id)) { temuan.add(h.r.id); simpan('temuan', [...temuan]); }
    const m = MISI.find(x => x.sasaran.includes(h.r.id) && !selesai.has(x.id)); if (m) { selesai.add(m.id); simpan('misi', [...selesai]); setTimeout(() => Suara.berhasil(), 1200); }
    spanduk(misiKini && misiKini.sasaran.includes(h.r.id));
  } else {
    Suara.diam();
    const saran = h.bagian && h.bagian.length ? `<p>Sebagian isi gelasmu diketahui bereaksi. Coba dua atau tiga bahan ini saja:</p><div class="baris">${h.bagian.map(tombolR).join('')}</div>` : '';
    if (h.jenis === 'tunggal') {
      const z = zat(h.id), w = wujudZat(h.id, suhu), u = z.unsur; let t = `<p>${z.nama} sendirian pada ${fmtSuhu(suhu)} berwujud ${namaWujud[w]}.` + (u && u.leleh !== null && u.didih !== null ? (u.leleh === u.didih ? ` Unsur ini menyublim pada ${num(u.leleh)} °C.` : ` Unsur ini meleleh pada ${num(u.leleh)} °C dan mendidih pada ${num(u.didih)} °C.`) : '') + '</p>';
      if (h.syarat.length) t += `<p>Zat ini bisa berubah menjadi zat lain. ${h.syarat[0]}</p>`; else t += '<p>Tambahkan bahan lain agar ada yang bisa bereaksi, atau geser suhunya untuk mengubah wujudnya.</p>'; pesan('Belum ada reaksi', t);
    } else if (h.jenis === 'syarat') pesan('Belum bereaksi', (h.diam ? `<p>${taut(h.diam)}</p>` : '<p>Bahan-bahan ini bisa bereaksi, tetapi keadaannya belum tepat.</p>') + h.ket.map(k => `<p><b>${k}</b></p>`).join(''));
    else if (h.jenis === 'diam') pesan(h.judul || 'Tidak bereaksi', `<p>${taut(h.ket)}</p>` + saran);
    else pesan('Belum ada di daftar kami', `<p>Kami belum punya data yang bisa dipercaya untuk kombinasi ini, jadi web ini tidak menebak hasilnya.</p>${saran || '<p>Coba kombinasi lain di bagian bawah halaman.</p>'}`);
  }
  if (innerWidth < 1180) $('#hasil').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
$('#campur').onclick = jalankan;
/* Siapkan bahan dan keadaan yang tepat untuk sebuah reaksi. */
function siapkan(r) {
  const s = r.syarat; isi = [...r.isi]; listrik = !!s.listrik; api = !!s.api && s.min > 25;
  suhu = api ? 25 : s.min === undefined && s.maks === undefined ? 25 : 25 >= (s.min ?? -999) && 25 <= (s.maks ?? 9999) ? 25 : s.min > 25 ? Math.round(Math.min(s.min + (s.maks ? (s.maks - s.min) / 2 : Math.min(60, s.min * 0.1 + 5)), MAKS_L)) : Math.round((s.min + s.maks) / 2); segar();
}
function keReaksi(r) { siapkan(r); if (location.hash !== '#lab') location.hash = 'lab'; scrollTo(0, 0); setTimeout(jalankan, 900); }
document.addEventListener('click', e => { if (e.target.id === 'ulang' && atomR) atomR.ulang(); });
for (const s of ['#hasil', '#coba', '#temuan']) $(s).addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) keReaksi(PER_REAKSI[b.dataset.r]); });
$('#coba').innerHTML = ['gunung-api', 'kubis-cuka', 'kubis-amonia', 'na-air', 'karat', 'pasta-gajah', 'pohon-perak', 'uji-co2', 'elektrolisis-air', 'bakar-magnesium', 'terusi-panas', 'emulsi', 'perunggu', 'na-cl'].map(i => tombolR(PER_REAKSI[i])).join('');

/* ---------- Kamus ---------- */
function gambarKamus() {
  const q = $('#cari-kamus').value.trim().toLowerCase(), kel = {};
  Object.values(KAMUS).forEach(([j, k, a, c, s]) => { if (!q || (j + a + c).toLowerCase().includes(q)) (kel[k] ||= []).push(`<article><h3>${j}</h3><p>${a}</p><p>Contoh: ${c}</p>${s ? `<p><a href="https://en.wikipedia.org/wiki/${s}" target="_blank" rel="noopener">Sumber: Wikipedia, ${s}</a></p>` : ''}</article>`); });
  $('#kamus').innerHTML = Object.entries(kel).map(([k, l]) => `<section><h2>${k}</h2>${l.join('')}</section>`).join('') || '<p>Istilah itu belum ada di kamus.</p>';
}
$('#cari-kamus').oninput = gambarKamus;

/* ---------- Misi ---------- */
const buka = {};
function gambarMisi() {
  $('#misi').innerHTML = MISI.map(m => { const n = buka[m.id] || 0; return `<article class="${selesai.has(m.id) ? 'selesai' : ''}"><h2>${m.judul}</h2><p>${m.soal}</p>${n ? `<ol>${m.petunjuk.slice(0, n).map(p => `<li>${p}</li>`).join('')}</ol>` : ''}<div class="baris"><button type="button" class="utama" data-mulai="${m.id}">Kerjakan di lab</button>${n < m.petunjuk.length ? `<button type="button" data-petunjuk="${m.id}">${n ? 'Petunjuk berikutnya' : 'Lihat petunjuk'}</button>` : ''}</div></article>`; }).join('');
  $('#temuan-info').textContent = temuan.size ? `${temuan.size} dari ${REAKSI.length} reaksi dan perubahan sudah kamu temukan. Tekan untuk mengulanginya.` : `Belum ada. Setiap reaksi yang berhasil di lab akan tercatat di sini (${REAKSI.length} menunggu).`;
  $('#temuan').innerHTML = [...temuan].map(i => tombolR(PER_REAKSI[i])).join('');
}
$('#misi').onclick = e => {
  const p = e.target.closest('[data-petunjuk]'), m = e.target.closest('[data-mulai]');
  if (p) { buka[p.dataset.petunjuk] = (buka[p.dataset.petunjuk] || 0) + 1; gambarMisi(); }
  if (m) { misiKini = MISI.find(x => x.id === m.dataset.mulai); isi = []; suhu = 25; api = listrik = false; segar(); spanduk(false); location.hash = 'lab'; }
};
function spanduk(berhasil) {
  const s = $('#spanduk-misi'); s.hidden = !misiKini; if (!misiKini) return;
  s.innerHTML = `<p><b>${berhasil ? 'Misi selesai: ' : 'Misi: '}${misiKini.judul}.</b> ${berhasil ? 'Kamu berhasil.' : misiKini.soal}</p><a href="#misi">${berhasil ? 'Pilih misi lain' : 'Lihat petunjuk'}</a><button type="button" id="tutup-misi">Tutup</button>`;
  if (berhasil) misiKini = null; $('#tutup-misi').onclick = () => { misiKini = null; s.hidden = true; };
}

/* ---------- Suara dan navigasi ---------- */
const tSuara = () => { $('#suara').textContent = 'Suara: ' + (Suara.nyala ? 'hidup' : 'mati'); $('#suara').setAttribute('aria-pressed', Suara.nyala); };
$('#suara').onclick = () => { Suara.ganti(); tSuara(); };
function rute() {
  const h = location.hash.slice(1), u = h.match(/^unsur-(\d+)$/), z = u && +u[1], hal = z >= 1 && z <= 118 ? 'tabel' : ['lab', 'lanjutan', 'kamus', 'misi'].includes(h) ? h : 'tabel';
  const pindah = $('#v-' + hal).hidden; pop.hidden = true; $$('.layar').forEach(s => { s.hidden = s.id !== 'v-' + hal; });
  $$('.atas a').forEach(a => { if (a.getAttribute('href') === '#' + hal && !a.classList.contains('merek')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  if (hal === 'misi') gambarMisi(); if (hal === 'lanjutan') RuangLanjutan.buka($('#lanjutan-isi'), { ist, suara: Suara }); else RuangLanjutan.sembunyi(); if (z >= 1 && z <= 118) bukaPanel(z); else tutupPanel(); if (pindah) scrollTo(0, 0);
}
addEventListener('hashchange', rute);
legenda(); aturSuhuT(25); segar(); gambarKamus(); tSuara(); rute();
}
