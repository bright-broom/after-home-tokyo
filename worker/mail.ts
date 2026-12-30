import type { Inquiry } from '../src/lib/contact.ts';

const b64 = (s: string) => { let o = ''; for (const c of new TextEncoder().encode(s)) o += String.fromCharCode(c); return btoa(o); };
const fold = (s: string) => s.match(/.{1,76}/g)?.join('\r\n') ?? '';

/** 日本語の本文を持つメールを組み立てる */
export function compose(v: Inquiry, from: string, to: string, now = new Date()): string {
  const body = [
    'ホームページからお問い合わせがありました。', '',
    `ご相談の内容：${v.topics.join('、')}`, `市区町村：${v.city}`, `築年数：${v.age}`, '',
    'ご相談内容：', v.message || '（記入なし）', '',
    `お名前：${v.name}`, `メール：${v.email}`, `電話番号：${v.tel || '（記入なし）'}`,
  ].join('\n');
  return [
    `From: <${from}>`, `To: <${to}>`, `Reply-To: <${v.email}>`,
    `Subject: =?UTF-8?B?${b64('【お問い合わせ】ホームページ')}?=`,
    `Date: ${now.toUTCString().replace('GMT', '+0000')}`, `Message-ID: <${crypto.randomUUID()}@${from.split('@')[1]}>`,
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', fold(b64(body)), '',
  ].join('\r\n');
}
