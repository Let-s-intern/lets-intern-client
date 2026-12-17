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
