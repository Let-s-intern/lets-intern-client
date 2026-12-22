import {
  CalendarDays,
  Contact,
  Download,
  Image,
  Link,
  type LucideIcon,
  MapPin,
  Megaphone,
  MessageCircleMore,
  Music,
  PenLine,
  Search,
  Share2,
  Smartphone,
  SquareStack,
  Type,
  UnfoldVertical,
  Youtube,
} from 'lucide-react';
import type { BlockType } from './schema';

export interface BlockMeta {
  type: BlockType;
  name: string;
  description: string;
  category: '콘텐츠' | '커뮤니케이션';
  icon: LucideIcon;
  bg: string;
  fg: string;
}

const meta = (
  type: BlockType,
  name: string,
  description: string,
  category: BlockMeta['category'],
  icon: LucideIcon,
  bg: string,
  fg = '#111111',
): BlockMeta => ({ type, name, description, category, icon, bg, fg });

export const BLOCK_META: BlockMeta[] = [
  meta('link', '단일 링크', '링크 하나를 크게', '콘텐츠', Link, '#55FF7F'),
  meta(
    'group',
    '그룹 링크',
    '링크 여러 개를 묶어서',
    '콘텐츠',
    SquareStack,
    '#55FF7F',
  ),
  meta(
    'sns',
    'SNS 연결',
    'SNS 채널 모음',
    '콘텐츠',
    Share2,
    '#D62976',
    '#FFFFFF',
  ),
  meta(
    'video',
    '동영상',
    '유튜브, 비메오, 틱톡',
    '콘텐츠',
    Youtube,
    '#EB3223',
    '#FFFFFF',
  ),
  meta('text', '텍스트', '제목과 글', '콘텐츠', Type, '#CDCED9'),
  meta('gallery', '갤러리', '사진 모음', '콘텐츠', Image, '#3B7BC8', '#FFFFFF'),
  meta(
    'spacer',
    '여백',
    '블럭 사이 간격',
    '콘텐츠',
    UnfoldVertical,
    '#868686',
    '#FFFFFF',
  ),
  meta('music', '음악', '음악 재생기', '콘텐츠', Music, '#E4CBFB', '#8C44D3'),
  meta('map', '지도', '주소와 위치', '콘텐츠', MapPin, '#EB6A2D', '#FFFFFF'),
  meta('file', '파일공유', '자료 내려받기', '콘텐츠', Download, '#92EBFD'),
  meta(
    'inquiry',
    '문의',
    '문의 받기',
    '커뮤니케이션',
    MessageCircleMore,
    '#C6E90E',
  ),
  meta(
    'schedule',
    '일정',
    '달력과 일정 목록',
    '커뮤니케이션',
    CalendarDays,
    '#4880EE',
    '#FFFFFF',
  ),
  meta(
    'customer',
    '고객정보',
    '연락처 수집',
    '커뮤니케이션',
    Contact,
    '#8F109A',
    '#FFFFFF',
  ),
  meta(
    'contact',
    '연락처',
    '전화와 이메일',
    '커뮤니케이션',
    Smartphone,
    '#E8D9C9',
  ),
  meta(
    'notice',
    '공지',
    '맨 위에 소식 띄우기',
    '커뮤니케이션',
    Megaphone,
    '#F7D64A',
  ),
  meta(
    'search',
    '검색',
    '페이지 안에서 찾기',
    '커뮤니케이션',
    Search,
    '#A5EBFB',
    '#FFFFFF',
  ),
  meta(
    'guestbook',
    '방명록',
    '방문자가 남기는 글',
    '커뮤니케이션',
    PenLine,
    '#F4B974',
  ),
];

export function metaOf(type: BlockType): BlockMeta {
  return BLOCK_META.find((m) => m.type === type)!;
}
