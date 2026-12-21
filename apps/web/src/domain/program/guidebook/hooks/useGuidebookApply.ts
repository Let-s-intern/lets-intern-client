'use client';

import { useProgramApplicationQuery } from '@/api/application';
import { useGetMembershipPrivilege } from '@/domain/all-in-one-pass/api/privilege';
import {
  calculateVodPassDurationDays,
  calculateVodPassPrice,
  clampVodPassMonths,
  getVodPassMaxMonths,
  isVodPassPurchasable,
  supportsVodPassMonths,
  VOD_PASS_MIN_MONTHS,
} from '@/domain/program/vodPassPurchase';
import { generateOrderId, getPayInfo, UserInfo } from '@/lib/order';
import useAuthStore from '@/store/useAuthStore';
import useProgramStore from '@/store/useProgramStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';

/**
 * 가이드북 결제 시작. 비로그인이면 로그인으로, 로그인 상태면 결제 정보를 담아
 * /payment-input 으로 보낸다. 가이드북 상세와 챌린지 상세의 '템플릿으로 혼자'가 함께 쓴다.
 * vodPassSelection 을 넘기면 판매 중인 VOD 이용권을 함께 담는다 (데스크톱 신청 영역)
 */
export const useGuidebookApply = (
  guidebookId: string,
  title?: string | null,
  vodPassSelection?: { checked: boolean; months: number },
) => {
  const { isLoggedIn } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: application, refetch } = useProgramApplicationQuery(
    'guidebook',
    Number(guidebookId),
  );

  const { setProgramApplicationForm } = useProgramStore();
  const { data: privilege } = useGetMembershipPrivilege(
    'GUIDEBOOK',
    Number(guidebookId),
  );

  useEffect(() => {
    if (isLoggedIn) {
      refetch();
    }
  }, [isLoggedIn, refetch]);

  const programTitle = title ?? '';
  const isAlreadyApplied = application?.applied ?? false;

  const onApplyClick = useCallback(() => {
    if (!isLoggedIn) {
      const currentPath = window.location.pathname;
      const currentSearch = searchParams.toString();
      const redirectUrl = currentSearch
        ? `${currentPath}?${currentSearch}`
        : currentPath;

      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
      return;
    }

    const payInfo = application ? getPayInfo(application) : null;
    if (!payInfo) {
      window.alert('정보를 불러오는 중입니다. 잠시만 기다려주세요.');
      return;
    }

    const progressType: 'none' | 'ALL' | 'ONLINE' | 'OFFLINE' = 'none';

    const userInfo: UserInfo = {
      name: application?.name ?? '',
      email: application?.email ?? '',
      phoneNumber: application?.phoneNumber ?? '',
      contactEmail: application?.contactEmail ?? '',
      question: '',
      initialized: true,
    };

    const priceId =
      application?.priceList?.[0]?.priceId ?? application?.price?.priceId ?? -1;

    const orderId = generateOrderId();
    const baseTotalPrice = Math.max(payInfo.price - payInfo.discount, 0);

    // 서버가 판매를 켠 가이드북에만 상품을 내려준다. 더 살 수 없으면 담지 않는다
    const offeredVodPassProduct = application?.vodPassProduct ?? null;
    const vodPassProduct =
      vodPassSelection?.checked &&
      offeredVodPassProduct &&
      isVodPassPurchasable(offeredVodPassProduct)
        ? offeredVodPassProduct
        : null;
    const vodPassMonths = vodPassProduct
      ? supportsVodPassMonths(vodPassProduct)
        ? clampVodPassMonths(
            vodPassSelection?.months ?? VOD_PASS_MIN_MONTHS,
            getVodPassMaxMonths(vodPassProduct),
          )
        : VOD_PASS_MIN_MONTHS
      : 0;
    const vodPassPrice = vodPassProduct
      ? calculateVodPassPrice(vodPassProduct, vodPassMonths)
      : 0;

    // 권한 보유 시 가이드북은 0원 (서버가 신청 시 재검증). 이용권은 권한과 관계없이 유료다
    const hasPrivilege = privilege?.hasPrivilege ?? false;
    const membershipDiscount = hasPrivilege ? baseTotalPrice : 0;
    const totalPrice = (hasPrivilege ? 0 : baseTotalPrice) + vodPassPrice;

    // 이용권을 담으면 토스 승인이 필요해 무료 신청으로 처리하지 않는다
    const isFree =
      !vodPassProduct &&
      (hasPrivilege ||
        payInfo.guideBookPriceType === 'FREE' ||
        payInfo.price === 0 ||
        totalPrice === 0);

    setProgramApplicationForm({
      priceId,
      price: payInfo.price,
      discount: payInfo.discount,
      couponId: '',
      couponPrice: 0,
      totalPrice,
      membershipDiscount,
      contactEmail: userInfo.contactEmail,
      question: userInfo.question,
      email: userInfo.email,
      phone: userInfo.phoneNumber,
      name: userInfo.name,
      programTitle,
      programType: 'guidebook',
      progressType,
      programId: Number(guidebookId),
      programOrderId: orderId,
      isFree,
      // 미선택이면 0 으로 되돌려 챌린지 등에서 남은 이전 선택이 따라가지 않게 한다
      vodPassProductId: vodPassProduct?.id ?? 0,
      vodPassPrice,
      vodPassDurationDays: vodPassProduct
        ? calculateVodPassDurationDays(vodPassProduct, vodPassMonths)
        : 0,
      vodPassMonths,
    });

    router.push('/payment-input');
  }, [
    isLoggedIn,
    application,
    privilege,
    vodPassSelection?.checked,
    vodPassSelection?.months,
    setProgramApplicationForm,
    programTitle,
    guidebookId,
    router,
    searchParams,
  ]);

  return { onApplyClick, isAlreadyApplied };
};
