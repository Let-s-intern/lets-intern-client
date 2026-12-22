export interface Uploaded {
  src: string;
  name: string;
  size: number;
}

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_SIDE = 1600;

async function shrink(file: File): Promise<File> {
  // GIF 는 줄이면 움직임이 사라지므로 그대로 둔다
  if (file.type === 'image/gif') return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, 'image/webp', 0.86);
  });
  return blob && blob.size < file.size
    ? new File([blob], file.name.replace(/\.\w+$/, '.webp'), {
        type: blob.type,
      })
    : file;
}

export async function uploadFile(
  file: File,
  image: boolean,
): Promise<Uploaded> {
  let body = file;
  if (image) {
    try {
      body = await shrink(file);
    } catch {
      throw new Error(
        '이미지를 읽지 못했습니다. JPG, PNG, WEBP, GIF 만 올릴 수 있습니다',
      );
    }
  }
  if (body.size > MAX_BYTES)
    throw new Error('4MB 이하 파일만 올릴 수 있습니다');
  const form = new FormData();
  form.set('file', body);
  const response = await fetch('/api/files', { method: 'POST', body: form });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message);
  return result;
}
