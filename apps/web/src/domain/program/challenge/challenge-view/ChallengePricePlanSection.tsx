import { challengeColors } from '@/domain/program/challenge/challengeColors';
import {
  ChallengePriceInfo,
  ChallengeType,
  challengeTypeSchema,
} from '@/schema';
import getChallengeOptionPriceInfo from '@/utils/getChallengeOptionPriceInfo';

import SectionHeader from '@/common/header/SectionHeader';
import SectionMainHeader from '@/common/header/SectionMainHeader';
import SectionSubHeader from '@/common/header/SectionSubHeader';
import PriceSummary from '@/common/price/PriceSummary';
import { twMerge } from '@/lib/twMerge';
import FeedbackMentoringLink from '../ui/FeedbackMentoringLink';
import { CSSProperties, memo, useMemo } from 'react';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';

const {
  PORTFOLIO,
  CAREER_START,
  PERSONAL_STATEMENT_LARGE_CORP,
  EXPERIENCE_SUMMARY,
  ETC,
} = challengeTypeSchema.enum;

interface CardProps {
  title: string;
  description: string;
  originalPrice: number;
  discountAmount: number;
  paragraphStyle?: CSSProperties;
}

const PricePlanCard = memo(function PricePlanCard({
  title,
  description,
  originalPrice,
  discountAmount,
  paragraphStyle,
}: CardProps) {
  return (
    <div className="w-72 rounded-sm bg-white px-5 py-7 text-left text-neutral-0 md:flex-1 min-[1025px]:w-auto min-[1025px]:min-w-0 min-[1025px]:px-3">
      <h4 className="mb-6 text-xsmall16 font-bold md:text-small20">{title}</h4>
      <p
        style={paragraphStyle}
        className="mb-[52px] min-h-28 whitespace-pre-line break-keep rounded-xxs bg-[#F1F4FF] px-3 py-5 text-xsmall14 font-medium md:text-small18 min-[1025px]:text-xsmall14"
      >
        {description}
      </p>
      <PriceSummary
        originalPrice={originalPrice}
        discountPrice={discountAmount}
      />
    </div>
  );
});

interface Props {
  challengeType: ChallengeType;
  priceInfoList: ChallengePriceInfo[];
}

function ChallengePricePlanSection({ challengeType, priceInfoList }: Props) {
  const etcPalette = useEtcPalette();
  const styles = useMemo(() => {
    // 기타는 포인트 컬러를 지정했을 때만 그 색을 쓰고, 아니면 기존처럼 default 를 따른다
    if (challengeType === ETC && etcPalette)
      return {
        primaryColor: etcPalette.primary,
        primaryLightColor: etcPalette.light,
      };
    switch (challengeType) {
      case CAREER_START:
        return {
          primaryColor: challengeColors._4D55F5,
          primaryLightColor: challengeColors.F3F4FF,
        };
      case PORTFOLIO:
        return {
          primaryColor: challengeColors._4A76FF,
          primaryLightColor: challengeColors.F0F4FF,
        };
      case PERSONAL_STATEMENT_LARGE_CORP:
        return {
          primaryColor: challengeColors._14BCFF,
          primaryLightColor: challengeColors.EEFAFF,
        };
      case EXPERIENCE_SUMMARY:
        return {
          primaryColor: challengeColors.F26646,
          primaryLightColor: challengeColors.FFF6F4,
        };
      // 자소서
      default:
        return {
          primaryColor: challengeColors._14BCFF,
          primaryLightColor: challengeColors.EEFAFF,
        };
    }
  }, [challengeType, etcPalette]);

  const paragraphStyle = { backgroundColor: styles.primaryLightColor };
  const subHeaderStyle = { color: styles.primaryColor };

  const basicePriceInfo = priceInfoList.find(
    (item) => item.challengePricePlanType === 'BASIC',
  );
  const standardPriceInfo = priceInfoList.find(
    (item) => item.challengePricePlanType === 'STANDARD',
  );
  const premiumPriceInfo = priceInfoList.find(
    (item) => item.challengePricePlanType === 'PREMIUM',
  );
  const lightPriceInfo = priceInfoList.find(
    (item) => item.challengePricePlanType === 'LIGHT',
  );

  // 베이직 카드는 항상 나온다
  const planCount =
    1 +
    [lightPriceInfo, standardPriceInfo, premiumPriceInfo].filter(Boolean)
      .length;

  const {
    basicRegularPrice,
    basicDiscountAmount,
    standardRegularPrice,
    standardDiscountAmount,
    premiumRegularPrice,
    premiumDiscountAmount,
    lightRegularPrice,
    lightDiscountAmount,
  } = getChallengeOptionPriceInfo(priceInfoList);

  return (
    <section className="w-full bg-neutral-90 px-5 pb-[8.75rem] pt-[6.25rem] text-center lg:px-0 min-[1025px]:px-8">
      <SectionHeader className="mb-6 md:mb-14">가격 플랜</SectionHeader>
      <SectionSubHeader className="mb-1 md:mb-3" style={subHeaderStyle}>
        취준 비용 부담은 낮추고, 퀄리티는 높이고
      </SectionSubHeader>
      <SectionMainHeader className="mb-12">
        내게 가장 알맞은 구성을
        <br className="md:hidden" /> 선택할 수 있어요!
      </SectionMainHeader>
      {/* 좌우 슬라이드 */}
      <div className="-mx-5 overflow-x-auto px-5 md:max-w-[1000px] lg:mx-auto lg:px-0">
        <div
          className={twMerge(
            'flex min-w-fit items-center gap-3 min-[1025px]:grid min-[1025px]:min-w-0 min-[1025px]:items-stretch',
            // 신청 패널이 있는 폭에서 3열은 1280px 부터만 들어간다. 2개·4개 플랜은 2열
            planCount === 3
              ? 'min-[1025px]:grid-cols-1 xl:grid-cols-3'
              : 'min-[1025px]:grid-cols-2',
          )}
        >
          {lightPriceInfo && (
            <PricePlanCard
              paragraphStyle={paragraphStyle}
              title={lightPriceInfo.title ?? ''}
              description={lightPriceInfo.description ?? ''}
              originalPrice={lightRegularPrice}
              discountAmount={lightDiscountAmount}
            />
          )}
          <PricePlanCard
            paragraphStyle={paragraphStyle}
            title={basicePriceInfo?.title ?? ''}
            description={basicePriceInfo?.description ?? ''}
            originalPrice={basicRegularPrice}
            discountAmount={basicDiscountAmount}
          />
          {standardPriceInfo && (
            <PricePlanCard
              paragraphStyle={paragraphStyle}
              title={standardPriceInfo?.title ?? ''}
              description={standardPriceInfo?.description ?? ''}
              originalPrice={standardRegularPrice}
              discountAmount={standardDiscountAmount}
            />
          )}
          {premiumPriceInfo && (
            <PricePlanCard
              paragraphStyle={paragraphStyle}
              title={premiumPriceInfo?.title ?? ''}
              description={premiumPriceInfo?.description ?? ''}
              originalPrice={premiumRegularPrice}
              discountAmount={premiumDiscountAmount}
            />
          )}
        </div>
      </div>

      <FeedbackMentoringLink
        challengeType={challengeType}
        themeColor={styles.primaryColor}
        className="mx-auto mt-8 px-10 py-3 text-xsmall16"
      />
    </section>
  );
}

export default ChallengePricePlanSection;
