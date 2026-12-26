/* =====================================================================
   AKBAR – cart-store.js  (Tahap 6)
   Satu-satunya tempat yang mengelola keranjang. Dipakai oleh index.html
   (katalog + detail) dan cart.html.

   - Disimpan di LocalStorage, kunci "akbar:cart":
       [{ id, storage, color, dist, qty }]    (dist = id kategori distribusi)
     HANYA identitas varian + jumlah. Harga, nama, foto, dan stok SELALU dibaca
     ulang dari products.js, jadi tidak ada harga lama/fiktif yang tersimpan.
   - Satu baris = model + kapasitas + kategori + warna yang sama (digabung). Varian
     berbeda = baris berbeda.
   - Produk tanpa harga valid atau yang stoknya diketahui habis tidak bisa
     ditambahkan. Stok yang tidak diketahui (null/true) TIDAK diberi batas.
   - Batas jumlah hanya dari data nyata: `stockQty` (angka bulat, opsional) di
     varian atau produk. Tanpa `stockQty`, jumlah tidak dibatasi.
   - Data rusak di LocalStorage dibersihkan/diabaikan dengan aman.
   Urutan pemuatan: products.js -> cart-store.js -> app.js / cart.js
   ===================================================================== */
(function () {
  "use strict";

  const KEY = "akbar:cart", EVT = "akbar:cart-change";
  const HAS_DATA = typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const list = a => (Array.isArray(a) ? a : []);
  const norm = s => String(s == null ? "" : s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const validPrice = n => typeof n === "number" && isFinite(n) && n > 0;     // null / 0 / teks = belum ada harga
  const $ = (s, r = document) => r.querySelector(s);

  /* ---------- Kategori distribusi (daftar di products.js) ---------- */
  const DISTS = typeof DISTRIBUTIONS !== "undefined" ? DISTRIBUTIONS : [];
  const distOf = id => DISTS.find(d => d.id === id) || null;
  /* nilai per kategori: { inter: x, ... }; nilai tunggal berlaku untuk semua (dipakai stok) */
  const pick = (val, dist) => (val && typeof val === "object") ? val[dist] : val;
  const priceOf = (v, dist) => { if ((distOf(dist) || {}).askAdmin) return null; const n = v && v.price && typeof v.price === "object" ? v.price[dist] : null; return validPrice(n) ? n : null; };
  const pricesOf = v => DISTS.map(d => priceOf(v, d.id)).filter(n => n != null);

  const productOf = id => HAS_DATA ? PRODUCTS.find(p => p.id === id) || null : null;
  const seriesName = p => { const s = (typeof SERIES !== "undefined" ? SERIES : []).find(x => x.id === p.series); return s ? s.name : "iPhone"; };

  /* ---------- Notifikasi  ---------- */
  let toastTimer = null;
  function toast(msg, kind) {
    let el = $("#akbarToast");
    if (!el) {
      el = document.createElement("div");
      el.id = "akbarToast"; el.className = "toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.toggle("toast--warn", kind === "warn");
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 3400);
  }

  /* ---------- Penyimpanan (LocalStorage; cadangan di memori bila diblokir) ---------- */
  let mem = [], recovered = false;

  function load() {
    let raw;
    try { raw = localStorage.getItem(KEY); }
    catch (e) { return mem.slice(); }                       // storage diblokir: pakai memori
    if (raw == null) return [];
    try {
      const a = JSON.parse(raw);
      if (Array.isArray(a)) return a;
    } catch (e) { /* jatuh ke penanganan data rusak */ }
    recovered = true;                                       // JSON rusak / bukan array
    try { localStorage.removeItem(KEY); } catch (e) { /* abaikan */ }
    return [];
  }
  function save(items) {
    mem = items.map(i => ({ id: i.id, storage: i.storage, color: i.color, dist: i.dist, qty: i.qty }));
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* tetap jalan di memori */ }
  }

  /* ---------- Aturan produk ---------- */
  const variantsOf = p => list(p.variants).filter(v => v && typeof v === "object");
  const colorsOf = p => list(p.colors).filter(c => c && c.name);

  /* Stok kombinasi: { avail: true | false | null(tidak diketahui), max: angka | null } */
  function stockInfo(p, v, dist) {
    const own = v ? pick(v.stock, dist) : null, all = pick(p.stock, dist);
    const bool = typeof own === "boolean" ? own : (typeof all === "boolean" ? all : null);
    let qty = null;
    const ownQ = v ? pick(v.stockQty, dist) : null;
    const q = ownQ != null ? ownQ : pick(p.stockQty, dist);
    if (typeof q === "number" && isFinite(q)) qty = Math.max(0, Math.floor(q));   // negatif dianggap 0
    if (bool === false || qty === 0) return { avail: false, max: null };
    return { avail: bool === true || qty != null ? true : null, max: qty };
  }

  /* Ringkasan stok produk (atau satu kapasitas `only`) dari semua kategori.
     { avail: true | false | null(belum diisi), qty: jumlah unit | null } */
  function stockSummary(p, only) {
    const vs = only ? [only] : (variantsOf(p).length ? variantsOf(p) : [null]);
    const all = [];
    vs.forEach(v => DISTS.forEach(d => all.push({ v, d: d.id, s: stockInfo(p, v, d.id) })));
    if (all.length && all.every(x => x.s.avail === false)) return { avail: false, qty: 0 };
    if (!all.some(x => x.s.avail === true)) return { avail: null, qty: null };
    const open = all.filter(x => x.s.avail !== false);
    let qty = null;
    if (open.every(x => x.s.max != null)) {
      /* satu angka untuk seluruh produk tidak boleh dijumlahkan berulang */
      const perVariant = vs.some(v => v && v.stockQty != null);
      if (!perVariant && typeof p.stockQty === "number") qty = open[0].s.max;
      else {
        const seen = new Map();
        open.forEach(x => {
          const own = x.v && x.v.stockQty != null ? x.v.stockQty : p.stockQty;
          seen.set(vs.indexOf(x.v) + (own && typeof own === "object" ? "|" + x.d : ""), x.s.max);
        });
        qty = Array.from(seen.values()).reduce((a, b) => a + b, 0);
      }
    }
    return { avail: true, qty };
  }
  function stockHtml(s) {
    if (s.avail === false) return '<span class="stockpill stockpill--out">Stok Tidak Tersedia</span>';
    if (s.avail !== true) return '<span class="stockpill stockpill--na">Stok: tanyakan admin</span>';
    return '<span class="stockpill stockpill--in">Stok Tersedia</span>' +
      (s.qty != null && s.qty > 0 ? `<span class="stockqty">Tersisa ${s.qty} unit</span>` : "");
  }

  /* Memeriksa satu pilihan (produk + kapasitas + warna + kategori). */
  function evaluate(p, storage, color, dist) {
    if (!p) return { ok: false, reason: "unknown" };
    const vs = variantsOf(p), cs = colorsOf(p);
    if (!vs.length) return { ok: false, reason: "price" };
    let v = null;
    if (storage != null && storage !== "") v = vs.find(x => String(x.storage || "") === String(storage)) || null;
    else if (vs.length === 1) v = vs[0];
    if (!v) return { ok: false, reason: "variant" };
    let c = null;
    if (cs.length) {
      c = color ? cs.find(x => norm(x.name) === norm(color)) || null : (cs.length === 1 ? cs[0] : null);
      if (!c) return { ok: false, reason: "variant" };
    }
    if (!distOf(dist)) return { ok: false, reason: "dist", variant: v, color: c };
    const st = stockInfo(p, v, dist);
    if (st.avail === false) return { ok: false, reason: "stock", variant: v, color: c, stock: st };
    if (priceOf(v, dist) == null) return { ok: false, reason: "price", variant: v, color: c, stock: st };
    return { ok: true, variant: v, color: c, stock: st, price: priceOf(v, dist) };
  }

  const lineKey = (id, storage, color, dist) => [id, storage || "", norm(color), dist || ""].join("|");

  /* ---------- Membersihkan data dari LocalStorage ---------- */
  function clean(raw) {
    const map = new Map(), out = [];
    list(raw).forEach(it => {
      if (!it || typeof it !== "object") return;
      const p = typeof it.id === "string" ? productOf(it.id) : null;
      if (!p) return;                                                   // produk sudah tidak ada
      const vs = variantsOf(p), cs = colorsOf(p);
      let storage = "", color = "";
      if (vs.length) {
        const v = vs.find(x => String(x.storage || "") === String(it.storage == null ? "" : it.storage));
        if (!v) return;                                                 // kapasitas tidak dikenal
        storage = String(v.storage || "");
      } else if (it.storage) return;
      if (cs.length) {
        const c = cs.find(x => norm(x.name) === norm(it.color));
        if (!c) return;                                                 // warna tidak dikenal
        color = String(c.name);
      } else if (it.color) return;
      const dist = it.dist;
      if (!distOf(dist)) return;                                        // kategori tidak ada/tidak dikenal
      let q = typeof it.qty === "string" && it.qty.trim() !== "" ? Number(it.qty) : it.qty;
      if (typeof q !== "number" || !isFinite(q)) return;
      q = Math.floor(q);
      if (q < 1 || !Number.isSafeInteger(q)) return;                    // nol, negatif, atau tidak masuk akal
      const k = lineKey(p.id, storage, color, dist);
      if (map.has(k)) { map.get(k).qty += q; return; }                  // gabungkan duplikat
      const row = { id: p.id, storage, color, dist, qty: q };
      map.set(k, row); out.push(row);
    });
    out.forEach(r => {                                                  // batas stok hanya bila datanya ada
      const e = evaluate(productOf(r.id), r.storage, r.color, r.dist);
      if (e.stock && e.stock.max != null && r.qty > e.stock.max) r.qty = Math.max(1, e.stock.max);
      if (!Number.isSafeInteger(r.qty)) r.qty = 1;
    });
    return out;
  }

  const sameRows = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  /* Baris bersih (disimpan ulang bila ada yang dibuang/diperbaiki) */
  function rows() {
    const raw = load(), cleaned = clean(raw);
    const rawNorm = list(raw).map(i => (i && typeof i === "object") ? { id: i.id, storage: i.storage, color: i.color, dist: i.dist, qty: i.qty } : i);
    if (!sameRows(cleaned, rawNorm)) save(cleaned); else mem = cleaned.slice();
    return cleaned;
  }

  /* ---------- Baris lengkap untuk tampilan ---------- */
  function decorate(r) {
    const p = productOf(r.id), vs = variantsOf(p), cs = colorsOf(p);
    const v = vs.find(x => String(x.storage || "") === r.storage) || null;
    const c = cs.find(x => norm(x.name) === norm(r.color)) || null;
    const st = stockInfo(p, v, r.dist);
    const price = priceOf(v, r.dist);
    const reason = price == null ? "price" : st.avail === false ? "stock" : null;
    const gallery = list(p.gallery);
    return {
      key: lineKey(r.id, r.storage, r.color, r.dist), id: r.id, storage: r.storage, color: r.color, dist: r.dist, distName: distOf(r.dist).name, qty: r.qty,
      product: p, name: p.name, series: seriesName(p), colorObj: c,
      image: (c && c.image) || p.image || gallery[0] || null,
      unit: price,                                         // null = harga tidak valid (BUKAN 0)
      note: price != null && v.note ? v.note : "",           // catatan daftar harga; tidak masuk total
      subtotal: reason ? null : price * r.qty,
      stock: st, max: st.max, available: !reason, reason
    };
  }

  const get = () => rows().map(decorate);
  const count = () => rows().reduce((n, r) => n + r.qty, 0);
  const qtyOf = (id, storage, color, dist) => { const k = lineKey(id, storage, color, dist), l = rows().find(r => lineKey(r.id, r.storage, r.color, r.dist) === k); return l ? l.qty : 0; };

  function totals(lines) {
    const L = lines || get();
    const ok = L.filter(l => l.available);
    return {
      sum: ok.reduce((s, l) => s + l.subtotal, 0),
      counted: ok.length,                                   // baris yang ikut dihitung
      uncounted: L.length - ok.length,                      // baris tanpa harga valid / stok habis
      items: L.reduce((n, l) => n + l.qty, 0),
      lines: L.length
    };
  }

  /* ---------- Operasi ---------- */
  function emit() {
    sync();
    window.dispatchEvent(new CustomEvent(EVT, { detail: { count: count() } }));
  }

  /* add(id, { storage, color, dist, qty }) -> { ok, reason?, qty?, line? }
     reason: unknown | variant | dist | price | stock | qty | limit */
  function add(id, opt) {
    opt = opt || {};
    const p = productOf(id);
    if (!p) return { ok: false, reason: "unknown" };
    const n = opt.qty == null ? 1 : opt.qty;
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 1) return { ok: false, reason: "qty" };
    const e = evaluate(p, opt.storage, opt.color, opt.dist);
    if (!e.ok) return { ok: false, reason: e.reason };
    const storage = String(e.variant.storage || ""), color = e.color ? String(e.color.name) : "";
    const dist = opt.dist, items = rows(), k = lineKey(p.id, storage, color, dist);
    const row = items.find(r => lineKey(r.id, r.storage, r.color, r.dist) === k);
    const next = (row ? row.qty : 0) + n;
    if (e.stock.max != null && next > e.stock.max) return { ok: false, reason: "limit", max: e.stock.max };
    if (row) row.qty = next; else items.push({ id: p.id, storage, color, dist, qty: next });
    save(items); emit();
    return { ok: true, qty: next, line: decorate({ id: p.id, storage, color, dist, qty: next }) };
  }

  function setQty(key, n) {
    if (typeof n !== "number" || !Number.isSafeInteger(n) || n < 1) return { ok: false, reason: "qty" };
    const items = rows(), row = items.find(r => lineKey(r.id, r.storage, r.color, r.dist) === key);
    if (!row) return { ok: false, reason: "missing" };
    const e = evaluate(productOf(row.id), row.storage, row.color, row.dist);
    if (e.stock && e.stock.max != null && n > e.stock.max) return { ok: false, reason: "limit", max: e.stock.max };
    if (row.qty === n) return { ok: true, qty: n };
    row.qty = n; save(items); emit();
    return { ok: true, qty: n };
  }
  function inc(key) { const l = get().find(x => x.key === key); return l ? setQty(key, l.qty + 1) : { ok: false, reason: "missing" }; }
  function dec(key) {                                       // tidak pernah menjadi 0: gunakan remove() untuk menghapus
    const l = get().find(x => x.key === key);
    if (!l) return { ok: false, reason: "missing" };
    return l.qty <= 1 ? { ok: false, reason: "min" } : setQty(key, l.qty - 1);
  }
  function remove(key) {
    const items = rows(), i = items.findIndex(r => lineKey(r.id, r.storage, r.color, r.dist) === key);
    if (i < 0) return false;
    items.splice(i, 1); save(items); emit();
    return true;
  }
  function clear() { if (!rows().length) return false; save([]); emit(); return true; }

  /* Untuk Tahap 7 (checkout WhatsApp): hanya baris valid, dengan data terbaru dari products.js */
  const checkoutLines = () => get().filter(l => l.available);

  /* ---------- Teks ---------- */
  const label = l => [l.name, l.storage, l.distName, l.color].filter(Boolean).join(" · ");
  function explain(res, p) {
    const nm = p ? p.name : "Produk";
    switch (res && res.reason) {
      case "variant": return `Pilih kapasitas dan warna ${nm} terlebih dahulu.`;
      case "dist":    return `Pilih kategori ${DISTS.map(d => d.name).join(", ")} terlebih dahulu.`;
      case "price":   return `${nm} belum memiliki harga, sehingga belum bisa dimasukkan ke keranjang.`;
      case "stock":   return `${nm} sedang tidak tersedia (stok habis).`;
      case "limit":   return `Jumlah ${nm} di keranjang sudah mencapai stok yang tersedia (${res.max}).`;
      case "qty":     return "Jumlah harus berupa bilangan bulat minimal 1.";
      default:        return "Produk tidak dapat ditambahkan ke keranjang.";
    }
  }
  function addAndNotify(id, opt) {
    const p = productOf(id), res = add(id, opt);
    if (res.ok) toast(`${label(res.line)} ditambahkan ke keranjang.`);
    else toast(explain(res, p), "warn");
    return res;
  }

  /* ---------- Tombol di kartu produk (dipakai app.js) ---------- */
  /* Kartu produk: kategori wajib dipilih di halaman detail. Status: stock | choose */
  function cardState(p) {
    return stockSummary(p).avail === false ? "stock" : "choose";
  }
  function cardButton(p) {
    const wa = String(STORE.checkoutWhatsapp || "").replace(/\D/g, "");
    if (cardState(p) === "stock" || !wa) return '<button type="button" class="btn btn--sm btn-cart" disabled aria-disabled="true">Tidak Tersedia</button>';
    const text = `Halo ${STORE.name}, saya ingin memesan ${p.name}.`;
    return `<a class="btn btn--sm btn-cart" href="https://wa.me/${wa}?text=${esc(encodeURIComponent(text))}" target="_blank" rel="noopener" aria-label="Pesan ${esc(p.name)} lewat WhatsApp">Pesan via WhatsApp</a>`;
  }

  /* ---------- Sinkronisasi tampilan (badge di header) ---------- */
  function sync() {
    const n = count();
    document.querySelectorAll("[data-cart-count]").forEach(el => { el.textContent = n > 99 ? "99+" : String(n); el.hidden = !n; });
    document.querySelectorAll("[data-cart-link]").forEach(a => a.setAttribute("aria-label", n ? `Keranjang (${n} produk)` : "Keranjang"));
  }

  /* ---------- Dua admin WhatsApp ----------
     Semua tautan wa.me di halaman membuka pilihan admin; isi pesannya tetap dibawa. */
  const ADMINS = [
    { name: "Admin Hape Temen", wa: "6285778154908", label: "0857-7815-4908", consult: true }
  ];
  let waFrom = null;
  function closeAdmins() {
    const el = $("#waPick");
    if (!el) return;
    el.remove();
    if (waFrom && waFrom.focus) waFrom.focus({ preventScroll: true });
  }
  const adminUrl = href => "https://wa.me/" + ADMINS[0].wa + (href.indexOf("?") < 0 ? "" : href.slice(href.indexOf("?")));
  function chooseAdmin(href) {
    const l = document.createElement("a");
    l.href = adminUrl(href); l.target = "_blank"; l.rel = "noopener"; l.setAttribute("data-wa-direct", "");
    document.body.appendChild(l); l.click(); l.remove();
  }
  document.addEventListener("click", e => {
    if (e.target.id === "waPick" || e.target.closest(".wapick__close")) return closeAdmins();
    const cb = e.target.closest("a[data-consult]");
    if (cb) { e.preventDefault(); waFrom = cb; openConsult(); return; }
    const a = e.target.closest('a[href^="https://wa.me/"]');
    if (!a) return;
    if (a.hasAttribute("data-wa-direct")) { setTimeout(closeAdmins, 0); return; }
    a.setAttribute("href", adminUrl(a.getAttribute("href")));
  });
  document.addEventListener("keydown", e => { if (e.key !== "Escape") return; if ($("#waPick")) closeAdmins(); else { closeConsult(); closeRequest(); } });

  /* ---------- Formulir konsultasi ----------
     Hanya untuk Admin konsultasi (ADMINS[].consult): saat namanya diklik di footer Kontak
     atau kartu "Konsultasi" di Layanan (lewat window.desKonsultasi.open).
     Tombol Admin di Katalog/detail produk tidak berubah: tetap memakai pemilih admin biasa. */
  const CONSULT_CLOSING = "Terima kasih telah menghubungi Hape Temen! Pastikan informasi yang kamu isi sudah sesuai. Tim kami siap membantu melalui WhatsApp.";
  const COLORS = ["Hitam", "Putih", "Silver", "Gold", "Biru", "Hijau", "Pink", "Kuning", "Ungu", "Merah", "Orange", "Natural Titanium", "Desert Titanium", "Black Titanium", "White Titanium", "Blue Titanium", "Graphite", "Lainnya"];
  const CONSULT = {
    iphone: { title: "Konsultasi iPhone", fields: [
      { k: "Merk & Tipe", t: "text", ph: "Contoh: iPhone 13" },
      { k: "Warna", t: "select", ph: "Pilih Warna", o: COLORS },
      { k: "Region", t: "select", ph: "Pilih Region", o: ["Inter", "Bea Cukai", "iBox"] },
      { k: "Storage (GB)", t: "select", ph: "Pilih Storage", o: ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB (1024 GB)", "2 TB (2048 GB)"] },
      { k: "Kelengkapan", t: "text", ph: "Contoh: Box, Kabel, dll" },
      { k: "Riwayat Servis", t: "text", ph: "Contoh: Pernah ganti layar" },
      { k: "Battery Health (%)", t: "number", min: 1, max: 100, mode: "numeric", ph: "Contoh: 95%" },
      { k: "Garansi", t: "select", ph: "Pilih Garansi", o: ["Garansi Resmi Apple/iBox Aktif", "Garansi Toko", "Garansi Habis", "Tidak Ada Garansi"] },
      { k: "Kondisi Body", t: "select", ph: "Pilih Kondisi", o: ["Like New (tanpa minus)", "Good (1-2 minus di fisik)", "Fair (lebih dari 2 minus di fisik)"] },
      { k: "Minus (jika ada)", t: "text", opt: true, ph: "Contoh: Lecet di bagian samping" }
    ] },
    repair: { title: "Konsultasi Repair", fields: [
      { k: "Tipe iPhone", t: "text", ph: "Contoh: iPhone 12 Pro" },
      { k: "Kendala", t: "area", ph: "Contoh: Layar sering berkedip" },
      { k: "Kerusakan", t: "area", ph: "Contoh: Layar retak setelah jatuh" },
      { k: "Pernah diperbaiki sebelumnya?", t: "radio", o: ["Ya", "Tidak"] }
    ] },
    cod: { title: "Konsultasi COD", fields: [
      { k: "Lokasi", t: "text", ph: "Contoh: BSD, Tangerang" },
      { k: "Posisi Customer", t: "radio", o: ["Pembeli", "Penjual", "Konsultasi Repair"] },
      { k: "Metode", t: "radio", o: ["Diantar", "Dijemput", "COD"] }
    ] }
  };
  const JUAL = { title: "Detail iPhone kamu", fields: [
    ...CONSULT.iphone.fields,
    { k: "Lokasi Anda", t: "text", ph: "Contoh: BSD, Tangerang" },
    { k: "Nomor WhatsApp", t: "tel", ph: "Contoh: 0812xxxxxxxx" }
  ] };
  const consultAdmin = () => ADMINS.find(a => a.consult);
  function closeConsult() {
    const el = $("#konsul");
    if (!el) return;
    el.remove();
    document.body.style.overflow = "";
    if (waFrom && waFrom.focus) waFrom.focus({ preventScroll: true });
  }
  function consultField(f, i) {
    const id = "kf" + i, req = f.opt ? "" : " required";
    const label = `<label${f.t === "radio" ? ` id="${id}l"` : ` for="${id}"`}>${esc(f.k)}${f.opt ? ' <small>(opsional)</small>' : ""}</label>`;
    const ph = f.ph ? ` placeholder="${esc(f.ph)}"` : "";
    let input;
    if (f.t === "radio") input = `<div class="konsul__radios" role="radiogroup" aria-labelledby="${id}l">${f.o.map((o, j) => `<label class="konsul__radio"><input type="radio" name="${id}" value="${esc(o)}"${j === 0 ? req : ""}><span>${esc(o)}</span></label>`).join("")}</div>`;
    else if (f.t === "select") input = `<select id="${id}" name="${id}"${req}><option value="">${esc(f.ph || "Pilih")}</option>${f.o.map(o => `<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`;
    else if (f.t === "area") input = `<textarea id="${id}" name="${id}" rows="2"${ph}${req}></textarea>`;
    else if (f.t === "number") input = `<input id="${id}" name="${id}" type="number" inputmode="${f.mode || "numeric"}" min="${f.min}"${f.max ? ` max="${f.max}"` : ""}${ph}${req}>`;
    else if (f.t === "tel") input = `<input id="${id}" name="${id}" type="tel" inputmode="tel" autocomplete="tel"${ph}${req}>`;
    else input = `<input id="${id}" name="${id}" type="text" autocomplete="off"${ph}${req}>`;
    return `<div class="konsul__field${f.t === "radio" ? " konsul__field--radio" : ""}">${label}${input}</div>`;
  }
  function consultForm(el, type) {
    const c = type === "jual" ? JUAL : CONSULT[type], adm = consultAdmin();
    const holder = el.querySelector(".konsul__body");
    holder.innerHTML = `<h3 class="konsul__h">${esc(c.title)}</h3>
      <form class="konsul__form" id="konsulForm" novalidate>
        ${c.fields.map(consultField).join("")}
        <p class="konsul__err" id="konsulErr" role="alert" hidden></p>
        <button type="submit" class="konsul__send">${type === "jual" ? "Kirim ke WhatsApp" : "Kirim Konsultasi"}</button>
        <p class="konsul__thanks">${esc(CONSULT_CLOSING)}</p>
      </form>`;
    const form = holder.querySelector("#konsulForm");
    form.addEventListener("submit", ev => {
      ev.preventDefault();
      const lines = [], bad = [];
      c.fields.forEach((f, i) => {
        const id = "kf" + i;
        let v = "";
        if (f.t === "radio") { const r = form.querySelector(`input[name="${id}"]:checked`); v = r ? r.value : ""; }
        else {
          const inp = form.querySelector("#" + id);
          v = inp.value.trim();
          if (v && f.t === "number") {
            const n = Number(v);
            if (!(n >= f.min) || (f.max && n > f.max)) v = "";
          }
        }
        if (f.t === "tel" && !/^\d{9,15}$/.test(v.replace(/[\s+-]/g, ""))) v = "";
        if (!v && !f.opt) bad.push(f.k);
        lines.push(`${f.k}: ${v || "-"}`);
      });
      const err = form.querySelector("#konsulErr");
      if (bad.length) {
        err.textContent = "Mohon lengkapi dengan benar: " + bad.join(", ") + ".";
        err.hidden = false; err.scrollIntoView({ block: "nearest" });
        return;
      }
      const text = `Halo ${adm.name}, saya ingin ${type === "jual" ? "menjual iPhone saya" : c.title}.\n\n` + lines.join("\n");
      const link = document.createElement("a");
      link.href = `https://wa.me/${adm.wa}?text=${encodeURIComponent(text)}`;
      link.target = "_blank"; link.rel = "noopener"; link.hidden = true; link.setAttribute("data-wa-direct", "");
      document.body.appendChild(link); link.click(); link.remove();
      closeConsult();
    });
  }
  function openConsult() {
    closeConsult();
    const el = document.createElement("div");
    el.id = "konsul"; el.className = "konsul";
    el.innerHTML = `<div class="konsul__box" role="dialog" aria-modal="true" aria-labelledby="konsulTitle">
      <button type="button" class="konsul__x" aria-label="Tutup formulir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 id="konsulTitle">Formulir Konsultasi</h2>
      <p class="konsul__sub">Pilih jenis konsultasi yang kamu butuhkan:</p>
      <div class="konsul__types" role="radiogroup" aria-labelledby="konsulTitle">
        ${Object.keys(CONSULT).map((k, i) => `<label class="konsul__type"><input type="radio" name="ktype" value="${k}"${i === 0 ? " checked" : ""}><span>${esc(CONSULT[k].title)}</span></label>`).join("")}
      </div>
      <div class="konsul__body"></div></div>`;
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
    el.addEventListener("click", e => {
      if (e.target === el || e.target.closest(".konsul__x")) closeConsult();
    });
    el.addEventListener("change", e => {
      if (e.target.name === "ktype") consultForm(el, e.target.value);
    });
    consultForm(el, "iphone");
    const first = el.querySelector(".konsul__type input:checked"); if (first) first.focus({ preventScroll: true });
  }
  function openJual() {
    closeConsult();
    const el = document.createElement("div");
    el.id = "konsul"; el.className = "konsul";
    el.innerHTML = `<div class="konsul__box" role="dialog" aria-modal="true" aria-labelledby="konsulTitle">
      <button type="button" class="konsul__x" aria-label="Tutup formulir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 id="konsulTitle">Formulir Jual iPhone</h2>
      <p class="konsul__sub">Isi data berikut, lalu kirim ke admin lewat WhatsApp.</p>
      <div class="konsul__body"></div></div>`;
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
    el.addEventListener("click", e => { if (e.target === el || e.target.closest(".konsul__x")) closeConsult(); });
    consultForm(el, "jual");
    el.querySelector(".konsul__x").focus({ preventScroll: true });
  }
  /* Tombol Jual dan tautan footer: data-ft="jual|beli|konsul|cod" */
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-ft]");
    if (!b) return;
    e.preventDefault(); waFrom = b;
    const k = b.dataset.ft;
    if (k === "jual") return openJual();
    if (k === "beli") return openRequest();
    openConsult();
    if (k === "cod") { const r = $('#konsul input[value="cod"]'); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
  });
  /* Dipakai tombol konsultasi lain (mis. kartu "Konsultasi" di Layanan) */
  window.desKonsultasi = { open: from => { waFrom = from || null; openConsult(); } };
  /* ---------- Formulir "Custom iPhone Request" ----------
     Dibuka tombol "Ajukan Permintaan iPhone" (window.desRequest.open).
     Setelah diisi, data dikirim ke WhatsApp admin konsultasi. */
  const BEBAS = "Bebas / Rekomendasi Admin", BEBAS2 = "Bebas / Tidak Diprioritaskan", LAIN = "Lainnya (tulis sendiri)";
  const GB = n => n >= 1024 ? (n / 1024) + " TB" : n + " GB";
  /* Warna resmi Apple per model (pilihan Warna & Storage menyesuaikan model yang dipilih) */
  const W = {
    i11:  ["Black", "White", "Green", "Yellow", "Purple", "(PRODUCT)RED"],
    i11p: ["Midnight Green", "Space Gray", "Silver", "Gold"],
    i12:  ["Black", "White", "(PRODUCT)RED", "Green", "Blue", "Purple"],
    i12p: ["Silver", "Graphite", "Gold", "Pacific Blue"],
    i13:  ["Pink", "Blue", "Midnight", "Starlight", "(PRODUCT)RED", "Green"],
    i13p: ["Graphite", "Gold", "Silver", "Sierra Blue", "Alpine Green"],
    i14:  ["Blue", "Purple", "Midnight", "Starlight", "(PRODUCT)RED", "Yellow"],
    i14p: ["Space Black", "Silver", "Gold", "Deep Purple"],
    i15:  ["Black", "Blue", "Green", "Yellow", "Pink"],
    i15p: ["Black Titanium", "White Titanium", "Blue Titanium", "Natural Titanium"],
    i16:  ["Black", "White", "Pink", "Teal", "Ultramarine"],
    i16p: ["Black Titanium", "White Titanium", "Natural Titanium", "Desert Titanium"],
    i16e: ["Black", "White"],
    i17:  ["Black", "White", "Mist Blue", "Sage", "Lavender"],
    i17p: ["Silver", "Cosmic Orange", "Deep Blue"],
    air:  ["Space Black", "Cloud White", "Light Gold", "Sky Blue"]
  };
  /* [nama, warna, kapasitas (GB)] */
  const MODELS = [
    ["iPhone 11", W.i11, [64, 128, 256]], ["iPhone 11 Pro", W.i11p, [64, 256, 512]], ["iPhone 11 Pro Max", W.i11p, [64, 256, 512]],
    ["iPhone 12 mini", W.i12, [64, 128, 256]], ["iPhone 12", W.i12, [64, 128, 256]], ["iPhone 12 Pro", W.i12p, [128, 256, 512]], ["iPhone 12 Pro Max", W.i12p, [128, 256, 512]],
    ["iPhone 13 mini", W.i13, [128, 256, 512]], ["iPhone 13", W.i13, [128, 256, 512]], ["iPhone 13 Pro", W.i13p, [128, 256, 512, 1024]], ["iPhone 13 Pro Max", W.i13p, [128, 256, 512, 1024]],
    ["iPhone 14", W.i14, [128, 256, 512]], ["iPhone 14 Plus", W.i14, [128, 256, 512]], ["iPhone 14 Pro", W.i14p, [128, 256, 512, 1024]], ["iPhone 14 Pro Max", W.i14p, [128, 256, 512, 1024]],
    ["iPhone 15", W.i15, [128, 256, 512]], ["iPhone 15 Plus", W.i15, [128, 256, 512]], ["iPhone 15 Pro", W.i15p, [128, 256, 512, 1024]], ["iPhone 15 Pro Max", W.i15p, [256, 512, 1024]],
    ["iPhone 16e", W.i16e, [128, 256, 512]], ["iPhone 16", W.i16, [128, 256, 512]], ["iPhone 16 Plus", W.i16, [128, 256, 512]], ["iPhone 16 Pro", W.i16p, [128, 256, 512, 1024]], ["iPhone 16 Pro Max", W.i16p, [256, 512, 1024]],
    ["iPhone 17", W.i17, [256, 512]], ["iPhone Air", W.air, [256, 512, 1024]], ["iPhone 17 Pro", W.i17p, [256, 512, 1024]], ["iPhone 17 Pro Max", W.i17p, [256, 512, 1024, 2048]]
  ];
  const ALL_STORAGE = [64, 128, 256, 512, 1024, 2048].map(GB);

  /* t: text | model | select | area. dyn: daftar pilihan mengikuti model */
  const REQUEST_FIELDS = [
    { k: "Budget", t: "text", ph: "Contoh: Rp1.000.000 – Rp3.000.000" },
    { k: "Merek & Tipe", t: "model", ph: "Pilih Tipe iPhone" },
    { k: "Warna", t: "select", ph: "Pilih Warna", dyn: "color" },
    { k: "Region / Distribusi Unit", t: "select", ph: "Pilih Region", o: ["Inter (Internasional)", "iBox (Resmi Indonesia)", "Bea Cukai (Unit dengan registrasi IMEI melalui Bea Cukai)", BEBAS2] },
    { k: "Kapasitas Penyimpanan", t: "select", ph: "Pilih Storage", dyn: "storage" },
    { k: "Kelengkapan Unit", t: "select", ph: "Pilih Kelengkapan", o: ["Fullset (Unit, Box, dan kelengkapan bawaan)", "Unit Only (Unit saja)", BEBAS2] },
    { k: "Battery Health", t: "select", ph: "Pilih Battery Health", o: ["75–79%", "80–84%", "85–94%", "95–100%", BEBAS2] },
    { k: "Kondisi Fisik", t: "select", ph: "Pilih Kondisi Fisik", o: ["Like New — Tidak ada minus fisik.", "Good — Terdapat 1–2 minus ringan pada fisik.", "Fair — Terdapat lebih dari 2 minus fisik.", BEBAS] },
    { k: "Kondisi Fungsi", t: "select", ph: "Pilih Kondisi Fungsi", o: ["Normal Semua — Seluruh fungsi perangkat berjalan normal.", "Boleh Ada Minus — Bersedia menerima unit dengan kekurangan fungsi tertentu, setelah mendapatkan informasi dan persetujuan dari admin.", "Bebas / Konsultasi Admin"] },
    { k: "Catatan Tambahan", t: "area", opt: true, ph: "Tambahkan informasi lainnya di sini…" }
  ];
  const optHtml = o => `<option value="${esc(o)}">${esc(o)}</option>`;

  function closeRequest() {
    const el = $("#reqModal");
    if (!el) return;
    el.remove();
    document.body.style.overflow = "";
    if (waFrom && waFrom.focus) waFrom.focus({ preventScroll: true });
  }
  function requestField(f, i) {
    const id = "rf" + i, num = String(i + 1).padStart(2, "0");
    const sel = body => `<select id="${id}" name="${id}" required><option value="">${esc(f.ph)}</option>${body}</select>`;
    let input;
    if (f.t === "model") input = sel(MODELS.map(m => optHtml(m[0])).join("") + optHtml(LAIN)) +
      `<input id="${id}x" type="text" autocomplete="off" placeholder="Contoh: Apple iPhone 13 Pro Max" aria-label="Tuliskan model iPhone yang kamu inginkan" hidden>`;
    else if (f.t === "select") input = sel((f.o || []).map(optHtml).join(""));
    else if (f.t === "area") input = `<textarea id="${id}" name="${id}" rows="3" placeholder="${esc(f.ph)}"></textarea>`;
    else input = `<input id="${id}" name="${id}" type="text" autocomplete="off" placeholder="${esc(f.ph)}" required>`;
    return `<div class="req__field"><span class="req__num" aria-hidden="true">${num}.</span>
      <div class="req__main"><label for="${id}">${esc(f.k)}${f.opt ? ' <small>(Opsional)</small>' : ""}</label>${input}</div></div>`;
  }
  function openRequest() {
    closeRequest();
    const el = document.createElement("div");
    el.id = "reqModal"; el.className = "konsul konsul--center";
    el.innerHTML = `<div class="konsul__box req__box" role="dialog" aria-modal="true" aria-labelledby="reqTitle">
      <button type="button" class="konsul__x" aria-label="Tutup formulir"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 id="reqTitle">Custom iPhone Request</h2>
      <p class="req__lead">Temukan iPhone yang sesuai dengan kebutuhan dan budget kamu.</p>
      <p class="req__lead req__lead--soft">Isi formulir berikut untuk membantu kami mencarikan unit iPhone sesuai preferensimu.</p>
      <form class="req__form" id="reqForm" novalidate>
        ${REQUEST_FIELDS.map(requestField).join("")}
        <p class="konsul__err" id="reqErr" role="alert" hidden></p>
        <button type="submit" class="konsul__send">Kirim Permintaan</button>
        <div class="req__info"><p><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>Setelah formulir dikirim, admin Hape Temen akan menghubungi kamu untuk mendiskusikan ketersediaan unit, kesesuaian spesifikasi, dan penawaran harga.</p>
        <p><em>Setiap permintaan akan disesuaikan dengan ketersediaan unit di pasaran.</em></p></div>
        <div class="req__brand"><strong>Hape Temen</strong><span>Urusan iPhone, Sama Temen Aja.</span></div>
      </form></div>`;
    document.body.appendChild(el);
    document.body.style.overflow = "hidden";
    /* Hanya tombol X yang menutup (ketuk di luar kotak tidak menghapus isian) */
    el.addEventListener("click", e => { if (e.target.closest(".konsul__x")) closeRequest(); });

    const form = el.querySelector("#reqForm");
    const fld = i => form.querySelector("#rf" + i);
    const idx = dyn => REQUEST_FIELDS.findIndex(f => f.dyn === dyn);
    const fill = (sel, ph, opts) => {
      const keep = sel.value;
      sel.innerHTML = `<option value="">${esc(ph)}</option>` + opts.map(optHtml).join("");
      if (opts.indexOf(keep) >= 0) sel.value = keep;
    };

    /* Warna & kapasitas mengikuti model yang dipilih */
    function syncModel() {
      const sel = fld(1), other = form.querySelector("#rf1x");
      const m = MODELS.find(x => x[0] === sel.value);
      other.hidden = sel.value !== LAIN;
      const cf = REQUEST_FIELDS[idx("color")], sf = REQUEST_FIELDS[idx("storage")];
      if (m) {
        fill(fld(idx("color")), cf.ph, m[1].concat(BEBAS));
        fill(fld(idx("storage")), sf.ph, m[2].map(GB).concat(BEBAS));
      } else if (sel.value === LAIN) {
        fill(fld(idx("color")), cf.ph, ["Warna tertentu (tulis di Catatan Tambahan)", BEBAS]);
        fill(fld(idx("storage")), sf.ph, ALL_STORAGE.concat(BEBAS));
      } else {
        fill(fld(idx("color")), "Pilih tipe iPhone dulu", [BEBAS]);
        fill(fld(idx("storage")), sf.ph, ALL_STORAGE.concat(BEBAS));
      }
      if (sel.value === LAIN) other.focus({ preventScroll: true });
    }
    fld(1).addEventListener("change", syncModel);
    syncModel();

    const clearBad = e => e.target.classList.remove("is-bad");
    form.addEventListener("input", clearBad);
    form.addEventListener("change", clearBad);

    form.addEventListener("submit", ev => {
      ev.preventDefault();
      const lines = [], bad = [];
      form.querySelectorAll(".is-bad").forEach(x => x.classList.remove("is-bad"));
      REQUEST_FIELDS.forEach((f, i) => {
        let box = fld(i), v = box.value.trim();
        if (f.t === "model" && v === LAIN) { box = form.querySelector("#rf1x"); v = box.value.trim(); }
        if (!f.opt && (!v || (i === 0 && !/\d/.test(v)))) { bad.push({ k: f.k, box }); box.classList.add("is-bad"); }
        lines.push(`${String(i + 1).padStart(2, "0")}. ${f.k}: ${v || "-"}`);
      });
      const err = form.querySelector("#reqErr");
      if (bad.length) {
        err.textContent = "Mohon lengkapi: " + bad.map(b => b.k).join(", ") + ".";
        err.hidden = false;
        bad[0].box.scrollIntoView({ block: "center", behavior: "smooth" });
        bad[0].box.focus({ preventScroll: true });
        return;
      }
      err.hidden = true;
      const text = "Halo Admin Hape Temen, saya ingin mengajukan Custom iPhone Request.\n\n" + lines.join("\n");
      // Pilih Admin 1 / Admin 2; formulir ditutup setelah salah satu dipilih
      chooseAdmin("https://wa.me/?text=" + encodeURIComponent(text));
    });
    document.addEventListener("click", function onPick(e) {
      if (!document.getElementById("reqModal")) return document.removeEventListener("click", onPick);
      if (e.target.closest(".wapick__btn")) setTimeout(closeRequest, 0);
    });
    const first = fld(0); if (first) first.focus({ preventScroll: true });
  }
  window.desRequest = { open: from => { waFrom = from || null; openRequest(); } };


  /* ---------- Kontak di footer (dipakai semua halaman) ---------- */
  function contactHtml() {
    if (typeof STORE === "undefined") return "";
    const c = STORE.contact || {}, out = [];
    const ext = (url, text) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(text)}</a>`;
    ADMINS.forEach(a => out.push(`<a href="https://wa.me/${a.wa}" target="_blank" rel="noopener" data-wa-direct${a.consult ? " data-consult" : ""}>WhatsApp ${a.name}: ${a.label}</a>`));
    [["instagram", "Instagram"], ["tiktok", "TikTok"]].forEach(([k, name]) => {
      if (/^https:\/\//i.test(c[k] || "")) out.push(ext(c[k], name));
    });
    if (c.address) {
      const m = /^https:\/\//i.test(c.maps || "") ? c.maps : "";
      out.push(m ? ext(m, "Alamat: " + c.address) : `<p>Alamat: ${esc(c.address)}</p>`);
    }
    if (c.email) out.push(`<a href="mailto:${esc(c.email)}">Email: ${esc(c.email)}</a>`);
    if (c.hours) out.push(`<p>${esc(c.hours)}</p>`);
    if (STORE.showPlaceholderLabels && c.verified === false) out.push('<span class="chip">Placeholder</span>');
    return out.join("");
  }

  /* ---------- Tombol media sosial mengambang (semua halaman) ----------
     Tautan dibaca dari STORE di products.js; yang kosong tidak ditampilkan. */
  function socialBar() {
    if (typeof STORE === "undefined" || $(".social")) return;
    const c = STORE.contact || {}, wa = String(STORE.checkoutWhatsapp || "").replace(/\D/g, "");
    const url = u => /^https:\/\//i.test(u || "") ? u : "";
    const items = [
      ["wa", "WhatsApp", wa ? "https://wa.me/" + wa : "", '<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>'],
      ["ig", "Instagram", url(c.instagram), '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'],
      ["tt", "TikTok", url(c.tiktok), '<path d="M10 18V5l8-1v12"/><circle cx="7.5" cy="18" r="2.5"/><circle cx="15.5" cy="16" r="2.5"/>']
    ].filter(x => x[2]);
    if (!items.length) return;
    const nav = document.createElement("nav");
    nav.className = "social"; nav.setAttribute("aria-label", "Media sosial Hape Temen");
    nav.innerHTML = items.map(([k, name, href, icon]) =>
      `<a class="social__btn social__btn--${k}" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${name} (tab baru)"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg><span class="social__tip" aria-hidden="true">${name}</span></a>`).join("");
    document.body.appendChild(nav);
  }

  /* ---------- Event ---------- */
  window.addEventListener("storage", e => { if (e.key === KEY || e.key === null) emit(); });   // tab lain
  window.addEventListener("pageshow", e => { if (e.persisted) sync(); });                    // Safari: kembali dari bfcache

  function init() { sync(); socialBar(); }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();

  window.AKBAR_CART = {
    KEY, EVENT: EVT,
    get, count, totals, qtyOf, add, setQty, inc, dec, remove, clear, checkoutLines,
    contactHtml, DISTS, priceOf, pricesOf, evaluate, stockInfo, stockSummary, stockHtml, cardState, cardButton, addAndNotify, explain, label, lineKey, sync, toast,
    wasRecovered() { const r = recovered; recovered = false; return r; }
  };
})();
