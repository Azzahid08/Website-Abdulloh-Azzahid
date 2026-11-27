import type { ArticleItem, ProfileData } from '../types/cms';

export const OWNER_ADMIN_EMAIL = 'abdazzahid6@gmail.com';

export const DEFAULT_COVER_BY_CATEGORY: Record<string, string> = {
  'Strategi Marketing': '/src/assets/images/article_marketing_strategy_1794810742504.jpg',
  'Marketing Islam': '/src/assets/images/article_islamic_marketing_1794810745251.jpg',
  'Negosiasi Lapangan': '/src/assets/images/article_field_negotiation_1794810743399.jpg',
  'Wawasan Industri': '/src/assets/images/article_industry_insights_1794810743705.jpg',
};

export const DEFAULT_PROFILE_DATA: ProfileData = {
  fullName: 'Abdulloh Azzahid',
  roleTitle: 'Marketing & Business Development Strategist',
  heroHeadline: 'Membangun Pertumbuhan Pasar yang Berintegritas dan Berkelanjutan.',
  heroSubheadline:
    'Praktisi pemasaran dan pengembangan bisnis yang memadukan ketajaman strategi komersial, prinsip marketing Islam, serta negosiasi lapangan untuk kemitraan jangka panjang.',
  shortBio:
    'Lebih dari satu dekade mendampingi ekspansi bisnis B2B, penetrasi kanal distribusi, dan perancangan kampanye pemasaran berbasis nilai etika niaga Islam.',
  fullBio:
    'Saya percaya pertumbuhan bisnis terbaik lahir dari keseimbangan antara akurasi analisis pasar dan kejujuran dalam setiap akad bisnis. Di lapangan, strategi pemasaran tidak berhenti pada angka impresi—melainkan diuji saat duduk bersama mitra distribusi, mendengar keberatan calon klien secara langsung, dan merancang kesepakatan yang saling menguntungkan.\n\nMelalui catatan lapangan dan artikel di ruang ini, saya mendokumentasikan kerangka kerja praktis seputar strategi go-to-market, implementasi etika pemasaran Islam di era modern, seni negosiasi lapangan, serta pembacaan tren industri halal dan ritel nasional.',
  portraitUrl: '/src/assets/images/portrait_azzahid_1794810743556.jpg',
  email: 'abdazzahid6@gmail.com',
  phone: '+62 812-8490-3310',
  location: 'Jakarta Selatan, Indonesia',
  linkedinUrl: 'https://linkedin.com/in/abdulloh-azzahid',
  metrics: [
    { value: '10+ Tahun', label: 'Pengalaman Marketing & BD' },
    { value: '45+ Mitra', label: 'Kemitraan B2B & Distribusi' },
    { value: '38%', label: 'Rata-rata Pertumbuhan Pipeline' },
    { value: '4 Pilar', label: 'Kajian & Praktik Lapangan' },
  ],
  skills: [
    {
      number: '01',
      title: 'Strategi Marketing & Go-To-Market',
      description:
        'Perancangan positioning produk, segmentasi pasar B2B/B2C, serta arsitektur corong akuisisi yang terukur dari kesadaran merek hingga penutupan transaksi.',
      highlights: ['Positioning & Value Proposition', 'Perencanaan Kampanye Terintegrasi', 'Retensi & Ekspansi Akun'],
    },
    {
      number: '02',
      title: 'Marketing Islam & Etika Niaga',
      description:
        'Penerapan prinsip shiddiq, amanah, transparansi akad, dan komunikasi persuasif yang bebas dari manipulasi guna membangun loyalitas pelanggan jangka panjang.',
      highlights: ['Komunikasi Produk Jujur', 'Ekosistem Bisnis Berkah', 'Kepercayaan Berbasis Nilai'],
    },
    {
      number: '03',
      title: 'Negosiasi Lapangan & Kemitraan',
      description:
        'Pendampingan langsung di meja negosiasi bersama prinsipal, distributor, dan pengambil keputusan korporat tanpa mengorbankan margin sehat perusahaan.',
      highlights: ['Pemetaan Pengambil Keputusan', 'Struktur Kesepakatan Win-Win', 'Penanganan Keberatan Harga'],
    },
    {
      number: '04',
      title: 'Wawasan & Intelijen Industri',
      description:
        'Pemetaan dinamika rantai pasok, pergeseran perilaku konsumen kelas menengah, dan peluang penetrasi wilayah baru berbasis riset lapangan.',
      highlights: ['Audit Kompetitor Lapangan', 'Ekspansi Wilayah Baru', 'Analisis Tren Ritel & Halal'],
    },
  ],
  experiences: [
    {
      period: '2023 — Sekarang',
      role: 'Head of Business Development & Marketing',
      company: 'Nusantara Niaga Mandiri',
      location: 'Jakarta',
      summary:
        'Memimpin ekspansi kemitraan distribusi di 14 kota besar dan menyusun strategi pemasaran B2B yang meningkatkan nilai kontrak tahunan sebesar 42% dalam 18 bulan.',
    },
    {
      period: '2019 — 2023',
      role: 'Senior Business Development Manager',
      company: 'Amanah Retail Group',
      location: 'Jakarta & Bandung',
      summary:
        'Mengelola akuisisi klien korporat dan negosiasi perjanjian pasokan jangka panjang dengan standar etika niaga yang transparan serta menjaga retensi mitra di atas 90%.',
    },
    {
      period: '2016 — 2019',
      role: 'Field Marketing & Partnership Lead',
      company: 'Karya Distribusi Indonesia',
      location: 'Surabaya & Jawa Timur',
      summary:
        'Membangun jaringan agen daerah dari nol hingga 120 titik aktif melalui pendekatan komunikasi akar rumput dan program pendampingan penjualan lapangan.',
    },
  ],
};

