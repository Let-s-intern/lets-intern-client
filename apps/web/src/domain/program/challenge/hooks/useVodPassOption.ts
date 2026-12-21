import {
  calculateVodPassDurationDays,
  calculateVodPassPrice,
  clampVodPassMonths,
  getVodPassMaxMonths,
  isVodPassPurchasable,
  supportsVodPassMonths,
  VOD_PASS_MIN_MONTHS,
  type VodPassProductPricing,
} from '@/domain/program/vodPassPurchase';
import type { VodPassOption } from '../challenge-view/apply-header/VodPassOptionCard';
import { useChallengeApplySheetStore } from '../store/useChallengeApplySheetStore';

type OfferedVodPassProduct = VodPassProductPricing & { title: string };

/**
 * 상세의 VOD 이용권 카드 값. 서버가 판매를 켠 상품만 내려주고, 더 살 수 없으면 null 이다.
 * 고른 값은 스토어에 있어 데스크톱 신청 영역과 모바일 시트가 함께 쓴다.
 * 금액 계산은 결제 시트와 같은 vodPassPurchase 함수를 쓴다
 */
export const useVodPassOption = (
  offered: OfferedVodPassProduct | null | undefined,
): VodPassOption | null => {
  const checked = useChallengeApplySheetStore(
    (state) => state.isVodPassChecked,
  );
  const storedMonths = useChallengeApplySheetStore(
    (state) => state.vodPassMonths,
  );
  const setVodPassChecked = useChallengeApplySheetStore(
    (state) => state.setVodPassChecked,
  );
  const setVodPassMonths = useChallengeApplySheetStore(
    (state) => state.setVodPassMonths,
  );

  if (!offered || !isVodPassPurchasable(offered)) return null;

  const maxMonths = getVodPassMaxMonths(offered);
  const canSelectMonths = supportsVodPassMonths(offered);
  const months = canSelectMonths
    ? clampVodPassMonths(storedMonths, maxMonths)
    : VOD_PASS_MIN_MONTHS;

  return {
    title: offered.title,
    checked,
    months,
    maxMonths,
    canSelectMonths,
    additionalMonthPrice: offered.additionalMonthPrice ?? 0,
    price: calculateVodPassPrice(offered, months),
    durationDays: calculateVodPassDurationDays(offered, months),
    onCheck: setVodPassChecked,
    onChangeMonths: (next) =>
      setVodPassMonths(clampVodPassMonths(next, maxMonths)),
  };
};
