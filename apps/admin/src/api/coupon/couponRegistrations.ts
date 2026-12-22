import axios from '@/utils/axios';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

/** 쿠폰 코드를 직접 등록한 유저 한 명. 서버 `AdminCouponRegistrationVo` 와 같은 모양이다. */
export const couponRegistrationSchema = z.object({
  userId: z.number(),
  name: z.string().nullish(),
  email: z.string().nullish(),
  phoneNum: z.string().nullish(),
  marketingAgree: z.boolean().nullish(),
  registeredAt: z.string().nullish(),
  /** 이 쿠폰으로 결제한 횟수. 취소한 신청은 세지 않는다 */
  usedCount: z.number().nullish(),
});
export type CouponRegistration = z.infer<typeof couponRegistrationSchema>;

const couponRegistrationsResponseSchema = z.object({
  registrationList: z.array(couponRegistrationSchema),
});

export const COUPON_REGISTRATIONS_QUERY_KEY = 'adminCouponRegistrations';

/** GET /api/v1/coupon/admin/{couponId}/registrations. 등록 유저 다이얼로그를 열 때만 쓴다. */
export const useCouponRegistrationsQuery = (couponId: number) =>
  useQuery({
    queryKey: [COUPON_REGISTRATIONS_QUERY_KEY, couponId],
    queryFn: async () => {
      const res = await axios.get(`/coupon/admin/${couponId}/registrations`);
      return couponRegistrationsResponseSchema.parse(res.data.data)
        .registrationList;
    },
  });
