import {
  getChallengeDisplayTitle,
  resolveChallengeThumbnail,
} from './resolveThumbnail';

describe('챌린지 기본 썸네일', () => {
  it('제목이 그려진 배경은 그대로, 없는 배경은 화면 제목을 얹는다', () => {
    expect(
      resolveChallengeThumbnail(
        '[대학생·무경력자 Ver] 이력서 1주 완성 챌린지 25기',
        '이력서 1주 완성 챌린지',
      ),
    ).toEqual({
      src: '/images/challenge-default-thumbnail/career-start-ver.png',
    });
    expect(
      resolveChallengeThumbnail(
        '포트폴리오 10일 완성 챌린지 43기',
        '포트폴리오 10일 완성 챌린지',
      ),
    ).toMatchObject({ overlayTitle: '포트폴리오 10일 완성 챌린지' });
    expect(
      resolveChallengeThumbnail('대기업 자기소개서 완성 챌린지 13기', 'x')?.src,
    ).toContain('large-corp');
  });

  it('서버가 준 챌린지 구분이 있으면 제목보다 우선', () => {
    expect(
      resolveChallengeThumbnail('PM 포트폴리오 챌린지 1기', 'x', 'PM'),
    ).toBeNull();
    expect(
      resolveChallengeThumbnail('기필코 챌린지 36기', 'x', 'EXPERIENCE_SUMMARY')
        ?.src,
    ).toContain('experience-summary');
  });

  it('직무·면접처럼 기본 이미지가 없으면 null', () => {
    expect(
      resolveChallengeThumbnail('마케팅 서류 완성 올인원 챌린지 11기', 'x'),
    ).toBeNull();
    expect(
      resolveChallengeThumbnail('PM/서비스기획 취뽀 서류 완성 챌린지 4기', 'x'),
    ).toBeNull();
    expect(
      resolveChallengeThumbnail('면접 준비 7일 끝장 챌린지 10기', 'x'),
    ).toBeNull();
  });
});

describe('챌린지 화면 제목', () => {
  it('Ver. 가 든 대괄호와 끝의 기수만 뗀다', () => {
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
