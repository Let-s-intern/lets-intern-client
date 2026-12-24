import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

const { get, put } = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn() }));
vi.mock('@/utils/axios', () => ({ default: { get, put } }));

import DisplayOrderPage from './DisplayOrderPage';

const BASE = '/admin/program-display-order';

const card = (targetId: number | null, extra = {}) => ({
  targetId,
  challengeType: null,
  title: `상품${targetId}`,
  thumbnail: null,
  beginning: null,
  deadline: null,
  mentorName: null,
  isExposed: true,
  ...extra,
});

const responses: Record<string, unknown> = {
  CHALLENGE: {
    pickList: [],
    orderedList: [
      card(20, { challengeType: 'HR', title: 'HR 챌린지 3기' }),
      card(null, {
        challengeType: 'MARKETING',
        title: '마케팅',
        isExposed: false,
      }),
    ],
    restList: [
      card(30, { challengeType: 'ETC', title: '기타 A' }),
      card(31, {
        challengeType: 'ETC',
        title: '기타 B',
        deadline: '2020-01-01T00:00:00',
      }),
    ],
  },
  LIVE_MENTORING: {
    pickList: [card(1, { mentorName: '쥬디' })],
    orderedList: [],
    restList: [card(2, { mentorName: '나비' })],
  },
};

const renderPage = (entry = '/program-display-order') =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AdminSnackbarProvider>
        <MemoryRouter initialEntries={[entry]}>
          <DisplayOrderPage />
        </MemoryRouter>
      </AdminSnackbarProvider>
    </QueryClientProvider>,
  );

const orderedNames = async () =>
  within(await screen.findByRole('list', { name: '정한 순서' }))
    .getAllByRole('listitem')
    .map((item) => item.getAttribute('aria-label'));

const saveButton = () => screen.getByRole('button', { name: '순서 저장' });

beforeEach(() => {
  vi.resetAllMocks();
  get.mockImplementation((url: string) =>
    Promise.resolve({ data: { data: responses[url.split('/').pop()!] } }),
  );
  put.mockResolvedValue({ data: {} });
});

describe('노출 순서', () => {
  it('챌린지는 구분 이름으로 보이고, 지금 안 보이는 카드도 남는다', async () => {
    renderPage();
    expect(await orderedNames()).toEqual(['HR', '마케팅']);
    expect(screen.getByText('노출 안 됨')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
    expect(screen.queryByText(/렛커 픽/)).not.toBeInTheDocument();
  });

  it('카드를 추가하고 순서를 바꿔 통째로 저장한다', async () => {
    renderPage();
    await orderedNames();
    await userEvent.click(screen.getByRole('button', { name: '카드 추가' }));
    expect(screen.getByText(/모집 마감/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('checkbox', { name: /기타 A/ }));
    await userEvent.click(screen.getByRole('button', { name: '추가' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );

    await userEvent.click(
      within(screen.getByRole('listitem', { name: '기타 A' })).getByRole(
        'button',
        { name: '위로 이동' },
      ),
    );
    expect(await orderedNames()).toEqual(['HR', '기타 A', '마케팅']);

    await userEvent.click(saveButton());
    expect(put).toHaveBeenCalledWith(`${BASE}/CHALLENGE`, {
      itemList: [
        { targetId: 20, challengeType: 'HR' },
        { targetId: 30, challengeType: 'ETC' },
        { targetId: null, challengeType: 'MARKETING' },
      ],
    });
  });

  it('뺀 카드는 다시 추가할 수 있고, 저장 전에 탭을 옮기면 묻는다', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderPage();
    await orderedNames();
    await userEvent.click(
      within(screen.getByRole('listitem', { name: 'HR' })).getByRole('button', {
        name: '빼기',
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: '카드 추가' }));
    expect(screen.getByRole('checkbox', { name: /HR/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '취소' }));
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: 'VOD 클래스' }));
    expect(confirm).toHaveBeenCalled();
    expect(await orderedNames()).toEqual(['마케팅']);
  });

  it('1:1 LIVE 멘토링은 렛커 픽을 잠긴 채로 위에 보인다', async () => {
    renderPage('/program-display-order?type=LIVE_MENTORING');
    const picks = await screen.findByRole('list', { name: '렛커 픽' });
    expect(within(picks).getByText('쥬디')).toBeInTheDocument();
    expect(within(picks).queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '렛커 픽 메뉴' })).toHaveAttribute(
      'href',
      '/mentors/pick',
    );

    await userEvent.click(screen.getByRole('button', { name: '카드 추가' }));
    expect(screen.getAllByRole('checkbox')).toHaveLength(1);
    expect(screen.getByRole('checkbox', { name: /나비/ })).toBeInTheDocument();
  });
});
