/* Bahan selain unsur murni.
   wujud: padat | serbuk | larutan | cair | gas. air:true = mengandung air (membeku < 0 °C, menguap > 100 °C). */
const BAHAN = [
  { id: 'air', nama: 'Air', rumus: 'H2O', wujud: 'cair', warna: '#7fb9dc', leleh: 0, didih: 100, air: true, ket: 'Air murni. Dua atom hidrogen terikat pada satu atom oksigen.' },
  { id: 'udara', nama: 'Udara', rumus: 'N2 + O2', wujud: 'gas', warna: '#c4d6e2', ket: 'Campuran sekitar 78% nitrogen, 21% oksigen, dan sedikit gas lain. Yang biasanya bereaksi adalah oksigennya.' },
  { id: 'garam', nama: 'Garam dapur', rumus: 'NaCl', wujud: 'serbuk', warna: '#f1f1ee', leleh: 801, didih: 1465, ket: 'Natrium klorida. Tersusun dari natrium dan klorin.' },
  { id: 'gula', nama: 'Gula pasir', rumus: 'C12H22O11', wujud: 'serbuk', warna: '#f6f1e2', ket: 'Sukrosa, dari tebu atau bit gula.' },
  { id: 'cuka', nama: 'Cuka', rumus: 'CH3COOH', wujud: 'larutan', warna: '#e9e3c4', air: true, ket: 'Larutan asam asetat dalam air, sekitar 4–5% pada cuka makan.' },
  { id: 'soda', nama: 'Soda kue', rumus: 'NaHCO3', wujud: 'serbuk', warna: '#f4f5f6', ket: 'Natrium bikarbonat. Bersifat basa lemah.' },
  { id: 'lemon', nama: 'Air lemon', rumus: 'C6H8O7', wujud: 'larutan', warna: '#eee08a', air: true, ket: 'Asamnya berasal dari asam sitrat.' },
  { id: 'telur', nama: 'Kulit telur / kapur', rumus: 'CaCO3', wujud: 'padat', warna: '#e8dac6', ket: 'Kalsium karbonat, bahan yang sama dengan batu kapur, marmer, dan cangkang kerang.' },
  { id: 'minyak', nama: 'Minyak goreng', rumus: null, wujud: 'cair', warna: '#e2b83a', ket: 'Campuran lemak cair (trigliserida). Tidak punya satu rumus tunggal.' },
  { id: 'sabun', nama: 'Sabun cair', rumus: null, wujud: 'larutan', warna: '#9fd0c4', air: true, ket: 'Molekulnya punya ujung yang suka air dan ujung yang suka minyak.' },
  { id: 'susu', nama: 'Susu', rumus: null, wujud: 'larutan', warna: '#f7f4ea', air: true, ket: 'Campuran air, lemak, gula susu, dan protein kasein.' },
  { id: 'kubis', nama: 'Air kubis ungu', rumus: null, wujud: 'larutan', warna: '#6f3f94', air: true, ket: 'Mengandung antosianin, zat warna yang berubah menurut keasaman. Dipakai sebagai indikator alami.' },
  { id: 'ragi', nama: 'Ragi', rumus: null, wujud: 'serbuk', warna: '#b98f5c', ket: 'Jamur bersel satu yang masih hidup. Menghasilkan enzim.' },
  { id: 'pasir', nama: 'Pasir', rumus: 'SiO2', wujud: 'serbuk', warna: '#cdb383', leleh: 1713, ket: 'Pasir kuarsa, tersusun dari silikon dioksida.' },
  { id: 'peroksida', nama: 'Hidrogen peroksida', rumus: 'H2O2', wujud: 'larutan', warna: '#cfe4ee', air: true, ket: 'Dijual di apotek sebagai larutan 3% untuk antiseptik.' },
  { id: 'alkohol', nama: 'Alkohol (etanol)', rumus: 'C2H5OH', wujud: 'cair', warna: '#dbe8ee', leleh: -114, didih: 78, ket: 'Cairan yang mudah menguap dan mudah terbakar.' },
  { id: 'lilin', nama: 'Lilin', rumus: 'C25H52', wujud: 'padat', warna: '#efe6d3', leleh: 54, ket: 'Parafin, campuran hidrokarbon. C25H52 dipakai sebagai contoh molekulnya.' },
  { id: 'metana', nama: 'Gas alam (metana)', rumus: 'CH4', wujud: 'gas', warna: '#cfdcd8', leleh: -182, didih: -161, ket: 'Gas utama dalam gas bumi. Tidak berbau; bau pada gas rumah tangga sengaja ditambahkan.' },
  { id: 'karat', nama: 'Karat besi', rumus: 'Fe2O3', wujud: 'serbuk', warna: '#a2512c', ket: 'Besi(III) oksida. Karat asli juga mengikat sedikit air.' },
  { id: 'co2', nama: 'Karbon dioksida', rumus: 'CO2', wujud: 'gas', warna: '#cad2d6', leleh: -78.5, didih: -78.5, ket: 'Gas yang kita embuskan. Di bawah −78,5 °C menjadi es kering.' },
  { id: 'kapur', nama: 'Kapur tohor', rumus: 'CaO', wujud: 'serbuk', warna: '#ecebe6', ket: 'Kalsium oksida, hasil pembakaran batu kapur.', lab: 1 },
  { id: 'kapurmati', nama: 'Air kapur', rumus: 'Ca(OH)2', wujud: 'larutan', warna: '#dfe6e6', air: true, ket: 'Larutan kalsium hidroksida yang jernih dan bersifat basa.', lab: 1 },
  { id: 'hcl', nama: 'Asam klorida', rumus: 'HCl', wujud: 'larutan', warna: '#dfe9d6', air: true, ket: 'Asam kuat. Ada juga di lambung kita dalam bentuk encer.', lab: 1 },
  { id: 'naoh', nama: 'Soda api', rumus: 'NaOH', wujud: 'padat', warna: '#f3f3f3', leleh: 323, ket: 'Natrium hidroksida, basa kuat yang merusak kulit.', lab: 1 },
  { id: 'amonia', nama: 'Amonia', rumus: 'NH3', wujud: 'larutan', warna: '#dce6ea', air: true, ket: 'Larutan amonia berbau tajam dan bersifat basa.', lab: 1 },
  { id: 'pemutih', nama: 'Pemutih pakaian', rumus: 'NaClO', wujud: 'larutan', warna: '#e6ecc2', air: true, ket: 'Larutan natrium hipoklorit. Jangan pernah dicampur dengan pembersih lain.', lab: 1 },
  { id: 'terusi', nama: 'Terusi', rumus: 'CuSO4·5H2O', wujud: 'serbuk', warna: '#2a7fd0', ket: 'Tembaga(II) sulfat, kristal biru terang. Beracun bila tertelan.', lab: 1 },
  { id: 'agno3', nama: 'Perak nitrat', rumus: 'AgNO3', wujud: 'larutan', warna: '#e2e8ea', air: true, ket: 'Larutan bening yang mengandung ion perak. Meninggalkan noda hitam di kulit.', lab: 1 }
];
const PER_BAHAN = Object.fromEntries(BAHAN.map(b => [b.id, b]));

/* Unsur yang dalam bentuk murninya berupa molekul dua atom. */
const DWIATOM = new Set(['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']);

function zat(id) { // satu bentuk seragam untuk unsur dan bahan
  const b = PER_BAHAN[id];
  if (b) return { id, nama: b.nama, rumus: b.rumus, warna: b.warna, ket: b.ket, bahan: b };
  const u = PER_SIM[id];
  return u && { id, nama: u.nama, rumus: DWIATOM.has(id) ? id + '2' : id, warna: u.warna, ket: u.ket, unsur: u };
}
function wujudZat(id, t) {
  const b = PER_BAHAN[id];
  if (!b) return wujud(PER_SIM[id], t) || 'padat';
  if (b.air) return t < 0 ? 'padat' : t < 100 ? 'cair' : 'gas';
  if (b.leleh !== undefined && t < b.leleh) return b.wujud === 'serbuk' ? 'serbuk' : 'padat';
  if (b.didih !== undefined && t >= b.didih) return 'gas';
  if (b.leleh !== undefined) return 'cair';
  return b.wujud === 'larutan' ? 'cair' : b.wujud;
}
