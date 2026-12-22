import { describe, expect, it } from 'vitest';
import {
  buildCouponUsersCsv,
  holdingPathToText,
  matchesCouponUserFilter,
  usedCountToText,
} from './couponUsersCsv';

const REGISTERED_AT = '2026-12-20T13:50:17';

describe('holdingPathToText', () => {
  it('코드만 등록했으면 코드 등록', () => {
    expect(
      holdingPathToText({ registeredAt: REGISTERED_AT, autoIssued: false }),
    ).toBe('코드 등록');
  });

  it('자동 지급 대상이기만 하면 자동 지급', () => {
    expect(holdingPathToText({ registeredAt: null, autoIssued: true })).toBe(
      '자동 지급',
    );
  });

  it('둘 다면 둘을 쉼표로 잇는다', () => {
    expect(
      holdingPathToText({ registeredAt: REGISTERED_AT, autoIssued: true }),
    ).toBe('코드 등록, 자동 지급');
  });

  it('둘 다 아니면 없음', () => {
    expect(holdingPathToText({ registeredAt: null, autoIssued: false })).toBe(
      '없음',
    );
    expect(holdingPathToText({})).toBe('없음');
  });
});

describe('usedCountToText', () => {
  it('쓴 횟수가 있으면 N회, 없으면 미사용', () => {
    expect(usedCountToText(2)).toBe('2회');
    expect(usedCountToText(0)).toBe('미사용');
    expect(usedCountToText(null)).toBe('미사용');
    expect(usedCountToText(undefined)).toBe('미사용');
  });
});

describe('matchesCouponUserFilter', () => {
  const registeredUnused = { registeredAt: REGISTERED_AT, usedCount: 0 };
  const autoIssuedUnused = { autoIssued: true, usedCount: null };
  const registeredUsed = { registeredAt: REGISTERED_AT, usedCount: 1 };
  const usedWithoutHolding = { registeredAt: null, usedCount: 3 };
  const users = [
    registeredUnused,
    autoIssuedUnused,
    registeredUsed,
    usedWithoutHolding,
  ];

  it('전체는 모두 통과한다', () => {
    expect(users.filter((u) => matchesCouponUserFilter(u, 'ALL'))).toEqual(
      users,
    );
  });

  it('미사용 보유는 등록했거나 자동 지급이면서 쓰지 않은 유저만', () => {
    expect(
      users.filter((u) => matchesCouponUserFilter(u, 'UNUSED_HOLDING')),
    ).toEqual([registeredUnused, autoIssuedUnused]);
  });

  it('사용함은 한 번 이상 쓴 유저만', () => {
    expect(users.filter((u) => matchesCouponUserFilter(u, 'USED'))).toEqual([
      registeredUsed,
      usedWithoutHolding,
    ]);
  });
});

describe('buildCouponUsersCsv', () => {
  it('머리글과 유저 행을 만들고 보유 경로와 사용을 글자로 바꾼다', () => {
    const csv = buildCouponUsersCsv([
      {
        userId: 1,
        name: '홍길동',
        email: 'hong@example.com',
        phoneNum: '010-1234-5678',
        marketingAgree: true,
        registeredAt: REGISTERED_AT,
        autoIssued: false,
        usedCount: 2,
      },
      {
        userId: 2,
        name: null,
        email: null,
        phoneNum: null,
        marketingAgree: false,
        registeredAt: null,
        autoIssued: true,
        usedCount: null,
      },
    ]);

    expect(csv.split('\n')).toEqual([
      '이름,이메일,전화번호,마케팅 수신 동의,보유 경로,등록 일시,사용',
      '홍길동,hong@example.com,010-1234-5678,동의,코드 등록,2026-12-20 13:50,2회',
      ',,,미동의,자동 지급,,미사용',
    ]);
  });

  it('쉼표와 따옴표가 든 값은 따옴표로 감싼다', () => {
    const csv = buildCouponUsersCsv([
      {
        userId: 1,
        name: '김, "철수"',
        registeredAt: REGISTERED_AT,
        autoIssued: true,
        usedCount: 0,
      },
    ]);

    expect(csv.split('\n')[1]).toBe(
      '"김, ""철수""",,,,"코드 등록, 자동 지급",2026-12-20 13:50,미사용',
    );
  });
});
