import { describe, expect, it } from 'vitest';

import {
  buildPlanChangeConfirmSentence,
  buildPlanChangeSuccessMessage,
  buildPlanDowngradeConfirmSentence,
  buildPlanDowngradeSuccessMessage,
  getDowngradeRefundError,
  getPlanChangeDisabledReason,
  getUpgradeOptions,
} from '../planChangeConfirm';

const option = (planType: 'BASIC' | 'STANDARD' | 'PREMIUM' | 'LIGHT') => ({
  planType,
  title: null,
  salePrice: 0,
  calculatedAmount: 0,
});

describe('getUpgradeOptions', () => {
  it('현재보다 높은 플랜만 남긴다', () => {
    const options = [option('BASIC'), option('STANDARD'), option('PREMIUM')];

    expect(
      getUpgradeOptions('STANDARD', options).map((o) => o.planType),
    ).toEqual(['PREMIUM']);
  });

  it('라이트는 대상에서도 빠진다', () => {
    expect(
      getUpgradeOptions('BASIC', [option('LIGHT'), option('STANDARD')]).map(
        (o) => o.planType,
      ),
    ).toEqual(['STANDARD']);
  });

  it('현재가 라이트면 고를 플랜이 없다', () => {
    expect(getUpgradeOptions('LIGHT', [option('PREMIUM')])).toEqual([]);
  });
});

describe('buildPlanChangeConfirmSentence', () => {
  it('이름·현재·대상·수납 금액을 문장에 넣는다', () => {
    expect(
      buildPlanChangeConfirmSentence({
        name: '김렛츠',
        fromPlan: 'BASIC',
        toPlan: 'PREMIUM',
        additionalAmount: 100000,
      }),
    ).toBe(
      '김렛츠님을 베이직에서 프리미엄으로 변경하고 추가 수납 100,000원을 기록합니다',
    );
  });

  it('받침 없는 대상은 "로" 를 붙인다', () => {
    expect(
      buildPlanChangeConfirmSentence({
        name: '김렛츠',
        fromPlan: 'BASIC',
        toPlan: 'STANDARD',
        additionalAmount: 0,
      }),
    ).toBe(
      '김렛츠님을 베이직에서 스탠다드로 변경하고 추가 수납 0원을 기록합니다',
    );
  });
});

describe('getPlanChangeDisabledReason', () => {
  it('라이트 플랜은 막는다', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: false,
        challengePricePlanType: 'LIGHT',
      }),
    ).toBe('라이트 플랜은 변경할 수 없습니다');
  });

  it('프리미엄은 내릴 수 있어 막지 않는다 (LC-3777)', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: false,
        challengePricePlanType: 'PREMIUM',
      }),
    ).toBeNull();
  });

  it('취소된 신청은 플랜과 상관없이 막는다', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: true,
        challengePricePlanType: 'BASIC',
      }),
    ).toBe('취소된 신청은 플랜을 변경할 수 없습니다');
    expect(
      getPlanChangeDisabledReason({
        isCanceled: true,
        challengePricePlanType: 'LIGHT',
      }),
    ).toBe('취소된 신청은 플랜을 변경할 수 없습니다');
  });

  it('플랜이 비어 있는 레거시 신청은 막는다', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: false,
        challengePricePlanType: null,
      }),
    ).toBe('플랜 정보가 없는 신청은 변경할 수 없습니다');
    expect(getPlanChangeDisabledReason({ isCanceled: false })).toBe(
      '플랜 정보가 없는 신청은 변경할 수 없습니다',
    );
  });

  it('취소와 플랜 없음이 겹치면 취소 사유를 먼저 보여준다', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: true,
        challengePricePlanType: null,
      }),
    ).toBe('취소된 신청은 플랜을 변경할 수 없습니다');
  });

  it('베이직·스탠다드 참여자는 막지 않는다', () => {
    expect(
      getPlanChangeDisabledReason({
        isCanceled: false,
        challengePricePlanType: 'BASIC',
      }),
    ).toBeNull();
    expect(
      getPlanChangeDisabledReason({
        isCanceled: null,
        challengePricePlanType: 'STANDARD',
      }),
    ).toBeNull();
  });
});

describe('buildPlanChangeSuccessMessage', () => {
  it('대상 플랜에 맞는 조사를 붙인다', () => {
    expect(buildPlanChangeSuccessMessage('PREMIUM')).toBe(
      '플랜을 프리미엄으로 변경했습니다',
    );
    expect(buildPlanChangeSuccessMessage('STANDARD')).toBe(
      '플랜을 스탠다드로 변경했습니다',
    );
  });
});

describe('다운그레이드 문구와 한도 (LC-3777)', () => {
  const info = {
    options: [],
    refundableAmount: 113000,
    tossRefundableAmount: 100000,
  };

  it('남은 결제액 전부는 막고, 토스 한도는 토스 방법에만 적용한다', () => {
    expect(getDowngradeRefundError(0, '', info)).toBeNull();
    expect(getDowngradeRefundError(113000, 'EXTERNAL', info)).toContain(
      '113,000원보다 적어야',
    );
    expect(getDowngradeRefundError(100001, 'TOSS_CONSOLE', info)).toContain(
      '100,000원까지',
    );
    expect(getDowngradeRefundError(100001, 'EXTERNAL', info)).toBeNull();
  });

  it('지금 나가는 돈과 이미 나간 돈을 다르게 적는다', () => {
    const base = {
      name: '김렛츠',
      fromPlan: 'STANDARD',
      toPlan: 'BASIC',
      refundAmount: 14000,
    } as const;
    expect(
      buildPlanDowngradeConfirmSentence({ ...base, refundMethod: 'TOSS' }),
    ).toContain('토스로 14,000원을 바로 환불합니다');
    expect(
      buildPlanDowngradeConfirmSentence({ ...base, refundMethod: 'EXTERNAL' }),
    ).toContain('이미 환불한 14,000원을 기록합니다');
    expect(
      buildPlanDowngradeConfirmSentence({
        ...base,
        refundAmount: 0,
        refundMethod: '',
      }),
    ).toContain('환불 없이 변경합니다');
  });

  it('피드백 예약이 취소됐으면 멘토 안내를 덧붙인다', () => {
    expect(
      buildPlanDowngradeSuccessMessage({
        toPlan: 'BASIC',
        refundAmount: 0,
        canceledFeedbackCount: 1,
      }),
    ).toContain('예약 1건을 멘토에게');
  });
});
