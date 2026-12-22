import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { buildRefundConfirmSentence } from '../../utils/refundConfirm';
import RefundModal, { RefundMode, RefundTarget } from '../RefundModal';

/**
 * 모달 안의 이용 이력 블록은 서버 조회를 한다(LC-3201, PRD 7.1).
 * 그 조회가 환불 동작에 끼어들지 않는지 보려면 상태를 테스트가 쥐고 있어야 한다.
 */
const detailQuery = vi.fn();

vi.mock('@/api/accessLog', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAccessLogDetailQuery: (...args: unknown[]) => detailQuery(...args),
}));

const usageLoading = () =>
  detailQuery.mockReturnValue({
    data: undefined,
    isLoading: true,
    isError: false,
  });

const usageFailed = () =>
  detailQuery.mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: true,
  });

beforeEach(() => {
  detailQuery.mockReset();
  detailQuery.mockReturnValue({
    data: {
      programType: 'CHALLENGE',
      firstAccessedAt: '2026-07-30T14:22:00',
      lastAccessedAt: '2026-08-05T09:11:00',
      accessCount: 12,
      paidAt: '2026-07-28T10:00:00',
      daysFromPaymentToFirstAccess: 2,
      trackedFrom: '2026-06-01T00:00:00',
      details: [{ targetType: 'CHALLENGE_DASHBOARD', targetId: 1 }],
    },
    isLoading: false,
    isError: false,
  });
});

const FULL_SENTENCE = buildRefundConfirmSentence({
  isFullRefund: true,
  refundAmount: 330000,
});

const target: RefundTarget = {
  applicationId: 5001,
  name: '박서현',
  email: 'seohyun@example.com',
  phoneNum: '010-0000-0000',
  programTitle: '[스타트업 Ver.] 면접 준비 7일 끝장 챌린지 7기',
  orderId: 'letsBX385104',
  pricePlanType: 'BASIC',
  couponName: null,
  couponDiscount: null,
  finalPrice: 330000,
};

const renderModal = (mode: RefundMode, over: Partial<RefundTarget> = {}) => {
  const onSubmit = vi.fn();
  render(
    <RefundModal
      target={{ ...target, ...over }}
      mode={mode}
      isSubmitting={false}
      onSubmit={onSubmit}
      onClose={vi.fn()}
    />,
  );
  return { onSubmit };
};

const amountInput = () => screen.getByLabelText('환불 금액');
const submitButton = () => screen.getByRole('button', { name: '환불 실행' });
const confirmInput = () => screen.getByLabelText('확인 문장');

const setAmount = async (
  user: ReturnType<typeof userEvent.setup>,
  value: string,
) => {
  await user.clear(amountInput());
  if (value) await user.type(amountInput(), value);
};

/**
 * 담당자·사유와 확인 문장을 채운다.
 *
 * 문장은 금액에 따라 달라지므로 화면에 떠 있는 문장을 그대로 옮겨 적는다.
 * 금액을 바꾼 뒤에 호출해야 한다.
 */
const fillRequiredFields = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('담당자'), '임호정');
  await user.type(screen.getByLabelText('환불 사유'), '프로그램 오결제');
  const sentence = currentSentence();
  if (sentence) await user.type(confirmInput(), sentence);
};

/**
 * 화면이 제시하는 확인 문장. 실행 버튼 바로 위에 그대로 적혀 있다.
 * 금액이 정해지기 전에는 문장이 걸리지 않으므로 빈 문자열이 된다.
 */
const currentSentence = () =>
  screen.queryByText(/이 유저를|이 유저에게/)?.textContent ?? '';

