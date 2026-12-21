'use client';

import { useGuidebookApply } from '@/domain/program/guidebook/hooks/useGuidebookApply';
import { ApplyButton } from '../challenge-view/apply-header/ApplyPriceCard';

/** '템플릿으로 혼자' 일 때 가격 카드의 구매 버튼. 가이드북 결제로 보낸다 */
function TemplateApplyButton({
  guidebookId,
  title,
  vodPassSelection,
}: {
  guidebookId: number;
  title: string;
  /** 신청 영역에서 고른 VOD 이용권. 고르면 가이드북 결제에 함께 담는다 */
  vodPassSelection?: { checked: boolean; months: number };
}) {
  const { onApplyClick, isAlreadyApplied } = useGuidebookApply(
    String(guidebookId),
    title,
    vodPassSelection,
  );
  return (
    <ApplyButton
      state={isAlreadyApplied ? 'APPLIED' : 'OPEN'}
      label="템플릿 구매하기"
      onClick={onApplyClick}
    />
  );
}

export default TemplateApplyButton;
