import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

const PATH = '/admin/pinned-menu';

export const AdminPinnedMenuQueryKey = 'adminPinnedMenuQuery';

/** `GET /api/v1/admin/pinned-menu` 응답. 고정 메뉴 주소를 보이는 순서대로 담는다 */
const pinnedMenuSchema = z.object({ urlList: z.array(z.string()) });

/** 사이드바 고정 메뉴 주소. 모든 어드민이 같은 목록을 본다 */
export const useAdminPinnedMenuQuery = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: [AdminPinnedMenuQueryKey],
    queryFn: async () => {
      const res = await axios.get(PATH);
      return pinnedMenuSchema.parse(res.data.data).urlList;
    },
    staleTime: 5 * 60 * 1000,
  });

/** `PUT /api/v1/admin/pinned-menu` 보낸 순서대로 목록 전체를 바꾼다 */
export const usePutAdminPinnedMenuMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (urlList: string[]) => axios.put(PATH, { urlList }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [AdminPinnedMenuQueryKey] }),
  });
};