describe('RefundModal 전체 환불', () => {
  it('금액 입력을 두지 않는다', () => {
    // 서버가 payment.finalPrice 를 쓴다. 화면이 읽은 값과 어긋날 여지를 만들지 않는다.
    renderModal('full');

    expect(screen.queryByLabelText('환불 금액')).not.toBeInTheDocument();
    expect(screen.getByText('실결제액 전액을 환불합니다.')).toBeInTheDocument();
  });

  it('요청 바디에서 금액 키를 생략한다', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderModal('full');

    await fillRequiredFields(user);
    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('refundAmount');
  });

  it('실결제액이 0원이면 PG 취소가 없다고 안내한다', () => {
    renderModal('full', { finalPrice: 0 });

    expect(
      screen.getByText('실결제액이 0원이라 PG 취소 없이 참여만 취소됩니다.'),
    ).toBeInTheDocument();
  });

  it('실결제액이 0원이어도 실행할 수 있다', async () => {
    // 서버가 PG 호출을 건너뛰고 참여만 취소한다. LC-3191 동작이다.
    const user = userEvent.setup();
    const { onSubmit } = renderModal('full', { finalPrice: 0 });

    await fillRequiredFields(user);
    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('전체 환불 문장을 요구한다', () => {
    renderModal('full');

    expect(
      screen.getByText(
        '이 유저를 전체 환불 시킵니다. 이 유저는 대시보드에 입장할 수 없습니다.',
      ),
    ).toBeInTheDocument();
  });
});

describe('RefundModal 부분 환불 금액', () => {
  it('기본값이 비어 있다', () => {
    // 실결제액을 채워 두면 그 값이 곧 거절 대상(전액)이다.
    renderModal('partial');

    expect(amountInput()).toHaveValue('');
  });

  it('상한만 보여주고 규정상 환불액은 계산하지 않는다', () => {
    // 어드민 환불은 규정 밖 작업이라 규정값이 판단 근거가 되지 않는다.
    renderModal('partial');

    expect(
      screen.getByText('실결제액 330,000원보다 적은 금액을 입력하세요.'),
    ).toBeInTheDocument();
  });

  it('실결제액을 넘는 금액은 실행을 막는다', async () => {
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '330001');
    await fillRequiredFields(user);

    expect(
      screen.getByText(
        '실결제액 330,000원보다 적어야 합니다. 전액이면 환불 버튼을 사용하세요.',
      ),
    ).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
  });

  it('실결제액과 같은 금액은 실행을 막는다', async () => {
    // 서버가 REFUND_AMOUNT_EQUALS_PAYMENT 로 거절한다. 전체 환불 버튼을 쓰라는 뜻이다.
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '330000');
    await fillRequiredFields(user);

    expect(
      screen.getByText(
        '실결제액 330,000원보다 적어야 합니다. 전액이면 환불 버튼을 사용하세요.',
      ),
    ).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
  });

  it('상한보다 1원 적으면 실행할 수 있다', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderModal('partial');

    await setAmount(user, '329999');
    await fillRequiredFields(user);
    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ refundAmount: 329999 }),
    );
  });

  it('0원 환불은 실행을 막는다', async () => {
    // 토스가 cancelAmount 0 을 조용히 무시해 돈이 나가지 않은 채 성공이 된다.
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '0');
    await fillRequiredFields(user);

    expect(
      screen.getByText('환불 금액은 1원 이상이어야 합니다.'),
    ).toBeInTheDocument();
    expect(submitButton()).toBeDisabled();
  });

  it('금액이 비어도 실행을 막는다', async () => {
    const user = userEvent.setup();
    renderModal('partial');

    await fillRequiredFields(user);

    expect(submitButton()).toBeDisabled();
  });

  it('금액이 정해지기 전에는 확인 문장을 내걸지 않는다', async () => {
    // 빈 칸을 0 으로 읽어 "0원을 환불합니다"를 요구하면 실제 결과와 어긋난다.
    const user = userEvent.setup();
    renderModal('partial');

    expect(
      screen.getByText('환불 금액을 먼저 입력하세요.'),
    ).toBeInTheDocument();

    await setAmount(user, '220000');

    expect(
      screen.queryByText('환불 금액을 먼저 입력하세요.'),
    ).not.toBeInTheDocument();
  });

  it('1원은 실행할 수 있다', async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderModal('partial');

    await setAmount(user, '1');
    await fillRequiredFields(user);
    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ refundAmount: 1 }),
    );
  });
});

describe('RefundModal 확인 문장', () => {
  it('부분이면 금액이 들어간 문장으로 바뀐다', async () => {
    // 문장이 실제 결과와 다르면 확인 절차가 무의미해진다.
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '220000');

    expect(
      screen.getByText(
        '이 유저에게 220,000원을 환불합니다. 이 유저는 대시보드에 입장할 수 없습니다.',
      ),
    ).toBeInTheDocument();
  });

  it('금액을 바꾸면 이전 문장으로는 실행할 수 없다', async () => {
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '220000');
    await fillRequiredFields(user);
    expect(submitButton()).toBeEnabled();

    await setAmount(user, '110000');
    expect(submitButton()).toBeDisabled();
  });
});

