jest.mock('@letscareer/api', () => ({
  createDefaultAxios: jest.fn(() => ({})),
  createV2Axios: jest.fn(() => ({})),
  fetchJson: jest.fn(),
}));

import { MypageApplication } from '@/api/application';
import { mypageApplicationsSchema } from '@/api/application';
import dayjs from '@/lib/dayjs';
import { toMypageApplicationCardConfig } from './applicationCardConfig';

const baseChallenge: MypageApplication = {
  id: 1,
  programId: 100,
  programType: 'CHALLENGE',
  programStatusType: 'PROCEEDING',
  programTitle: '자소서 완성 챌린지',
  programShortDesc: '설명',
  programThumbnail: '',
  // 시작일이 지나야 대시보드 입장 버튼이 생긴다.
  programStartDate: dayjs().subtract(3, 'day'),
  programEndDate: dayjs().add(10, 'day'),
  createDate: dayjs().subtract(10, 'day'),
  status: 'IN_PROGRESS',
  pricePlanType: 'BASIC',
  challengeOptionList: [],
  chatLink: 'https://open.kakao.com/o/abc123',
  chatPassword: '1234',
  challengeVersionTitle: null,
  canChangeVersion: false,
  canUpgradePlan: false,
};

const openChatOf = (application: MypageApplication) =>
  toMypageApplicationCardConfig(application).openChat;

describe('toMypageApplicationCardConfig - 오픈채팅방', () => {
  it('챌린지에 chatLink 가 있으면 링크와 참여코드를 함께 넘긴다', () => {
    expect(openChatOf(baseChallenge)).toEqual({
      link: 'https://open.kakao.com/o/abc123',
      password: '1234',
    });
  });

  it('참여코드가 없으면 password 를 비운다 - 모달 없이 바로 입장하는 분기', () => {
    expect(openChatOf({ ...baseChallenge, chatPassword: null })).toEqual({
      link: 'https://open.kakao.com/o/abc123',
      password: undefined,
    });
  });

  it('참여코드가 "없음" 류 값이어도 코드 없음으로 취급한다 - 운영 오입력 방어', () => {
    expect(openChatOf({ ...baseChallenge, chatPassword: '없음' })).toEqual({
      link: 'https://open.kakao.com/o/abc123',
      password: undefined,
    });
  });

  it('chatLink 가 없으면 노출하지 않는다', () => {
    expect(openChatOf({ ...baseChallenge, chatLink: null })).toBeUndefined();
  });

  it('chatLink 가 빈 문자열이면 노출하지 않는다', () => {
    expect(openChatOf({ ...baseChallenge, chatLink: '' })).toBeUndefined();
  });

  it('참여종료된 챌린지에는 노출하지 않는다', () => {
    expect(
      openChatOf({ ...baseChallenge, programStatusType: 'POST' }),
    ).toBeUndefined();
  });

  it('시작 전(참여예정)에도 노출한다 - OT 전 입장이 가장 필요한 시점이다', () => {
    const config = toMypageApplicationCardConfig({
      ...baseChallenge,
      programStatusType: 'PREV',
      programStartDate: dayjs().add(3, 'day'),
    });
    expect(config.openChat).toBeDefined();
    // 시작 전이라 대시보드 입장 버튼은 아직 없다.
    expect(config.actionButton).toBeUndefined();
  });

  it('라이트 플랜은 대시보드에 못 들어가지만 오픈채팅방은 노출한다', () => {
    const config = toMypageApplicationCardConfig({
      ...baseChallenge,
      pricePlanType: 'LIGHT',
    });
    expect(config.openChat).toBeDefined();
    expect(config.actionButton).toBeUndefined();
  });

  it('라이브 프로그램에는 노출하지 않는다', () => {
    expect(
      openChatOf({ ...baseChallenge, programType: 'LIVE' }),
    ).toBeUndefined();
  });

  it('BE 응답에 필드가 없어도(undefined) 깨지지 않는다', () => {
    const {
      chatLink: _chatLink,
      chatPassword: _chatPassword,
      ...withoutChat
    } = baseChallenge;
    const config = toMypageApplicationCardConfig(
      withoutChat as MypageApplication,
    );
    expect(config.openChat).toBeUndefined();
    // 기존 대시보드 입장 버튼은 그대로 살아 있어야 한다.
    expect(config.actionButton?.label).toBe('대시보드 입장');
  });
});

describe('toMypageApplicationCardConfig - 시작 전 대시보드 입장 (LC-3798)', () => {
  const beforeStart: MypageApplication = {
    ...baseChallenge,
    programStatusType: 'PREV',
    programStartDate: dayjs().add(10, 'day'),
    programEndDate: dayjs().add(30, 'day'),
  };

  it('인적성 플랫폼 챌린지는 시작 전에도 입장 버튼을 둔다', () => {
    const config = toMypageApplicationCardConfig({
      ...beforeStart,
      learningProductCode: 'gsat',
    });
    expect(config.actionButton).toEqual({
      label: '대시보드 입장',
      href: '/challenge/1/100',
    });
  });

  it('다른 챌린지는 지금처럼 시작 전에 버튼을 두지 않는다', () => {
    expect(
      toMypageApplicationCardConfig(beforeStart).actionButton,
    ).toBeUndefined();
  });
});

