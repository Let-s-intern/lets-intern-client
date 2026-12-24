import { challengeColors } from '@/domain/program/challenge/challengeColors';
import useScrollDirection from '@/hooks/useScrollDirection';
import { twMerge } from '@/lib/twMerge';
import {
  ActiveChallengeType,
  ChallengeIdSchema,
  challengeTypeSchema,
} from '@/schema';
import Image from 'next/image';
import { useMemo } from 'react';
import { useChallengeApplyPanel } from '../hooks/useChallengeApplyPanel';
import { parseChallengeContent } from '../utils/parseChallengeContent';
import TemplateApplyButton from '../template-guidebook/TemplateApplyButton';
import ApplyOptionCard from './apply-header/ApplyOptionCard';
import ApplyPriceCard from './apply-header/ApplyPriceCard';
import PassPromoStrip from './apply-header/PassPromoStrip';
import { getApplyAccentStyle } from './apply-header/applyAccent';
import PlanSelectCard from './apply-header/PlanSelectCard';
import VodPassOptionCard from './apply-header/VodPassOptionCard';
import ChallengeThumbnail from './thumbnail/ChallengeThumbnail';
import DetailGallery from './thumbnail/DetailGallery';
import {
  getChallengeDisplayTitle,
  resolveChallengeThumbnail,
} from './thumbnail/resolveThumbnail';
import { toDetailViewType } from '@/domain/program/challenge/etc-theme/detailViewType';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';

const {
  CAREER_START,
  PORTFOLIO,
  PERSONAL_STATEMENT_LARGE_CORP,
  EXPERIENCE_SUMMARY,
  ETC,
} = challengeTypeSchema.enum;

export const getDiscountPercent = (
  originalPrice: number,
  discountPrice: number,
): number => {
  if (originalPrice === 0) return 0;
  return Math.round((discountPrice / originalPrice) * 100);
};

