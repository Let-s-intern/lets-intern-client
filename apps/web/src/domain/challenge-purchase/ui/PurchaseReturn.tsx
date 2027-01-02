'use client';

// 구매를 마친 회원을 외부 서비스로 돌려보낸다. 그 서비스의 콜백이 구매 내역을 받고 창을 닫는다.
import { useEffect, useRef } from 'react';
import { useSsoContinue } from '../api';

const AUTO_RETURN_MS = 1500;

const PurchaseReturn = ({
  redirectUri,
  auto = false,
}: {
  redirectUri: string;
  /** 신청 완료 화면을 잠깐 보여 준 뒤 스스로 돌아간다 */
  auto?: boolean;
}) => {
  const { mutate, isPending, isSuccess, isError } = useSsoContinue();
  const timer = useRef<number>();

  useEffect(() => {
    if (!auto) return;
    timer.current = window.setTimeout(
      () => mutate(redirectUri),
      AUTO_RETURN_MS,
    );
    return () => window.clearTimeout(timer.current);
  }, [auto, mutate, redirectUri]);

  const handleClick = () => {
    // 자동 이동을 기다리지 않고 눌렀으면 두 번 보내지 않는다
    window.clearTimeout(timer.current);
    mutate(redirectUri);
  };

  return (
    <div className="flex w-full flex-col gap-3">
      {isError && (
        <p role="alert" className="text-center text-xsmall14 text-neutral-30">
          자동으로 돌아가지 못했어요. 다시 눌러도 안 되면 이 창을 닫고 원래
          화면에서 &apos;이미 구매했어요&apos;를 눌러 주세요.
        </p>
      )}
      <button
        type="button"
        className="w-full rounded-md bg-primary px-6 py-3 text-center font-medium text-neutral-100 disabled:opacity-50"
        disabled={isPending || isSuccess}
        onClick={handleClick}
      >
        {isPending || isSuccess ? '강의실로 이동 중' : '강의실로 돌아가기'}
      </button>
    </div>
  );
};

export default PurchaseReturn;
