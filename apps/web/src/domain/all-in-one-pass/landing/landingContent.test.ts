import { parseLandingDescription } from './landingContent';

const FREE_CONTENT = JSON.stringify({
  root: { type: 'root', children: [], version: 1 },
});

describe('parseLandingDescription 자유 템플릿 필드', () => {
  it('필드가 없던 기존 JSON 은 자유 템플릿 꺼짐, 빈 본문으로 읽는다', () => {
    const landing = parseLandingDescription(
      JSON.stringify({ hero: { title: '기존 패스' } }),
    );

    expect(landing.isFreeTemplate).toBe(false);
    expect(landing.freeContent).toBe('');
    expect(landing.hero.title).toBe('기존 패스');
  });

  it('값이 있으면 그대로 읽는다', () => {
    const landing = parseLandingDescription(
      JSON.stringify({ isFreeTemplate: true, freeContent: FREE_CONTENT }),
    );

    expect(landing.isFreeTemplate).toBe(true);
    expect(landing.freeContent).toBe(FREE_CONTENT);
  });
});
