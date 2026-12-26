'use client';

import useProgramScrollDirectionStyle from '@/hooks/useProgramScrollDirectionStyle';
import { twMerge } from '@/lib/twMerge';
import { ChallengeType } from '@/schema';
import { ReactNode, useEffect, useState } from 'react';
import {
  DEFAULT_COLOR,
  getChallengeThemeColor,
} from '../utils/getChallengeThemeColor';

interface TabItem {
  id: string;
  label: string;
}

const tabs: TabItem[] = [
  { id: 'intro', label: '챌린지 소개' },
  { id: 'curriculum', label: '커리큘럼' },
  { id: 'differentiators', label: '차별점' },
  { id: 'pricing', label: '가격 플랜' },
  { id: 'reviews', label: '후기' },
];

const Tab = ({
  active = false,
  onClick,
  children,
  themeColor = DEFAULT_COLOR,
}: {
  active?: boolean;
  children?: ReactNode;
  onClick?: () => void;
  themeColor?: string;
}) => {
  return (
    <button
      type="button"
      className={twMerge(
        'w-fit translate-y-0.5 gap-2.5 text-nowrap border-b-2 px-2.5 py-4 md:w-[88px]',
        active ? 'border-b-2' : 'border-transparent text-neutral-45',
      )}
      style={
        active
          ? { borderBottomColor: themeColor, color: themeColor }
          : undefined
      }
      onClick={onClick}
    >
      {children}
    </button>
  );
};

interface Props {
  challengeType?: ChallengeType;
}

export default function ChallengeTabNavigation({ challengeType }: Props) {
  const themeColor = challengeType
    ? getChallengeThemeColor(challengeType)
    : DEFAULT_COLOR;
  const [active, setActive] = useState('intro');

  const scrollStyleClassName = useProgramScrollDirectionStyle();

  const handleClick = (tabId: string) => {
    const target = document.getElementById(tabId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
      setActive(tabId);
    }
  };

  useEffect(() => {
    const observerOptions = {
      threshold: 0.25,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, observerOptions);

    tabs.forEach((item) => {
      const target = document.getElementById(item.id);
      if (target) observer.observe(target);
    });

    return () => {
      tabs.forEach((item) => {
        const target = document.getElementById(item.id);
        if (target) observer.unobserve(target);
      });
    };
  }, []);

  return (
    <nav
      className={twMerge(
        'sticky z-20 flex w-full items-center justify-center border-b-2 border-neutral-80 bg-white px-4 text-xsmall14 font-semibold transition-all md:gap-20 md:px-0 md:text-xsmall16 min-[1025px]:max-xl:gap-8',
        scrollStyleClassName,
      )}
    >
      {tabs.map((tab) => (
        <Tab
          key={tab.id}
          active={active === tab.id}
          onClick={() => handleClick(tab.id)}
          themeColor={themeColor}
        >
          {tab.label}
        </Tab>
      ))}
    </nav>
  );
}
