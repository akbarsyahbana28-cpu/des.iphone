(function () {
  const SHEET_URL = "https://script.google.com/macros/s/AKfycbwPf7n83d_B9L3cZoazJtKhADMi_T4VYgijoUb3mlxUcTWLQ8zlPAnYh0BUhXWWgrlxNw/exec"; // tempel URL Web App Google Apps Script di sini (akhiran /exec)
  const COLORS = ["Hitam", "Putih", "Silver", "Gold", "Biru", "Hijau", "Pink", "Kuning", "Ungu", "Merah", "Orange", "Natural Titanium", "Desert Titanium", "Black Titanium", "White Titanium", "Blue Titanium", "Graphite", "Lainnya"];
  const GB = n => n >= 1024 ? (n / 1024) + " TB" : n + " GB";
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

  const $ = id => document.getElementById(id);
  const fill = (el, list) => { el.length = 1; list.forEach(o => el.add(new Option(o))); };
  const model = $("model");
  if (model) {
    fill(model, MODELS.map(m => m[0]).concat("Lainnya (tulis di Catatan)"));
    const sync = () => {
      const m = MODELS.find(x => x[0] === model.value);
      fill($("warna"), (m ? m[1] : []).concat("Bebas / Rekomendasi Admin"));
      fill($("storage"), (m ? m[2] : [64, 128, 256, 512, 1024, 2048]).map(GB).concat("Bebas / Rekomendasi Admin"));
    };
    model.addEventListener("change", sync); sync();
  } else fill($("warna"), COLORS);
  const form = $("f");
  form.noValidate = true;
  const digits = v => v.replace(/\D/g, "").replace(/^0+/, "").slice(0, 10);
  const rupiah = v => digits(v) ? "Rp " + Number(digits(v)).toLocaleString("id-ID") : "";
  form.querySelectorAll("[data-rp]").forEach(el => el.addEventListener("input", () => {
    el.value = rupiah(el.value);
    const lo = $("hmin").value, hi = $("hmax").value;
    $("harga").value = lo && hi ? lo + " - " + hi : "";
  }));
  const boxOf = x => x.type === "radio" ? x.closest(".ts") : x.closest(".f");
  function check(x) {
    const box = boxOf(x), v = x.value.trim();
    let msg = "";
    if (x.type === "radio") { if (!form.querySelector("[name=waktu]:checked")) msg = "Wajib diisi"; }
    else if (x.required && !v) msg = "Wajib diisi";
    else if ("rp" in x.dataset && Number(digits(v)) < 100000) msg = "Tulis nominal lengkap, contoh: 2.000.000";
    else if (x.id === "hmax" && Number(digits(v)) < Number(digits($("hmin").value))) msg = "Harus sama atau lebih besar dari harga awal";
    else if (x.type === "tel" && !/^\d{9,15}$/.test(v.replace(/[\s+-]/g, ""))) msg = "Nomor belum benar, contoh: 081234567890";
    else if (x.type === "number" && (!v || +v < 1 || +v > 100)) msg = "Isi angka 1 sampai 100";
    let em = box.querySelector(".err");
    if (msg && !em) { em = document.createElement("small"); em.className = "err"; box.appendChild(em); }
    if (em) { if (msg) em.textContent = msg; else em.remove(); }
    box.classList.toggle("bad", !!msg);
    x.setAttribute("aria-invalid", !!msg);
    return !msg;
  }
  const recheck = e => {
    if (boxOf(e.target) && boxOf(e.target).classList.contains("bad")) check(e.target);
    if (e.target === model) form.querySelectorAll("#warna, #storage").forEach(x => { if (boxOf(x).classList.contains("bad")) check(x); });
  };
  form.addEventListener("input", recheck);
  form.addEventListener("change", recheck);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const bad = [...form.querySelectorAll("input[required], select[required], textarea[required]")].filter(x => !check(x));
    if (bad.length) { bad[0].focus({ preventScroll: true }); boxOf(bad[0]).scrollIntoView({ block: "center", behavior: "smooth" }); return; }
    const lines = [...form.querySelectorAll("[data-l]")].map(x => x.dataset.l + ": " + (x.value.trim() || "-"));
    const t = form.querySelector("[name=waktu]:checked");
    if (t) lines.push("Dibutuhkan: " + t.value);
    if (SHEET_URL) {
      const data = new URLSearchParams({ jenis: model ? "Beli" : "Jual" });
      form.querySelectorAll("[data-l]").forEach(x => data.append(x.dataset.l, x.value.trim()));
      if (t) data.append("Dibutuhkan", t.value);
      fetch(SHEET_URL, { method: "POST", mode: "no-cors", keepalive: true, body: data }).catch(() => {});
    }
    const url = "https://wa.me/6285778154908?text=" + encodeURIComponent("Halo Admin Hape Temen, " + form.dataset.intro + "\n\n" + lines.join("\n"));
    if (!window.open(url, "_blank")) location.href = url;
  });
})();
