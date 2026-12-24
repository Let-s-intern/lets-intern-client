import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

/**
 * 1:1 LIVE 멘토링 목록 왼쪽 필터의 키워드.
 * 멘토 관리의 키워드(멘토 해시태그)나 프로그램 분류와는 다른 것이다.
 */
const BASE_URL = '/admin/live-mentoring-keyword';
const listKey = ['adminLiveMentoringKeyword'];

const keywordSchema = z.object({
  id: z.number(),
  title: z.string(),
  isVisible: z.boolean(),
  liveMentoringIds: z.array(z.number()),
});
export type LiveMentoringKeyword = z.infer<typeof keywordSchema>;

export const useLiveMentoringKeywordsQuery = () =>
  useQuery({
    queryKey: listKey,
    queryFn: async () => {
      const res = await axios.get(BASE_URL);
      return z
        .object({ keywordList: z.array(keywordSchema) })
        .parse(res.data.data).keywordList;
    },
    refetchOnWindowFocus: false,
  });

/** 저장이 끝나면 목록을 다시 받을 때까지 기다린다. 그 전에 또 누르면 옛 목록으로 저장된다 */
const useKeywordMutation = <T>(
  mutationFn: (variables: T) => Promise<unknown>,
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: listKey }),
  });
};

export const useCreateLiveMentoringKeyword = () =>
  useKeywordMutation((title: string) => axios.post(BASE_URL, { title }));

export const useUpdateLiveMentoringKeyword = () =>
  useKeywordMutation(
    ({ id, ...body }: { id: number; title?: string; isVisible?: boolean }) =>
      axios.patch(`${BASE_URL}/${id}`, body),
  );

export const useDeleteLiveMentoringKeyword = () =>
  useKeywordMutation((id: number) => axios.delete(`${BASE_URL}/${id}`));

export const useUpdateLiveMentoringKeywordOrder = () =>
  useKeywordMutation((keywordIds: number[]) =>
    axios.put(`${BASE_URL}/order`, { keywordIds }),
  );

/** 키워드 하나에 붙은 멘토링을 통째로 바꾼다 */
export const useUpdateKeywordMentorings = () =>
  useKeywordMutation(
    ({ id, liveMentoringIds }: { id: number; liveMentoringIds: number[] }) =>
      axios.put(`${BASE_URL}/${id}/live-mentoring`, { liveMentoringIds }),
  );

/** 멘토링 하나에 붙은 키워드를 통째로 바꾼다 */
export const useUpdateMentoringKeywords = () =>
  useKeywordMutation(
    ({
      liveMentoringId,
      keywordIds,
    }: {
      liveMentoringId: number;
      keywordIds: number[];
    }) =>
      axios.put(`${BASE_URL}/live-mentoring/${liveMentoringId}`, {
        keywordIds,
      }),
  );
