import { fireEvent, render, screen, within } from '@testing-library/react';
import type { RouteObject } from 'react-router-dom';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';

import StaticPageFormDialog from '../domain/admin/static-page/StaticPageFormDialog';
import type { StaticPage } from '../domain/admin/static-page/staticPageApi';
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
  useGetSeasonEventSetting: () => ({ data: { navLabel: null } }),
  usePatchSeasonEventSetting: () => ({ mutate: vi.fn() }),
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

  it('헤더 메뉴 이름 버튼을 누르면 이름 다이얼로그가 열린다', async () => {
    const route = flatten(router.routes).find((r) => r.path === '/static-page');
    render(<MemoryRouter>{route?.element}</MemoryRouter>);

    fireEvent.click(
      await screen.findByRole(
        'button',
        { name: '헤더 메뉴 이름' },
        { timeout: 10_000 },
      ),
    );

    expect(
      screen.getByRole('textbox', { name: '시즌 이벤트 메뉴 이름' }),
    ).toHaveValue('시즌 이벤트');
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
    expect(webPathOf('bigfirm')).toBe('/mentoring-event');
    expect(webPathOf('winter-k7x2')).toBe('/event/winter-k7x2');
  });

  it('규칙에 어긋난 하위주소로는 등록할 수 없고, 무작위로 만들면 웹 주소를 보여준다', () => {
    render(<StaticPageFormDialog open onClose={() => {}} />);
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

const saved = (slug: string): StaticPage => ({
  id: 1,
  slug,
  title: '윈터',
  description: null,
  htmlUrl: 'https://bucket/static-page/a.html',
  isVisible: true,
  lastModifiedDate: null,
});

/** MUI 드롭다운: 열고 항목을 고른다 */
const chooseTarget = (name: string) => {
  fireEvent.mouseDown(screen.getByRole('combobox', { name: '노출 위치' }));
  fireEvent.click(
    within(screen.getByRole('listbox')).getByRole('option', { name }),
  );
};

describe('노출 위치와 수정', () => {
  it('드롭다운에 지정 가능한 기존 페이지와 새 이벤트 페이지가 있다', () => {
    render(<StaticPageFormDialog open onClose={() => {}} />);
    fireEvent.mouseDown(screen.getByRole('combobox', { name: '노출 위치' }));
    const options = within(screen.getByRole('listbox')).getAllByRole('option');
    expect(options.map((o) => o.textContent)).toEqual([
      '시즌 이벤트 (/mentoring-event)',
      '새 이벤트 페이지 (/event/하위주소)',
    ]);
  });

  it('시즌 이벤트를 고르면 하위주소 없이 HTML 만 있으면 등록할 수 있다', () => {
    render(<StaticPageFormDialog open onClose={() => {}} />);
    chooseTarget('시즌 이벤트 (/mentoring-event)');

    expect(screen.queryByLabelText('하위주소')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '등록' })).toBeDisabled();

    const file = new File(['<html></html>'], 'a.html', { type: 'text/html' });
    fireEvent.change(document.querySelector('input[type=file]')!, {
      target: { files: [file] },
    });
    expect(screen.getByRole('button', { name: '등록' })).toBeEnabled();
  });

  it('시즌 이벤트 항목을 수정하면 그 위치가 골라져 있고 파일 없이 저장할 수 있다', () => {
    render(
      <StaticPageFormDialog open onClose={() => {}} page={saved('bigfirm')} />,
    );

    expect(
      screen.getByRole('combobox', { name: '노출 위치' }),
    ).toHaveTextContent('시즌 이벤트 (/mentoring-event)');
    expect(screen.getByDisplayValue('윈터')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '저장' })).toBeEnabled();
  });

  it('이벤트 항목을 수정하면 하위주소가 채워져 있다', () => {
    render(
      <StaticPageFormDialog
        open
        onClose={() => {}}
        page={saved('winter-k7x2')}
      />,
    );

    expect(
      screen.getByRole('combobox', { name: '노출 위치' }),
    ).toHaveTextContent('새 이벤트 페이지');
    expect(screen.getByLabelText('하위주소')).toHaveValue('winter-k7x2');
  });
});
