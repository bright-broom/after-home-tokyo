import { allFields, kinds, spec, type Inquiry } from '../src/lib/contact.ts';

const b64 = (s: string) => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); };
const fold = (s: string) => s.match(/.{1,76}/g)?.join('\r\n') ?? '';

/** 日本語の本文を持つメールを組み立てる */
export function compose(v: Inquiry, from: string, to: string, now = new Date()): string {
  const label = kinds[v.kind].label;
  const body = [
    'ホームページからお問い合わせがありました。', '',
    `ご用件：${label}`, `内容：${v.topics.join('、')}`, '',
    ...allFields(v.kind).map((k) => { const s = v.values[k] || '（記入なし）', name = spec(k).label.replace('（任意）', ''); return spec(k).long ? `${name}：\n${s}\n` : `${name}：${s}`; }),
  ].join('\n');
  return [
    `From: <${from}>`, `To: <${to}>`, `Reply-To: <${v.values.email}>`,
    `Subject: =?UTF-8?B?${b64(`【${label}】ホームページ`)}?=`,
    `Date: ${now.toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${crypto.randomUUID()}@${from.split('@')[1]}>`,
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', fold(b64(body)), '',
  ].join('\r\n');
}
