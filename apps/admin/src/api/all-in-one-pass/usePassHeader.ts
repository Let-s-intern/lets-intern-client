import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

/**
 * 헤더 올인원패스 메뉴 설정 (LC-3746).
 *
 * 선택한 패스가 있으면 "선택한 패스 노출", 비어 있으면 "목록으로 이동"이다.
 */

const PATH = '/admin/membership/header';

export const passHeaderQueryKey = ['admin', 'membershipHeader'];

/** `GET /api/v1/admin/membership/header` 판매 여부와 무관하게 선택한 전부, sortOrder 오름차순 */
const passHeaderSchema = z.object({
  items: z.array(
    z.object({
      membershipId: z.number(),
      title: z.string(),
      sortOrder: z.number(),
    }),
  ),
});

export const usePassHeaderQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: passHeaderQueryKey,
    queryFn: async () => {
      const res = await axios.get(PATH);
      return passHeaderSchema.parse(res.data.data).items;
    },
  });

/** `PUT /api/v1/admin/membership/header` 보낸 순서대로 전체를 바꾼다. 빈 배열 = 목록으로 이동 */
export const usePutPassHeaderMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (message: string) => void;
} = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (membershipIdList: number[]) =>
      axios.put(PATH, { membershipIdList }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: passHeaderQueryKey });
      onSuccess?.();
    },
    onError: (error) =>
      onError?.(
        error instanceof Error && error.message
          ? error.message
          : '저장에 실패했습니다.',
      ),
  });
};
