'use client';

import { useGetUserAdmin, useIsMentorQuery } from '@/api/user/user';
import useActiveLink from '@/hooks/useActiveLink';
// [레거시 · 삭제 예정] 서류 피드백 REPORT 메뉴 전용 훅.
// 1:1 라이브 멘토링 상품이 이 흐름을 대체하므로 삭제 대상.
// 지금은 메뉴 노출만 차단(주석 처리)한 상태이며, 복원이 아니라 '삭제 대기'다.
// TODO(1:1 라이브 멘토링): 아래 서류 피드백 REPORT 메뉴 블록들과 함께 이 import도 제거할 것.
// import useActiveReportNav from '@/hooks/useActiveReportNav';
import { useControlScroll } from '@/hooks/useControlScroll';
import useProgramCategoryNav from '@/hooks/useProgramCategoryNav';
import useScrollDirection from '@/hooks/useScrollDirection';
import { useStaticPageScrollDirection } from '@/domain/static-page/staticPageScroll';
import { twMerge } from '@/lib/twMerge';
import useAuthStore from '@/store/useAuthStore';
import { buildCrossAppUrl } from '@/common/utils/crossAppUrl';
import { useMediaQuery } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, Suspense, useState } from 'react';
import 'swiper/css';
import 'swiper/css/free-mode';
import { FreeMode } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import ExternalNavList from './ExternalNavList';
import GlobalNavItem from './GlobalNavItem';
import GlobalNavTopBar from './GlobalNavTopBar';
import HeaderSearchWatcher, {
  useHeaderSearchStore,
} from './HeaderSearchWatcher';
import MembershipNavLabel from './MembershipNavLabel';
import { useMembershipNavEntry } from './useMembershipNavEntry';
import NavOverlay from './NavOverlay';
import ServiceToggle from './ServiceToggle';
import SideNavContainer from './SideNavContainer';
import SideNavItem from './SideNavItem';
import { useJourneyGroups } from '@/domain/career-journey/useJourneyGroups';
import { useJourneyHrefMap } from '@/domain/career-journey/useJourneyHref';
import Spacer from './Spacer';
import {
  SHOW_LIVE_MENTORING_HEADER_NAV,
  SHOW_LIVE_MENTORING_NAV,
} from '@/domain/live-mentoring/constants';
import { BIGFIRM_PATH } from '@/domain/bigfirm/data/links';
import { useSeasonEventNavLabel } from '@/domain/bigfirm/api/seasonEventSetting';

// 데스크톱 헤더 맨 위에 서비스 토글 띠(40px)가 있어 아래 값들은 그만큼 크다. 띠 높이는 아래 `h-10`.
export const FULL_NAVBAR_HEIGHT_OFFSET = 'top-[84px] lg:top-[155px]';
export const SINGLE_ROW_NAVBAR_HEIGHT_OFFSET = 'top-[43px] lg:top-[155px]';

export const hideMobileBottomNavBar = (pathname: string) =>
  pathname.startsWith('/program/') ||
  pathname === '/about' ||
  pathname.startsWith('/review') ||
  pathname.startsWith('/blog') ||
  pathname.startsWith('/mypage') ||
  pathname === '/login' ||
  pathname === '/signup' ||
  pathname.startsWith('/challenge') ||
  pathname.startsWith('/pass-certification') ||
  pathname.startsWith('/all-in-one-pass');

export const getBottomNavBarClassNameByPath = (pathname: string) => {
  return hideMobileBottomNavBar(pathname) && 'hidden lg:flex';
};

interface NavBarProps extends React.ComponentProps<'header'> {
  isLoginPage?: boolean;
  /**
   * true일 경우 fixed 헤더와 관련 translate UI 적용을 비활성화하고
   * 페이지 콘텐츠와 함께 흐르는(static) 헤더로 렌더링한다.
   * 큐레이션 페이지처럼 자체 sticky nav가 viewport 상단을 차지해야 할 때 사용.
   * 참고: useScrollDirection 훅 자체는 계속 호출되며, translate 클래스 적용만 차단된다.
   */
  disableFixed?: boolean;
}