export const SEED_ARTICLES: ArticleItem[] = [
  {
    id: 'arsitektur-growth-funnel-b2b-mengubah-kepercayaan-menjadi-kontrak',
    title: 'Arsitektur Growth Funnel B2B: Mengubah Kepercayaan Menjadi Kontrak Jangka Panjang',
    slug: 'arsitektur-growth-funnel-b2b-mengubah-kepercayaan-menjadi-kontrak',
    category: 'Strategi Marketing',
    publishedDate: '2026-11-08',
    excerpt:
      'Banyak tim B2B terjebak mengejar jumlah prospek tanpa membangun jembatan kepercayaan. Pelajari bagaimana merancang funnel yang relevan dengan siklus keputusan pengambil kebijakan.',
    coverImage: '/src/assets/images/article_marketing_strategy_1794810742504.jpg',
    status: 'published',
    content: `Dalam pemasaran B2B, kecepatan menutup transaksi jarang ditentukan oleh seberapa agresif materi promosi dikirimkan. Keputusan pembelian korporat selalu melibatkan risiko reputasi bagi pihak yang menandatangani kontrak.

## Mengapa Pendekatan Volume Sering Gagal di B2B

Ketika tim pemasaran hanya mengejar metrik prospek mentah (leads), tim pengembangan bisnis di lapangan sering kewalahan menghadapi pertemuan dengan pihak yang belum memahami urgensi masalahnya. Akibatnya, diskusi langsung terjebak pada perang diskon sejak pertemuan pertama.

> Prospek korporat tidak membeli presentasi terindah; mereka membeli kepastian bahwa mitra barunya tidak akan menimbulkan masalah operasional di kemudian hari.

## Tiga Tahap Arsitektur Kepercayaan

Untuk menjembatani kesenjangan antara pemasaran digital dan kerja lapangan, struktur funnel perlu dibangun di atas tiga lapis:

- **Lapis Edukasi Masalah**: Publikasikan studi kasus lapangan dan analisis industri yang membuktikan Anda memahami kompleksitas operasional klien, bukan sekadar menjual spesifikasi produk.
- **Lapis Validasi Teknis**: Berikan akses mudah terhadap sampel, uji coba terbatas, atau sesi konsultasi diagnostik sebelum membahas proposal harga penuh.
- **Lapis Komitmen Berjenjang**: Mulailah dari kontrak percontohan berjangka pendek dengan indikator keberhasilan yang disepakati bersama sebelum memperluas skala pengadaan.

### Penutup Lapangan

Ketika pemasaran dan pengembangan bisnis berbicara dengan bahasa yang sama, proses negosiasi berubah dari transaksi yang penuh kecurigaan menjadi kemitraan strategis yang bertahan bertahun-tahun.`,
  },
  {
    id: 'prinsip-shiddiq-dan-amanah-dalam-strategi-pemasaran-modern',
    title: 'Prinsip Shiddiq dan Amanah dalam Strategi Pemasaran Modern: Bukan Sekadar Label Syariah',
    slug: 'prinsip-shiddiq-dan-amanah-dalam-strategi-pemasaran-modern',
    category: 'Marketing Islam',
    publishedDate: '2026-10-24',
    excerpt:
      'Marketing Islam sering disalahpahami sebagai penggunaan simbol religius pada kemasan. Padahal kekuatannya terletak pada kejujuran klaim, kejelasan akad, dan keberpihakan nyata pada kemaslahatan pembeli.',
    coverImage: '/src/assets/images/article_islamic_marketing_1794810745251.jpg',
    status: 'published',
    content: `Di tengah kejenuhan konsumen terhadap iklan yang melebih-lebihkan janji, pendekatan marketing Islam menawarkan fondasi yang justru sangat relevan bagi persaingan bisnis modern: kredibilitas moral yang konsisten.

## Melampaui Simbolisme Kampanye

Menempelkan kata-kata religius pada materi promosi sementara kualitas layanan purnajual diabaikan hanya akan merusak kepercayaan pasar. Dalam tradisi niaga Nabi Muhammad SAW, keunggulan dagang dibangun di atas dua pilar karakter sebelum teknik penjualan apa pun dijalankan: **Shiddiq** (kejujuran informasi) dan **Amanah** (ketepatan menunaikan janji).

> Kejujuran dalam menjelaskan batas kemampuan produk justru menjadi pembeda terkuat di pasar yang dipenuhi klaim bombastis.

## Implementasi Praktis di Tim Marketing & Sales

- **Transparansi Komponen Harga**: Hindari biaya tersembunyi atau syarat kontrak yang ditulis samar untuk menjebak klien saat perpanjangan.
- **Klaim Berbasis Bukti**: Setiap angka efisiensi atau proyeksi hasil dalam proposal harus bersumber dari data historis yang dapat dipertanggungjawabkan.
- **Keberanian Berkata Tidak**: Jika solusi perusahaan belum sesuai dengan kebutuhan calon klien, arahkan mereka secara jujur. Rekomendasi tulus sering kembali dalam bentuk rujukan bisnis yang jauh lebih besar.

### Nilai Jangka Panjang

Bisnis yang menjaga integritas akad mungkin tumbuh lebih terukur di awal, tetapi biaya akuisisi pelanggannya akan terus turun karena kepercayaan pasar bekerja sebagai mesin rekomendasi alami.`,
  },
  {
    id: 'seni-membaca-ruang-negosiasi-lapangan-tanpa-menekan-margin',
    title: 'Seni Membaca Ruang Negosiasi Lapangan: 5 Pola Kesepakatan Tanpa Menekan Margin',
    slug: 'seni-membaca-ruang-negosiasi-lapangan-tanpa-menekan-margin',
    category: 'Negosiasi Lapangan',
    publishedDate: '2026-10-05',
    excerpt:
      'Menurunkan harga adalah respons paling mudah namun paling merusak saat menghadapi keberatan klien. Catatan lapangan tentang cara mengalihkan negosiasi dari harga ke nilai operasional.',
    coverImage: '/src/assets/images/article_field_negotiation_1794810743399.jpg',
    status: 'published',
    content: `Saat berhadapan langsung dengan tim pengadaan atau pemilik usaha di lapangan, kalimat pertama yang paling sering terdengar adalah: *"Harganya masih terlalu tinggi dibandingkan kompetitor."*

## Membedakan Keberatan Harga dan Uji Nyali

Tidak setiap permintaan diskon berarti klien tidak mampu membayar. Sering kali, itu adalah cara pengambil keputusan menguji seberapa yakin Anda terhadap nilai yang Anda tawarkan. Jika Anda langsung memotong harga pada menit kelima, klien justru ragu pada struktur biaya awal Anda.

## Lima Pola Pengalihan Nilai

- **Ubah Satuan Perbandingan**: Geser pembicaraan dari harga satuan awal menuju total biaya kepemilikan dan efisiensi waktu selama 12 bulan.
- **Tukarkan Konsesi dengan Komitmen**: Jika klien meminta penyesuaian harga, minta imbal balik yang sehat bagi arus kas—misalnya termin pembayaran lebih cepat atau volume komitmen kuartalan.
- **Bedah Ruang Lingkup Layanan**: Jangan turunkan margin per unit; sesuaikan komponen tambahan (seperti frekuensi pengiriman atau opsi kustomisasi) agar sesuai dengan anggaran klien.
- **Libatkan Pengguna Akhir di Lapangan**: Tim pengadaan fokus pada harga beli, sedangkan tim operasional fokus pada kelancaran kerja. Pastikan suara tim operasional ikut hadir dalam evaluasi.
- **Siapkan Batas Mundur yang Jelas**: Negosiator terkuat selalu tahu kapan harus bersepakat dan kapan harus menutup map dengan hormat jika kesepakatan merusak kesehatan bisnis.

> Negosiasi yang baik membuat kedua belah pihak pulang dengan keyakinan bahwa kerja sama ini layak dirayakan setahun kemudian, bukan disesali sebulan setelah kontrak diteken.`,
  },
  {
    id: 'peta-lanskap-distribusi-ritel-halal-2026-peluang-ekspansi',
    title: 'Peta Lanskap Distribusi Ritel Halal 2026: Peluang Ekspansi Pasar Menengah',
    slug: 'peta-lanskap-distribusi-ritel-halal-2026-peluang-ekspansi',
    category: 'Wawasan Industri',
    publishedDate: '2026-11-12',
    excerpt:
      'Draf riset lapangan mengenai pergeseran preferensi pembeli di kota-kota lapis kedua serta pentingnya kesiapan rantai pasok sebelum menggandeng distributor regional.',
    coverImage: '/src/assets/images/article_industry_insights_1794810743705.jpg',
    status: 'draft',
    content: `Pertumbuhan segmen konsumen menengah di kota-kota penyangga dan lapis kedua membuka ruang ekspansi besar bagi merek lokal yang disiplin menjaga kualitas dan sertifikasi halal.

## Temuan Awal Kunjungan Distributor

Berdasarkan pengamatan di tiga koridor distribusi utama Pulau Jawa dan Sumatra, toko ritel modern daerah kini memprioritaskan produk dengan perputaran stok cepat serta dukungan materi edukasi rak yang jelas.

- **Kesiapan Logistik**: Keterlambatan isi ulang lebih dari 5 hari kerja langsung menggeser posisi produk di rak utama.
- **Pendampingan Tim Penjualan Daerah**: Distributor lebih antusias mendorong produk baru apabila prinsipal menyediakan pelatihan produk singkat bagi salesman lapangan mereka.`,
  },
];