const ChallengeBasicInfo = ({
  challenge,
  challengeId,
  activeChallengeList,
}: {
  challenge: ChallengeIdSchema;
  challengeId: string | undefined;
  activeChallengeList: ActiveChallengeType[] | undefined;
}) => {
  const etcPalette = useEtcPalette();
  const styles = useMemo(() => {
    switch (toDetailViewType(challenge.challengeType)) {
      case CAREER_START:
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.EDEEFE,
          },
          basicInfoStyle: {
            color: challengeColors._4D55F5,
          },
        };
      case PORTFOLIO:
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.FFF4DB,
          },
          basicInfoStyle: {
            color: challengeColors._4A76FF,
          },
        };
      case PERSONAL_STATEMENT_LARGE_CORP:
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.E6F9DE,
          },
          basicInfoStyle: {
            color: challengeColors._32B750,
          },
        };
      case EXPERIENCE_SUMMARY:
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.FFF6F4,
          },
          basicInfoStyle: {
            color: challengeColors.F26646,
          },
        };
      case ETC:
        if (etcPalette)
          return {
            thumbnailStyle: { backgroundColor: etcPalette.light },
            basicInfoStyle: { color: etcPalette.primary },
          };
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.FFF6F4,
          },
          basicInfoStyle: {
            color: challengeColors.F26646,
          },
        };
      default:
        return {
          thumbnailStyle: {
            backgroundColor: challengeColors.EEFAFF,
          },
          basicInfoStyle: {
            color: challengeColors._14BCFF,
          },
        };
    }
  }, [challenge.challengeType, etcPalette]);

  const scrollDirection = useScrollDirection();
  const {
    openApply,
    guidebook,
    showTemplate,
    setTemplateMode,
    setSheetPlan,
    targetOptions,
    startDateOptions,
    applyState,
    passHref,
    passPrice,
    openPrivilege,
    priceSummary,
    planOptions,
    selectedPlan,
    selectedPlanPassPrice,
    vodPass,
  } = useChallengeApplyPanel({ challenge, challengeId, activeChallengeList });
  // 어드민에서 올린 썸네일이 있으면 기본 썸네일을 쓰지 않는다
  const defaultThumbnail =
    challenge.thumbnail || challenge.desktopThumbnail
      ? null
      : resolveChallengeThumbnail(
          challenge.title ?? '',
          challenge.challengeType,
        );
  const galleryImages = useMemo(
    () => parseChallengeContent(challenge.desc)?.galleryImages ?? [],
    [challenge.desc],
  );

  return (
    <div
      className="flex w-full flex-col"
      style={getApplyAccentStyle(challenge.challengeType, etcPalette)}
    >
      {passHref && (
        <PassPromoStrip
          passHref={passHref}
          membershipId={
            (openPrivilege?.openCount ?? 0) === 1
              ? (openPrivilege?.membershipId ?? null)
              : null
          }
        />
      )}

      {/*
       * 스마트스토어형 상단. 데스크톱은 왼쪽 이미지·제목을 고정하고 오른쪽 옵션·가격이 스크롤을 따라 움직인다.
       * 헤더가 위로 스크롤할 때만 다시 나타나므로 고정 위치도 그에 맞춘다.
       */}
      <div className="mt-6 flex flex-col gap-6 md:mt-10 lg:grid lg:grid-cols-[1fr_1px_1fr] lg:items-start lg:gap-10 lg:px-8">
        <div
          className={twMerge(
            'flex min-w-0 flex-col transition-[top] lg:sticky',
            scrollDirection === 'UP'
              ? 'duration-300 lg:top-[179px]'
              : 'duration-200 lg:top-6',
          )}
        >
          <DetailGallery
            challengeType={challenge.challengeType}
            style={styles.thumbnailStyle}
            extraImages={galleryImages}
            imageSrc={
              defaultThumbnail?.src ??
              (challenge.thumbnail || challenge.desktopThumbnail)
            }
            main={
              <div className="relative h-full w-full">
                {/* 어드민에서 올린 썸네일 우선. 없을 때만 유형별 기본 썸네일 */}
                {defaultThumbnail ? (
                  <ChallengeThumbnail
                    challengeType={challenge.challengeType}
                    title={challenge.title ?? ''}
                  />
                ) : (
                  (challenge.thumbnail || challenge.desktopThumbnail) && (
                    <Image
                      className="object-contain"
                      src={
                        (challenge.thumbnail ||
                          challenge.desktopThumbnail) as string
                      }
                      alt={`${challenge.title} 썸네일`}
                      fill={true}
                      sizes="(min-width: 1024px) 550px, 100vw"
                      priority
                    />
                  )
                )}
              </div>
            }
          />
        </div>

        {/* 이미지와 신청 영역 사이 구분선 */}
        <div
          aria-hidden
          className="hidden w-px self-stretch bg-neutral-85 lg:block"
        />

        <div className="flex min-w-0 flex-col gap-3 md:gap-4">
          <div className="flex flex-col gap-3">
            {/* 제목·한 줄 소개는 "나에게 맞는 프로그램 선택하기" 자리에 둔다 */}
            <div className="flex flex-col gap-1.5 md:gap-2">
              <h1 className="text-medium22 font-bold text-neutral-0 md:text-xlarge28">
                {getChallengeDisplayTitle(challenge.title ?? '')}
              </h1>
              {challenge.shortDesc && (
                <p className="text-xsmall14 text-neutral-30 md:text-xsmall16">
                  {challenge.shortDesc}
                </p>
              )}
            </div>
            <ApplyOptionCard
              showModeSelect={guidebook !== null}
              mode={showTemplate ? 'TEMPLATE' : 'LIVE'}
              onChangeMode={(mode) => setTemplateMode(mode === 'TEMPLATE')}
              targetOptions={targetOptions}
              startDateOptions={startDateOptions}
            />
          </div>
          {/* 1024px 까지는 옵션 선택·신청을 하단 플로팅 바(시트)로만 한다 */}
          <div className="hidden min-[1025px]:block">
            {showTemplate && guidebook ? (
              <div className="flex flex-col gap-4">
                {vodPass && <VodPassOptionCard vodPass={vodPass} />}
                <ApplyPriceCard
                  price={priceSummary}
                  applyButton={
                    <TemplateApplyButton
                      guidebookId={guidebook.id}
                      title={guidebook.title}
                      vodPassSelection={vodPass ?? undefined}
                    />
                  }
                  passHref={passHref}
                  passPrice={passPrice}
                  membershipId={
                    (openPrivilege?.openCount ?? 0) === 1
                      ? (openPrivilege?.membershipId ?? null)
                      : null
                  }
                />
              </div>
            ) : (
              // 챌린지 시작일까지 고른 뒤 플랜을 고른다. 시작일은 지금 보는 기수가 기본으로 골라져 있다
              startDateOptions.some((option) => option.selected) && (
                <PlanSelectCard
                  options={planOptions}
                  selectedPlan={selectedPlan}
                  onSelect={setSheetPlan}
                  applyState={applyState}
                  onApply={(plan) => openApply(plan)}
                  passHref={passHref}
                  passPrice={selectedPlanPassPrice}
                  priceSummary={priceSummary}
                  vodPass={vodPass}
                />
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChallengeBasicInfo;
