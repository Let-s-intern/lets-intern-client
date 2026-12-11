import { z } from 'zod';

import rawKakaoRooms from './kakaoRooms.json';

/**
 * 카카오톡 오픈채팅방 8개. 커뮤니티·AI 검색·마이페이지·세미나가 모두 여기서 읽는다.
 * 방을 고치려면 kakaoRooms.json 만 고친다. JSON 을 읽는 곳은 이 파일 하나다
 */
const baseRoomSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  subtitle: z.string().min(1),
  description: z.string().min(1),
  tags: z.array(z.string()),
  link: z.string().startsWith('https://open.kakao.com/o/'),
  notice: z.string().min(1),
  /** AI 검색 분류 라우팅 slug 가 여기 있으면 이 방을 띄운다 */
  aiCategorySlugs: z.array(z.string()),
  /** AI 검색어에 이 말이 들어 있으면 이 방을 띄운다 */
  aiKeywords: z.array(z.string()),
});

export const kakaoRoomSchema = z.discriminatedUnion('group', [
  baseRoomSchema.extend({
    group: z.literal('qna'),
    /** QNA 카드 동그라미 안 이름 */
    hostLabel: z.string().min(1),
  }),
  baseRoomSchema.extend({
    group: z.literal('ogonggo'),
    /** 오공고 블록 직무 카드의 짧은 이름 */
    jobName: z.string().min(1),
    /** 오공고 블록 직무 카드의 두 줄 설명 */
    jobDescription: z.string().min(1),
  }),
]);

export type KakaoRoom = z.infer<typeof kakaoRoomSchema>;
export type QnaRoom = Extract<KakaoRoom, { group: 'qna' }>;
export type OgonggoRoom = Extract<KakaoRoom, { group: 'ogonggo' }>;

export const kakaoRooms: KakaoRoom[] = z
  .array(kakaoRoomSchema)
  .parse(rawKakaoRooms);

export const qnaRooms = kakaoRooms.filter(
  (room): room is QnaRoom => room.group === 'qna',
);

export const ogonggoRooms = kakaoRooms.filter(
  (room): room is OgonggoRoom => room.group === 'ogonggo',
);

/** AI 검색의 기본 방이자 마이페이지 카드에 쓰는 쥬디방 */
export const JUDY_ROOM_ID = 'judy-qna';
export const SEMINAR_ROOM_ID = 'free-seminar';
export const LARGE_CORP_ROOM_ID = 'ogonggo-large-corp';

export function getKakaoRoom(id: string): KakaoRoom {
  const room = kakaoRooms.find((r) => r.id === id);
  if (!room) throw new Error(`Unknown kakao room: ${id}`);
  return room;
}
