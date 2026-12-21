import { useProgramApplicationQuery } from '@/api/application';
import BaseBottomSheet from '@/common/sheet/BaseBottomSheet';
import FeedbackMentoringLink from '@/domain/program/challenge/ui/FeedbackMentoringLink';
import {
  MembershipBenefitNotice,
  PlanPriceRight,
} from '@/domain/program/challenge/ui/PricePlanMembership';
import { useChallengePassBenefit } from '@/domain/program/challenge/useChallengePassBenefit';
import { getChallengeThemeColor } from '@/domain/program/challenge/utils/getChallengeThemeColor';
import { COUPON_DISABLED_CHALLENGE_TYPES } from '@/domain/program/program-detail/apply/constants';
import {
  calculateChallengeTotalWithVodPass,
  calculateVodPassDurationDays,
  calculateVodPassPrice,
  clampVodPassMonths,
  getVodPassMaxMonths,
  isVodPassPurchasable,
  supportsVodPassMonths,
  VOD_PASS_MIN_MONTHS,
} from '@/domain/program/vodPassPurchase';
import { generateOrderId, getPayInfo, UserInfo } from '@/lib/order';
import { twMerge } from '@/lib/twMerge';
import {
  ChallengeIdPrimitive,
  ChallengePricePlan,
  ChallengePricePlanEnum,
} from '@/schema';
import useProgramStore from '@/store/useProgramStore';
import getChallengeOptionPriceInfo from '@/utils/getChallengeOptionPriceInfo';
import { Checkbox, FormControlLabel, RadioGroup } from '@mui/material';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ComponentProps,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import BaseButton from '../../common/button/BaseButton';
import { OptionFormRadioControlLabel } from '../../common/ControlLabel';
import OptionDropdown from '../../common/dropdown/OptionDropdown';

const { STANDARD, PREMIUM, BASIC, LIGHT } = ChallengePricePlanEnum.enum;

/**
 * 플랜 옵션 카드 — 라디오+플랜명+가격이 한 행, 설명은 아래 bg-neutral-100 박스.
 * 모바일에선 가격이 설명 아래로 내려가고 가격 블록도 세로로 쌓임.
 */
function PlanOption({
  value,
  title,
  description,
  isLast,
  priceProps,
}: {
  value: ChallengePricePlan;
  title: string;
  description: string;
  isLast?: boolean;
  priceProps: ComponentProps<typeof PlanPriceRight>;
}) {
  return (
    <div
      className={twMerge(
        'flex flex-col gap-1 py-3 pl-2 pr-3 md:gap-2',
        !isLast && 'border-b border-neutral-80',
      )}
    >
      <OptionFormRadioControlLabel
        value={value}
        label={<b className="font-medium">{title}</b>}
        right={
          <div className="hidden md:block">
            <PlanPriceRight {...priceProps} />
          </div>
        }
      />
      {description && (
        <p className="rounded-xs bg-neutral-100 px-4 py-2 text-xsmall14 font-normal text-neutral-10">
          {description}
        </p>
      )}
      <div className="flex justify-end md:hidden">
        <PlanPriceRight {...priceProps} />
      </div>
    </div>
  );
}

// 체크박스 색은 common/ControlLabel.tsx 와 같은 파란색을 쓰되, 해제 상태 테두리만 진하게 한다.
// 공용 색(#E7E7E7)은 흰 배경에서 거의 보이지 않는다.
const VOD_PASS_CHECKBOX_SX = {
  color: '#ACAFB6',
  '&.Mui-checked': {
    color: '#5177FF',
  },
};

const VOD_PASS_LABEL_SX = {
  m: 0,
  width: '100%',
  '.MuiFormControlLabel-label': {
    flex: 1,
    minWidth: 0,
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#2A2D34',
    fontFamily: 'Pretendard Variable',
  },
};

