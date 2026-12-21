/* PENJELASAN ILMIAH untuk meja Tekanan & Fenomena Gelombang. Hanya teks. {kunci|teks} menjadi istilah yang bisa diklik. */
const PENJELASAN_GELOMBANG = {
  gas: {
    tujuan: 'Mengamati bagaimana penambahan gas menaikkan tekanan, dan kapan kenaikan itu merata atau berubah menjadi gelombang kejut.',
    mudah: 'Seperti memompa ban. Isinya bertambah, jadi dindingnya didorong lebih kuat. Kalau memompanya pelan, tekanan naik di semua tempat hampir bersamaan.',
    teknis: 'Kabar kenaikan tekanan menjalar dengan {lajuSuara|kecepatan suara}. Bila pelepasan gas jauh lebih lama daripada waktu suara bolak-balik di tabung, tekanan sempat merata. Bila jauh lebih singkat, gelombang di belakang menyusul gelombang di depan dan menumpuk menjadi {gelombangKejut|gelombang kejut}.',
    coba: 'Pendekkan lama pelepasan sampai 3 ms, lalu bandingkan sensor A dan B.'
  },
  deflagrasi: {
    tujuan: 'Mengamati front reaksi yang merambat lebih lambat daripada suara dan pengaruhnya terhadap tekanan.',
    mudah: 'Seperti api yang merayap di selembar kertas. Bagian yang sudah bereaksi memanaskan bagian di sebelahnya, lalu bagian itu ikut bereaksi.',
    teknis: 'Pada {deflagrasi|deflagrasi}, reaksi menjalar lewat perpindahan panas dan pencampuran, lebih lambat daripada {lajuSuara|kecepatan suara}. Karena itu gelombang tekanan selalu berlari lebih dulu. Di tabung tertutup, tekanan naik karena gas panas tidak punya tempat memuai.',
    coba: 'Ganti ujung tabung menjadi terbuka. Tekanan akhirnya jauh lebih rendah walaupun energinya sama.'
  },
  detonasi: {
    tujuan: 'Mengamati gelombang kejut yang ditopang reaksi dan membandingkan kecepatannya dengan teori Chapman–Jouguet.',
    mudah: 'Seperti barisan domino yang roboh lebih cepat daripada suara. Hentakannya memicu reaksi, dan energi reaksi menjaga hentakan itu tetap kuat.',
    teknis: 'Pada {detonasi|detonasi}, {gelombangKejut|gelombang kejut} memampatkan medium sampai bereaksi. Puncak tekanan sempit di depan disebut {puncakNeumann|puncak von Neumann}. Setelah reaksi selesai, gas bergerak tepat secepat suara setempat terhadap kejutnya, dan syarat itulah yang menentukan kecepatan detonasi.',
    coba: 'Jalankan pada kecepatan 0,25×, lalu lihat garis muka reaksi yang menempel di belakang muka kejut.'
  },
  kejut: {
    tujuan: 'Mengukur kecepatan gelombang kejut di udara dan membandingkannya dengan persamaan tabung kejut.',
    mudah: 'Seperti kerumunan yang saling mendorong. Orang di depan tidak sempat menyingkir, jadi terbentuk dinding padat yang bergerak cepat.',
    teknis: 'Saat sekat dibuka, udara bertekanan tinggi mendorong udara biasa. {gelombangKejut|Gelombang kejut} berjalan ke kanan lebih cepat daripada suara, sedangkan gelombang pemuaian berjalan ke kiri. Udara yang memuai mendingin, jadi suhunya bisa turun di bawah suhu awal. Tidak ada reaksi kimia, jadi ini bukan {detonasi|detonasi}.',
    coba: 'Naikkan tekanan sisi kiri. Kejutnya makin cepat, tetapi tidak sebanding lurus.'
  }
};
const RUJUKAN_GELOMBANG = {
  kejut: ['NASA Glenn: Normal Shock Wave Equations', 'https://www.grc.nasa.gov/www/k-12/airplane/normal.html'],
  suara: ['NASA Glenn: Speed of Sound', 'https://www.grc.nasa.gov/www/k-12/airplane/sound.html'],
  tabung: ['Wikipedia: Sod shock tube', 'https://en.wikipedia.org/wiki/Sod_shock_tube'],
  alatTabung: ['Wikipedia: Shock tube', 'https://en.wikipedia.org/wiki/Shock_tube'],
  rh: ['Wikipedia: Rankine–Hugoniot conditions', 'https://en.wikipedia.org/wiki/Rankine%E2%80%93Hugoniot_conditions'],
  cj: ['Wikipedia: Chapman–Jouguet condition', 'https://en.wikipedia.org/wiki/Chapman%E2%80%93Jouguet_condition'],
  znd: ['Wikipedia: ZND detonation model', 'https://en.wikipedia.org/wiki/ZND_detonation_model'],
  defl: ['Wikipedia: Deflagration', 'https://en.wikipedia.org/wiki/Deflagration'],
  ddt: ['Wikipedia: Deflagration to detonation transition', 'https://en.wikipedia.org/wiki/Deflagration_to_detonation_transition'],
  gas: ['Wikipedia: Ideal gas law', 'https://en.wikipedia.org/wiki/Ideal_gas_law'],
  hllc: ['Wikipedia: Riemann solver (metode HLLC)', 'https://en.wikipedia.org/wiki/Riemann_solver']
};
const RUJUKAN_MODEL = { gas: ['gas', 'suara', 'hllc'], deflagrasi: ['defl', 'rh', 'suara', 'hllc'], detonasi: ['cj', 'znd', 'rh', 'ddt', 'hllc'], kejut: ['kejut', 'suara', 'tabung', 'alatTabung', 'hllc'] };
