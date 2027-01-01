import { fileType } from '@shared/inquiry';

/** 写真の長い辺の上限（画素） */
const LONGEST = 1600;

/** 写真を縮めたJPEGに描き直す。撮影場所などの記録も、ここで消える。PDFはそのまま返し、読めないものは null */
export async function preparePhoto(file: File): Promise<File | null> {
  try {
    const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
    if (fileType(head)?.ext === 'pdf') return file;
    const image = await createImageBitmap(file);
    const scale = Math.min(1, LONGEST / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    const context = canvas.getContext('2d')!;
    // 透明な部分が黒くならないように、白を敷いてから描く
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    return blob && new File([blob], file.name, { type: 'image/jpeg' });
  } catch {
    return null;
  }
}
