import { z } from 'zod';
import { docSchema, slugSchema } from '@/common/doc/schema';
import { denyGuest } from '@/domain/auth/server/session';
import { deletePage, renamePage, saveDoc } from '@/domain/page/server/repo';
import { getDb } from '@/lib/db';
import { fail, readBody } from '@/lib/http';

interface Context {
  params: Promise<{ id: string }>;
}

const saveSchema = z.object({ doc: docSchema, version: z.number().int() });

export async function PUT(request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  const input = await readBody(request, saveSchema);
  if (!input) return fail('저장할 내용의 형식이 맞지 않습니다');
  const { id } = await params;
  const version = await saveDoc(await getDb(), id, input.doc, input.version);
  return version
    ? Response.json({ version })
    : fail('다른 곳에서 먼저 수정했습니다. 새로고침해 주세요', 409);
}

export async function PATCH(request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  const input = await readBody(request, z.object({ slug: z.string() }));
  const slug = slugSchema.safeParse(input?.slug);
  if (!slug.success) return fail(slug.error.issues[0].message);
  const ok = await renamePage(await getDb(), (await params).id, slug.data);
  return ok
    ? Response.json({ slug: slug.data })
    : fail('이미 사용 중인 주소입니다', 409);
}

export async function DELETE(_request: Request, { params }: Context) {
  const denied = await denyGuest();
  if (denied) return denied;
  await deletePage(await getDb(), (await params).id);
  return Response.json({ ok: true });
}
