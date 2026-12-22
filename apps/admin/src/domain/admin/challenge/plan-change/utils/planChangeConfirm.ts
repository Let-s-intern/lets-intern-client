import {
  PlanChangeOption,
  PlanDowngradeInfo,
  PlanDowngradeRefundMethod,
  PlanDowngradeResult,
} from '@/api/planChange';
import { ChallengePricePlan } from '@/schema';

const PLAN_LABEL: Record<ChallengePricePlan, string> = {
  BASIC: '베이직',
  STANDARD: '스탠다드',
  PREMIUM: '프리미엄',
  LIGHT: '라이트',
};

/** LIGHT 는 서열에 없다. 바꿀 수도, 바꿔 들어갈 수도 없다 (설계안 D1) */
const PLAN_RANK: Partial<Record<ChallengePricePlan, number>> = {
  BASIC: 1,
  STANDARD: 2,
  PREMIUM: 3,
};

export const formatPlan = (plan: ChallengePricePlan) => PLAN_LABEL[plan];

/** 받침이 없거나 ㄹ 받침이면 '로', 그 밖은 '으로'. 스탠다드로 / 프리미엄으로 */
const withRo = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const isHangul = code >= 0 && code < 11172;
  const jong = code % 28;
  return `${word}${isHangul && jong !== 0 && jong !== 8 ? '으로' : '로'}`;
};

/** 서버가 상위 플랜만 내려주지만, 화면도 현재보다 높은 플랜만 고르게 한번 더 거른다 */
export const getUpgradeOptions = (
  currentPlan: ChallengePricePlan,
  options: PlanChangeOption[],
) => {
  const currentRank = PLAN_RANK[currentPlan];
  if (currentRank === undefined) return [];
  return options.filter((option) => {
    const rank = PLAN_RANK[option.planType];
    return rank !== undefined && rank > currentRank;
  });
};

export interface PlanChangeConfirmInput {
  name: string;
  fromPlan: ChallengePricePlan;
  toPlan: ChallengePricePlan;
  /** 실제로 기록할 수납 금액. 계산값이 아니다 */
  additionalAmount: number;
}

/**
 * 변경 버튼 위에 보여주는 문장. 누르기 전에 무엇이 기록되는지 한 줄로 확인한다.
 * 금액은 운영이 고친 최종값이라 문장이 실제 기록과 같다 (설계안 D10).
 */
export const buildPlanChangeConfirmSentence = ({
  name,
  fromPlan,
  toPlan,
  additionalAmount,
}: PlanChangeConfirmInput): string =>
  `${name}님을 ${formatPlan(fromPlan)}에서 ${withRo(formatPlan(toPlan))} 변경하고 추가 수납 ${additionalAmount.toLocaleString()}원을 기록합니다`;

/** 옵션 도입 전 레거시 챌린지의 신청은 플랜이 비어 있다. 올릴 기준이 없어 막는다 */
export const PLAN_MISSING_REASON = '플랜 정보가 없는 신청은 변경할 수 없습니다';

export interface PlanChangeParticipant {
  isCanceled?: boolean | null;
  challengePricePlanType?: ChallengePricePlan | null;
}

/**
 * 참여자 표의 플랜 변경 버튼을 막는 사유. null 이면 변경할 수 있다.
 * 서버도 같은 조건으로 거절하지만, 누르기 전에 이유를 보여준다 (설계안 D1)
 */
export const getPlanChangeDisabledReason = ({
  isCanceled,
  challengePricePlanType,
}: PlanChangeParticipant): string | null => {
  if (isCanceled) return '취소된 신청은 플랜을 변경할 수 없습니다';
  if (!challengePricePlanType) return PLAN_MISSING_REASON;
  if (challengePricePlanType === 'LIGHT') {
    return '라이트 플랜은 변경할 수 없습니다';
  }
  return null;
};

export const buildPlanChangeSuccessMessage = (toPlan: ChallengePricePlan) =>
  `플랜을 ${withRo(formatPlan(toPlan))} 변경했습니다`;

export const REFUND_METHOD_LABEL: Record<PlanDowngradeRefundMethod, string> = {
  TOSS: '토스로 지금 환불',
  TOSS_CONSOLE: '토스 콘솔에서 이미 환불함 (기록만)',
  EXTERNAL: '계좌이체 등으로 이미 환불함 (기록만)',
};

/** 다운그레이드 환불 금액을 막는 사유. 서버도 같은 조건으로 거절한다 (LC-3777) */
export const getDowngradeRefundError = (
  amount: number | null,
  method: PlanDowngradeRefundMethod | '',
  { refundableAmount, tossRefundableAmount }: PlanDowngradeInfo,
): string | null => {
  if (amount === null || amount === 0) return null;
  if (amount >= refundableAmount) {
    return `남은 결제액 ${refundableAmount.toLocaleString()}원보다 적어야 합니다. 전액이면 전체 환불을 사용하세요`;
  }
  if (method !== '' && method !== 'EXTERNAL' && amount > tossRefundableAmount) {
    return `토스로 환불할 수 있는 금액은 ${tossRefundableAmount.toLocaleString()}원까지입니다`;
  }
  return null;
};

export interface PlanDowngradeConfirmInput {
  name: string;
  fromPlan: ChallengePricePlan;
  toPlan: ChallengePricePlan;
  refundAmount: number;
  refundMethod: PlanDowngradeRefundMethod | '';
}

export const buildPlanDowngradeConfirmSentence = ({
  name,
  fromPlan,
  toPlan,
  refundAmount,
  refundMethod,
}: PlanDowngradeConfirmInput): string => {
  const change = `${name}님을 ${formatPlan(fromPlan)}에서 ${withRo(formatPlan(toPlan))}`;
  if (refundAmount === 0) return `${change} 환불 없이 변경합니다`;
  const won = `${refundAmount.toLocaleString()}원`;
  return refundMethod === 'TOSS'
    ? `${change} 변경하고 토스로 ${won}을 바로 환불합니다`
    : `${change} 변경하고 이미 환불한 ${won}을 기록합니다`;
};

export const buildPlanDowngradeSuccessMessage = ({
  toPlan,
  canceledFeedbackCount,
}: PlanDowngradeResult) =>
  canceledFeedbackCount > 0
    ? `${buildPlanChangeSuccessMessage(toPlan)}. 취소된 피드백 예약 ${canceledFeedbackCount}건을 멘토에게 알려주세요`
    : buildPlanChangeSuccessMessage(toPlan);
