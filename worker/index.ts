import { check, clean, fileType, kinds, limits } from '../src/lib/contact.ts';
import { compose, type Attached } from './mail.ts';
import { notice, push } from './line.ts';
import { accepting } from '../src/data/site.ts';

interface Env {
  ASSETS: Fetcher;
  LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  MAIL?: SendEmail;
  MAIL_FROM?: string;
  MAIL_TO?: string;
  LINE_TOKEN?: string;
  LINE_TO?: string;
}
const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // 個人情報を入れるページは、暗号化した通信だけで開く
    if (url.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(url.hostname)) { url.protocol = 'https:'; return Response.redirect(url.href, 301); }
    if (url.pathname !== '/api/contact') return url.pathname.startsWith('/api/') ? reply(404, { error: 'not_found' }) : env.ASSETS.fetch(request);
    if (!accepting) return reply(503, { error: 'paused' });
    if (request.method !== 'POST') return reply(405, { error: 'method' });
    if (request.headers.get('origin') !== url.origin) return reply(403, { error: 'origin' });
    if (!request.headers.get('content-type')?.startsWith('multipart/form-data')) return reply(415, { error: 'type' });
    // 読み込む前に大きさで断る。申告がないものも受け取らない
    const size = Number(request.headers.get('content-length') ?? NaN);
    if (!(size <= limits.total + 60_000)) return reply(413, { error: 'size' });

    let raw: Record<string, unknown>, parts: File[];
    try {
      const form = await request.formData(), data = form.get('data');
      if (typeof data !== 'string' || data.length > 20_000) return reply(400, { error: 'data' });
      raw = JSON.parse(data);
      parts = form.getAll('files').filter((f): f is File => typeof f !== 'string');
    } catch { return reply(400, { error: 'data' }); }
    // 人には見えない欄に入力があれば機械による送信とみなし、受け取ったふりをして捨てる
    if (raw && typeof raw === 'object' && raw.website) return reply(200, { ok: true });

    const inquiry = clean(raw), errors = check(inquiry);
    if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });
    if (parts.length && (!kinds[inquiry.kind].files || parts.length > limits.count || parts.reduce((n, f) => n + f.size, 0) > limits.total)) return reply(422, { error: 'invalid', errors: { files: '添付できる数か大きさを超えています。' } });
    const files: Attached[] = [];
    for (const f of parts) {
      const content = await f.arrayBuffer(), kind = fileType(new Uint8Array(content, 0, Math.min(8, content.byteLength)));
      if (!kind) return reply(422, { error: 'invalid', errors: { files: '添付できるのは、JPEG、PNG、PDFです。' } });
      files.push({ ...kind, content });
    }
    if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'local' })).success) return reply(429, { error: 'busy' });

    // 送り先が1つもないうちは、受け付けたことにせず送れなかったと返す
    const mail = env.MAIL && env.MAIL_FROM && env.MAIL_TO ? { by: env.MAIL, from: env.MAIL_FROM, to: env.MAIL_TO } : null, line = env.LINE_TOKEN && env.LINE_TO ? { token: env.LINE_TOKEN, to: env.LINE_TO } : null;
    if (!mail && !line) return reply(503, { error: 'not_configured' });
    let mailed = false;
    if (mail) try { await mail.by.send(compose(inquiry, mail.from, mail.to, files)); mailed = true; } catch (e) { console.error('mail', e instanceof Error ? e.message : e); }
    const lined = line ? await push(line.token, line.to, notice(inquiry, files.length, mailed)) : false;
    // 添付はメールでしか渡せないので、添付があるときはメールが送れたときだけ成功とする
    return mailed || (lined && !files.length) ? reply(200, { ok: true }) : reply(502, { error: 'send' });
  },
} satisfies ExportedHandler<Env>;
