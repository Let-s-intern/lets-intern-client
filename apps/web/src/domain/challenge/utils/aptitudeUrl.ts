const APTITUDE_ORIGIN = 'https://gongchae.letscareer.co.kr';

/** 인적성 플랫폼 주소인지. 비슷한 도메인에 속지 않도록 주소를 풀어서 비교한다 */
export const isAptitudeUrl = (url: string): boolean => {
  try {
    return new URL(url).origin === APTITUDE_ORIGIN;
  } catch {
    return false;
  }
};
