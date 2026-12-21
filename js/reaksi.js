/* Daftar reaksi. Sumber dan status pengecekan tiap entri ada di sumber.js.
   R(id, bahan, { syarat }, persamaan, hasil, jenis, energi, bahaya, efek, penjelasan, sehari-hari)
   syarat : min/maks suhu °C; api:1 = percikan api bisa menggantikan suhu min; listrik:1 = butuh arus listrik
   energi : +1 melepas panas, -1 menyerap panas, 0 hampir tidak terasa
   bahaya : 0 bisa dicoba bersama orang dewasa, 1 hanya di laboratorium, 2 jangan pernah dilakukan
   efek   : api, ledak, gas(warna), asap, endapan, cair, padat, buih, percik, uap, pijar, lapis, minyak, lari */
const REAKSI = [];
function R(id, isi, syarat, pers, hasil, jenis, energi, bahaya, fx, ket, hari = '') {
  REAKSI.push({ id, isi, syarat, pers, hasil, jenis, energi, bahaya, fx, ket, hari });
}
const AIR = { min: 0, maks: 100, basah: 1 };           // reaksi di dalam air cair
const namaU = s => PER_SIM[s].nama.split(' (')[0].toLowerCase();

/* ---------- Pembakaran dan reaksi dengan oksigen ---------- */
R('air-dari-unsur', ['H', 'O'], { min: 500, api: 1 }, '2H2 + O2 -> 2H2O', 'Air (uap air)', 'Pembakaran', 1, 2, { api: '#b9d4ff', ledak: 1, uap: 1 },
  'Hidrogen terbakar sangat cepat sehingga terdengar letupan. Setiap dua molekul hidrogen bergabung dengan satu molekul oksigen menjadi dua molekul air.', 'Roket memakai hidrogen dan oksigen cair sebagai bahan bakar. Asap putihnya terutama uap air.');
R('bakar-karbon', ['C', 'O'], { min: 450, api: 1 }, 'C + O2 -> CO2', 'Karbon dioksida', 'Pembakaran', 1, 1, { pijar: '#ff6a2a', gas: '#cfd6d8' },
  'Arang membara dan bergabung dengan oksigen menjadi gas karbon dioksida. Jika oksigennya kurang, terbentuk karbon monoksida (CO) yang beracun.', 'Arang sate. Jangan membakar arang di ruang tertutup karena gas CO tidak berbau tetapi mematikan.');
R('bakar-belerang', ['S', 'O'], { min: 232, api: 1 }, 'S + O2 -> SO2', 'Belerang dioksida', 'Pembakaran', 1, 2, { api: '#4a6dff', gas: '#dfe3d0' },
  'Belerang terbakar dengan api biru dan menghasilkan gas berbau menyengat yang mengganggu pernapasan.', 'Api biru di Kawah Ijen berasal dari gas belerang yang terbakar. Gas SO2 juga menjadi salah satu penyebab hujan asam.');
R('bakar-fosforus', ['P', 'O'], { min: 260, api: 1 }, '4P + 5O2 -> P4O10', 'Fosforus pentoksida', 'Pembakaran', 1, 2, { api: '#fff0b0', asap: '#f2f2f2', padat: '#f4f4f2' },
  'Fosforus menyala terang dan menghasilkan asap putih tebal. Fosforus merah menyala sekitar 260 °C, sedangkan fosforus putih sudah menyala sekitar 30 °C.', 'Bidang gesek pada kotak korek api mengandung fosforus merah.');
R('bakar-magnesium', ['Mg', 'O'], { min: 473, api: 1 }, '2Mg + O2 -> 2MgO', 'Magnesium oksida', 'Pembakaran', 1, 1, { api: '#ffffff', pijar: '#ffffff', asap: '#f1f1f1', padat: '#f4f4f2' },
  'Magnesium terbakar dengan cahaya putih yang sangat menyilaukan dan meninggalkan serbuk putih. Di udara biasa, sebagian juga bergabung dengan nitrogen.', 'Dipakai pada suar dan kembang api putih. Jangan menatap cahayanya secara langsung.');
R('bakar-natrium', ['Na', 'O'], { min: 120, api: 1 }, '2Na + O2 -> Na2O2', 'Natrium peroksida', 'Pembakaran', 1, 2, { api: '#ffc21f', asap: '#efe9d5', padat: '#efe5b0' },
  'Natrium terbakar dengan nyala kuning terang. Dengan oksigen yang cukup, hasil utamanya natrium peroksida.', 'Warna kuning yang sama terlihat pada lampu jalan natrium.');
R('kusam-natrium', ['Na', 'O'], { min: -50, maks: 120 }, '4Na + O2 -> 2Na2O', 'Natrium oksida', 'Oksidasi', 1, 1, { lapis: '#b9b7ad' },
  'Permukaan natrium yang baru dipotong mengilap, lalu cepat menjadi kusam karena bereaksi dengan oksigen.', 'Karena itu natrium disimpan di dalam minyak.');
R('bakar-kalium', ['K', 'O'], { min: 20 }, 'K + O2 -> KO2', 'Kalium superoksida', 'Oksidasi', 1, 2, { api: '#c9a2ff', padat: '#e5cf72' },
  'Kalium cepat bereaksi dengan oksigen dan bisa menyala dengan warna ungu muda.', 'KO2 dipakai pada alat bantu napas darurat karena dapat menghasilkan oksigen.');
R('bakar-litium', ['Li', 'O'], { min: 180, api: 1 }, '4Li + O2 -> 2Li2O', 'Litium oksida', 'Pembakaran', 1, 2, { api: '#ff3b4d', padat: '#f1f1ef' },
  'Litium terbakar dengan nyala merah tua dan menghasilkan padatan putih.', 'Kebakaran baterai litium sulit dipadamkan. Jauhi baterai yang menggembung.');
