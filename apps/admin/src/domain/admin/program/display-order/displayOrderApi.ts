import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

const BASE_URL = '/admin/program-display-order';
const queryKey = (type: DisplayOrderType) => ['programDisplayOrder', type];

/** 웹 프로그램 목록의 유형 칩과 같은 순서 */
export const DISPLAY_ORDER_TYPES = [
  { key: 'CHALLENGE', label: '챌린지' },
  { key: 'LIVE', label: 'LIVE 클래스' },
  { key: 'VOD', label: 'VOD 클래스' },
  { key: 'GUIDEBOOK', label: '가이드북' },
  { key: 'LIVE_MENTORING', label: '1:1 LIVE 멘토링' },
  { key: 'MEMBERSHIP', label: '올인원 패스' },
] as const;
export type DisplayOrderType = (typeof DISPLAY_ORDER_TYPES)[number]['key'];

const cardSchema = z.object({
  /** 챌린지는 지금 보이는 기수. 보이는 기수가 없으면 null */
  targetId: z.number().nullable(),
  // 문자열로 읽는다. 서버에 새 구분이 먼저 생겨도 목록 전체가 깨지지 않는다
  challengeType: z.string().nullable(),
  title: z.string().nullable(),
  thumbnail: z.string().nullable(),
  beginning: z.string().nullable(),
  deadline: z.string().nullable(),
  mentorName: z.string().nullable(),
  /** 지금 웹 목록에 나오는지 */
  isExposed: z.boolean(),
});
export type DisplayOrderCard = z.infer<typeof cardSchema>;

const responseSchema = z.object({
  pickList: z.array(cardSchema),
  orderedList: z.array(cardSchema),
  restList: z.array(cardSchema),
});

export const useDisplayOrderQuery = (type: DisplayOrderType) =>
  useQuery({
    queryKey: queryKey(type),
    queryFn: async () => {
      const res = await axios.get(`${BASE_URL}/${type}`);
      return responseSchema.parse(res.data.data);
    },
    // 순서를 고치는 중에 다시 받아 화면이 바뀌지 않게 한다
    refetchOnWindowFocus: false,
  });

/** 유형 하나의 순서를 통째로 바꾼다 */
export const usePutDisplayOrder = (type: DisplayOrderType) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (cards: DisplayOrderCard[]) =>
      axios.put(`${BASE_URL}/${type}`, {
        itemList: cards.map(({ targetId, challengeType }) => ({
          targetId,
          challengeType,
        })),
      }),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKey(type) }),
  });
};
