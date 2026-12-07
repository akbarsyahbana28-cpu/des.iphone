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
  name: "des.iphone",
  currency: "IDR",
  logo: "assets/logo.png",
  showPlaceholderLabels: false,

  announcement: { text: "Informasi promo dan layanan akan segera tersedia.", link: null, linkLabel: null },

  hero: {
    eyebrow: "Toko iPhone",
    titleLines: ["Pilihan iPhone", "di des.iphone."],
    lead: "Lihat seri iPhone yang tersedia dan hubungi kami untuk informasi lebih lanjut.",
    image: null
  },

  about: "des.iphone adalah toko yang berfokus pada produk iPhone.",

  checkoutWhatsapp: "6285778154906",   // tujuan pesanan: format 62..., hanya angka

  contact: {                          // nilai null = baris tidak ditampilkan
    whatsapp: "+62 857-7815-4906",
    instagram: "https://www.instagram.com/des.iphonestore?dmpr=MWp0YThpMmNzaXFkbg%3D%3D&utm_source=qr",
    tiktok: "https://www.tiktok.com/@gobank.cod.iphone",
    address: "Aeropolis Lucent Residence",
    maps: "https://maps.app.goo.gl/y2rMa7zbkipfQqyFA?g_st=ic",
    email: null,
    hours: null,
    verified: true
  }
};

/* ---------------- SERI ---------------- */
const SERIES = [
  { id: "iphone-duo", name: "iPhone Duo", tagline: "", image: "assets/iphone-duo-series.webp" },
  { id: "iphone-18", name: "iPhone 18 Series", tagline: "", image: "assets/iphone-18-series.webp" },
  { id: "iphone-17", name: "iPhone 17 Series", tagline: "", image: "assets/iphone-17-series.webp" },
  { id: "iphone-16", name: "iPhone 16 Series", tagline: "", image: "assets/iphone-16-series.webp" },
  { id: "iphone-15", name: "iPhone 15 Series", tagline: "", image: "assets/iphone-15-series.webp" },
  { id: "iphone-14", name: "iPhone 14 Series", tagline: "", image: "assets/iphone-14-series.webp" },
  { id: "iphone-13", name: "iPhone 13 Series", tagline: "", image: "assets/iphone-13-series.webp" },
  { id: "iphone-12", name: "iPhone 12 Series", tagline: "", image: "assets/iphone-12-series.webp" },
  { id: "iphone-11", name: "iPhone 11 Series", tagline: "", image: "assets/iphone-11-series.webp" }
];

/* ---------------- KATEGORI DISTRIBUSI ----------------
   Kategori dari PENJUAL (bukan model resmi Apple). Berlaku untuk semua model.
   id dipakai sebagai kunci harga di bawah; jangan diubah setelah dipakai. */
const DISTRIBUTIONS = [
  { id: "inter",    name: "Inter", askAdmin: true },   // selalu "Hubungi Admin"
  { id: "beacukai", name: "Bea Cukai" },
  { id: "ibox",     name: "iBox" }
];

