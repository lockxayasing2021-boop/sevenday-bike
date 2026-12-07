// Sevenday — Edge Function "consign-web": หน้าของฝากบนเว็บไซต์ (ดูอย่างเดียว) + "ของฝากของฉัน" ของผู้ฝาก (supabase/106)
// ตั้งค่า: Deploy โดยปิด "Enforce JWT verification" (หน้าเว็บสาธารณะเรียกได้)
//   ใช้ secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (Supabase ใส่ให้อัตโนมัติ · อยู่เฉพาะในฟังก์ชัน ไม่อยู่ใน repo/หน้าเว็บ)
//               (เดิม) WEB_SESSION_KEY → ตั้งแต่ 2026-12-07 อ่านจาก web_secrets ผ่าน web_edge_secrets (คีย์เซ็น token ลูกค้าเว็บ — ตัวเดียวกับที่ web-api ใช้)
//   ฟังก์ชัน web_consign_* ในฐานข้อมูลเรียกได้เฉพาะ service_role — เปิดจากภายนอกโดยตรงไม่ได้
//
//   GET  ?op=list            → ของฝากที่ลงขายอยู่ + ที่เพิ่งขาย (ป้าย "ขายแล้ว") : ชื่อ เกรด หมายเหตุสภาพ รูป ราคา เท่านั้น
//   POST ?op=orders|order|order_fee|order_cancel|order_slip (ขั้น 6: สั่งซื้อ/ยืนยันค่าส่ง/ยกเลิก/ส่งสลิป — token ลูกค้า, รหัสลูกค้าจาก token เท่านั้น)
//   POST ?op=requests|request|request_photo|request_submit|request_cancel (ขั้น 6D: ขอฝากขายออนไลน์ — รูป ≤6 รูป ≤2MB เก็บใน bucket private consign-requests)
//   POST ?op=threads|thread_open|thread_send|thread_messages (ขั้น 7: แชตกับร้าน — ตัวหนังสือล้วน ≤1,000 ตัวอักษร · ตรวจจับข้อมูลติดต่อที่ฐานข้อมูล · ลูกค้าคุยกับ "ร้าน" เท่านั้น)
//   POST ?op=reqphotos body {token(POS), request} → ลิงก์ดูรูปคำขอ (ชั่วคราว 5 นาที) สำหรับพนักงาน — ตรวจสิทธิ์ที่ pos_consign_request_photo_paths
//   POST ?op=slip  body {token(POS), order} → ลิงก์ดูสลิป (ชั่วคราว 5 นาที) สำหรับพนักงาน — ตรวจสิทธิ์ที่ pos_consign_order_slip_path
//   (เพิ่มเว็บของ POS ที่เรียก op=slip ได้ด้วย secret CONSIGN_WEB_EXTRA_ORIGINS คั่นด้วย ,)
//   POST ?op=mine  body {token} → ของฝากของฉัน (token ลูกค้าเว็บจาก web-api · ตรวจลายเซ็น+วันหมดอายุที่นี่ · รหัสลูกค้าอ่านจาก token เท่านั้น)
const SB_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SVC = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ALLOWED = ['https://sevendaybike.com', 'https://www.sevendaybike.com', 'https://lockxayasing2021-boop.github.io'];
const BUCKET = 'consign-photos';
const SLIPS = 'consign-slips';
const REQS = 'consign-requests';
const EXTRA = (Deno.env.get('CONSIGN_WEB_EXTRA_ORIGINS') ?? '').split(',').map((x) => x.trim()).filter(Boolean);

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('origin') ?? '';
  const h: Record<string, string> = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' };
  if (ALLOWED.includes(o) || EXTRA.includes(o)) h['access-control-allow-origin'] = o;
  return h;
}
const json = (req: Request, body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': cache, ...cors(req) } });

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', apikey: SVC, authorization: `Bearer ${SVC}` },
    body: JSON.stringify(args),
  });
  const text = await r.text();
  if (!r.ok) {
    let msg = text.slice(0, 300);
    try { msg = JSON.parse(text).message ?? msg; } catch { /* ข้อความดิบ */ }
    throw new Error(msg);
  }
  return text ? JSON.parse(text) : null;
}

