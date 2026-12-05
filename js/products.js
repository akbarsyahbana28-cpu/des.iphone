/* =====================================================================
   AKBAR – DATA TOKO  (satu-satunya file yang perlu Anda edit untuk isi)
   Semua tampilan dibuat otomatis oleh js/app.js dari data di sini.

   ATURAN UMUM
   - Data yang BELUM terverifikasi: beri  verified: false  -> tampil label
     "Placeholder". Ubah ke  verified: true  setelah datanya benar.
   - Harga diisi per kapasitas DAN per kategori (lihat bagian PRODUK). Kosong = "Hubungi Admin".
   - image: null  -> tampil kotak placeholder. Isi path, mis.
     "assets/images/iphone-17.webp" (letakkan file di folder assets/images/).
   - stock: null (tidak ditampilkan) | true (Tersedia) | false (Stok habis).
   - Label placeholder bisa dimatikan semua: STORE.showPlaceholderLabels = false.

   CARA MENAMBAH SERI BARU  -> tambah satu objek di SERIES.
   CARA MENAMBAH PRODUK BARU -> salin satu blok produk di PRODUCTS, ubah id, name, kapasitas.
   ===================================================================== */

const STORE = {
  name: "AKBAR",
  currency: "IDR",
  logo: null,                         // contoh: "assets/images/logo.svg"
  showPlaceholderLabels: true,

  announcement: { text: "Informasi promo dan layanan akan segera tersedia.", link: null, linkLabel: null },

  hero: {
    eyebrow: "Toko iPhone",
    titleLines: ["Pilihan iPhone", "di AKBAR."],
    lead: "Lihat seri iPhone yang tersedia dan hubungi kami untuk informasi lebih lanjut.",
    image: null
  },

  about: "AKBAR adalah toko yang berfokus pada produk iPhone.",

  checkoutWhatsapp: "628818122996",   // tujuan pesanan: format 62..., hanya angka

  contact: {                          // nilai null = baris tidak ditampilkan
    whatsapp: "+62 881-8122-996",
    instagram: "https://www.instagram.com/akbarali.syahbana",
    tiktok: "https://www.tiktok.com/@gobank28",
    email: null,
    hours: null,
    verified: true
  }
};

/* ---------------- SERI ---------------- */
const SERIES = [
  { id: "iphone-duo", name: "iPhone Duo", tagline: "", image: null },
  { id: "iphone-18", name: "iPhone 18 Series", tagline: "", image: null },
  { id: "iphone-17", name: "iPhone 17 Series", tagline: "", image: null },
  { id: "iphone-16", name: "iPhone 16 Series", tagline: "", image: null },
  { id: "iphone-15", name: "iPhone 15 Series", tagline: "", image: null },
  { id: "iphone-14", name: "iPhone 14 Series", tagline: "", image: null },
  { id: "iphone-13", name: "iPhone 13 Series", tagline: "", image: null },
  { id: "iphone-12", name: "iPhone 12 Series", tagline: "", image: null },
  { id: "iphone-11", name: "iPhone 11 Series", tagline: "", image: null }
];

/* ---------------- KATEGORI DISTRIBUSI ----------------
   Kategori dari PENJUAL (bukan model resmi Apple). Berlaku untuk semua model.
   id dipakai sebagai kunci harga di bawah; jangan diubah setelah dipakai. */
const DISTRIBUTIONS = [
  { id: "inter",    name: "Inter" },
  { id: "beacukai", name: "Bea Cukai" },
  { id: "ibox",     name: "iBox" }
];

