import { limits } from '@shared/inquiry';
import { preparePhoto } from './preparePhoto';

const totalSize = (files: File[]) => files.reduce((sum, file) => sum + file.size, 0);

/** 選んだファイルを小さくして足す。読めないものと、上限を超えるものは足さず、その理由を返す */
export async function addAttachments(current: File[], picked: File[]): Promise<{ files: File[]; message?: string }> {
  const files = [...current];
  const unreadable: string[] = [];
  let over = false;
  for (const file of picked) {
    const ready = await preparePhoto(file);
    if (!ready) unreadable.push(file.name);
    else if (files.length >= limits.count || totalSize(files) + ready.size > limits.total) over = true;
    else files.push(ready);
  }
  const message = [
    unreadable.length > 0 && `${unreadable.join('、')} は読み込めませんでした。JPEG、PNG、PDFでお試しください。`,
    over && `${limits.count}点、合計${limits.total / 1_000_000}MBまでです。入りきらないものは追加していません。`,
  ]
    .filter(Boolean)
    .join('');
  return { files, message: message || undefined };
}
