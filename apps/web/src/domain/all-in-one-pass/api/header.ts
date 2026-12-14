// 헤더 올인원패스 메뉴에 노출할 패스. 공개 API GET /api/v1/membership/header (LC-3746).
// 어드민이 고른 패스 중 지금 판매 중인 것만, 정한 순서대로 온다. 고른 게 없으면 items 가 비어 있다.
import axios from '@/utils/axios';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

const membershipHeaderSchema = z.object({
  items: z
    .array(z.object({ membershipId: z.number(), title: z.string() }))
    .default([]),
});

export const useGetMembershipHeader = (options?: { enabled?: boolean }) =>
  useQuery({
    queryKey: ['membershipHeader'],
    queryFn: async () => {
      const res = await axios.get('/membership/header');
      return membershipHeaderSchema.parse(res.data.data).items;
    },
    enabled: options?.enabled ?? true,
    refetchOnWindowFocus: false,
  });
