import { ChallengeType } from '@/schema';
import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

const BASE_URL = '/admin/challenge-default-thumbnail';
const listKey = 'useGetChallengeDefaultThumbnails';

// 구분을 문자열로 읽는다. 서버에 새 구분이 먼저 생겨도 목록 전체가 깨지지 않는다
const listSchema = z.object({
  thumbnailList: z.array(
    z.object({ challengeType: z.string(), thumbnail: z.string() }),
  ),
});

/** 챌린지 구분 → 기본 썸네일 주소. 없는 구분은 미등록이다 */
export const useGetChallengeDefaultThumbnails = () =>
  useQuery({
    queryKey: [listKey],
    queryFn: async () => {
      const res = await axios.get(BASE_URL);
      const { thumbnailList } = listSchema.parse(res.data.data);
      return Object.fromEntries(
        thumbnailList.map((item) => [item.challengeType, item.thumbnail]),
      ) as Partial<Record<ChallengeType, string>>;
    },
  });

const useInvalidateList = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: [listKey] });
};

export const usePutChallengeDefaultThumbnail = () => {
  const onSuccess = useInvalidateList();
  return useMutation({
    mutationFn: ({
      challengeType,
      thumbnail,
    }: {
      challengeType: ChallengeType;
      thumbnail: string;
    }) => axios.put(`${BASE_URL}/${challengeType}`, { thumbnail }),
    onSuccess,
  });
};

export const useDeleteChallengeDefaultThumbnail = () => {
  const onSuccess = useInvalidateList();
  return useMutation({
    mutationFn: (challengeType: ChallengeType) =>
      axios.delete(`${BASE_URL}/${challengeType}`),
    onSuccess,
  });
};
