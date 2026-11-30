import { render, screen } from '@testing-library/react';
import type { RouteObject } from 'react-router-dom';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import { navData } from '../layout/AdminSidebar';

/**
 * 경로가 실제 컴포넌트로 이어지는지, 사이드바 링크가 그 경로를 가리키는지 본다.
 * 경로 문자열을 바꾸면 사이드바 링크와 북마크가 같이 깨진다.
 */

vi.mock('@/api/aiAccount', () => ({
  useAiAccountListQuery: () => ({
    data: [],
    isLoading: false,
    isError: false,
  }),
  useCreateAiAccount: () => ({ mutate: vi.fn(), isPending: false }),
  useToggleAiAccountActive: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteAiAccount: () => ({ mutate: vi.fn(), isPending: false }),
}));

const { router } = await import('../router');

const flatten = (routes: RouteObject[]): RouteObject[] =>
  routes.flatMap((route) => [route, ...flatten(route.children ?? [])]);

const routeOf = (path: string) =>
  flatten(router.routes).find((route) => route.path === path);

/** lazy import 를 기다린다. ssoRoutes.test.tsx 와 같은 이유다. */
const LAZY_TIMEOUT = { timeout: 10_000 };

describe('AI 계정 라우트', () => {
  it('경로가 등록돼 있다', () => {
    expect(routeOf('/ai-accounts')).toBeDefined();
  });

  it('경로가 AI 계정 관리 화면을 그린다', async () => {
    render(<MemoryRouter>{routeOf('/ai-accounts')?.element}</MemoryRouter>);

    expect(
      await screen.findByRole(
        'heading',
        { name: 'AI 계정 관리' },
        LAZY_TIMEOUT,
      ),
    ).toBeInTheDocument();
  }, 15_000);

  it('시스템 관리 메뉴가 SSO 항목 옆에 AI 계정 관리를 담는다', () => {
    const group = navData.find((item) => item.title === '시스템 관리');
    const urls = group?.itemList.map((item) => item.url) ?? [];

    expect(group?.itemList).toContainEqual({
      name: 'AI 계정 관리',
      url: '/ai-accounts',
    });
    expect(urls.indexOf('/ai-accounts')).toBe(
      urls.indexOf('/sso/redirect-whitelist') + 1,
    );
  });
});
