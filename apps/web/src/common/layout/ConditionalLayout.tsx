'use client';

import BottomNavBarWithPathname from '@/common/layout/BottomNavBarWithPathname';
import ChannelTalkBtn from '@/common/layout/channel/ChannelTalkBtn';
import Footer from '@/common/layout/footer/Footer';
import NavBar from '@/common/layout/header/NavBar';
import { BIGFIRM_PATH } from '@/domain/bigfirm/data/links';
import { usePurchaseWindow } from '@/domain/challenge-purchase/utils/purchaseWindow';
import { STATIC_PAGE_PATH_PREFIX } from '@/domain/static-page/paths';
// [LETSCON] 행사 종료 후 아래 조건과 함께 지운다
import { LETSCON_PATH } from '@/domain/letscon/data/links';
import MentorJoinLayout, {
  isMentorJoinPath,
} from '@/domain/mentor-join/layout/MentorJoinLayout';
import { usePathname } from 'next/navigation';
import React from 'react';

/** 챌린지 구매 창이 지나는 기존 결제 화면 */
const PURCHASE_STEP_PATHS = [
  '/payment-input',
  '/payment',
  '/order/result',
  '/order/fail',
];

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

const ConditionalLayout = ({ children }: ConditionalLayoutProps) => {
  const pathname = usePathname();
  const purchaseWindow = usePurchaseWindow();
  const isLoginPage = pathname === '/login';
  const isDarkPage = pathname.startsWith('/challenge/feedback-mentoring');
  const isCurationPage = pathname.startsWith('/curation');
  // 멤버십(이벤트) 랜딩은 본 웹앱에 직접 마운트한다(MembershipLanding). 글로벌 헤더(NavBar)는
  // 그대로 쓰되, 랜딩이 자체 하단 고정 ApplyBar 를 두므로 푸터·채널톡·바텀바는 띄우지 않는다.
  const isMembershipPage = pathname.startsWith('/membership');
  // VOD 등 외부 서비스에 임베드되는 SSO 로그인 화면(LC-3208). 렛츠커리어 사이트라는 티가
  // 나면 안 되므로 NavBar·Footer·채널톡·바텀바를 전부 없앤 완전히 빈 페이지로 띄운다.
  const isSsoLoginPage = pathname === '/sso/login';
  // 올인원패스 대시보드(하위 라우트)는 모바일에서 자체 sticky 달력/목록이 화면을 채우므로
  // 하단 Footer 를 모바일(md 미만)에서만 숨긴다. 랜딩(/all-in-one-pass/{id})은 Footer 노출.
  const isAllInOnePassDashboard =
    pathname.startsWith('/all-in-one-pass') &&
    !/^\/all-in-one-pass\/[^/]+$/.test(pathname);

  // VOD 이용권 단독 구매는 링크로 바로 여는 작은 창이다. 렛츠커리어 헤더·푸터 없이 카드만 보인다.
  const isVodPassPurchasePage = pathname.startsWith('/vod-pass/purchase');

  // 가이드북 구매는 오공고 등 외부 화면이 팝업으로 여는 작은 창이다(LC-3677). VOD 구매와 같이 빈 레이아웃이다.
  const isGuidebookPurchasePage = pathname.startsWith('/guidebook/purchase/');

  // 오공고 마이페이지가 iframe 으로 넣는 구매한 가이드북 목록(LC-3677). 목록만 보이도록 빈 레이아웃이다.
  const isGuidebookListEmbedPage = pathname === '/guidebook/my';

  // 인적성 플랫폼 등이 팝업으로 여는 챌린지 구매 창의 첫 화면(LC-3800)
  const isChallengePurchasePage = pathname.startsWith('/purchase/challenge/');

  if (
    isSsoLoginPage ||
    isVodPassPurchasePage ||
    isGuidebookPurchasePage ||
    isGuidebookListEmbedPage ||
    isChallengePurchasePage
  ) {
    return <div>{children}</div>;
  }

  // 멘토 모집 랜딩·신청서·현황 조회(LC-3529)는 시안의 헤더·푸터를 쓴다. 회원에게만 렛츠커리어 헤더를 보인다.
  // 랜딩이 자체 하단 고정 바를 두므로 채널톡·바텀바는 띄우지 않는다.
  if (isMentorJoinPath(pathname)) {
    return <MentorJoinLayout>{children}</MentorJoinLayout>;
  }

  // 시즌 이벤트(구 대기업 멘토관, LC-3534)는 렛츠커리어 헤더만 쓰고 푸터는 두지 않는다(LC-3767).
  // 랜딩이 자체 하단 고정 바(문의하기 포함)를 두므로 채널톡·바텀바도 띄우지 않는다. 바만큼의 여백은 랜딩이 둔다.
  if (pathname === BIGFIRM_PATH) {
    return (
      <div>
        <NavBar />
        <div className="min-h-[31rem] w-full">{children}</div>
      </div>
    );
  }

  // [LETSCON] 렛츠콘 랜딩은 자체 플로팅 신청 바를 두므로 헤더·푸터를 쓰되 채널톡·바텀바는 띄우지 않고,
  // 푸터 아래에 그 바만큼 여백을 둔다.
  // 어드민이 올린 정적 페이지(/event/*, LC-3760)도 HTML 이 자체 하단 바를 둘 수 있어 같은 레이아웃을 쓴다
  if (
    pathname === LETSCON_PATH ||
    pathname.startsWith(STATIC_PAGE_PATH_PREFIX)
  ) {
    return (
      <div>
        <NavBar />
        <div className="min-h-[31rem] w-full">{children}</div>
        <Footer className="pb-32 md:pb-36" />
      </div>
    );
  }

  if (isMembershipPage) {
    return (
      <div>
        <NavBar />
        <div className="min-h-[31rem] w-full">{children}</div>
      </div>
    );
  }

  // 구매 창에서 온 결제 단계. 위처럼 따로 return 하면 children 이 다시 마운트돼 /order/result 가 신청을 두 번 보낸다.
  // 구매 창 여부는 첫 렌더 뒤에 정해지므로, children 자리는 그대로 두고 둘레만 뺀다.
  const isPurchaseStep =
    purchaseWindow !== null && PURCHASE_STEP_PATHS.includes(pathname);

  return (
    <div>
      {!isPurchaseStep && (
        <NavBar isLoginPage={isLoginPage} disableFixed={isCurationPage} />
      )}
      <div className="min-h-[31rem] w-full">{children}</div>
      {!isPurchaseStep &&
        !isLoginPage &&
        !isDarkPage &&
        !isCurationPage &&
        (isAllInOnePassDashboard ? (
          <div className="hidden md:block">
            <Footer />
          </div>
        ) : (
          <Footer />
        ))}
      {!isPurchaseStep && !isLoginPage && !isCurationPage && <ChannelTalkBtn />}
      {!isPurchaseStep && !isLoginPage && !isCurationPage && (
        <BottomNavBarWithPathname />
      )}
    </div>
  );
};

export default ConditionalLayout;
