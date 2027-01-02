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

/* ── ຈື່ການເຂົ້າສູ່ລະບົບຂອງລູກຄ້າໃນເຄື່ອງ (2027-01-02) — ທຸກໜ້າອ່ານ/ຂຽນ 'sd_user' ຜ່ານ sdUser ເທົ່ານັ້ນ
   • ຕິກ "ຈື່ຂ້ອຍ" → localStorage (ຢູ່ຂ້າມແທັບ/ປິດແອັບ ຈົນ token ໝົດອາຍຸ 30 ມື້) + ສຳເນົາໃນແທັບ (_k:1) ໃຫ້ໜ້າເກົ່າທີ່ຍັງຄ້າງໃນ cache ອ່ານໄດ້
   • ບໍ່ຕິກ → sessionStorage ຢ່າງດຽວ (ປິດແທັບ = ອອກ)
   • ສຳເນົາ _k ໃຊ້ໄດ້ສະເພາະຕອນ localStorage ຍັງມີ — ອອກຈາກແທັບໜຶ່ງ ແທັບອື່ນອອກນຳ ── */
window.sdUser = (function () {
  var K = 'sd_user', B = 'sd_back';
  var PRIVATE = /^(account|dealer|creator|gift|my-registrations)(\.html)?$/;
  var BACK = /^(account|dealer|creator|consign|gift|my-registrations)(\.html)?(\?[\w=&%.\-]*)?$/;
  function box(n) { try { return window[n]; } catch (_) { return null; } }
  function read(n, k) { try { return JSON.parse(box(n).getItem(k) || 'null'); } catch (_) { return null; } }
  function write(n, k, v) { try { if (v == null) box(n).removeItem(k); else box(n).setItem(k, JSON.stringify(v)); return true; } catch (_) { return false; } }
  // token = base64url(ລະຫັດລູກຄ້າ|ໝົດອາຍຸ ms).ລາຍເຊັນ — ລາຍເຊັນກວດຢູ່ເຊີບເວີ ບ່ອນນີ້ເບິ່ງແຕ່ວັນໝົດອາຍຸ
  function alive(u) {
    try { return Date.now() < Number(atob(u.token.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')).split('|')[1]); } catch (_) { return false; }
  }
  function page() { return location.pathname.split('/').pop(); }
  function get() {
    var l = read('localStorage', K), s = read('sessionStorage', K);
    if (l && !alive(l)) { write('localStorage', K, null); l = null; }
    if (l) { if (!s || s.token !== l.token) write('sessionStorage', K, Object.assign({}, l, { _k: 1 })); return l; }
    if (s && (s._k || !alive(s))) { write('sessionStorage', K, null); s = null; }
    return s;
  }
  function set(u, keep) {
    if (keep && write('localStorage', K, u)) return write('sessionStorage', K, Object.assign({}, u, { _k: 1 }));
    write('localStorage', K, null); return write('sessionStorage', K, u);
  }
  // ໃສ່ token = ລຶບສະເພາະ session ນັ້ນ (ບໍ່ລຶບຂອງທີ່ຫາກໍ່ເຂົ້າໃໝ່ຈາກແທັບອື່ນ)
  function clear(token) {
    ['localStorage', 'sessionStorage'].forEach(function (n) { var u = read(n, K); if (!token || (u && u.token === token)) write(n, K, null); });
  }
  function mark() { write('sessionStorage', B, { u: page() + location.search, t: Date.now() }); }
  function login(hash) { mark(); location.replace('login.html' + (hash || '')); }
  function expire(token, hash) { clear(token); login(hash); }
  function back() {
    var b = read('sessionStorage', B); write('sessionStorage', B, null);
    return b && Date.now() - b.t < 18e5 && BACK.test(b.u) ? b.u : '';
  }
  window.addEventListener('storage', function (e) {
    if (e.key !== K || e.newValue) return;
    get(); if (PRIVATE.test(page()) && !get()) location.replace('login.html');
  });
  return { get: get, set: set, clear: clear, mark: mark, login: login, expire: expire, back: back };
})();
