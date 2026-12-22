import { afterEach, describe, expect, it, vi } from 'vitest';
import { originOf } from './http';

afterEach(() => vi.unstubAllEnvs());

describe('originOf', () => {
  it('운영에서는 접속한 주소와 상관없이 대표 도메인을 쓴다', () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'bio.example.com');
    const headers = new Headers({ host: 'bio.vercel.app' });
    expect(originOf(headers)).toBe('https://bio.example.com');
  });

  it('그 밖에는 접속한 주소를 쓴다', () => {
    vi.stubEnv('VERCEL_ENV', '');
    const headers = new Headers({ host: 'localhost:3003' });
    expect(originOf(headers)).toBe('http://localhost:3003');
  });
});