describe('RefundModal 이용 이력', () => {
  const usageSection = () => screen.getByText('이용 내역').closest('section');

  it('대상 정보와 금액 입력 사이에 둔다', () => {
    // 금액 입력 아래에 있으면 운영이 이미 금액을 정한 뒤에 보게 되어 의미가 없다(PRD 7.1).
    renderModal('partial');

    const section = usageSection();
    const finalPrice = screen.getByText('330,000원');

    expect(
      finalPrice.compareDocumentPosition(section!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      section!.compareDocumentPosition(amountInput()) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('조회에 실패해도 환불을 실행할 수 있다', async () => {
    // 이 블록은 판단을 돕는 정보지 환불의 전제 조건이 아니다(PRD 7.1).
    // 여기서 버튼이 잠기면 이용 로그 장애가 곧 환불 업무 중단이 된다.
    usageFailed();
    const user = userEvent.setup();
    const { onSubmit } = renderModal('full');

    await fillRequiredFields(user);

    expect(submitButton()).toBeEnabled();

    await user.click(submitButton());

    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('조회 중에도 환불 버튼이 잠기지 않는다', async () => {
    usageLoading();
    const user = userEvent.setup();
    renderModal('partial');

    await setAmount(user, '220000');
    await fillRequiredFields(user);

    expect(submitButton()).toBeEnabled();
  });

  it('환불 가부를 판정하지 않는다', () => {
    renderModal('partial');

    expect(screen.queryByText(/환불 가능/)).not.toBeInTheDocument();
    expect(screen.queryByText(/환불 불가/)).not.toBeInTheDocument();
  });
});

describe('RefundModal 플랜 변경 추가 수납', () => {
  const MANUAL_REFUND_NOTICE =
    '토스로 취소되지 않는 추가 수납 50,000원이 있습니다. 환불 후 플랜 변경 이력에서 환불 완료를 기록하세요.';

  it('추가 수납을 실결제액 아래 줄로 보여준다', () => {
    renderModal('full', { additionalPaidAmount: 50000 });

    const finalPrice = screen.getByText('330,000원');
    const additional = screen.getByText('50,000원');

    expect(screen.getByText('추가 수납')).toBeInTheDocument();
    expect(
      finalPrice.compareDocumentPosition(additional) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('전액 환불은 추가 수납을 합친 금액을 안내한다', () => {
    // 전액 환불은 차액까지 돌려준다 (D11). 실결제액만 적으면 총액을 덜 읽는다.
    renderModal('full', { additionalPaidAmount: 50000 });

    expect(
      screen.getByText(
        '실결제액 330,000원과 추가 수납 50,000원을 합쳐 380,000원을 환불합니다.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('실결제액 전액을 환불합니다.'),
    ).not.toBeInTheDocument();
  });

  it('추가 수납이 없으면 전액 환불 안내는 그대로다', () => {
    renderModal('full', { additionalPaidAmount: 0 });

    expect(screen.getByText('실결제액 전액을 환불합니다.')).toBeInTheDocument();
  });

  it('추가 수납이 0원이면 줄을 숨긴다', () => {
    renderModal('full', { additionalPaidAmount: 0 });

    expect(screen.queryByText('추가 수납')).not.toBeInTheDocument();
  });

  it('별도 환불할 금액이 있으면 환불 완료 기록을 안내한다', () => {
    // 결제 키 없는 차액은 이 환불로 나가지 않는다. 알려주지 않으면 환불이 끝난 줄 안다 (D12).
    renderModal('full', {
      additionalPaidAmount: 50000,
      pendingManualRefundAmount: 50000,
    });

    expect(screen.getByText(MANUAL_REFUND_NOTICE)).toBeInTheDocument();
  });

  it('토스로 받은 차액만 있으면 안내하지 않는다', () => {
    renderModal('full', {
      additionalPaidAmount: 50000,
      pendingManualRefundAmount: 0,
    });

    expect(screen.queryByText(/토스로 취소되지 않는/)).not.toBeInTheDocument();
  });

  it('금액이 없는 대상은 줄도 안내도 없다', () => {
    // 1대1 멘토링 등 챌린지가 아닌 환불은 두 금액을 넘기지 않는다.
    renderModal('full');

    expect(screen.queryByText('추가 수납')).not.toBeInTheDocument();
    expect(screen.queryByText(/토스로 취소되지 않는/)).not.toBeInTheDocument();
  });
});

describe('RefundModal 실행 조건', () => {
  it('확인 문장이 다르면 실행할 수 없다', async () => {
    const user = userEvent.setup();
    renderModal('full');

    await user.type(screen.getByLabelText('담당자'), '임호정');
    await user.type(screen.getByLabelText('환불 사유'), '프로그램 오결제');
    await user.type(confirmInput(), '이 유저를 환불합니다.');

    expect(submitButton()).toBeDisabled();
  });

  it('담당자와 사유를 모두 채워야 실행할 수 있다', async () => {
    const user = userEvent.setup();
    renderModal('full');

    await user.type(confirmInput(), FULL_SENTENCE);
    expect(submitButton()).toBeDisabled();

    await user.type(screen.getByLabelText('담당자'), '임호정');
    expect(submitButton()).toBeDisabled();

    await user.type(screen.getByLabelText('환불 사유'), '프로그램 오결제');
    expect(submitButton()).toBeEnabled();
  });
});

describe('플랜을 내리며 이미 환불한 신청 (LC-3777)', () => {
  it('전체 환불은 이미 환불한 금액을 뺀 금액을 안내한다', () => {
    renderModal('full', { additionalPaidAmount: -30000 });

    expect(screen.getByText('이미 환불')).toBeInTheDocument();
    expect(
      screen.getByText(/이미 환불한 30,000원을 뺀 300,000원을 환불합니다/),
    ).toBeInTheDocument();
  });

  it('부분 환불 상한도 그만큼 줄어든다', async () => {
    renderModal('partial', { additionalPaidAmount: -30000 });

    await userEvent
      .setup()
      .type(screen.getByRole('textbox', { name: /환불 금액/ }), '300000');

    expect(
      screen.getByText(/남은 결제액 300,000원보다 적어야 합니다/),
    ).toBeInTheDocument();
  });
});
