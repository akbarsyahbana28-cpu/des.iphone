/* =====================================================================
   DEMO – HANYA UNTUK PENGUJIAN. Semua harga dan stok di sini FIKTIF.
   Jangan dimuat di website sungguhan.
   Cara pakai: muat SETELAH products.js dan SEBELUM compare-store.js.
   ===================================================================== */
(function () {
  const set = (id, base, stock) => {
    const p = PRODUCTS.find(x => x.id === id);
    p.variants.forEach((v, i) => { const n = base + i * 2e6; v.price = { inter: null, beacukai: n + 5e5, ibox: n + 1e6 }; });
    if (stock !== undefined) p.stock = stock;
  };
  set("iphone-17-pro", 20e6, true);
  set("iphone-15", 10e6, true);
  set("iphone-13", 6e6);
  set("iphone-11", 3e6, false);
  const v = PRODUCTS.find(x => x.id === "iphone-15").variants[1];
  v.price.ibox = null;                 // satu kombinasi tanpa harga
  v.stock = { beacukai: false };       // satu kombinasi stok habis
})();
