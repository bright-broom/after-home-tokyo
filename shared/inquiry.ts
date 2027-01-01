// 問い合わせの用件、項目、確認。画面と送信側（worker）の両方で使う
export const kinds = {
  home: {
    label: '住まいの工事',
    ask: 'ご相談の内容をお選びください',
    about: 'お住まいについて',
    topics: [
      '太陽光・蓄電池',
      'エコキュート・電化',
      '浄水・UFB',
      '外壁',
      '屋根',
      '外構・お庭',
      '内装',
      '水まわり（キッチン・浴室・洗面・トイレ）',
      '点検・修理（他社施工も可）',
      '発電シミュレーション',
      '決まっていない',
    ],
    fields: ['city', 'age', 'message'],
    files: '写真や図面（任意）',
  },
  business: {
    label: '法人のご相談',
    ask: 'ご関心のある内容をお選びください',
    about: '会社と建物について',
    topics: ['産業用太陽光', '系統用蓄電池', 'Non-FIT太陽光', '電力契約の見直し', '業務提携', '決まっていない'],
    fields: ['company', 'city', 'message'],
    files: '建物の写真や図面（任意）',
  },
  land: {
    label: '土地の活用',
    ask: 'ご希望をお選びください',
    about: '土地について',
    topics: ['売りたい', '貸したい', '使い道を相談したい', '決まっていない'],
    fields: ['city', 'area', 'ground', 'message'],
    files: '土地の写真や図面（任意）',
  },
  partner: {
    label: '代理店・協力会社',
    ask: '募集区分をお選びください',
    about: 'これまでのお仕事について',
    topics: ['個人事業主', '法人', '施工の協力会社'],
    fields: ['companyFree', 'city', 'message'],
    files: null,
  },
  recruit: {
    label: '採用',
    ask: 'ご用件をお選びください',
    about: 'ご希望について',
    topics: ['応募前の相談', '求人への応募', 'その他'],
    fields: ['kana', 'city', 'role', 'message'],
    files: null,
  },
  media: {
    label: '取材・講演',
    ask: 'ご用件をお選びください',
    about: 'ご依頼の内容',
    topics: ['取材・掲載', '講演・登壇', 'その他'],
    fields: ['company', 'theme', 'date', 'message'],
    files: null,
  },
} as const;
export type Kind = keyof typeof kinds;
export const isKind = (v: unknown): v is Kind => typeof v === 'string' && Object.hasOwn(kinds, v);

/** 添付の上限。写真は画面側で縮めてから送る。メール1通の上限（5MiB）に収まる大きさにしている */
export const limits = { count: 5, total: 3_000_000 };
const heads: [string, string, number[]][] = [
  ['image/jpeg', 'jpg', [0xff, 0xd8, 0xff]],
  ['image/png', 'png', [0x89, 0x50, 0x4e, 0x47]],
  ['application/pdf', 'pdf', [0x25, 0x50, 0x44, 0x46, 0x2d]],
];
/** 名前や拡張子ではなく、中身の先頭で種類を見分ける。受け取らない種類なら null */
export function fileType(bytes: Uint8Array): { type: string; ext: string } | null {
  const h = heads.find(([, , sig]) => sig.every((b, i) => bytes[i] === b));
  return h ? { type: h[0], ext: h[1] } : null;
}

interface Field {
  label: string;
  max: number;
  required?: string;
  options?: readonly string[];
  type?: string;
  auto?: string;
  long?: boolean;
}
export const fields = {
  city: { label: '市区町村', max: 100, required: '市区町村を入力してください。', auto: 'address-level2' },
  age: { label: '築年数（おおよそ）', max: 20, options: ['わからない', '5年未満', '5〜10年', '10〜20年', '20年以上'] },
  company: {
    label: '会社名・団体名',
    max: 100,
    required: '会社名または団体名を入力してください。',
    auto: 'organization',
  },
  companyFree: { label: '会社名・屋号（任意）', max: 100, auto: 'organization' },
  area: { label: 'おおよその広さ（任意）', max: 60 },
  ground: { label: '地目', max: 20, options: ['わからない', '宅地', '雑種地', '原野・山林', '農地', 'その他'] },
  kana: { label: 'フリガナ', max: 100, required: 'フリガナを入力してください。' },
  role: { label: '希望の職種', max: 20, options: ['決まっていない', '営業', '施工・現場管理', '事務'] },
  theme: { label: 'テーマ', max: 200, required: 'テーマを入力してください。' },
  date: { label: '掲載・開催の予定日（任意）', max: 60 },
  message: { label: '内容（任意）', max: 3000, long: true },
  name: { label: 'お名前', max: 100, required: 'お名前を入力してください。', auto: 'name' },
  email: {
    label: 'メールアドレス',
    max: 200,
    required: 'メールアドレスを入力してください。',
    type: 'email',
    auto: 'email',
  },
  tel: { label: '電話番号（任意）', max: 30, type: 'tel', auto: 'tel' },
} as const satisfies Record<string, Field>;
export type FieldKey = keyof typeof fields;
export const spec = (k: FieldKey): Field => fields[k];
export const person: FieldKey[] = ['name', 'email', 'tel'];
export const allFields = (kind: Kind): FieldKey[] => [...kinds[kind].fields, ...person];

export interface Inquiry {
  kind: Kind;
  topics: string[];
  agree: boolean;
  values: Partial<Record<FieldKey, string>>;
}
export type Errors = Partial<Record<FieldKey | 'topics' | 'agree' | 'files', string>>;
export const empty = (kind: Kind): Inquiry => ({
  kind,
  topics: [],
  agree: false,
  values: Object.fromEntries(allFields(kind).map((k) => [k, spec(k).options?.[0] ?? ''])),
});

// メールの見出しや宛先に改行などを混ぜられないよう、制御文字を取り除く
/* eslint-disable no-control-regex */
const line = (v: unknown) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim() : '');
const block = (v: unknown) =>
  typeof v === 'string'
    ? v
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
        .trim()
    : '';
/* eslint-enable no-control-regex */

/** 用件にない項目と選択肢にない値を落とす */
export function clean(input: unknown): Inquiry {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const kind = isKind(v.kind) ? v.kind : 'home',
    raw = (v.values && typeof v.values === 'object' ? v.values : {}) as Record<string, unknown>;
  return {
    kind,
    agree: v.agree === true,
    topics: Array.isArray(v.topics) ? kinds[kind].topics.filter((t) => (v.topics as unknown[]).includes(t)) : [],
    values: Object.fromEntries(
      allFields(kind).map((k) => {
        const f = spec(k),
          s = f.long ? block(raw[k]) : line(raw[k]);
        return [k, f.options ? (f.options.includes(s) ? s : f.options[0]) : s];
      }),
    ),
  };
}

export function check(v: Inquiry): Errors {
  const e: Errors = {};
  if (!v.topics.length) e.topics = '1つ以上お選びください。';
  for (const k of allFields(v.kind)) {
    const f = spec(k),
      s = v.values[k] ?? '';
    if (!s) {
      if (f.required) e[k] = f.required;
      continue;
    }
    if (s.length > f.max) e[k] = `${f.max}文字以内で入力してください。`;
    else if (k === 'email' && !/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(s))
      e[k] = 'メールアドレスの形を確認してください。例：name@example.com';
    else if (k === 'tel' && !/^[\d０-９+＋()（）\-－ー\s]{9,}$/.test(s))
      e[k] = '電話番号は数字とハイフンで入力してください。';
  }
  if (!v.agree) e.agree = '個人情報保護方針をご確認のうえ、同意の欄にチェックを入れてください。';
  return e;
}
