const RULES: [RegExp, string][] = [
  [/instagram/, '인스타그램'],
  [/youtu/, '유튜브'],
  [/blog\.naver/, '네이버 블로그'],
  [/cafe\.naver/, '네이버 카페'],
  [/naver/, '네이버'],
  [/google/, '구글'],
  [/kakao|daum/, '카카오'],
  [/facebook|fb\.com|fb\.me/, '페이스북'],
  [/tiktok/, '틱톡'],
  [/threads/, '스레드'],
  [/(^|\.)(x|twitter)\.com|^t\.co$|^twitter$/, 'X (트위터)'],
  [/linkedin|lnkd/, '링크드인'],
  [/letscareer/, '렛츠커리어'],
];

/** UTM 을 우선하고, 없으면 접속 전 주소로 채널을 정한다. */
export function toChannel(
  referrer: string,
  utmSource: string,
  ownHost: string,
): string {
  const match = (v: string) => RULES.find(([rule]) => rule.test(v))?.[1];
  const source = utmSource.trim().toLowerCase().slice(0, 60);
  if (source) return match(source) ?? source;
  try {
    const { host, hostname } = new URL(referrer);
    if (host === ownHost) return '직접 유입';
    return match(hostname) ?? hostname.replace(/^www\./, '');
  } catch {
    return '직접 유입';
  }
}

export function toDevice(userAgent: string): string {
  if (/ipad|tablet|android(?!.*mobile)/i.test(userAgent)) return '태블릿';
  if (/iphone|ipod/i.test(userAgent)) return 'iPhone';
  if (/android/i.test(userAgent)) return 'Android';
  if (/macintosh/i.test(userAgent)) return 'Mac';
  if (/windows/i.test(userAgent)) return 'Windows';
  return '기타';
}

export function isBot(userAgent: string): boolean {
  return (
    !userAgent ||
    /bot|crawl|spider|slurp|preview|scrap|headless|facebookexternalhit|kakaotalk-scrap|lighthouse/i.test(
      userAgent,
    )
  );
}
