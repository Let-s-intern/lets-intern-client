import { ActiveChallengeType } from '@/schema';

import {
  getActiveChallengePathname,
  getActiveChallengeTag,
  isActiveChallengeSelected,
  pickStartDateChallenges,
  sortActiveChallenges,
} from './activeChallengeRadio';

const item = (
  override: Partial<ActiveChallengeType> = {},
): ActiveChallengeType => ({
  id: 10,
  title: '마케팅 챌린지',
  beginning: '2026-10-01T00:00:00',
  deadline: '2026-10-05T00:00:00',
  startDate: '2026-10-06T00:00:00',
  endDate: '2026-10-20T00:00:00',
  challengeVersionId: null,
  versionTitle: null,
  programTitle: null,
  ...override,
});

describe('isActiveChallengeSelected', () => {
  it('챌린지 id 와 버전 id 가 모두 같아야 선택이다', () => {
    const a = item({ challengeVersionId: 1 });
    const b = item({ challengeVersionId: 2 });

    expect(isActiveChallengeSelected(a, 10, 1)).toBe(true);
    expect(isActiveChallengeSelected(b, 10, 1)).toBe(false);
    expect(isActiveChallengeSelected(a, 11, 1)).toBe(false);
  });

  it('버전 없는 챌린지는 버전 id null 끼리 같다(undefined 도 null 로 본다)', () => {
    expect(isActiveChallengeSelected(item(), 10, null)).toBe(true);
    expect(
      isActiveChallengeSelected(
        item({ challengeVersionId: undefined }),
        10,
        null,
      ),
    ).toBe(true);
    expect(
      isActiveChallengeSelected(item({ challengeVersionId: 1 }), 10, null),
    ).toBe(false);
  });
});

describe('getActiveChallengeTag', () => {
  it('versionTitle 이 있으면 그 값', () => {
    expect(
      getActiveChallengeTag(
        item({ title: '[경력자] 마케팅', versionTitle: '무경력자' }),
      ),
    ).toBe('무경력자');
  });

  it('versionTitle 이 없으면 제목 대괄호 fallback', () => {
    expect(getActiveChallengeTag(item({ title: '[경력자] 마케팅' }))).toBe(
      '경력자',
    );
    expect(getActiveChallengeTag(item())).toBeNull();
  });
});

describe('sortActiveChallenges', () => {
  it('startDate 순, 같은 날이면 서버 순서(sortOrder)를 유지하고 원본은 그대로', () => {
    const late = item({ id: 1, startDate: '2026-10-10T00:00:00' });
    const sameDayFirst = item({ id: 2, challengeVersionId: 5 });
    const sameDaySecond = item({ id: 2, challengeVersionId: 4 });
    const list = [late, sameDayFirst, sameDaySecond];

    expect(sortActiveChallenges(list)).toEqual([
      sameDayFirst,
      sameDaySecond,
      late,
    ]);
    expect(list[0]).toBe(late);
  });
});

describe('getActiveChallengePathname', () => {
  it('버전 항목은 버전 노출 제목 slug 와 version 파라미터', () => {
    expect(
      getActiveChallengePathname(
        item({ challengeVersionId: 3, programTitle: '무경력자 챌린지' }),
      ),
    ).toBe(
      `/program/challenge/10/${encodeURIComponent('무경력자-챌린지')}?version=3`,
    );
  });

  it('버전 없는 항목은 챌린지 제목 slug', () => {
    expect(getActiveChallengePathname(item())).toBe(
      `/program/challenge/10/${encodeURIComponent('마케팅-챌린지')}`,
    );
  });
});

describe('pickStartDateChallenges', () => {
  const STUDENT = '대학생·무경력자 Ver.';
  const INTERN = '인턴·실무 경험자 Ver.';
  // 운영 449(버전 17·18), 564(버전 23·24) 와 같은 모양. 버전 id 는 기수마다 다르고 이름은 같다
  const v17 = item({ id: 449, challengeVersionId: 17, versionTitle: STUDENT });
  const v18 = item({ id: 449, challengeVersionId: 18, versionTitle: INTERN });
  const v23 = item({
    id: 564,
    challengeVersionId: 23,
    versionTitle: STUDENT,
    startDate: '2026-11-06T00:00:00',
  });
  const v24 = item({
    id: 564,
    challengeVersionId: 24,
    versionTitle: INTERN,
    startDate: '2026-11-06T00:00:00',
  });
  const list = [v17, v18, v23, v24];

  it('기수마다 같은 버전명의 항목 하나', () => {
    expect(pickStartDateChallenges(list, 18, INTERN)).toEqual([v18, v24]);
    expect(pickStartDateChallenges(list, 23, STUDENT)).toEqual([v17, v23]);
  });

  it('같은 버전명이 없는 기수는 그 기수의 첫 항목', () => {
    const other = item({
      id: 600,
      challengeVersionId: 30,
      versionTitle: '다른 이름',
    });
    const otherSecond = item({
      id: 600,
      challengeVersionId: 31,
      versionTitle: '또 다른 이름',
    });
    const plain = item({ id: 601 });

    expect(
      pickStartDateChallenges(
        [v17, v18, other, otherSecond, plain],
        18,
        INTERN,
      ),
    ).toEqual([v18, other, plain]);
  });

  it('버전 없는 챌린지에서도 버전 있는 기수를 기수당 첫 항목으로 보인다', () => {
    // QA 포트폴리오 59기(버전 있음, 9/11) → 58기(버전 없음, 9/14) 로 옮겨도 59기 시작일이 남아야 한다
    const plain = item({ id: 601 });

    expect(pickStartDateChallenges([...list, plain], null, null)).toEqual([
      v17,
      v23,
      plain,
    ]);
  });
});
