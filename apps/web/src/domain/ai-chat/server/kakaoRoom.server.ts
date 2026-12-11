import 'server-only';

import {
  getKakaoRoom,
  JUDY_ROOM_ID,
  type KakaoRoom,
  kakaoRooms,
  LARGE_CORP_ROOM_ID,
} from '@/data/kakaoRooms';

import { AiChatRoom } from '../types/aiChat';

/** 두 글자 이하 영문 검색어(GA 등)는 다른 영단어 안에 섞여 걸리지 않게 단어 경계로 본다 */
function includesKeyword(query: string, keyword: string) {
  const word = keyword.toLowerCase();
  if (/^[a-z0-9]{1,2}$/.test(word)) {
    return new RegExp(`(^|[^a-z0-9])${word}([^a-z0-9]|$)`).test(query);
  }
  return query.includes(word);
}

function toAiChatRoom({ id, name, subtitle, link }: KakaoRoom): AiChatRoom {
  return { id, name, subtitle, link };
}

/**
 * 답변 아래에 띄울 톡방 하나를 고른다.
 * 기업명 검색이면 대기업 공채방 → 분류 slug 가 맞는 방 → 검색어가 든 방 → 쥬디방 순이다.
 * 채용공고를 찾는 질문은 마지막을 쥬디방 대신 대기업 공채 채용공고 방으로 한다
 */
export function pickKakaoRoom({
  query,
  categorySlug,
  isCompany,
  isJobSearch = false,
}: {
  query: string;
  categorySlug: string | null;
  isCompany: boolean;
  isJobSearch?: boolean;
}): AiChatRoom {
  if (isCompany) return toAiChatRoom(getKakaoRoom(LARGE_CORP_ROOM_ID));

  const bySlug =
    categorySlug &&
    kakaoRooms.find((room) => room.aiCategorySlugs.includes(categorySlug));
  if (bySlug) return toAiChatRoom(bySlug);

  const lowered = query.toLowerCase();
  const byKeyword = kakaoRooms.find((room) =>
    room.aiKeywords.some((keyword) => includesKeyword(lowered, keyword)),
  );
  if (byKeyword) return toAiChatRoom(byKeyword);

  return toAiChatRoom(
    getKakaoRoom(isJobSearch ? LARGE_CORP_ROOM_ID : JUDY_ROOM_ID),
  );
}
