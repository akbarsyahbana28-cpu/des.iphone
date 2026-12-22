/* Formulir halaman Jual (#jual) dan Beli (#beli) */
(function () {
  var data = window.desBeli;
  if (!data) return;
  function isi(el, list) {
    el.length = 1;
    list.forEach(function (v) { el.add(new Option(v, v)); });
  }
  ["jl", "bl"].forEach(function (p) {
    var form = document.getElementById(p + "Form"), model = document.getElementById(p + "Model");
    function sesuaikan() {
      var m = data.models.find(function (x) { return x[0] === model.value; });
      var lain = p === "bl" ? "Bebas" : "Lainnya";
      isi(document.getElementById(p + "Color"), (m ? m[1] : []).concat(lain));
      isi(document.getElementById(p + "Storage"), (m ? m[2] : [64, 128, 256, 512, 1024, 2048])
        .map(function (n) { return n >= 1024 ? n / 1024 + " TB" : n + " GB"; }).concat(p === "bl" ? "Bebas" : []));
    }
    isi(model, data.models.map(function (m) { return m[0]; }));
    model.addEventListener("change", sesuaikan);
    sesuaikan();
    document.querySelector('[data-start="' + p + 'Form"]').addEventListener("click", function () {
      form.scrollIntoView({ behavior: "smooth" });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var baris = [];
      new FormData(form).forEach(function (v, k) { baris.push(k + ": " + (v.trim() || "-")); });
      data.send("https://wa.me/?text=" + encodeURIComponent(form.dataset.pesan + "\n\n" + baris.join("\n")));
    });
  });
})();
