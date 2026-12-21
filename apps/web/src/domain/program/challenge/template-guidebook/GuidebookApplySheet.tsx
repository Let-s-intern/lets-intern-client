'use client';

import BaseButton from '@/common/button/BaseButton';
import BaseBottomSheet from '@/common/sheet/BaseBottomSheet';
import { useProgramApplicationQuery } from '@/api/application';
import { useGuidebookApply } from '@/domain/program/guidebook/hooks/useGuidebookApply';
import VodPassOptionCard from '../challenge-view/apply-header/VodPassOptionCard';
import { useVodPassOption } from '../hooks/useVodPassOption';

/**
 * 모바일 '템플릿으로 혼자' 의 결제 시트. 챌린지 모드의 플랜 시트처럼 하단 CTA 를 누르면 열리고,
 * 가이드북 판매 설정을 켠 경우 VOD 이용권을 함께 고른다. 데스크톱은 신청 영역에서 고른다
 */
function GuidebookApplySheet({
  isOpen,
  onClose,
  guidebookId,
  title,
  price,
}: {
  isOpen: boolean;
  onClose: () => void;
  guidebookId: number;
  title: string;
  /** 할인 뒤 판매가 */
  price: number;
}) {
  const { data: application } = useProgramApplicationQuery(
    'guidebook',
    guidebookId,
  );
  const vodPass = useVodPassOption(application?.vodPassProduct);
  const { onApplyClick } = useGuidebookApply(
    String(guidebookId),
    title,
    vodPass ?? undefined,
  );
  const totalPrice = price + (vodPass?.checked ? vodPass.price : 0);

  return (
    <BaseBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      className="mx-auto max-w-[1000px]"
    >
      <span className="mb-3 mt-6 block text-xsmall14 font-semibold">
        가이드북
      </span>
      <div className="flex items-center justify-between gap-3 rounded-xs border border-neutral-80 px-4 py-3">
        <span className="min-w-0 text-xsmall14 font-medium text-neutral-10">
          {title}
        </span>
        <span className="shrink-0 text-xsmall14 font-bold text-neutral-0">
          {price.toLocaleString()}원
        </span>
      </div>

      {vodPass && (
        <div className="mt-6">
          <VodPassOptionCard vodPass={vodPass} />
        </div>
      )}

      <span className="mt-5 block text-xsmall14 font-semibold md:mt-6">
        총 결제 금액
      </span>
      <hr className="my-3" />
      <span className="block text-right text-small18 font-bold text-neutral-10">
        {totalPrice.toLocaleString()}원
      </span>

      <section className="mt-5 flex items-center gap-3 md:mt-6">
        <BaseButton className="flex-1" variant="outlined" onClick={onClose}>
          이전 단계로
        </BaseButton>
        <BaseButton
          className="next_button_click flex-1"
          onClick={() => {
            onApplyClick();
            onClose();
          }}
        >
          구매하기
        </BaseButton>
      </section>
    </BaseBottomSheet>
  );
}

export default GuidebookApplySheet;
