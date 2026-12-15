import FaqDropdown from '@/common/dropdown/FaqDropdown';
import Heading2 from '@/common/header/Heading2';
import FaqChat from '@/domain/faq/FaqChat';
import { challengeColors } from '@/domain/program/challenge/challengeColors';
import SuperTitle from '@/domain/program/program-detail/SuperTitle';
import { twMerge } from '@/lib/twMerge';
import { ChallengeType, challengeTypeSchema, faqSchemaType } from '@/schema';
import { CSSProperties, ReactNode, useMemo, useState } from 'react';
import { PROGRAM_FAQ_ID } from '../../ProgramDetailNavigation';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';

const superTitle = '자주 묻는 질문';
const title = '궁금한 점이 있으신가요?';

const CATEGORY_ORDER = ['진행 방식', '신청/환불', '페이백'];
const LAST_CATEGORY = '기타';

const { PORTFOLIO, CAREER_START, ETC, EXPERIENCE_SUMMARY, HR, PM } =
  challengeTypeSchema.enum;

interface ChallengeFaqProps {
  faqData?: faqSchemaType;
  challengeType: ChallengeType;
  headerColorOverride?: string;
}

function ChallengeFaq({
  faqData,
  challengeType,
  headerColorOverride,
}: ChallengeFaqProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const faqList = faqData?.faqList;
  const categoryList = useMemo(() => {
    const weight = (cat: string) => {
      if (cat === LAST_CATEGORY) return Infinity;
      const i = CATEGORY_ORDER.indexOf(cat);
      return i === -1 ? CATEGORY_ORDER.length : i;
    };
    return [
      ...new Set(
        (faqList ?? []).map((faq) => faq.category ?? '').filter(Boolean),
      ),
    ].sort((a, b) => weight(a) - weight(b));
  }, [faqList]);

  const etcPalette = useEtcPalette();
  const styles = useMemo(() => {
    switch (challengeType) {
      case CAREER_START:
        return {
          primaryColor: challengeColors._4D55F5,
          primaryLightColor: challengeColors.F3F4FF,
          borderColor: challengeColors.B8BBFB,
        };
      case PORTFOLIO:
        return {
          primaryColor: challengeColors._4A76FF,
          primaryLightColor: challengeColors.F0F4FF,
          borderColor: challengeColors.ADC3FF,
        };
      case HR:
        return {
          primaryColor: challengeColors.FF5E00,
          primaryLightColor: challengeColors.FEEEE5,
          borderColor: challengeColors.FF5E00,
        };
      case EXPERIENCE_SUMMARY:
        return {
          primaryColor: challengeColors.F26646,
          primaryLightColor: challengeColors.FFF6F4,
          borderColor: challengeColors.FFC8BC,
        };
      case PM:
        return {
          primaryColor: challengeColors._1BC47D,
          primaryLightColor: challengeColors.E8F9F2,
          borderColor: challengeColors._1BC47D,
        };
      case ETC:
        if (etcPalette)
          return {
            primaryColor: etcPalette.primary,
            primaryLightColor: etcPalette.light,
            borderColor: etcPalette.border,
          };
        return {
          primaryColor: challengeColors.F26646,
          primaryLightColor: challengeColors.FFF6F4,
          borderColor: challengeColors.FFC8BC,
        };
      // 자소서, 대기업, 마케팅
      default:
        return {
          primaryColor: challengeColors._14BCFF,
          primaryLightColor: challengeColors.EEFAFF,
          borderColor: challengeColors.A8E6FF,
        };
    }
  }, [challengeType, etcPalette]);

  const headerColor = headerColorOverride ?? styles.primaryColor;

  if (!faqList) return <></>;

  return (
    <section
      id={PROGRAM_FAQ_ID}
      className="challenge_faq flex w-full max-w-[1000px] flex-col px-5 py-20 pt-20 md:items-center md:px-10 md:py-40 lg:px-0 min-[1025px]:px-8"
    >
      <SuperTitle
        className="mb-6 text-neutral-45 md:mb-12"
        style={{ color: headerColor }}
      >
        FAQ
      </SuperTitle>
      <SuperTitle className="mb-3" style={{ color: styles.primaryColor }}>
        {superTitle}
      </SuperTitle>
      <Heading2 className="mb-10 md:mb-20">{title}</Heading2>

      {/* 카테고리 */}
      <div className="mb-8 flex w-full max-w-[800px] flex-wrap items-center justify-center gap-x-2 gap-y-2 md:mb-14 md:gap-x-2.5">
        {categoryList?.map((category, index) => (
          <FaqCategory
            key={category}
            selected={selectedIndex === index}
            onClick={() => setSelectedIndex(index)}
            selectedStyle={{
              borderColor: styles.borderColor,
              backgroundColor: styles.primaryLightColor,
              color: styles.primaryColor,
            }}
          >
            {category}
          </FaqCategory>
        ))}
      </div>

      <div className="mb-10 flex flex-col gap-3 md:mb-24 md:w-full md:max-w-[800px]">
        {faqList?.map((faq) => {
          if (faq.category === categoryList[selectedIndex])
            return <FaqDropdown key={faq.id} faq={faq} />;
        })}
      </div>
      <FaqChat />
    </section>
  );
}

function FaqCategory({
  children,
  selected,
  onClick,
  selectedStyle,
}: {
  children?: ReactNode;
  selected: boolean;
  onClick?: () => void;
  selectedStyle?: CSSProperties;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={twMerge(
        'cursor-pointer whitespace-nowrap rounded-full border border-neutral-80 bg-white px-4 py-2 text-center text-xsmall14 font-semibold text-neutral-45 transition-colors hover:border-neutral-60 md:px-5 md:py-2.5 md:text-xsmall16',
      )}
      style={selected ? selectedStyle : undefined}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export default ChallengeFaq;
