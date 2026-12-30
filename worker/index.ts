import { EmailMessage } from 'cloudflare:email';
import { check, clean } from '../src/lib/contact.ts';
import { compose } from './mail.ts';
import { provisional } from '../src/data/site.ts';

interface Env {
  ASSETS: Fetcher;
  LIMIT?: { limit(o: { key: string }): Promise<{ success: boolean }> };
  MAIL?: SendEmail;
  MAIL_FROM?: string;
  MAIL_TO?: string;
}
const reply = (status: number, body: object) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return url.pathname.startsWith('/api/') ? reply(404, { error: 'not_found' }) : env.ASSETS.fetch(request);
    if (provisional) return reply(503, { error: 'paused' });
    if (request.method !== 'POST') return reply(405, { error: 'method' });
    if (request.headers.get('origin') !== url.origin) return reply(403, { error: 'origin' });
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply(415, { error: 'type' });

    const text = await request.text();
    if (text.length > 20_000) return reply(413, { error: 'size' });
    let raw: Record<string, unknown>;
    try { raw = JSON.parse(text); } catch { return reply(400, { error: 'json' }); }
    // 人には見えない欄に入力があれば機械による送信とみなし、受け取ったふりをして捨てる
    if (raw && typeof raw === 'object' && raw.website) return reply(200, { ok: true });

    const inquiry = clean(raw), errors = check(inquiry);
    if (Object.keys(errors).length) return reply(422, { error: 'invalid', errors });
    if (env.LIMIT && !(await env.LIMIT.limit({ key: request.headers.get('cf-connecting-ip') ?? 'local' })).success) return reply(429, { error: 'busy' });

    // 送り先が未設定のうちは、受け付けたことにせず送れなかったと返す
    if (!env.MAIL || !env.MAIL_FROM || !env.MAIL_TO) return reply(503, { error: 'not_configured' });
    try {
      await env.MAIL.send(new EmailMessage(env.MAIL_FROM, env.MAIL_TO, compose(inquiry, env.MAIL_FROM, env.MAIL_TO)));
      return reply(200, { ok: true });
    } catch (e) {
      console.error('mail', e instanceof Error ? e.message : e);
      return reply(502, { error: 'send' });
    }
  },
} satisfies ExportedHandler<Env>;
