'use client';

import useProgramScrollDirectionStyle from '@/hooks/useProgramScrollDirectionStyle';
import useSectionAnchorNav from '@/hooks/useSectionAnchorNav';
import { twMerge } from '@/lib/twMerge';
import { ChallengeType, challengeTypeSchema } from '@/schema';
import { ProgramType } from '@/types/common';
import { useMemo } from 'react';
import { challengeColors } from './challenge/challengeColors';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';

const { CAREER_START, PORTFOLIO, EXPERIENCE_SUMMARY, ETC } =
  challengeTypeSchema.enum;

export interface NavItem {
  title: string;
  to: string;
}

interface ProgramDetailNavigationProps {
  programType: ProgramType;
  className?: string;
  isReady?: boolean;
  challengeType?: ChallengeType;
}

// TODO: GA에 맞게 수정해야 함.

export const PROGRAM_INTRO_ID = 'challenge-program-intro';
export const PROGRAM_CURRICULUM_ID = 'challenge-curriculum';
export const CHALLENGE_DIFFERENT_ID = 'challenge-different';
export const PROGRAM_REVIEW_ID = 'challenge-review';
export const PROGRAM_FAQ_ID = 'challenge-faq';

export const LIVE_MENTOR_INTRO_ID = 'live-mentor-intro';
export const LIVE_PROGRAM_INTRO_ID = 'live-program-intro';
export const LIVE_CURRICULUM_ID = 'live-curriculum';
export const LIVE_REVIEW_ID = 'live-review';
export const LIVE_FAQ_ID = 'live-faq';

export const challengeNavigateItems: NavItem[] = [
  { title: '프로그램 소개', to: PROGRAM_INTRO_ID },
  { title: '커리큘럼', to: PROGRAM_CURRICULUM_ID },
  { title: '차별점', to: CHALLENGE_DIFFERENT_ID },
  { title: '후기', to: PROGRAM_REVIEW_ID },
  { title: 'FAQ', to: PROGRAM_FAQ_ID },
];

export const liveNavigateItems: NavItem[] = [
  { title: '멘토 소개', to: LIVE_MENTOR_INTRO_ID },
  { title: '클래스 소개', to: LIVE_PROGRAM_INTRO_ID },
  { title: '커리큘럼', to: LIVE_CURRICULUM_ID },
  { title: '후기', to: LIVE_REVIEW_ID },
  { title: 'FAQ', to: LIVE_FAQ_ID },
];

const ProgramDetailNavigation = ({
  programType,
  className,
  isReady,
  challengeType,
}: ProgramDetailNavigationProps) => {
  const isLive = programType === 'live';
  const navItems = isLive ? liveNavigateItems : challengeNavigateItems;

  const { active: activeSection, scrollTo: handleScroll } = useSectionAnchorNav(
    navItems.map((navItem) => navItem.to),
    isReady,
  );

  const scrollStyleClassName = useProgramScrollDirectionStyle();

  const etcPalette = useEtcPalette();
  const primaryColor = useMemo(() => {
    switch (challengeType) {
      case CAREER_START:
        return challengeColors._4D55F5;
      case PORTFOLIO:
        return challengeColors._4A76FF;
      case EXPERIENCE_SUMMARY:
        return challengeColors.F26646;
      case ETC:
        if (etcPalette) return etcPalette.primary;
        return challengeColors.F26646;
      default:
        return challengeColors._14BCFF;
    }
  }, [challengeType, etcPalette]);

  return (
    <nav
      className={twMerge(
        'sticky z-20 flex w-full justify-center gap-x-1 border-b-2 border-neutral-80 bg-white px-6 transition-all md:gap-x-[100px]',
        programType === 'challenge' && 'challenge_navigation',
        programType === 'live' && 'live_navigation',
        scrollStyleClassName,
        className,
      )}
    >
      <div className="flex w-full max-w-[1000px] items-center justify-between">
        {navItems.map((navItem) => (
          <button
            key={navItem.title}
            className={`border-b-[2.4px] px-1.5 py-4 text-[10px] font-semibold xs:text-xsmall16 md:min-w-[100px]`}
            style={{
              borderBottomColor:
                navItem.to === activeSection
                  ? isLive
                    ? '#4d55f5'
                    : primaryColor
                  : 'transparent',
              color:
                navItem.to === activeSection
                  ? isLive
                    ? '#4d55f5'
                    : primaryColor
                  : '#989ba2',
            }}
            onClick={() => handleScroll(navItem.to)}
          >
            {navItem.title}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default ProgramDetailNavigation;