const NavBar = ({ isLoginPage, disableFixed, ...props }: NavBarProps) => {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);

  // 멘토링 목록(/program?catalog=mentoring)은 멘토 메뉴로 켠다. 쿼리는 경로에 없어서 따로 읽는다
  const catalog = useHeaderSearchStore((state) => state.catalog);
  const activeLink = useActiveLink(pathname, {
    mentoringCatalog: catalog === 'mentoring',
  });
  // [레거시 · 삭제 예정] 서류 피드백 REPORT 메뉴용 목록.
  // 1:1 라이브 멘토링 상품이 이 흐름을 대체하므로 삭제 대상.
  // TODO(1:1 라이브 멘토링): 아래 서류 피드백 REPORT 메뉴 블록들과 함께 제거할 것.
  // const reportNavList = useActiveReportNav();
  // 정적 페이지는 iframe 안에서 스크롤해 창 스크롤 방향이 없다. 그 방향이 오면 그것을 쓴다
  const staticPageScrollDirection = useStaticPageScrollDirection();
  const windowScrollDirection = useScrollDirection(pathname);
  const scrollDirection = staticPageScrollDirection ?? windowScrollDirection;
  const isMobile = useMediaQuery('(max-width:990px)');
  const membershipNav = useMembershipNavEntry();
  // 시즌 이벤트 메뉴 이름은 어드민에서 바꾼다. 메뉴가 꺼져 있으면 부르지 않는다
  const seasonEventNavLabel = useSeasonEventNavLabel({
    enabled: SHOW_LIVE_MENTORING_HEADER_NAV,
  });

  const { isLoggedIn } = useAuthStore();

  const { data: isAdmin } = useGetUserAdmin({
    enabled: isLoggedIn,
    retry: 1,
  });

  const { data: isMentor } = useIsMentorQuery({
    enabled: isLoggedIn,
    retry: 1,
  });

  // 멘토 마이페이지 메뉴: env(분리 도메인) 가 설정된 경우에만 노출.
  const mentorUrl = process.env.NEXT_PUBLIC_MENTOR_URL;

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  /*
    무료 세미나·자료집은 데스크톱에서 드롭다운 하나로 묶는다. 자리를 하나 줄여
    1대1 라이브 멘토링·멘토 소개를 최상위에 올리기 위해서다.

    모바일(Swiper)·사이드 메뉴는 묶지 않는다. 드롭다운이 hover 로 열리는데
    터치에는 hover 가 없어서, 묶으면 눌러도 아무 일이 없는 메뉴가 된다.
  */
  const freeContentNavList = [
    { children: '무료 세미나', href: '/seminar' },
    { children: '무료 자료집', href: '/library/list' },
  ];

  const programCategoryLists = useProgramCategoryNav();
  const journeyHrefMap = useJourneyHrefMap();
  const journeyGroups = useJourneyGroups();
  // href가 있는 프로그램만 필터링
  const programCategoryWithHref = programCategoryLists.filter(
    (item) => !!item.href || item.isHeader,
  );

  // 사이드바 열리면 스크롤 제한
  useControlScroll(isOpen);

  return (
    <header className={props.className}>
      <Suspense fallback={null}>
        <HeaderSearchWatcher />
      </Suspense>
      {/* 상단 네비게이션 바 */}
      <div
        className={twMerge(
          'w-screen bg-white',
          disableFixed
            ? 'relative'
            : 'fixed top-0 z-30 transition-transform duration-300',
          !(isMobile && pathname.startsWith('/challenge')) &&
            'border-b border-neutral-80',
          !disableFixed &&
            (scrollDirection === 'DOWN'
              ? '-translate-y-full'
              : 'translate-y-0'),
        )}
      >
        {/* 서비스 토글 띠(데스크톱). 모바일은 1단의 로고 옆에 붙는다. 높이(`h-10`)는 `FULL_NAVBAR_HEIGHT_OFFSET`·`Spacer` 와 맞춘다. */}
        <div className="hidden border-b border-neutral-90 lg:block">
          <div className="mw-1180 flex h-10 items-center justify-between whitespace-nowrap">
            <ServiceToggle size="desktop" />
            <Link
              href="/b2b"
              className="b2b_landing_click flex h-7 items-center rounded-full border border-neutral-70 px-3 text-xs font-medium text-neutral-20 transition-colors hover:text-neutral-0"
            >
              기업 서비스
            </Link>
          </div>
        </div>
        {/* 1단 */}
        <GlobalNavTopBar
          loginRedirect={encodeURIComponent(pathname)}
          toggleMenu={toggleMenu}
          isLoginPage={isLoginPage}
          membershipNav={membershipNav}
        />
        {/* 2단 */}
        <nav
          className={twMerge(
            'mw-1180 items-center justify-between pb-[14px] pt-1.5 text-xsmall14 lg:flex lg:pb-[18px] lg:pt-1 lg:text-xsmall16',
            getBottomNavBarClassNameByPath(pathname),
          )}
        >
          {/* 모바일: Swiper */}
          {isMobile && (
            <Swiper
              modules={[FreeMode]}
              slidesPerView="auto"
              spaceBetween={16}
              freeMode={true}
              grabCursor={true}
              touchRatio={1}
              threshold={10}
              className="!overflow-visible"
            >
              <SwiperSlide className="!w-auto">
                <GlobalNavItem
                  className="text-xsmall14"
                  href="/program"
                  active={activeLink === 'PROGRAM'}
                >
                  프로그램
                </GlobalNavItem>
              </SwiperSlide>
              {/*
                1:1 LIVE 멘토링과 렛츠커리어 멘토는 한 벌로 켜고 끈다. 헤더는 헤더 플래그를 본다.
                Fragment 로 묶지 않는다. Swiper 가 Fragment 안의 슬라이드를 다시 펼치면서 key 가
                바깥 첫 슬라이드와 겹친다(`.0`).
              */}
              {SHOW_LIVE_MENTORING_HEADER_NAV && (
                <SwiperSlide className="!w-auto">
                  <GlobalNavItem
                    className="text-xsmall14"
                    isNew
                    href="/program?catalog=mentoring"
                    active={activeLink === 'MENTORING_CATALOG'}
                  >
                    1:1 LIVE 멘토링
                  </GlobalNavItem>
                </SwiperSlide>
              )}
              {SHOW_LIVE_MENTORING_HEADER_NAV && (
                <SwiperSlide className="!w-auto">
                  <GlobalNavItem
                    className="bigfirm_gnb_click text-xsmall14"
                    isNew
                    href={BIGFIRM_PATH}
                    active={pathname === BIGFIRM_PATH}
                  >
                    {seasonEventNavLabel}
                  </GlobalNavItem>
                </SwiperSlide>
              )}
              {SHOW_LIVE_MENTORING_HEADER_NAV && (
                <SwiperSlide className="!w-auto">
                  <GlobalNavItem
                    className="text-xsmall14"
                    href="/mentors"
                    active={activeLink === 'MENTORS'}
                  >
                    렛츠커리어 멘토
                  </GlobalNavItem>
                </SwiperSlide>
              )}
              <SwiperSlide className="!w-auto">
                <GlobalNavItem
                  className="text-xsmall14"
                  href="/seminar"
                  active={activeLink === 'SEMINAR'}
                >
                  무료 세미나
                </GlobalNavItem>
              </SwiperSlide>
              {/*
                [레거시 · 삭제 예정] 서류 피드백 REPORT 메뉴 (모바일 Swiper)
                - 1:1 라이브 멘토링 상품이 이 흐름을 대체하므로 삭제 대상.
                - 지금은 노출만 차단(주석 처리). 복원이 아니라 '삭제 대기' 상태.
                - TODO(1:1 라이브 멘토링): 이 블록 + reportNavList/useActiveReportNav 함께 제거.
                <SwiperSlide className="!w-auto">
                  <GlobalNavItem
                    className="text-xsmall14"
                    active={activeLink === 'REPORT'}
                    href={
                      reportNavList.length === 0 ? '#' : reportNavList[0].href
                    }
                  >
                    서류 피드백 REPORT
                  </GlobalNavItem>
                </SwiperSlide>
              */}
              <SwiperSlide className="!w-auto">
                <GlobalNavItem
                  className="text-xsmall14"
                  href="/library/list"
                  active={activeLink === 'LIBRARY'}
                  rel="noopener noreferrer"
                >
                  무료 자료집
                </GlobalNavItem>
              </SwiperSlide>
            </Swiper>
          )}
          {/* 데스크톱: 기존 flex 레이아웃 */}
          <div className="hidden items-center gap-4 lg:flex">
            <div className="flex items-center gap-6">
              <GlobalNavItem
                className="text-xsmall16"
                href="/program"
                active={activeLink === 'PROGRAM'}
                subNavList={programCategoryWithHref}
                showDropdownIcon={true}
              >
                프로그램
                <span>&nbsp;카테고리</span>
              </GlobalNavItem>
              {/*
                1:1 LIVE 멘토링과 렛츠커리어 멘토는 한 벌로 켜고 끈다. 헤더는 헤더 플래그를 본다.
                데스크톱은 1:1 LIVE 멘토링 드롭다운 하나로 묶는다. 부모를 누르면 1:1 LIVE 멘토링 목록으로 가고,
                올리면 시즌 이벤트·1:1 LIVE 멘토링·렛츠커리어 멘토가 열린다. 모바일(Swiper)은 hover 가 없어 묶지 않는다.
              */}
              {SHOW_LIVE_MENTORING_HEADER_NAV && (
                <GlobalNavItem
                  className="text-xsmall16"
                  isNew
                  href="/program?catalog=mentoring"
                  // 시즌 이벤트·렛츠커리어 멘토도 이 드롭다운의 하위 항목이라 부모도 같이 켠다
                  active={
                    activeLink === 'MENTORS' ||
                    activeLink === 'BIGFIRM' ||
                    activeLink === 'MENTORING_CATALOG'
                  }
                  subNavList={[
                    { children: seasonEventNavLabel, href: BIGFIRM_PATH },
                    {
                      children: '1:1 LIVE 멘토링',
                      href: '/program?catalog=mentoring',
                    },
                    { children: '렛츠커리어 멘토', href: '/mentors' },
                  ]}
                  showDropdownIcon={true}
                >
                  1:1 LIVE 멘토링
                </GlobalNavItem>
              )}
              {/*
                [레거시 · 삭제 예정] 서류 피드백 REPORT 메뉴 (데스크톱 GNB)
                - 1:1 라이브 멘토링 상품이 이 흐름을 대체하므로 삭제 대상.
                - 지금은 노출만 차단(주석 처리). 복원이 아니라 '삭제 대기' 상태.
                - TODO(1:1 라이브 멘토링): 이 블록 + reportNavList/useActiveReportNav 함께 제거.
                <GlobalNavItem
                  className="text-xsmall16"
                  active={activeLink === 'REPORT'}
                  href={reportNavList.length === 0 ? '#' : reportNavList[0].href}
                  subNavList={reportNavList}
                >
                  서류 피드백 REPORT
                </GlobalNavItem>
              */}
              <GlobalNavItem
                className="text-xsmall16"
                isNew
                /*
                  부모는 열기 전용이다. 세미나와 자료집 중 어느 쪽을 기본으로 삼아도
                  나머지 하나를 덮으므로 이동시키지 않는다. href 를 비우면 앵커가
                  '#' 로 떨어져 히스토리가 쌓이므로 기본 동작을 막는다.
                */
                onClick={(event) => event.preventDefault()}
                active={activeLink === 'SEMINAR' || activeLink === 'LIBRARY'}
                subNavList={freeContentNavList}
                showDropdownIcon={true}
              >
                무료 세미나/자료집
              </GlobalNavItem>
            </div>
            <div
              className="hidden h-[18px] w-[1px] bg-[#D9D9D9] lg:block"
              aria-hidden="true"
            />
            <div className="hidden items-center gap-6 lg:flex">
              <GlobalNavItem
                className="text-xsmall16"
                href="/review"
                active={activeLink === 'REVIEW'}
              >
                수강생 솔직 후기
              </GlobalNavItem>
              <GlobalNavItem
                className="text-xsmall16"
                href="/blog/list"
                active={activeLink === 'BLOG'}
              >
                블로그
              </GlobalNavItem>
              <GlobalNavItem
                className="text-xsmall16"
                href="/pass-certification"
                active={activeLink === 'PASS_CERTIFICATION'}
                isNew
              >
                합격 인증
              </GlobalNavItem>
            </div>
          </div>

          <ExternalNavList isLoggedIn={isLoggedIn} isAdmin={isAdmin} />
        </nav>
      </div>

      {/* 투명한 검정색 배경 */}
      <NavOverlay isOpen={isOpen} onClose={closeMenu} />

      {/* 사이드 네비게이션 바 */}
      <SideNavContainer isOpen={isOpen} onClose={closeMenu}>
        {/* 올인원패스 진입 메뉴(모바일 드로어). 문구·링크는 membershipNav 가 정한다
            — 판매 중인 패스가 있으면 그 패스 랜딩으로, 없으면 프로그램 목록(올인원패스 필터)으로.
            어드민이 패스를 2개 이상 골랐으면(items) 드롭다운 대신 패스마다 한 줄씩 둔다. */}
        {(membershipNav.items ?? [membershipNav]).map((item) => (
          <SideNavItem key={item.href} href={item.href} isNew>
            <MembershipNavLabel title={item.title} />
          </SideNavItem>
        ))}
        <SideNavItem href="/mypage/career/board">마이페이지</SideNavItem>
        <SideNavItem href="/community">
          커뮤니티
          <span className="flex items-center text-xxsmall12 font-normal">
            +현직자 멘토 참여중
          </span>
        </SideNavItem>
        <SideNavItem href="/mentor-join">멘토 신청</SideNavItem>
        <SideNavItem className="b2b_landing_click" href="/b2b">
          기업/학교 취업 교육 문의
        </SideNavItem>
        <hr className="h-0.5 bg-neutral-80" aria-hidden="true" />
        <SideNavItem href="/program">전체 프로그램</SideNavItem>
        {/* 취준 여정 카테고리. 드롭다운과 같은 구조로, 회색 제목은 누르지 않는다 */}
        {journeyGroups.map((group, index) => (
          <Fragment key={group.label ?? `journey-${index}`}>
            {group.label && (
              <span className="px-5 pt-2 text-xxsmall12 font-medium text-neutral-50">
                {group.label}
              </span>
            )}
            {group.items.map((item) => (
              <SideNavItem
                key={item.slug}
                href={journeyHrefMap[item.slug]}
                className="pl-3"
              >
                {item.label}
              </SideNavItem>
            ))}
          </Fragment>
        ))}
        {/* 1:1 LIVE 멘토링과 멘토 소개는 한 벌로 켜고 끈다(LC-3281). */}
        {SHOW_LIVE_MENTORING_NAV && (
          <>
            <SideNavItem href="/program?catalog=mentoring">
              1:1 LIVE 멘토링
            </SideNavItem>
            <SideNavItem href="/mentors">멘토 소개</SideNavItem>
          </>
        )}
        <SideNavItem href="/seminar" isNew>
          무료 세미나
        </SideNavItem>
        {/*
          [레거시 · 삭제 예정] 서류 피드백 REPORT 메뉴 (사이드 네비)
          - 1:1 라이브 멘토링 상품이 이 흐름을 대체하므로 삭제 대상.
          - 지금은 노출만 차단(주석 처리). 복원이 아니라 '삭제 대기' 상태.
          - TODO(1:1 라이브 멘토링): 이 블록 + reportNavList/useActiveReportNav 함께 제거.
          <SideNavItem href="/review" subNavList={reportNavList}>
            서류 피드백 REPORT
          </SideNavItem>
        */}
        <SideNavItem href="/library/list" isNew>
          무료 자료집
        </SideNavItem>
        <SideNavItem href="/program?type=VOD">취준위키 VOD</SideNavItem>
        <hr className="h-0.5 bg-neutral-80" aria-hidden="true" />
        <SideNavItem href="/review">수강생 솔직 후기</SideNavItem>
        <SideNavItem href="/blog/list">블로그</SideNavItem>
        <SideNavItem href="/pass-certification" isNew>
          합격 인증
        </SideNavItem>
        <hr className="h-0.5 bg-neutral-80" aria-hidden="true" />
        {isLoggedIn && isMentor && mentorUrl && (
          <SideNavItem href={buildCrossAppUrl(mentorUrl, '/mentor')}>
            멘토 마이페이지
          </SideNavItem>
        )}
        {isLoggedIn && isAdmin && (
          <SideNavItem
            href={buildCrossAppUrl(process.env.NEXT_PUBLIC_ADMIN_URL, '/admin')}
          >
            관리자 페이지
          </SideNavItem>
        )}
        <SideNavItem className="notice_gnb" href="/about">
          렛츠커리어 스토리
        </SideNavItem>
        <SideNavItem
          className="notice_gnb"
          href="https://letscareer.oopy.io"
          target="_blank"
          rel="noopener noreferrer"
        >
          공지사항
        </SideNavItem>
        <SideNavItem
          className="q&a_gnb"
          href="https://letscareer.oopy.io"
          target="_blank"
          rel="noopener noreferrer"
        >
          자주 묻는 질문
        </SideNavItem>
      </SideNavContainer>

      {/* 네비게이션 바 공간 차지 (fixed일 때만 필요) */}
      {!disableFixed && (
        <Spacer
          hideMobileBottomNavBar={hideMobileBottomNavBar(pathname)}
          backgroundColor={
            pathname.startsWith('/report') ? 'bg-black' : 'bg-white'
          }
        />
      )}
    </header>
  );
};

export default NavBar;
