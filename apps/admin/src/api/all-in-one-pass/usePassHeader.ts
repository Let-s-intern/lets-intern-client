import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

/**
 * 헤더 올인원패스 메뉴 설정 (LC-3746, 표시 방식 LC-3747).
 *
 * LIST 목록으로 이동, DROPDOWN 드롭다운으로 노출, SEPARATE 헤더에 각각 노출.
 * displayName 은 헤더에 보일 이름(LC-3749). 비어 있으면 패스 제목(title)이 보인다.
 */

const PATH = '/admin/membership/header';

export const passHeaderQueryKey = ['admin', 'membershipHeader'];

const passHeaderDisplayModeSchema = z.enum(['LIST', 'DROPDOWN', 'SEPARATE']);
export type PassHeaderDisplayMode = z.infer<typeof passHeaderDisplayModeSchema>;

/** `GET /api/v1/admin/membership/header` items 는 판매 여부와 무관하게 선택한 전부, sortOrder 오름차순 */
const passHeaderSchema = z.object({
  displayMode: passHeaderDisplayModeSchema,
  items: z.array(
    z.object({
      membershipId: z.number(),
      title: z.string(),
      sortOrder: z.number(),
      displayName: z.string().nullish(),
    }),
  ),
});

export type PassHeader = z.infer<typeof passHeaderSchema>;

export const usePassHeaderQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: passHeaderQueryKey,
    queryFn: async () => {
      const res = await axios.get(PATH);
      return passHeaderSchema.parse(res.data.data);
    },
  });

/**
 * `PUT /api/v1/admin/membership/header` 보낸 순서대로 전체를 바꾼다. LIST 는 빈 배열.
 * displayNameList 는 membershipIdList 와 같은 순서·길이, null 이면 패스 제목
 */
export const usePutPassHeaderMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (message: string) => void;
} = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      displayMode: PassHeaderDisplayMode;
      membershipIdList: number[];
      displayNameList?: (string | null)[];
    }) => axios.put(PATH, body),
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
