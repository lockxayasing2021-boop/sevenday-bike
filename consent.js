/* Sevenday Bike — ຕັ້ງຄ່າຄຸກກີ້ + ສະຖິຕິການໃຊ້ເວັບ (ເກັບສະເພາະເມື່ອລູກຄ້າກົດຍອມຮັບ)
 * • ເຂົ້າເວັບຄັ້ງທຳອິດ → ແຖບຄຸກກີ້: ຍອມຮັບທັງໝົດ / ປະຕິເສດ / ຕັ້ງຄ່າ · ຈື່ການເລືອກ 6 ເດືອນ
 * • ປະຕິເສດ = ບໍ່ສົ່ງຫຍັງເລີຍ · ຍອມຮັບ "ເພື່ອການວິເຄາະ" = ສົ່ງເຫດການໄປ Supabase (RPC web_track) ບໍ່ມີ IP/ຊື່/ເບີໂທ
 * • ລິ້ງ "ຕັ້ງຄ່າຄຸກກີ້" ທ້າຍເວັບ → ປ່ຽນໃຈໄດ້ທຸກເວລາ (ຖອນ = ລຶບລະຫັດຜູ້ເຂົ້າຊົມ)
 * • ໜ້າອື່ນເອີ້ນ sdTrack(type, {sku,name,q,results,value}) — ບໍ່ມີການຍອມຮັບ = ບໍ່ເຮັດຫຍັງ
 */
