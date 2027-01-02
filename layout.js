/* Sevenday Bike — shared layout + helpers (header, nav, footer, cart, currency, language)
   ໃຊ້ຮ່ວມກັນທຸກໜ້າ: ແກ້ເມນູ / ຂໍ້ມູນຮ້ານ / ອັດຕາແລກປ່ຽນ ບ່ອນນີ້ບ່ອນດຽວ.
   ຄຳແປ ໄທ / English ຢູ່ໃນໄຟລ໌ i18n.js */
(function(){
  const CSS = `.sd-prefs{display:flex;gap:8px;margin-right:6px}
.sd-seg{display:inline-flex;border:1px solid var(--grey-300);border-radius:999px;overflow:hidden;font-size:12px;font-weight:700;flex-shrink:0}
.sd-seg button{padding:6px 10px;white-space:nowrap;line-height:1.2}
.sd-seg button.on{background:var(--black);color:var(--white)}
.sd-pref-m{display:none;align-items:center;font-size:12px;font-weight:800;border:1px solid var(--grey-300);border-radius:999px;padding:6px 10px;white-space:nowrap}
.sd-drawer-prefs{display:grid;gap:12px;padding:16px 20px;border-bottom:1px solid var(--grey-300);background:var(--grey-100)}
.sd-drawer-prefs small{display:block;font-size:12px!important;font-weight:800;color:var(--grey-600);margin-bottom:6px}
.sd-drawer-prefs .sd-seg{display:flex;background:var(--white)}
.sd-drawer-prefs .sd-seg button{flex:1;padding:10px 6px;font-size:14px}
@media(max-width:1180px){.sd-prefs .sd-seg button{padding:6px 8px}}
@media(max-width:900px){.sd-prefs{display:none}.sd-pref-m{display:inline-flex}}
html[lang="th"]{--font:'Archivo','Noto Sans Thai','Noto Sans Lao',system-ui,sans-serif}
.logo-mark.has-img{background:none!important;width:auto!important;height:auto!important;padding:0;display:flex;align-items:center}
.logo-mark.has-img img{display:block;height:42px;width:auto;max-width:150px;object-fit:contain}
.footer .logo-mark.has-img img{filter:invert(1)}
@media(max-width:900px){.logo-mark.has-img img{height:36px;max-width:110px}}
.social a{transition:background .15s,border-color .15s,color .15s}
.social a:hover{border-color:var(--white);background:var(--white);color:var(--black)}
.social a svg{display:block}`;
  const TOP = `<!-- SVG sprite -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <defs>
    <symbol id="i-bike" viewBox="0 0 120 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="48" r="19"/><circle cx="96" cy="48" r="19"/><path d="M24 48 46 18h34L96 48M46 18l18 30h-40M64 48 80 18M40 10h14M78 12h10"/></g></symbol>
    <symbol id="i-mtb" viewBox="0 0 120 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="48" r="20"/><circle cx="96" cy="48" r="20"/><path d="M24 48 50 20l14 28H24M50 20h28l18 28M64 48 78 20M46 12h12M74 14l6-4"/><path d="M8 48h0M80 30l8 4" /></g></symbol>
    <symbol id="i-kid" viewBox="0 0 120 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="52" r="14"/><circle cx="90" cy="52" r="14"/><path d="M30 52 48 28h26l16 24M48 28l12 24H30M74 28l4-10h8M44 20h10"/></g></symbol>
    <symbol id="i-ebike" viewBox="0 0 120 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="48" r="19"/><circle cx="96" cy="48" r="19"/><path d="M24 48 46 18h34L96 48M46 18l18 30h-40M80 18l4-8"/><rect x="50" y="24" width="20" height="10" rx="2"/><path d="M58 4l-4 8h6l-4 8"/></g></symbol>
    <symbol id="i-helmet" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 44C8 22 24 10 42 10s30 12 30 30v6H14z"/><path d="M28 14l-6 14M44 10v16M58 14l6 14M14 46l-4 8h22"/></g></symbol>
    <symbol id="i-light" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="24" width="34" height="22" rx="6"/><path d="M44 28l12-8v30l-12-8M62 22l10-6M64 35h12M62 48l10 6"/></g></symbol>
    <symbol id="i-lock" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M22 34V22a18 18 0 0 1 36 0v12"/><rect x="14" y="34" width="52" height="30" rx="4"/><path d="M40 44v10"/></g></symbol>
    <symbol id="i-gear" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="40" cy="35" r="14"/><circle cx="40" cy="35" r="5"/><path d="M40 9v8M40 53v8M14 35h8M58 35h8M22 17l6 6M52 47l6 6M58 17l-6 6M28 47l-6 6"/></g></symbol>
    <symbol id="i-wrench" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M50 10a14 14 0 0 0-14 18L12 52l6 6 24-24a14 14 0 0 0 18-14l-8 6-8-2-2-8z"/></g></symbol>
    <symbol id="i-used" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 30a26 26 0 0 1 48-8M66 40a26 26 0 0 1-48 8"/><path d="M62 10v12H50M18 60V48h12"/></g></symbol>
    <symbol id="i-flag" viewBox="0 0 80 70"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 10v50M14 10l36 10-36 12"/></g></symbol>
  </defs>
</svg>

<div class="announce">ສັ່ງອອນລາຍ ຮັບທີ່ຮ້ານໄດ້ທຸກມື້ · <a href="store.html">ເບິ່ງທີ່ຕັ້ງຮ້ານ</a></div>

<header class="header">
  <div class="wrap header-row">
    <button class="menu-btn" aria-label="ເປີດເມນູ" onclick="toggleDrawer(true)">
      <svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
    </button>
    <a href="index.html" class="logo" aria-label="Sevenday Bike ໜ້າຫຼັກ">
      <span class="logo-mark">7</span>
      <span class="logo-text">Sevenday Bike<small>ວຽງຈັນ, ລາວ</small></span>
    </a>
    <form class="search" role="search" onsubmit="doSearch(event)">
      <input id="q" type="search" placeholder="ຄົ້ນຫາ ລົດຖີບ, ອາໄຫຼ່, ຍີ່ຫໍ້..." aria-label="ຄົ້ນຫາສິນຄ້າ">
      <button aria-label="ຄົ້ນຫາ"><svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="9" cy="9" r="7"/><path d="m14 14 5 5"/></svg></button>
    </form>
    <div class="hdr-links">
      <div class="sd-prefs">
        <div class="sd-seg" role="group" aria-label="ພາສາ" translate="no"><button type="button" data-lang="lo">ລາວ</button><button type="button" data-lang="th">ไทย</button><button type="button" data-lang="en">EN</button></div>
        <div class="sd-seg" role="group" aria-label="ສະກຸນເງິນ" translate="no"><button type="button" data-cur="LAK">₭ LAK</button><button type="button" data-cur="THB">฿ THB</button><button type="button" data-cur="USD">$ USD</button></div>
      </div>
      <button type="button" class="sd-pref-m" onclick="toggleDrawer(true)" aria-label="ພາສາ / ສະກຸນເງິນ" translate="no"><span id="sdPrefM">ລາວ · ₭</span></button>
      <a class="hdr-link hide-m" href="service.html"><svg fill="none" stroke="currentColor" stroke-width="1.8"><use href="#i-wrench" /></svg>Workshop</a>
      <a class="hdr-link hide-m" href="store.html"><svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>ຮ້ານ</a>
      <a class="hdr-link" href="login.html" id="accLink"><svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-7 8-7s7 2.5 8 7"/></svg><span id="accLabel">ບັນຊີ</span></a>
      <a class="hdr-link" href="cart.html"><svg fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h11L21 8H7"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>ກະຕ່າ<span class="cart-count" id="cartCount">0</span></a>
    </div>
  </div>
</header>

<nav class="nav" aria-label="ໝວດສິນຄ້າ">
  <ul class="wrap nav-list">
    <li class="nav-item"><a href="catalogue.html?cat=bikes">ລົດຖີບ</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ຕາມປະເພດ</h4><ul><li><a href="catalogue.html?cat=mtb">ລົດເສືອພູເຂົາ</a></li><li><a href="catalogue.html?cat=road">ລົດເສືອໝອບ / Gravel</a></li><li><a href="catalogue.html?cat=city">ລົດທົ່ວໄປ / City / ພັບ</a></li><li><a href="catalogue.html?cat=ebike">ລົດໄຟຟ້າ</a></li></ul></div>
        <div><h4>ເດັກ & ມືສອງ</h4><ul><li><a href="catalogue.html?cat=kids">ລົດເດັກນ້ອຍ</a></li><li><a href="catalogue.html?cat=used">ມືສອງ</a></li></ul></div>
        <div><h4>ທັງໝົດ</h4><ul><li><a href="catalogue.html?cat=bikes">ລົດຖີບທຸກຄັນ</a></li></ul></div>
        <div></div>
        <a class="mega-feature" href="service.html"><b>ຊື້ລົດຖີບ ໄດ້ປັບຕັ້ງໃຫ້ພໍດີກັບຕົວ ຟຣີ</b><span>ເບິ່ງ Workshop</span></a>
      </div></div>
    </li>
    <li class="nav-item"><a href="catalogue.html?cat=parts">ອາໄຫຼ່</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ລະບົບຂັບ & ເບຣກ</h4><ul><li><a href="catalogue.html?cat=drivetrain">ລະບົບຂັບ & ເກຍ</a></li><li><a href="catalogue.html?cat=brake">ເບຣກ</a></li></ul></div>
        <div><h4>ລໍ້ & ໂຄງ</h4><ul><li><a href="catalogue.html?cat=wheel">ລໍ້ & ຢາງ</a></li><li><a href="catalogue.html?cat=frame">ເຟຣມ & ໂຊັກ</a></li></ul></div>
        <div><h4>ຈຸດສຳຜັດ</h4><ul><li><a href="catalogue.html?cat=cockpit">ແຮນ ເບາະ ບັນໄດ</a></li></ul></div>
        <div><h4>ອື່ນໆ</h4><ul><li><a href="catalogue.html?cat=parts-other">ອາໄຫຼ່ອື່ນໆ</a></li><li><a href="catalogue.html?cat=parts">ອາໄຫຼ່ທັງໝົດ</a></li></ul></div>
        <a class="mega-feature" href="contact.html"><b>ບໍ່ແນ່ໃຈວ່າອາໄຫຼ່ໃສ່ໄດ້ບໍ? ສົ່ງຮູບມາຖາມຊ່າງ</b><span>ຕິດຕໍ່ຮ້ານ</span></a>
      </div></div>
    </li>
    <li class="nav-item"><a href="catalogue.html?cat=accessories">ອຸປະກອນ</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ຄວາມປອດໄພ</h4><ul><li><a href="catalogue.html?cat=lights">ໄຟ</a></li><li><a href="catalogue.html?cat=locks">ລັອກລົດ</a></li></ul></div>
        <div><h4>ບຳລຸງຮັກສາ</h4><ul><li><a href="catalogue.html?cat=tools">ສູບລົມ ເຄື່ອງມື ນ້ຳມັນ</a></li></ul></div>
        <div><h4>ການເດີນທາງ</h4><ul><li><a href="catalogue.html?cat=travel">ກະເປົາ ກະຕິກ ຂາຈັບ ໄມ</a></li><li><a href="catalogue.html?cat=energy">Energy</a></li><li><a href="catalogue.html?cat=protection">Protection</a></li></ul></div>
        <div><h4>ອື່ນໆ</h4><ul><li><a href="catalogue.html?cat=acc-other">ອຸປະກອນອື່ນໆ</a></li><li><a href="catalogue.html?cat=accessories">ອຸປະກອນທັງໝົດ</a></li></ul></div>
        <a class="mega-feature" href="film.html"><b>ຟິມຫຸ້ມສີລົດຖີບ ເລືອກສີໄດ້ເອງ</b><span>ລອງອອກແບບ</span></a>
      </div></div>
    </li>
    <li class="nav-item"><a href="catalogue.html?cat=gear">ເຄື່ອງນຸ່ງ</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ໝວກ</h4><ul><li><a href="catalogue.html?cat=helmet">ໝວກກັນກະທົບ</a></li></ul></div>
        <div><h4>ເຄື່ອງນຸ່ງ</h4><ul><li><a href="catalogue.html?cat=apparel">ເສື້ອ ຖົງມື ເກີບ</a></li></ul></div>
      </div></div>
    </li>
    <li class="nav-item"><a href="catalogue.html?cat=outdoor">Outdoor/Lifestyle</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ກາງແຈ້ງ</h4><ul><li><a href="catalogue.html?cat=camping">ແຄມປິ້ງ & ເດີນປ່າ</a></li></ul></div>
        <div><h4>Lifestyle</h4><ul><li><a href="catalogue.html?cat=lifestyle-wear">ເສື້ອຜ້າ Lifestyle</a></li><li><a href="catalogue.html?cat=lifestyle-gear">ກະເປົາ ແກ້ວ & ຂອງໃຊ້</a></li></ul></div>
        <div><h4>ອື່ນໆ</h4><ul><li><a href="catalogue.html?cat=outdoor-other">Outdoor ອື່ນໆ</a></li><li><a href="catalogue.html?cat=outdoor">Outdoor/Lifestyle ທັງໝົດ</a></li></ul></div>
      </div></div>
    </li>
    <li class="nav-item"><a href="service.html">Workshop</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ແພັກເກດ Service</h4><ul><li><a href="service.html#basic">Basic</a></li><li><a href="service.html#standard">Standard</a></li><li><a href="service.html#ultimate">Ultimate</a></li></ul></div>
        <div><h4>ບໍລິການອື່ນ</h4><ul><li><a href="service.html">ສ້ອມແປງທົ່ວໄປ</a></li><li><a href="film.html">ຟິມຫຸ້ມສີ</a></li></ul></div>
        <div><h4>ການຈອງ</h4><ul><li><a href="service.html#book">ຈອງຄິວອອນລາຍ</a></li><li><a href="account.html">ເບິ່ງປະຫວັດສ້ອມ</a></li></ul></div>
      </div></div>
    </li>
    <li class="nav-item"><a href="rental.html">ເຊົ່າລົດ</a></li>
    <li class="nav-item"><a href="catalogue.html?cat=used">ມືສອງ</a></li>
    <li class="nav-item"><a href="consign.html">ຝາກຂາຍ</a></li>
    <li class="nav-item"><a href="events.html">ກິດຈະກຳ</a>
      <div class="mega"><div class="wrap mega-inner">
        <div><h4>ກິດຈະກຳ</h4><ul><li><a href="events.html">ກິດຈະກຳທັງໝົດ</a></li><li><a href="events.html?type=CYCLING">ປັ່ນລົດຖີບ</a></li><li><a href="events.html?type=RUNNING">ແລ່ນ</a></li><li><a href="events.html?type=COMMUNITY">ກິດຈະກຳຊຸມຊົນ</a></li><li><a href="events.html?type=WORKSHOP">Workshop</a></li></ul></div>
        <div><h4>ການສະໝັກ</h4><ul><li><a href="events.html">ສະໝັກເຂົ້າຮ່ວມ</a></li><li><a href="my-registrations.html">ການສະໝັກຂອງຂ້ອຍ</a></li></ul></div>
        <div><h4>ຜົນການແຂ່ງຂັນ</h4><ul><li><a href="events-results.html">ເບິ່ງຜົນການແຂ່ງຂັນ</a></li></ul></div>
      </div></div>
    </li>
    <li class="nav-item sale push"><a href="catalogue.html?sale=1">Sale</a></li>
  </ul>
</nav>

<div class="collect">
  <div class="wrap">
    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M3 9l9-6 9 6v11H3z"/><path d="M9 20v-6h6v6"/></svg>
    <span>ຮັບສິນຄ້າທີ່: <strong>Sevenday Bike ວຽງຈັນ</strong> · <span data-shop="hours"></span></span>
    <a href="store.html">ເບິ່ງແຜນທີ່</a>
  </div>
</div>`;
  const BOTTOM = `<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a href="index.html" class="logo"><span class="logo-mark">7</span><span class="logo-text">Sevenday Bike</span></a>
        <p><span>ຮ້ານລົດຖີບ ແລະ Workshop ທີ່ນະຄອນຫຼວງວຽງຈັນ.</span> <span data-shop="hours"></span></p>
        <div class="social"><a href="#" data-social="facebook" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z"/></svg></a><a href="#" data-social="tiktok" target="_blank" rel="noopener" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a8 8 0 0 0 4.7 1.5V6.8a4.7 4.7 0 0 1-4.7-4.8z"/></svg></a><a href="#" data-social="whatsapp" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.2-1.4A9.9 9.9 0 1 0 12 2zm0 18.1c-1.5 0-3-.4-4.2-1.2l-.3-.2-3.1.8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.1zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.7-.3-1.4-.7-2-1.3-.6-.5-1-1.1-1.3-1.7-.1-.2 0-.4.1-.5l.4-.4.3-.4.1-.4-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.3-.9 2.1.1.9.4 1.8 1 2.6 1.1 1.6 2.5 2.9 4.2 3.7.5.2 1 .4 1.4.5.6.2 1.2.2 1.7.1.6-.1 1.2-.5 1.5-1 .2-.3.2-.7.1-1-.1-.1-.3-.2-.5-.3z"/></svg></a></div>
      </div>
      <div><h4>ສິນຄ້າ</h4><ul><li><a href="catalogue.html?cat=bikes">ລົດຖີບ</a></li><li><a href="catalogue.html?cat=parts">ອາໄຫຼ່</a></li><li><a href="catalogue.html?cat=accessories">ອຸປະກອນ</a></li><li><a href="catalogue.html?cat=outdoor">Outdoor/Lifestyle</a></li><li><a href="catalogue.html?cat=used">ມືສອງ</a></li><li><a href="catalogue.html?sale=1">Sale</a></li></ul></div>
      <div><h4>Workshop</h4><ul><li><a href="service.html">ແພັກເກດ Service</a></li><li><a href="service.html#book">ຈອງຄິວ</a></li><li><a href="film.html">ຟິມຫຸ້ມສີ</a></li><li><a href="rental.html">ເຊົ່າລົດ</a></li></ul></div>
      <div><h4>ກິດຈະກຳ</h4><ul><li><a href="events.html">ກິດຈະກຳທັງໝົດ</a></li><li><a href="my-registrations.html">ການສະໝັກຂອງຂ້ອຍ</a></li><li><a href="events-results.html">ຜົນການແຂ່ງຂັນ</a></li></ul></div>
      <div><h4>ບັນຊີ</h4><ul><li><a href="login.html">ເຂົ້າສູ່ລະບົບ</a></li><li><a href="account.html">ປະຫວັດການສັ່ງຊື້</a></li><li><a href="account.html">ແຕ້ມສະສົມ</a></li><li><a href="cart.html">ກະຕ່າ</a></li></ul></div>
      <div><h4>ກ່ຽວກັບຮ້ານ</h4><ul><li><a href="about.html">ກ່ຽວກັບເຮົາ</a></li><li><a href="store.html">ທີ່ຕັ້ງຮ້ານ</a></li><li><a href="contact.html">ຕິດຕໍ່</a></li></ul></div>
    </div>
    <div class="foot-bottom">
      <span>© 2026 Sevenday Bike, ວຽງຈັນ</span>
      <div class="pay"><span>BCEL One</span><span>LAK</span><span>THB</span><span>USD</span><span>ເງິນສົດ</span></div>
    </div>
  </div>
</footer>

<!-- Mobile drawer -->
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-bg" onclick="toggleDrawer(false)"></div>
  <div class="drawer-panel" role="dialog" aria-label="ເມນູ">
    <div class="drawer-top">ເມນູ<button aria-label="ປິດ" onclick="toggleDrawer(false)">✕</button></div>
    <div class="sd-drawer-prefs">
      <div><small>ພາສາ</small><div class="sd-seg" role="group" aria-label="ພາສາ" translate="no"><button type="button" data-lang="lo">ລາວ</button><button type="button" data-lang="th">ไทย</button><button type="button" data-lang="en">EN</button></div></div>
      <div><small>ສະກຸນເງິນ</small><div class="sd-seg" role="group" aria-label="ສະກຸນເງິນ" translate="no"><button type="button" data-cur="LAK">₭ LAK</button><button type="button" data-cur="THB">฿ THB</button><button type="button" data-cur="USD">$ USD</button></div></div>
    </div>
    <details><summary>ລົດຖີບ</summary><ul><li><a href="catalogue.html?cat=mtb">ລົດເສືອພູເຂົາ</a></li><li><a href="catalogue.html?cat=road">ລົດເສືອໝອບ / Gravel</a></li><li><a href="catalogue.html?cat=city">ລົດທົ່ວໄປ / City / ພັບ</a></li><li><a href="catalogue.html?cat=kids">ລົດເດັກນ້ອຍ</a></li><li><a href="catalogue.html?cat=ebike">ລົດໄຟຟ້າ</a></li><li><a href="catalogue.html?cat=bikes">ທັງໝົດ</a></li></ul></details>
    <details><summary>ອາໄຫຼ່</summary><ul><li><a href="catalogue.html?cat=drivetrain">ລະບົບຂັບ & ເກຍ</a></li><li><a href="catalogue.html?cat=brake">ເບຣກ</a></li><li><a href="catalogue.html?cat=wheel">ລໍ້ & ຢາງ</a></li><li><a href="catalogue.html?cat=cockpit">ແຮນ ເບາະ ບັນໄດ</a></li><li><a href="catalogue.html?cat=frame">ເຟຣມ & ໂຊັກ</a></li><li><a href="catalogue.html?cat=parts-other">ອາໄຫຼ່ອື່ນໆ</a></li><li><a href="catalogue.html?cat=parts">ທັງໝົດ</a></li></ul></details>
    <details><summary>ອຸປະກອນ</summary><ul><li><a href="catalogue.html?cat=lights">ໄຟ</a></li><li><a href="catalogue.html?cat=locks">ລັອກລົດ</a></li><li><a href="catalogue.html?cat=tools">ສູບລົມ ເຄື່ອງມື ນ້ຳມັນ</a></li><li><a href="catalogue.html?cat=travel">ກະເປົາ ກະຕິກ ຂາຈັບ ໄມ</a></li><li><a href="catalogue.html?cat=energy">Energy</a></li><li><a href="catalogue.html?cat=protection">Protection</a></li><li><a href="catalogue.html?cat=acc-other">ອຸປະກອນອື່ນໆ</a></li><li><a href="catalogue.html?cat=accessories">ທັງໝົດ</a></li></ul></details>
    <details><summary>ເຄື່ອງນຸ່ງ</summary><ul><li><a href="catalogue.html?cat=helmet">ໝວກກັນກະທົບ</a></li><li><a href="catalogue.html?cat=apparel">ເສື້ອ ຖົງມື ເກີບ</a></li></ul></details>
    <details><summary>Outdoor/Lifestyle</summary><ul><li><a href="catalogue.html?cat=camping">ແຄມປິ້ງ & ເດີນປ່າ</a></li><li><a href="catalogue.html?cat=lifestyle-wear">ເສື້ອຜ້າ Lifestyle</a></li><li><a href="catalogue.html?cat=lifestyle-gear">ກະເປົາ ແກ້ວ & ຂອງໃຊ້</a></li><li><a href="catalogue.html?cat=outdoor-other">Outdoor ອື່ນໆ</a></li><li><a href="catalogue.html?cat=outdoor">ທັງໝົດ</a></li></ul></details>
    <a class="d-link" href="service.html">Workshop</a>
    <a class="d-link" href="rental.html">ເຊົ່າລົດ</a>
    <a class="d-link" href="catalogue.html?cat=used">ມືສອງ</a>
    <a class="d-link" href="consign.html">ຝາກຂາຍ</a>
    <a class="d-link" href="events.html">ກິດຈະກຳ</a>
    <a class="d-link" href="my-registrations.html">ການສະໝັກຂອງຂ້ອຍ</a>
    <a class="d-link" href="catalogue.html?sale=1">Sale</a>
    <a class="d-link" href="store.html">ທີ່ຕັ້ງຮ້ານ</a>
    <a class="d-link" href="login.html">ບັນຊີ</a>
  </div>
</div>

<div class="toast" id="toast" role="status"></div>`;
  document.head.insertAdjacentHTML('beforeend', '<style id="sd-layout-css">' + CSS + '</style>');
  if (!document.querySelector('header.header')) document.body.insertAdjacentHTML('afterbegin', TOP);
  if (!document.querySelector('footer.footer')) document.body.insertAdjacentHTML('beforeend', BOTTOM);
  /* ຕັ້ງຄ່າຄຸກກີ້ + ສະຖິຕິ (ເກັບສະເພາະເມື່ອລູກຄ້າຍອມຮັບ) */
  if (!document.getElementById('sd-consent-js')) { const s = document.createElement('script'); s.id = 'sd-consent-js'; s.src = 'consent.js?v=1'; s.defer = true; document.head.appendChild(s); }
})();

