/* Sumber setiap reaksi, dicek 22 Desember 2026.
   SUMBER[id] = [status, 'rujukan rujukan ...', catatan]
   status : 2 = reaksi dan keadaannya cocok dengan sumber
            1 = reaksinya tercatat di sumber, tetapi ada rincian (biasanya suhu) yang masih perkiraan
            0 = belum ditemukan sumber yang menyatakannya langsung
   rujukan: we:<unsur> WebElements · pc:<cid> PubChem · w:<Judul_Halaman> Wikipedia · selain itu kunci di RUJUKAN */
const RSC = 'https://edu.rsc.org/';
const RUJUKAN = {
  fes: ['RSC: besi dan belerang', RSC + 'representing-chemical-reactions/iron-and-sulfur-reaction/713.article'],
  zns: ['RSC: seng dan belerang', RSC + 'exhibition-chemistry/elemental-chemistry/2020048.article'],
  ali: ['RSC: aluminium dan iodin', RSC + 'experiments/reacting-aluminium-and-iodine/715.article'],
  alx: ['RSC: aluminium dan halogen', RSC + 'experiments/reactions-of-chlorine-bromine-and-iodine-with-aluminium/1766.article'],
  zni: ['RSC: seng dan iodin', RSC + 'experiments/exothermic-redox-reaction-of-zinc-with-iodine/716.article'],
  cuo: ['RSC: memanaskan tembaga', RSC + 'reactants-and-products/heating-copper-in-air/408.article'],
  fex: ['RSC: wol besi dan halogen', RSC + 'experiments/halogen-reactions-with-iron-wool/804.article'],
  wol: ['RSC: pembakaran wol besi', RSC + 'experiments/the-combustion-of-iron-wool/717.article'],
  lilin: ['RSC: hasil pembakaran lilin', RSC + 'experiments/identifying-the-products-of-combustion-demonstration/707.article'],
  karat: ['RSC: penyebab karat', RSC + 'experiments/what-causes-iron-to-rust/434.article'],
  gusur: ['RSC: logam dan larutan tembaga sulfat', RSC + 'experiments/exothermic-metal-displacement-reactions/1730.article'],
  perak: ['RSC: tembaga dan perak nitrat', RSC + 'exhibition-chemistry/displacement-reaction-of-silver-nitrate-and-copper-metal/2020046.article'],
  asap: ['RSC: amonia dan hidrogen klorida', RSC + 'experiments/diffusion-of-gases-ammonia-and-hydrogen-chloride/682.article'],
  etanoat: ['RSC: reaksi asam cuka', RSC + 'experiments/the-acidic-reactions-of-ethanoic-acid/462.article'],
  titrasi: ['RSC: natrium hidroksida dan asam klorida', RSC + 'concentration-of-solutions-and-titration/titrating-sodium-hydroxide-with-hydrochloric-acid/697.article'],
  co2air: ['RSC: karbon dioksida dan air', RSC + 'experiments/the-reaction-of-carbon-dioxide-with-water/414.article'],
  terusi: ['RSC: tembaga sulfat terhidrasi', RSC + 'experiments/a-reversible-reaction-of-hydrated-copperii-sulfate/437.article'],
  katalase: ['RSC: enzim katalase', RSC + 'experiments/testing-for-catalase-enzymes/425.article'],
  ragi: ['RSC: fermentasi dengan ragi', RSC + 'experiments/fermentation-of-glucose-using-yeast-14-16-years/470.article'],
  kubis: ['RSC: indikator kubis ungu', RSC + 'experiments/making-a-ph-indicator-using-red-cabbage/422.article'],
  pelangi: ['RSC: pelangi kubis ungu', RSC + 'primary-science/red-cabbage-rainbows/4011608.article'],
  susu: ['RSC: lem dari susu', RSC + 'experiments/making-glue-from-milk/459.article'],
  emulsi: ['RSC: pengemulsi di dapur', RSC + 'experiments/emulsifiers-in-the-kitchen/1726.article'],
  pasir: ['RSC: memisahkan pasir dan garam', RSC + 'separating-mixtures/separating-sand-and-salt-by-filtering-and-evaporation/386.article'],
  solder: ['RSC: membuat solder', RSC + 'experiments/making-solder-as-an-alloy-of-tin-and-lead/1742.article'],
  acs: ['ACS: energi pada reaksi kimia', 'https://www.acs.org/middleschoolchemistry/lessonplans/chapter6/lesson7.html'],
  telur: ['Exploratorium: telur tanpa kulit', 'https://annex.exploratorium.edu/cooking/eggs/activity-naked.html'],
  usgs: ['USGS: oksigen terlarut', 'https://www.usgs.gov/water-science-school/science/dissolved-oxygen-and-water'],
  doh: ['Dinas Kesehatan Washington: bahaya mencampur pemutih', 'https://doh.wa.gov/community-and-environment/contaminants/bleach-mixing-dangers']
};
const SUHU_KIRA = 'Suhu pemicunya perkiraan.', WARNA_KIRA = 'Warna persisnya perkiraan.';
const SUMBER = {
  'air-dari-unsur': [2, 'we:hydrogen pc:783'], 'bakar-karbon': [2, 'we:carbon pc:5462310'], 'bakar-belerang': [2, 'we:sulfur pc:5362487'],
  'bakar-fosforus': [2, 'we:phosphorus pc:5462309'], 'bakar-magnesium': [2, 'we:magnesium pc:5462224'], 'bakar-natrium': [2, 'we:sodium pc:5360545'],
  'kusam-natrium': [2, 'we:sodium'], 'bakar-kalium': [2, 'we:potassium pc:5462222 w:Potassium_superoxide'], 'bakar-litium': [2, 'we:lithium pc:3028194'],
  'bakar-rubidium': [1, 'we:rubidium pc:5357696', 'Sumber mencatat rubidium cepat kusam di udara dan menghasilkan RbO₂ bila terbakar. Suhu mulai menyalanya perkiraan.'],
  'bakar-sesium': [2, 'we:caesium pc:5354618 w:Caesium'], 'bakar-kalsium': [2, 'we:calcium pc:5460341'],
  'bakar-stronsium': [1, 'we:strontium w:Strontium', SUHU_KIRA], 'bakar-barium': [1, 'we:barium', SUHU_KIRA],
  'bakar-aluminium': [2, 'we:aluminium pc:5359268'], 'lapis-aluminium': [2, 'we:aluminium w:Aluminium'], 'bakar-besi': [1, 'we:iron wol', SUHU_KIRA],
  karat: [2, 'we:iron karat w:Rust'], 'karat-asin': [1, 'karat', 'Sumber menguji paku di air asin. Seberapa jauh lebih cepatnya tidak dicantumkan.'],
  'oksidasi-tembaga': [1, 'pc:23978 cuo we:copper', SUHU_KIRA], 'bakar-seng': [2, 'we:zinc pc:23994 w:Zinc'], 'oksidasi-raksa': [2, 'we:mercury w:Mercury(II)_oxide'],
  petir: [1, 'w:Nitric_oxide w:Lightning', SUHU_KIRA], 'oksidasi-silikon': [2, 'we:silicon'], 'bakar-titanium': [2, 'we:titanium pc:23963'], 'bakar-boron': [2, 'we:boron pc:5462311'],
  'bakar-metana': [2, 'pc:297 lilin'], 'bakar-alkohol': [2, 'pc:702 w:Ethanol'], 'bakar-lilin': [1, 'lilin w:Candle', 'Suhu pemicu dan rumus lilin (C₂₅H₅₂) adalah perkiraan. Lilin sebenarnya campuran.'],

  'li-air': [2, 'we:lithium'], 'na-air': [2, 'we:sodium pc:5360545'], 'k-air': [2, 'we:potassium w:Potassium'], 'rb-air': [2, 'we:rubidium pc:5357696'], 'cs-air': [2, 'we:caesium w:Caesium'],
  'ca-air': [2, 'we:calcium w:Calcium'], 'sr-air': [2, 'we:strontium w:Strontium'], 'ba-air': [2, 'we:barium pc:5355457'],
  'mg-air': [1, 'w:Magnesium pc:5462224 we:magnesium', 'Sumber berbeda pendapat: WebElements menyebut hampir tidak ada reaksi, sedangkan PubChem dan Wikipedia menyebut reaksinya lambat.'],
  'mg-uap': [1, 'we:magnesium', SUHU_KIRA], 'fe-uap': [1, 'w:Iron(II,III)_oxide', SUHU_KIRA], 'gas-air': [1, 'we:carbon w:Water_gas', SUHU_KIRA], 'cl-air': [2, 'we:chlorine doh'], 'f-air': [2, 'we:fluorine'],

  'al-cl': [1, 'we:aluminium alx', SUHU_KIRA], 'al-br': [2, 'we:aluminium alx'], 'al-i': [2, 'ali we:aluminium'], 'zn-i': [2, 'zni w:Zinc_iodide'],
  'fe-cl': [1, 'fex we:iron', SUHU_KIRA], 'cu-cl': [1, 'we:copper', SUHU_KIRA],
  'h-f': [1, 'we:hydrogen we:fluorine', 'Reaksinya tercatat terjadi bahkan dalam gelap. Batas suhu terendahnya perkiraan.'], 'h-cl': [1, 'w:Hydrogen w:Hydrogen_chloride', SUHU_KIRA],
  'h-br': [1, 'w:Bromine w:Hydrogen', 'Di industri dipakai 200–400 °C dengan katalis platina. Suhu tanpa katalis perkiraan.'], 'h-i': [1, 'w:Hydrogen_iodide', SUHU_KIRA], 'xe-f': [2, 'we:xenon w:Xenon_tetrafluoride'],

  'fe-s': [1, 'fes', SUHU_KIRA], 'zn-s': [1, 'zns', SUHU_KIRA], 'cu-s': [1, 'w:Copper(I)_sulfide', SUHU_KIRA], 'ag-s': [2, 'w:Silver w:Silver_sulfide'], 'hg-s': [2, 'w:Mercury_(element)'],
  'mg-s': [1, 'w:Magnesium_sulfide', SUHU_KIRA], 'al-s': [1, 'w:Aluminium_sulfide', SUHU_KIRA],
  'na-s': [1, 'w:Sodium_sulfide', 'Sumber mencatat reaksi ini di dalam pelarut khusus. Suhu dan nyala tanpa pelarut adalah perkiraan.'],
  'pb-s': [0, ''], 'li-n': [2, 'we:lithium w:Lithium_nitride'], 'mg-n': [2, 'we:magnesium w:Magnesium'], haber: [2, 'w:Haber_process'],
  sic: [1, 'w:Silicon_carbide', 'Sumber mencatat pembuatan dari pasir silika dan karbon pada 1.600–2.500 °C, bukan dari silikon murni.'],

  perunggu: [2, 'w:Bronze'], kuningan: [2, 'w:Brass w:Zinc'], baja: [2, 'w:Steel'], stainless: [2, 'w:Stainless_steel'], stainless2: [2, 'w:Stainless_steel'], solder: [2, 'solder w:Solder'],
  'emas-tembaga': [2, 'w:Colored_gold'], 'emas-perak': [2, 'w:Electrum'], 'perak-tembaga': [2, 'w:Sterling_silver'], 'amalgam-emas': [2, 'w:Mercury_(element) w:Artisanal_mining'], 'amalgam-perak': [2, 'w:Mercury_(element) w:Dental_amalgam'],
  nak: [2, 'w:Sodium–potassium_alloy'], 'ga-in': [1, 'w:Gallium', 'Yang tercatat cair pada suhu ruang adalah paduan galium, indium, dan timah. Tanpa timah masih perkiraan.'], 'ga-al': [2, 'w:Gallium'],

  'mg-hcl': [2, 'we:magnesium'], 'zn-hcl': [2, 'w:Zinc we:zinc'], 'fe-hcl': [2, 'w:Iron we:iron'], 'ca-hcl': [2, 'we:calcium'], 'ni-hcl': [2, 'w:Nickel we:nickel'], 'sn-hcl': [2, 'w:Tin'], 'al-hcl': [2, 'we:aluminium'],
  'mg-cuka': [2, 'etanoat'], 'zn-cuka': [2, 'w:Zinc_acetate'], 'fe-cuka': [2, 'w:Iron(II)_acetate'],
  'gunung-api': [2, 'acs w:Sodium_bicarbonate'], 'gunung-api-sabun': [1, 'acs w:Sodium_bicarbonate', 'Reaksinya sama dengan soda kue dan cuka. Pengaruh sabun belum kami temukan sumbernya.'], 'lemon-soda': [2, 'w:Citric_acid'],
  'telur-cuka': [2, 'telur'], 'telur-hcl': [1, 'w:Calcium_carbonate', 'Sumber mencatat asam kuat melarutkan kalsium karbonat. Kuatnya buih di animasi perkiraan.'], 'soda-hcl': [2, 'w:Sodium_bicarbonate'],
  netral: [2, 'titrasi'], 'cuka-naoh': [2, 'etanoat'], 'hcl-kapur': [2, 'w:Calcium_hydroxide'], 'asap-putih': [2, 'asap w:Ammonium_chloride'], 'hapus-karat': [2, 'w:Iron(III)_oxide'],
  'hapus-karat-cuka': [1, 'w:Iron(III)_oxide', 'Sumber mencatat asam lemah pun bereaksi dengan oksida besi. Lamanya dan rumus hasilnya disederhanakan.'],

  'kapur-air': [2, 'pc:14778'], 'uji-co2': [2, 'w:Limewater'], 'co2-naoh': [2, 'pc:14798'], 'air-soda': [2, 'co2air'], 'perak-klorida': [2, 'w:Silver_chloride'], 'perak-klorida-hcl': [2, 'w:Silver_chloride'], 'endapan-biru': [2, 'w:Copper(II)_hydroxide'],
  'fe-terusi': [2, 'w:Copper(II)_sulfate gusur'], 'zn-terusi': [2, 'w:Copper(II)_sulfate gusur'], 'mg-terusi': [2, 'gusur'], 'pohon-perak': [2, 'perak'],

  'urai-soda': [2, 'pc:516892 w:Sodium_bicarbonate'], 'urai-kapur': [2, 'pc:10112'], karamel: [2, 'w:Caramelization w:Caramel'], 'arang-gula': [1, 'w:Sucrose pc:5988', SUHU_KIRA], 'terusi-panas': [2, 'w:Copper(II)_sulfate terusi pc:24463'],
  'peroksida-ragi': [2, 'katalase w:Elephant%27s_toothpaste'], 'pasta-gajah': [2, 'w:Elephant%27s_toothpaste'], fermentasi: [1, 'ragi w:Yeast', 'Rentang suhunya perkiraan.'],
  'elektrolisis-air': [2, 'w:Electrolysis_of_water'], 'elektrolisis-garam': [2, 'w:Chloralkali_process'], 'elektrolisis-terusi': [1, 'w:Electroplating', 'Sumber mencatat pelapisan tembaga dengan listrik. Persamaan lengkapnya ditulis dari pengetahuan umum.'],
  'pemutih-hcl': [2, 'doh w:Sodium_hypochlorite'], 'pemutih-cuka': [2, 'doh'], 'pemutih-amonia': [2, 'doh w:Sodium_hypochlorite'],

  'larut-garam': [2, 'w:Seawater pasir'], 'es-garam': [2, 'w:Eutectic_system'], 'larut-gula': [2, 'pc:5988'], 'larut-soda': [2, 'pc:516892'], 'larut-terusi': [2, 'pc:24463'], 'larut-naoh': [2, 'pc:14798 w:Sodium_hydroxide'], 'larut-alkohol': [2, 'w:Ethanol'],
  'larut-cuka': [0, ''], 'larut-hcl': [0, ''], 'larut-lemon': [0, ''], 'larut-amonia': [0, ''], 'oksigen-larut': [2, 'usgs w:Oxygen'], 'minyak-air': [2, 'w:Miscibility emulsi'], emulsi: [2, 'emulsi w:Soap'], 'sabun-air': [0, ''],
  'pasir-air': [2, 'pasir'], 'telur-air': [1, 'pc:10112', 'Sumber mencatat tidak ada reaksi cepat dengan air.'], 'besi-pasir': [1, 'w:Magnetic_separation', 'Sumber membahas pemisahan dengan magnet secara umum.'],
  'iodin-alkohol': [2, 'w:Tincture_of_iodine'], 'iodin-air': [1, 'w:Iodine', WARNA_KIRA], 'susu-cuka': [2, 'susu w:Curd'], 'susu-lemon': [2, 'w:Paneer w:Curd'],
  'kubis-cuka': [2, 'w:PH_indicator kubis'], 'kubis-lemon': [2, 'pelangi w:Red_cabbage'], 'kubis-hcl': [2, 'w:Red_cabbage kubis'], 'kubis-soda': [1, 'pelangi w:PH_indicator', WARNA_KIRA], 'kubis-sabun': [1, 'pelangi', WARNA_KIRA],
  'kubis-amonia': [1, 'w:Red_cabbage', WARNA_KIRA], 'kubis-kapur': [1, 'w:Red_cabbage', WARNA_KIRA], 'kubis-naoh': [2, 'w:Red_cabbage'],
  'kubis-air': [1, 'w:Red_cabbage w:Anthocyanin', WARNA_KIRA], 'kubis-garam': [1, 'w:Anthocyanin', 'Sumber menyatakan warnanya mengikuti keasaman. Garam sendiri tidak disebut.'], 'kubis-gula': [1, 'w:Anthocyanin', 'Sumber menyatakan warnanya mengikuti keasaman. Gula sendiri tidak disebut.']
};
/* Kelompok logam dengan halogen */
const WE_U = { Li: 'lithium', Na: 'sodium', K: 'potassium', Rb: 'rubidium', Cs: 'caesium', Mg: 'magnesium', Ca: 'calcium', Sr: 'strontium', Ba: 'barium' };
for (const m of ['Li', 'Na', 'K', 'Rb', 'Cs']) for (const h of ['f', 'cl', 'br', 'i']) SUMBER[`${m.toLowerCase()}-${h}`] = [1, 'we:' + WE_U[m], SUHU_KIRA];
for (const m of ['Mg', 'Ca', 'Sr', 'Ba']) for (const h of ['f', 'cl', 'br', 'i']) SUMBER[`${m.toLowerCase()}-${h}`] = [1, 'w:Alkaline_earth_metal' + (m === 'Ba' || (m === 'Mg' && 'fi'.includes(h)) || (m === 'Sr' && h === 'f') ? '' : ' we:' + WE_U[m]), SUHU_KIRA];
SUMBER['sr-br'] = [2, 'we:strontium w:Alkaline_earth_metal'];

