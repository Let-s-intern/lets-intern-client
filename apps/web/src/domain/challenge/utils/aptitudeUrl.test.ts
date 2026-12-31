import { isAptitudeUrl } from './aptitudeUrl';

describe('isAptitudeUrl', () => {
  it.each([
    'https://gongchae.letscareer.co.kr',
    'https://gongchae.letscareer.co.kr/gsat',
    'https://gongchae.letscareer.co.kr?from=lc',
  ])('%s 는 인적성 플랫폼 주소다', (url) =>
    expect(isAptitudeUrl(url)).toBe(true),
  );

  it.each([
    '',
    '#notion',
    'https://letscareer.notion.site/sns-2',
    'https://letscareer.notion.site/gongchae.letscareer.co.kr',
    'http://gongchae.letscareer.co.kr',
    'https://a.gongchae.letscareer.co.kr',
    'https://gongchae.letscareer.co.kr.evil.com',
    'https://gongchae.letscareer.co.kr@evil.com',
    'https://gongchae.letscareer.co.kr:8443',
  ])('"%s" 는 인적성 플랫폼 주소가 아니다', (url) =>
    expect(isAptitudeUrl(url)).toBe(false),
  );
});