function VodPassLabel({
  title,
  durationDays,
  price,
  checked,
}: {
  title: string;
  durationDays: number;
  price: number;
  checked: boolean;
}) {
  return (
    <span className="flex w-full items-center justify-between gap-3">
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <b className="font-bold">{title}</b>
          <span
            className={twMerge(
              'rounded-full px-2 py-0.5 text-xxsmall12 font-medium text-primary',
              checked ? 'bg-static-100' : 'bg-primary-10',
            )}
          >
            {durationDays}일 이용권
          </span>
        </span>
        <span className="mt-1 block text-xxsmall12 font-normal leading-5 text-neutral-30">
          결제 즉시 이용이 시작됩니다. 이용 중인 이용권이 있으면 종료 후 이어서
          시작됩니다
        </span>
      </span>
      <span
        className={twMerge(
          'flex shrink-0 items-baseline text-xsmall14 font-bold',
          checked ? 'text-primary' : 'text-neutral-10',
        )}
      >
        <span aria-hidden="true">+</span>
        <span>{price.toLocaleString()}원</span>
      </span>
    </span>
  );
}

const VOD_PASS_STEPPER_BUTTON_CLASS =
  'border-neutral-80 text-neutral-10 disabled:text-neutral-60 flex h-8 w-8 items-center justify-center rounded-xs border bg-white text-base font-bold disabled:cursor-not-allowed';

