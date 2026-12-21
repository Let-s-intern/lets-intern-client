import { act, fireEvent, render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';

import { announceStaticPageScroll } from '@/domain/static-page/staticPageScroll';

import NavBar from './NavBar';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

// 모바일 Swiper 블록을 그리도록 기본은 모바일 폭이다. 데스크톱 드롭다운을 볼 때만 끈다.
let mockIsMobile = true;
jest.mock('@mui/material', () => ({
  useMediaQuery: () => mockIsMobile,
}));

// jsdom 에서 Swiper 를 돌리지 않는다. 슬라이드 순서만 보면 된다.
jest.mock('swiper/react', () => ({
  Swiper: ({ children }: { children: ReactNode }) => (
    <div data-testid="mobile-nav">{children}</div>
  ),
  SwiperSlide: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
jest.mock('swiper/modules', () => ({ FreeMode: {} }));
jest.mock('swiper/css', () => ({}));
jest.mock('swiper/css/free-mode', () => ({}));

jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: false }),
}));

jest.mock('@/api/user/user', () => ({
  useGetUserAdmin: () => ({ data: false }),
  useIsMentorQuery: () => ({ data: false }),
}));

jest.mock('@/hooks/useProgramCategoryNav', () => ({
  __esModule: true,
  default: () => [],
}));
// 사이드 메뉴의 취준 여정 링크. 노출 분류 API 를 부르지 않게 랜딩 주소로 고정한다
jest.mock('@/domain/career-journey/useJourneyHref', () => ({
  useJourneyHrefMap: () => ({}),
}));
// 사이드 메뉴 구조. 메뉴 API 를 부르지 않게 고정 메뉴로 둔다
jest.mock('@/domain/career-journey/useJourneyGroups', () => ({
  useJourneyGroups: () =>
    jest.requireActual('@/domain/career-journey/journeyNav').JOURNEY_GROUPS,
}));
jest.mock('@/hooks/useScrollDirection', () => ({
  __esModule: true,
  default: () => 'UP',
}));
jest.mock('@/hooks/useControlScroll', () => ({
  useControlScroll: () => undefined,
}));
// 시즌 이벤트 메뉴 이름. 불러오기·기본값은 훅 테스트에서 본다
let mockSeasonEventNavLabel = '시즌 이벤트';
jest.mock('@/domain/bigfirm/api/seasonEventSetting', () => ({
  useSeasonEventNavLabel: () => mockSeasonEventNavLabel,
}));

const LIST_MEMBERSHIP_NAV = {
  title: '올인원패스',
  href: '/program?type=MEMBERSHIP',
  activePath: '/program',
  isOpen: false,
};
let mockMembershipNav: typeof LIST_MEMBERSHIP_NAV & {
  items?: { title: string; href: string }[];
} = LIST_MEMBERSHIP_NAV;

jest.mock('./useMembershipNavEntry', () => ({
  useMembershipNavEntry: () => mockMembershipNav,
}));

