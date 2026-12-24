import dayjs from '@/lib/dayjs';
import { challengeTypeToText } from '@/utils/convert';
import type { DisplayOrderCard } from './displayOrderApi';

/** 구분이 있는 챌린지는 기수가 바뀌어도 같은 카드다. 기타는 챌린지마다 한 장이다 */
const isGroupedChallenge = (card: DisplayOrderCard) =>
  card.challengeType !== null && card.challengeType !== 'ETC';

export const getCardKey = (card: DisplayOrderCard) =>
  isGroupedChallenge(card)
    ? `type-${card.challengeType}`
    : `id-${card.targetId}`;

/** 카드 이름과 보조 설명 */
export const getCardName = (card: DisplayOrderCard) => {
  const title = card.title ?? '제목 없음';
  if (card.mentorName) return { name: card.mentorName, detail: title };
  if (!isGroupedChallenge(card)) return { name: title, detail: null };
  const text: Partial<Record<string, string>> = challengeTypeToText;
  return {
    name: text[card.challengeType!] ?? title,
    detail: card.isExposed ? title : null,
  };
};

/** 웹에서 앞에 나오지 않는 까닭. 앞에 나오면 null */
export const getCardStatus = (card: DisplayOrderCard, now = dayjs()) => {
  if (!card.isExposed) return '노출 안 됨';
  if (card.deadline && now.isAfter(card.deadline)) return '모집 마감';
  return null;
};