function VodPassMonthsStepper({
  months,
  maxMonths,
  additionalMonthPrice,
  onChange,
}: {
  months: number;
  maxMonths: number;
  additionalMonthPrice: number;
  onChange: (months: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-primary-20 px-3 py-3">
      <span className="min-w-0">
        <span className="block text-xsmall14 font-medium">이용 기간</span>
        {additionalMonthPrice > 0 && (
          <span className="mt-0.5 block text-xxsmall12 text-neutral-30">
            2개월부터 매월 +{additionalMonthPrice.toLocaleString()}원
          </span>
        )}
        <span className="mt-0.5 block text-xxsmall12 text-neutral-30">
          최대 {maxMonths}개월까지 선택할 수 있어요
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-label="이용 개월 수 줄이기"
          className={VOD_PASS_STEPPER_BUTTON_CLASS}
          disabled={months <= VOD_PASS_MIN_MONTHS}
          onClick={() => onChange(months - 1)}
        >
          -
        </button>
        <span
          className="min-w-[3.5rem] text-center text-xsmall14 font-semibold"
          aria-live="polite"
        >
          {months}개월
        </span>
        <button
          type="button"
          aria-label="이용 개월 수 늘리기"
          className={VOD_PASS_STEPPER_BUTTON_CLASS}
          disabled={months >= maxMonths}
          onClick={() => onChange(months + 1)}
        >
          +
        </button>
      </span>
    </div>
  );
}

function PricePlanBottomSheet({
  challenge,
  challengeId,
  challengeVersionId = null,
  isOpen,
  onClose,
  showMembershipBenefit = false,
  onFreeApply,
  initialPlan,
  applyImmediately = false,
  vodPassSelection,
}: {
  challenge: ChallengeIdPrimitive;
  challengeId: string;
  /** 들어온 상세 페이지의 버전. 버전 없는 챌린지면 null (LC-3247) */
  challengeVersionId?: number | null;
  isOpen: boolean;
  onClose: () => void;
  // 올인원패스 혜택(패스회원가/업셀) 노출 — 챌린지 상세에서만 true. 멤버십 랜딩 등은 false.
  showMembershipBenefit?: boolean;
  // 패스 이용 탭 전용: 무료(차액 0)면 payment-input 대신 이 콜백으로 탭 내 즉시 신청.
  // 안 넘기면(상세 페이지) 기존처럼 payment-input 으로 이동.
  onFreeApply?: (payload: {
    programId: number;
    priceId?: number;
    challengeVersionId: number | null;
    contactEmail: string;
    orderId: string;
    title: string;
  }) => void;
  /** 상세 상단에서 고른 플랜. 이 챌린지에 없는 플랜이면 무시한다 */
  initialPlan?: ChallengePricePlan | null;
  /**
   * 시트를 보이지 않고 열리자마자 고른 플랜으로 신청 페이지로 바로 간다.
   * 데스크톱은 상단·오른쪽 패널에서 이미 플랜을 골라서 시트를 한 번 더 거칠 필요가 없다
   */
  applyImmediately?: boolean;
  /**
   * 시트 밖(데스크톱 신청 영역)에서 고른 VOD 이용권. 넘기면 시트 안 체크박스 대신 이 값을 쓴다.
   * applyImmediately 로 시트를 건너뛸 때 이용권이 빠지지 않게 한다
   */
  vodPassSelection?: { checked: boolean; months: number };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  /**
   * B2B 파라미터 전달 여부 결정
   * @note 챌린지 타입이 CAREER_START 또는 EXPERIENCE_SUMMARY인 경우에만 source=b2b 파라미터를 전달
   *       - 해당 타입들은 B2B 전용으로, 쿠폰 노출 여부를 결정하기 위해 파라미터 필요
   *       - 유저가 URL에 임의로 source=b2b를 붙여도 챌린지 타입이 맞지 않으면 무시됨
   */
  const isCouponDisabledType = COUPON_DISABLED_CHALLENGE_TYPES.includes(
    challenge.challengeType,
  );
  const hasB2BParam = searchParams.get('source') === 'b2b';
  const shouldPassB2BParam = isCouponDisabledType && hasB2BParam;

  const basicPriceInfo =
    challenge.priceInfo.find((item) => item.challengePricePlanType === BASIC) ??
    challenge.priceInfo[0];
  const standardPriceInfo = challenge.priceInfo.find(
    (item) => item.challengePricePlanType === STANDARD,
  );
  const premiumPriceInfo = challenge.priceInfo.find(
    (item) => item.challengePricePlanType === PREMIUM,
  );
  const lightPriceInfo = challenge.priceInfo.find(
    (item) => item.challengePricePlanType === LIGHT,
  );
  const hasInitialPlan =
    initialPlan != null &&
    challenge.priceInfo.some(
      (item) => item.challengePricePlanType === initialPlan,
    );
  const defaultValue =
    initialPlan && hasInitialPlan
      ? initialPlan
      : lightPriceInfo
        ? LIGHT
        : premiumPriceInfo
          ? PREMIUM
          : standardPriceInfo
            ? STANDARD
            : BASIC;

  const [pricePlan, setPricePlan] = useState<ChallengePricePlan>(defaultValue);
  // VOD 이용권 선택 여부와 개월 수. 플랜과 독립이라 플랜을 바꿔도 유지한다 (LC-3438)
  const [localVodPassChecked, setIsVodPassChecked] = useState(false);
  const [localVodPassMonths, setVodPassMonths] = useState(VOD_PASS_MIN_MONTHS);
  const isVodPassChecked = vodPassSelection?.checked ?? localVodPassChecked;
  const vodPassMonths = vodPassSelection?.months ?? localVodPassMonths;

  const {
    basicRegularPrice,
    basicDiscountAmount,
    standardRegularPrice,
    standardDiscountAmount,
    premiumRegularPrice,
    premiumDiscountAmount,
    lightRegularPrice,
    lightDiscountAmount,
  } = getChallengeOptionPriceInfo(challenge.priceInfo);

  /* 최종 정가 & 할인 금액 */
  const finalPriceInfo = useMemo(() => {
    // 라이트 최종 금액
    if (pricePlan === LIGHT) {
      return {
        regularPrice: lightRegularPrice,
        discountPrice: lightDiscountAmount,
      };
    }
    // 베이직 최종 금액
    if (pricePlan === BASIC) {
      return {
        regularPrice: basicRegularPrice, // 정가
        discountPrice: basicDiscountAmount,
      };
    }
    // 스탠다드 최종 금액
    if (pricePlan === STANDARD) {
      return {
        regularPrice: standardRegularPrice, // 정가
        discountPrice: standardDiscountAmount,
      };
    }
    // 프리미엄 최종 금액
    return {
      regularPrice: premiumRegularPrice, // 정가
      discountPrice: premiumDiscountAmount,
    };
  }, [
    pricePlan,
    basicRegularPrice,
    basicDiscountAmount,
    standardRegularPrice,
    standardDiscountAmount,
    premiumRegularPrice,
    premiumDiscountAmount,
    lightRegularPrice,
    lightDiscountAmount,
  ]);

  // 올인원패스 혜택 — showMembershipBenefit=true인 챌린지 상세에서만 활성
  const { hasPrivilege, showPassPrice, passHref, passPrices } =
    useChallengePassBenefit({
      challengeId,
      enabled: showMembershipBenefit,
      prices: {
        basicRegularPrice,
        basicDiscountAmount,
        standardRegularPrice,
        standardDiscountAmount,
        premiumRegularPrice,
        premiumDiscountAmount,
      },
    });
  const selectedPassPrice =
    pricePlan === BASIC
      ? passPrices.BASIC
      : pricePlan === STANDARD
        ? passPrices.STANDARD
        : pricePlan === PREMIUM
          ? passPrices.PREMIUM
          : passPrices.LIGHT;

  const normalTotal = Math.max(
    finalPriceInfo.regularPrice - finalPriceInfo.discountPrice,
    0,
  );
  const displayTotal =
    hasPrivilege && selectedPassPrice !== undefined
      ? selectedPassPrice
      : normalTotal;
  // 올인원패스 권한 할인액 = 판매가 - 패스회원가 (권한 없으면 0)
  const membershipDiscount = hasPrivilege
    ? Math.max(normalTotal - displayTotal, 0)
    : 0;

  // 챌린지 참여자 목록 조회
  const { data: application } = useProgramApplicationQuery(
    'challenge',
    Number(challengeId),
  );

  const { setProgramApplicationForm } = useProgramStore();

  // 서버는 어드민에서 VOD 이용권 판매를 켠 프로그램에만 상품을 내려준다 (LC-3438)
  // 상품이 null·누락(판매 꺼짐, 상품 비활성, 서버 배포 전)이면 카드도 선택값도 없다
  // 보유 기간이 누적 상한에 차서 더 살 수 없는 사용자에게는 카드를 보여주지 않는다
  const offeredVodPassProduct = application?.vodPassProduct ?? null;
  const vodPassProduct =
    offeredVodPassProduct && isVodPassPurchasable(offeredVodPassProduct)
      ? offeredVodPassProduct
      : null;
  const vodPassMaxMonths = vodPassProduct
    ? getVodPassMaxMonths(vodPassProduct)
    : VOD_PASS_MIN_MONTHS;
  const selectedVodPass = isVodPassChecked ? vodPassProduct : null;
  // 추가 월 가격이 없는 응답이면 개월 선택을 지원하지 않는 서버라 1개월로 고정한다
  const canSelectMonths = vodPassProduct
    ? supportsVodPassMonths(vodPassProduct)
    : false;
  const selectedMonths = canSelectMonths
    ? clampVodPassMonths(vodPassMonths, vodPassMaxMonths)
    : VOD_PASS_MIN_MONTHS;
  const vodPassPrice = selectedVodPass
    ? calculateVodPassPrice(selectedVodPass, selectedMonths)
    : 0;
  const vodPassDurationDays = selectedVodPass
    ? calculateVodPassDurationDays(selectedVodPass, selectedMonths)
    : 0;

  // 화면 합계와 스토어에 담는 totalPrice 는 같은 함수에서 나온다. 쿠폰은 결제 입력 단계에서 적용된다
  // 패스회원가(권한) 적용 뒤 이용권 가격을 더한다 → displayTotal + vodPassPrice
  const totalPrice = calculateChallengeTotalWithVodPass({
    regularPrice: finalPriceInfo.regularPrice,
    discount: finalPriceInfo.discountPrice,
    couponPrice: 0,
    vodPassPrice,
    membershipDiscount,
  });

  const handleApply = useCallback(() => {
    const payInfo = application ? getPayInfo(application, pricePlan) : null;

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

    const priceId = application?.priceList?.find(
      (item) => item.challengePricePlanType === pricePlan,
    )?.priceId; // 가격 플랜에 맞는 priceId 넘기기
    const orderId = generateOrderId();
    // 이용권을 담으면 서버가 paymentKey 를 요구하므로 무료 신청으로 처리하지 않는다
    // totalPrice 는 패스회원가 + 이용권가격이 반영된 바깥 스코프 값을 그대로 쓴다
    const isFree =
      !selectedVodPass &&
      (payInfo.challengePriceType === 'FREE' ||
        payInfo.livePriceType === 'FREE' ||
        // 가격 행의 이용료(payInfo.price)는 옵션 금액을 모른다. 이용료 0원 + 유료 옵션 플랜이
        // 무료로 처리돼 결제창 없이 신청이 넘어가고 서버 결제 승인이 실패했다. 옵션까지 더한 금액으로 본다
        totalPrice === 0);

    // 패스 이용 탭에서 무료(BASIC 차액 0, VOD 미선택)면 payment-input 을 건너뛰고
    // 탭 내에서 즉시 신청한다. VOD 담으면 isFree=false 라 이 분기를 안 탄다.
    if (onFreeApply && isFree) {
      onFreeApply({
        programId: Number(challengeId),
        priceId: priceId ?? undefined,
        challengeVersionId: pricePlan === LIGHT ? null : challengeVersionId,
        contactEmail: userInfo.contactEmail,
        orderId,
        title: challenge.title ?? '',
      });
      return;
    }

    setProgramApplicationForm({
      priceId,
      price: finalPriceInfo.regularPrice, // 정가
      discount: finalPriceInfo.discountPrice,
      couponId: '',
      couponPrice: 0,
      totalPrice, // 판매가. 권한 시 패스회원가 + 이용권 가격이 포함돼 있다
      membershipDiscount,
      contactEmail: userInfo.contactEmail,
      question: userInfo.question,
      email: userInfo.email,
      phone: userInfo.phoneNumber,
      name: userInfo.name,
      programTitle: challenge.title,
      programType: 'challenge',
      progressType,
      programId: Number(challengeId),
      programOrderId: orderId,
      isFree,
      // 권한 보유 시 보증금 0 (0원 신청)
      deposit: hasPrivilege ? 0 : (challenge.priceInfo[0].refund ?? 0),
      // 버전은 들어온 페이지의 버전으로 고정한다. 다른 챌린지·버전에서 남은 값을
      // 항상 덮어쓰고, LIGHT 는 버전을 쓰지 않는다 (설계안 D1)
      challengeVersionId: pricePlan === LIGHT ? null : challengeVersionId,
      // 미선택이면 0 으로 되돌려 이전 선택이 남지 않게 한다
      vodPassProductId: selectedVodPass?.id ?? 0,
      vodPassPrice, // 선택한 개월 수 기준 총액
      vodPassDurationDays, // 선택한 개월 수 기준 총 이용일수
      vodPassMonths: selectedVodPass ? selectedMonths : 0,
    });

    router.push(
      shouldPassB2BParam ? '/payment-input?source=b2b' : '/payment-input',
    );
  }, [
    application,
    pricePlan,
    challengeVersionId,
    finalPriceInfo.regularPrice,
    finalPriceInfo.discountPrice,
    selectedVodPass,
    selectedMonths,
    totalPrice,
    vodPassPrice,
    vodPassDurationDays,
    membershipDiscount,
    hasPrivilege,
    setProgramApplicationForm,
    challenge.title,
    challenge.priceInfo,
    challengeId,
    router,
    shouldPassB2BParam,
    onFreeApply,
  ]);

  // 신청 정보가 오면 시트를 거치지 않고 바로 신청 페이지로 간다
  useEffect(() => {
    if (!applyImmediately || !isOpen || !application) return;
    handleApply();
    onClose();
  }, [applyImmediately, isOpen, application, handleApply, onClose]);

  if (applyImmediately) return null;

  return (
    <>
      <BaseBottomSheet
        isOpen={isOpen}
        onClose={onClose}
        className="mx-auto max-w-[1000px]"
      >
        {/* 챌린지 플랜 */}
        <div className="mb-4 mt-6 flex items-center justify-between">
          <span className="required-star text-xsmall14 font-semibold">
            챌린지 플랜 선택 (필수)
          </span>
          <FeedbackMentoringLink
            challengeType={challenge.challengeType}
            themeColor={getChallengeThemeColor(challenge.challengeType)}
            className="px-2.5 py-1 text-xxsmall12"
          />
        </div>
        <OptionDropdown
          label={`${challenge.title} 플랜`}
          wrapperClassName="flex max-h-[312px] w-full flex-col md:max-h-none"
        >
          {/* 헤더는 OptionDropdown이 고정, 플랜 많아지면 이 영역만 스크롤(모바일 312px 상한) */}
          <div className="min-h-0 overflow-y-auto md:overflow-visible">
            <RadioGroup
              aria-labelledby="price-plan-group-label"
              value={pricePlan}
              onChange={(_, v) => setPricePlan(v as ChallengePricePlan)}
            >
              {lightPriceInfo && (
                <PlanOption
                  key={LIGHT}
                  value={LIGHT}
                  title={lightPriceInfo.title || '라이트 플랜'}
                  description={lightPriceInfo.description ?? ''}
                  priceProps={{
                    regularPrice: lightRegularPrice,
                    discountAmount: lightDiscountAmount,
                    passPrice: passPrices.LIGHT,
                    hasPrivilege,
                    showPassPrice,
                  }}
                />
              )}
              {premiumPriceInfo && (
                <PlanOption
                  key={PREMIUM}
                  value={PREMIUM}
                  title={premiumPriceInfo.title || '프리미엄 플랜'}
                  description={premiumPriceInfo.description ?? ''}
                  priceProps={{
                    regularPrice: premiumRegularPrice,
                    discountAmount: premiumDiscountAmount,
                    passPrice: passPrices.PREMIUM,
                    hasPrivilege,
                    showPassPrice,
                  }}
                />
              )}
              {standardPriceInfo && (
                <PlanOption
                  key={STANDARD}
                  value={STANDARD}
                  title={standardPriceInfo.title || '스탠다드 플랜'}
                  description={standardPriceInfo.description ?? ''}
                  priceProps={{
                    regularPrice: standardRegularPrice,
                    discountAmount: standardDiscountAmount,
                    passPrice: passPrices.STANDARD,
                    hasPrivilege,
                    showPassPrice,
                  }}
                />
              )}
              <PlanOption
                key={BASIC}
                value={BASIC}
                title={basicPriceInfo.title || '베이직 플랜'}
                description={basicPriceInfo.description ?? ''}
                isLast
                priceProps={{
                  regularPrice: basicRegularPrice,
                  discountAmount: basicDiscountAmount,
                  passPrice: passPrices.BASIC,
                  hasPrivilege,
                  showPassPrice,
                }}
              />
            </RadioGroup>
          </div>
        </OptionDropdown>

        <MembershipBenefitNotice
          show={showPassPrice}
          hasPrivilege={hasPrivilege}
          passHref={passHref}
        />
        {/* VOD 이용권 (플랜과 독립) */}
        {vodPassProduct && (
          <>
            <span className="mb-3 mt-6 block text-xsmall14 font-semibold">
              VOD 이용권 추가 (선택)
            </span>
            <div
              className={twMerge(
                'overflow-hidden rounded-xs border transition-colors',
                isVodPassChecked
                  ? 'border-primary bg-primary-5'
                  : 'border-neutral-80 hover:bg-neutral-100',
              )}
            >
              <FormControlLabel
                className="py-3 pl-2 pr-3"
                sx={VOD_PASS_LABEL_SX}
                checked={isVodPassChecked}
                onChange={(_, checked) => setIsVodPassChecked(checked)}
                control={<Checkbox size="small" sx={VOD_PASS_CHECKBOX_SX} />}
                label={
                  <VodPassLabel
                    title={vodPassProduct.title}
                    durationDays={calculateVodPassDurationDays(
                      vodPassProduct,
                      selectedMonths,
                    )}
                    price={calculateVodPassPrice(
                      vodPassProduct,
                      selectedMonths,
                    )}
                    checked={isVodPassChecked}
                  />
                }
              />
              {isVodPassChecked && canSelectMonths && (
                <VodPassMonthsStepper
                  months={selectedMonths}
                  maxMonths={vodPassMaxMonths}
                  additionalMonthPrice={
                    vodPassProduct.additionalMonthPrice ?? 0
                  }
                  onChange={(months) =>
                    setVodPassMonths(
                      clampVodPassMonths(months, vodPassMaxMonths),
                    )
                  }
                />
              )}
            </div>
          </>
        )}

        {/* 총 결제 금액 */}
        <span className="mt-5 block text-xsmall14 font-semibold md:mt-6">
          총 결제 금액
        </span>
        <hr className="my-3" />
        <span className="block text-right text-small18 font-bold text-neutral-10">
          {totalPrice.toLocaleString()}원
        </span>

        {/* 버튼 */}
        <section className="mt-5 flex items-center gap-3 md:mt-6">
          <BaseButton className="flex-1" variant="outlined" onClick={onClose}>
            이전 단계로
          </BaseButton>
          <BaseButton
            className="next_button_click flex-1"
            onClick={handleApply}
          >
            신청하기
          </BaseButton>
        </section>
      </BaseBottomSheet>
    </>
  );
}

export default PricePlanBottomSheet;
