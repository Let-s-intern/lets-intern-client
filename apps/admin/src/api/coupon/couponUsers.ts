import axios from '@/utils/axios';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

/** 쿠폰을 등록했거나, 자동 지급으로 가지고 있거나, 사용한 유저 한 명. */
export const couponUserSchema = z.object({
  userId: z.number(),
  name: z.string().nullish(),
  email: z.string().nullish(),
  phoneNum: z.string().nullish(),
  marketingAgree: z.boolean().nullish(),
  /** 코드를 등록하지 않았으면 null */
  registeredAt: z.string().nullish(),
  /** 조회 시점에 발급 대상 조건을 만족하면 true */
  autoIssued: z.boolean().nullish(),
  /** 이 쿠폰으로 결제한 횟수. 취소한 신청은 세지 않는다 */
  usedCount: z.number().nullish(),
});
export type CouponUser = z.infer<typeof couponUserSchema>;

export const couponUsersResponseSchema = z.object({
  userList: z.array(couponUserSchema),
  /** 발급 대상이 전체 조건이라 자동 지급 유저를 목록에서 뺐으면 true */
  autoIssueOmitted: z.boolean().nullish(),
});

export const COUPON_USERS_QUERY_KEY = 'adminCouponUsers';

/** GET /api/v1/coupon/admin/{couponId}/users. 보유·사용 유저 다이얼로그를 열 때만 쓴다. */
export const useCouponUsersQuery = (couponId: number) =>
  useQuery({
    queryKey: [COUPON_USERS_QUERY_KEY, couponId],
    queryFn: async () => {
      const res = await axios.get(`/coupon/admin/${couponId}/users`);
      return couponUsersResponseSchema.parse(res.data.data);
    },
  });