R('bakar-rubidium', ['Rb', 'O'], { min: 0 }, 'Rb + O2 -> RbO2', 'Rubidium superoksida', 'Oksidasi', 1, 2, { api: '#d26bd0', padat: '#c69a4a' }, 'Rubidium sangat cepat kusam di udara dan dapat menyala. Bila terbakar, hasil utamanya rubidium superoksida.');
R('bakar-sesium', ['Cs', 'O'], { min: 0 }, 'Cs + O2 -> CsO2', 'Sesium superoksida', 'Oksidasi', 1, 2, { api: '#8f8dff', padat: '#d8a23c' }, 'Sesium dapat menyala sendiri di udara pada suhu ruang, terutama bila permukaannya bersih.', 'Sesium disimpan dalam tabung kaca kedap udara.');
R('bakar-kalsium', ['Ca', 'O'], { min: 790, api: 1 }, '2Ca + O2 -> 2CaO', 'Kalsium oksida (kapur tohor)', 'Pembakaran', 1, 1, { api: '#ff7a3a', padat: '#f1efe9' }, 'Kalsium terbakar dengan nyala jingga kemerahan dan menghasilkan kapur tohor yang putih. Di udara biasa, sebagian juga bergabung dengan nitrogen.');
R('bakar-stronsium', ['Sr', 'O'], { min: 300, api: 1 }, '2Sr + O2 -> 2SrO', 'Stronsium oksida', 'Pembakaran', 1, 1, { api: '#ff2230', padat: '#efefeb' }, 'Stronsium terbakar dengan nyala merah terang. Di udara biasa, sebagian juga bergabung dengan nitrogen.', 'Senyawa stronsium memberi warna merah pada kembang api.');
R('bakar-barium', ['Ba', 'O'], { min: 300, api: 1 }, '2Ba + O2 -> 2BaO', 'Barium oksida', 'Pembakaran', 1, 1, { api: '#9be36a', padat: '#efefeb' }, 'Barium terbakar dengan nyala hijau pucat. Sebagian juga menjadi barium peroksida, dan di udara biasa ada pula yang bergabung dengan nitrogen.', 'Senyawa barium memberi warna hijau pada kembang api.');
R('bakar-aluminium', ['Al', 'O'], { min: 400, api: 1 }, '4Al + 3O2 -> 2Al2O3', 'Aluminium oksida', 'Pembakaran', 1, 1, { api: '#fdfdf2', percik: '#ffffff', padat: '#e9e9e6' }, 'Serbuk aluminium yang halus sudah bisa terbakar pada sekitar 400 °C dengan percikan putih terang.', 'Bahan pada kembang api perak. Batangan aluminium jauh lebih sulit terbakar daripada serbuknya.');
R('lapis-aluminium', ['Al', 'O'], { min: -100, maks: 400 }, '4Al + 3O2 -> 2Al2O3', 'Lapisan aluminium oksida', 'Oksidasi', 1, 0, { lapis: '#dfe3e5' }, 'Permukaan aluminium langsung tertutup lapisan oksida yang sangat tipis. Lapisan ini rapat dan melindungi logam di bawahnya.', 'Itulah sebabnya panci dan kusen aluminium tidak berkarat seperti besi.');
R('bakar-besi', ['Fe', 'O'], { min: 500, api: 1 }, '3Fe + 2O2 -> Fe3O4', 'Besi(II,III) oksida', 'Pembakaran', 1, 1, { percik: '#ffb347', pijar: '#ff8a2a', padat: '#34343a' }, 'Besi yang halus, seperti wol baja, membara dan memercik lalu menjadi oksida hitam.', 'Percikan saat memotong besi adalah serpihan besi yang terbakar.');
R('karat', ['Fe', 'O', 'air'], AIR, '4Fe + 3O2 + 2H2O -> 4FeO(OH)', 'Karat (besi oksida terhidrasi)', 'Korosi', 1, 0, { lapis: '#a4522b', cair: '#b98a68' }, 'Besi perlahan bergabung dengan oksigen dan air menjadi karat cokelat kemerahan. Di dunia nyata prosesnya berhari-hari; animasi ini dipercepat.', 'Paku, pagar, dan sepeda yang kehujanan. Cat dan minyak mencegah air dan udara menyentuh besi.');
R('karat-asin', ['Fe', 'O', 'air', 'garam'], AIR, '4Fe + 3O2 + 2H2O -> 4FeO(OH)', 'Karat (lebih cepat)', 'Korosi', 1, 0, { lapis: '#a4522b', cair: '#b07a52' }, 'Garam membuat air lebih mudah menghantarkan muatan listrik, sehingga besi berkarat lebih cepat. Garamnya sendiri tidak habis bereaksi.', 'Mobil dan kapal di tepi laut lebih cepat berkarat.');
R('oksidasi-tembaga', ['Cu', 'O'], { min: 300, maks: 1000 }, '2Cu + O2 -> 2CuO', 'Tembaga(II) oksida', 'Oksidasi', 1, 1, { lapis: '#26211f' }, 'Tembaga panas berubah menjadi hitam karena terbentuk lapisan tembaga(II) oksida. Pada suhu merah membara, terbentuk juga tembaga(I) oksida (Cu2O) yang kemerahan.', 'Kawat tembaga yang terbakar menjadi hitam.');
R('bakar-seng', ['Zn', 'O'], { min: 460, api: 1 }, '2Zn + O2 -> 2ZnO', 'Seng oksida', 'Pembakaran', 1, 1, { api: '#a9f0d8', asap: '#f4f4f4', padat: '#f5f5ee' }, 'Serbuk seng terbakar dengan nyala hijau kebiruan dan menghasilkan asap putih seng oksida.', 'Seng oksida dipakai pada tabir surya dan salep kulit.');
R('oksidasi-raksa', ['Hg', 'O'], { min: 300, maks: 400 }, '2Hg + O2 -> 2HgO', 'Raksa(II) oksida', 'Oksidasi', 1, 2, { padat: '#d2492a' }, 'Raksa yang dipanaskan lama di udara membentuk serbuk merah jingga. Jika dipanaskan lebih tinggi, serbuk ini terurai kembali.', 'Percobaan seperti ini membantu ilmuwan abad ke-18 memahami oksigen. Uap raksa sangat beracun.');
R('petir', ['N', 'O'], { min: 1900, api: 1 }, 'N2 + O2 -> 2NO', 'Nitrogen monoksida', 'Penggabungan', -1, 2, { kilat: 1, gas: '#c98d5a' }, 'Nitrogen dan oksigen hanya bergabung pada suhu yang sangat tinggi, seperti di dalam petir. Gas NO lalu bereaksi dengan oksigen menjadi NO2 yang cokelat.', 'Petir membantu menyuburkan tanah karena hasil akhirnya terbawa hujan sebagai nitrat.');
R('oksidasi-silikon', ['Si', 'O'], { min: 900 }, 'Si + O2 -> SiO2', 'Silikon dioksida', 'Oksidasi', 1, 1, { lapis: '#dfe3e2' }, 'Pada suhu tinggi, permukaan silikon membentuk lapisan silikon dioksida, bahan yang sama dengan pasir kuarsa.', 'Lapisan ini dipakai sebagai penyekat listrik di dalam chip.');
R('bakar-titanium', ['Ti', 'O'], { min: 1200, api: 1 }, 'Ti + O2 -> TiO2', 'Titanium dioksida', 'Pembakaran', 1, 1, { api: '#ffffff', percik: '#fff7d0', padat: '#f8f8f6' }, 'Serbuk titanium terbakar dengan percikan putih terang.', 'Titanium dioksida adalah pigmen putih pada cat dan pasta gigi.');
R('bakar-boron', ['B', 'O'], { min: 580, api: 1 }, '4B + 3O2 -> 2B2O3', 'Boron oksida', 'Pembakaran', 1, 1, { api: '#4be06a', padat: '#ececea' }, 'Serbuk boron terbakar dengan cahaya hijau.');
R('bakar-metana', ['metana', 'O'], { min: 537, api: 1 }, 'CH4 + 2O2 -> CO2 + 2H2O', 'Karbon dioksida dan uap air', 'Pembakaran', 1, 2, { api: '#5a9bff', uap: 1 }, 'Gas alam terbakar dengan api biru bila oksigennya cukup.', 'Kompor gas. Api kuning berarti pembakarannya kurang sempurna.');
R('bakar-alkohol', ['alkohol', 'O'], { min: 363, api: 1 }, 'C2H5OH + 3O2 -> 2CO2 + 3H2O', 'Karbon dioksida dan uap air', 'Pembakaran', 1, 2, { api: '#6fa4ff', uap: 1 }, 'Etanol terbakar dengan api biru yang hampir tidak terlihat.', 'Cairan pembersih tangan beralkohol mudah terbakar. Jauhkan dari api.');
R('bakar-lilin', ['lilin', 'O'], { min: 250, api: 1 }, 'C25H52 + 38O2 -> 25CO2 + 26H2O', 'Karbon dioksida dan uap air', 'Pembakaran', 1, 1, { api: '#ffb545', uap: 1 }, 'Panas melelehkan lilin, sumbu menyerapnya, lalu uap lilin itulah yang terbakar.', 'Tutup lilin yang menyala dengan gelas: api padam setelah oksigennya berkurang.');

/* ---------- Logam alkali dan alkali tanah dengan air ---------- */
const alkali = [
  ['Li', '#ff5a5a', 'Litium mengapung dan mendesis pelan sambil mengeluarkan gas hidrogen.', 0],
  ['Na', '#ffc933', 'Natrium meleleh menjadi bola kecil dan meluncur di atas air. Gas hidrogennya bisa menyala.', 1],
  ['K', '#c79bff', 'Kalium langsung menyala dengan api ungu muda karena panas reaksinya membakar gas hidrogen.', 1],
  ['Rb', '#d873c9', 'Rubidium meledak begitu menyentuh air.', 2], ['Cs', '#9390ff', 'Sesium meledak hebat begitu menyentuh air dan bisa memecahkan wadah kaca.', 2]];
alkali.forEach(([s, w, k, kuat]) => {
  R(s.toLowerCase() + '-air', [s, 'air'], { ...AIR }, `2${s} + 2H2O -> 2${s}OH + H2`, `${PER_SIM[s].nama} hidroksida dan gas hidrogen`, 'Logam dengan air', 1, 2,
    { gas: '#eef4f8', lari: 1, ...(kuat ? { api: w } : {}), ...(kuat > 1 ? { ledak: 1 } : {}), uap: 1 }, k + ' Air yang tersisa menjadi basa.', 'Semakin ke bawah dalam golongan 1, semakin hebat reaksinya: Li < Na < K < Rb < Cs.');
});
[['Ca', 'Kalsium tenggelam lalu mengeluarkan gelembung hidrogen, lebih cepat daripada magnesium tetapi lebih lambat daripada stronsium. Air menjadi keruh putih.'], ['Sr', 'Stronsium bereaksi lebih cepat daripada kalsium.'], ['Ba', 'Barium bereaksi paling cepat di antara Ca, Sr, dan Ba.']].forEach(([s, k]) =>
  R(s.toLowerCase() + '-air', [s, 'air'], { ...AIR }, `${s} + 2H2O -> ${s}(OH)2 + H2`, `${PER_SIM[s].nama} hidroksida dan gas hidrogen`, 'Logam dengan air', 1, 1, { gas: '#eef4f8', cair: '#dfe5e4', uap: 1 }, k));
R('mg-air', ['Mg', 'air'], { min: 60, maks: 100, basah: 1 }, 'Mg + 2H2O -> Mg(OH)2 + H2', 'Magnesium hidroksida dan gas hidrogen', 'Logam dengan air', 1, 1, { gas: '#eef4f8', lapis: '#e8e8e4' }, 'Magnesium bereaksi sangat lambat dengan air. Di air panas, gelembung kecil hidrogen muncul perlahan di permukaannya.', 'Magnesium hidroksida dipakai sebagai obat maag.');
R('mg-uap', ['Mg', 'air'], { min: 400 }, 'Mg + H2O -> MgO + H2', 'Magnesium oksida dan gas hidrogen', 'Logam dengan uap air', 1, 2, { api: '#ffffff', padat: '#f2f2ee' }, 'Magnesium panas terbakar terang di dalam uap air.', 'Karena itu kebakaran magnesium tidak boleh disiram air.');
R('fe-uap', ['Fe', 'air'], { min: 500 }, '3Fe + 4H2O -> Fe3O4 + 4H2', 'Besi(II,III) oksida dan gas hidrogen', 'Logam dengan uap air', 1, 1, { gas: '#eef4f8', lapis: '#2f3036' }, 'Besi merah membara bereaksi dengan uap air dan menghasilkan hidrogen.', 'Cara ini pernah dipakai untuk membuat gas balon udara.');
R('gas-air', ['C', 'air'], { min: 800 }, 'C + H2O -> CO + H2', 'Karbon monoksida dan hidrogen', 'Karbon dengan uap air', -1, 2, { gas: '#d5dbdc', pijar: '#ff6a2a' }, 'Arang yang membara mengubah uap air menjadi campuran gas yang mudah terbakar. Karbon monoksidanya beracun.');
R('cl-air', ['Cl', 'air'], { ...AIR }, 'Cl2 + H2O -> HCl + HClO', 'Asam klorida dan asam hipoklorit', 'Klorin dengan air', 1, 2, { cair: '#d8e3a0' }, 'Sebagian klorin yang larut bereaksi dengan air. Asam hipoklorit inilah yang membunuh kuman. Reaksinya bisa berjalan bolak-balik.', 'Air ledeng dan kolam renang dibersihkan dengan cara ini, dalam takaran yang aman.');
R('f-air', ['F', 'air'], { ...AIR }, '2F2 + 2H2O -> 4HF + O2', 'Hidrogen fluorida dan oksigen', 'Fluorin dengan air', 1, 2, { api: '#dfe6ff', gas: '#e9ecb6' }, 'Fluorin begitu kuat sampai bisa merebut hidrogen dari air dan melepaskan oksigen.');

