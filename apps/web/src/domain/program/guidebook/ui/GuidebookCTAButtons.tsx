'use client';

import {
  DesktopApplyCTA,
  MobileApplyCTA,
} from '../../../../common/button/ApplyCTA';
import { useGuidebookApply } from '../hooks/useGuidebookApply';

interface GuidebookCTAButtonsProps {
  guidebookId: string;
  title?: string | null;
  /** 데스크톱 바에 보일 결제 금액 (챌린지 상세의 템플릿 모드에서 넘긴다) */
  price?: number;
  /** 넘기면 바로 결제하지 않고 이 동작을 한다 (챌린지 상세 템플릿 모드는 결제 시트를 연다) */
  onApplyClick?: () => void;
}

const GuidebookCTAButtons = ({
  guidebookId,
  title,
  price,
  onApplyClick: onApplyClickOverride,
}: GuidebookCTAButtonsProps) => {
  const { onApplyClick: applyNow, isAlreadyApplied } = useGuidebookApply(
    guidebookId,
    title,
  );
  const onApplyClick = onApplyClickOverride ?? applyNow;
  const programTitle = title ?? '';

  return (
    <>
      <DesktopApplyCTA
        price={price}
        program={{
          title: programTitle,
          beginning: null,
          deadline: null,
        }}
        onApplyClick={onApplyClick}
        isAlreadyApplied={isAlreadyApplied}
      />

      <MobileApplyCTA
        program={{
          title: programTitle,
          beginning: null,
          deadline: null,
        }}
        onApplyClick={onApplyClick}
        isAlreadyApplied={isAlreadyApplied}
      />
    </>
  );
};

export default GuidebookCTAButtons;