/* ── ໂຫຼດໄວ: ສຳເນົາສິນຄ້າ + ຮູບ ຢູ່ໃນ GitHub Pages (data/catalog.json, img/p/*.webp)
   GitHub Action ອັບເດດທຸກ 15 ນາທີ. ໜ້າເວັບສະແດງຈາກສຳເນົາທັນທີ ແລ້ວດຶງຂໍ້ມູນສົດຈາກ POS ຢູ່ເບື້ອງຫຼັງ.
   ຮູບທີ່ຍັງບໍ່ທັນຢູ່ໃນສຳເນົາ (ຫາກໍອັບໂຫຼດ) ຍັງໃຊ້ລິ້ງ Google ຄືເກົ່າ. ── */
let SD_IMGS = null, SD_IMG_BASE = 'img/p/';   // ຮູບ WebP: Cloudflare R2 (img_base ໃນ catalog.json) ຫຼື GitHub (img/p/)
const SD_CAT = (function(){
  try {
    ['https://script.google.com', 'https://script.googleusercontent.com', 'https://lh3.googleusercontent.com'].forEach(h => {
      const l = document.createElement('link'); l.rel = 'preconnect'; l.href = h; l.crossOrigin = ''; document.head.appendChild(l); });
    return fetch('data/catalog.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null)
      .then(c => { if (c && c.imgs) SD_IMGS = c.imgs; if (c && c.img_base) SD_IMG_BASE = c.img_base; return c; }).catch(() => null);
  } catch (_) { return Promise.resolve(null); }
})();
/* ລໍສຳເນົາສູງສຸດ 1.5 ວິນາທີ — ຊ້າກວ່ານັ້ນ ໃຊ້ API ຕາມປົກກະຕິ */
function sdCatalog(){ return Promise.race([SD_CAT, new Promise(r => setTimeout(() => r(null), 1500))]); }
/* ລິ້ງຮູບ Google Drive → ຮູບ WebP ໃນເວັບເອງ (ຖ້າມີແລ້ວ) */
function sdImgUrl(s){
  if (!SD_IMGS || !s) return s;
  return String(s).replace(/https:\/\/lh3\.googleusercontent\.com\/d\/([\w-]{10,})(?:=w(\d+))?/g, (m, id, w) => {
    const ss = SD_IMGS[id]; if (!ss || !ss.length) return m;
    w = +w || 800;
    const want = w <= 800 ? 600 : (w <= 1600 || !ss.includes(1920)) ? 1200 : 1920;
    return SD_IMG_BASE + id + '-' + (ss.includes(want) ? want : Math.max(...ss)) + '.webp';
  });
}
(function(){
  const _f = window.fetch.bind(window), TTL = 180000;
  const json = body => new Response(body, { headers: { 'Content-Type': 'application/json' } });
  window.fetch = async function(url, opt){
    const u = String(url), act = (u.match(/[?&]action=([\w.]+)/) || [])[1];
    if ((opt && opt.method === 'POST') || !/(script\.google\.com|xukczixtojfmqhxepxwi\.supabase\.co)/.test(u) || !/^(getProducts|getProduct|getSiteConfig)$/.test(act || '')) return _f(url, opt);
    const cat = await sdCatalog();
    if (act !== 'getProducts') { const r = await _f(url, opt); return new Response(sdImgUrl(await r.text()), { status: r.status, headers: { 'Content-Type': 'application/json' } }); }
    const key = 'sd_api_' + u.replace(/^.*\?/, '');
    try { const c = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (c && Date.now() - c.t < TTL) return json(sdImgUrl(c.body)); } catch(_){}
    const live = _f(url, opt).then(async r => { const body = await r.text();
      if (!r.ok || JSON.parse(body).ok !== true) throw new Error('API ' + r.status);
      try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), body })); } catch(_){}
      return body; });
    // ໜ້າກະຕ່າ/ຈ່າຍເງິນ ຕ້ອງການລາຄາ-ສະຕັອກສົດສະເໝີ
    if (cat && Array.isArray(cat.products) && cat.products.length && !/cart|checkout/.test(location.pathname)) {
      const lim = +(u.match(/[?&]limit=(\d+)/) || [])[1] || 24;
      live.then(() => document.dispatchEvent(new Event('productsfresh'))).catch(() => {});
      return json(sdImgUrl(JSON.stringify({ ok: true, data: { data: cat.products.slice(0, lim), meta: { total: cat.products.length, snapshot: cat.t } } })));
    }
    return json(sdImgUrl(await live));
  };
})();

