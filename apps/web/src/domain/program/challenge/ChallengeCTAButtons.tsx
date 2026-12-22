'use client';

import { useProgramApplicationQuery } from '@/api/application';
import dayjs from '@/lib/dayjs';
import { ChallengeIdPrimitive } from '@/schema';
import useAuthStore from '@/store/useAuthStore';
import { useMediaQuery } from '@mui/material';
import { useEffect, useState } from 'react';
import NotiToast from './NotiToast';
import {
  DesktopApplyCTA,
  MobileApplyCTA,
} from '../../../common/button/ApplyCTA';
import NotiModal from '@/domain/program/program-detail/button/NotiModal';
import PricePlanBottomSheet from '../PricePlanBottomSheet';
import { useOpenChallengeApply } from './hooks/useOpenChallengeApply';
import GuidebookCTAButtons from '../guidebook/ui/GuidebookCTAButtons';
import GuidebookApplySheet from './template-guidebook/GuidebookApplySheet';
import { useTemplateGuidebook } from './template-guidebook/useTemplateGuidebook';
import { useChallengeApplySheetStore } from './store/useChallengeApplySheetStore';

const ChallengeCTAButtons = ({
  challenge,
  challengeId,
  challengeVersionId,
  hasFollowPanel = false,
}: {
  challenge: ChallengeIdPrimitive;
  challengeId: string;
  challengeVersionId: number | null;
  /** 오른쪽 따라오는 신청 패널이 있는 상세. 1025px 이상에서는 하단 플로팅을 숨긴다 */
  hasFollowPanel?: boolean;
}) => {
  const { isLoggedIn } = useAuthStore();
  const {
    isOpen,
    plan,
    close,
    isTemplateMode,
    isVodPassChecked,
    vodPassMonths,
  } = useChallengeApplySheetStore();
  const { guidebook } = useTemplateGuidebook(challenge);
  const openApply = useOpenChallengeApply();
  const isDesktop = useMediaQuery('(min-width:1025px)');

  // 마감된 챌린지는 오른쪽 신청 영역에서도 같은 출시 알림 모달을 연다
  const isNotiOpen = useChallengeApplySheetStore((state) => state.isNotiOpen);
  const openNoti = useChallengeApplySheetStore((state) => state.openNoti);
  const closeNoti = useChallengeApplySheetStore((state) => state.closeNoti);
  const [showToast, setShowToast] = useState(false);

  const { data: application, refetch } = useProgramApplicationQuery(
    'challenge',
    Number(challengeId),
  );

  // 로그인 상태 변경 시 application 데이터 refetch
  useEffect(() => {
    if (isLoggedIn) {
      refetch();
    }
  }, [isLoggedIn, refetch]);

  // 다른 챌린지로 이동하면 시트 상태를 비운다
  useEffect(
    () => () =>
      useChallengeApplySheetStore.setState({
        isOpen: false,
        plan: null,
        isTemplateMode: false,
        templateGuidebookId: null,
        isNotiOpen: false,
        isVodPassChecked: false,
        vodPassMonths: 1,
      }),
    [],
  );

  // 하단 바에는 시작일만 보인다. 결제 금액은 오른쪽 신청 영역에 있다
  const desktopTitle = [
    challenge.title,
    challenge.startDate
      ? `${dayjs(challenge.startDate).format('M/D')} 시작`
      : null,
    plan === 'LIGHT' ? '템플릿' : '챌린지',
  ]
    .filter(Boolean)
    .join(' · ');

  /** 이미 신청했는지 체크하는 정보 */
  const isAlreadyApplied = application?.applied ?? false;

  const handleOpen = () => openApply();

  // 템플릿으로 혼자: 하단 바도 가이드북 제목·금액·결제로 바꾼다 (LC-3631)
  // 신청 패널이 있는 1025px 이상은 패널에서 구매하므로 하단 바를 숨긴다 (챌린지 모드와 같다)
  // 하단 바는 챌린지 모드처럼 결제 시트를 열고, 시트에서 VOD 이용권을 함께 고른다
  if (isTemplateMode && guidebook) {
    const guidebookPrice = guidebook.price - guidebook.discount;
    return (
      <>
        {!isOpen && (
          <div className={hasFollowPanel ? 'min-[1025px]:hidden' : undefined}>
            <GuidebookCTAButtons
              guidebookId={String(guidebook.id)}
              title={guidebook.title}
              price={guidebookPrice}
              onApplyClick={handleOpen}
            />
          </div>
        )}
        <GuidebookApplySheet
          isOpen={isOpen}
          onClose={close}
          guidebookId={guidebook.id}
          title={guidebook.title}
          price={guidebookPrice}
        />
      </>
    );
  }

  return (
    <>
      {!isOpen && (
        <>
          <div className={hasFollowPanel ? 'min-[1025px]:hidden' : undefined}>
            <DesktopApplyCTA
              program={{
                ...challenge,
                title: desktopTitle,
                beginning: challenge.beginning
                  ? dayjs(challenge.beginning)
                  : null,
                deadline: challenge.deadline ? dayjs(challenge.deadline) : null,
              }}
              onApplyClick={handleOpen}
              onNotiClick={openNoti}
              isAlreadyApplied={isAlreadyApplied}
            />
          </div>
          <MobileApplyCTA
            program={{
              ...challenge,
              beginning: challenge.beginning
                ? dayjs(challenge.beginning)
                : null,
              deadline: challenge.deadline ? dayjs(challenge.deadline) : null,
            }}
            onApplyClick={handleOpen}
            onNotiClick={openNoti}
            isAlreadyApplied={isAlreadyApplied}
          />
        </>
      )}
      {/* 출시 알림 신청 모달 */}
      <NotiModal
        isOpen={isNotiOpen}
        onClose={closeNoti}
        onSuccess={() => setShowToast(true)}
        programTypeList={['CHALLENGE']}
        challengeTypeList={
          challenge.challengeType ? [challenge.challengeType] : undefined
        }
      />
      <NotiToast isVisible={showToast} onClose={() => setShowToast(false)} />
      {/* 가격 플랜 선택 바텀 시트 */}
      <PricePlanBottomSheet
        // 상단에서 고른 플랜으로 시트를 다시 초기화한다
        key={plan ?? 'default'}
        initialPlan={plan}
        // 신청 패널이 있는 데스크톱은 플랜을 이미 골랐으니 시트 없이 바로 신청 페이지로 간다
        applyImmediately={hasFollowPanel && isDesktop}
        // 데스크톱은 신청 영역에서 고른 VOD 이용권을 그대로 결제에 담는다
        vodPassSelection={
          hasFollowPanel && isDesktop
            ? { checked: isVodPassChecked, months: vodPassMonths }
            : undefined
        }
        isOpen={isOpen}
        challenge={challenge}
        challengeId={challengeId}
        challengeVersionId={challengeVersionId}
        onClose={close}
        showMembershipBenefit
      />
    </>
  );
};

export default ChallengeCTAButtons;