/* ---------------- PRODUK ----------------
   CARA MENGISI HARGA: ganti null dengan angka rupiah TANPA titik, per kategori.
       { storage: "128GB", price: { inter: 5000000, beacukai: null, ibox: null } }
   (angka di atas hanya contoh format.)  null = tampil "Hubungi Admin".
   STOK (opsional) per kombinasi, tambahkan di baris kapasitas:
       stock: { inter: true, beacukai: false, ibox: null }
   false = stok habis, true = tersedia, null/tidak ditulis = tidak ditampilkan.
   Jumlah stok pasti (opsional):  stockQty: { inter: 3 }

   Nama model & kapasitas dicocokkan dengan Apple Support (support.apple.com/en-us/108044),
   dicek 4 Desember 2026. verified: false = harga/foto/spesifikasi belum dilengkapi.
------------------------------------------------------------------ */
const PRODUCTS = [
  /* ===== iPhone Duo & iPhone 18 ===== */
  { id: "iphone-duo", series: "iphone-duo", name: "iPhone Duo", isNew: true, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-18-pro-max", series: "iphone-18", name: "iPhone 18 Pro Max", isNew: true, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-18-pro", series: "iphone-18", name: "iPhone 18 Pro", isNew: true, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 17 Series ===== */
  { id: "iphone-17-pro-max", series: "iphone-17", name: "iPhone 17 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-17-pro", series: "iphone-17", name: "iPhone 17 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-air", series: "iphone-17", name: "iPhone Air", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-17", series: "iphone-17", name: "iPhone 17", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-17e", series: "iphone-17", name: "iPhone 17e", isNew: true, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 16 Series ===== */
  { id: "iphone-16-pro-max", series: "iphone-16", name: "iPhone 16 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-16-pro", series: "iphone-16", name: "iPhone 16 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-16-plus", series: "iphone-16", name: "iPhone 16 Plus", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-16", series: "iphone-16", name: "iPhone 16", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-16e", series: "iphone-16", name: "iPhone 16e", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 15 Series ===== */
  { id: "iphone-15-pro-max", series: "iphone-15", name: "iPhone 15 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-15-pro", series: "iphone-15", name: "iPhone 15 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-15-plus", series: "iphone-15", name: "iPhone 15 Plus", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-15", series: "iphone-15", name: "iPhone 15", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 14 Series ===== */
  { id: "iphone-14-pro-max", series: "iphone-14", name: "iPhone 14 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-14-pro", series: "iphone-14", name: "iPhone 14 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-14-plus", series: "iphone-14", name: "iPhone 14 Plus", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-14", series: "iphone-14", name: "iPhone 14", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 13 Series ===== */
  { id: "iphone-13-pro-max", series: "iphone-13", name: "iPhone 13 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-13-pro", series: "iphone-13", name: "iPhone 13 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-13", series: "iphone-13", name: "iPhone 13", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-13-mini", series: "iphone-13", name: "iPhone 13 mini", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 12 Series ===== */
  { id: "iphone-12-pro-max", series: "iphone-12", name: "iPhone 12 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-12-pro", series: "iphone-12", name: "iPhone 12 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-12", series: "iphone-12", name: "iPhone 12", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: null, ibox: null } },
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-12-mini", series: "iphone-12", name: "iPhone 12 mini", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: null, ibox: null } },
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },

  /* ===== iPhone 11 Series ===== */
  { id: "iphone-11-pro-max", series: "iphone-11", name: "iPhone 11 Pro Max", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-11-pro", series: "iphone-11", name: "iPhone 11 Pro", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-11", series: "iphone-11", name: "iPhone 11", isNew: false, badge: null, image: null, gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: null, ibox: null } },
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false }
];

/* ---------------- LABEL SPESIFIKASI ----------------
   Urutan & nama baris di halaman detail. Hanya baris yang ada isinya yang tampil.
   Kunci lain di `specs` yang tidak tercantum di sini tetap tampil di bagian akhir. */
const SPEC_LABELS = [
  { key: "ukuran_layar",    label: "Ukuran Layar" },
  { key: "jenis_layar",     label: "Jenis Layar" },
  { key: "resolusi_layar",  label: "Resolusi Layar" },
  { key: "layar",           label: "Layar" },
  { key: "chip",            label: "Chipset" },
  { key: "ram",             label: "RAM" },
  { key: "kamera_belakang", label: "Kamera Belakang" },
  { key: "kamera_depan",    label: "Kamera Depan" },
  { key: "kamera",          label: "Kamera" },
  { key: "baterai",         label: "Baterai" },
  { key: "os",              label: "Sistem Operasi" },
  { key: "konektivitas",    label: "Konektivitas" },
  { key: "dimensi",         label: "Dimensi" },
  { key: "berat",           label: "Berat" }
];

/* ---------------- PROMO (placeholder sampai ada promo resmi) ---------------- */
const PROMOS = [
  { title: "Judul Promo", text: "Deskripsi promo akan diisi setelah informasi resmi tersedia.", cta: "Segera hadir", link: null, tone: "dark",  image: null, verified: false },
  { title: "Judul Promo", text: "Deskripsi promo akan diisi setelah informasi resmi tersedia.", cta: "Segera hadir", link: null, tone: "light", image: null, verified: false }
];

/* ---------------- LAYANAN (placeholder sampai terverifikasi) ----------------
   icon: shield | truck | refresh | chat */
const SERVICES = [
  { icon: "shield",  title: "Garansi",      text: "Detail layanan akan diisi setelah terverifikasi.", verified: false },
  { icon: "truck",   title: "Pengiriman",   text: "Detail layanan akan diisi setelah terverifikasi.", verified: false },
  { icon: "refresh", title: "Tukar Tambah", text: "Detail layanan akan diisi setelah terverifikasi.", verified: false },
  { icon: "chat",    title: "Konsultasi",   text: "Detail layanan akan diisi setelah terverifikasi.", verified: false }
];

/* ---------------- STRUKTUR HALAMAN PERBANDINGAN (compare.html) ----------------
   Hanya STRUKTUR tampilan, bukan data. Nilai selalu dibaca dari `specs` tiap produk
   (atau dari `highlights` bila from: "highlights"). Nilai kosong -> "Informasi belum tersedia".
   optional: true = baris hanya tampil bila minimal satu produk yang dibandingkan punya datanya
   (dipakai untuk kunci lama `layar` dan `kamera`). Kunci specs lain yang tidak tercantum di sini
   otomatis tampil di grup "Spesifikasi Lainnya" bila ada isinya. */
const COMPARE_GROUPS = [
  { title: "Layar", rows: [
    { key: "ukuran_layar",   label: "Ukuran layar" },
    { key: "jenis_layar",    label: "Jenis layar" },
    { key: "resolusi_layar", label: "Resolusi layar" },
    { key: "layar",          label: "Layar (keterangan umum)", optional: true }
  ] },
  { title: "Performa", rows: [
    { key: "chip", label: "Chipset" },
    { key: "ram",  label: "RAM" }
  ] },
  { title: "Kamera", rows: [
    { key: "kamera_belakang", label: "Kamera belakang" },
    { key: "kamera_depan",    label: "Kamera depan" },
    { key: "kamera",          label: "Kamera (keterangan umum)", optional: true }
  ] },
  { title: "Baterai", rows: [ { key: "baterai", label: "Kapasitas baterai" } ] },
  { title: "Konektivitas & Sistem", rows: [
    { key: "konektivitas", label: "Jenis konektivitas" },
    { key: "os",           label: "Sistem operasi" }
  ] },
  { title: "Fisik", rows: [
    { key: "dimensi", label: "Dimensi" },
    { key: "berat",   label: "Berat" }
  ] },
  { title: "Fitur Unggulan", rows: [ { key: "highlights", label: "Fitur unggulan lainnya", from: "highlights" } ] }
];
