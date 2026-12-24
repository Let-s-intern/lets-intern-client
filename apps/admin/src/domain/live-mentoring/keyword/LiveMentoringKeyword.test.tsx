import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

const { get, post, put, patch, del } = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  del: vi.fn(),
}));
vi.mock('@/utils/axios', () => ({
  default: { get, post, put, patch, delete: del },
}));
vi.mock('@/api/live-mentoring/liveMentoringDetailPage', () => ({
  useAdminLiveMentoringDetailPageQuery: () => ({
    data: { mentoring: { liveMentoringId: 10 } },
  }),
}));
vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringListQuery: () => ({
    data: {
      liveMentoringList: [
        {
          liveMentoringId: 10,
          mentorNickname: '쥬디',
          title: '마케팅 멘토링',
          currentOpening: {},
        },
        {
          liveMentoringId: 11,
          mentorNickname: '나비',
          title: '기획 멘토링',
          currentOpening: null,
        },
      ],
    },
  }),
}));

import LiveMentoringKeywordField from './LiveMentoringKeywordField';
import LiveMentoringKeywordManager from './LiveMentoringKeywordManager';

const BASE = '/admin/live-mentoring-keyword';

const renderUi = (ui: ReactElement) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AdminSnackbarProvider>{ui}</AdminSnackbarProvider>
    </QueryClientProvider>,
  );

const row = (name: string) => screen.findByRole('listitem', { name });

beforeEach(() => {
  vi.resetAllMocks();
  get.mockResolvedValue({
    data: {
      data: {
        keywordList: [
          { id: 1, title: '기획', isVisible: true, liveMentoringIds: [10] },
          { id: 2, title: '마케팅', isVisible: false, liveMentoringIds: [] },
        ],
      },
    },
  });
  [post, put, patch, del].forEach((fn) => fn.mockResolvedValue({ data: {} }));
});

describe('목록 키워드 관리', () => {
  it('순서를 바꾸면 전체 id 를 새 순서로 저장한다', async () => {
    renderUi(<LiveMentoringKeywordManager />);
    await userEvent.click(
      within(await row('마케팅')).getByRole('button', { name: '위로 이동' }),
    );
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith(`${BASE}/order`, { keywordIds: [2, 1] }),
    );
  });

  it('키워드를 추가하고, 이름이 겹치면 서버 안내를 보인다', async () => {
    post.mockRejectedValueOnce(
      new Error('같은 이름의 키워드가 이미 있습니다.'),
    );
    renderUi(<LiveMentoringKeywordManager />);
    await userEvent.click(
      await screen.findByRole('button', { name: '키워드 추가' }),
    );
    await userEvent.type(screen.getByLabelText('키워드 이름'), ' 개발 ');
    await userEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(post).toHaveBeenCalledWith(BASE, { title: '개발' });
    expect(
      await screen.findByText('같은 이름의 키워드가 이미 있습니다.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('키워드 이름')).toBeInTheDocument();
  });

  it('숨긴 키워드를 메뉴에서 다시 노출한다', async () => {
    renderUi(<LiveMentoringKeywordManager />);
    expect(within(await row('마케팅')).getByText('숨김')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '마케팅 메뉴' }));
    await userEvent.click(screen.getByRole('menuitem', { name: '노출하기' }));
    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith(`${BASE}/2`, { isVisible: true }),
    );
  });

  it('삭제는 확인한 뒤에만 한다', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderUi(<LiveMentoringKeywordManager />);
    await row('기획');
    const clickDelete = async () => {
      await userEvent.click(screen.getByRole('button', { name: '기획 메뉴' }));
      await userEvent.click(screen.getByRole('menuitem', { name: '삭제' }));
    };
    await clickDelete();
    expect(del).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await waitFor(() =>
      expect(screen.queryByRole('menu')).not.toBeInTheDocument(),
    );
    await clickDelete();
    await waitFor(() => expect(del).toHaveBeenCalledWith(`${BASE}/1`));
  });

  it('멘토링을 여러 개 골라 한 번에 저장한다', async () => {
    renderUi(<LiveMentoringKeywordManager />);
    await userEvent.click(
      within(await row('기획')).getByRole('button', { name: '멘토링 1개' }),
    );
    expect(screen.getByRole('checkbox', { name: /쥬디/ })).toBeChecked();
    await userEvent.click(screen.getByRole('checkbox', { name: /나비/ }));
    await userEvent.click(screen.getByRole('button', { name: '저장' }));
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith(`${BASE}/1/live-mentoring`, {
        liveMentoringIds: [10, 11],
      }),
    );
  });
});

describe('멘토별 목록 키워드', () => {
  it('붙은 키워드를 체크해 보이고, 체크하면 바로 저장한다', async () => {
    renderUi(<LiveMentoringKeywordField mentorId={7} />);
    expect(await screen.findByRole('checkbox', { name: '기획' })).toBeChecked();
    await userEvent.click(
      screen.getByRole('checkbox', { name: '마케팅 (숨김)' }),
    );
    await waitFor(() =>
      expect(put).toHaveBeenCalledWith(`${BASE}/live-mentoring/10`, {
        keywordIds: [1, 2],
      }),
    );
  });
});