// 헤더 1단은 이 테스트 범위가 아니다. 드로어는 메뉴 목록만 본다.
jest.mock('./GlobalNavTopBar', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./SideNavContainer', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => (
    <div data-testid="side-nav">{children}</div>
  ),
}));
jest.mock('./NavOverlay', () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock('./ExternalNavList', () => ({
  __esModule: true,
  default: () => null,
}));

const NEW_BADGE = "after:content-['N']";

afterEach(() => {
  mockIsMobile = true;
  mockSeasonEventNavLabel = '시즌 이벤트';
});

function renderMobileNav(pathname: string) {
  mockPathname = pathname;
  render(<NavBar />);
  return within(screen.getByTestId('mobile-nav'));
}

describe('NavBar 모바일 헤더 가로 탭', () => {
  it('탭 순서: 프로그램, 1:1 LIVE 멘토링, 시즌 이벤트, 렛츠커리어 멘토, 무료 세미나, 무료 자료집', () => {
    const nav = renderMobileNav('/');

    expect(nav.getAllByRole('link').map((link) => link.textContent)).toEqual([
      '프로그램',
      '1:1 LIVE 멘토링',
      '시즌 이벤트',
      '렛츠커리어 멘토',
      '무료 세미나',
      '무료 자료집',
    ]);
  });

  it('시즌 이벤트는 /mentoring-event 로 가고, N 뱃지와 GTM 추적 클래스가 붙는다', () => {
    const nav = renderMobileNav('/');
    const bigfirm = nav.getByRole('link', { name: '시즌 이벤트' });

    expect(bigfirm).toHaveAttribute('href', '/mentoring-event');
    expect(bigfirm).toHaveClass('bigfirm_gnb_click');
    expect(bigfirm.className).toContain(NEW_BADGE);
  });

  it('/mentoring-event 에서는 시즌 이벤트만 활성 색이다', () => {
    const nav = renderMobileNav('/mentoring-event');

    expect(nav.getByRole('link', { name: '시즌 이벤트' })).toHaveClass(
      'text-primary',
    );
    expect(nav.getByRole('link', { name: '렛츠커리어 멘토' })).not.toHaveClass(
      'text-primary',
    );
  });

  it('/mentors 에서는 시즌 이벤트가 활성 색이 아니다', () => {
    const nav = renderMobileNav('/mentors');

    expect(nav.getByRole('link', { name: '시즌 이벤트' })).not.toHaveClass(
      'text-primary',
    );
    expect(nav.getByRole('link', { name: '렛츠커리어 멘토' })).toHaveClass(
      'text-primary',
    );
  });

  it('시즌 이벤트 탭 이름은 어드민에서 정한 이름을 쓴다', () => {
    mockSeasonEventNavLabel = '윈터 이벤트';
    const nav = renderMobileNav('/');

    expect(nav.getByRole('link', { name: '윈터 이벤트' })).toHaveAttribute(
      'href',
      '/mentoring-event',
    );
    expect(nav.queryByText('시즌 이벤트')).not.toBeInTheDocument();
  });

  it('무료 세미나·무료 자료집에는 N 뱃지가 없다', () => {
    const nav = renderMobileNav('/');

    expect(
      nav.getByRole('link', { name: '무료 세미나' }).className,
    ).not.toContain(NEW_BADGE);
    expect(
      nav.getByRole('link', { name: '무료 자료집' }).className,
    ).not.toContain(NEW_BADGE);
  });
});

describe('NavBar 데스크톱 멘토링 드롭다운', () => {
  /** 데스크톱 2단 메뉴만 본다. 사이드 메뉴에도 1:1 LIVE 멘토링이 있어서 범위를 좁힌다 */
  const renderDesktopNav = () => {
    mockIsMobile = false;
    mockPathname = '/';
    render(<NavBar />);
    return within(screen.getByRole('navigation'));
  };

  it('부모 메뉴는 1:1 LIVE 멘토링이고, 누르면 드롭다운 없이 1:1 LIVE 멘토링 목록으로 간다', () => {
    const nav = renderDesktopNav();

    expect(nav.getByRole('link', { name: '1:1 LIVE 멘토링' })).toHaveAttribute(
      'href',
      '/program?catalog=mentoring',
    );
    expect(nav.queryByText('렛츠커리어 멘토')).not.toBeInTheDocument();
  });

  it('올리면 시즌 이벤트, 1:1 LIVE 멘토링, 렛츠커리어 멘토가 순서대로 열린다', () => {
    const nav = renderDesktopNav();
    fireEvent.mouseEnter(nav.getByRole('link', { name: '1:1 LIVE 멘토링' }));

    const subLinks = nav
      .getAllByRole('link')
      .filter((link) => link.className.includes('h-[40px]'))
      .map((link) => [link.textContent, link.getAttribute('href')]);
    expect(subLinks).toEqual([
      ['시즌 이벤트', '/mentoring-event'],
      ['1:1 LIVE 멘토링', '/program?catalog=mentoring'],
      ['렛츠커리어 멘토', '/mentors'],
    ]);
  });

  it('시즌 이벤트 하위 항목 이름은 어드민에서 정한 이름을 쓴다', () => {
    mockSeasonEventNavLabel = '윈터 이벤트';
    const nav = renderDesktopNav();
    fireEvent.mouseEnter(nav.getByRole('link', { name: '1:1 LIVE 멘토링' }));

    expect(nav.getByRole('link', { name: '윈터 이벤트' })).toHaveAttribute(
      'href',
      '/mentoring-event',
    );
  });
});

describe('NavBar 모바일 드로어 올인원패스 메뉴', () => {
  afterEach(() => {
    mockMembershipNav = LIST_MEMBERSHIP_NAV;
  });

  const drawerLinks = () => {
    mockPathname = '/';
    render(<NavBar />);
    return within(screen.getByTestId('side-nav')).getAllByRole('link');
  };

  it('items 가 없으면 한 줄로 membershipNav 링크를 둔다', () => {
    const [first, second] = drawerLinks();

    expect(first).toHaveTextContent('올인원패스');
    expect(first).toHaveAttribute('href', '/program?type=MEMBERSHIP');
    expect(second).toHaveTextContent('마이페이지');
  });

  it('고른 패스가 2개 이상이면 패스마다 한 줄씩 순서대로 둔다', () => {
    mockMembershipNav = {
      ...LIST_MEMBERSHIP_NAV,
      items: [
        { title: '상반기 패스', href: '/all-in-one-pass/6' },
        { title: '하반기 패스', href: '/all-in-one-pass/5' },
      ],
    };

    const [first, second, third] = drawerLinks();

    expect(first).toHaveTextContent('상반기 패스');
    expect(first).toHaveAttribute('href', '/all-in-one-pass/6');
    expect(second).toHaveTextContent('하반기 패스');
    expect(second).toHaveAttribute('href', '/all-in-one-pass/5');
    expect(third).toHaveTextContent('마이페이지');
  });
});

describe('NavBar 정적 페이지 스크롤', () => {
  it('정적 페이지 iframe 이 아래로 스크롤했다고 알리면 헤더를 숨기고, 벗어나면 되돌린다', () => {
    mockPathname = '/event/winter-k7x2';
    const { container } = render(<NavBar />);
    const bar = container.querySelector('.fixed.top-0')!;
    expect(bar).toHaveClass('translate-y-0');

    act(() => announceStaticPageScroll('DOWN'));
    expect(bar).toHaveClass('-translate-y-full');

    act(() => announceStaticPageScroll(null));
    expect(bar).toHaveClass('translate-y-0');
  });
});
