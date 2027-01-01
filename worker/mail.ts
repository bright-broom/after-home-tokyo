import { allFields, kinds, spec, type Inquiry } from '../shared/inquiry.ts';

export interface Attached {
  type: string;
  ext: string;
  content: ArrayBuffer;
}

/** 担当者に届くメールを組み立てる。添付の名前は送信者の付けたものを使わず、番号に付け替える */
export function compose(v: Inquiry, from: string, to: string, files: Attached[] = []) {
  const label = kinds[v.kind].label;
  const text = [
    'ホームページからお問い合わせがありました。',
    '',
    `ご用件：${label}`,
    `内容：${v.topics.join('、')}`,
    '',
    ...allFields(v.kind).map((k) => {
      const s = v.values[k] || '（記入なし）',
        name = spec(k).label.replace('（任意）', '');
      return spec(k).long ? `${name}：\n${s}\n` : `${name}：${s}`;
    }),
    `添付：${files.length ? `${files.length}件` : 'なし'}`,
  ].join('\n');
  return {
    from,
    to,
    replyTo: v.values.email ?? '',
    subject: `【${label}】ホームページ`,
    text,
    attachments: files.map((f, i) => ({
      disposition: 'attachment' as const,
      filename: `attachment-${i + 1}.${f.ext}`,
      type: f.type,
      content: f.content,
    })),
  };
}
