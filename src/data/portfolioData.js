/**
 * DATA PORTFOLIO IMAM ARIADI
 *
 * CATATAN STRUKTUR ATRIBUT PORTOFOLIO:
 * 1. `image`: Screenshot tampilan utama (hero section) atau device mockup (laptop/HP).
 * 2. `title` & `roleLabel`: Nama produk/website + label kategori/peran spesifik (mis. "EdTech & Interactive Platform").
 * 3. `description`: Deskripsi singkat 1-2 kalimat tentang fungsi produk & masalah yang diselesaikan.
 * 4. `technologies`: Maksimal 4-5 tag teknologi utama pada kartu.
 * 5. `demoUrl` & `githubUrl`: Link Live Demo / Production (jika aktif) & Source Code GitHub.
 * 6. `highlight`: Satu baris pencapaian / fitur kunci yang paling menonjol.
 * 7. `projectStatus` & `projectDate`: Status proyek (mis. "Production") & tanggal/tahun pengerjaan.
 */

export const portfolioData = [
  {
    id: 1,
    category: 'frontend-web',
    roleLabel: 'EdTech & Interactive Platform',
    title: 'TeraLab (E-Learning Platform)',
    description:
      'Platform edukasi dan konsultasi proteksi kelistrikan yang mempermudah peserta mengakses silabus pelatihan serta berkonsultasi langsung secara interaktif.',
    highlight: 'Integrasi chatbot konsultasi real-time & katalog silabus responsif ramah SEO',
    goal: 'Menyediakan platform edukasi dan landing page modern yang mempermudah calon siswa serta profesional kelistrikan memahami materi proteksi, sekaligus meningkatkan konversi konsultasi pelatihan melalui alur informasi yang terstruktur.',
    architecture:
      'Single Page Application (SPA) berbasis React dengan modular component-based architecture, state management lokal yang ringan, layout Bootstrap 4 responsif, serta integrasi webhook chatbot interaktif untuk lead capture real-time.',
    features: [
      'Landing page interaktif dengan navigasi halus (smooth scrolling) dan responsive di semua perangkat',
      'Katalog silabus kursus dan kartu layanan proteksi kelistrikan dengan animasi interaktif',
      'Chatbot terintegrasi untuk customer support cepat dan konsultasi langsung',
      'Optimasi aset dan struktur halaman ramah SEO untuk visibilitas mesin pencari',
    ],
    image: '/img/teralab.png',
    images: [
      { url: '/img/teralab.png', caption: 'Halaman Beranda & Navigasi Silabus' },
      { url: '/assets/img/b1.jpg', caption: 'Katalog Layanan & Modul Proteksi' },
      { url: '/assets/img/port3.jpg', caption: 'Fitur Chatbot & Konsultasi Interaktif' },
    ],
    technologies: ['React', 'JavaScript', 'Material-UI', 'Bootstrap'],
    type: 'demo',
    projectStatus: 'Production',
    demoUrl: 'https://teralab-proteksi.vercel.app/',
    githubUrl: 'https://github.com/ImamAriadi2022/teralab-proteksi',
    projectDate: '2026-10-15',
    featured: true,
  },

  {
    id: 4,
    category: 'frontend-mobile',
    roleLabel: 'Productivity Mobile App',
    title: 'Task Manager App',
    description:
      'Aplikasi mobile manajemen tugas lintas platform dengan pengelompokan prioritas, pengingat deadline otomatis, dan penyimpanan offline-first.',
    highlight: 'Arsitektur offline-first dengan sinkronisasi cloud & push notification tepat waktu',
    goal: 'Meningkatkan produktivitas tim dan individu dalam mengelola ritme kerja harian melalui sistem pencatatan tugas yang cepat, terorganisir per prioritas, dan memiliki notifikasi pengingat otomatis agar tidak ada deadline yang terlewat.',
    architecture:
      'Aplikasi mobile cross-platform berbasis React Native dengan Redux Toolkit untuk state flow terpusat, lapisan penyimpanan AsyncStorage untuk strategi offline-first data persistence, serta modul push notification native Android/iOS.',
    features: [
      'Manajemen tugas komprehensif dengan kategori prioritas (Tinggi, Sedang, Rendah)',
      'Sistem push notification otomatis untuk pengingat tenggat waktu (deadline)',
      'Dukungan offline-first: data tetap tersimpan aman saat tidak ada koneksi internet',
      'Filter cerdas dan pelacakan riwayat tugas selesai dengan visual progres',
    ],
    image: '/assets/img/b2.png',
    images: [
      { url: '/assets/img/b2.png', caption: 'Dashboard Utama & Manajemen Tugas' },
      { url: '/assets/img/b3.png', caption: 'Detail Tenggat Waktu & Prioritas' },
      { url: '/assets/img/b4.png', caption: 'Riwayat Tugas Selesai & Filter Kategori' },
    ],
    technologies: ['React Native', 'Redux Toolkit', 'AsyncStorage', 'Push Notifications'],
    type: 'demo',
    projectStatus: 'Live Demo',
    demoUrl: 'https://expo.dev/@imam/task-manager',
    githubUrl: '',
    projectDate: '2026-06-20',
    featured: true,
  },

  {
    id: 7,
    category: 'backend',
    roleLabel: 'Web3 & Smart Contract Architecture',
    title: 'TodoList WEB3 using Ethereum',
    description:
      'Sistem manajemen tugas terdesentralisasi (DApp) berbasis jaringan Ethereum dan penyimpanan terdistribusi IPFS untuk rekam data permanen tanpa perantara.',
    highlight: 'Menangani 10.000+ transaksi/hari dengan response time rata-rata 150ms & optimasi gas',
    goal: 'Membangun ekosistem manajemen aktivitas terdesentralisasi (DApp) yang permanen, transparan, dan bebas sensor pihak ketiga dengan memanfaatkan smart contract jaringan Ethereum dan penyimpanan terdistribusi.',
    architecture:
      'Solidity Smart Contract dikembangkan dan diuji menggunakan Hardhat framework, dihubungkan ke client-side melalui Ethers.js/Web3.js, metadata terenkripsi disimpan di jaringan IPFS (InterPlanetary File System), serta optimasi gas fee pada penulisan state contract.',
    features: [
      'Autentikasi akun Web3 terdesentralisasi via integrasi dompet crypto MetaMask',
      'Penyimpanan riwayat tugas permanen dan immutable pada blockchain Ethereum',
      'Penyimpanan aset terdistribusi menggunakan protokol IPFS yang tahan sensor',
      'Smart contract teroptimasi untuk konsumsi gas yang efisien pada setiap transaksi',
    ],
    image: '/img/web3.png',
    images: [
      { url: '/img/web3.png', caption: 'Antarmuka DApp & Koneksi Dompet MetaMask' },
      { url: '/assets/img/b7.png', caption: 'Pengujian & Kompilasi Smart Contract via Hardhat' },
      { url: '/assets/img/b8.jpg', caption: 'Penyimpanan Desentralisasi Metadata IPFS' },
    ],
    technologies: ['Node.js', 'Solidity', 'Hardhat', 'IPFS', 'Ethers.js'],
    type: 'project',
    projectStatus: 'Open Source',
    demoUrl: null,
    githubUrl: 'https://github.com/ImamAriadi2022/metamint-nft-dapp',
    details:
      'API yang menangani 10,000+ transaksi per hari dengan response time rata-rata 150ms. Implementasi rate limiting, caching dengan Redis, dan monitoring dengan Prometheus.',
    projectDate: '2026-02-10',
    featured: true,
  },
];

