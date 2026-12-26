/* Rebranding tampilan: data di products.js & Supabase tidak diubah */
(function () {
  var NAMA = "Hape Temen", LAMA = /des\.iphone(?!\/)/gi;
  if (typeof STORE !== "undefined") { STORE.name = NAMA; STORE.logo = ""; STORE.contact = STORE.contact || {}; STORE.contact.instagram = "https://www.instagram.com/hape.temen"; STORE.checkoutWhatsapp = "6285778154908"; }
  function ganti(n) {
    if (n.nodeType === 3) {
      var t = n.nodeValue.replace(LAMA, NAMA);
      if (t !== n.nodeValue) n.nodeValue = t;
      return;
    }
    if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName)) return;
    var h = n.getAttribute("href");
    if (h && h.indexOf("https://wa.me/") === 0 && h.match(LAMA)) n.setAttribute("href", h.replace(LAMA, "Hape%20Temen"));
    n.childNodes.forEach(ganti);
  }
  ganti(document.body);
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === "characterData") ganti(m.target);
      else m.addedNodes.forEach(ganti);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
})();