const SUBS = {"mtb": ["bikes", "ລົດເສືອພູເຂົາ"], "road": ["bikes", "ລົດເສືອໝອບ / Gravel"], "city": ["bikes", "ລົດທົ່ວໄປ / City / ພັບ"], "kids": ["bikes", "ລົດເດັກນ້ອຍ"], "ebike": ["bikes", "ລົດໄຟຟ້າ"], "used": ["used", "ມືສອງ"], "drivetrain": ["parts", "ລະບົບຂັບ & ເກຍ"], "brake": ["parts", "ເບຣກ"], "wheel": ["parts", "ລໍ້ & ຢາງ"], "cockpit": ["parts", "ແຮນ ເບາະ ບັນໄດ"], "frame": ["parts", "ເຟຣມ & ໂຊັກ"], "parts-other": ["parts", "ອາໄຫຼ່ອື່ນໆ"], "lights": ["accessories", "ໄຟ"], "locks": ["accessories", "ລັອກລົດ"], "tools": ["accessories", "ສູບລົມ ເຄື່ອງມື ນ້ຳມັນ"], "travel": ["accessories", "ກະເປົາ ກະຕິກ ຂາຈັບ ໄມ"], "energy": ["accessories", "Energy"], "protection": ["accessories", "Protection"], "acc-other": ["accessories", "ອຸປະກອນອື່ນໆ"], "helmet": ["gear", "ໝວກກັນກະທົບ"], "apparel": ["gear", "ເສື້ອ ຖົງມື ເກີບ"], "camping": ["outdoor", "ແຄມປິ້ງ & ເດີນປ່າ"], "lifestyle-wear": ["outdoor", "ເສື້ອຜ້າ Lifestyle"], "lifestyle-gear": ["outdoor", "ກະເປົາ ແກ້ວ & ຂອງໃຊ້"], "outdoor-other": ["outdoor", "Outdoor ອື່ນໆ"]};
const GROUPS = {"bikes":"ລົດຖີບ","parts":"ອາໄຫຼ່","accessories":"ອຸປະກອນ","gear":"ເຄື່ອງນຸ່ງ","outdoor":"Outdoor/Lifestyle","used":"ມືສອງ"};
const API_URL    = 'https://xukczixtojfmqhxepxwi.supabase.co/functions/v1/web-api';
const API_SECRET = window.SD_API_KEY;