/* ---------- Logam dengan halogen (garam) ---------- */
const NYALA = { Li: '#ff4d5a', Na: '#ffc21f', K: '#c79bff', Rb: '#d873c9', Cs: '#9390ff', Mg: '#ffffff', Ca: '#ff8048', Sr: '#ff2b36', Ba: '#9be36a' };
const IDA = { F: 'fluorida', Cl: 'klorida', Br: 'bromida', I: 'iodida' };
for (const m of ['Li', 'Na', 'K', 'Rb', 'Cs']) for (const h of ['F', 'Cl', 'Br', 'I']) {
  const dapur = m === 'Na' && h === 'Cl';
  R(`${m}-${h}`.toLowerCase(), [m, h], { min: h === 'I' ? 110 : h === 'F' ? -200 : 20, ...(h === 'I' ? { api: 1 } : {}) }, `2${m} + ${h}2 -> 2${m}${h}`, dapur ? 'Garam dapur (natrium klorida)' : `${PER_SIM[m].nama} ${IDA[h]}`, 'Pembentukan garam', 1, 2,
    { api: NYALA[m], asap: '#f3f3f1', padat: '#f6f6f4' }, `Atom ${namaU(m)} memberikan satu elektronnya kepada atom ${namaU(h)}. Keduanya menjadi bermuatan berlawanan, lalu saling tarik membentuk kristal garam.` + (dapur ? ' Logam yang meledak di air dan gas beracun berubah menjadi garam yang bisa dimakan.' : ''),
    dapur ? 'Garam dapur tidak dibuat dengan cara ini. Di Indonesia garam umumnya diperoleh dengan menguapkan air laut.' : m === 'Na' && h === 'F' ? 'Natrium fluorida dipakai dalam pasta gigi, dalam jumlah kecil.' : m === 'K' && h === 'I' ? 'Kalium iodida pernah dipakai untuk menambah iodium pada garam dapur.' : '');
}
for (const m of ['Mg', 'Ca', 'Sr', 'Ba']) for (const h of ['F', 'Cl', 'Br', 'I'])
  R(`${m}-${h}`.toLowerCase(), [m, h], { min: m === 'Sr' && h === 'Br' ? 400 : m === 'Sr' && h === 'I' ? 600 : 300, api: 1 }, `${m} + ${h}2 -> ${m}${h}2`, `${PER_SIM[m].nama} ${IDA[h]}`, 'Pembentukan garam', 1, 2, { api: NYALA[m], padat: '#f4f4f1' },
    `Atom ${namaU(m)} memberikan dua elektron, masing-masing satu untuk dua atom ${namaU(h)}. Karena itu ada angka 2 pada rumus hasilnya.`, m === 'Ca' && h === 'Cl' ? 'Kalsium klorida dipakai sebagai penyerap lembap.' : m === 'Ca' && h === 'F' ? 'Kalsium fluorida adalah mineral fluorit.' : '');
R('al-cl', ['Al', 'Cl'], { min: 200, api: 1 }, '2Al + 3Cl2 -> 2AlCl3', 'Aluminium klorida', 'Pembentukan garam', 1, 2, { api: '#ffffff', asap: '#f0f0e6', padat: '#f1efd9' }, 'Aluminium panas menyala di dalam gas klorin dan menghasilkan asap putih.');
R('al-br', ['Al', 'Br'], { min: 0 }, '2Al + 3Br2 -> 2AlBr3', 'Aluminium bromida', 'Pembentukan garam', 1, 2, { api: '#ffb26b', percik: '#ffe0b0', asap: '#a8573d', padat: '#efe6cc' }, 'Setelah beberapa saat, aluminium menyala sendiri di dalam bromin cair.');
R('al-i', ['Al', 'I', 'air'], { ...AIR }, '2Al + 3I2 -> 2AlI3', 'Aluminium iodida', 'Pembentukan garam', 1, 2, { api: '#d5b8ff', asap: '#7d3fa6', padat: '#c9bdb0' }, 'Setetes air memulai reaksi. Panasnya menguapkan sisa iodin menjadi asap ungu pekat. Air di sini bertugas sebagai pemicu.');
R('zn-i', ['Zn', 'I', 'air'], { ...AIR }, 'Zn + I2 -> ZnI2', 'Seng iodida', 'Pembentukan garam', 1, 1, { asap: '#7d3fa6', padat: '#efeee8' }, 'Setelah diberi sedikit air, serbuk seng dan iodin bereaksi dan menjadi panas.');
R('fe-cl', ['Fe', 'Cl'], { min: 250 }, '2Fe + 3Cl2 -> 2FeCl3', 'Besi(III) klorida', 'Pembentukan garam', 1, 2, { pijar: '#ff7a2a', asap: '#9a5a2e', padat: '#5c3320' }, 'Besi panas membara di dalam klorin dan mengeluarkan asap cokelat.', 'Besi(III) klorida dipakai untuk membuat papan sirkuit elektronik.');
R('cu-cl', ['Cu', 'Cl'], { min: 250 }, 'Cu + Cl2 -> CuCl2', 'Tembaga(II) klorida', 'Pembentukan garam', 1, 2, { pijar: '#ff9a3a', asap: '#a98d4a', padat: '#8c7a35' }, 'Tembaga panas membara di dalam klorin. Jika hasilnya dilarutkan di air, warnanya menjadi hijau kebiruan.');
[['F', { min: -250 }, 'Hidrogen dan fluorin meledak begitu bertemu, bahkan pada suhu sangat dingin.', 1], ['Cl', { min: 250, api: 1 }, 'Campuran ini meledak bila terkena percikan api atau cahaya matahari yang kuat.', 1], ['Br', { min: 300, api: 1 }, 'Hidrogen dan bromin perlu dipanaskan agar bereaksi.', 0], ['I', { min: 300, maks: 1000 }, 'Reaksinya lambat dan bolak-balik: sebagian hasilnya terurai kembali.', 0]].forEach(([h, s, k, l]) =>
  R('h-' + h.toLowerCase(), ['H', h], s, `H2 + ${h}2 -> 2H${h}`, `Hidrogen ${IDA[h]}`, 'Penggabungan', h === 'I' ? 0 : 1, 2, { ...(l ? { ledak: 1, api: '#e8f2d0' } : {}), gas: '#eceeea' }, k, h === 'Cl' ? 'Jika larut dalam air, hidrogen klorida menjadi asam klorida seperti di lambung kita.' : ''));
R('xe-f', ['Xe', 'F'], { min: 300, maks: 600 }, 'Xe + 2F2 -> XeF4', 'Xenon tetrafluorida', 'Penggabungan', 1, 2, { padat: '#f7f7f7' }, 'Xenon termasuk gas mulia, tetapi fluorin yang sangat kuat bisa memaksanya membentuk kristal bening. Percobaan aslinya memakai wadah nikel, sekitar 400 °C.', 'Bukti bahwa gas mulia tidak selalu "malas".');

/* ---------- Logam dengan belerang, nitrogen, dan lainnya ---------- */
R('fe-s', ['Fe', 'S'], { min: 400, api: 1 }, 'Fe + S -> FeS', 'Besi(II) sulfida', 'Penggabungan', 1, 1, { pijar: '#ff7a2a', padat: '#2d2a28' }, 'Sebelum dipanaskan, besi masih bisa dipisahkan dari belerang dengan magnet. Setelah bereaksi, terbentuk zat baru yang tidak bisa dipisahkan dengan magnet.', 'Contoh terkenal untuk membedakan campuran dan senyawa.');
R('zn-s', ['Zn', 'S'], { min: 400, api: 1 }, 'Zn + S -> ZnS', 'Seng sulfida', 'Penggabungan', 1, 2, { api: '#bfe8c8', asap: '#f0f0e2', ledak: 1, padat: '#f0efdf' }, 'Campuran serbuk seng dan belerang menyala mendadak dengan kilat terang.', 'Seng sulfida dipakai pada cat yang menyala dalam gelap.');
R('cu-s', ['Cu', 'S'], { min: 300 }, '2Cu + S -> Cu2S', 'Tembaga(I) sulfida', 'Penggabungan', 1, 1, { pijar: '#ff7a2a', padat: '#2b2d36' }, 'Tembaga panas membara di dalam uap belerang dan berubah menjadi hitam.');
R('ag-s', ['Ag', 'S'], { min: 0 }, '2Ag + S -> Ag2S', 'Perak sulfida', 'Penggabungan', 1, 0, { lapis: '#2c2a2c' }, 'Perak perlahan menghitam karena terbentuk lapisan perak sulfida.', 'Perhiasan perak menghitam karena senyawa belerang di udara dan keringat.');
R('hg-s', ['Hg', 'S'], { min: 0 }, 'Hg + S -> HgS', 'Raksa(II) sulfida', 'Penggabungan', 1, 2, { padat: '#2a2626' }, 'Raksa bereaksi dengan serbuk belerang bahkan pada suhu ruang dan menjadi padatan hitam yang tidak mudah menguap.', 'Belerang dapat dipakai petugas untuk mengikat tumpahan raksa.');
R('mg-s', ['Mg', 'S'], { min: 500, api: 1 }, 'Mg + S -> MgS', 'Magnesium sulfida', 'Penggabungan', 1, 2, { api: '#ffffff', padat: '#efe9dc' }, 'Magnesium dan belerang menyala sangat terang.');
R('al-s', ['Al', 'S'], { min: 600, api: 1 }, '2Al + 3S -> Al2S3', 'Aluminium sulfida', 'Penggabungan', 1, 2, { api: '#fff7dc', padat: '#cfccc2' }, 'Serbuk aluminium dan belerang terbakar hebat setelah dinyalakan.');
R('na-s', ['Na', 'S'], { min: 100, api: 1 }, '2Na + S -> Na2S', 'Natrium sulfida', 'Penggabungan', 1, 2, { api: '#ffc21f', padat: '#dcc98f' }, 'Natrium dan belerang yang meleleh bereaksi sangat hebat.');
R('pb-s', ['Pb', 'S'], { min: 400 }, 'Pb + S -> PbS', 'Timbal(II) sulfida', 'Penggabungan', 1, 2, { padat: '#4b4d55' }, 'Timbal dan belerang bergabung menjadi padatan abu-abu gelap mengilap.', 'Di alam, senyawa ini dikenal sebagai mineral galena.');
R('li-n', ['Li', 'N'], { min: 20 }, '6Li + N2 -> 2Li3N', 'Litium nitrida', 'Penggabungan', 1, 1, { lapis: '#5a2f38' }, 'Litium adalah satu-satunya logam alkali yang bereaksi langsung dengan nitrogen pada suhu ruang. Prosesnya lambat.');
R('mg-n', ['Mg', 'N'], { min: 620 }, '3Mg + N2 -> Mg3N2', 'Magnesium nitrida', 'Penggabungan', 1, 1, { pijar: '#ffffff', padat: '#c9c479' }, 'Serbuk magnesium yang dipanaskan sampai hampir meleleh bisa mengikat nitrogen, gas yang biasanya sulit bereaksi.');
R('haber', ['N', 'H', 'Fe'], { min: 350, maks: 550 }, 'N2 + 3H2 -> 2NH3', 'Amonia', 'Penggabungan (dengan katalis)', 1, 2, { gas: '#dfe8f2' }, 'Besi menjadi katalis: mempercepat reaksi tetapi tidak ikut habis. Di pabrik, reaksi ini juga butuh tekanan sekitar 200 kali tekanan udara. Simulasi ini menganggap tekanannya sudah cukup.', 'Disebut proses Haber-Bosch. Pupuk dari proses ini membantu memberi makan miliaran orang.');
R('sic', ['Si', 'C'], { min: 1600 }, 'Si + C -> SiC', 'Silikon karbida', 'Penggabungan', 1, 1, { pijar: '#ffd08a', padat: '#33403c' }, 'Pada suhu sangat tinggi, silikon dan karbon membentuk kristal yang sangat keras. Di pabrik, bahannya pasir silika dan karbon.', 'Dipakai pada amplas dan rem mobil.');

