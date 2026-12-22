import { describe, expect, it } from 'vitest';
import { buildCouponRegistrationCsv } from './couponRegistrationCsv';

describe('buildCouponRegistrationCsv', () => {
  it('머리글과 등록 유저 행을 만들고 마케팅 수신 동의를 글자로 바꾼다', () => {
    const csv = buildCouponRegistrationCsv([
      {
        userId: 1,
        name: '홍길동',
        email: 'hong@example.com',
        phoneNum: '010-1234-5678',
        marketingAgree: true,
        registeredAt: '2026-12-20T13:50:17',
        usedCount: 2,
      },
      {
        userId: 2,
        name: null,
        email: null,
        phoneNum: null,
        marketingAgree: false,
        registeredAt: null,
        usedCount: null,
      },
    ]);

    expect(csv.split('\n')).toEqual([
      '이름,이메일,전화번호,마케팅 수신 동의,등록 일시,사용 횟수',
      '홍길동,hong@example.com,010-1234-5678,동의,2026-12-20 13:50,2',
      ',,,미동의,,0',
    ]);
  });

  it('쉼표와 따옴표가 든 값은 따옴표로 감싼다', () => {
    const csv = buildCouponRegistrationCsv([
      { userId: 1, name: '김, "철수"', usedCount: 0 },
    ]);

    expect(csv.split('\n')[1]).toBe('"김, ""철수""",,,,,0');
  });
});
