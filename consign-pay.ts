// Sevenday — Edge Function "consign-pay": ชำระเงินออนไลน์ของคำสั่งซื้อฝากขาย (supabase/123) — ไม่ผูกผู้ให้บริการ (เปลี่ยนเจ้า = เพิ่ม adapter)
// ตั้งค่า: Deploy โดยปิด "Enforce JWT verification" (ผู้ให้บริการยิง webhook เข้ามาโดยไม่มี JWT — ป้องกันด้วยลายเซ็นของผู้ให้บริการ)
//   ใช้ secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (Supabase ใส่ให้อัตโนมัติ · อยู่เฉพาะในฟังก์ชัน ไม่อยู่ใน repo/หน้าเว็บ)
//               (เดิม) WEB_SESSION_KEY → ตั้งแต่ 2026-12-07 อ่านจาก web_secrets ผ่าน web_edge_secrets (คีย์เซ็น token ลูกค้าเว็บ — ตัวเดียวกับ consign-web/web-api)
//               CONSIGN_PAY_HOOK_SECRET (คีย์ตรวจลายเซ็น webhook ของ adapter) · CONSIGN_PAY_CRON_SECRET (ตัวเดียวกับ Vault consign_pay_secret — งานกระทบยอด)
//               CONSIGN_PAY_SANDBOX=1 (เฉพาะตอนทดสอบ adapter "sandbox" — ห้ามเปิดบน production ที่ใช้ผู้ให้บริการจริง)
//               CONSIGN_WEB_EXTRA_ORIGINS (เหมือน consign-web)
//   GET  ?op=config                          → {enabled, currencies, minutes, transferQrUrl(รูป QR โอนของร้าน https)}
//   POST ?op=create  body {token, order, currency} → สร้าง intent + ขอ QR/ลิงก์จากผู้ให้บริการ (รหัสลูกค้าจาก token เท่านั้น)
//   POST ?op=status  body {token, order}     → สถานะล่าสุด (อ่านจากฐานข้อมูลที่ webhook ยืนยันแล้ว — ไม่เชื่อหน้า "สำเร็จ" ฝั่งลูกค้า)
//   POST ?op=hook&provider=<ชื่อ>            → webhook ผู้ให้บริการ: ตรวจลายเซ็น → pay_hook_apply (ตรวจยอด/สกุลเงิน/ซ้ำ ในฐานข้อมูล)
//   POST ?op=reconcile  header x-pay-secret  → ถามสถานะ intent ที่ยัง pending กับผู้ให้บริการ (pg_cron ทุก 15 นาที)
const SB_URL = Deno.env.get('SUPABASE_URL') ?? '';
const SVC = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ALLOWED = ['https://sevendaybike.com', 'https://www.sevendaybike.com', 'https://lockxayasing2021-boop.github.io'];
const EXTRA = (Deno.env.get('CONSIGN_WEB_EXTRA_ORIGINS') ?? '').split(',').map((x) => x.trim()).filter(Boolean);
const enc = (s: string) => new TextEncoder().encode(s);

function cors(req: Request): Record<string, string> {
  const o = req.headers.get('origin') ?? '';
  const h: Record<string, string> = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', vary: 'origin' };
  if (ALLOWED.includes(o) || EXTRA.includes(o)) h['access-control-allow-origin'] = o;
  return h;
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...cors(req) } });

async function rpc(fn: string, args: Record<string, unknown>) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { 'content-type': 'application/json', apikey: SVC, authorization: `Bearer ${SVC}` }, body: JSON.stringify(args) });
  const text = await r.text();
  if (!r.ok) { let msg = text.slice(0, 300); try { msg = JSON.parse(text).message ?? msg; } catch { /* ข้อความดิบ */ } throw new Error(msg); }
  return text ? JSON.parse(text) : null;
}

// ── token ลูกค้า (รูปแบบเดียวกับ consign-web) ──
const b64web = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_');
function b64decWeb(s: string): Uint8Array { let t = s.replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; return Uint8Array.from(atob(t), (c) => c.charCodeAt(0)); }
function safeEqual(a: string, b: string) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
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
  if (id.toUpperCase().startsWith('ADMIN')) return null;
  return id;
}
const userMsg = (m: string) => { const k = m.indexOf('E:'); return k >= 0 ? m.slice(k + 2).trim() : null; };
const idOk = (x: unknown) => typeof x === 'string' && /^[A-Za-z0-9-]{3,30}$/.test(x);
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function hmacHex(key: string, data: string) {
  const k = await crypto.subtle.importKey('raw', enc(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc(data)));
}

