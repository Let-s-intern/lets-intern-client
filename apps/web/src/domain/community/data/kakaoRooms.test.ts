import { z } from 'zod';

import rawKakaoRooms from './kakaoRooms.json';
import {
  JUDY_ROOM_ID,
  LARGE_CORP_ROOM_ID,
  SEMINAR_ROOM_ID,
  getKakaoRoom,
  kakaoRoomSchema,
  kakaoRooms,
  ogonggoRooms,
  qnaRooms,
} from './kakaoRooms';

describe('kakaoRooms', () => {
  it('JSON 이 zod 검사를 통과한다', () => {
    expect(z.array(kakaoRoomSchema).safeParse(rawKakaoRooms).success).toBe(
      true,
    );
    expect(kakaoRooms).toHaveLength(8);
  });

  it('id 가 겹치지 않는다', () => {
    const ids = kakaoRooms.map((room) => room.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('링크가 모두 카카오 오픈채팅 주소다', () => {
    for (const room of kakaoRooms) {
      expect(room.link.startsWith('https://open.kakao.com/o/')).toBe(true);
    }
  });

  it('쥬디방, 세미나방, 대기업 공채방이 있다', () => {
    expect(getKakaoRoom(JUDY_ROOM_ID).name).toBe(
      '렛츠커리어 대표 쥬디 멘토의 취준 QNA방',
    );
    expect(getKakaoRoom(SEMINAR_ROOM_ID).link).toBe(
      'https://open.kakao.com/o/guaBczKh',
    );
    expect(getKakaoRoom(LARGE_CORP_ROOM_ID).link).toBe(
      'https://open.kakao.com/o/g4kpwxKi',
    );
  });

  it('QNA 방 3개, 오공고 방 5개로 나뉜다', () => {
    expect(qnaRooms.map((room) => room.id)).toEqual([
      'judy-qna',
      'leo-hardskill',
      'free-seminar',
    ]);
    expect(ogonggoRooms).toHaveLength(5);
  });

  it('링크가 카카오 주소가 아니면 검사에 걸린다', () => {
    const invalid = { ...rawKakaoRooms[0], link: 'https://example.com' };
    expect(kakaoRoomSchema.safeParse(invalid).success).toBe(false);
  });

  it('없는 id 는 에러를 던진다', () => {
    expect(() => getKakaoRoom('nope')).toThrow();
  });
});