export const allPortfolioData = [
  ...portfolioData,

  {
    id: 10,
    category: 'frontend-web',
    roleLabel: 'SaaS Analytics Dashboard',
    title: 'Social Media Dashboard',
    description:
      'Dasbor analitik terpadu untuk memantau pertumbuhan audiens, impresi, dan performa kampanye lintas platform media sosial dalam satu layar.',
    highlight: 'Agregasi metrik multi-platform real-time dengan ekspor laporan otomatis ke PDF & CSV',
    goal: 'Menyediakan dasbor satu pintu bagi digital agency dan brand manager untuk memantau performa engagement, pertumbuhan follower, dan efektivitas kampanye dari berbagai platform media sosial secara real-time.',
    architecture:
      'React SPA dengan Redux Toolkit untuk state caching data analitik, visualisasi grafik interaktif menggunakan Chart.js, serta integrasi RESTful API via Axios dengan mekanisme auto-refresh token dan rate-limiting throttle.',
    features: [
      'Agregasi metrik multi-platform (Instagram, Facebook, Twitter) dalam satu tampilan ringkas',
      'Visualisasi grafik interaktif untuk pergerakan impresi, jangkauan, dan tingkat interaksi',
      'Fitur ekspor ringkasan performa kampanye ke format PDF dan CSV untuk kebutuhan laporan',
      'Mode gelap/terang (Dark/Light Mode) dengan penyimpanan preferensi pengguna',
    ],
    image: '/assets/img/b8.jpg',
    images: [
      { url: '/assets/img/b8.jpg', caption: 'Ringkasan Metrik Multi-Platform & Total Engagement' },
      { url: '/assets/img/b6.jpg', caption: 'Grafik Analitik Interaktif Performa Kampanye' },
      { url: '/assets/img/port9.jpg', caption: 'Fitur Filter Periode & Ekspor Laporan CSV/PDF' },
    ],
    technologies: ['React', 'Redux Toolkit', 'Chart.js', 'REST API'],
    type: 'demo',
    projectStatus: 'Live Demo',
    demoUrl: 'https://social-dashboard-demo.vercel.app',
    githubUrl: '',
    projectDate: '2025-11-05',
  },

  {
    id: 12,
    category: 'frontend-mobile',
    roleLabel: 'Location-Based Mobile App',
    title: 'Weather Forecast App',
    description:
      'Aplikasi prakiraan cuaca berbasis GPS akurat yang menyajikan prediksi 7 hari ke depan beserta peringatan dini cuaca ekstrem untuk mobilitas harian.',
    highlight: 'Caching cerdas lokal mengurangi konsumsi kuota API hingga 60% dengan deteksi GPS instan',
    goal: 'Membantu pengguna merencanakan mobilitas harian dengan prakiraan cuaca hiperlokal yang akurat, peringatan cuaca buruk instan, dan visualisasi kondisi atmosfer yang mudah dipahami dalam hitungan detik.',
    architecture:
      'React Native mobile app dengan Geolocation Native Module untuk penentuan titik koordinat GPS presisi, integrasi OpenWeather API dengan strategi local cache untuk menghemat konsumsi kuota data dan response latency.',
    features: [
      'Deteksi cuaca otomatis berdasarkan GPS lokasi terkini serta pencarian kota internasional',
      'Prediksi kondisi cuaca per jam dan rangkuman mingguan hingga 7 hari ke depan',
      'Peringatan dini untuk potensi cuaca ekstrem, curah hujan tinggi, dan indeks UV',
      'Antarmuka dinamis dengan animasi visual yang berganti sesuai kondisi cuaca aktual',
    ],
    image: '/assets/img/arr (4).jpg',
    images: [
      { url: '/assets/img/arr (4).jpg', caption: 'Tampilan Cuaca Real-Time Berdasarkan GPS' },
      { url: '/assets/img/b2.png', caption: 'Prakiraan Cuaca Per Jam & 7 Hari ke Depan' },
      { url: '/assets/img/b3.png', caption: 'Peringatan Dini Cuaca Ekstrem & Indeks UV' },
    ],
    technologies: ['React Native', 'OpenWeather API', 'Geolocation', 'AsyncStorage'],
    type: 'demo',
    projectStatus: 'Live Demo',
    demoUrl: 'https://expo.dev/@imam/weather-app',
    githubUrl: '',
    projectDate: '2025-07-18',
  },

  {
    id: 14,
    category: 'backend',
    roleLabel: 'Identity & Security Microservice',
    title: 'Authentication Service',
    description:
      'Layanan terpusat (Identity Provider) untuk autentikasi multi-aplikasi dengan dukungan JWT dual-token, Social OAuth 2.0, dan kontrol akses berbasis role.',
    highlight: 'Rotasi Refresh Token HttpOnly Cookie & proteksi brute-force terdistribusi via Redis',
    goal: 'Menyediakan infrastruktur autentikasi dan otorisasi terpusat (Identity Provider) yang aman, scalable, dan siap pakai untuk berbagai layanan aplikasi web dan mobile tanpa perlu merombak ulang sistem keamanan.',
    architecture:
      'Microservice Node.js / Express dengan Clean Architecture (Controller, Service, Repository), database PostgreSQL untuk penyimpanan relasi user & role, Redis untuk session store & token blacklisting, serta implementasi OAuth 2.0 dan JWT via secure HttpOnly Cookie.',
    features: [
      'Autentikasi JWT dual-token (Access Token masa aktif pendek + Refresh Token rotasi)',
      'Dukungan Social Login terintegrasi (Google OAuth & GitHub OAuth)',
      'Proteksi Brute-Force dan Rate Limiting terdistribusi menggunakan Redis',
      'Role-Based Access Control (RBAC) granular dan audit trail pencatatan aktivitas login',
    ],
    image: '/assets/img/b7.png',
    images: [
      { url: '/assets/img/b7.png', caption: 'Dokumentasi RESTful API via Swagger UI' },
      { url: '/assets/img/b5.png', caption: 'Skema Database Relasional PostgreSQL' },
      { url: '/assets/img/port3.png', caption: 'Arsitektur Microservice & Redis Session Store' },
    ],
    technologies: ['Node.js', 'Express', 'PostgreSQL', 'Redis', 'JWT'],
    type: 'project',
    projectStatus: 'Internal / Case Study',
    demoUrl: null,
    githubUrl: '',
    details:
      'Layanan terpusat yang menangani autentikasi untuk berbagai aplikasi dengan rate limiting dan pengelolaan sesi yang aman.',
    projectDate: '2025-03-12',
  },
];

