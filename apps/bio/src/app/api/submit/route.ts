import { toPublicDoc } from '@/common/doc/visibility';
import { getPage } from '@/domain/page/server/repo';
import {
  insertSubmission,
  submitSchema,
  validateSubmission,
} from '@/domain/submission/server/submission';
import { getDb } from '@/lib/db';
import { fail, readBody } from '@/lib/http';
import { allowHit, clientKey } from '@/lib/rateLimit';

export async function POST(request: Request) {
  const input = await readBody(request, submitSchema);
  if (!input) return fail('입력한 내용을 확인해 주세요');

  const db = await getDb();
  const page = await getPage(db, input.pageId);
  if (!page?.doc.settings.published) {
    return fail('페이지를 찾을 수 없습니다', 404);
  }
  const message = validateSubmission(toPublicDoc(page.doc), input);
  if (message) return fail(message);
  if (
    !(await allowHit(db, `submit:${clientKey(request.headers)}`, 10, 60_000))
  ) {
    return fail('잠시 뒤 다시 시도해 주세요', 429);
  }
  await insertSubmission(db, input);

  const block = page.doc.blocks.find((b) => b.id === input.blockId);
  return Response.json({
    files: block?.type === 'file' ? block.data.files : undefined,
  });
}