/* ---------- Paduan logam (campuran, bukan senyawa) ---------- */
const P = (id, isi, min, hasil, warna, ket, hari, bahaya = 1, maks) => R(id, isi, { min, ...(maks ? { maks } : {}) }, null, hasil, 'Paduan logam (campuran)', 0, bahaya, { leleh: warna }, ket + ' Ini campuran, bukan senyawa baru, sehingga tidak ada persamaan reaksinya.', hari);
P('perunggu', ['Cu', 'Sn'], 1085, 'Perunggu', '#a8743c', 'Tembaga dan timah yang dilelehkan bercampur menjadi logam yang lebih keras daripada keduanya.', 'Gong, medali, dan patung. Zaman Perunggu dinamai dari logam ini.');
P('kuningan', ['Cu', 'Zn'], 1085, 'Kuningan', '#d2ab4a', 'Tembaga cair melarutkan seng menjadi logam berwarna keemasan. Seng mendidih pada 907 °C, jadi pembuatannya harus hati-hati.', 'Terompet, gagang pintu, dan kunci.');
P('baja', ['Fe', 'C'], 1538, 'Baja', '#8e949c', 'Sedikit karbon (di bawah sekitar 2%) membuat besi jauh lebih kuat dan keras.', 'Rangka gedung, jembatan, dan pisau.');
P('stainless', ['Fe', 'Cr', 'Ni'], 1600, 'Baja tahan karat', '#bcc4ca', 'Kromium membentuk lapisan pelindung tipis di permukaan sehingga besi tidak mudah berkarat.', 'Sendok, wastafel, dan alat bedah.');
P('stainless2', ['Fe', 'Cr'], 1600, 'Baja tahan karat', '#b6bdc3', 'Dengan sedikitnya sekitar 10,5% kromium, besi menjadi tahan karat.', 'Pisau dapur dan alat masak.');
P('solder', ['Sn', 'Pb'], 330, 'Solder timah-timbal', '#aab0b6', 'Campuran ini meleleh pada suhu yang lebih rendah daripada masing-masing logamnya, bisa sampai 183 °C.', 'Dulu dipakai untuk menyambung komponen elektronik. Kini banyak diganti solder tanpa timbal.', 2);
P('emas-tembaga', ['Au', 'Cu'], 1085, 'Emas merah', '#d08f56', 'Tembaga membuat emas lebih keras dan berwarna kemerahan.', 'Perhiasan emas 18 karat berisi 75% emas; sisanya logam lain.');
P('emas-perak', ['Au', 'Ag'], 1065, 'Elektrum', '#e0cd84', 'Emas dan perak bercampur dalam perbandingan berapa pun menjadi logam kuning pucat.', 'Uang logam pertama di dunia dibuat dari elektrum.');
P('perak-tembaga', ['Ag', 'Cu'], 1085, 'Perak sterling', '#d9d6d0', 'Perak murni terlalu lunak, jadi ditambah sedikit tembaga agar kuat. Perak sterling berisi 92,5% perak.', 'Cap "925" pada perhiasan.');
P('amalgam-emas', ['Hg', 'Au'], 0, 'Amalgam emas', '#d6cfae', 'Raksa melarutkan emas bahkan pada suhu ruang.', 'Dipakai penambang emas tradisional, tetapi raksanya meracuni sungai dan manusia.', 2, 356);
P('amalgam-perak', ['Hg', 'Ag'], 0, 'Amalgam perak', '#c3c8cc', 'Raksa bercampur dengan perak menjadi bahan yang mula-mula lunak lalu mengeras.', 'Dulu dipakai untuk tambalan gigi.', 2, 356);
P('nak', ['Na', 'K'], 20, 'NaK', '#ccd0d4', 'Dua logam padat ini menjadi cair pada suhu ruang ketika bercampur.', 'Pernah dipakai sebagai pendingin reaktor nuklir. Sangat berbahaya bila terkena air.', 2);
P('ga-in', ['Ga', 'In'], 20, 'Paduan galium-indium', '#c9ced6', 'Saat bersentuhan, kedua logam saling melarutkan dan bisa menjadi cair pada suhu ruang.', 'Pengganti raksa yang lebih aman dan bahan elektronik lentur.');
P('ga-al', ['Ga', 'Al'], 30, 'Aluminium yang rapuh', '#b7bcc1', 'Galium cair menyusup di antara butir-butir aluminium sehingga logam kuat ini mudah hancur dengan tangan.', 'Karena itu galium dilarang dibawa di pesawat terbang.');

/* ---------- Asam dan basa ---------- */
[['Mg', 'Magnesium bereaksi cepat dan langsung mengeluarkan banyak gelembung hidrogen.', 1], ['Zn', 'Seng mengeluarkan gelembung hidrogen dengan tenang.', 1], ['Fe', 'Besi bereaksi pelan dan larutannya menjadi hijau pucat.', 1], ['Ca', 'Kalsium bereaksi sangat hebat dengan asam.', 1], ['Ni', 'Nikel bereaksi sangat pelan dan larutannya menjadi hijau.', 1], ['Sn', 'Timah bereaksi pelan, terutama bila asamnya pekat dan hangat.', 1]].forEach(([m, k]) =>
  R(m.toLowerCase() + '-hcl', [m, 'hcl'], { ...AIR }, `${m} + 2HCl -> ${m}Cl2 + H2`, `${PER_SIM[m].nama} klorida dan gas hidrogen`, 'Logam dengan asam', 1, 1, { gas: '#eef4f8', ...(m === 'Fe' ? { cair: '#cfe0b8' } : m === 'Ni' ? { cair: '#a6d6a0' } : {}) }, k + ' Asam melarutkan logam dan melepaskan hidrogen.'));
R('al-hcl', ['Al', 'hcl'], { ...AIR }, '2Al + 6HCl -> 2AlCl3 + 3H2', 'Aluminium klorida dan gas hidrogen', 'Logam dengan asam', 1, 1, { gas: '#eef4f8', uap: 1 }, 'Awalnya lambat karena aluminium terlindungi lapisan oksida. Setelah lapisan itu larut, reaksinya menjadi cepat dan panas.');
[['Mg', 'Magnesium mengeluarkan gelembung hidrogen di dalam cuka.'], ['Zn', 'Seng bereaksi pelan dengan cuka.'], ['Fe', 'Besi bereaksi sangat pelan dengan cuka.']].forEach(([m, k]) =>
  R(m.toLowerCase() + '-cuka', [m, 'cuka'], { ...AIR }, `${m} + 2CH3COOH -> ${m}(CH3COO)2 + H2`, `${PER_SIM[m].nama} asetat dan gas hidrogen`, 'Logam dengan asam', 1, 1, { gas: '#eef4f8' }, k, 'Jangan menyimpan makanan asam terlalu lama di wadah logam yang tidak dilapisi.'));