export const portfolioCategories = [
  { id: 'all', name: 'Semua Proyek', icon: 'fa-th' },
  { id: 'fullstack-web', name: 'Full Stack Web', icon: 'fa-laptop' },
  { id: 'fullstack-mobile', name: 'Full Stack Mobile', icon: 'fa-tablet' },
  { id: 'frontend-web', name: 'Web Frontend', icon: 'fa-globe' },
  { id: 'frontend-mobile', name: 'Aplikasi Mobile', icon: 'fa-mobile' },
  { id: 'backend', name: 'Backend & API', icon: 'fa-server' },
  { id: 'ai', name: 'Kecerdasan Buatan (AI)', icon: 'fa-cogs' },
];

export const services = [
  {
    id: 1,
    icon: '/assets/img/service/icon-responsive.svg',
    title: 'Pengembangan Backend',
    description:
      'Membangun arsitektur server yang andal, aman, dan berkinerja tinggi dengan teknologi modern dan standar industri.',
  },
  {
    id: 2,
    icon: '/assets/img/service/icon-email.svg',
    title: 'Pengembangan Frontend',
    description:
      'Merancang antarmuka pengguna (UI/UX) yang responsif, interaktif, dan estetik untuk aplikasi web dan mobile.',
  },
  {
    id: 3,
    icon: '/assets/img/service/icon-lock.svg',
    title: 'Pengembangan Fullstack',
    description:
      'Solusi pengembangan aplikasi menyeluruh mulai dari perancangan database, backend API, hingga antarmuka pengguna siap pakai.',
  },
];
