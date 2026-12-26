'use client';

import { useMediaQuery } from '@mui/material';
import { useEffect, useState } from 'react';

import channelService from '@/ChannelService';
import { twMerge } from '@/lib/twMerge';
import { usePathname } from 'next/navigation';

type ChannelTalkBtnProps = React.ComponentProps<'button'>;

const programDetailPathRegex = /^\/program\/(live|challenge|vod)\/\d+/; // 프로그램 상세페이지
const challengeDetailPathRegex = /^\/program\/challenge\/\d+/; // 챌린지 상세 (1025px 이상에서 오른쪽에 신청 패널이 있다)
const libraryDetailPathRegex = /^\/library\/\d+/; // 라이브러리 상세페이지
const challengeDashboardPathRegex = /^\/challenge\/\d+\/\d+/; // 챌린지 대시보드 (전용 문의 버튼을 쓴다)
const allInOnePassPaymentInputPathRegex =
  /^\/all-in-one-pass\/\d+\/payment-input/; // 올인원패스 결제정보 입력
const ChannelTalkBtn = (props: ChannelTalkBtnProps) => {
  const pathname = usePathname() ?? '';
  const isUpTo991 = useMediaQuery('(max-width: 991px)');
  const isUpTo1280 = useMediaQuery('(max-width: 1280px)');

  const [isHidden, setIsHidden] = useState(false);
  const [alert, setAlert] = useState(0);

  useEffect(() => {
    if (!window.ChannelIO) {
      channelService.loadScript();
      channelService.boot({
        pluginKey: '3acfb692-c643-456f-86e8-dd64da454947',
        customLauncherSelector: '#custom-channel-button',
        hideChannelButtonOnBoot: true,
      });
    }

    // 버튼 표시/숨김
    channelService.onShowMessenger(() => setIsHidden(true));
    channelService.onHideMessenger(() => setIsHidden(false));
    // 채팅 알림 이벤트 설정
    channelService.onBadgeChanged((unread, alert) => {
      setAlert(alert);
    });
  }, []);

  /** 특정 페이지에서 버튼 숨김 */
  useEffect(() => {
    // 결제 페이지
    if (pathname.endsWith('payment')) setIsHidden(true);
  }, [pathname]);

  const isB2BPage = pathname.startsWith('/b2b');
  const isFeedbackMentoringPage = pathname.startsWith(
    '/challenge/feedback-mentoring',
  );
  const isChallengeDetail = challengeDetailPathRegex.test(pathname);
  const isChallengeDashboard = challengeDashboardPathRegex.test(pathname);
  const hiddenByPathname =
    isB2BPage || isFeedbackMentoringPage || isChallengeDashboard;

  return (
    <button
      id="custom-channel-button"
      aria-label={isChallengeDetail ? '문의하기' : undefined}
      className={twMerge(
        'fixed right-4 z-30 flex w-32 items-center rounded-full bg-neutral-100 shadow-05 md:right-6 md:w-36',
        programDetailPathRegex.test(pathname) ||
          libraryDetailPathRegex.test(pathname) ||
          (pathname.startsWith('/report') && isUpTo1280) ||
          pathname.startsWith('/report/landing') ||
          (pathname.startsWith('/payment-input') && isUpTo991) ||
          (allInOnePassPaymentInputPathRegex.test(pathname) && isUpTo991) ||
          (pathname.startsWith('/plan-upgrade') && isUpTo991)
          ? 'bottom-32'
          : 'bottom-20',
        // 신청 패널과 겹치지 않게 왼쪽 아래에 아이콘만 둔다. 패널 밖 여백에 버튼이 다 들어가는 폭부터 원래 자리
        isChallengeDetail &&
          'min-[1025px]:left-2 min-[1025px]:right-auto min-[1025px]:w-14 min-[1536px]:left-auto min-[1536px]:right-6 min-[1536px]:w-36',
        (isHidden || hiddenByPathname) && 'hidden',
        props.className,
      )}
      onClick={() => channelService.showMessenger()}
    >
      <div
        className={twMerge(
          'flex flex-1 items-center justify-center pl-2 text-xsmall14 font-semibold md:text-xsmall16',
          isChallengeDetail && 'min-[1025px]:hidden min-[1536px]:flex',
        )}
      >
        문의하기
      </div>
      <div className="flex h-12 w-12 translate-x-px items-center justify-center rounded-full bg-primary sm:h-14 sm:w-14">
        <img
          className="h-7 w-7 sm:h-8 sm:w-8"
          src="/icons/channel.svg"
          alt="렛츠커리어 채널톡 로고"
        />
      </div>
      {/* 안 읽은 알람 표시 */}
      {alert > 0 && (
        <div className="text-0.75 absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-system-error text-static-100 sm:h-6 sm:w-6">
          {alert}
        </div>
      )}
    </button>
  );
};

export default ChannelTalkBtn;