R('gunung-api', ['soda', 'cuka'], { ...AIR }, 'NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2', 'Natrium asetat, air, dan gas karbon dioksida', 'Asam dengan karbonat', -1, 0, { buih: '#f4f3ea', gas: '#eef1f1' }, 'Asam cuka bertemu soda kue dan menghasilkan gas karbon dioksida. Gas inilah yang membuat buih. Campurannya terasa sedikit lebih dingin karena menyerap panas.', 'Percobaan gunung api mini di sekolah.');
R('gunung-api-sabun', ['soda', 'cuka', 'sabun'], { ...AIR }, 'NaHCO3 + CH3COOH -> CH3COONa + H2O + CO2', 'Buih karbon dioksida', 'Asam dengan karbonat', -1, 0, { buih: '#dff2ec', gas: '#eef1f1' }, 'Reaksinya sama dengan soda kue dan cuka. Sabun menahan gasnya sehingga buihnya lebih banyak dan bertahan lama.', 'Cara membuat "lava" gunung api mini lebih tebal.');
R('lemon-soda', ['soda', 'lemon'], { ...AIR }, 'C6H8O7 + 3NaHCO3 -> Na3C6H5O7 + 3H2O + 3CO2', 'Natrium sitrat, air, dan gas karbon dioksida', 'Asam dengan karbonat', -1, 0, { buih: '#f6f1c9', gas: '#eef1f1' }, 'Asam sitrat dari lemon bereaksi dengan soda kue dan melepaskan gas karbon dioksida.', 'Prinsip yang sama dipakai pada tablet vitamin yang berbuih.');
R('telur-cuka', ['telur', 'cuka'], { ...AIR }, 'CaCO3 + 2CH3COOH -> Ca(CH3COO)2 + H2O + CO2', 'Kalsium asetat, air, dan gas karbon dioksida', 'Asam dengan karbonat', 0, 0, { gas: '#eef1f1' }, 'Gelembung kecil muncul di permukaan kulit telur. Dalam satu sampai dua hari, kulitnya larut dan tersisa selaput lentur.', 'Percobaan "telur memantul". Gunakan telur utuh dan cuci tangan setelahnya.');
R('telur-hcl', ['telur', 'hcl'], { ...AIR }, 'CaCO3 + 2HCl -> CaCl2 + H2O + CO2', 'Kalsium klorida, air, dan gas karbon dioksida', 'Asam dengan karbonat', 0, 1, { gas: '#eef1f1', buih: '#f4f4f2' }, 'Kapur berbuih kuat di dalam asam klorida.', 'Ahli geologi meneteskan asam untuk mengenali batu kapur.');
R('soda-hcl', ['soda', 'hcl'], { ...AIR }, 'NaHCO3 + HCl -> NaCl + H2O + CO2', 'Garam, air, dan gas karbon dioksida', 'Asam dengan karbonat', -1, 1, { buih: '#f4f4f2', gas: '#eef1f1' }, 'Soda kue menetralkan asam sambil melepaskan gas.', 'Obat maag tertentu bekerja dengan cara ini, dan gasnya membuat kita bersendawa.');
R('netral', ['hcl', 'naoh'], { ...AIR }, 'HCl + NaOH -> NaCl + H2O', 'Garam dapur dan air', 'Penetralan', 1, 2, { uap: 1, cair: '#d9e6ea' }, 'Asam kuat dan basa kuat saling meniadakan menjadi air garam. Panas yang dilepas cukup besar.', 'Contoh penetralan. Sebelum tercampur tepat, keduanya merusak kulit.');
R('cuka-naoh', ['cuka', 'naoh'], { ...AIR }, 'CH3COOH + NaOH -> CH3COONa + H2O', 'Natrium asetat dan air', 'Penetralan', 1, 1, { uap: 1 }, 'Asam cuka dinetralkan oleh soda api.');
R('hcl-kapur', ['hcl', 'kapurmati'], { ...AIR }, 'Ca(OH)2 + 2HCl -> CaCl2 + 2H2O', 'Kalsium klorida dan air', 'Penetralan', 1, 1, { cair: '#dbe7ea' }, 'Air kapur yang basa dinetralkan oleh asam.', 'Petani menaburkan kapur untuk mengurangi keasaman tanah.');
R('asap-putih', ['hcl', 'amonia'], { ...AIR }, 'HCl + NH3 -> NH4Cl', 'Amonium klorida', 'Penetralan', 1, 1, { asap: '#ffffff' }, 'Uap kedua zat bertemu di udara dan membentuk asap putih dari butiran garam yang sangat halus.');
R('hapus-karat', ['karat', 'hcl'], { ...AIR }, 'Fe2O3 + 6HCl -> 2FeCl3 + 3H2O', 'Besi(III) klorida dan air', 'Asam dengan oksida logam', 1, 1, { cair: '#d8a03a' }, 'Asam melarutkan karat dan larutannya menjadi kuning kecokelatan.', 'Cairan pembersih karat bekerja dengan cara serupa.');
R('hapus-karat-cuka', ['karat', 'cuka'], { ...AIR }, 'Fe2O3 + 6CH3COOH -> 2Fe(CH3COO)3 + 3H2O', 'Besi(III) asetat dan air', 'Asam dengan oksida logam', 0, 0, { cair: '#c98a4c' }, 'Cuka melarutkan karat secara perlahan, biasanya perlu semalaman.', 'Cara sederhana membersihkan paku atau kunci berkarat.');

/* ---------- Air kapur, endapan, pergantian logam ---------- */
R('kapur-air', ['kapur', 'air'], { ...AIR }, 'CaO + H2O -> Ca(OH)2', 'Kalsium hidroksida (kapur sirih)', 'Penggabungan', 1, 1, { uap: 1, cair: '#e6e9e6', endapan: '#f3f3ef' }, 'Kapur tohor menyerap air dan menjadi sangat panas sampai bisa mengeluarkan uap.', 'Dipakai pada makanan yang bisa memanaskan sendiri.');
R('uji-co2', ['kapurmati', 'co2'], { ...AIR }, 'Ca(OH)2 + CO2 -> CaCO3 + H2O', 'Kalsium karbonat dan air', 'Pengendapan', 1, 1, { endapan: '#f6f6f3', cair: '#e9ecea' }, 'Air kapur yang jernih menjadi keruh putih. Ini cara baku untuk menguji adanya karbon dioksida.', 'Napas kita juga membuat air kapur keruh karena mengandung CO2.');
R('co2-naoh', ['naoh', 'co2'], { min: 0, encer: 1 }, '2NaOH + CO2 -> Na2CO3 + H2O', 'Natrium karbonat dan air', 'Penyerapan gas', 1, 1, { padat: '#f3f3f0' }, 'Soda api menyerap karbon dioksida dari udara.', 'Cara serupa dipakai untuk membersihkan udara di kapal selam dan pesawat antariksa.');
R('air-soda', ['co2', 'air'], { min: 0, maks: 60, basah: 1 }, 'CO2 + H2O -> H2CO3', 'Asam karbonat', 'Pelarutan gas', 1, 0, { gas: '#eef3f5' }, 'Sebagian kecil karbon dioksida yang larut bereaksi dengan air menjadi asam lemah. Reaksinya bisa berbalik, sehingga gasnya keluar lagi sebagai gelembung.', 'Minuman bersoda. Semakin dingin airnya, semakin banyak gas yang bisa larut.');
R('perak-klorida', ['garam', 'agno3'], { ...AIR }, 'NaCl + AgNO3 -> AgCl + NaNO3', 'Perak klorida dan natrium nitrat', 'Pengendapan', 1, 1, { endapan: '#fbfbfb' }, 'Dua larutan bening bertemu dan langsung muncul endapan putih yang tidak larut.', 'Dipakai untuk menguji adanya klorida di dalam air.');
R('perak-klorida-hcl', ['hcl', 'agno3'], { ...AIR }, 'HCl + AgNO3 -> AgCl + HNO3', 'Perak klorida dan asam nitrat', 'Pengendapan', 1, 1, { endapan: '#fbfbfb' }, 'Endapan putih perak klorida langsung terbentuk. Jika terkena cahaya, warnanya perlahan menjadi ungu keabu-abuan.', 'Sifat peka cahaya ini dipakai pada film foto lama.');
R('endapan-biru', ['terusi', 'naoh', 'air'], { ...AIR }, 'CuSO4 + 2NaOH -> Cu(OH)2 + Na2SO4', 'Tembaga(II) hidroksida dan natrium sulfat', 'Pengendapan', 1, 1, { endapan: '#5fb0e6', cair: '#bcdff2' }, 'Terbentuk endapan biru muda seperti jeli.');
[['Fe', 'Permukaan besi berubah menjadi kemerahan karena dilapisi tembaga, dan larutan biru perlahan menjadi hijau pucat.', '#bcd8b6', 'Besi'], ['Zn', 'Seng menggantikan tembaga. Warna biru larutan memudar dan tembaga merah kecokelatan mengendap.', '#dfe9ee', 'Seng'], ['Mg', 'Magnesium menggantikan tembaga dengan cepat dan larutannya menjadi hangat.', '#e3ecef', 'Magnesium']].forEach(([m, k, c, n]) =>
  R(m.toLowerCase() + '-terusi', [m, 'terusi', 'air'], { ...AIR }, `${m} + CuSO4 -> ${m}SO4 + Cu`, `Tembaga dan ${n.toLowerCase()} sulfat`, 'Pergantian logam', 1, 1, { cair: c, lapis: '#b0603a', endapan: '#a5573a' }, k, 'Logam yang lebih reaktif merebut tempat logam yang kurang reaktif.'));
R('pohon-perak', ['Cu', 'agno3'], { ...AIR }, 'Cu + 2AgNO3 -> Cu(NO3)2 + 2Ag', 'Kristal perak dan tembaga(II) nitrat', 'Pergantian logam', 1, 1, { cair: '#8cc4ea', lapis: '#e6e8ea', endapan: '#dfe2e4' }, 'Kristal perak berkilau tumbuh di permukaan tembaga seperti ranting pohon, sementara larutannya menjadi biru.');

