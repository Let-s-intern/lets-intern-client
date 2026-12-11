/**
 * @jest-environment node
 */
jest.mock('server-only', () => ({}));

const { pickKakaoRoom } =
  require('./kakaoRoom.server') as typeof import('./kakaoRoom.server');

function roomId(query: string, categorySlug: string | null = null) {
  return pickKakaoRoom({ query, categorySlug, isCompany: false }).id;
}

describe('pickKakaoRoom', () => {
  it('기업명 검색이면 대기업 공채방', () => {
    expect(
      pickKakaoRoom({ query: '넥슨', categorySlug: null, isCompany: true }).id,
    ).toBe('ogonggo-large-corp');
  });

  it.each([
    ['pm', 'ogonggo-planning'],
    ['hr', 'ogonggo-hr'],
    ['marketing', 'ogonggo-marketing'],
    ['large-corp', 'ogonggo-large-corp'],
    ['aptitude', 'ogonggo-large-corp'],
  ])('분류 %s → %s', (slug, id) => {
    expect(roomId('아무 말', slug)).toBe(id);
  });

  it.each([
    ['SQL 공부', 'leo-hardskill'],
    ['ga4 세팅', 'leo-hardskill'],
    ['영업 신입', 'ogonggo-sales'],
    ['B2B 세일즈', 'ogonggo-sales'],
    ['세미나', 'free-seminar'],
    ['현직자 특강 있나요', 'free-seminar'],
    ['대기업 준비', 'ogonggo-large-corp'],
  ])('검색어 %s → %s', (query, id) => {
    expect(roomId(query)).toBe(id);
  });

  it('두 글자 영문 검색어는 다른 영단어 안에서는 안 걸린다', () => {
    expect(roomId('mega 프로젝트')).toBe('judy-qna');
    expect(roomId('GA 공부')).toBe('leo-hardskill');
  });

  it('분류에 맞는 방이 없으면 검색어로 고른다', () => {
    expect(roomId('이력서 SQL', 'resume')).toBe('leo-hardskill');
  });

  it('그 밖에는 쥬디방', () => {
    expect(roomId('이력서 어떻게 써요', 'resume')).toBe('judy-qna');
    expect(roomId('안녕')).toBe('judy-qna');
  });

  it('채용공고를 찾는 질문은 쥬디방 대신 대기업 공채 채용공고 방', () => {
    const pick = (query: string) =>
      pickKakaoRoom({
        query,
        categorySlug: null,
        isCompany: false,
        isJobSearch: true,
      }).id;
    expect(pick('공고 어디서 봐요')).toBe('ogonggo-large-corp');
    expect(pick('영업 공고')).toBe('ogonggo-sales');
  });

  it('응답에 쓰는 값만 돌려준다', () => {
    expect(
      pickKakaoRoom({ query: '안녕', categorySlug: null, isCompany: false }),
    ).toEqual({
      id: 'judy-qna',
      name: '렛츠커리어 대표 쥬디 멘토의 취준 QNA방',
      subtitle: '렛츠커리어 대표 쥬디 멘토 운영 · 겨울 취뽀 응원방',
      link: 'https://open.kakao.com/o/gMl9i82g',
    });
  });
});
