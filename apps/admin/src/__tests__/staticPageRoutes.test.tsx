import { fireEvent, render, screen } from '@testing-library/react';
import type { RouteObject } from 'react-router-dom';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import StaticPageCreateDialog from '../domain/admin/static-page/StaticPageCreateDialog';
import {
  randomSlug,
  SLUG_PATTERN,
  webPathOf,
} from '../domain/admin/static-page/staticPagePaths';

vi.mock('@/domain/admin/static-page/staticPageApi', () => ({
  useGetAdminStaticPageList: () => ({ data: [] }),
  usePostAdminStaticPage: () => ({ mutateAsync: vi.fn() }),
  usePatchAdminStaticPage: () => ({ mutate: vi.fn() }),
  useDeleteAdminStaticPage: () => ({ mutate: vi.fn() }),
}));

vi.mock('@/api/user/user', () => ({
  useIsAdminQuery: () => ({ data: true, isLoading: false }),
}));

const { router } = await import('../router');
const { navData } = await import('../layout/AdminSidebar');

const flatten = (routes: RouteObject[]): RouteObject[] =>
  routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);

describe('정적 페이지 관리 라우트', () => {
  it('목록 경로가 목록 화면을 그린다', async () => {
    const route = flatten(router.routes).find((r) => r.path === '/static-page');
    render(<MemoryRouter>{route?.element}</MemoryRouter>);

    expect(
      await screen.findByRole(
        'heading',
        { name: '정적 페이지 관리' },
        { timeout: 10_000 },
      ),
    ).toBeInTheDocument();
  });

  it('시스템 관리 그룹 안에서 목록 경로로 이어진다', () => {
    const system = navData.find((section) => section.title === '시스템 관리');
    expect(system?.itemList).toContainEqual({
      name: '정적 페이지 관리',
      url: '/static-page',
    });
  });
});

describe('하위주소', () => {
  it('무작위 하위주소는 서버 규칙을 통과하고 매번 다르다', () => {
    const a = randomSlug('winter');
    expect(a).toMatch(/^winter-[a-z0-9]{10}$/);
    expect(SLUG_PATTERN.test(a)).toBe(true);
    expect(randomSlug()).not.toBe(randomSlug());
  });

  it('bigfirm 은 기존 페이지 주소, 나머지는 /event 주소다', () => {
    expect(webPathOf('bigfirm')).toBe('/bigfirm');
    expect(webPathOf('winter-k7x2')).toBe('/event/winter-k7x2');
  });

  it('규칙에 어긋난 하위주소로는 등록할 수 없고, 무작위로 만들면 웹 주소를 보여준다', () => {
    render(<StaticPageCreateDialog open onClose={() => {}} />);
    const input = screen.getByLabelText('하위주소');

    fireEvent.change(input, { target: { value: 'Winter Event' } });
    expect(screen.getByRole('button', { name: '등록' })).toBeDisabled();

    fireEvent.change(input, { target: { value: 'winter' } });
    fireEvent.click(screen.getByRole('button', { name: '무작위로 만들기' }));
    const value = (input as HTMLInputElement).value;
    expect(value).toMatch(/^winter-[a-z0-9]{10}$/);
    expect(
      screen.getByText(new RegExp(`/event/${value}$`)),
    ).toBeInTheDocument();
  });
});