// ── adapter ผู้ให้บริการ ──
// create(intent)  → {ref, payUrl?, qrImageUrl?, expiresAt?}   ต้อง https เท่านั้น (ฐานข้อมูลตรวจซ้ำ)
// verifyHook(raw, headers) → เหตุการณ์ที่ยืนยันลายเซ็นแล้ว {eventId, type, ref, amount, currency, paid} หรือ null ถ้าลายเซ็นผิด
// query(ref)      → {paid, amount, currency} หรือ null ถ้าไม่ทราบ
type Intent = { id: string; amount: number; currency: string; expiresAt: string; orderId: string };
type Ev = { eventId: string; type: string; ref: string; amount: number; currency: string; paid: boolean };
interface Adapter {
  create(i: Intent): Promise<{ ref: string; payUrl?: string; qrImageUrl?: string; expiresAt?: string }>;
  verifyHook(raw: string, h: Headers): Promise<Ev | null>;
  query(ref: string): Promise<{ paid: boolean; amount: number; currency: string } | null>;
}
// "sandbox": ไว้ทดสอบระบบทั้งเส้นทางโดยไม่มีผู้ให้บริการจริง — เปิดได้เมื่อมี secret CONSIGN_PAY_SANDBOX=1 เท่านั้น
// webhook: ส่ง JSON {id, type:"payment.paid", ref, amount, currency} พร้อมหัวข้อ x-sandbox-signature = hex(HMAC-SHA256(body, CONSIGN_PAY_HOOK_SECRET))
const sandbox: Adapter = {
  async create(i) {
    if (Deno.env.get('CONSIGN_PAY_SANDBOX') !== '1') throw new Error('NOT_CONFIGURED');
    return { ref: 'SBX-' + crypto.randomUUID().replace(/-/g, '').slice(0, 16), expiresAt: i.expiresAt };
  },
  async verifyHook(raw, h) {
    const key = Deno.env.get('CONSIGN_PAY_HOOK_SECRET') ?? '';
    if (!key || Deno.env.get('CONSIGN_PAY_SANDBOX') !== '1') return null;
    const sig = h.get('x-sandbox-signature') ?? '';
    if (!safeEqual(await hmacHex(key, raw), sig.toLowerCase())) return null;
    let j: Record<string, unknown>; try { j = JSON.parse(raw); } catch { return null; }
    return { eventId: String(j.id ?? ''), type: String(j.type ?? ''), ref: String(j.ref ?? ''), amount: Number(j.amount), currency: String(j.currency ?? ''), paid: j.type === 'payment.paid' };
  },
  async query() { return null; },
};
const ADAPTERS: Record<string, Adapter> = { sandbox };

