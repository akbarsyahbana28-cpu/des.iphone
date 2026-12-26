/* =====================================================================
   Hape Temen – ULASAN PELANGGAN (Supabase)
   File ini berdiri sendiri: gaya (CSS) disisipkan otomatis, tidak mengubah css/style.css.
   Dimuat setelah Supabase SDK v2 (CDN) dan sebelum js/app.js.

   HANYA publishable key yang boleh dipakai di sini. JANGAN PERNAH menaruh
   secret key / service_role key di file frontend mana pun.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- KONFIGURASI: isi publishable key Anda di sini ---------- */
  var SUPABASE_URL = "https://dqylrcvdnapceujmbilg.supabase.co";
  var SUPABASE_KEY = "sb_publishable_IhuGy6fNb07Iqt7MXcLUDQ_vEX0O7cs";   // contoh bentuk: sb_publishable_xxxxxxxx

  var PAGE_SIZE = 6;            // jumlah ulasan per tampilan, tombol "Lihat lebih banyak" menambah
  var COOLDOWN_MS = 60000;      // jeda antar pengiriman dari perangkat yang sama
  var COOLDOWN_KEY = "des_review_last";
  var LIMITS = { name: [2, 60], comment: [10, 1000], product: 120, url: 500 };

  var sb = null, warned = false, uidSeq = 0, instances = [];

  function client() {
    if (sb) return sb;
    var bad = !SUPABASE_KEY || /^ISI_/.test(SUPABASE_KEY);
    if (bad || !window.supabase || !window.supabase.createClient) {
      if (!warned) { warned = true; console.warn("[Hape Temen] Ulasan nonaktif: publishable key belum diisi atau Supabase SDK gagal dimuat."); }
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
      ".dr{font-family:'Plus Jakarta Sans',Inter,-apple-system,sans-serif;color:#1a4a2b;background:#fef9e8;text-align:left}",
      ".dr *{box-sizing:border-box;font-family:inherit}",
      ".dr [hidden]{display:none!important}",
      ".dr__head{background:#1a4a2b;color:#fff;border-radius:20px 20px 0 0;padding:32px 22px;display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:22px}",
      ".dr .dr__title{margin:0;color:#fff;font-size:clamp(1.7rem,5vw,2.8rem);line-height:1.1;letter-spacing:-.035em;font-weight:700;max-width:13em}",
      ".dr__sum{display:flex;align-items:center;gap:14px;margin-top:18px}",
      ".dr__avg{font-size:2.8rem;font-weight:800;line-height:1}",
      ".dr__stars{letter-spacing:2px;font-size:1.05rem}",
      ".dr__count{display:block;font-size:.9rem;color:#c8c8c8}",
      ".dr__btn{font-size:.95rem;font-weight:700;min-height:46px;padding:11px 22px;border-radius:999px;border:1px solid #1a4a2b;background:#1a4a2b;color:#fff;cursor:pointer}",
      ".dr__btn--line{background:#fef9e8;color:#1a4a2b;border-color:#d6d6d6}",
      ".dr__head .dr__btn{background:#fef9e8;color:#1a4a2b;border-color:#fff}",
      ".dr__btn:disabled{opacity:.5}",
      ".dr button:focus-visible{outline:2px solid #777;outline-offset:2px}",
      ".dr__filters{display:flex;gap:8px;overflow-x:auto;padding:18px 3px}",
      ".dr__filters .dr__btn{flex:none;min-height:40px;padding:8px 15px;font-weight:600}",
      ".dr__filters [aria-pressed=true]{background:#1a4a2b;color:#fff;border-color:#1a4a2b}",
      ".dr__form{border:1px solid #ddd;border-radius:20px;padding:20px;margin-top:18px}",
      ".dr__row{display:flex;flex-direction:column;gap:6px;margin-bottom:14px;font-weight:600;font-size:.95rem}",
      ".dr__row small{color:#666;font-weight:400}",
      ".dr__in{width:100%;font-size:16px;padding:13px 14px;border:1px solid #d6d6d6;border-radius:12px;background:#fef9e8;color:#1a4a2b;min-height:46px;-webkit-appearance:none;appearance:none}",
      "textarea.dr__in{min-height:110px;resize:vertical}",
      ".dr__in:focus{outline:2px solid #1a4a2b}",
      ".dr__in[readonly]{background:#f3f3f3}",
      ".dr__hp{position:absolute!important;left:-9999px!important}",
      ".dr__pick{display:flex;gap:4px}",
      ".dr__star{border:0;background:none;padding:0;width:44px;height:44px;font-size:30px;color:#ccc;cursor:pointer}",
      ".dr__star.is-on{color:#1a4a2b}",
      ".dr__actions{display:flex;flex-wrap:wrap;gap:10px}",
      ".dr__msg{margin:12px 0 0;font-size:.95rem}",
      ".dr__msg--err{font-weight:700}",
      ".dr__flash{border:1px solid #1a4a2b;border-radius:12px;padding:14px 16px}",
      ".dr__list{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}",
      "@media(min-width:700px){.dr__list{grid-template-columns:repeat(2,minmax(0,1fr))}.dr__head{padding:44px 40px}}",
      "@media(min-width:1040px){.dr__list{grid-template-columns:repeat(3,minmax(0,1fr))}}",
      ".dr__card{background:#f6f6f6;border:1px solid #e6e6e6;border-radius:18px;padding:6px;display:flex;flex-direction:column;min-width:0}",
      ".dr__body{background:#fef9e8;border-radius:13px;padding:18px;flex:1}",
      ".dr__text{margin:10px 0 0;line-height:1.6;overflow-wrap:anywhere;white-space:pre-line}",
      ".dr__photo img{display:block;width:100%;height:190px;border-radius:10px;object-fit:cover;margin-top:14px}",
      ".dr__who{display:flex;gap:12px;padding:14px 12px 10px;align-items:center;overflow-wrap:anywhere}",
      ".dr__ava{flex:none;width:42px;height:42px;border-radius:50%;background:#1a4a2b;color:#fff;display:grid;place-items:center;font-weight:700}",
      ".dr__meta{font-size:.82rem;color:#666}",
      ".dr__who strong{display:block}",
      ".dr__badge{display:inline-block;margin-top:5px;font-size:.72rem;font-weight:700;border:1px solid #1a4a2b;border-radius:999px;padding:2px 9px;color:#1a4a2b}",
      ".dr__empty{border:1px solid #e6e6e6;border-radius:18px;padding:30px 20px;text-align:center;color:#666}",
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
    host.hidden = false;
    injectCss();
    if (!c) { el.innerHTML = '<div class="dr"><div class="dr__empty">Ulasan belum tersedia saat ini.</div></div>'; return; }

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
    var filter = 0, counts = [0, 0, 0, 0, 0], seq = 0;

    el.innerHTML =
      '<div class="dr"><div class="dr__head"><div><h2 class="dr__title">Real Stories. Real Satisfaction.</h2>' +
      '<div class="dr__sum" data-r="sum" aria-live="polite"></div></div>' +
      '<button type="button" class="dr__btn" data-r="toggle" aria-expanded="false">Write a Review</button></div>' +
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
        '<div class="dr__actions"><button type="submit" class="dr__btn" data-r="submit">Kirim Ulasan</button>' +
        '<button type="button" class="dr__btn dr__btn--line" data-r="cancel">Batal</button></div>' +
        '<p class="dr__msg" data-r="msg" role="status" aria-live="polite"></p>' +
      '</form>' +
      '<p class="dr__msg dr__flash" data-r="flash" role="status" aria-live="polite" hidden></p>' +
      '<div class="dr__filters" data-r="filters" role="group" aria-label="Filter rating"></div>' +
      '<div data-r="list"></div><div class="dr__more" data-r="more" hidden></div></div>';

    var q = function (k) { return el.querySelector('[data-r="' + k + '"]'); };
    var form = q("form"), toggle = q("toggle"), msg = q("msg"), flash = q("flash");
    var starBtns = el.querySelectorAll(".dr__star");
    var inst = { root: el, channel: null };
    instances.push(inst);

    function setMsg(t, kind) { msg.textContent = t || ""; msg.className = "dr__msg" + (kind ? " dr__msg--" + kind : ""); }
    function openForm(open) {
      form.hidden = !open; toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Tutup Formulir" : "Write a Review";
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
    function totalCount() { return counts.reduce(function (a, n) { return a + n; }, 0); }
    function render() {
      var sum = q("sum"), list = q("list"), more = q("more"), bar = q("filters");
      var total = totalCount();
      var avg = total ? counts.reduce(function (a, n, i) { return a + n * (i + 1); }, 0) / total : 0;
      var avgText = avg.toFixed(1).replace(".", ",");
      sum.innerHTML = !loaded || failed ? "" : !total ? '<span class="dr__count">Belum ada ulasan</span>' :
        '<span class="dr__avg">' + avgText + '</span><span><span class="dr__stars" role="img" aria-label="Rata-rata ' + avgText + ' dari 5">' +
        stars(avg) + '</span><span class="dr__count">dari ' + total + ' ulasan</span></span>';
      bar.innerHTML = [0, 5, 4, 3, 2, 1].map(function (n) {
        return '<button type="button" class="dr__btn dr__btn--line" data-f="' + n + '" aria-pressed="' + (filter === n) + '">' +
          (n ? n + " ★" : "Semua") + (loaded && !failed ? " (" + (n ? counts[n - 1] : total) + ")" : "") + '</button>';
      }).join("");
      more.hidden = true;
      if (!loaded) { list.innerHTML = '<div class="dr__empty">Memuat ulasan…</div>'; return; }
      if (failed) { list.innerHTML = '<div class="dr__empty">Ulasan belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.</div>'; return; }
      if (!rows.length) {
        list.innerHTML = '<div class="dr__empty">' + (filter ? "Belum ada ulasan dengan rating " + filter + " bintang." : "Belum ada ulasan. Jadilah yang pertama membagikan pengalaman Anda.") + '</div>';
        return;
      }
      list.innerHTML = '<div class="dr__list">' + rows.map(function (r) {
        var img = safeHttps(r.image_url);
        return '<article class="dr__card"><div class="dr__body">' +
          '<div class="dr__stars" role="img" aria-label="Rating ' + Number(r.rating) + ' dari 5">' + stars(r.rating) + '</div>' +
          '<p class="dr__text">' + esc(r.comment) + '</p>' +
          (img ? '<a class="dr__photo" href="' + esc(img) + '" target="_blank" rel="noopener noreferrer"><img src="' + esc(img) + '" alt="Foto dari ' + esc(r.customer_name) + '" loading="lazy" referrerpolicy="no-referrer"></a>' : "") +
          '</div><div class="dr__who"><span class="dr__ava" aria-hidden="true">' + esc(String(r.customer_name || "?").charAt(0).toUpperCase()) + '</span>' +
          '<div><strong>' + esc(r.customer_name) + '</strong><div class="dr__meta">' + esc(r.product_name) + '</div>' +
          '<div class="dr__meta">' + esc(fmtDate(r.created_at)) + '</div>' +
          (r.is_verified === true ? '<span class="dr__badge">✓ Verified Purchase</span>' : "") + '</div></div></article>';
      }).join("") + '</div>';
      list.querySelectorAll(".dr__photo img").forEach(function (im) {
        im.addEventListener("error", function () { im.closest(".dr__photo").hidden = true; });
      });
      if ((filter ? counts[filter - 1] : total) > rows.length) {
        more.hidden = false;
        more.innerHTML = '<button type="button" class="dr__btn dr__btn--line">Lihat lebih banyak</button>';
        more.firstChild.addEventListener("click", function () { shown += PAGE_SIZE; load(); });
      }
    }

    /* --- ambil data (hanya approved; RLS juga membatasi di server) --- */
    function approved(cols, opt) {
      var qy = c.from("reviews").select(cols, opt).eq("status", "approved");
      return product ? qy.eq("product_name", product) : qy;
    }
    function load() {
      var mine = ++seq;
      var list = approved("id,created_at,customer_name,product_name,rating,comment,image_url,is_verified");
      if (filter) list = list.eq("rating", filter);
      var jobs = [list.order("created_at", { ascending: false }).limit(shown)].concat([1, 2, 3, 4, 5].map(function (n) {
        return approved("id", { count: "exact", head: true }).eq("rating", n);
      }));
      return Promise.all(jobs).then(function (res) {
        if (mine !== seq) return;   // abaikan jawaban lama
        var bad = res.filter(function (x) { return x.error; })[0];
        if (bad) throw bad.error;
        rows = res[0].data || [];
        counts = res.slice(1).map(function (x) { return x.count || 0; });
        failed = false; loaded = true; render();
      }).catch(function (e) {
        if (mine !== seq) return;
        console.warn("[Hape Temen] gagal memuat ulasan:", e.message || e);
        failed = true; loaded = true; render();
      });
    }

    /* --- realtime: muat ulang saat ada ulasan baru/disetujui --- */
    try {
      inst.channel = c.channel("reviews-" + uid)
        .on("postgres_changes", { event: "*", schema: "public", table: "reviews" }, function () {
          if (!el.isConnected) { try { c.removeChannel(inst.channel); } catch (e) {} return; }
          clearTimeout(loadTimer); loadTimer = setTimeout(load, 400);
        })
        .subscribe();
    } catch (e) { console.warn("[Hape Temen] realtime tidak aktif:", e); }

    /* --- interaksi --- */
    q("filters").addEventListener("click", function (e) {
      var b = e.target.closest("[data-f]");
      if (!b) return;
      filter = Number(b.getAttribute("data-f")); shown = PAGE_SIZE; loaded = false; render(); load();
    });
    // cadangan realtime: ulasan yang ditarik dari tampilan ikut hilang saat tab dibuka lagi
    document.addEventListener("visibilitychange", function () { if (!document.hidden && el.isConnected) load(); });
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
          if (res.error) { console.warn("[Hape Temen] kirim ulasan gagal:", res.error.message); return setMsg("Ulasan belum berhasil dikirim. Periksa isian Anda lalu coba lagi.", "err"); }
          try { localStorage.setItem(COOLDOWN_KEY, String(Date.now())); } catch (err) {}
          form.reset(); setRating(0); setMsg("");
          openForm(false);
          flash.textContent = "Terima kasih! Ulasan Anda berhasil dikirim dan sedang menunggu moderasi sebelum ditampilkan.";
          flash.hidden = false;
        }, function (err) {
          submit.disabled = false; console.warn("[Hape Temen] kirim ulasan gagal:", err);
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
