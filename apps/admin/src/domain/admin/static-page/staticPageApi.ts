import axios from '@/utils/axios';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

const staticPageSchema = z.object({
  id: z.number(),
  slug: z.string(),
  title: z.string().nullable(),
  description: z.string().nullable(),
  htmlUrl: z.string(),
  isVisible: z.boolean(),
  lastModifiedDate: z.string().nullable(),
});

export type StaticPage = z.infer<typeof staticPageSchema>;

export type StaticPageReqBody = Partial<
  Pick<StaticPage, 'slug' | 'title' | 'description' | 'htmlUrl' | 'isVisible'>
>;

const listKey = 'useGetAdminStaticPageList';

export const useGetAdminStaticPageList = () =>
  useQuery({
    queryKey: [listKey],
    queryFn: async () => {
      const res = await axios.get('/admin/static-page');
      return z
        .object({ staticPageList: z.array(staticPageSchema) })
        .parse(res.data.data).staticPageList;
    },
  });

const useInvalidateList = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: [listKey] });
};

export const usePostAdminStaticPage = () => {
  const onSuccess = useInvalidateList();
  return useMutation({
    mutationFn: (body: StaticPageReqBody) =>
      axios.post('/admin/static-page', body),
    onSuccess,
  });
};

export const usePatchAdminStaticPage = () => {
  const onSuccess = useInvalidateList();
  return useMutation({
    mutationFn: ({ id, ...body }: StaticPageReqBody & { id: number }) =>
      axios.patch(`/admin/static-page/${id}`, body),
    onSuccess,
  });
};

export const useDeleteAdminStaticPage = () => {
  const onSuccess = useInvalidateList();
  return useMutation({
    mutationFn: (id: number) => axios.delete(`/admin/static-page/${id}`),
    onSuccess,
  });
};

const seasonEventSettingKey = 'useGetSeasonEventSetting';

/**
 * 헤더 시즌 이벤트 메뉴 이름. 조회는 웹과 같은 공개 API `GET /api/v1/season-event-setting`.
 * navLabel 이 null 이면 웹은 기본 이름 '시즌 이벤트' 를 보인다
 */
export const useGetSeasonEventSetting = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: [seasonEventSettingKey],
    queryFn: async () => {
      const res = await axios.get('/season-event-setting');
      return z.object({ navLabel: z.string().nullable() }).parse(res.data.data);
    },
  });

/** `PATCH /api/v1/admin/season-event-setting` 서버는 앞뒤 공백을 뺀 1~20자만 받는다 */
export const usePatchSeasonEventSetting = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: { navLabel: string }) =>
      axios.patch('/admin/season-event-setting', body),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: [seasonEventSettingKey] }),
  });
};
