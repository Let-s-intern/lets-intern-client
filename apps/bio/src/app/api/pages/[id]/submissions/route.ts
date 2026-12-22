import { z } from 'zod';
import { toCsv } from '@/common/utils/csv';
import { denyGuest } from '@/domain/auth/server/session';
import {
  SUBMISSION_KINDS,
  type SubmissionKind,
} from '@/domain/submission/kinds';
import {
  countSubmissions,
  listSubmissions,
} from '@/domain/submission/server/submission';
import { getDb } from '@/lib/db';
import { fail, readBody } from '@/lib/http';

interface Context {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  const db = await getDb();
  const { id } = await params;
  const query = new URL(request.url).searchParams;
  const kind = query.get('kind');
  if (!kind) return Response.json(await countSubmissions(db, id));

  const csv = query.get('format') === 'csv';
  const rows = await listSubmissions(
    db,
    id,
    kind as SubmissionKind | 'marketing',
    csv ? 100_000 : 500,
  );
  if (!csv) return Response.json(rows);

  const name = (k: string) =>
    SUBMISSION_KINDS.find((v) => v.id === k)?.name ?? k;
  const body = toCsv(
    [
      '접수일시',
      '종류',
      '항목',
      '이름',
      '이메일',
      '휴대폰번호',
      '내용',
      '광고 수신 동의',
    ],
    rows.map((r) => [
      new Date(r.createdAt).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' }),
      name(r.kind),
      r.item,
      r.name,
      r.email,
      r.phone,
      r.message,
      r.marketing ? '동의' : '미동의',
    ]),
  );
  return new Response(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="submissions.csv"',
    },
  });
}

const replySchema = z.object({
  submissionId: z.string(),
  reply: z.string().trim().max(1000),
});

export async function PATCH(request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  const input = await readBody(request, replySchema);
  if (!input) return fail('답글을 확인해 주세요');
  await (
    await getDb()
  ).execute({
    sql: 'UPDATE submissions SET reply = ? WHERE id = ? AND page_id = ?',
    args: [input.reply, input.submissionId, (await params).id],
  });
  return Response.json({ ok: true });
}

export async function DELETE(request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  const submissionId = new URL(request.url).searchParams.get('submissionId');
  await (
    await getDb()
  ).execute({
    sql: 'DELETE FROM submissions WHERE id = ? AND page_id = ?',
    args: [submissionId, (await params).id],
  });
  return Response.json({ ok: true });
}