/* ── ຂໍ້ມູນຮ້ານ: ແກ້ໄຂບ່ອນນີ້ບ່ອນດຽວ ທຸກໜ້າຈະປ່ຽນຕາມ ── */
const SHOP = {
  name: 'Sevenday Bike',
  phone: '020 9884 4344',
  whatsapp: '8562098844344',
  email: 'Lock.xayasing2021@gmail.com',
  address: 'ບ້ານ ນາໄຊ, ເມືອງ ໄຊເສດຖາ, ນະຄອນຫຼວງວຽງຈັນ',
  address0: 'ບ້ານ ນາໄຊ, ເມືອງ ໄຊເສດຖາ, ນະຄອນຫຼວງວຽງຈັນ',
  mapUrl: 'https://maps.app.goo.gl/NPF26zNDqQ4isNP28',
  hours: 'ເປີດທຸກມື້ 09:00–18:00',
  bank: 'BCEL One · KITTIPHAN XAYASING MR · 013120001235446001',
  bankNo: '013120001235446001'
};

/* POST ໄປ Apps Script: ໃຊ້ text/plain ເພື່ອບໍ່ໃຫ້ຕິດ CORS preflight */
async function apiPost(action, data){
  const r = await fetch(`${API_URL}?action=${action}&secret=${API_SECRET}`, { method:'POST', body: JSON.stringify({ action, secret: API_SECRET, ...data }) });
  const j = await r.json();
  if (j.ok === false) throw new Error(j.error || 'API error');
  return j.data !== undefined ? j.data : j;
}
/* ── ຕັ້ງຄ່າໜ້າເວັບຈາກ Admin (ໂລໂກ້, ສະໄລ້, ເວລາເປີດ-ປິດ, ຂໍ້ມູນຕິດຕໍ່) ──
   ເກັບໄວ້ໃນເຄື່ອງ 5 ນາທີ ເພື່ອໃຫ້ໜ້າເວັບສະແດງທັນທີ ແລ້ວອັບເດດຢູ່ເບື້ອງຫຼັງ */
