import type { z } from 'zod';

export function fail(message: string, status = 400): Response {
  return Response.json({ message }, { status });
}

export async function readBody<T extends z.ZodTypeAny>(
  request: Request,
  schema: T,
): Promise<z.infer<T> | null> {
  try {
    const result = schema.safeParse(await request.json());
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

/** 페이지 주소의 앞부분. 운영에서는 어느 주소로 들어와도 대표 도메인을 쓴다. */
export function originOf(headers: Headers): string {
  const { VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL } = process.env;
  if (VERCEL_ENV === 'production' && VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  const host = headers.get('host') ?? 'localhost';
  const proto =
    headers.get('x-forwarded-proto') ??
    (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}
