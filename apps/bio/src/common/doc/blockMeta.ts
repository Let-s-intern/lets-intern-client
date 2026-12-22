import type { ComponentType } from 'react';
import {
  FaAddressCard,
  FaBorderTopLeft,
  FaBookOpen,
  FaBullhorn,
  FaChalkboardUser,
  FaCirclePlay,
  FaCommentDots,
  FaComments,
  FaDownload,
  FaFire,
  FaGift,
  FaImages,
  FaInstagram,
  FaLink,
  FaLocationDot,
  FaMagnifyingGlass,
  FaMobileScreenButton,
  FaMusic,
  FaNewspaper,
  FaPaintbrush,
  FaTextHeight,
  FaYoutube,
} from 'react-icons/fa6';
import { CalendarIcon, GroupLinkIcon, type IconProps } from './icons';
import type { BlockType } from './schema';

export const CATEGORIES = ['렛츠커리어', '콘텐츠', '커뮤니케이션'] as const;

export interface BlockMeta {
  type: BlockType;
  name: string;
  description: string;
  category: (typeof CATEGORIES)[number];
  icon: ComponentType<IconProps>;
  bg: string;
  fg: string;
}

const meta = (
  type: BlockType,
  name: string,
  description: string,
  category: BlockMeta['category'],
  icon: ComponentType<IconProps>,
  bg: string,
  fg = '#111111',
): BlockMeta => ({ type, name, description, category, icon, bg, fg });

const feedMeta = (
  type: BlockType,
  name: string,
  description: string,
  icon: ComponentType<IconProps>,
) => meta(type, name, description, '렛츠커리어', icon, '#4D55F5', '#FFFFFF');

export const BLOCK_META: BlockMeta[] = [
  feedMeta('challenge', '챌린지', '모집 중인 챌린지', FaFire),
  feedMeta('live', 'LIVE 클래스', '모집 중인 라이브', FaChalkboardUser),
  feedMeta('mentoring', '1:1 멘토링', '1:1 LIVE 멘토링', FaComments),
  feedMeta('vod', 'VOD', 'VOD 클래스', FaCirclePlay),
  feedMeta('guidebook', '가이드북', '판매 중인 가이드북', FaBookOpen),
  feedMeta('blog', '블로그', '최신 글', FaNewspaper),
  feedMeta('library', '무료 자료집', '템플릿과 자료', FaGift),
  meta('link', '단일 링크', '링크 하나 강조', '콘텐츠', FaLink, '#4CFF7E'),
  meta(
    'group',
    '그룹 링크',
    '여러 링크 묶음',
    '콘텐츠',
    GroupLinkIcon,
    '#4CFF7E',
  ),
  meta(
    'sns',
    'SNS 연결',
    '소셜 채널 모음',
    '콘텐츠',
    FaInstagram,
    'linear-gradient(20deg, #FDC049 5%, #F0433A 35%, #C32AA3 65%, #5A4FD6)',
    '#FFFFFF',
  ),
  meta(
    'video',
    '동영상',
    '유튜브, 비메오, 틱톡',
    '콘텐츠',
    FaYoutube,
    '#EB3223',
    '#FFFFFF',
  ),
  meta('text', '텍스트', '제목과 글', '콘텐츠', FaTextHeight, '#CDCED9'),
  meta(
    'gallery',
    '갤러리',
    '사진 모음',
    '콘텐츠',
    FaImages,
    '#3B7BC8',
    '#FFFFFF',
  ),
  meta(
    'spacer',
    '여백',
    '블럭 사이 간격',
    '콘텐츠',
    FaBorderTopLeft,
    '#868686',
    '#FFFFFF',
  ),
  meta('music', '음악', '음악 재생기', '콘텐츠', FaMusic, '#E4CBFB', '#8C44D3'),
  meta(
    'map',
    '지도',
    '주소와 위치',
    '콘텐츠',
    FaLocationDot,
    '#EB6A2D',
    '#FFFFFF',
  ),
  meta('file', '파일공유', '자료 내려받기', '콘텐츠', FaDownload, '#92EBFD'),
  meta(
    'inquiry',
    '문의',
    '문의 받기',
    '커뮤니케이션',
    FaCommentDots,
    '#C6E90E',
  ),
  meta(
    'schedule',
    '일정',
    '달력과 일정 목록',
    '커뮤니케이션',
    CalendarIcon,
    '#4881F7',
    '#FFFFFF',
  ),
  meta(
    'customer',
    '고객정보',
    '연락처 수집',
    '커뮤니케이션',
    FaAddressCard,
    '#8F109A',
    '#FFFFFF',
  ),
  meta(
    'contact',
    '연락처',
    '전화와 이메일',
    '커뮤니케이션',
    FaMobileScreenButton,
    '#E8D9C9',
  ),
  meta(
    'notice',
    '공지',
    '맨 위에 소식 띄우기',
    '커뮤니케이션',
    FaBullhorn,
    '#F7D64A',
  ),
  meta(
    'search',
    '검색',
    '페이지 안에서 찾기',
    '커뮤니케이션',
    FaMagnifyingGlass,
    '#A5EBFB',
    '#FFFFFF',
  ),
  meta(
    'guestbook',
    '방명록',
    '방문자가 남기는 글',
    '커뮤니케이션',
    FaPaintbrush,
    '#F4B974',
  ),
];

export function metaOf(type: BlockType): BlockMeta {
  return BLOCK_META.find((m) => m.type === type)!;
}