let SD_SITE = {};
try { SD_SITE = JSON.parse(localStorage.getItem('sd_site') || '{}') || {}; } catch (_) {}
const SD_DAYS = { lo: ['ອາທິດ','ຈັນ','ອັງຄານ','ພຸດ','ພະຫັດ','ສຸກ','ເສົາ'], th: ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสฯ','ศุกร์','เสาร์'], en: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'] };
/* ເວລາເປີດ-ປິດ 7 ວັນ (0 = ອາທິດ) */
function sdHours(){
  const h = Array.isArray(SD_SITE.hours) && SD_SITE.hours.length === 7 ? SD_SITE.hours : null;
  return h || Array.from({ length: 7 }, () => ({ closed: false, open: '09:00', close: '18:00' }));
}
function sdLang(){ return typeof SD_LANG === 'string' ? SD_LANG : 'lo'; }
/* ຂໍ້ຄວາມເວລາເປີດ-ປິດ ຕາມພາສາ ເຊັ່ນ "ເປີດທຸກມື້ 09:00–18:00" ຫຼື "Mon–Sat 09:00–18:00 · Sun closed" */
function sdHoursText(lang){
  lang = lang || sdLang();
  const h = sdHours(), D = SD_DAYS[lang] || SD_DAYS.lo, key = x => x.closed ? 'x' : x.open + '–' + x.close;
  const L = { lo: { all: 'ເປີດທຸກມື້ ', closed: 'ປິດ' }, th: { all: 'เปิดทุกวัน ', closed: 'ปิด' }, en: { all: 'Open daily ', closed: 'closed' } }[lang] || {};
  if (h.every(x => key(x) === key(h[0])) && !h[0].closed) return L.all + key(h[0]);
  const order = [1, 2, 3, 4, 5, 6, 0], groups = [];
  order.forEach(d => { const g = groups[groups.length - 1]; if (g && g.k === key(h[d])) g.days.push(d); else groups.push({ k: key(h[d]), days: [d] }); });
  return groups.map(g => (g.days.length > 1 ? D[g.days[0]] + '–' + D[g.days[g.days.length - 1]] : D[g.days[0]]) + ' ' + (g.k === 'x' ? L.closed : g.k)).join(' · ');
}
/* ລາຄາທີ່ຕັ້ງເປັນກີບ → ສະກຸນທີ່ເລືອກ */
function fmtLak(lak){ if (lak === '' || lak == null || isNaN(lak)) return ''; return currency === 'LAK' ? '₭' + Math.round(+lak).toLocaleString('en-US') : fmtIn(+lak / THB_TO_LAK); }
/* ຂໍ້ຄວາມ 3 ພາສາ → HTML: ຖ້າມີພາສາທີ່ເລືອກ ໃຊ້ເລີຍ (ບໍ່ແປຊ້ຳ), ຖ້າບໍ່ມີ ໃຊ້ລາວ ແລ້ວໃຫ້ຕົວແປອັດຕະໂນມັດຊ່ວຍ */
function sdHtml(o){
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  if (!o) return ''; if (typeof o === 'string') return esc(o);
  const l = sdLang(); if (o[l]) return l === 'lo' ? esc(o.lo) : `<span translate="no">${esc(o[l])}</span>`;
  return esc(o.lo || o.en || o.th || '');
}
function sdText(o){ if (!o) return ''; if (typeof o === 'string') return o; return o[sdLang()] || o.lo || o.en || o.th || ''; }
function applySite(){
  const c = SD_SITE.contact || {};
  if (c.phone) SHOP.phone = c.phone;
  if (c.whatsapp) SHOP.whatsapp = c.whatsapp;
  if (c.email) SHOP.email = c.email;
  if (c.mapUrl) SHOP.mapUrl = c.mapUrl;
  SHOP.address = sdText(c.address) || SHOP.address0;
  SHOP.hours = sdHoursText();
  // ໂລໂກ້
  document.querySelectorAll('.logo-mark').forEach(m => {
    if (SD_SITE.logo) { if (!m.querySelector('img')) m.innerHTML = '<img alt="">'; m.querySelector('img').src = SD_SITE.logo; m.classList.add('has-img'); }
    else if (m.querySelector('img')) { m.textContent = '7'; m.classList.remove('has-img'); }
  });
  if (SD_SITE.logo) { let f = document.querySelector('link[rel="icon"]'); if (!f) { f = document.createElement('link'); f.rel = 'icon'; document.head.appendChild(f); } f.href = SD_SITE.logo; }
  // ໂຊຊຽວ
  const soc = { facebook: c.facebook, tiktok: c.tiktok, whatsapp: SHOP.whatsapp ? 'https://wa.me/' + SHOP.whatsapp : '' };
  document.querySelectorAll('[data-social]').forEach(a => { const u = soc[a.dataset.social]; a.hidden = !u; if (u) a.href = u; });
  fillShop();
}
function fillShop(){ document.querySelectorAll('[data-shop]').forEach(el=>{ const k=el.dataset.shop; if(el.tagName==='A'){ if(k==='phone') el.href='tel:+856'+SHOP.phone.replace(/\s/g,'').replace(/^0/,''); else if(k==='whatsapp') el.href='https://wa.me/'+SHOP.whatsapp; else if(k==='email') el.href='mailto:'+SHOP.email; else if(k==='mapUrl') el.href=SHOP.mapUrl; } if(k!=='mapUrl' && k!=='whatsapp' && !el.children.length){ if(k==='hours'||k==='address') el.setAttribute('translate','no'); el.textContent=k==='hours'?sdHoursText():SHOP[k]; } }); }
(async function loadSite(){
  try{
    const cat = await sdCatalog();
    if (cat) {           // ສະແດງໂລໂກ້/ສະໄລ້ ຈາກສຳເນົາທັນທີ (ຮູບ WebP ໃນເວັບເອງ)
      const base = Object.keys(SD_SITE).length ? SD_SITE : (cat.site || {}), c0 = JSON.parse(sdImgUrl(JSON.stringify(base)));
      if (JSON.stringify(c0) !== JSON.stringify(SD_SITE)) { SD_SITE = c0; applySite(); document.dispatchEvent(new Event('siteconfig')); }
    }
    const t = +localStorage.getItem('sd_site_t') || 0;
    if (Date.now() - t < 5 * 60e3) return;
    const j = await (await fetch(`${API_URL}?action=getSiteConfig&secret=${API_SECRET}`)).json();
    if (!j || j.ok === false) return;
    const c = j.data || {}, changed = JSON.stringify(c) !== JSON.stringify(SD_SITE);
    try { localStorage.setItem('sd_site', JSON.stringify(c)); localStorage.setItem('sd_site_t', String(Date.now())); } catch (_) {}
    if (changed) { SD_SITE = c; applySite(); document.dispatchEvent(new Event('siteconfig')); }
  }catch(_){}
})();
document.addEventListener('langchange', applySite);
/* ── ອັດຕາແລກປ່ຽນ: ດຶງຈາກ POS (Settings: LAK_TO_THB, USD_TO_THB) ຖ້າດຶງບໍ່ໄດ້ ໃຊ້ຄ່າລຸ່ມນີ້ ── */
let THB_TO_LAK = 698;      // 1 ບາດ = ? ກີບ
let USD_PER_THB = 0.031;   // 1 ບາດ = ? ໂດລາ (≈ 32 ບາດ / ໂດລາ)
const CURRENCIES = ['LAK','THB','USD'];
let currency = 'LAK';
try{ currency = localStorage.getItem('sevenday_cur') || 'LAK'; }catch(_){}
if (!CURRENCIES.includes(currency)) currency = 'LAK';
try{ const r = JSON.parse(localStorage.getItem('sd_rates') || 'null'); if (r){ if (r.lak > 0) THB_TO_LAK = r.lak; if (r.usd > 0) USD_PER_THB = r.usd; } }catch(_){}
(async function loadRates(){
  try{
    const c = JSON.parse(localStorage.getItem('sd_rates') || 'null');
    if (c && Date.now() - c.t < 10 * 60e3) return;
    const j = await (await fetch(`${API_URL}?action=getSettings&secret=${API_SECRET}`)).json();
    const d = (j && j.data) || j || {}; const lak = +d.lak_to_thb, usd = +d.usd_to_thb;
    if (!(lak > 0)) return;
    const changed = lak !== THB_TO_LAK || (usd > 0 && usd !== USD_PER_THB);
    THB_TO_LAK = lak; if (usd > 0) USD_PER_THB = usd;
    try{ localStorage.setItem('sd_rates', JSON.stringify({ lak, usd: USD_PER_THB, t: Date.now() })); }catch(_){}
    if (changed) document.dispatchEvent(new Event('currencychange'));
  }catch(_){}
})();
function curSymbol(c){ c = c || currency; return c === 'THB' ? '฿' : c === 'USD' ? '$' : '₭'; }
/* ແປງ ບາດ ↔ ສະກຸນທີ່ເລືອກ (ຕົວເລກ) */
function fromTHB(thb, c){ c = c || currency; return c === 'THB' ? thb : c === 'USD' ? thb * USD_PER_THB : thb * THB_TO_LAK; }
function toTHB(v, c){ if (v === '' || v == null) return null; c = c || currency; return c === 'THB' ? +v : c === 'USD' ? +v / USD_PER_THB : +v / THB_TO_LAK; }

