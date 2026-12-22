import { describe, expect, it, vi } from 'vitest';
import { couponUsersResponseSchema } from './couponUsers';

vi.mock('@/utils/axios', () => ({ default: { get: vi.fn() } }));

describe('couponUsersResponseSchema', () => {
  it('서버 계약대로 온 응답을 그대로 받는다', () => {
    const response = {
      userList: [
        {
          userId: 1,
          name: '홍길동',
          email: 'hong@example.com',
          phoneNum: '010-1234-5678',
          marketingAgree: true,
          registeredAt: '2026-12-01T10:00:00',
          autoIssued: true,
          usedCount: 2,
        },
      ],
      autoIssueOmitted: false,
    };

    expect(couponUsersResponseSchema.parse(response)).toEqual(response);
  });

  it('등록하지 않은 유저의 null 필드를 받는다', () => {
    const parsed = couponUsersResponseSchema.parse({
      userList: [
        {
          userId: 2,
          name: null,
          email: null,
          phoneNum: null,
          marketingAgree: null,
          registeredAt: null,
          autoIssued: false,
          usedCount: 1,
        },
      ],
      autoIssueOmitted: true,
    });

    expect(parsed.userList[0].registeredAt).toBeNull();
    expect(parsed.autoIssueOmitted).toBe(true);
  });

  it('userId 말고는 필드가 빠져도 받는다', () => {
    const parsed = couponUsersResponseSchema.parse({
      userList: [{ userId: 3 }],
    });

    expect(parsed.userList).toEqual([{ userId: 3 }]);
    expect(parsed.autoIssueOmitted).toBeUndefined();
  });

  it('userList 가 없으면 거부한다', () => {
    expect(() =>
      couponUsersResponseSchema.parse({ autoIssueOmitted: false }),
    ).toThrow();
  });
});
