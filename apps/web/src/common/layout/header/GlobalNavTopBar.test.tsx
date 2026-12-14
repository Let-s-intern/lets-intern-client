import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import GlobalNavTopBar from './GlobalNavTopBar';
import type { MembershipNavEntry } from './useMembershipNavEntry';

jest.mock('next/navigation', () => ({
  usePathname: () => '/',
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

const renderTopBar = (membershipNav: MembershipNavEntry) =>
  render(
    <GlobalNavTopBar
      loginRedirect="%2F"
      toggleMenu={jest.fn()}
      membershipNav={membershipNav}
    />,
  );

const passMenu = () => screen.getByRole('link', { name: '올인원패스' });

describe('GlobalNavTopBar 올인원패스 메뉴', () => {
  it('고른 패스가 2개 이상이면 올리면 패스 제목 드롭다운이 순서대로 열린다', async () => {
    const user = userEvent.setup();
    renderTopBar({
      ...LIST_ENTRY,
      items: [
        { title: '상반기 패스', href: '/all-in-one-pass/6' },
        { title: '하반기 패스', href: '/all-in-one-pass/5' },
      ],
    });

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
});
