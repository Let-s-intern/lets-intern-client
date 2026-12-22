import { safeUrl } from './url';

export interface SnsChannel {
  id: string;
  name: string;
  /** 아이디만 적었을 때 앞에 붙일 주소. 없으면 URL 만 받는다 */
  prefix?: string;
  short: string;
  color: string;
}

const make = (
  id: string,
  name: string,
  short: string,
  color: string,
  prefix?: string,
): SnsChannel => ({ id, name, short, color, prefix });

export const SNS_CHANNELS: SnsChannel[] = [
  make('homepage', '홈페이지', 'WWW', '#111111'),
  make('email', '이메일', '@', '#111111', 'mailto:'),
  make('phone', '휴대폰번호', 'TEL', '#111111', 'tel:'),
  make(
    'instagram',
    '인스타그램',
    'IG',
    '#D62976',
    'https://www.instagram.com/',
  ),
  make('youtube', '유튜브', 'YT', '#FF0033', 'https://www.youtube.com/@'),
  make('blog', '네이버 블로그', 'B', '#03C75A', 'https://blog.naver.com/'),
  make('x', 'X (트위터)', 'X', '#111111', 'https://x.com/'),
  make('threads', '스레드', 'TH', '#111111', 'https://www.threads.net/@'),
  make('facebook', '페이스북', 'F', '#1877F2', 'https://www.facebook.com/'),
  make('tiktok', '틱톡', 'TT', '#111111', 'https://www.tiktok.com/@'),
  make('kakaotalk', '카카오톡 오픈채팅', 'TALK', '#3A1D1D'),
  make('kakaochannel', '카카오 채널', 'Ch', '#3A1D1D', 'https://pf.kakao.com/'),
  make('linkedin', '링크드인', 'in', '#0A66C2'),
  make('smartstore', '스마트스토어', 'N', '#03C75A'),
  make('cafe', '네이버 카페', 'C', '#03C75A', 'https://cafe.naver.com/'),
  make('naverplace', '네이버 플레이스', 'P', '#03C75A'),
  make('github', '깃허브', 'GH', '#111111', 'https://github.com/'),
  make('notion', '노션', 'N', '#111111'),
  make('brunch', '브런치', 'br', '#111111', 'https://brunch.co.kr/@'),
  make('discord', '디스코드', 'DC', '#5865F2'),
  make('telegram', '텔레그램', 'TG', '#26A5E4', 'https://t.me/'),
  make('line', '라인', 'LINE', '#06C755'),
  make(
    'pinterest',
    '핀터레스트',
    'Pi',
    '#E60023',
    'https://www.pinterest.com/',
  ),
  make('spotify', '스포티파이', 'SP', '#1DB954'),
  make('soundcloud', '사운드클라우드', 'SC', '#FF5500'),
  make('behance', '비핸스', 'Be', '#1769FF', 'https://www.behance.net/'),
  make('googlemap', '구글 지도', 'MAP', '#4285F4'),
  make('googleplay', '구글 플레이', 'PLAY', '#01875F'),
  make('appstore', '앱스토어', 'APP', '#0D84FF'),
];

export function snsHref(channelId: string, value: string): string {
  const channel = SNS_CHANNELS.find((c) => c.id === channelId);
  const input = value.trim();
  if (!channel || !input) return '';
  if (channelId === 'phone')
    return safeUrl(`tel:${input.replace(/[^\d+]/g, '')}`);
  if (channelId === 'email') {
    return input.includes('@') ? safeUrl(`mailto:${input}`) : '';
  }
  const looksLikeUrl = /^https?:|\/|\.(com|net|kr|io|me|co)\b/i.test(input);
  if (!looksLikeUrl && channel.prefix) {
    return safeUrl(
      channel.prefix + encodeURIComponent(input.replace(/^@/, '')),
    );
  }
  return safeUrl(input);
}