const photoUrl = (p: unknown) => (p ? `${SB_URL}/storage/v1/object/public/${BUCKET}/${String(p).split('/').map(encodeURIComponent).join('/')}` : null);
const enc = (s: string) => new TextEncoder().encode(s);

// token ลูกค้าเว็บ = base64websafe(รหัสลูกค้า|หมดอายุ) + "." + base64websafe(HMAC-SHA256(payload, WEB_SESSION_KEY)) (รูปแบบเดียวกับ web-api)
const b64web = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
function b64decWeb(s: string): Uint8Array {
  let t = s.replace(/-/g, '+').replace(/_/g, '/');
  while (t.length % 4) t += '=';
  return Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// 2026-12-07: ກະແຈ session ຢູ່ໃນຖານຂໍ້ມູນ (web_secrets · POS 153) — ອ່ານຜ່ານ service role, cache 60 ວິ (ແທນ secret WEB_SESSION_KEY)
let SK: { v: string; at: number } | null = null;
async function sessionKey(): Promise<string> {
  if (SK && Date.now() - SK.at < 60_000) return SK.v;
  const s = await rpc('web_edge_secrets', { p_key: Deno.env.get('WEB_API_KEY') ?? '' });
  if (!s?.session_key) throw new Error('SESSION_KEY_MISSING');
  SK = { v: String(s.session_key), at: Date.now() };
  return SK.v;
}
async function customerFromToken(token: unknown): Promise<string | null> {
  const key = await sessionKey();
  if (!key) throw new Error('SESSION_KEY_MISSING');
  const parts = String(token ?? '').split('.');
  if (parts.length !== 2 || parts[0].length > 300 || parts[1].length > 100) return null;
  let payload: string;
  try { payload = new TextDecoder().decode(b64decWeb(parts[0])); } catch { return null; }
  const k = await crypto.subtle.importKey('raw', enc(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = b64web(new Uint8Array(await crypto.subtle.sign('HMAC', k, enc(payload))));
  if (!safeEqual(sig, parts[1])) return null;
  const cut = payload.lastIndexOf('|');
  if (cut < 1) return null;
  const id = payload.slice(0, cut), exp = Number(payload.slice(cut + 1));
  if (!exp || Date.now() > exp) return null;
  if (id.toUpperCase().startsWith('ADMIN')) return null;   // token แอดมินใช้เป็นผู้ฝากไม่ได้
  return id;
}

// ผิดพลาดที่แสดงให้ลูกค้าได้ ขึ้นต้นด้วย "E:" (มาจาก raise exception ในฐานข้อมูล)
const userMsg = (m: string) => { const k = m.indexOf('E:'); return k >= 0 ? m.slice(k + 2).trim() : null; };
const MAX_SLIP = 2 * 1024 * 1024;
const BODY_MAX: Record<string, number> = { guest_order: 1500, guest_cancel: 600, mine: 600, orders: 600, order: 2500, order_fee: 600, order_cancel: 600, order_slip: 3_300_000, slip: 900,
  requests: 600, request: 2500, request_photo: 3_300_000, request_submit: 600, request_cancel: 600, reqphotos: 900,
  threads: 600, thread_open: 900, thread_send: 4500, thread_messages: 700 };

// ตรวจชนิดไฟล์จากไบต์แรก (ไม่เชื่อ content-type ที่ส่งมา): JPEG / WebP เท่านั้น
function sniff(b: Uint8Array): { ext: string; mime: string } | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', mime: 'image/jpeg' };
  if (b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return { ext: 'webp', mime: 'image/webp' };
  return null;
}
async function putSlip(path: string, bytes: Uint8Array, mime: string, bucket = SLIPS) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST', headers: { apikey: SVC, authorization: `Bearer ${SVC}`, 'content-type': mime, 'x-upsert': 'false' }, body: bytes });
  if (!r.ok) throw new Error('UPLOAD_FAILED ' + r.status);
}
async function signSlip(path: string, bucket = SLIPS) {
  const r = await fetch(`${SB_URL}/storage/v1/object/sign/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`, {
    method: 'POST', headers: { apikey: SVC, authorization: `Bearer ${SVC}`, 'content-type': 'application/json' }, body: JSON.stringify({ expiresIn: 300 }) });
  if (!r.ok) throw new Error('SIGN_FAILED ' + r.status);
  const j = await r.json();
  return `${SB_URL}/storage/v1${j.signedURL}`;
}
const idOk = (x: unknown) => typeof x === 'string' && /^[A-Za-z0-9-]{3,30}$/.test(x);

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const url = new URL(req.url);
  const op = url.searchParams.get('op') ?? '';
  try {
    if (op === 'list' && req.method === 'GET') {
      const r = await rpc('web_consign_list', {});
      const items = (r.items ?? []).map((i: Record<string, unknown>) => {
        const { photos, ...rest } = i;
        return { ...rest, photos: (Array.isArray(photos) ? photos : []).map(photoUrl) };
      });
      return json(req, { ok: true, soldDays: r.soldDays, items }, 200, 'public, max-age=60');
    }
    if (req.method === 'POST' && op in BODY_MAX) {
      const raw = await req.text();
      if (raw.length > BODY_MAX[op]) return json(req, { ok: false, code: 'TOO_BIG' }, 413);
      let b: Record<string, unknown>;
      try { b = JSON.parse(raw); } catch { return json(req, { ok: false, code: 'BAD_JSON' }, 400); }

      if (op === 'slip') {   // พนักงาน: token ของ POS (ไม่ใช่ token ลูกค้า)
        if (!idOk(b.order) || typeof b.token !== 'string' || b.token.length > 200) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
        let path: string | null;
        try { path = await rpc('pos_consign_order_slip_path', { p_token: b.token, p_order: b.order }); }
        catch (e) { return json(req, { ok: false, code: 'DENIED', message: String((e as Error).message).slice(0, 120) }, 403); }
        if (!path) return json(req, { ok: false, code: 'NO_SLIP' }, 404);
        return json(req, { ok: true, url: await signSlip(path) });
      }

      // ── ตะกร้ารวม (ไม่ล็อกอิน · migration 129): ระบุตัวตนด้วยชื่อ+เบอร์เหมือน checkout ปกติ · ฐานข้อมูลตรวจโควตา/หมดเวลาเอง ──
      if (op === 'guest_order' || op === 'guest_cancel') {
        try {
          if (op === 'guest_order') {
            const items = Array.isArray(b.items) ? b.items.filter((x) => typeof x === 'string' && /^CI-\d{3,8}$/.test(x)).slice(0, 4) : [];
            const p = { items, method: b.method, name: b.name, phone: b.phone, address: b.address };   // ส่งเฉพาะฟิลด์ที่รู้จัก
            return json(req, await rpc('web_consign_guest_order', { p }));
          }
          const orders = Array.isArray(b.orders) ? b.orders.filter((x) => idOk(x)).slice(0, 3) : [];
          return json(req, await rpc('web_consign_guest_cancel', { p_phone: typeof b.phone === 'string' ? b.phone.slice(0, 40) : '', p_orders: orders }));
        } catch (e) {
          const m = userMsg(String((e as Error)?.message ?? e));
          if (m) return json(req, { ok: false, code: 'ORDER_ERR', message: m }, 400);
          throw e;
        }
      }

      if (op === 'reqphotos') {   // พนักงาน: token ของ POS
        if (!idOk(b.request) || typeof b.token !== 'string' || b.token.length > 200) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
        let paths: string[];
        try { paths = await rpc('pos_consign_request_photo_paths', { p_token: b.token, p_request: b.request }); }
        catch (e) { return json(req, { ok: false, code: 'DENIED', message: String((e as Error).message).slice(0, 120) }, 403); }
        return json(req, { ok: true, urls: await Promise.all((paths ?? []).slice(0, 6).map((x) => signSlip(x, REQS))) });
      }

      const cust = await customerFromToken(b.token);
      if (!cust) return json(req, { ok: false, code: 'SESSION_EXPIRED' }, 401);
      try {
        if (op === 'mine') {
          const r = await rpc('web_consign_mine', { p_customer_id: cust });
          const consignments = (r.consignments ?? []).map((c: Record<string, unknown>) => ({
            ...c,
            items: ((c.items as Record<string, unknown>[]) ?? []).map((i) => { const { photo, ...rest } = i; return { ...rest, photoUrl: photoUrl(photo) }; }),
          }));
          return json(req, { ...r, consignments });
        }
        if (op === 'orders') return json(req, await rpc('web_consign_orders_mine', { p_customer_id: cust }));
        if (op === 'order') {
          const p = { code: b.code, method: b.method, name: b.name, phone: b.phone, address: b.address };   // ส่งเฉพาะฟิลด์ที่รู้จัก
          return json(req, await rpc('web_consign_order_create', { p_customer_id: cust, p }));
        }
        if (op === 'requests') return json(req, await rpc('web_consign_requests_mine', { p_customer_id: cust }));
        if (op === 'request') {
          const p = { kind: b.kind, title: b.title, yearBought: b.yearBought, conditionNote: b.conditionNote, wantPriceThb: b.wantPriceThb, payoutCurrency: b.payoutCurrency, consent: b.consent === true };   // ส่งเฉพาะฟิลด์ที่รู้จัก
          return json(req, await rpc('web_consign_request_create', { p_customer_id: cust, p }));
        }
        if (op === 'threads') return json(req, await rpc('web_consign_threads_mine', { p_customer_id: cust }));
        if (op === 'thread_open') {
          const p = { kind: b.kind, code: b.code, requestId: b.requestId, consignmentId: b.consignmentId };   // ส่งเฉพาะฟิลด์ที่รู้จัก
          return json(req, await rpc('web_consign_thread_open', { p_customer_id: cust, p }));
        }
        if (op === 'thread_send' || op === 'thread_messages') {
          if (typeof b.thread !== 'string' || !/^[0-9a-f-]{36}$/.test(b.thread)) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
          if (op === 'thread_send') return json(req, await rpc('web_consign_thread_send', { p_customer_id: cust, p_thread: b.thread, p_body: typeof b.body === 'string' ? b.body : '' }));
          const after = Number.isFinite(Number(b.after)) && Number(b.after) > 0 ? Math.floor(Number(b.after)) : 0;
          return json(req, await rpc('web_consign_thread_messages', { p_customer_id: cust, p_thread: b.thread, p_after: after }));
        }
        if (op.startsWith('request_')) {
          if (!idOk(b.request)) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
          if (op === 'request_submit') return json(req, await rpc('web_consign_request_submit', { p_customer_id: cust, p_request: b.request }));
          if (op === 'request_cancel') return json(req, await rpc('web_consign_request_cancel', { p_customer_id: cust, p_request: b.request }));
          if (op === 'request_photo') {
            let bytes: Uint8Array;
            try { bytes = Uint8Array.from(atob(String(b.image ?? '')), (c) => c.charCodeAt(0)); } catch { return json(req, { ok: false, code: 'BAD_IMAGE', message: 'ไฟล์รูปไม่ถูกต้อง' }, 400); }
            if (bytes.length > MAX_SLIP) return json(req, { ok: false, code: 'BAD_IMAGE', message: 'ไฟล์รูปใหญ่เกิน 2 MB' }, 413);
            const kind = sniff(bytes);
            if (!kind) return json(req, { ok: false, code: 'BAD_IMAGE', message: 'รับเฉพาะรูป JPEG หรือ WebP' }, 400);
            // ตรวจสิทธิ์/จำนวนรูปก่อนอัปโหลด — คำขอต้องเป็นของลูกค้า อยู่ในสถานะเพิ่มรูปได้ และยังไม่ครบ 6 รูป
            const mine = await rpc('web_consign_requests_mine', { p_customer_id: cust });
            const q = (mine.requests ?? []).find((x: Record<string, unknown>) => x.id === b.request);
            if (!q || !['draft', 'new', 'scheduled'].includes(String(q.status))) return json(req, { ok: false, code: 'ORDER_ERR', message: 'คำขอนี้เพิ่มรูปไม่ได้แล้ว' }, 400);
            if (Number(q.photoCount) >= 6) return json(req, { ok: false, code: 'ORDER_ERR', message: 'แนบรูปได้ไม่เกิน 6 รูป' }, 400);
            const path = `${b.request}/${crypto.randomUUID()}.${kind.ext}`;
            await putSlip(path, bytes, kind.mime, REQS);
            return json(req, await rpc('web_consign_request_photo', { p_customer_id: cust, p_request: b.request, p_path: path }));
          }
          return json(req, { ok: false, code: 'BAD_OP' }, 400);
        }
        if (!idOk(b.order)) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
        if (op === 'order_fee') return json(req, await rpc('web_consign_order_fee_confirm', { p_customer_id: cust, p_order: b.order }));
        if (op === 'order_cancel') return json(req, await rpc('web_consign_order_cancel', { p_customer_id: cust, p_order: b.order }));
        if (op === 'order_slip') {
          let bytes: Uint8Array;
          try { bytes = Uint8Array.from(atob(String(b.image ?? '')), (c) => c.charCodeAt(0)); } catch { return json(req, { ok: false, code: 'BAD_IMAGE', message: 'ไฟล์สลิปไม่ถูกต้อง' }, 400); }
          if (bytes.length > MAX_SLIP) return json(req, { ok: false, code: 'BAD_IMAGE', message: 'ไฟล์สลิปใหญ่เกิน 2 MB' }, 413);
          const kind = sniff(bytes);
          if (!kind) return json(req, { ok: false, code: 'BAD_IMAGE', message: 'รับเฉพาะรูป JPEG หรือ WebP' }, 400);
          // ตรวจสิทธิ์ก่อนอัปโหลด (คำสั่งซื้อต้องเป็นของลูกค้า + อยู่ในสถานะส่งสลิปได้) — อัปโหลดแล้วค่อยลงทะเบียน
          const mine = await rpc('web_consign_orders_mine', { p_customer_id: cust });
          const o = (mine.orders ?? []).find((x: Record<string, unknown>) => x.id === b.order);
          if (!o || !['confirmed', 'slip'].includes(String(o.status))) return json(req, { ok: false, code: 'ORDER_ERR', message: 'ส่งสลิปได้หลังยืนยันยอดโอนแล้วเท่านั้น' }, 400);
          const path = `${b.order}/${crypto.randomUUID()}.${kind.ext}`;
          await putSlip(path, bytes, kind.mime);
          return json(req, await rpc('web_consign_order_slip', { p_customer_id: cust, p_order: b.order, p_path: path }));
        }
      } catch (e) {
        const m = userMsg(String((e as Error)?.message ?? e));
        if (m) return json(req, { ok: false, code: 'ORDER_ERR', message: m }, 400);
        throw e;
      }
    }
    return json(req, { ok: false, code: 'BAD_OP' }, 400);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    console.error('consign-web', op, msg);
    return json(req, { ok: false, code: msg === 'SESSION_KEY_MISSING' ? 'NOT_CONFIGURED' : 'ERROR' }, 500);
  }
});
