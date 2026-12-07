/* Sevenday — ສົ່ງຄີເວັບ ແລະ session ທາງ header (2026-12-07 · POS 153)
   • ຄີສາທາລະນະ → header x-sd-key (ບໍ່ສົ່ງໃນ URL ອີກ — URL ຖືກບັນທຶກໃນ log)
   • token ແອັດມິນ/ລູກຄ້າ → header x-sd-session (ບໍ່ສົ່ງໃນ URL/body)
   ໂຫຼດໄຟລ໌ນີ້ກ່ອນສະຄຣິບອື່ນທີ່ເອີ້ນ web-api — ມີຜົນສະເພາະ URL ຂອງ web-api ເທົ່ານັ້ນ */
(function () {
  var KEY = 'sdp_2879875228065f1255772e95bdfa5f35e49a', PATH = '/functions/v1/web-api';
  var orig = window.fetch.bind(window);
  window.SD_API_KEY = KEY;
  window.fetch = function (input, init) {
    if (typeof input !== 'string' || input.indexOf(PATH) < 0) return orig(input, init);
    try {
      init = Object.assign({}, init || {});
      var u = new URL(input, location.href), tok = u.searchParams.get('token') || '';
      u.searchParams.delete('secret'); u.searchParams.delete('token');
      if (typeof init.body === 'string') {
        try {
          var b = JSON.parse(init.body);
          if (b && typeof b === 'object' && !Array.isArray(b)) {
            delete b.secret;
            if (b.token) tok = b.token;
            delete b.token;
            init.body = JSON.stringify(b);
          }
        } catch (_) {}
      }
      var h = new Headers(init.headers || {});
      h.set('x-sd-key', KEY);
      if (tok) h.set('x-sd-session', String(tok)); else h.delete('x-sd-session');
      init.headers = h;
      return orig(u.toString(), init);
    } catch (e) {
      return orig(input, init);
    }
  };
})();