function getCart(){ try{ return JSON.parse(localStorage.getItem('sevenday_cart')) || []; }catch(_){ return []; } }
function setCart(c){ try{ localStorage.setItem('sevenday_cart', JSON.stringify(c)); }catch(_){} updateCartCount(); }
/* ── ຂອງຝາກຂາຍໃນກະຕ່າດຽວກັນ (supabase/129): ຊິ້ນລະ 1 · ສູງສຸດ 3 ຊິ້ນ · ບໍ່ໃຊ້ຄູປ໋ອງ · ຈ່າຍ QR LDB ແຍກຈາກສິນຄ້າປົກກະຕິ ── */
const SD_CONSIGN_MAX = 3;
function sdAddConsign(it){
  const c = getCart();
  if (c.some(x => x.sku === it.code)) return 'dup';
  if (c.filter(x => x.consign).length >= SD_CONSIGN_MAX) return 'max';
  c.push({ sku: it.code, name: it.name, price: Number(it.priceThb) || 0, qty: 1, image: (it.photos && it.photos[0]) || it.image || '',
    category: it.kind === 'bike' ? 'ລົດຖີບມືສອງ' : 'ອາໄຫຼ່/ອຸປະກອນມືສອງ', consign: true, grade: it.grade || '' });
  setCart(c); return 'ok';
}
/* ── ຕົວແທນຂາຍສົ່ງ (POS 181): ໃຊ້ກະຕ່າດຽວກັບລູກຄ້າທົ່ວໄປ — ກະຕ່າ ແລະ ໜ້າສັ່ງຊື້ ດຶງລາຄາສົ່ງຈາກເຊີບເວີທຸກຄັ້ງ
   ບໍ່ເກັບລາຄາສົ່ງໄວ້ໃນເຄື່ອງ · ລູກຄ້າທົ່ວໄປໄດ້ຄຳຕອບ dealer:false ແລະ ໃຊ້ໜ້າເດີມທຸກຢ່າງ ── */
const sdDealer = (function(){
  const KEY = 'sd_dealer', RK = 'sd_dealer_req', API = 'https://xukczixtojfmqhxepxwi.supabase.co/functions/v1/dealer-web';
  const user = (() => { try { const u = (window.sdUser ? sdUser.get() : JSON.parse(sessionStorage.getItem('sd_user') || 'null')); return u && u.token ? u : null; } catch (_) { return null; } })();
  const get = k => { try { return sessionStorage.getItem(k); } catch (_) { return null; } }, put = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (_) {} };
  const goods = () => getCart().filter(i => !i.consign).map(i => ({ sku: i.sku, qty: i.qty || 1 }));
  const D = { on: false, known: !!user && get(KEY) === user.token, err: '', q: {}, min: 0, terms: '', user };
  let seq = 0;
  D.post = async (op, body) => {
    let r, j;
    try { r = await fetch(API + '?op=' + op, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: user.token }, body)) }); j = await r.json(); }
    catch (_) { throw { code: 'ERROR' }; }
    if (!r.ok || !j.ok) throw { code: j.code || 'ERROR', detail: j.detail || '' };
    return j;
  };
  const off = () => { D.on = D.known = false; D.q = {}; put(KEY, null); };
  D.load = async () => {
    const items = goods(), n = ++seq;
    if (!user || D.retail || !items.length) return;
    try {
      const j = await D.post('quote', { items }); if (n !== seq) return;
      D.err = '';
      if (!j.dealer) off();
      else { D.q = {}; j.items.forEach(x => { D.q[x.sku] = x; }); D.min = Number(j.minOrder || 0); D.terms = j.paymentTerms; D.tier = j.tier || ''; D.lotLeft = j.lotMin && j.tier !== 'A' ? Math.max(0, j.lotMin - j.lotNow) : 0; D.on = D.known = true; put(KEY, user.token); }
    } catch (e) { if (n !== seq) return; D.on = false; D.err = D.known ? e.code : ''; }   // ບໍ່ແມ່ນຕົວແທນ → ເຊີບເວີຂັດຂ້ອງບໍ່ກະທົບການຊື້ປົກກະຕິ
    document.dispatchEvent(new Event('dealerprice'));
  };
  D.wait = () => D.known && !D.on && !D.retail;   // ຮູ້ວ່າເປັນຕົວແທນ ແຕ່ຍັງບໍ່ໄດ້ລາຄາ → ຫ້າມສັ່ງ
  D.line = i => { const q = D.q[i.sku]; if (!q) return { price: i.price, retail: i.price, stock: null, pending: true }; return q.gone ? { price: 0, retail: 0, gone: true } : q; };
  D.sum = list => {
    let retail = 0, total = 0, bad = false;
    list.forEach(i => { const q = D.line(i); retail += Math.round(q.retail * i.qty * 100); total += Math.round(q.price * i.qty * 100); if (q.gone || q.pending || (q.stock != null && q.stock < i.qty)) bad = true; });
    retail /= 100; total /= 100; return { retail, total, off: Math.round((retail - total) * 100) / 100, bad, short: Math.max(0, D.min - total) };
  };
  /* ລະຫັດຄຳສັ່ງຄືເກົ່າຈົນກວ່າກະຕ່າຈະປ່ຽນ ຫຼື ສັ່ງສຳເລັດ → ເນັດຫຼຸດແລ້ວກົດຊ້ຳ ບໍ່ເກີດບິນຊ້ຳ */
  D.order = async p => {
    const items = goods(), sig = JSON.stringify(items); let k = null; try { k = JSON.parse(get(RK) || 'null'); } catch (_) {}
    if (!k || k.sig !== sig) { k = { sig, id: Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('') }; put(RK, JSON.stringify(k)); }
    const r = await D.post('order', Object.assign({ request: k.id, items }, p)); put(RK, null); return r;
  };
  D.off = off;
  return D;
})();
function updateCartCount(){ const el=document.getElementById('cartCount'); if(el) el.textContent=getCart().reduce((s,i)=>s+(i.qty||1),0); }
function fmtIn(thb, c){
  if (thb == null || thb === '' || isNaN(thb)) return '';
  c = c || currency;
  if (c === 'USD') return '$' + (thb * USD_PER_THB).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (c === 'THB') return '฿' + Math.round(thb).toLocaleString('en-US');
  return '₭' + Math.round(thb * THB_TO_LAK).toLocaleString('en-US');
}
function fmt(thb){ return fmtIn(thb, currency); }
function setCurrency(c){
  if (!CURRENCIES.includes(c)) return;
  currency = c; try{ localStorage.setItem('sevenday_cur', c); }catch(_){}
  document.querySelectorAll('[data-cur]').forEach(x => x.classList.toggle('on', x.dataset.cur === c));
  sdPrefLabel();
  document.dispatchEvent(new Event('currencychange'));
}
let _toastT;
function toast(html){ const t=document.getElementById('toast'); if(!t) return; t.innerHTML=html; t.classList.add('show'); clearTimeout(_toastT); _toastT=setTimeout(()=>t.classList.remove('show'),3000); }
function doSearch(e){ e.preventDefault(); const q=document.getElementById('q').value.trim(); if(q) location.href='catalogue.html?q='+encodeURIComponent(q); }
function toggleDrawer(open){ const d=document.getElementById('drawer'); d.classList.toggle('open',open); d.setAttribute('aria-hidden',!open); document.body.style.overflow=open?'hidden':''; }
function iconFor(cat){
  const c=(cat||'').toLowerCase();
  if(/mtb|mountain|ພູ|ภูเขา/.test(c)) return '#i-mtb';
  if(/kid|ເດັກ|เด็ก/.test(c)) return '#i-kid';
  if(/helmet|ໝວກ|หมวก/.test(c)) return '#i-helmet';
  if(/light|ໄຟ|ไฟ/.test(c)) return '#i-light';
  if(/lock|ລັອກ|ล็อค/.test(c)) return '#i-lock';
  if(/ຈັກ|จักร|bike/.test(c)) return '#i-bike';
  return '#i-gear';
}
function mapP(p){
  const name=String(p.name||'');
  return { sku:String(p.sku||''), name, brand:name.split(' ')[0], category:p.category||p.type||'',
    type:p.type||'', price:Number(p.price||p.price_thb||0), was:Number(p.was_price||0)||null,
    stock:Number(p.stock||0), unit:p.unit||'', group:p.group||'', sub:p.sub||'', image:p.image||p.imageUrl||p.image_url||'', sizes:p.sizes||[], colors:p.colors||[], variants:Number(p.variants||0) };
}
function isService(p){ if(p.group==='service') return true; const t=(p.category+' '+p.type).toLowerCase(); return /service|ບໍລິການ|บริการ|ຄ່າ|ค่า/.test(t); }
function apiList(json){ const l=json.products||json.data?.products||json.data?.data||json.data||[]; return Array.isArray(l)?l:[]; }
function card(p){
  const out=p.stock<=0, low=!out&&p.stock<=2;
  const off=p.was&&p.was>p.price?Math.round((1-p.price/p.was)*100):0;
  const badges=[off?`<span class="badge b-off">-${off}%</span>`:'',low?`<span class="badge b-low">ໃກ້ໝົດ</span>`:'',out?`<span class="badge b-out">ໝົດ</span>`:''].join('');
  const img=p.image?`<img src="${sdImgUrl(p.image)}" alt="${p.name}" loading="lazy" decoding="async">`:`<svg viewBox="0 0 120 70" aria-hidden="true"><use href="${iconFor(p.category+' '+p.name)}"/></svg>`;
  const href=`product.html?sku=${encodeURIComponent(p.sku)}`;
  const sz=(p.sizes||[]).slice(0,6), col=(p.colors||[]).length;
  const sizes=(sz.length||col)?`<div class="sizes">${col>1?`<span>${col} ສີ</span>`:''}${sz.map(s=>`<span>${s}</span>`).join('')}</div>`:'';
  return `<article class="card ${off?'on-sale':''}"><a class="card-img" href="${href}"><div class="badges">${badges}</div>${img}</a>
    <span class="card-brand">${p.brand||''}</span><a class="card-name" href="${href}">${p.name}</a>
    <div class="price"><span class="now">${fmt(p.price)}</span>${off?`<span class="was">${fmt(p.was)}</span>`:''}</div>${sizes}
    ${p.variants&&!out?`<button class="add-btn" onclick="location.href='${href}'">ເລືອກສີ / ຂະໜາດ</button>`
      :`<button class="add-btn" ${out?'disabled':''} onclick="quickAdd('${encodeURIComponent(p.sku)}')">${out?'ສິນຄ້າໝົດ':'ໃສ່ກະຕ່າ'}</button>`}</article>`;
}
window._catalog = [];
function addItem(p, qty){
  const cart=getCart(); const row=cart.find(i=>i.sku===p.sku);
  if(row) row.qty+=qty||1; else cart.push({sku:p.sku,name:p.name,price:p.price,qty:qty||1,image:p.image||'',category:p.category||''});
  setCart(cart); toast(`ເພີ່ມ ${p.name} ໃສ່ກະຕ່າແລ້ວ <a href="cart.html">ເບິ່ງກະຕ່າ</a>`);
  if (window.sdTrack) sdTrack('add_to_cart', { sku: p.sku, name: p.name, value: (+p.price || 0) * (qty || 1) });
}
function quickAdd(enc){ const sku=decodeURIComponent(enc); const p=window._catalog.find(x=>x.sku===sku); if(p) addItem(p,1); }

