import { describe, expect, it } from 'vitest';
import {
  createToken,
  matchAccount,
  SESSION_SECONDS,
  verifyToken,
} from './token';

const secret = 'test-secret';

describe('세션 토큰', () => {
  it('발급한 토큰을 통과시킨다', () => {
    expect(verifyToken(createToken('staff', secret), 'staff', secret)).toBe(
      true,
    );
  });

  it('위조, 다른 키, 다른 계정, 빈 값을 막는다', () => {
    const token = createToken('staff', secret);
    const forged = `${Buffer.from('{"id":"staff","exp":9999999999999}').toString('base64url')}.${token.split('.')[1]}`;
    expect(verifyToken(forged, 'staff', secret)).toBe(false);
    expect(verifyToken(token, 'staff', 'other')).toBe(false);
    expect(verifyToken(token, 'other', secret)).toBe(false);
    expect(verifyToken(undefined, 'staff', secret)).toBe(false);
  });

  it('만료된 토큰을 막는다', () => {
    const token = createToken('staff', secret, 0);
    expect(
      verifyToken(token, 'staff', secret, SESSION_SECONDS * 1000 + 1),
    ).toBe(false);
  });
});

describe('계정 확인', () => {
  const account = { id: 'staff', password: 'pw' };
  it('둘 다 맞아야 통과한다', () => {
    expect(matchAccount(account, account)).toBe(true);
    expect(matchAccount({ id: 'staff', password: 'x' }, account)).toBe(false);
    expect(matchAccount({ id: 'x', password: 'pw' }, account)).toBe(false);
  });
});
