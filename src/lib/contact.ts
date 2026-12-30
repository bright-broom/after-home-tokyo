// 問い合わせの項目と確認。画面と送信側（worker）の両方で使う
export const topics = ['太陽光・蓄電池', 'エコキュート・電化', '浄水・UFB', '外壁', '屋根', '外構・お庭', '点検・修理', '決まっていない'] as const;
export const ages = ['わからない', '5年未満', '5〜10年', '10〜20年', '20年以上'] as const;

export interface Inquiry { topics: string[]; city: string; age: string; message: string; name: string; email: string; tel: string }
export type Errors = Partial<Record<keyof Inquiry, string>>;
export const empty: Inquiry = { topics: [], city: '', age: ages[0], message: '', name: '', email: '', tel: '' };
export const limits = { city: 100, message: 3000, name: 100, email: 200, tel: 30 } as const;

const line = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim() : '');

export function clean(input: unknown): Inquiry {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  return {
    topics: Array.isArray(v.topics) ? topics.filter((t) => (v.topics as unknown[]).includes(t)) : [],
    city: line(v.city),
    age: (ages as readonly string[]).includes(v.age as string) ? (v.age as string) : ages[0],
    message: typeof v.message === 'string' ? v.message.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim() : '',
    name: line(v.name), email: line(v.email), tel: line(v.tel),
  };
}

export function check(v: Inquiry): Errors {
  const e: Errors = {};
  if (!v.topics.length) e.topics = 'ご相談の内容を1つ以上お選びください。';
  if (!v.city) e.city = '市区町村を入力してください。';
  if (!v.name) e.name = 'お名前を入力してください。';
  if (!v.email) e.email = 'メールアドレスを入力してください。';
  else if (!/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(v.email)) e.email = 'メールアドレスの形を確認してください。例：name@example.com';
  if (v.tel && !/^[\d０-９+＋()（）\-－ー\s]{9,}$/.test(v.tel)) e.tel = '電話番号は数字とハイフンで入力してください。';
  for (const k of Object.keys(limits) as (keyof typeof limits)[]) if (v[k].length > limits[k]) e[k] = `${limits[k]}文字以内で入力してください。`;
  return e;
}
