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

export function originOf(headers: Headers): string {
  const host = headers.get('host') ?? 'localhost';
  const proto =
    headers.get('x-forwarded-proto') ??
    (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}
