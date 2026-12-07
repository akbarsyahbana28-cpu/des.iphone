/* =====================================================================
   des.iphone – ULASAN PELANGGAN (Supabase)
   File ini berdiri sendiri: gaya (CSS) disisipkan otomatis, tidak mengubah css/style.css.
   Dimuat setelah Supabase SDK v2 (CDN) dan sebelum js/app.js.

   HANYA publishable key yang boleh dipakai di sini. JANGAN PERNAH menaruh
   secret key / service_role key di file frontend mana pun.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- KONFIGURASI: isi publishable key Anda di sini ---------- */
  var SUPABASE_URL = "https://dqylrcvdnapceujmbilg.supabase.co";
  var SUPABASE_KEY = "ISI_PUBLISHABLE_KEY_DI_SINI";   // contoh bentuk: sb_publishable_xxxxxxxx

  var PAGE_SIZE = 6;            // jumlah ulasan per tampilan, tombol "Lihat lebih banyak" menambah
  var FETCH_MAX = 200;          // ulasan terbaru yang diambil untuk daftar & rata-rata
  var COOLDOWN_MS = 60000;      // jeda antar pengiriman dari perangkat yang sama
  var COOLDOWN_KEY = "des_review_last";
  var LIMITS = { name: [2, 60], comment: [10, 1000], product: 120, url: 500 };

  var sb = null, warned = false, uidSeq = 0, instances = [];

  function client() {
    if (sb) return sb;
    var bad = !SUPABASE_KEY || /^ISI_/.test(SUPABASE_KEY);
    if (bad || !window.supabase || !window.supabase.createClient) {
      if (!warned) { warned = true; console.warn("[des.iphone] Ulasan nonaktif: publishable key belum diisi atau Supabase SDK gagal dimuat."); }
      return null;
    }
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    return sb;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function stars(n) { n = Math.max(0, Math.min(5, Math.round(n))); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  }
  function safeHttps(u) {
    try { var x = new URL(String(u || "").trim()); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; }
  }

  /* ---------- Gaya (disisipkan sekali) ---------- */
  function injectCss() {
    if (document.getElementById("desReviewsCss")) return;
    var st = document.createElement("style");
    st.id = "desReviewsCss";
    st.textContent = [
      ".dr{font:inherit;color:inherit}",
      ".dr *{box-sizing:border-box}",
      ".dr__top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:18px}",
      ".dr__sum{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}",
      ".dr__avg{font-size:2.2rem;font-weight:700;letter-spacing:-.02em;line-height:1}",
      ".dr__stars{color:#ff9f0a;letter-spacing:2px;font-size:1.05rem}",
      ".dr__count{color:#6e6e73;font-size:.95rem}",
      ".dr__form{background:#f5f5f7;border-radius:22px;padding:20px;margin:0 0 22px}",
      ".dr__form[hidden]{display:none}",
      ".dr__row{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}",
      ".dr__row>span,.dr__lbl{font-weight:600;font-size:.95rem}",
      ".dr__row small{color:#6e6e73;font-weight:400}",
      ".dr__in{width:100%;font:inherit;font-size:16px;padding:13px 14px;border:1px solid #d2d2d7;border-radius:14px;background:#fff;color:#1d1d1f;min-height:46px;-webkit-appearance:none;appearance:none}",
      "textarea.dr__in{min-height:110px;resize:vertical}",
      ".dr__in:focus{outline:none;border-color:#0071e3;box-shadow:0 0 0 3px rgba(0,113,227,.2)}",
      ".dr__in[readonly]{background:#ececf0;color:#3a3a3c}",
      ".dr__hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}",
      ".dr__pick{display:flex;gap:4px}",
      ".dr__star{border:0;background:none;padding:0;width:44px;height:44px;font-size:30px;line-height:1;color:#c7c7cc;cursor:pointer;-webkit-tap-highlight-color:transparent}",
      ".dr__star.is-on{color:#ff9f0a}",
      ".dr__star:focus-visible{outline:2px solid #0071e3;border-radius:10px}",
      ".dr__actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:4px}",
      ".dr__msg{margin:12px 0 0;font-size:.95rem}",
      ".dr__msg--ok{color:#1d7a3a}",
      ".dr__msg--err{color:#c4161c}",
      ".dr__list{display:grid;grid-template-columns:1fr;gap:14px}",
      "@media(min-width:760px){.dr__list{grid-template-columns:1fr 1fr}}",
      ".dr__card{background:#fff;border:1px solid rgba(0,0,0,.08);border-radius:22px;padding:18px;display:flex;flex-direction:column;gap:8px;min-width:0}",
      ".dr__who{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:600}",
      ".dr__badge{font-size:.75rem;font-weight:600;color:#1d7a3a;background:#e6f4ea;border-radius:999px;padding:3px 9px}",
      ".dr__prod{color:#6e6e73;font-size:.9rem}",
      ".dr__text{margin:0;line-height:1.5;overflow-wrap:anywhere;white-space:pre-line}",
      ".dr__photo img{display:block;max-width:100%;max-height:220px;border-radius:14px;object-fit:cover}",
      ".dr__date{color:#6e6e73;font-size:.85rem;margin-top:auto}",
      ".dr__empty{background:#f5f5f7;border-radius:22px;padding:26px 20px;text-align:center;color:#6e6e73}",
      ".dr__more{display:flex;justify-content:center;margin-top:18px}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------- Widget ---------- */
  function mount(el, opts) {
    if (!el) return;
    opts = opts || {};
    var host = el.closest("section") || el;
    var c = client();
    if (!c) { host.hidden = true; return; }
    host.hidden = false;
    injectCss();

    // bersihkan widget lama yang elemennya sudah tidak ada di halaman
    instances = instances.filter(function (it) {
      if (it.root.isConnected) return true;
      try { if (it.channel) c.removeChannel(it.channel); } catch (e) {}
      return false;
    });

    var product = opts.product ? String(opts.product) : "";
    var names = (opts.products || []).filter(Boolean);
    var uid = ++uidSeq;
    var rows = [], shown = PAGE_SIZE, rating = 0, loadTimer = null, loaded = false, failed = false;

    var heading = product ? '<h2>Ulasan Pelanggan</h2>' : "";
    el.innerHTML =
      '<div class="dr">' + heading +
      '<div class="dr__top"><div class="dr__sum" data-r="sum"></div>' +
      '<button type="button" class="btn btn--primary" data-r="toggle" aria-expanded="false">Tulis Ulasan</button></div>' +
      '<form class="dr__form" data-r="form" hidden novalidate>' +
        '<label class="dr__row"><span>Nama</span><input class="dr__in" name="name" type="text" maxlength="' + LIMITS.name[1] + '" autocomplete="name" required></label>' +
        '<label class="dr__row"><span>Produk iPhone yang dibeli</span>' +
          (product
            ? '<input class="dr__in" name="product" type="text" value="' + esc(product) + '" readonly>'
            : !names.length
              ? '<input class="dr__in" name="product" type="text" maxlength="' + LIMITS.product + '" placeholder="Contoh: iPhone 15 Pro 256GB" required>'
              : '<select class="dr__in" name="product" required><option value="">Pilih produk</option>' +
              names.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join("") + '</select>') +
        '</label>' +
        '<div class="dr__row"><span class="dr__lbl" id="drLbl' + uid + '">Rating</span>' +
          '<div class="dr__pick" role="radiogroup" aria-labelledby="drLbl' + uid + '">' +
          [1, 2, 3, 4, 5].map(function (n) {
            return '<button type="button" class="dr__star" role="radio" aria-checked="false" aria-label="' + n + ' bintang" data-v="' + n + '">★</button>';
          }).join("") + '</div></div>' +
        '<label class="dr__row"><span>Pengalaman pembelian <small>(min. ' + LIMITS.comment[0] + ' karakter)</small></span>' +
          '<textarea class="dr__in" name="comment" maxlength="' + LIMITS.comment[1] + '" required></textarea></label>' +
        '<label class="dr__row"><span>Link foto produk / bukti pembelian <small>(opsional, https://)</small></span>' +
          '<input class="dr__in" name="image_url" type="url" inputmode="url" maxlength="' + LIMITS.url + '" placeholder="https://"></label>' +
        '<div class="dr__hp" aria-hidden="true"><label>Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
        '<div class="dr__actions"><button type="submit" class="btn btn--primary" data-r="submit">Kirim Ulasan</button>' +
        '<button type="button" class="btn btn--ghost" data-r="cancel">Batal</button></div>' +
        '<p class="dr__msg" data-r="msg" role="status" aria-live="polite"></p>' +
      '</form>' +
      '<p class="dr__msg dr__msg--ok" data-r="flash" role="status" aria-live="polite" hidden></p>' +
      '<div data-r="list"></div><div class="dr__more" data-r="more" hidden></div></div>';

    var q = function (k) { return el.querySelector('[data-r="' + k + '"]'); };
    var form = q("form"), toggle = q("toggle"), msg = q("msg"), flash = q("flash");
    var starBtns = el.querySelectorAll(".dr__star");
    var inst = { root: el, channel: null };
    instances.push(inst);

    function setMsg(t, kind) { msg.textContent = t || ""; msg.className = "dr__msg" + (kind ? " dr__msg--" + kind : ""); }
    function openForm(open) {
      form.hidden = !open; toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Tutup Formulir" : "Tulis Ulasan";
      if (open) { flash.hidden = true; var f = form.querySelector("input[name=name]"); if (f) f.focus({ preventScroll: false }); }
    }
    function setRating(n) {
      rating = n;
      starBtns.forEach(function (b) {
        var on = Number(b.getAttribute("data-v")) <= n;
        b.classList.toggle("is-on", on);
        b.setAttribute("aria-checked", Number(b.getAttribute("data-v")) === n ? "true" : "false");
      });
    }

    /* --- tampilan --- */
    function render() {
      var sum = q("sum"), list = q("list"), more = q("more");
      if (failed && !rows.length) {
        sum.innerHTML = "";
        list.innerHTML = '<div class="dr__empty">Ulasan belum dapat dimuat saat ini. Silakan coba lagi nanti.</div>';
        more.hidden = true; return;
      }
      if (!loaded) { list.innerHTML = '<div class="dr__empty">Memuat ulasan…</div>'; more.hidden = true; return; }
      if (!rows.length) {
        sum.innerHTML = '<span class="dr__count">Belum ada ulasan</span>';
        list.innerHTML = '<div class="dr__empty">Belum ada ulasan yang ditampilkan. Jadilah yang pertama membagikan pengalaman Anda.</div>';
        more.hidden = true; return;
      }
      var total = rows.reduce(function (a, r) { return a + (Number(r.rating) || 0); }, 0), avg = total / rows.length;
      sum.innerHTML = '<span class="dr__avg">' + avg.toFixed(1).replace(".", ",") + '</span>' +
        '<span class="dr__stars" aria-hidden="true">' + stars(avg) + '</span>' +
        '<span class="dr__count">' + rows.length + (rows.length >= FETCH_MAX ? "+" : "") + ' ulasan · rata-rata ' + avg.toFixed(1).replace(".", ",") + ' dari 5</span>';
      list.innerHTML = '<div class="dr__list">' + rows.slice(0, shown).map(function (r) {
        var img = safeHttps(r.image_url);
        return '<article class="dr__card">' +
          '<div class="dr__who"><span>' + esc(r.customer_name) + '</span>' +
          (r.is_verified ? '<span class="dr__badge">Pembeli terverifikasi</span>' : "") + '</div>' +
          '<div class="dr__stars" role="img" aria-label="Rating ' + Number(r.rating) + ' dari 5">' + stars(r.rating) + '</div>' +
          (product ? "" : '<div class="dr__prod">' + esc(r.product_name) + '</div>') +
          '<p class="dr__text">' + esc(r.comment) + '</p>' +
          (img ? '<a class="dr__photo" href="' + esc(img) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(img) + '" alt="Foto dari ' + esc(r.customer_name) + '" loading="lazy" referrerpolicy="no-referrer"></a>' : "") +
          '<div class="dr__date">' + esc(fmtDate(r.created_at)) + '</div></article>';
      }).join("") + '</div>';
      list.querySelectorAll(".dr__photo img").forEach(function (im) {
        im.addEventListener("error", function () { var a = im.closest(".dr__photo"); if (a) a.hidden = true; });
      });
      if (rows.length > shown) {
        more.hidden = false;
        more.innerHTML = '<button type="button" class="btn btn--ghost" data-r="morebtn">Lihat lebih banyak</button>';
        more.querySelector("button").addEventListener("click", function () { shown += PAGE_SIZE; render(); });
      } else { more.hidden = true; more.innerHTML = ""; }
    }

    /* --- ambil data (hanya status approved; RLS juga membatasi di server) --- */
    function load() {
      var qy = c.from("reviews")
        .select("id,created_at,customer_name,product_name,rating,comment,image_url,is_verified")
        .eq("status", "approved");
      if (product) qy = qy.eq("product_name", product);
      return qy.order("created_at", { ascending: false }).limit(FETCH_MAX).then(function (res) {
        if (res.error) { console.warn("[des.iphone] gagal memuat ulasan:", res.error.message); failed = true; }
        else { rows = res.data || []; failed = false; }
        loaded = true; render();
      }, function (e) { console.warn("[des.iphone] gagal memuat ulasan:", e); failed = true; loaded = true; render(); });
    }

    /* --- realtime: muat ulang saat ada ulasan baru/disetujui --- */
    try {
      inst.channel = c.channel("reviews-" + uid)
        .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, function () {
          if (!el.isConnected) { try { c.removeChannel(inst.channel); } catch (e) {} return; }
          clearTimeout(loadTimer); loadTimer = setTimeout(load, 400);
        })
        .subscribe();
    } catch (e) { console.warn("[des.iphone] realtime tidak aktif:", e); }

    /* --- interaksi --- */
    toggle.addEventListener("click", function () { openForm(form.hidden); });
    q("cancel").addEventListener("click", function () { openForm(false); });
    starBtns.forEach(function (b) { b.addEventListener("click", function () { setRating(Number(b.getAttribute("data-v"))); }); });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form), submit = q("submit");
      var name = String(fd.get("name") || "").trim().replace(/\s+/g, " ");
      var prod = String(fd.get("product") || "").trim();
      var comment = String(fd.get("comment") || "").trim();
      var urlRaw = String(fd.get("image_url") || "").trim();
      var img = null;

      if (String(fd.get("website") || "").trim()) { setMsg("Terima kasih.", "ok"); return; }   // jebakan bot
      if (name.length < LIMITS.name[0] || name.length > LIMITS.name[1]) return setMsg("Nama harus " + LIMITS.name[0] + "–" + LIMITS.name[1] + " karakter.", "err");
      if (!prod || prod.length > LIMITS.product || (!product && names.length && names.indexOf(prod) < 0)) return setMsg("Pilih produk iPhone yang Anda beli.", "err");
      if (!(rating >= 1 && rating <= 5) || Math.floor(rating) !== rating) return setMsg("Pilih rating bintang 1 sampai 5.", "err");
      if (comment.length < LIMITS.comment[0] || comment.length > LIMITS.comment[1]) return setMsg("Komentar harus " + LIMITS.comment[0] + "–" + LIMITS.comment[1] + " karakter.", "err");
      if (urlRaw) {
        img = safeHttps(urlRaw);
        if (!img || img.length > LIMITS.url) return setMsg("Link foto harus diawali https:// dan valid.", "err");
      }
      try {
        var last = Number(localStorage.getItem(COOLDOWN_KEY) || 0);
        if (Date.now() - last < COOLDOWN_MS) return setMsg("Mohon tunggu sebentar sebelum mengirim ulasan lagi.", "err");
      } catch (err) { /* storage tidak tersedia: lewati */ }

      submit.disabled = true; setMsg("Mengirim…");
      // Tidak mengirim status / is_verified: nilai awal ditentukan server (pending) dan dijaga RLS.
      c.from("reviews").insert({ customer_name: name, product_name: prod, rating: rating, comment: comment, image_url: img })
        .then(function (res) {
          submit.disabled = false;
          if (res.error) { console.warn("[des.iphone] kirim ulasan gagal:", res.error.message); return setMsg("Ulasan belum berhasil dikirim. Periksa isian Anda lalu coba lagi.", "err"); }
          try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (err) {}
          form.reset(); setRating(0); setMsg("");
          openForm(false);
          flash.textContent = "Terima kasih! Ulasan Anda berhasil dikirim dan sedang menunggu moderasi sebelum ditampilkan.";
          flash.hidden = false;
        }, function (err) {
          submit.disabled = false; console.warn("[des.iphone] kirim ulasan gagal:", err);
          setMsg("Tidak dapat terhubung. Periksa koneksi lalu coba lagi.", "err");
        });
    });

    render(); load();
  }

  window.DES_REVIEWS = { mount: mount };

  /* ---------- Pemasangan otomatis (tanpa mengubah js/app.js) ---------- */
  function productNames() {
    // PRODUCTS dideklarasikan dengan const di js/products.js (bukan properti window)
    var src = (typeof PRODUCTS !== "undefined" && Array.isArray(PRODUCTS)) ? PRODUCTS : [];
    var out = [];
    src.forEach(function (p) {
      var n = p && p.name;
      if (n && out.indexOf(String(n)) < 0) out.push(String(n));
    });
    return out;
  }

  function initHome() {
    var el = document.getElementById("homeReviews");
    if (el) mount(el, { products: productNames() });
  }

  // Halaman detail produk: app.js mengisi #detailRoot; ulasan produk itu ditambahkan di bawahnya.
  function initDetail() {
    var root = document.getElementById("detailRoot");
    if (!root || !window.MutationObserver) return;
    function attach() {
      var h1 = root.querySelector(".pd h1");   // hanya halaman produk yang valid (bukan "Produk tidak ditemukan")
      var name = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "";
      var box = root.querySelector("#detailReviews");
      if (!name) return;
      if (box && box.getAttribute("data-product") === name) return;
      if (box) box.remove();
      box = document.createElement("section");
      box.id = "detailReviews";
      box.className = "pd__specs";
      box.setAttribute("data-product", name);
      root.appendChild(box);
      mount(box, { product: name });
    }
    new MutationObserver(attach).observe(root, { childList: true });
    attach();
  }

  function init() { initHome(); initDetail(); }
  if (document.readyState === "complete") init();
  else window.addEventListener("load", init);
})();
