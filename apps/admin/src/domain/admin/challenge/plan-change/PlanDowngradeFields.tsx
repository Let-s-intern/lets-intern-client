import { PlanDowngradeInfo, PlanDowngradeRefundMethod } from '@/api/planChange';
import { REFUND_METHOD_LABEL } from './utils/planChangeConfirm';

const METHODS = Object.keys(REFUND_METHOD_LABEL) as PlanDowngradeRefundMethod[];

interface PlanDowngradeFieldsProps {
  info: PlanDowngradeInfo;
  priceDifference: number;
  amount: number | null;
  method: PlanDowngradeRefundMethod | '';
  error: string | null;
  onChangeAmount: (value: string) => void;
  onChangeMethod: (method: PlanDowngradeRefundMethod) => void;
}

/** 플랜을 내릴 때만 보이는 환불 입력 (LC-3777). 신청은 취소되지 않는다 */
const PlanDowngradeFields = ({
  info,
  priceDifference,
  amount,
  method,
  error,
  onChangeAmount,
  onChangeMethod,
}: PlanDowngradeFieldsProps) => (
  <>
    <dl className="mb-3 grid grid-cols-[7rem_1fr] gap-y-2 text-sm">
      <dt className="text-neutral-500">남은 결제액</dt>
      <dd>{info.refundableAmount.toLocaleString()}원</dd>
      <dt className="text-neutral-500">판매가 차이</dt>
      <dd>{priceDifference.toLocaleString()}원 (참고)</dd>
    </dl>

    <div className="mb-3">
      <span className="mb-1 block text-sm text-neutral-500">
        환불 금액 (환불이 없으면 0)
      </span>
      <div className="flex items-center gap-2">
        <input
          className="rounded w-40 border border-neutral-300 px-3 py-2 text-right text-sm"
          inputMode="numeric"
          aria-label="환불 금액"
          value={amount === null ? '' : amount.toLocaleString()}
          onChange={(e) =>
            onChangeAmount(e.target.value.replace(/[^0-9]/g, ''))
          }
        />
        <span className="text-sm">원</span>
      </div>
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>

    {amount ? (
      <fieldset className="mb-3 flex flex-col gap-1 text-sm">
        <legend className="mb-1 text-neutral-500">환불 방법</legend>
        {METHODS.map((value) => (
          <label key={value} className="flex items-center gap-2">
            <input
              type="radio"
              name="refundMethod"
              checked={method === value}
              onChange={() => onChangeMethod(value)}
            />
            {REFUND_METHOD_LABEL[value]}
          </label>
        ))}
      </fieldset>
    ) : null}

    <p className="mb-3 text-sm text-neutral-500">
      챌린지 참여는 유지됩니다. 새 플랜에 없는 라이브 피드백은 예정된 예약이
      취소되고, 참여자와 멘토에게 알림이 가지 않으니 직접 안내해주세요.
    </p>
  </>
);

export default PlanDowngradeFields;