document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-cur]').forEach(b=>{
    b.classList.toggle('on',b.dataset.cur===currency);
    b.onclick=()=>setCurrency(b.dataset.cur);
  });
  document.querySelectorAll('[data-lang]').forEach(b=>{
    b.classList.toggle('on',b.dataset.lang===SD_LANG);
    b.onclick=()=>setLang(b.dataset.lang);
  });
  sdPrefLabel();
  try{ const u=window.sdUser?sdUser.get():JSON.parse(sessionStorage.getItem('sd_user')||'null'); if(u){ document.getElementById('accLink').href='account.html'; document.getElementById('accLabel').textContent=(u.name||'ບັນຊີ').split(' ')[0]; } }catch(_){}
  const q=new URLSearchParams(location.search).get('q'); if(q&&document.getElementById('q')) document.getElementById('q').value=q;
  updateCartCount(); applySite();
});

/* ── ພາສາ: ລາວ (ຕົ້ນສະບັບ) / ไทย / English ──
   ໜ້າເວັບຂຽນເປັນພາສາລາວ. ເມື່ອເລືອກພາສາອື່ນ ຈະແປຂໍ້ຄວາມທີ່ພົບໃນ SD_DICT (i18n.js) ອັດຕະໂນມັດ
   ລວມທັງຂໍ້ຄວາມທີ່ໜ້າເວັບສ້າງຂຶ້ນພາຍຫຼັງ. ຂໍ້ຄວາມທີ່ບໍ່ມີໃນ i18n.js ຈະສະແດງເປັນລາວຄືເກົ່າ. */
const SD_LANGS = ['lo', 'th', 'en'];
let SD_LANG = 'lo';
try { SD_LANG = localStorage.getItem('sevenday_lang') || 'lo'; } catch (_) {}
{ const q = new URLSearchParams(location.search).get('lang'); if (q && SD_LANGS.includes(q)) { SD_LANG = q; try { localStorage.setItem('sevenday_lang', q); } catch (_) {} } }
if (!SD_LANGS.includes(SD_LANG)) SD_LANG = 'lo';