describe('LIVE_MENTORING 신청 카드', () => {
  const liveMentoringApplication: MypageApplication = {
    ...baseChallenge,
    programId: 1,
    programType: 'LIVE_MENTORING',
  };

  it('신청 목록 스키마가 LIVE_MENTORING을 허용한다', () => {
    const parsed = mypageApplicationsSchema.parse({
      applicationList: [{ programType: 'LIVE_MENTORING' }],
    });

    expect(parsed.applicationList[0].programType).toBe('LIVE_MENTORING');
  });

  it('멘토링 라벨과 입장 경로를 생성한다', () => {
    const config = toMypageApplicationCardConfig(liveMentoringApplication);

    expect(config.categoryLabel).toBe('LIVE 멘토링');
    expect(config.actionButton).toEqual({
      label: '멘토링 입장',
      href: '/live-mentoring/1',
    });
  });
});

describe('toMypageApplicationCardConfig - 멤버십 기수 (LC-3219)', () => {
  const actionButtonOf = (application: MypageApplication) =>
    toMypageApplicationCardConfig(application).actionButton;

  it('결제 대상이 아닌 기수(309)도 노션 가이드로 보낸다', () => {
    // 운영 env 를 384 로 올리자 309 가 멤버십으로 인정되지 않아, 이 버튼이 '가이드 확인'
    // 대신 '대시보드 입장' 으로 바뀌었다. 멤버십은 챌린지 대시보드를 쓰지 않으므로
    // 8월 기수 참여자가 가이드에 닿을 길이 사라졌다. 그 회귀를 여기서 막는다.
    expect(actionButtonOf({ ...baseChallenge, programId: 309 })).toEqual({
      label: '가이드 확인',
      href: expect.stringContaining('notion.site'),
      external: true,
    });
  });

  it('현행 기수(384)도 노션 가이드로 보낸다', () => {
    expect(actionButtonOf({ ...baseChallenge, programId: 384 })).toEqual({
      label: '가이드 확인',
      href: expect.stringContaining('notion.site'),
      external: true,
    });
  });

  it('멤버십이 아닌 챌린지는 대시보드 입장을 유지한다', () => {
    expect(actionButtonOf(baseChallenge)).toEqual({
      label: '대시보드 입장',
      href: `/challenge/${baseChallenge.id}/${baseChallenge.programId}`,
    });
  });

  it('LIVE 프로그램은 programId 가 기수 번호와 같아도 가이드로 보내지 않는다', () => {
    // programId 는 프로그램 타입마다 별도 채번이라 LIVE 309 가 존재할 수 있다.
    expect(
      actionButtonOf({
        ...baseChallenge,
        programType: 'LIVE',
        programId: 309,
      }),
    ).toEqual({ label: '클래스 입장', href: '/program/live/309' });
  });
});

describe('toMypageApplicationCardConfig - 버전 (LC-3247)', () => {
  const versionOf = (application: MypageApplication) =>
    toMypageApplicationCardConfig(application).version;

  it('버전을 바꿀 수 있으면 버전명과 변경 가능을 넘긴다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        challengeVersionTitle: '대학생',
        canChangeVersion: true,
      }),
    ).toEqual({ title: '대학생', changeable: true });
  });

  it('바꿀 수 없으면 버전명만 넘긴다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        challengeVersionTitle: '대학생',
        canChangeVersion: false,
      }),
    ).toEqual({ title: '대학생', changeable: false });
  });

  it('LIGHT 플랜은 버전을 노출하지 않는다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        pricePlanType: 'LIGHT',
        challengeVersionTitle: '대학생',
        canChangeVersion: true,
      }),
    ).toBeUndefined();
  });

  it('버전 없이 신청했지만 고를 수 있으면 버전명 없이 선택 가능을 넘긴다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        challengeVersionTitle: null,
        canChangeVersion: true,
      }),
    ).toEqual({ title: null, changeable: true });
  });

  it('LIGHT 플랜은 고를 수 있다고 와도 노출하지 않는다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        pricePlanType: 'LIGHT',
        challengeVersionTitle: null,
        canChangeVersion: true,
      }),
    ).toBeUndefined();
  });

  it('버전이 없는 챌린지는 노출하지 않는다', () => {
    expect(
      versionOf({
        ...baseChallenge,
        challengeVersionTitle: null,
        canChangeVersion: false,
      }),
    ).toBeUndefined();
  });
});

describe('toMypageApplicationCardConfig - 플랜 업그레이드 (LC-3247)', () => {
  const planUpgradeHrefOf = (application: MypageApplication) =>
    toMypageApplicationCardConfig(application).planUpgradeHref;

  it('업그레이드할 수 있으면 신청 id 로 업그레이드 화면 주소를 넘긴다', () => {
    expect(planUpgradeHrefOf({ ...baseChallenge, canUpgradePlan: true })).toBe(
      '/plan-upgrade/1',
    );
  });

  it('업그레이드할 수 없으면 주소를 두지 않는다', () => {
    expect(
      planUpgradeHrefOf({ ...baseChallenge, canUpgradePlan: false }),
    ).toBeUndefined();
  });

  it('LIGHT 플랜은 가능하다고 와도 주소를 두지 않는다', () => {
    expect(
      planUpgradeHrefOf({
        ...baseChallenge,
        pricePlanType: 'LIGHT',
        canUpgradePlan: true,
      }),
    ).toBeUndefined();
  });

  it('챌린지가 아닌 신청은 가능하다고 와도 주소를 두지 않는다', () => {
    expect(
      planUpgradeHrefOf({
        ...baseChallenge,
        programType: 'LIVE',
        canUpgradePlan: true,
      }),
    ).toBeUndefined();
  });

  it('필드가 없는 응답은 업그레이드 불가로 읽는다', () => {
    const parsed = mypageApplicationsSchema.parse({
      applicationList: [{ id: 1, programType: 'CHALLENGE' }],
    });

    expect(parsed.applicationList[0].canUpgradePlan).toBe(false);
  });
});