/* ---------- Penguraian karena panas, enzim, atau listrik ---------- */
R('urai-soda', ['soda'], { min: 100, maks: 800 }, '2NaHCO3 -> Na2CO3 + H2O + CO2', 'Natrium karbonat, uap air, dan karbon dioksida', 'Penguraian', -1, 0, { gas: '#eef1f1', uap: 1, padat: '#f6f6f6' }, 'Soda kue yang dipanaskan melepaskan gas karbon dioksida. Penguraian sudah mulai pelan pada sekitar 50–80 °C.', 'Gas ini membuat kue mengembang di dalam oven.');
R('urai-kapur', ['telur'], { min: 825 }, 'CaCO3 -> CaO + CO2', 'Kapur tohor dan karbon dioksida', 'Penguraian', -1, 1, { gas: '#e8ecec', padat: '#f4f3ee' }, 'Batu kapur yang dipanaskan sangat tinggi terurai menjadi kapur tohor.', 'Langkah penting dalam pembuatan semen.');
R('karamel', ['gula'], { min: 170, maks: 250 }, null, 'Karamel', 'Penguraian (karamelisasi)', -1, 1, { leleh: '#9a4d17', uap: 1 }, 'Gula meleleh, menguning, lalu menjadi cokelat dan harum. Terbentuk ratusan zat baru sekaligus, jadi tidak ada satu persamaan reaksi yang mewakilinya.', 'Saus karamel dan gula hangus. Karamel panas menyebabkan luka bakar parah.');
R('arang-gula', ['gula'], { min: 250 }, 'C12H22O11 -> 12C + 11H2O', 'Karbon (arang) dan uap air', 'Penguraian', 1, 1, { asap: '#c9c9c6', uap: 1, padat: '#1d1b1b' }, 'Gula yang terlalu panas kehilangan airnya dan menyisakan arang hitam. Persamaan ini disederhanakan.', 'Ini membuktikan bahwa gula yang putih mengandung karbon.');
R('terusi-panas', ['terusi'], { min: 200, maks: 600 }, 'CuSO4·5H2O -> CuSO4 + 5H2O', 'Tembaga(II) sulfat tanpa air', 'Penguraian', -1, 1, { uap: 1, padat: '#e9ecec' }, 'Kristal biru melepaskan airnya dan berubah menjadi serbuk putih. Jika ditetesi air, warnanya kembali biru.', 'Serbuk putihnya dipakai untuk menguji adanya air.');
R('peroksida-ragi', ['peroksida', 'ragi'], { min: 5, maks: 60, basah: 1 }, '2H2O2 -> 2H2O + O2', 'Air dan gas oksigen', 'Penguraian (dengan enzim)', 1, 0, { gas: '#e6f0fa', buih: '#f1ebdd' }, 'Enzim katalase di dalam ragi mempercepat penguraian hidrogen peroksida. Enzimnya tidak habis.', 'Luka yang diberi hidrogen peroksida berbuih karena darah kita juga punya enzim katalase.');
R('pasta-gajah', ['peroksida', 'ragi', 'sabun'], { min: 5, maks: 60, basah: 1 }, '2H2O2 -> 2H2O + O2', 'Busa oksigen ("pasta gigi gajah")', 'Penguraian (dengan enzim)', 1, 0, { gas: '#e6f0fa', buih: '#e4f5ef', luber: 1 }, 'Oksigen yang keluar cepat terperangkap oleh sabun menjadi busa yang meluap dan terasa hangat.', 'Pakai larutan 3% dari apotek, kacamata pelindung, dan pendamping orang dewasa. Larutan yang lebih pekat bisa membakar kulit.');
R('fermentasi', ['gula', 'ragi', 'air'], { min: 15, maks: 45, basah: 1 }, 'C12H22O11 + H2O -> 4C2H5OH + 4CO2', 'Alkohol dan karbon dioksida', 'Fermentasi', 1, 0, { gas: '#eef1f1', buih: '#eadfc6' }, 'Ragi memakan gula dan menghasilkan gas karbon dioksida serta sedikit alkohol. Di atas sekitar 50 °C, ragi mati dan prosesnya berhenti.', 'Membuat roti mengembang. Alkoholnya menguap saat dipanggang.');
R('elektrolisis-air', ['air'], { ...AIR, listrik: 1 }, '2H2O -> 2H2 + O2', 'Gas hidrogen dan oksigen', 'Elektrolisis', -1, 1, { elektro: ['#f3f6f8', '#dcebfa'] }, 'Arus listrik memecah air. Gas hidrogen di kutub negatif volumenya dua kali gas oksigen di kutub positif. Di dunia nyata perlu sedikit zat terlarut agar air menghantarkan listrik dengan baik.', 'Cara membuat hidrogen sebagai bahan bakar bersih.');
R('elektrolisis-garam', ['garam', 'air'], { ...AIR, listrik: 1 }, '2NaCl + 2H2O -> 2NaOH + Cl2 + H2', 'Soda api, gas klorin, dan gas hidrogen', 'Elektrolisis', -1, 2, { elektro: ['#f3f6f8', '#d3df7a'] }, 'Listrik mengubah air garam menjadi soda api sambil melepaskan gas klorin yang beracun.', 'Dilakukan di pabrik untuk membuat bahan sabun dan pembersih air. Jangan dicoba di rumah.');
R('elektrolisis-terusi', ['terusi', 'air'], { ...AIR, listrik: 1 }, '2CuSO4 + 2H2O -> 2Cu + O2 + 2H2SO4', 'Tembaga, oksigen, dan asam sulfat', 'Elektrolisis', -1, 1, { elektro: [null, '#dcebfa'], endapan: '#b0603a', cair: '#a9d3ee' }, 'Tembaga menempel di kutub negatif sebagai lapisan merah kecokelatan.', 'Prinsip yang sama dipakai untuk melapisi logam.');

/* ---------- Campuran berbahaya di rumah ---------- */
R('pemutih-hcl', ['pemutih', 'hcl'], { ...AIR }, 'NaClO + 2HCl -> NaCl + H2O + Cl2', 'Gas klorin (beracun)', 'Campuran berbahaya', 1, 2, { gas: '#c9dc4e', asap: '#c9dc4e' }, 'Pemutih yang bertemu asam melepaskan gas klorin yang merusak paru-paru.', 'Jangan pernah mencampur pemutih dengan pembersih toilet. Bila terlanjur, segera keluar ke udara segar dan panggil orang dewasa.');
R('pemutih-cuka', ['pemutih', 'cuka'], { ...AIR }, 'NaClO + CH3COOH -> HClO + CH3COONa', 'Asam hipoklorit, lalu gas klorin', 'Campuran berbahaya', 1, 2, { gas: '#d3e07a', asap: '#d3e07a' }, 'Cuka membuat pemutih menjadi asam. Asam hipoklorit yang terbentuk kemudian dapat melepaskan gas klorin beracun.', 'Jangan mencampur pemutih dengan cuka untuk membersihkan rumah.');
R('pemutih-amonia', ['pemutih', 'amonia'], { ...AIR }, 'NaClO + NH3 -> NH2Cl + NaOH', 'Kloramina (beracun)', 'Campuran berbahaya', 1, 2, { gas: '#e3e6c8', asap: '#e6e8d5' }, 'Pemutih dan amonia menghasilkan gas kloramina yang merusak paru-paru dan mata.', 'Beberapa pembersih kaca mengandung amonia. Selalu baca label.');