/* ---------------- PRODUK ----------------
   HARGA iPhone 11-15: dari foto daftar harga toko (dimasukkan 5 Desember 2026).
   Kolom pertama foto = ibox, kolom kedua = beacukai. Inter tidak punya harga tetap.
   note = catatan dari daftar harga; TIDAK ditambahkan ke harga.

   CARA MENGUBAH HARGA: ganti null/angka dengan angka rupiah TANPA titik, per kategori.
       { storage: "128GB", price: { inter: 5000000, beacukai: null, ibox: null } }
   (angka di atas hanya contoh format.)  null = tampil "Hubungi Admin".

   CARA MENGISI STOK (tampil di kartu, detail, keranjang, dan perbandingan)
   Belum diisi = tampil "Stok: tanyakan admin".
   1) Satu produk, paling mudah (ubah  stock: null  di baris terakhir produk):
        stock: true      -> Stok Tersedia
        stock: false     -> Stok Tidak Tersedia (tidak bisa dipesan)
        stockQty: 3      -> Tersisa 3 unit   (stockQty: 0 = tidak tersedia)
      Catatan: angka ini juga menjadi batas jumlah PER pilihan di keranjang.
   2) Lebih rinci, per kapasitas dan kategori (tambahkan di baris kapasitas):
        stockQty: { inter: 0, beacukai: 2, ibox: 1 }
   Stok tidak berkurang otomatis setelah ada pesanan; ubah manual di sini.

   Nama model & kapasitas dicocokkan dengan Apple Support (support.apple.com/en-us/108044),
   dicek 4 Desember 2026. verified: false = harga belum ada (foto & spesifikasi belum ada untuk semua model).
------------------------------------------------------------------ */
const PRODUCTS = [
  /* ===== iPhone Duo & iPhone 18 ===== */
  { id: "iphone-duo", series: "iphone-duo", name: "iPhone Duo", isNew: true, badge: null, image: "assets/iphone-duo.webp", gallery: ["assets/iphone-duo.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: null, verified: false },
  { id: "iphone-18-pro-max", series: "iphone-18", name: "iPhone 18 Pro Max", isNew: true, badge: null, image: "assets/iphone-18-pro-max.webp", gallery: ["assets/iphone-18-pro-max.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-18-pro", series: "iphone-18", name: "iPhone 18 Pro", isNew: true, badge: null, image: "assets/iphone-18-pro.webp", gallery: ["assets/iphone-18-pro.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },

  /* ===== iPhone 17 Series ===== */
  { id: "iphone-17-pro-max", series: "iphone-17", name: "iPhone 17 Pro Max", isNew: false, badge: null, image: "assets/iphone-17-pro-max.webp", gallery: ["assets/iphone-17-pro-max.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } },
      { storage: "2TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-17-pro", series: "iphone-17", name: "iPhone 17 Pro", isNew: false, badge: null, image: "assets/iphone-17-pro.webp", gallery: ["assets/iphone-17-pro.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-air", series: "iphone-17", name: "iPhone Air", isNew: false, badge: null, image: "assets/iphone-air.webp", gallery: ["assets/iphone-air.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-17", series: "iphone-17", name: "iPhone 17", isNew: false, badge: null, image: "assets/iphone-17.webp", gallery: ["assets/iphone-17.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-17e", series: "iphone-17", name: "iPhone 17e", isNew: true, badge: null, image: "assets/iphone-17e.webp", gallery: ["assets/iphone-17e.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },

  /* ===== iPhone 16 Series ===== */
  { id: "iphone-16-pro-max", series: "iphone-16", name: "iPhone 16 Pro Max", isNew: false, badge: null, image: "assets/iphone-16-pro-max.webp", gallery: ["assets/iphone-16-pro-max.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-16-pro", series: "iphone-16", name: "iPhone 16 Pro", isNew: false, badge: null, image: "assets/iphone-16-pro.webp", gallery: ["assets/iphone-16-pro.webp"],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "1TB",   price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-16-plus", series: "iphone-16", name: "iPhone 16 Plus", isNew: false, badge: null, image: "assets/iphone-16-plus.webp", gallery: ["assets/iphone-16-plus.webp"],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-16", series: "iphone-16", name: "iPhone 16", isNew: false, badge: null, image: "assets/iphone-16.webp", gallery: ["assets/iphone-16.webp"],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },
  { id: "iphone-16e", series: "iphone-16", name: "iPhone 16e", isNew: false, badge: null, image: "assets/iphone-16e.webp", gallery: ["assets/iphone-16e.webp"],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "256GB", price: { inter: null, beacukai: null, ibox: null } },
      { storage: "512GB", price: { inter: null, beacukai: null, ibox: null } }
    ],
    colors: [], specs: {}, stock: false, verified: false },

  /* ===== iPhone 15 Series ===== */
  { id: "iphone-15-pro-max", series: "iphone-15", name: "iPhone 15 Pro Max", isNew: false, badge: null, image: "assets/iphone-15-pro-max.webp", gallery: ["assets/iphone-15-pro-max.webp"],
    variants: [
      { storage: "256GB", price: { inter: null, beacukai: 13450000, ibox: 14100000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 14225000, ibox: 14900000 }, note: "+100 (T&C Applied)" },
      { storage: "1TB",   price: { inter: null, beacukai: 15000000, ibox: 15700000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-15-pro", series: "iphone-15", name: "iPhone 15 Pro", isNew: false, badge: null, image: "assets/iphone-15-pro.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 11900000, ibox: 12500000 }, note: "+100 (T&C Applied)" },
      { storage: "256GB", price: { inter: null, beacukai: 12700000, ibox: 13300000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 13475000, ibox: 14100000 }, note: "+100 (T&C Applied)" },
      { storage: "1TB",   price: { inter: null, beacukai: 14200000, ibox: 14900000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-15-plus", series: "iphone-15", name: "iPhone 15 Plus", isNew: false, badge: null, image: "assets/iphone-15-plus.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 8125000, ibox: 8600000 }, note: "+100 (T&C Applied)" },
      { storage: "256GB", price: { inter: null, beacukai: 8500000, ibox: 9000000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 9125000, ibox: 9650000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-15", series: "iphone-15", name: "iPhone 15", isNew: false, badge: null, image: "assets/iphone-15.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 8525000, ibox: 9100000 }, note: "+100 (T&C Applied)" },
      { storage: "256GB", price: { inter: null, beacukai: 9350000, ibox: 9950000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 10550000, ibox: 11200000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },

  /* ===== iPhone 14 Series ===== */
  { id: "iphone-14-pro-max", series: "iphone-14", name: "iPhone 14 Pro Max", isNew: false, badge: null, image: "assets/iphone-14-pro-max.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 10725000, ibox: 11500000 } },
      { storage: "256GB", price: { inter: null, beacukai: 11600000, ibox: 12400000 } },
      { storage: "512GB", price: { inter: null, beacukai: 12800000, ibox: 13450000 } },
      { storage: "1TB",   price: { inter: null, beacukai: 13125000, ibox: 13800000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-14-pro", series: "iphone-14", name: "iPhone 14 Pro", isNew: false, badge: null, image: "assets/iphone-14-pro.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 10125000, ibox: 10625000 } },
      { storage: "256GB", price: { inter: null, beacukai: 10925000, ibox: 11450000 } },
      { storage: "512GB", price: { inter: null, beacukai: 11725000, ibox: 12300000 } },
      { storage: "1TB",   price: { inter: null, beacukai: 12550000, ibox: 13150000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-14-plus", series: "iphone-14", name: "iPhone 14 Plus", isNew: false, badge: null, image: "assets/iphone-14-plus.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 7400000, ibox: 7750000 } },
      { storage: "256GB", price: { inter: null, beacukai: 7700000, ibox: 8100000 } },
      { storage: "512GB", price: { inter: null, beacukai: 8250000, ibox: 8650000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-14", series: "iphone-14", name: "iPhone 14", isNew: false, badge: null, image: "assets/iphone-14.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 6900000, ibox: 7300000 }, note: "+100 (T&C Applied)" },
      { storage: "256GB", price: { inter: null, beacukai: 7625000, ibox: 8050000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 8275000, ibox: 8700000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },

  /* ===== iPhone 13 Series ===== */
  { id: "iphone-13-pro-max", series: "iphone-13", name: "iPhone 13 Pro Max", isNew: false, badge: null, image: "assets/iPhone-13-pro-max.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 8300000, ibox: 8700000 } },
      { storage: "256GB", price: { inter: null, beacukai: 9100000, ibox: 9500000 } },
      { storage: "512GB", price: { inter: null, beacukai: 9850000, ibox: 10300000 } },
      { storage: "1TB",   price: { inter: null, beacukai: 10825000, ibox: 11375000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-13-pro", series: "iphone-13", name: "iPhone 13 Pro", isNew: false, badge: null, image: "assets/iPhone-13-pro.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 7575000, ibox: 8075000 } },
      { storage: "256GB", price: { inter: null, beacukai: 8225000, ibox: 8750000 } },
      { storage: "512GB", price: { inter: null, beacukai: 8825000, ibox: 9500000 } },
      { storage: "1TB",   price: { inter: null, beacukai: 9675000, ibox: 10275000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-13", series: "iphone-13", name: "iPhone 13", isNew: false, badge: null, image: "assets/iPhone-13.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 6475000, ibox: 6950000 }, note: "+100 (T&C Applied)" },
      { storage: "256GB", price: { inter: null, beacukai: 7050000, ibox: 7650000 }, note: "+100 (T&C Applied)" },
      { storage: "512GB", price: { inter: null, beacukai: 7875000, ibox: 8400000 }, note: "+100 (T&C Applied)" }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-13-mini", series: "iphone-13", name: "iPhone 13 mini", isNew: false, badge: null, image: "assets/iPhone-13-mini.webp", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 5375000, ibox: 5700000 } },
      { storage: "256GB", price: { inter: null, beacukai: 6175000, ibox: 6525000 } },
      { storage: "512GB", price: { inter: null, beacukai: 6500000, ibox: 6850000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },

  /* ===== iPhone 12 Series ===== */
  { id: "iphone-12-pro-max", series: "iphone-12", name: "iPhone 12 Pro Max", isNew: false, badge: null, image: "assets/iphone-12-pro-max.WEBP", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 6525000, ibox: 7050000 } },
      { storage: "256GB", price: { inter: null, beacukai: 6975000, ibox: 7500000 } },
      { storage: "512GB", price: { inter: null, beacukai: 7750000, ibox: 8325000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-12-pro", series: "iphone-12", name: "iPhone 12 Pro", isNew: false, badge: null, image: "assets/iphone-12-pro.WEBP", gallery: [],
    variants: [
      { storage: "128GB", price: { inter: null, beacukai: 5700000, ibox: 6250000 } },
      { storage: "256GB", price: { inter: null, beacukai: 6175000, ibox: 6750000 } },
      { storage: "512GB", price: { inter: null, beacukai: 6700000, ibox: 7300000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-12", series: "iphone-12", name: "iPhone 12", isNew: false, badge: null, image: "assets/iphone-12.WEBP", gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: 4300000, ibox: 4800000 } },
      { storage: "128GB", price: { inter: null, beacukai: 4625000, ibox: 5200000 } },
      { storage: "256GB", price: { inter: null, beacukai: 5450000, ibox: 6025000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-12-mini", series: "iphone-12", name: "iPhone 12 mini", isNew: false, badge: null, image: "assets/iphone-12-mini.WEBP", gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: 3775000, ibox: 4250000 } },
      { storage: "128GB", price: { inter: null, beacukai: 4225000, ibox: 4750000 } },
      { storage: "256GB", price: { inter: null, beacukai: 4600000, ibox: 5250000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },

  /* ===== iPhone 11 Series ===== */
  { id: "iphone-11-pro-max", series: "iphone-11", name: "iPhone 11 Pro Max", isNew: false, badge: null, image: "assets/iphone-11-pro-max.WEBP", gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: 5150000, ibox: 5500000 } },
      { storage: "256GB", price: { inter: null, beacukai: 5550000, ibox: 6100000 } },
      { storage: "512GB", price: { inter: null, beacukai: 6275000, ibox: 6750000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-11-pro", series: "iphone-11", name: "iPhone 11 Pro", isNew: false, badge: null, image: "assets/iphone-11-pro.WEBP", gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: 4650000, ibox: 4950000 } },
      { storage: "256GB", price: { inter: null, beacukai: 5200000, ibox: 5600000 } },
      { storage: "512GB", price: { inter: null, beacukai: 5500000, ibox: 6000000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true },
  { id: "iphone-11", series: "iphone-11", name: "iPhone 11", isNew: false, badge: null, image: "assets/iphone-11.WEBP", gallery: [],
    variants: [
      { storage: "64GB",  price: { inter: null, beacukai: 3760000, ibox: 4200000 } },
      { storage: "128GB", price: { inter: null, beacukai: 4160000, ibox: 4800000 } },
      { storage: "256GB", price: { inter: null, beacukai: 4700000, ibox: 5350000 } }
    ],
    colors: [], specs: {}, stock: null, verified: true }
];

/* ---------------- LABEL SPESIFIKASI ----------------
   Urutan & nama baris di halaman detail. Hanya baris yang ada isinya yang tampil.
   Kunci lain di `specs` yang tidak tercantum di sini tetap tampil di bagian akhir. */
const SPEC_LABELS = [
  { key: "kondisi_unit",    label: "Kondisi Unit" },
  { key: "kesehatan_baterai", label: "Kesehatan Baterai" },
  { key: "fungsi",          label: "Fungsi Perangkat" },
  { key: "kelengkapan",     label: "Kelengkapan" },
  { key: "harga_warna",     label: "Harga & Warna" },
  { key: "kategori_inter",    label: "Kategori Inter" },
  { key: "kategori_beacukai", label: "Kategori Bea Cukai" },
  { key: "kategori_ibox",     label: "Kategori iBox" },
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

/* ---------------- INFORMASI UMUM UNIT (dipakai semua produk) ----------------
   Ditampilkan di bagian Spesifikasi tiap produk. Ubah teks di sini, otomatis berlaku untuk semua.
   Produk yang sudah punya isi specs sendiri tidak ditimpa. */
const COMMON_SPECS = {
  kondisi_unit: "Semua unit second dengan part original. Tidak ada part yang diganti.",
  kesehatan_baterai: "80% ke atas.",
  fungsi: "Kamera, Face ID, dan fungsi lainnya berjalan normal.",
  kelengkapan: "Tersedia unit fullset (dengan dus) dan unit saja. Silakan konfirmasi ke admin via WhatsApp.",
  harga_warna: "Harga menyesuaikan kondisi dan kelengkapan unit. Untuk ketersediaan warna, silakan tanyakan ke admin via WhatsApp.",
  kategori_inter: "Unit tidak terdaftar resmi di Indonesia. Tersedia unit simlock, SIM tanam (eSIM), atau yang bisa jaringan, sesuai permintaan. Tidak ada kendala selain jaringan, karena itu harganya lebih murah. Harga Inter bisa lebih rendah dari marketplace.",
  kategori_beacukai: "Unit resmi yang sudah terdaftar di Direktorat Bea Cukai Indonesia. Jaringan all operator dan sinyal aman selamanya. Seluruh fungsi dipastikan normal, tanpa minus.",
  kategori_ibox: "Barang resmi iBox, keasliannya tidak perlu diragukan."
};
PRODUCTS.forEach(p => {
  if (!p.specs || !Object.keys(p.specs).length) p.specs = Object.assign({}, COMMON_SPECS);
});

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
