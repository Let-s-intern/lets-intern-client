import type { ChallengeType } from '@/schema';

/** 기타에서 갈라져 나온 구분. 상세 화면은 기타와 똑같이 그린다 */
const ETC_FAMILY: ChallengeType[] = [
  'ETC',
  'INDUSTRY_ANALYSIS',
  'LETS_RUN',
  'RETROSPECTIVE',
];

/**
 * 상세 화면의 색·문구를 고를 때 쓰는 구분.
 * 기수 목록·알림 신청처럼 서버에 보내는 구분에는 쓰지 않는다
 */
export const toDetailViewType = (type: ChallengeType): ChallengeType =>
  ETC_FAMILY.includes(type) ? 'ETC' : type;
