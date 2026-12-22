import { z } from 'zod';
import { slugSchema } from '@/common/doc/schema';
import { denyGuest } from '@/domain/auth/server/session';
import { createPage } from '@/domain/page/server/repo';
import { getDb } from '@/lib/db';
import { fail, readBody } from '@/lib/http';

const utmValue = z.string().trim().max(100).default('');
const createSchema = z.object({
  slug: z.string(),
  utm: z
    .object({
      utmSource: utmValue,
      utmMedium: utmValue,
      utmCampaign: utmValue,
    })
    .default({}),
});

export async function POST(request: Request) {
  const denied = await denyGuest();
  if (denied) return denied;
  const input = await readBody(request, createSchema);
  if (!input) return fail('입력한 내용의 형식이 맞지 않습니다');
  const slug = slugSchema.safeParse(input.slug);
  if (!slug.success) return fail(slug.error.issues[0].message);
  const id = await createPage(await getDb(), slug.data, input.utm);
  return id ? Response.json({ id }) : fail('이미 사용 중인 주소입니다', 409);
}