/* ---------- Perubahan fisika dan campuran ---------- */
const F = (id, isi, syarat, hasil, fx, ket, hari = '', bahaya = 0, energi = 0, jenis = 'Perubahan fisika') => R(id, isi, syarat, null, hasil, jenis, energi, bahaya, fx, ket, hari);
F('larut-garam', ['garam', 'air'], { ...AIR }, 'Air garam', { larut: 1, cair: '#8fc1de' }, 'Garam larut: ion natrium dan klorida menyebar di antara molekul air. Tidak terbentuk zat baru. Jika airnya diuapkan, garamnya kembali.', 'Air laut mengandung sekitar 3,5% garam.');
F('es-garam', ['garam', 'air'], { min: -21, maks: 0 }, 'Air garam sangat dingin', { larut: 1, cair: '#8fc1de' }, 'Garam menurunkan titik beku air. Es yang bercampur garam bisa mencair walaupun suhunya di bawah 0 °C, sampai sekitar −21 °C.', 'Pembuat es puter menaburkan garam pada es agar suhunya lebih dingin.');
F('larut-gula', ['gula', 'air'], { ...AIR }, 'Air gula', { larut: 1, cair: '#a9cfe0' }, 'Molekul gula menyebar di dalam air tetapi tetap berupa gula. Semakin panas airnya, semakin banyak gula yang larut.', 'Teh manis.');
F('larut-soda', ['soda', 'air'], { ...AIR }, 'Larutan soda kue', { larut: 1, cair: '#a9cfe0' }, 'Soda kue larut sebagian di dalam air dan membuatnya sedikit basa. Buih banyak baru muncul bila ditambah asam, misalnya cuka atau air lemon.');
F('larut-terusi', ['terusi', 'air'], { ...AIR }, 'Larutan biru tembaga(II) sulfat', { larut: 1, cair: '#3f95dd' }, 'Kristal terusi larut dan airnya menjadi biru. Warna ini berasal dari ion tembaga yang dikelilingi molekul air.', '', 1);
F('larut-naoh', ['naoh', 'air'], { ...AIR }, 'Larutan soda api yang panas', { larut: 1, uap: 1 }, 'Soda api larut sambil melepaskan banyak panas sampai airnya bisa mendidih.', '', 2, 1);
F('larut-alkohol', ['alkohol', 'air'], { min: 0, maks: 78 }, 'Campuran alkohol dan air', { cair: '#b5d6e6' }, 'Alkohol dan air bercampur sempurna. Menariknya, volume akhirnya sedikit lebih kecil daripada jumlah volume awalnya.', '', 0, 1);
F('larut-cuka', ['cuka', 'air'], { ...AIR }, 'Cuka yang lebih encer', { cair: '#c9d9d0' }, 'Cuka bercampur dengan air dan menjadi kurang asam.');
F('larut-hcl', ['hcl', 'air'], { ...AIR }, 'Asam klorida yang lebih encer', { cair: '#c3dbe0' }, 'Asam menjadi lebih encer dan melepaskan panas. Aturan laboratorium: tuangkan asam ke dalam air, jangan sebaliknya.', '', 1, 1);
F('larut-lemon', ['lemon', 'air'], { ...AIR }, 'Air lemon encer', { cair: '#e3e6b0' }, 'Air lemon bercampur dengan air.', 'Limun.');
F('larut-amonia', ['amonia', 'air'], { ...AIR }, 'Larutan amonia encer', { cair: '#cfe1e8' }, 'Amonia sangat mudah larut dalam air dan membuatnya bersifat basa.', '', 1);
F('oksigen-larut', ['O', 'air'], { ...AIR }, 'Air dengan sedikit oksigen terlarut', { gas: '#dcebfa' }, 'Hanya sedikit oksigen yang larut dalam air, sekitar 14,6 miligram per liter pada 0 °C, dan makin sedikit saat air makin hangat. Tidak ada reaksi kimia.', 'Ikan bernapas dengan oksigen terlarut ini. Air dingin menyimpan lebih banyak oksigen.');
F('minyak-air', ['minyak', 'air'], { ...AIR }, 'Dua lapisan terpisah', { minyak: '#e2b83a' }, 'Minyak dan air tidak bercampur. Minyak berada di atas karena kerapatannya lebih kecil.', 'Minyak pada kuah sup.');
F('emulsi', ['minyak', 'air', 'sabun'], { ...AIR }, 'Emulsi (minyak tersebar dalam air)', { cair: '#e9e2b8', buih: '#f2f3ea' }, 'Molekul sabun memegang minyak dengan satu ujung dan air dengan ujung lainnya, sehingga minyak pecah menjadi butiran kecil.', 'Begitulah sabun membersihkan piring berminyak.');
F('sabun-air', ['sabun', 'air'], { ...AIR }, 'Air sabun', { cair: '#b5d9d6', buih: '#f2f8f6' }, 'Sabun larut dan membentuk busa ketika diaduk.');
F('pasir-air', ['pasir', 'air'], { ...AIR }, 'Pasir mengendap di dasar', { endapan: '#cdb383' }, 'Pasir tidak larut dalam air dan jatuh ke dasar.', 'Campuran ini bisa dipisahkan dengan saringan.');
F('telur-air', ['telur', 'air'], { ...AIR }, 'Kapur hampir tidak larut', { endapan: '#e8dac6' }, 'Kalsium karbonat hampir tidak larut dalam air murni.');
F('besi-pasir', ['Fe', 'pasir'], { min: -100, maks: 1000 }, 'Campuran besi dan pasir', {}, 'Keduanya hanya bercampur dan tidak bereaksi. Besinya bisa diambil kembali dengan magnet.', 'Contoh pemisahan campuran dengan magnet.');
F('iodin-alkohol', ['I', 'alkohol'], { min: -20, maks: 78 }, 'Larutan iodin cokelat', { larut: 1, cair: '#7a3a16' }, 'Iodin mudah larut dalam alkohol dan menghasilkan larutan cokelat.', 'Mirip dengan obat luka iodin.', 1);
F('iodin-air', ['I', 'air'], { ...AIR }, 'Air kekuningan', { cair: '#d9c48a' }, 'Iodin hanya sedikit larut dalam air dan memberi warna kuning kecokelatan.', '', 1);
F('susu-cuka', ['susu', 'cuka'], { ...AIR }, 'Gumpalan susu (dadih) dan cairan bening', { endapan: '#fbf8ee', cair: '#e6e4c4' }, 'Asam membuat protein kasein dalam susu menggumpal dan terpisah dari cairannya.', 'Langkah awal membuat keju dan tahu juga memakai prinsip penggumpalan protein.', 0, 0, 'Penggumpalan protein');
F('susu-lemon', ['susu', 'lemon'], { ...AIR }, 'Gumpalan susu (dadih) dan cairan bening', { endapan: '#fbf8ee', cair: '#ebe6b2' }, 'Asam sitrat membuat protein kasein menggumpal.', 'Cara membuat keju paneer.', 0, 0, 'Penggumpalan protein');
const K = (id, b, warna, nama, ket, bahaya = 0) => R('kubis-' + id, ['kubis', b], { ...AIR }, null, nama, 'Indikator asam-basa', 0, bahaya, { cair: warna }, ket + ' Zat warna antosianin dalam kubis ungu berubah bentuk sesuai keasaman.', 'Bisa dicoba di rumah: rendam irisan kubis ungu dalam air hangat, lalu saring.');
K('cuka', 'cuka', '#d8365f', 'Merah muda: bersifat asam', 'Cuka bersifat asam sehingga warnanya menjadi merah muda.');
K('lemon', 'lemon', '#dd3355', 'Merah muda: bersifat asam', 'Air lemon bersifat asam sehingga warnanya menjadi merah muda.');
K('hcl', 'hcl', '#e0202f', 'Merah: sangat asam', 'Asam klorida sangat asam sehingga warnanya menjadi merah.', 1);
K('soda', 'soda', '#2f6fa8', 'Biru: basa lemah', 'Soda kue bersifat basa lemah sehingga warnanya menjadi biru sampai biru kehijauan.');
K('sabun', 'sabun', '#2f8a90', 'Biru kehijauan: basa', 'Sabun batang atau sabun cuci umumnya bersifat basa. Sabun cair tertentu dibuat netral sehingga warnanya bisa tetap ungu.');
K('amonia', 'amonia', '#3d9a5a', 'Hijau: basa', 'Amonia bersifat basa sehingga warnanya menjadi hijau.', 1);
K('kapur', 'kapurmati', '#7fae3e', 'Hijau kekuningan: basa kuat', 'Air kapur bersifat basa cukup kuat.', 1);
K('naoh', 'naoh', '#d6cf3a', 'Kuning: sangat basa', 'Soda api sangat basa sehingga warnanya menjadi kuning.', 2);
K('air', 'air', '#8358ab', 'Tetap ungu: netral', 'Air murni bersifat netral sehingga warnanya tetap ungu, hanya lebih muda.');
K('garam', 'garam', '#70409a', 'Tetap ungu: netral', 'Garam dapur bersifat netral sehingga warnanya tidak berubah.');
K('gula', 'gula', '#70409a', 'Tetap ungu: netral', 'Gula bersifat netral sehingga warnanya tidak berubah.');

/* ---------- Kombinasi yang memang tidak bereaksi ---------- */
const DIAM = {
  'Au+O': 'Emas tidak bereaksi dengan oksigen, bahkan saat dipanaskan. Karena itu emas tetap mengilap selama ribuan tahun.',
  'Pt+O': 'Platina praktis tidak bereaksi dengan oksigen pada keadaan biasa.', 'Ag+O': 'Perak praktis tidak bereaksi dengan oksigen biasa. Perak menghitam karena belerang, bukan oksigen.',
  'Au+air': 'Emas tidak bereaksi dengan air.', 'Ag+air': 'Perak tidak bereaksi dengan air.', 'Cu+air': 'Tembaga tidak bereaksi dengan air, sehingga cocok untuk pipa air.', 'Pt+air': 'Platina tidak bereaksi dengan air.', 'Hg+air': 'Raksa tidak bereaksi dengan air dan tenggelam di dasar karena sangat rapat.',
  'Au+hcl': 'Asam klorida tidak bisa melarutkan emas. Dibutuhkan campuran asam nitrat dan asam klorida pekat yang disebut air raja.', 'Cu+hcl': 'Tembaga kurang reaktif daripada hidrogen, jadi tidak bisa mengusir hidrogen dari asam klorida.', 'Ag+hcl': 'Perak kurang reaktif daripada hidrogen, jadi tidak bereaksi dengan asam klorida.', 'Pt+hcl': 'Platina tidak larut dalam asam klorida.', 'Hg+hcl': 'Raksa tidak bereaksi dengan asam klorida.',
  'H+air': 'Gas hidrogen tidak bereaksi dengan air dan hampir tidak larut.', 'N+air': 'Nitrogen tidak bereaksi dengan air pada keadaan biasa dan hanya larut sedikit.', 'C+air': 'Karbon tidak bereaksi dengan air pada suhu ini. Baru di atas sekitar 800 °C uap air bereaksi dengan karbon.',
  'S+air': 'Belerang tidak larut dan tidak bereaksi dengan air.', 'Al+air': 'Lapisan oksida melindungi aluminium, jadi tidak ada reaksi yang terlihat. Karena itu panci aluminium aman untuk merebus air.', 'Si+air': 'Silikon tidak bereaksi dengan air pada keadaan biasa karena permukaannya terlindungi oksida.', 'Ti+air': 'Titanium terlindungi lapisan oksida sehingga tidak bereaksi dengan air biasa.', 'Sn+air': 'Timah tidak bereaksi dengan air. Karena itu dipakai melapisi kaleng makanan.', 'Ni+air': 'Nikel tidak bereaksi dengan air pada keadaan biasa.', 'Cr+air': 'Kromium terlindungi lapisan oksida sehingga tidak bereaksi dengan air.',
  'Fe+air': 'Tanpa oksigen, besi hampir tidak berkarat di dalam air. Coba tambahkan udara atau oksigen.',
  'garam+gula': 'Garam dan gula hanya bercampur. Tidak ada zat baru.', 'gula+soda': 'Dua serbuk kering ini hanya bercampur. Tidak ada reaksi pada suhu ruang.', 'garam+soda': 'Dua serbuk kering ini hanya bercampur. Tidak ada reaksi.',
  'cuka+garam': 'Garam larut di dalam cuka, tetapi tidak terjadi reaksi kimia yang berarti.', 'cuka+gula': 'Gula larut di dalam cuka tanpa menghasilkan reaksi yang terlihat.', 'cuka+lemon': 'Keduanya sama-sama asam, jadi hanya bercampur.', 'cuka+minyak': 'Cuka dan minyak tidak bercampur dan membentuk dua lapisan, seperti pada saus salad.', 'pasir+garam': 'Pasir dan garam hanya bercampur. Pisahkan dengan menambahkan air, menyaring, lalu menguapkan airnya.',
  'N+O': 'Untungnya, nitrogen dan oksigen di udara tidak bereaksi pada suhu biasa. Diperlukan suhu setinggi petir.', 'H+N': 'Tanpa katalis dan tekanan tinggi, nitrogen dan hidrogen hampir tidak bereaksi. Coba tambahkan besi dan panaskan sampai sekitar 450 °C.',
  'Al+I': 'Dalam keadaan kering, reaksinya sangat lambat untuk dimulai. Coba tambahkan setetes air.', 'I+Zn': 'Dalam keadaan kering, reaksinya sangat lambat untuk dimulai. Coba tambahkan setetes air.', 'pasir+cuka': 'Pasir tidak bereaksi dengan cuka.', 'pasir+hcl': 'Pasir tidak bereaksi dengan asam klorida.',
  'Cu+cuka': 'Tembaga murni tidak mengusir hidrogen dari cuka. Dengan bantuan oksigen dari udara, tembaga bisa bereaksi sangat lambat menjadi kerak hijau.', 'karat+air': 'Karat tidak larut dan tidak bereaksi lagi dengan air.', 'Fe+terusi': 'Dalam keadaan kering, keduanya tidak bereaksi. Tambahkan air agar terusi larut.', 'Zn+terusi': 'Dalam keadaan kering, keduanya tidak bereaksi. Tambahkan air agar terusi larut.', 'naoh+terusi': 'Tambahkan air agar kedua zat larut dan bisa bertemu.'
};
const kunci = ids => [...ids].sort().join('+');
const PETA_DIAM = Object.fromEntries(Object.entries(DIAM).map(([k, v]) => [kunci(k.split('+')), v]));
const PETA_REAKSI = {};
REAKSI.forEach(r => (PETA_REAKSI[kunci(r.isi)] ||= []).push(r));
const PER_REAKSI = Object.fromEntries(REAKSI.map(r => [r.id, r]));