(function () {
  'use strict';
  const KEY = 'sd_consent', VER = 1, TTL = 180 * 864e5, IDLE = 30 * 6e4;
  const RPC = 'https://xukczixtojfmqhxepxwi.supabase.co/rest/v1/rpc/web_track';
  const PUB = 'sb_publishable_TA0izlxOFihCICchC93c9A_jk4k4Bb6';
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }, del(k) { try { localStorage.removeItem(k); } catch (_) {} } };
  const lang = () => (typeof sdLang === 'function' ? sdLang() : 'lo');

  const TX = {
    lo: { title: 'ເວັບໄຊນີ້ໃຊ້ຄຸກກີ້', body: 'ເຮົາໃຊ້ຄຸກກີ້ທີ່ຈຳເປັນເພື່ອໃຫ້ເວັບເຮັດວຽກ (ກະຕ່າ, ພາສາ, ສະກຸນເງິນ). ຖ້າທ່ານອະນຸຍາດ ເຮົາຈະເກັບສະຖິຕິວ່າທ່ານເບິ່ງໜ້າ ແລະ ສິນຄ້າໃດ ເພື່ອປັບປຸງເວັບ ແລະ ສິນຄ້າໃນຮ້ານ — ບໍ່ເກັບຊື່ ເບີໂທ ຫຼື IP.', accept: 'ຍອມຮັບທັງໝົດ', reject: 'ປະຕິເສດ', settings: 'ຕັ້ງຄ່າ', save: 'ບັນທຶກການຕັ້ງຄ່າ', setTitle: 'ຕັ້ງຄ່າຄຸກກີ້', setIntro: 'ເລືອກປະເພດຄຸກກີ້ທີ່ອະນຸຍາດ. ຄຸກກີ້ທີ່ຈຳເປັນຕ້ອງເປີດໄວ້ເພື່ອໃຫ້ເວັບເຮັດວຽກ.', nec: 'ຄຸກກີ້ທີ່ຈຳເປັນ', necD: 'ກະຕ່າສິນຄ້າ, ພາສາ, ສະກຸນເງິນ, ການເຂົ້າສູ່ລະບົບ ແລະ ຈື່ການຕັ້ງຄ່ານີ້', always: 'ເປີດສະເໝີ', ana: 'ຄຸກກີ້ເພື່ອການວິເຄາະ', anaD: 'ນັບວ່າມີຄົນເຂົ້າເວັບເທົ່າໃດ, ເບິ່ງໜ້າ/ສິນຄ້າໃດ, ຄົ້ນຫາຫຍັງ ແລະ ມາຈາກຊ່ອງທາງໃດ — ບໍ່ລະບຸຕົວຕົນ', mkt: 'ຄຸກກີ້ເພື່ອການຕະຫຼາດ', mktD: 'ວັດຜົນໂຄສະນາ ແລະ ສະແດງໂຄສະນາທີ່ກ່ຽວຂ້ອງໃນ Facebook ແລະ ແພລດຟອມອື່ນ (ຍັງບໍ່ໄດ້ໃຊ້)', link: 'ຕັ້ງຄ່າຄຸກກີ້', saved: 'ບັນທຶກການຕັ້ງຄ່າຄຸກກີ້ແລ້ວ', close: 'ປິດ' },
    th: { title: 'เว็บไซต์นี้ใช้คุกกี้', body: 'เราใช้คุกกี้ที่จำเป็นเพื่อให้เว็บทำงาน (ตะกร้า ภาษา สกุลเงิน) ถ้าคุณอนุญาต เราจะเก็บสถิติว่าคุณดูหน้าและสินค้าใด เพื่อปรับปรุงเว็บและสินค้าในร้าน — ไม่เก็บชื่อ เบอร์โทร หรือ IP', accept: 'ยอมรับทั้งหมด', reject: 'ปฏิเสธ', settings: 'ตั้งค่า', save: 'บันทึกการตั้งค่า', setTitle: 'ตั้งค่าคุกกี้', setIntro: 'เลือกประเภทคุกกี้ที่อนุญาต คุกกี้ที่จำเป็นต้องเปิดไว้เพื่อให้เว็บไซต์ทำงาน', nec: 'คุกกี้ที่จำเป็น', necD: 'ตะกร้าสินค้า ภาษา สกุลเงิน การเข้าสู่ระบบ และจดจำการตั้งค่านี้', always: 'เปิดใช้งานเสมอ', ana: 'คุกกี้เพื่อการวิเคราะห์', anaD: 'นับจำนวนผู้เข้าชม หน้า/สินค้าที่ดู คำค้นหา และช่องทางที่เข้ามา — ไม่ระบุตัวตน', mkt: 'คุกกี้เพื่อการตลาด', mktD: 'วัดผลและแสดงโฆษณาที่เกี่ยวข้องบน Facebook และแพลตฟอร์มอื่น (ยังไม่ได้ใช้)', link: 'ตั้งค่าคุกกี้', saved: 'บันทึกการตั้งค่าคุกกี้แล้ว', close: 'ปิด' },
    en: { title: 'This site uses cookies', body: 'We use essential cookies to make the site work (cart, language, currency). With your permission we also count which pages and products you view, to improve the site and our range — no name, phone number or IP address is stored.', accept: 'Accept all', reject: 'Reject', settings: 'Settings', save: 'Save settings', setTitle: 'Cookie settings', setIntro: 'Choose which cookies to allow. Essential cookies must stay on for the site to work.', nec: 'Essential cookies', necD: 'Cart, language, currency, sign-in and remembering this choice', always: 'Always on', ana: 'Analytics cookies', anaD: 'Count visitors, pages/products viewed, searches and where visitors come from — anonymous', mkt: 'Marketing cookies', mktD: 'Measure ads and show relevant ads on Facebook and other platforms (not used yet)', link: 'Cookie settings', saved: 'Cookie settings saved', close: 'Close' }
  };
  const t = k => (TX[lang()] || TX.lo)[k];

  function getConsent() {
    try { const c = JSON.parse(ls.get(KEY) || 'null'); if (c && c.v === VER && Date.now() - c.t < TTL) return c; } catch (_) {}
    return null;
  }
  function setConsent(a, m) {
    ls.set(KEY, JSON.stringify({ v: VER, a: !!a, m: !!m, t: Date.now() }));
    if (!a) { ls.del('sd_vid'); ls.del('sd_sess'); Q.length = 0; }
    hide();
    if (a && !started) start();
    document.dispatchEvent(new CustomEvent('sdconsent', { detail: { analytics: !!a, marketing: !!m } }));
  }
  const allowed = () => { const c = getConsent(); return !!(c && c.a); };

  // ── UI ──
  const CSS = `.sdc{position:fixed;z-index:9000;left:16px;right:16px;bottom:16px;max-width:560px;margin-left:auto;background:#fff;color:#111;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.22);padding:20px 22px;font-size:14px;line-height:1.55}
.sdc h3{font-size:18px;font-weight:900;margin:0 0 6px}.sdc p{margin:0 0 14px;color:#444}
.sdc-btns{display:flex;flex-wrap:wrap;gap:8px}.sdc-btns button{flex:1 1 130px;min-height:44px;border-radius:999px;border:0;font:inherit;font-weight:800;cursor:pointer;background:#eceff1;color:#111}
.sdc-btns .sdc-pri{background:#111;color:#fff}
.sdc-ov{position:fixed;inset:0;z-index:9001;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:16px}
.sdc-box{background:#fff;color:#111;border-radius:20px;max-width:520px;width:100%;max-height:92vh;overflow:auto;font-size:14px;line-height:1.55}
.sdc-hd{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #e5e5e5}.sdc-hd h3{margin:0;font-size:20px;font-weight:900}
.sdc-x{width:40px;height:40px;border-radius:50%;border:0;background:#f1f1f1;font-size:18px;cursor:pointer}
.sdc-bd{padding:16px 22px}.sdc-bd>p{color:#555;margin:0 0 6px}
.sdc-row{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;padding:14px 0;border-bottom:1px solid #eee}.sdc-row:last-child{border:0}
.sdc-row b{display:block;font-size:15px}.sdc-row small{color:#666;font-size:13px}.sdc-on{color:#0a6b4f;font-weight:800;white-space:nowrap}
.sdc-sw{position:relative;flex:0 0 52px;height:30px}.sdc-sw input{opacity:0;width:0;height:0}.sdc-sw span{position:absolute;inset:0;border-radius:999px;background:#cfd8dc;transition:.2s;cursor:pointer}
.sdc-sw span:before{content:"";position:absolute;width:24px;height:24px;left:3px;top:3px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:.2s}
.sdc-sw input:checked+span{background:#111}.sdc-sw input:checked+span:before{transform:translateX(22px)}.sdc-sw input:focus-visible+span{outline:2px solid #2962ff;outline-offset:2px}
.sdc-ft{padding:14px 22px 20px;border-top:1px solid #e5e5e5;display:flex;flex-direction:column;gap:8px}.sdc-ft button{min-height:46px;border-radius:999px;border:0;font:inherit;font-weight:800;cursor:pointer;background:#eceff1;color:#111}.sdc-ft .sdc-pri{background:#111;color:#fff}
.sdc-link{background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;padding:0;opacity:.85}
@media(min-width:700px){.sdc-ov{align-items:center}}`;
  let bar = null, ov = null;
  function css() { if (!document.getElementById('sdc-css')) document.head.insertAdjacentHTML('beforeend', '<style id="sdc-css">' + CSS + '</style>'); }
  function hide() { if (bar) { bar.remove(); bar = null; } if (ov) { ov.remove(); ov = null; } }
  function showBar() {
    css(); if (bar) bar.remove();
    bar = document.createElement('div'); bar.className = 'sdc'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', t('title')); bar.translate = false;
    bar.innerHTML = `<h3>${t('title')}</h3><p>${t('body')}</p><div class="sdc-btns"><button type="button" data-c="set">${t('settings')}</button><button type="button" data-c="no">${t('reject')}</button><button type="button" class="sdc-pri" data-c="yes">${t('accept')}</button></div>`;
    bar.addEventListener('click', onClick); document.body.appendChild(bar);
  }
  function openSettings() {
    css(); const c = getConsent() || { a: false, m: false };
    if (ov) ov.remove();
    ov = document.createElement('div'); ov.className = 'sdc-ov'; ov.translate = false;
    ov.innerHTML = `<div class="sdc-box" role="dialog" aria-modal="true" aria-labelledby="sdc-t"><div class="sdc-hd"><h3 id="sdc-t">${t('setTitle')}</h3><button type="button" class="sdc-x" data-c="x" aria-label="${t('close')}">✕</button></div>
<div class="sdc-bd"><p>${t('setIntro')}</p>
<div class="sdc-row"><div><b>${t('nec')}</b><small>${t('necD')}</small></div><span class="sdc-on">${t('always')}</span></div>
<div class="sdc-row"><div><b>${t('ana')}</b><small>${t('anaD')}</small></div><label class="sdc-sw"><input type="checkbox" id="sdc-a" ${c.a ? 'checked' : ''} aria-label="${t('ana')}"><span></span></label></div>
<div class="sdc-row"><div><b>${t('mkt')}</b><small>${t('mktD')}</small></div><label class="sdc-sw"><input type="checkbox" id="sdc-m" ${c.m ? 'checked' : ''} aria-label="${t('mkt')}"><span></span></label></div></div>
<div class="sdc-ft"><button type="button" data-c="no">${t('reject')}</button><button type="button" data-c="save">${t('save')}</button><button type="button" class="sdc-pri" data-c="yes">${t('accept')}</button></div></div>`;
    ov.addEventListener('click', onClick); document.body.appendChild(ov);
    ov.querySelector('.sdc-x').focus();
  }
  function onClick(e) {
    if (e.target === ov) { ov.remove(); ov = null; return; }
    const b = e.target.closest('[data-c]'); if (!b) return;
    const k = b.dataset.c;
    if (k === 'set') { openSettings(); return; }
    if (k === 'x') { ov.remove(); ov = null; return; }
    if (k === 'yes') setConsent(true, true);
    else if (k === 'no') setConsent(false, false);
    else if (k === 'save') setConsent(ov.querySelector('#sdc-a').checked, ov.querySelector('#sdc-m').checked);
    if (typeof toast === 'function') toast(t('saved'));
  }
  window.sdConsentOpen = openSettings;
  window.sdConsent = () => getConsent();

  function footLink() {
    const fb = document.querySelector('.footer .foot-bottom'); if (!fb || fb.querySelector('.sdc-link')) return;
    const a = document.createElement('button'); a.type = 'button'; a.className = 'sdc-link'; a.textContent = t('link'); a.translate = false;
    a.onclick = openSettings; fb.querySelector('span') ? fb.querySelector('span').after(document.createTextNode(' '), a) : fb.appendChild(a);
  }

  // ── ການເກັບສະຖິຕິ ──
  const Q = []; let started = false, timer = null;
  const rid = n => { const a = new Uint8Array(n), s = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; (crypto || window.msCrypto).getRandomValues(a); return Array.from(a, x => s[x % s.length]).join(''); };
  function vid() { let v = ls.get('sd_vid'); if (!/^[A-Za-z0-9]{8,40}$/.test(v || '')) { v = rid(20); ls.set('sd_vid', v); } return v; }
  function source() {
    const u = new URLSearchParams(location.search), utm = (u.get('utm_source') || '').toLowerCase();
    if (utm) return utm.slice(0, 40);
    if (u.has('fbclid')) return 'facebook';
    if (u.has('gclid')) return 'google';
    let h = ''; try { h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''; } catch (_) {}
    if (!h || h === location.hostname.replace(/^www\./, '')) return '';
    const m = [['facebook', /(^|\.)(facebook|fb)\.(com|me)$|^l\.facebook|messenger/], ['instagram', /instagram/], ['google', /google\./], ['tiktok', /tiktok/], ['line', /(^|\.)line\.(me|naver)/], ['youtube', /youtube|youtu\.be/], ['bing', /bing\./]].find(x => x[1].test(h));
    return m ? m[0] : 'other:' + h.slice(0, 40);
  }
  function sess() {
    let s = null; try { s = JSON.parse(ls.get('sd_sess') || 'null'); } catch (_) {}
    const now = Date.now(), src = source();
    if (!s || now - s.t > IDLE || !/^[A-Za-z0-9]{8,40}$/.test(s.id || '') || (src && src !== s.src)) s = { id: rid(16), src: src || 'direct' };
    s.t = now; ls.set('sd_sess', JSON.stringify(s)); return s;
  }
  function device() {
    const ua = navigator.userAgent || '';
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua))) return 'tablet';
    if (/Mobi|iPhone|Android/i.test(ua)) return 'mobile';
    return 'desktop';
  }
  function flush() {
    clearTimeout(timer); timer = null;
    if (!Q.length || !allowed()) { Q.length = 0; return; }
    const s = sess(), body = JSON.stringify({ p: { vid: vid(), sid: s.id, src: s.src, device: device(), lang: lang(), events: Q.splice(0, 40) } });
    try { fetch(RPC, { method: 'POST', keepalive: true, headers: { apikey: PUB, 'Content-Type': 'application/json' }, body }).catch(() => {}); } catch (_) {}
    if (Q.length) flush();
  }
  window.sdTrack = function (type, d) {
    if (!allowed()) return;
    d = d || {};
    const e = { type, path: (location.pathname.replace(/^.*\//, '/') || '/') + (type === 'page_view' ? location.search.replace(/([?&])(fbclid|gclid|token|email|phone)=[^&]*/g, '').slice(0, 120) : '') };
    ['sku', 'name', 'q', 'results', 'value'].forEach(k => { if (d[k] != null && d[k] !== '') e[k] = d[k]; });
    if (e.value != null) e.value = Math.round(+e.value * 100) / 100;
    Q.push(e);
    if (!timer) timer = setTimeout(flush, 1500);
  };
  function start() {
    started = true;
    sdTrack('page_view');
    if (/checkout\.html$/.test(location.pathname)) { try { const c = JSON.parse(localStorage.getItem('sevenday_cart') || '[]'); if (c.length) sdTrack('begin_checkout', { value: c.reduce((s, i) => s + (+i.price || 0) * (i.qty || 1), 0) }); } catch (_) {} }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);

  function init() {
    footLink();
    const c = getConsent();
    if (!c) showBar(); else if (c.a) start();
  }
  document.addEventListener('langchange', () => { if (bar) showBar(); const l = document.querySelector('.sdc-link'); if (l) l.textContent = t('link'); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
