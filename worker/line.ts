import { kinds, type Inquiry } from '../src/lib/contact.ts';

/** 担当者のLINEに出す通知。すぐ折り返せるよう、連絡先と用件だけにする。全文と添付はメールで届く */
export function notice(v: Inquiry, files = 0, mailed = true) {
  const m = Array.from(v.values.message ?? '');
  return [
    '【ホームページ】新しいお問い合わせ', '',
    `ご用件：${kinds[v.kind].label}`, `内容：${v.topics.join('、')}`,
    `お名前：${v.values.name}`,
    ...(v.values.city ? [`市区町村：${v.values.city}`] : []),
    `電話：${v.values.tel || '記入なし'}`, `メール：${v.values.email}`,
    ...(m.length ? ['', m.slice(0, 300).join('') + (m.length > 300 ? '…（続きはメール）' : '')] : []),
    ...(files ? ['', `添付：${files}件${mailed ? '（メールで届いています）' : ''}`] : []),
    ...(mailed ? [] : ['', '※メールは送れていません。お客さまに直接ご連絡ください。']),
  ].join('\n');
}

/** 宛先は、管理画面のシークレット LINE_TO に入れたIDをカンマで区切ったもの。1人でも届けば true */
export async function push(token: string, to: string, text: string): Promise<boolean> {
  const ids = to.split(',').map((s) => s.trim()).filter(Boolean);
  const done = await Promise.all(ids.map(async (id) => {
    try {
      const r = await fetch('https://api.line.me/v2/bot/message/push', { method: 'POST', headers: { authorization: `Bearer ${token.trim()}`, 'content-type': 'application/json' }, body: JSON.stringify({ to: id, messages: [{ type: 'text', text }] }), signal: AbortSignal.timeout(8000) });
      if (!r.ok) console.error('line', r.status);
      return r.ok;
    } catch (e) { console.error('line', e instanceof Error ? e.name : 'error'); return false; }
  }));
  return done.some(Boolean);
}