const fmtSuhu = t => Math.round(t).toLocaleString('id-ID').replace('-', '−') + ' °C';

/* Mengapa syarat r belum terpenuhi? '' berarti terpenuhi. */
function kurang(r, k) {
  const s = r.syarat;
  if (s.listrik && !k.listrik) return 'Butuh arus listrik. Nyalakan "Listrik" lalu coba lagi.';
  if (s.basah && k.t < 0) return `Pada ${fmtSuhu(k.t)} airnya membeku. Naikkan suhunya di atas 0 °C.`;
  if (s.maks !== undefined && k.t > s.maks) return s.basah && s.maks === 100 ? `Pada ${fmtSuhu(k.t)} airnya sudah menjadi uap. Turunkan suhunya di bawah 100 °C.` : `Suhunya terlalu tinggi. Turunkan sampai di bawah ${fmtSuhu(s.maks)}.`;
  if (s.min !== undefined && k.t < s.min && !(s.api && k.api)) return s.api ? `Butuh pemicu: panaskan sampai sekitar ${fmtSuhu(s.min)} atau beri percikan api.` : `Suhunya kurang tinggi. Panaskan sampai sekitar ${fmtSuhu(s.min)}.`;
  return '';
}

/* Otak laboratorium. k = {t, api, listrik}. */
function campur(daftar, k) {
  const pakaiUdara = daftar.includes('udara');
  const ids = [...new Set(daftar.map(x => x === 'udara' ? 'O' : x))];
  if (!ids.length) return { jenis: 'kosong' };
  const cocok = PETA_REAKSI[kunci(ids)] || [];
  const layak = cocok.filter(r => !kurang(r, k));
  // Elektrolisis hanya menang bila listrik menyala; api menang atas oksidasi lambat.
  const r = layak.sort((a, b) => (b.syarat.listrik || 0) - (a.syarat.listrik || 0) || (k.api ? (b.syarat.api || 0) - (a.syarat.api || 0) : 0))[0];
  if (r) return { jenis: 'reaksi', r, pakaiUdara };
  // Reaksi dalam air tetap berjalan bila gelasnya ditambah air lagi atau terbuka ke udara.
  if (!cocok.length) for (const buang of [['air'], ['udara'], ['air', 'udara']]) {
    if (!buang.every(x => daftar.includes(x))) continue;
    const sisa = daftar.filter(x => !buang.includes(x)), calon = PETA_REAKSI[kunci(new Set(sisa.map(x => x === 'udara' ? 'O' : x)))] || [];
    if (sisa.length > 1 && calon.some(c => c.syarat.basah || c.syarat.encer)) {
      const h = campur(sisa, k);
      return { ...h, tambahan: buang };
    }
  }
  if (ids.length === 1) return { jenis: 'tunggal', id: pakaiUdara ? 'udara' : ids[0], syarat: cocok.map(c => kurang(c, k)) };
  const radio = ids.find(i => PER_SIM[i] && PER_SIM[i].radio && PER_SIM[i].z !== 92 && PER_SIM[i].z !== 90);
  if (radio) return { jenis: 'diam', ket: `${PER_SIM[radio].nama} sangat radioaktif dan hanya tersedia dalam jumlah kecil untuk peneliti. Campurannya tidak kami simulasikan supaya tidak menampilkan hasil karangan.`, judul: 'Tidak disimulasikan' };
  const diam = PETA_DIAM[kunci(ids)];
  if (diam && !cocok.length) return { jenis: 'diam', ket: diam };
  if (cocok.length) { const tanpa = cocok.filter(c => !c.syarat.listrik), pakai = tanpa.length ? tanpa : cocok; return { jenis: 'syarat', r: pakai[0], ket: [...new Set(pakai.map(c => kurang(c, k)))], diam }; }
  const mulia = ids.find(i => ['He', 'Ne', 'Ar', 'Kr', 'Xe'].includes(i));
  if (mulia && !(['Kr', 'Xe'].includes(mulia) && ids.includes('F'))) return { jenis: 'diam', ket: `${PER_SIM[mulia].nama} adalah gas mulia. Kulit elektron terluarnya sudah penuh, sehingga tidak perlu memberi atau mengambil elektron dari zat lain.`, bagian: bagian(ids) };
  return { jenis: 'belum', bagian: bagian(ids) };
}
/* Reaksi yang bahannya merupakan bagian dari isi gelas. */
const bagian = ids => REAKSI.filter(r => r.isi.length > 1 && r.isi.length < ids.length && r.isi.every(x => ids.includes(x))).slice(0, 4);
const reaksiDengan = id => REAKSI.filter(r => r.isi.includes(id) || (id === 'udara' && r.isi.includes('O')));

/* ---------- Pembaca rumus kimia ---------- */
function hitungAtom(rumus) { // 'Ca(OH)2' -> {Ca:1,O:2,H:2}; 'CuSO4·5H2O' didukung
  const total = {};
  for (const bag of rumus.split('·')) {
    const m = bag.match(/^(\d*)(.+)$/), kali = +(m[1] || 1), tumpuk = [{}];
    for (const [, sim, n, buka, tutup, n2] of m[2].matchAll(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g)) {
      if (buka) tumpuk.push({});
      else if (tutup) { const g = tumpuk.pop(), a = tumpuk[tumpuk.length - 1]; for (const s in g) a[s] = (a[s] || 0) + g[s] * +(n2 || 1); }
      else { const a = tumpuk[tumpuk.length - 1]; a[sim] = (a[sim] || 0) + +(n || 1); }
    }
    for (const s in tumpuk[0]) total[s] = (total[s] || 0) + tumpuk[0][s] * kali;
  }
  return total;
}
const uraiSisi = sisi => sisi.split(' + ').map(x => { const m = x.trim().match(/^(\d*)(.+)$/); return { n: +(m[1] || 1), f: m[2] }; });
const uraiPers = p => p.split(' -> ').map(uraiSisi);
function jumlahSisi(sisi) { const t = {}; for (const { n, f } of sisi) { const a = hitungAtom(f); for (const s in a) t[s] = (t[s] || 0) + a[s] * n; } return t; }

/* ---------- Fenomena yang terlihat ---------- */
const ZAT_GAS = ['H2', 'O2', 'N2', 'F2', 'Cl2', 'CO', 'CO2', 'NO', 'SO2', 'NH3', 'CH4', 'NH2Cl'];
const GAS_CEPAT = ['gunung-api', 'gunung-api-sabun', 'lemon-soda', 'soda-hcl', 'telur-hcl', 'peroksida-ragi', 'pasta-gajah', 'na-air', 'k-air', 'rb-air', 'cs-air', 'mg-hcl', 'ca-hcl', 'al-hcl'];
function fenomena(r) { // gas = jumlah gas bertambah, jadi tekanan naik bila wadahnya tertutup
  const air = r.syarat.basah, gasSisi = s => s.reduce((t, { n, f }) => t + (ZAT_GAS.includes(f) || (f === 'H2O' && !air) ? n : 0), 0);
  const [ki, ka] = r.pers ? uraiPers(r.pers) : [[], []], bakar = r.jenis === 'Pembakaran';
  const gas = !bakar && (gasSisi(ka) > gasSisi(ki) || ['pemutih-cuka', 'pemutih-amonia'].includes(r.id));
  return { gas, gelembung: gas && !!air && r.jenis !== 'Campuran berbahaya', cepat: gas && GAS_CEPAT.includes(r.id), panas: r.energi === 1, bakar, nyala: !bakar && !!r.fx.api, ledak: !!r.fx.ledak && r.id !== 'zn-s' };
}
