import { fileType } from '@shared/inquiry';

/** 写真を長辺1600pxのJPEGに描き直す。撮影場所などの記録も、ここで消える。PDFはそのまま返す */
export async function preparePhoto(file: File): Promise<File | null> {
  if (fileType(new Uint8Array(await file.slice(0, 8).arrayBuffer()))?.ext === 'pdf') return file;
  try {
    const img = await createImageBitmap(file),
      k = Math.min(1, 1600 / Math.max(img.width, img.height)),
      c = document.createElement('canvas');
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    const x = c.getContext('2d')!;
    x.fillStyle = '#fff';
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    img.close();
    const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.8));
    return b && new File([b], file.name, { type: 'image/jpeg' });
  } catch {
    return null;
  }
}
