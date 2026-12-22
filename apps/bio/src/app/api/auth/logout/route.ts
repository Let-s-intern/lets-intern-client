import { cookies } from 'next/headers';
import { SESSION_COOKIE } from '@/domain/auth/server/token';

export async function POST() {
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
