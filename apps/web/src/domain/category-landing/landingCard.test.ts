import { ProgramCategoryTarget } from '@/api/program-category/programCategory';
import {
  getChallengeDisplayTitle,
  getPeriodText,
  getSectionEyebrow,
  getSectionKind,
} from './landingCard';

const target = (
  targetType: ProgramCategoryTarget['targetType'],
): ProgramCategoryTarget => ({
  targetType,
  targetId: 1,
  title: 't',
  categoryIds: [1],
});

describe('랜딩 섹션 모양', () => {
  it('한 유형만 있으면 그 유형 전용 카드, 섞이면 일반 카드', () => {
    expect(getSectionKind([target('CHALLENGE')])).toBe('challenge');
    expect(getSectionKind([target('LIVE_MENTORING')])).toBe('mentoring');
    expect(getSectionKind([target('BLOG'), target('BLOG')])).toBe('blog');
    expect(getSectionKind([target('CHALLENGE'), target('VOD')])).toBe(
      'program',
    );
  });

  it('어드민에서 정한 표시 방식이 상품 유형보다 우선', () => {
    expect(getSectionKind([target('VOD')], 'FEATURED')).toBe('challenge');
    expect(getSectionKind([target('CHALLENGE')], 'CARDS')).toBe('program');
    expect(getSectionKind([target('LIVE_MENTORING')], 'CARDS')).toBe(
      'mentoring',
    );
    expect(getSectionKind([target('BLOG')], 'CARDS')).toBe('blog');
    expect(getSectionKind([target('CHALLENGE')], 'AUTO')).toBe('challenge');
  });

  it('LIVE 와 VOD 가 섞이면 "LIVE · VOD 클래스"', () => {
    expect(getSectionEyebrow([target('LIVE'), target('VOD')])).toBe(
      'LIVE · VOD 클래스',
    );
    expect(getSectionEyebrow([target('MAGNET')])).toBe('무료 자료집');
    expect(
      getSectionEyebrow([target('VOD'), target('MAGNET'), target('BLOG')]),
    ).toBe('추천 프로그램');
    expect(
      getSectionEyebrow([target('CHALLENGE'), target('VOD')], 'challenge'),
    ).toBe('챌린지');
  });
});

describe('챌린지 카드 제목', () => {
  it('앞의 [버전] 과 뒤의 기수를 뗀다', () => {
    expect(
      getChallengeDisplayTitle(
        '[인턴·실무 경험자 Ver.] 포트폴리오 1주 완성 챌린지 58기 (QA 버전 없음)',
      ),
    ).toBe('포트폴리오 1주 완성 챌린지');
    expect(getChallengeDisplayTitle('기필코 이력서 완성 챌린지 12기')).toBe(
      '기필코 이력서 완성 챌린지',
    );
    expect(getChallengeDisplayTitle('경험정리 챌린지')).toBe('경험정리 챌린지');
  });

  it('Ver. 가 없는 대괄호는 남긴다', () => {
    expect(
      getChallengeDisplayTitle(
        '[🔥2027-상 공채] 대기업 자기소개서 완성 챌린지',
      ),
    ).toBe('[🔥2027-상 공채] 대기업 자기소개서 완성 챌린지');
    expect(getChallengeDisplayTitle('[인턴 Ver.] 포트폴리오 챌린지 58기')).toBe(
      '포트폴리오 챌린지',
    );
    expect(getChallengeDisplayTitle('이력서 1주 완성 챌린지 30기')).toBe(
      '이력서 1주 완성 챌린지',
    );
  });
});

describe('진행기간 문구', () => {
  const challenge = (otherScheduleCount?: number | null) => ({
    ...target('CHALLENGE'),
    startDate: '2026-12-19T00:00:00',
    endDate: '2026-12-26T00:00:00',
    otherScheduleCount,
  });

  it('모집 중인 다른 기수가 있으면 "외 N건"을 붙인다', () => {
    expect(getPeriodText(challenge(1))).toBe('26.12.19 ~ 26.12.26 외 1건');
    expect(getPeriodText(challenge(0))).toBe('26.12.19 ~ 26.12.26');
    expect(getPeriodText(challenge(null))).toBe('26.12.19 ~ 26.12.26');
    expect(getPeriodText(challenge())).toBe('26.12.19 ~ 26.12.26');
  });
});
