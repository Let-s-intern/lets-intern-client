import { z } from 'zod';
import { slugSchema } from '@/common/doc/schema';
import { denyGuest } from '@/domain/auth/server/session';
import { createPage } from '@/domain/page/server/repo';
import { getDb } from '@/lib/db';
import { fail, readBody } from '@/lib/http';

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const input = await readBody(request, z.object({ slug: z.string() }));
  const slug = slugSchema.safeParse(input?.slug);
  if (!slug.success) return fail(slug.error.issues[0].message);
  const id = await createPage(await getDb(), slug.data);
  return id ? Response.json({ id }) : fail('이미 사용 중인 주소입니다', 409);
}
