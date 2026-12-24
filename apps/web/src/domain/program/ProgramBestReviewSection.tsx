import ProgramDetailReviewItem from '@/domain/program/program-detail/review/ProgramDetailReviewItem';
import { ChallengeType, challengeTypeSchema } from '@/schema';
import { ContentReviewType } from '@/types/interface';
import { useMemo } from 'react';
import { challengeColors } from './challenge/challengeColors';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';

const {
  PORTFOLIO,
  CAREER_START,
  PERSONAL_STATEMENT_LARGE_CORP,
  EXPERIENCE_SUMMARY,
  ETC,
} = challengeTypeSchema.enum;

interface ProgramBestReviewSectionProps {
  type: 'challenge' | 'live';
  reviews?: ContentReviewType[];
  challengeType?: ChallengeType;
}

const ProgramBestReviewSection = ({
  type,
  reviews,
  challengeType,
}: ProgramBestReviewSectionProps) => {
  const etcPalette = useEtcPalette();
  const styles = useMemo(() => {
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
          primaryLightColor: challengeColors.FFF0ED,
        };
      case ETC:
        if (etcPalette)
          return {
            primaryColor: etcPalette.primary,
            primaryLightColor: etcPalette.lightStrong,
          };
        return {
          primaryColor: challengeColors.F26646,
          primaryLightColor: challengeColors.FFF0ED,
        };
      // 자소서
      default:
        return {
          primaryColor: challengeColors._14BCFF,
          primaryLightColor: challengeColors.EEFAFF,
        };
    }
  }, [challengeType, etcPalette]);

  const averageScore = useMemo(() => {
    if (!reviews) return null;
    const withScore = reviews.filter((r) => typeof r.score === 'number');
    if (withScore.length === 0) return null;
    const avg =
      withScore.reduce((sum, r) => sum + r.score!, 0) / withScore.length;
    return Math.round(avg * 10) / 10;
  }, [reviews]);

  if (!reviews || reviews.length === 0) return;

  return (
    <div className="relative w-full">
      <div className="mx-auto mb-[70px] flex w-full max-w-[1000px] flex-col gap-y-8">
        <div className="flex flex-col gap-y-6 px-5 md:items-center md:gap-y-[50px] md:px-10 lg:px-0">
          <p
            className="text-xsmall14 font-semibold text-primary md:text-small20"
            style={
              type === 'challenge' ? { color: styles.primaryColor } : undefined
            }
          >
            후기
          </p>
          <div
            className={`flex flex-col ${type === 'challenge' ? 'gap-y-1' : 'gap-y-2.5'} md:items-center md:gap-y-3`}
          >
            <p
              className={`text-xsmall14 font-semibold md:text-small18 ${type === 'challenge' ? '' : 'w-fit rounded-[10px] bg-[#FFEACC] px-2 py-1'}`}
              style={{
                color: type === 'challenge' ? styles.primaryColor : '#E98900',
              }}
            >
              {averageScore !== null
                ? `평균 만족도 점수 ${averageScore}점`
                : '참여 만족도 4.9점'}
            </p>
            <p className="whitespace-pre text-small20 font-bold text-neutral-0 md:text-center md:text-xlarge28">{`참여자들의 진심이 담긴\n100% 솔직 후기`}</p>
          </div>
        </div>
      </div>
      {/* 모바일: 가로 스크롤 */}
      <div className="custom-scrollbar mx-auto w-screen md:hidden">
        <div className="custom-scrollbar relative overflow-y-visible overflow-x-scroll pb-3">
          <div className="grid w-max auto-cols-[300px] grid-flow-col gap-3 px-[max(1.5rem,calc((100vw-1000px)/2))]">
            {reviews.slice(0, 3).map((review, index) => (
              <ProgramDetailReviewItem
                key={index}
                type={type}
                review={review}
                color={type === 'challenge' ? styles.primaryColor : '#4d55f5'}
                bgColor={
                  type === 'challenge' ? styles.primaryLightColor : '#edeefe'
                }
              />
            ))}
          </div>
        </div>
      </div>
      {/* 데스크탑: 3개 고정. 챌린지는 1025px 이상에서 신청 패널 때문에 본문이 좁아 세로로 쌓는다 */}
      <div
        className={`mx-auto hidden w-full max-w-[1160px] gap-3 px-10 md:flex lg:px-0 ${type === 'challenge' ? 'min-[1025px]:flex-col min-[1025px]:px-8' : ''}`}
      >
        {reviews.slice(0, 3).map((review, index) => (
          <ProgramDetailReviewItem
            key={index}
            type={type}
            review={review}
            color={type === 'challenge' ? styles.primaryColor : '#4d55f5'}
            bgColor={
              type === 'challenge' ? styles.primaryLightColor : '#edeefe'
            }
            stacked={type === 'challenge'}
          />
        ))}
      </div>
    </div>
  );
};

export default ProgramBestReviewSection;