const BODY_MAX: Record<string, number> = { create: 700, status: 600, hook: 8000, reconcile: 300 };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  const url = new URL(req.url);
  const op = url.searchParams.get('op') ?? '';
  try {
    if (op === 'config' && req.method === 'GET') {
      const c = await rpc('web_consign_pay_config', {});
      return json(req, { ok: true, enabled: !!c.enabled, currencies: c.currencies ?? [], minutes: c.minutes ?? 30, transferQrUrl: typeof c.transferQrUrl === 'string' ? c.transferQrUrl : '' });
    }
    if (req.method !== 'POST' || !(op in BODY_MAX)) return json(req, { ok: false, code: 'BAD_OP' }, 400);
    const raw = await req.text();
    if (raw.length > BODY_MAX[op]) return json(req, { ok: false, code: 'TOO_BIG' }, 413);

    // ── webhook ผู้ให้บริการ (ไม่มี token — เชื่อลายเซ็นเท่านั้น) ──
    if (op === 'hook') {
      const name = url.searchParams.get('provider') ?? '';
      const ad = ADAPTERS[name];
      if (!ad) return json(req, { ok: false, code: 'BAD_PROVIDER' }, 400);
      const ev = await ad.verifyHook(raw, req.headers);
      if (!ev || !ev.eventId) { console.warn('consign-pay hook: bad signature/body', name); return json(req, { ok: false, code: 'BAD_SIGNATURE' }, 401); }
      let payload: unknown = {}; try { payload = JSON.parse(raw); } catch { /* ไม่ใช่ JSON ก็เก็บว่าง */ }
      const r = await rpc('pay_hook_apply', { p_event: { provider: name, eventId: ev.eventId, type: ev.type, ref: ev.ref, amount: ev.amount, currency: ev.currency, paid: ev.paid, signatureOk: true, payload } });
      return json(req, { ok: true, result: r?.result });
    }

    // ── งานกระทบยอด (pg_cron) ──
    if (op === 'reconcile') {
      const secret = Deno.env.get('CONSIGN_PAY_CRON_SECRET') ?? '';
      if (!secret || !safeEqual(req.headers.get('x-pay-secret') ?? '', secret)) return json(req, { ok: false, code: 'FORBIDDEN' }, 403);
      const list = (await rpc('pay_pending_list', {})) as { id: string; provider: string; ref: string }[];
      let applied = 0, checked = 0;
      for (const p of list ?? []) {
        const ad = ADAPTERS[p.provider]; if (!ad) continue; checked++;
        let q = null; try { q = await ad.query(p.ref); } catch (e) { console.warn('consign-pay reconcile query', p.id, String((e as Error)?.message ?? e)); }
        if (q && q.paid) {
          const r = await rpc('pay_hook_apply', { p_event: { provider: p.provider, eventId: `recon:${p.ref}:paid`, type: 'reconcile.paid', ref: p.ref, amount: q.amount, currency: q.currency, paid: true, signatureOk: true, payload: { via: 'reconcile' } } });
          if (r?.result === 'applied') applied++;
        }
      }
      return json(req, { ok: true, checked, applied });
    }

    // ── ลูกค้า (token) ──
    let b: Record<string, unknown>;
    try { b = JSON.parse(raw); } catch { return json(req, { ok: false, code: 'BAD_JSON' }, 400); }
    const cust = await customerFromToken(b.token);
    if (!cust) return json(req, { ok: false, code: 'SESSION_EXPIRED' }, 401);
    if (!idOk(b.order)) return json(req, { ok: false, code: 'BAD_REQUEST' }, 400);
    try {
      if (op === 'status') return json(req, await rpc('web_consign_pay_status', { p_customer_id: cust, p_order: b.order }));
      if (op === 'create') {
        const cur = typeof b.currency === 'string' ? b.currency : '';
        const made = await rpc('web_consign_pay_create', { p_customer_id: cust, p_order: b.order, p_currency: cur });
        const it = made.intent, ad = ADAPTERS[String(made.provider)];
        if (!ad) { await rpc('web_consign_pay_fail', { p_intent: it.id, p_note: 'ไม่มี adapter ' + made.provider }); throw new Error('NOT_CONFIGURED'); }
        let out;
        try { out = await ad.create({ id: it.id, amount: Number(it.amount), currency: it.currency, expiresAt: it.expiresAt, orderId: it.orderId }); }
        catch (e) { await rpc('web_consign_pay_fail', { p_intent: it.id, p_note: String((e as Error)?.message ?? e).slice(0, 200) }); throw e; }
        const att = await rpc('web_consign_pay_attach', { p_intent: it.id, p_ref: out.ref, p_pay_url: out.payUrl ?? null, p_qr_url: out.qrImageUrl ?? null, p_expires: out.expiresAt ?? null });
        const res: Record<string, unknown> = { ok: true, intent: att.intent };
        if (made.provider === 'sandbox' && Deno.env.get('CONSIGN_PAY_SANDBOX') === '1') res.sandboxRef = out.ref;   // เฉพาะโหมดทดสอบ
        return json(req, res);
      }
    } catch (e) {
      const m = userMsg(String((e as Error)?.message ?? e));
      if (m) return json(req, { ok: false, code: 'ORDER_ERR', message: m }, 400);
      throw e;
    }
    return json(req, { ok: false, code: 'BAD_OP' }, 400);
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    console.error('consign-pay', op, msg);
    return json(req, { ok: false, code: msg === 'SESSION_KEY_MISSING' || msg === 'NOT_CONFIGURED' ? 'NOT_CONFIGURED' : 'ERROR' }, 500);
  }
});