const STATUS_T = ['Belum ada sumber', 'Sebagian perkiraan', 'Cocok dengan sumber'];
const NAMA_PC = { 783: 'hidrogen', 5462310: 'karbon', 5362487: 'belerang', 5462309: 'fosforus', 5462224: 'magnesium', 5360545: 'natrium', 5462222: 'kalium', 3028194: 'litium', 5357696: 'rubidium', 5354618: 'sesium', 5460341: 'kalsium', 5355457: 'barium', 5359268: 'aluminium', 23978: 'tembaga', 23994: 'seng', 23963: 'titanium', 5462311: 'boron', 297: 'metana', 702: 'etanol', 14778: 'kalsium oksida', 14798: 'natrium hidroksida', 516892: 'natrium bikarbonat', 10112: 'kalsium karbonat', 5988: 'sukrosa', 24463: 'tembaga sulfat' };
function rujuk(k) { // 'we:iron' -> [judul, url]
  if (k.startsWith('we:')) return ['WebElements: ' + k.slice(3), `https://www.webelements.com/${k.slice(3)}/chemistry.html`];
  if (k.startsWith('pc:')) return ['PubChem: ' + NAMA_PC[k.slice(3)], 'https://pubchem.ncbi.nlm.nih.gov/compound/' + k.slice(3)];
  if (k.startsWith('w:')) return ['Wikipedia: ' + decodeURIComponent(k.slice(2)).replace(/_/g, ' '), 'https://en.wikipedia.org/wiki/' + k.slice(2)];
  return RUJUKAN[k];
}
const sumberDari = id => { const [status, kunciR, cat = ''] = SUMBER[id] || [0, '']; return { status, cat, daftar: kunciR.split(' ').filter(Boolean).map(rujuk) }; };
function sumberHtml(id) {
  const s = sumberDari(id);
  return `<div class="sumber"><h3>Sumber</h3><p><b class="st${s.status}">${STATUS_T[s.status]}.</b> ${s.status ? s.cat : 'Kami belum menemukan sumber yang menyatakan hal ini secara langsung. Anggap sebagai pengetahuan umum yang belum dicek.'}</p>${s.daftar.length ? `<ul>${s.daftar.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul>` : ''}</div>`;
}
