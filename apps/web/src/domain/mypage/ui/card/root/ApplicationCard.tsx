import { MypageApplication } from '@/api/application';
import HybridLink from '@/common/HybridLink';
import LiveMentoringReviewModal from '@/domain/live-mentoring/entry/ui/LiveMentoringReviewModal';
import { getReportThumbnail } from '@/domain/mypage/credit/ui/CreditListItem';
import { resolveChallengeThumbnail } from '@/domain/program/catalog/challengeThumbnail';
import ChallengeThumbnail from '@/domain/program/catalog/ui/ChallengeThumbnail';
import dayjs from '@/lib/dayjs';
import { ChallengePricePlan } from '@/schema';
import { challengePricePlanToText } from '@/utils/convert';
import clsx from 'clsx';
import { useState } from 'react';
import LinkButton from '../../button/LinkButton';
import PriceInfoModal from '../../modal/PriceInfoModal';

interface ApplicationCardProps {
  application: MypageApplication;
  hasReviewButton?: boolean;
  reviewType?: 'CREATE' | 'EDIT';
  grayscale?: boolean;
  showDeleteMenu?: boolean;
  refetch?: () => void;
  showChallengeButton?: boolean;
}

const ApplicationCard = ({
  application,
  hasReviewButton,
  reviewType,
  grayscale,
  showChallengeButton,
}: ApplicationCardProps) => {
  const [isPriceInfoOpen, setPriceInfoOpen] = useState({
    isOpen: false,
    paymentId: 0,
  });
  const [isMentoringReviewOpen, setIsMentoringReviewOpen] = useState(false);

  const isLiveMentoring = application.programType === 'LIVE_MENTORING';

  const thumbnail =
    application.programType === 'REPORT' && application.reportType
      ? getReportThumbnail(application.reportType)
      : (application.programThumbnail ?? '');

  // 1:1 멘토링 상세는 멘토 ID 로 열리는데, 이 목록의 programId 는 멘토링 상품 ID 라 목록으로 보낸다.
  const programLink =
    application.programType === 'REPORT'
      ? '/report/management'
      : isLiveMentoring
        ? '/live-mentoring'
        : `/program/${application.programType?.toLowerCase()}/${application.programId}`;

  const getChallengePlanLabel = (pricePlanType: ChallengePricePlan | null) => {
    switch (pricePlanType) {
      case 'PREMIUM':
        return `${challengePricePlanToText[pricePlanType]} (피드백 2회)`;
      case 'STANDARD':
        return `${challengePricePlanToText[pricePlanType]} (피드백 1회)`;
      case 'LIGHT':
        return challengePricePlanToText[pricePlanType];
      default:
        return '베이직';
    }
  };

  return (
    <div
      className="flex min-h-max w-full flex-col items-start gap-4 overflow-hidden rounded-xs md:h-full md:flex-row md:border md:border-neutral-85 md:p-2.5"
      data-program-text={application.programTitle}
    >
      <div
        className={clsx('flex w-full flex-col gap-2 md:flex-row md:gap-4', {
          grayscale,
        })}
      >
        <HybridLink href={programLink} className="flex-shrink-0 md:w-[11rem]">
          {!thumbnail &&
          application.programType === 'CHALLENGE' &&
          resolveChallengeThumbnail(application.programTitle ?? '') ? (
            <div className="h-[7.5rem] w-full overflow-hidden md:h-[9rem] md:w-[11rem] md:rounded-xs">
              <ChallengeThumbnail title={application.programTitle ?? ''} />
            </div>
          ) : (
            <img
              src={thumbnail}
              alt="프로그램 썸네일"
              className="h-[7.5rem] w-full bg-primary-light object-cover md:h-[9rem] md:w-[11rem] md:rounded-xs"
            />
          )}
        </HybridLink>
        <div className="flex flex-col justify-between gap-2 py-2">
          <div className="flex w-full flex-col gap-y-0.5">
            <h2 className="font-semibold">
              <HybridLink href={programLink} className="hover:underline">
                {application.programTitle}
              </HybridLink>
            </h2>
            <p className="line-clamp-2 h-10 text-sm text-neutral-30 md:line-clamp-none md:h-auto">
              {application.programShortDesc}
            </p>
          </div>
          <div>
            <div className="flex items-center gap-1.5 md:justify-start">
              <span className="text-xs text-neutral-0">
                {application.programType === 'REPORT' ? '신청일자' : '진행기간'}
              </span>
              <span className="text-xs font-medium text-primary-dark">
                {application.programType === 'REPORT'
                  ? application.createDate?.format('YY.MM.DD')
                  : `${application.programStartDate?.format('YY.MM.DD')} ~ ${application.programEndDate?.format('YY.MM.DD')}`}
              </span>
            </div>
            {application.programType === 'CHALLENGE' && (
              <div className="flex items-center gap-1.5 md:justify-start">
                <span className="text-xs text-neutral-0">신청플랜</span>
                <span className="text-xs font-medium text-primary-dark">
                  {getChallengePlanLabel(application.pricePlanType)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
      {application.programType === 'CHALLENGE' &&
        showChallengeButton &&
        application.pricePlanType !== 'LIGHT' &&
        application.programStartDate?.isBefore(dayjs()) && (
          <LinkButton
            to={`/challenge/${application.id}/${application.programId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap"
          >
            챌린지 대시보드
          </LinkButton>
        )}
      {/* 1:1 멘토링 후기는 별점+내용 모달로 쓰고, 작성한 후기를 다시 볼 화면은 없다. */}
      {hasReviewButton &&
        isLiveMentoring &&
        reviewType === 'CREATE' &&
        application.id != null && (
          <>
            <button
              type="button"
              onClick={() => setIsMentoringReviewOpen(true)}
              className="review_button flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-sm border-2 border-primary-xlight bg-neutral-100 px-5 py-1 text-xsmall14 font-semibold text-neutral-35 md:w-auto md:py-2 md:text-xsmall16"
            >
              후기 작성하기
            </button>
            <LiveMentoringReviewModal
              isOpen={isMentoringReviewOpen}
              onClose={() => setIsMentoringReviewOpen(false)}
              applicationId={application.id}
            />
          </>
        )}
      {hasReviewButton && !isLiveMentoring && (
        <LinkButton
          to={`/mypage/review/${
            reviewType === 'CREATE' ? 'new/' : ''
          }${application.programType?.toLowerCase()}/${application.programId}${
            application.reviewId
              ? `?reviewId=${application.reviewId}`
              : `?application=${application.id}`
          }`}
          className={`${clsx(reviewType === 'CREATE' && 'review_button')} whitespace-nowrap`}
        >
          {reviewType === 'CREATE' ? '후기 작성하기' : '후기 확인하기'}
        </LinkButton>
      )}
      {isPriceInfoOpen.isOpen && (
        <PriceInfoModal
          paymentId={isPriceInfoOpen.paymentId}
          onClose={() => setPriceInfoOpen({ isOpen: false, paymentId: 0 })}
        />
      )}
    </div>
  );
};

export default ApplicationCard;
