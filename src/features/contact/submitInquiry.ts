import type { Errors, Inquiry } from '@shared/inquiry';

export type SubmitResult =
  | { status: 'sent' }
  | { status: 'invalid'; errors: Errors }
  | { status: 'busy' }
  | { status: 'failed' }
  | { status: 'offline' };

/** 問い合わせを Worker に送る。website は、機械による送信を見分けるための、人には見えない欄 */
export async function submitInquiry(inquiry: Inquiry, files: File[], website: string): Promise<SubmitResult> {
  const body = new FormData();
  body.set('data', JSON.stringify({ ...inquiry, website }));
  for (const file of files) body.append('files', file);
  try {
    const response = await fetch('/api/contact', { method: 'POST', body });
    if (response.ok) return { status: 'sent' };
    if (response.status === 422)
      return { status: 'invalid', errors: ((await response.json()) as { errors: Errors }).errors };
    return { status: response.status === 429 ? 'busy' : 'failed' };
  } catch {
    return { status: 'offline' };
  }
}

/** 送れなかったときに出す文 */
export function failureMessage(status: 'busy' | 'failed' | 'offline', phone: string | null): string {
  if (status === 'busy') return '短い時間に続けて送信されています。1分ほど待ってから、もう一度お試しください。';
  if (status === 'offline')
    return '通信できませんでした。入力した内容は残っています。接続を確かめて、もう一度お試しください。';
  return `送信できませんでした。入力した内容は残っています。時間をおいてもう一度お試しください。${phone ? `お急ぎの場合は ${phone} までお電話ください。` : ''}`;
}
