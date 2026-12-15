import {
  useGetUserAdmin,
  useIsMentorQuery,
  useUserQuery,
} from '@/api/user/user';
import { buildCrossAppUrl } from '@/common/utils/crossAppUrl';
import { twMerge } from '@/lib/twMerge';
import useAuthStore from '@/store/useAuthStore';
import { logoutAndRefreshPage } from '@/utils/auth';
import { usePathname, useRouter } from 'next/navigation';
import GlobalNavItem from './GlobalNavItem';
import { useHeaderSearchStore } from './HeaderSearchWatcher';
import LoginLink from './LoginLink';
import LogoLink from './LogoLink';
import MembershipNavLabel from './MembershipNavLabel';
import ServiceToggle from './ServiceToggle';
import SignUpLink from './SignUpLink';
import { SubNavItemProps } from './SubNavItem';

import type { MembershipNavEntry } from './useMembershipNavEntry';

interface Props {
  loginRedirect: string;
  toggleMenu: () => void;
  isLoginPage?: boolean;
  membershipNav: MembershipNavEntry;
}

function GlobalNavTopBar({
  loginRedirect,
  toggleMenu,
  isLoginPage,
  membershipNav,
}: Props) {
  const router = useRouter();
  const pathname = usePathname(); // for nextjs pathname change detect
  const programType = useHeaderSearchStore((state) => state.type);

  const { isLoggedIn } = useAuthStore();
  const { data: isAdmin } = useGetUserAdmin({
    enabled: isLoggedIn,
    retry: 1,
  });
  const { data: isMentor } = useIsMentorQuery({
    enabled: isLoggedIn,
    retry: 1,
  });
  const { data: user } = useUserQuery({ enabled: isLoggedIn, retry: 1 });

  // 멘토 마이페이지: env 가 있을 때만 노출. 분리 도메인 운영 전엔 메뉴 자체를 숨김.
  const mentorUrl = process.env.NEXT_PUBLIC_MENTOR_URL;
  const userSubNavList: SubNavItemProps[] = [
    {
      children: '마이페이지',
      href: '/mypage/career/board',
    },
    ...(isMentor && mentorUrl
      ? [
          {
            children: '멘토 마이페이지',
            href: buildCrossAppUrl(mentorUrl, '/mentor'),
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            children: '관리자페이지',
            href: buildCrossAppUrl(process.env.NEXT_PUBLIC_ADMIN_URL, '/admin'),
          },
        ]
      : []),
    {
      children: '로그아웃',
      onClick: logoutAndRefreshPage,
    },
  ];
  return (
    <nav className="mw-1180 flex h-11 items-center justify-between lg:h-full lg:py-4">
      <div className="flex h-full items-center">
        {/* 로고 */}
        <LogoLink className="mr-3 lg:mr-8" />
        {/* 오늘의 공고로 오가는 토글. 데스크톱은 `NavBar` 맨 위 띠가 맡는다. */}
        <div className="lg:hidden">
          <ServiceToggle size="mobile" />
        </div>
        {/* 네비 메뉴 */}
        <GlobalNavItem
          className={twMerge(
            'mr-6 hidden h-9 items-center border-b-[1.5px] border-transparent lg:flex',
            pathname === '/' && 'border-neutral-0',
          )}
          href="/"
        >
          홈
        </GlobalNavItem>
        {/* 올인원패스 진입 메뉴(데스크톱 상단바). 문구·링크는 membershipNav 가 정한다
            — 판매 중인 패스가 있으면 그 패스 랜딩으로, 없으면 프로그램 목록(올인원패스 필터)으로. */}
        {/* SEPARATE: 어드민이 고른 패스마다 최상위 메뉴 하나씩. 밑줄은 각 랜딩 경로 기준 */}
        {membershipNav.displayMode === 'SEPARATE' && membershipNav.items ? (
          membershipNav.items.map((item) => (
            <GlobalNavItem
              key={item.href}
              className={twMerge(
                'mr-6 hidden h-9 items-center border-b-[1.5px] border-transparent lg:flex',
                pathname.startsWith(item.href) && 'border-neutral-0',
              )}
              href={item.href}
              isNew
            >
              <MembershipNavLabel
                className="max-w-[200px] xl:max-w-none"
                title={item.title}
              />
            </GlobalNavItem>
          ))
        ) : (
          <GlobalNavItem
            className={twMerge(
              'mr-6 hidden h-9 items-center border-b-[1.5px] border-transparent lg:flex',
              // 열린 패스가 없을 때의 대체 링크(/program)는 전체 프로그램 목록과 겹친다.
              // 챌린지 상세 같은 /program 아래 모든 페이지에 밑줄이 붙지 않게 패스 필터일 때만 켠다
              (membershipNav.isOpen
                ? pathname.startsWith(membershipNav.activePath)
                : pathname === '/program' && programType === 'MEMBERSHIP') &&
                'border-neutral-0',
            )}
            href={membershipNav.href}
            isNew
            // DROPDOWN 으로 패스를 2개 이상 골랐으면 무료 세미나/자료집처럼 hover 드롭다운으로 연다.
            // 패스 제목은 한 줄로 두고, 드롭다운 폭을 가장 긴 제목에 맞춘다
            subNavList={membershipNav.items?.map((item) => ({
              children: item.title,
              href: item.href,
              className: 'w-auto min-w-[184px]',
            }))}
            showDropdownIcon={!!membershipNav.items}
          >
            <MembershipNavLabel
              className="max-w-[200px] xl:max-w-none"
              title={membershipNav.title}
            />
          </GlobalNavItem>
        )}
        {/* 메뉴 정리: 멤버십 출시 메뉴 추가로 상단바가 혼잡해 잠시 숨김 (모바일 드로어에는 유지) */}
        {/* <GlobalNavItem
          className={twMerge(
            'mr-6 hidden h-9 items-center border-b-[1.5px] border-transparent lg:flex',
            pathname === '/about' && 'border-neutral-0',
          )}
          href="/about"
        >
          렛츠커리어 스토리
        </GlobalNavItem> */}
        <GlobalNavItem
          className={twMerge(
            'mr-6 hidden h-9 items-center border-b-[1.5px] border-transparent lg:flex',
            pathname.startsWith('/mentor-join') && 'border-neutral-0',
          )}
          href="/mentor-join"
        >
          멘토 신청
        </GlobalNavItem>
        <GlobalNavItem
          className={twMerge(
            'hidden items-center justify-center gap-1 border-b-[1.5px] border-transparent lg:flex',
            pathname.startsWith('/community') && 'border-neutral-0',
          )}
          href="/community"
        >
          커뮤니티
          <span className="hidden h-auto items-center text-xxsmall12 font-normal xl:flex">
            +현직자 멘토 참여중
          </span>
        </GlobalNavItem>
      </div>

      <div className="flex items-center justify-center gap-1">
        {/* 슈퍼인턴 프로모션 영역 */}
        {/* <Promotion /> */}
        {isLoggedIn ? (
          <GlobalNavItem
            className="hidden cursor-pointer items-center lg:flex"
            subNavList={userSubNavList}
            showDropdownIcon={false}
            align="right"
          >
            <div className="flex items-center gap-2">
              <span className="pl-2 text-xsmall16 font-medium text-neutral-0">
                {user?.name} 님
              </span>
              <img
                src="/icons/user-user-circle-black.svg"
                alt=""
                aria-hidden="true"
                className="h-6 w-6"
              />
            </div>
          </GlobalNavItem>
        ) : (
          <div className="-mr-3 hidden items-center whitespace-nowrap lg:flex">
            {/* 로그인 */}
            <LoginLink redirect={loginRedirect} />
            <SignUpLink />
          </div>
        )}
        {isLoginPage ? (
          <i
            className="cursor-pointer lg:hidden"
            aria-label="홈으로 이동"
            onClick={() => router.push('/')}
          >
            <img
              className="h-6 w-6"
              src="/icons/Close_SM.svg"
              alt="닫기 아이콘"
            />
          </i>
        ) : (
          <i
            className="cursor-pointer lg:hidden"
            aria-label="메뉴 열기"
            onClick={toggleMenu}
          >
            <img
              className="h-6 w-6"
              src="/icons/hamburger-md-black.svg"
              alt="네비게이션 아이콘"
            />
          </i>
        )}
      </div>
    </nav>
  );
}

export default GlobalNavTopBar;