const sdI18n = (function () {
  const LAO = /[຀-໿]/;
  // ຂຽນລາວໄດ້ຫຼາຍແບບແຕ່ເບິ່ງຄືກັນ → ປັບໃຫ້ເປັນແບບດຽວກ່ອນທຽບກັບຄຳແປ
  // (ຫມ/ໝ, ຫນ/ໜ, ຫລ/ຫຼ, ໍາ/ຳ, ວັນນະຍຸດກ່ອນ/ຫຼັງສະຫຼະເທິງ, ຕົວອັກສອນເບິ່ງບໍ່ເຫັນ, ຍະຫວ່າງ)
  const norm = s => String(s).normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/\u0EAB\u0EA1/g, '\u0EDD').replace(/\u0EAB\u0E99/g, '\u0EDC').replace(/\u0EAB\u0EA5/g, '\u0EAB\u0EBC')
    .replace(/\u0ECD\u0EB2/g, '\u0EB3')
    .replace(/([\u0EC8-\u0ECB])([\u0EB1\u0EB4-\u0EB7\u0EBB\u0ECD])/g, '$2$1')
    .replace(/\s+/g, ' ').trim();
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const tNodes = new WeakMap();   // text node → { src, out }
  const aNodes = new WeakMap();   // element → { attr: { src, out } }
  let maps = {}, pats = {}, frags = {};

  function prepare() {
    const D = window.SD_DICT || {};
    ['th', 'en'].forEach(l => {
      const m = new Map(), p = [];
      Object.keys(D).forEach(k => {
        const v = D[k] && D[k][l]; if (!v) return;
        const nk = norm(k);
        if (nk.includes('{0}')) {
          const parts = nk.split('{0}').map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          p.push({ re: new RegExp('^' + parts.join('(.+?)') + '$'), out: v, n: nk.length });
        } else m.set(nk, v);
      });
      p.sort((a, b) => b.n - a.n);
      maps[l] = m; pats[l] = p;
      frags[l] = Object.entries((window.SD_FRAGS || {})[l] || {}).map(([a, b]) => [norm(a), b]).sort((a, b) => b[0].length - a[0].length);
    });
  }

  function tr(s, lang) {
    lang = lang || SD_LANG;
    if (lang === 'lo' || s == null) return s;
    const str = String(s);
    if (!LAO.test(str)) return str;
    if (!maps[lang]) prepare();
    const lead = str.match(/^\s*/)[0], tail = str.match(/\s*$/)[0];
    const k = norm(str);
    let v = maps[lang].get(k);
    if (v === undefined) {
      for (const p of pats[lang]) {
        const m = k.match(p.re);
        if (m) { let i = 1; v = p.out.replace(/\{0\}/g, () => tr(m[i++], lang)); break; }
      }
    }
    if (v === undefined && /[\r\n]/.test(str)) {
      // ຂໍ້ຄວາມຫຼາຍແຖວ (ເຊັ່ນ ລາຍລະອຽດງານທີ່ແອດມິນພິມ) → ແປເທື່ອລະແຖວ ເພື່ອຮັກສາການຂຶ້ນແຖວໃໝ່
      return str.split('\n').map(line => tr(line, lang)).join('\n');
    }
    if (v === undefined) {
      // ແປສ່ວນຍ່ອຍ (ເດືອນ, ຫົວໜ່ວຍ...) ຖ້າບໍ່ພົບທັງປະໂຫຍກ
      let out = k, hit = false;
      for (const [a, b] of frags[lang]) if (out.includes(a)) { out = out.split(a).join(b); hit = true; }
      if (!hit) return str;
      v = out;
    }
    return lead + v + tail;
  }

  function doText(n) {
    const rec = tNodes.get(n);
    const cur = n.nodeValue;
    let src;
    if (rec && cur === rec.out) src = rec.src;        // ເຮົາແປໄວ້ແລ້ວ
    else src = cur;                                    // ໃໝ່ ຫຼື ໜ້າເວັບປ່ຽນຂໍ້ຄວາມ
    if (!rec && !LAO.test(src)) return;
    const out = SD_LANG === 'lo' ? src : tr(src);
    tNodes.set(n, { src, out });
    if (out !== cur) n.nodeValue = out;
  }
  function doAttrs(el) {
    let rec = aNodes.get(el);
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a), r = rec && rec[a];
      const src = r && cur === r.out ? r.src : cur;
      if (!r && !LAO.test(src)) continue;
      const out = SD_LANG === 'lo' ? src : tr(src);
      if (!rec) { rec = {}; aNodes.set(el, rec); }
      rec[a] = { src, out };
      if (out !== cur) el.setAttribute(a, out);
    }
    if (el.tagName === 'INPUT' && /^(button|submit|reset)$/i.test(el.type) && el.value) {
      const r = rec && rec.value, cur = el.value, src = r && cur === r.out ? r.src : cur;
      if (r || LAO.test(src)) { const out = SD_LANG === 'lo' ? src : tr(src); if (!rec) { rec = {}; aNodes.set(el, rec); } rec.value = { src, out }; if (out !== cur) el.value = out; }
    }
  }
  function skip(el) {
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      if (SKIP[e.tagName] || e.isContentEditable || e.getAttribute('translate') === 'no' || e.classList.contains('notranslate')) return true;
    }
    return false;
  }
  function noTr(el) { return !!(el.closest && el.closest('[translate="no"],.notranslate')); }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (root.parentElement && !skip(root.parentElement)) doText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && skip(root)) { if (root.tagName === 'TEXTAREA' && !noTr(root)) doAttrs(root); return; }
    if (root.nodeType === 1) doAttrs(root);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        if (n.nodeType !== 1) return NodeFilter.FILTER_ACCEPT;
        if (n.getAttribute('translate') === 'no' || n.classList.contains('notranslate')) return NodeFilter.FILTER_REJECT;
        if (SKIP[n.tagName]) { if (n.tagName === 'TEXTAREA') doAttrs(n); return NodeFilter.FILTER_REJECT; }
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    let n; while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  let busy = false;
  const mo = new MutationObserver(list => {
    if (busy) return;
    busy = true;
    try {
      for (const m of list) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') { if (m.target.parentElement && !skip(m.target.parentElement)) doText(m.target); }
        else if (m.type === 'attributes' && !noTr(m.target)) doAttrs(m.target);
      }
    } finally { busy = false; mo.takeRecords(); }
  });

  function apply() {
    busy = true;
    try { walk(document.head && document.head.querySelector('title')); walk(document.body); }
    finally { busy = false; mo.takeRecords(); }
  }
  function start() {
    document.documentElement.lang = SD_LANG;
    if (SD_LANG === 'th' && !document.getElementById('sd-font-th')) {
      document.head.insertAdjacentHTML('beforeend', '<link id="sd-font-th" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700;800&display=swap">');
    }
    if (SD_LANG !== 'lo' || start.ran) apply();
    if (!start.ran) {
      mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('value') });
      start.ran = true;
    }
  }
  return { tr, start, apply, prepare };
})();

/* ຂໍ້ຄວາມໃນ alert / confirm / prompt ກໍແປນຳ */
['alert', 'confirm', 'prompt'].forEach(fn => {
  const orig = window[fn];
  if (typeof orig === 'function') window[fn] = function (msg, ...rest) { return orig.call(window, sdI18n.tr(msg), ...rest); };
});
function sdT(s) { return sdI18n.tr(s); }
function sdPrefLabel() {
  const el = document.getElementById('sdPrefM');
  if (el) el.textContent = ({ lo: 'ລາວ', th: 'ไทย', en: 'EN' })[SD_LANG] + ' · ' + curSymbol();
}
function setLang(l) {
  if (!SD_LANGS.includes(l) || l === SD_LANG) return;
  SD_LANG = l;
  try { localStorage.setItem('sevenday_lang', l); } catch (_) {}
  document.querySelectorAll('[data-lang]').forEach(x => x.classList.toggle('on', x.dataset.lang === l));
  sdPrefLabel();
  sdI18n.start();
  document.dispatchEvent(new Event('langchange'));
}
sdI18n.start();

/* ── ລິ້ງແນະນຳຂອງ Creator (POS 178): ?ref=CODE ──
   • ຈື່ໄວ້ໃນການເຂົ້າເວັບຄັ້ງນີ້ · ຖ້າລູກຄ້າຍອມຮັບຄຸກກີ້ການຕະຫຼາດ ຈຶ່ງຈື່ຂ້າມມື້ (ອາຍຸລິ້ງກຳນົດຢູ່ຖານຂໍ້ມູນ)
   • ກົດລິ້ງຫຼ້າສຸດຊະນະ · ຜູກກັບຄຳສັ່ງຊື້ຫຼັງບິນບັນທຶກແລ້ວ — ຜິດພາດບໍ່ມີຜົນກັບການສັ່ງຊື້ */
const SD_CR_API = 'https://xukczixtojfmqhxepxwi.supabase.co/functions/v1/creator-web';
const sdCreator = (() => {
  const K = 'sd_ref', P = 'sd_ref_wait';
  const rd = (s, k) => { try { return JSON.parse(s.getItem(k) || 'null'); } catch (_) { return null; } };
  const wr = (s, k, v) => { try { v ? s.setItem(k, JSON.stringify(v)) : s.removeItem(k); } catch (_) {} };
  const post = (op, body) => fetch(SD_CR_API + '?op=' + op, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => { if (!r.ok && r.status !== 400) throw new Error(r.status); return r.json(); });
  const mkt = () => { const c = rd(localStorage, 'sd_consent'); return !!(c && c.m); };
  const get = () => rd(sessionStorage, K) || (mkt() ? rd(localStorage, K) : null);
  const flush = () => { const w = rd(localStorage, P); if (!w) return; if (Date.now() - w.at > 864e5) { wr(localStorage, P, null); return; }
    return post('attach', { request: w.request, code: w.code, seen: w.seen }).then(() => wr(localStorage, P, null)).catch(() => {}); };
  function attach(request) { const r = get(); if (!r) return; wr(localStorage, P, { request, code: r.c, seen: r.t, at: Date.now() }); return flush(); }
  document.addEventListener('sdconsent', e => { const r = rd(sessionStorage, K); if (e.detail && e.detail.marketing) { if (r) wr(localStorage, K, r); } else wr(localStorage, K, null); });
  try {
    const q = new URLSearchParams(location.search), c = (q.get('ref') || '').toUpperCase();
    if (/^[A-Z2-9]{6}$/.test(c)) {
      const seen = 'sd_rc_' + c + '_' + (q.get('sku') || '');
      if (!rd(sessionStorage, seen)) post('click', { code: c, sku: (q.get('sku') || '').slice(0, 80) }).then(j => {
        if (!j.valid) return; const v = { c, t: Date.now() }; wr(sessionStorage, seen, 1); wr(sessionStorage, K, v); if (mkt()) wr(localStorage, K, v);
      }).catch(() => {});
    }
  } catch (_) {}
  flush();
  return { attach };
})();
