import { denyGuest } from '@/domain/auth/server/session';
import { getDb } from '@/lib/db';
import { fail } from '@/lib/http';

// Vercel 함수의 요청 본문 한도(4.5MB)보다 작게 둔다
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const file = (await request.formData()).get('file');
  if (!(file instanceof File) || !file.size) return fail('파일이 없습니다');
  if (file.size > MAX_BYTES) {
    return fail('4MB 이하 파일만 올릴 수 있습니다', 413);
  }
  const id = crypto.randomUUID();
  await (
    await getDb()
  ).execute({
    sql: 'INSERT INTO files (id, name, mime, size, body, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    args: [
      id,
      file.name.slice(0, 200),
      file.type || 'application/octet-stream',
      file.size,
      new Uint8Array(await file.arrayBuffer()),
      Date.now(),
    ],
  });
  return Response.json({
    src: `/api/files/${id}`,
    name: file.name,
    size: file.size,
  });
}
