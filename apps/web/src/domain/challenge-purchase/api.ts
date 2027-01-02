import {
  activeChallengeResponse,
  getChallengeIdPrimitiveSchema,
} from '@/schema';
import axios from '@/utils/axios';
import { useMutation, useQuery } from '@tanstack/react-query';

/** 상품 코드로 모집 중인 기수를 찾는다. 시작일이 빠른 순서다 */
export const useProductChallengesQuery = (productCode: string) =>
  useQuery({
    queryKey: ['productChallenges', productCode],
    queryFn: async () => {
      const res = await axios.get('/challenge/active', {
        params: { learningProductCode: productCode },
      });
      return activeChallengeResponse.parse(res.data.data).challengeList;
    },
  });

export const usePurchaseChallengeQuery = (challengeId: number | null) =>
  useQuery({
    queryKey: ['purchaseChallenge', challengeId],
    enabled: challengeId !== null,
    queryFn: async () => {
      const res = await axios.get(`/challenge/${challengeId}`);
      return getChallengeIdPrimitiveSchema.parse(res.data.data);
    },
  });

/** 로그인한 회원을 외부 서비스로 돌려보낼 주소를 받는다. 허용된 주소인지는 서버가 확인한다 */
export const useSsoContinue = () =>
  useMutation({
    mutationFn: async (redirectUri: string) => {
      const res = await axios.post<{ data: { redirectUrl: string } }>(
        '/sso/continue',
        { redirectUri },
      );
      return res.data.data.redirectUrl;
    },
    onSuccess: (redirectUrl) => {
      window.location.assign(redirectUrl);
    },
  });
