import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import GlobalNavTopBar from './GlobalNavTopBar';
import type { MembershipNavEntry } from './useMembershipNavEntry';

let mockPathname = '/';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: false }),
}));

// 모듈을 불러오는 순간 토큰 부트스트랩이 돌아서 막는다
jest.mock('@/utils/auth', () => ({
  logoutAndRefreshPage: jest.fn(),
}));

jest.mock('@/api/user/user', () => ({
  useGetUserAdmin: () => ({ data: false }),
  useIsMentorQuery: () => ({ data: false }),
  useUserQuery: () => ({ data: undefined }),
}));

const LIST_ENTRY: MembershipNavEntry = {
  title: '올인원패스',
  href: '/program?type=MEMBERSHIP',
  activePath: '/program',
  isOpen: false,
};

const TWO_PASSES = [
  { title: '상반기 패스', href: '/all-in-one-pass/6' },
  { title: '하반기 패스', href: '/all-in-one-pass/5' },
];

const renderTopBar = (membershipNav: MembershipNavEntry, pathname = '/') => {
  mockPathname = pathname;
  return render(
    <GlobalNavTopBar
      loginRedirect="%2F"
      toggleMenu={jest.fn()}
      membershipNav={membershipNav}
    />,
  );
};

const passMenu = () => screen.getByRole('link', { name: '올인원패스' });

describe('GlobalNavTopBar 올인원패스 메뉴', () => {
  it('DROPDOWN 이면 올리면 패스 제목 드롭다운이 순서대로 열린다', async () => {
    const user = userEvent.setup();
    renderTopBar({ ...LIST_ENTRY, displayMode: 'DROPDOWN', items: TWO_PASSES });

    // 메뉴 자체는 목록으로 간다
    expect(passMenu()).toHaveAttribute('href', '/program?type=MEMBERSHIP');

    await user.hover(passMenu());

    expect(screen.getByRole('link', { name: '상반기 패스' })).toHaveAttribute(
      'href',
      '/all-in-one-pass/6',
    );
    expect(screen.getByRole('link', { name: '하반기 패스' })).toHaveAttribute(
      'href',
      '/all-in-one-pass/5',
    );
  });

  it('items 가 없으면 올려도 드롭다운이 없다', async () => {
    const user = userEvent.setup();
    renderTopBar(LIST_ENTRY);
    const linkCount = screen.getAllByRole('link').length;

    await user.hover(passMenu());

    expect(screen.getAllByRole('link')).toHaveLength(linkCount);
  });

  it('SEPARATE 면 올인원패스 메뉴 대신 패스마다 최상위 메뉴를 순서대로 둔다', () => {
    renderTopBar({ ...LIST_ENTRY, displayMode: 'SEPARATE', items: TWO_PASSES });

    expect(
      screen.queryByRole('link', { name: '올인원패스' }),
    ).not.toBeInTheDocument();
    const first = screen.getByRole('link', { name: '상반기 패스' });
    const second = screen.getByRole('link', { name: '하반기 패스' });
    expect(first).toHaveAttribute('href', '/all-in-one-pass/6');
    expect(second).toHaveAttribute('href', '/all-in-one-pass/5');
    expect(first.compareDocumentPosition(second)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('SEPARATE 면 지금 보는 패스 랜딩 메뉴에만 밑줄이 붙는다', () => {
    renderTopBar(
      { ...LIST_ENTRY, displayMode: 'SEPARATE', items: TWO_PASSES },
      '/all-in-one-pass/5',
    );

    expect(screen.getByRole('link', { name: '하반기 패스' })).toHaveClass(
      'border-neutral-0',
    );
    expect(screen.getByRole('link', { name: '상반기 패스' })).not.toHaveClass(
      'border-neutral-0',
    );
  });
});
