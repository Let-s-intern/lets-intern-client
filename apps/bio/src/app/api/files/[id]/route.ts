import { getDb } from '@/lib/db';
import { fail } from '@/lib/http';

const INLINE = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { rows } = await (
    await getDb()
  ).execute({
    sql: 'SELECT name, mime, body FROM files WHERE id = ?',
    args: [(await params).id],
  });
  if (!rows[0]) return fail('파일을 찾을 수 없습니다', 404);
  const mime = String(rows[0].mime);
  // 이미지가 아닌 파일은 이 도메인에서 열리지 않고 내려받아지게 한다
  const inline = INLINE.has(mime);
  return new Response(rows[0].body as ArrayBuffer, {
    headers: {
      'Content-Type': inline ? mime : 'application/octet-stream',
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(String(rows[0].name))}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
