import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type {
  AdminLiveMentoring,
  AdminLiveMentoringSettings,
} from '@/api/live-mentoring/liveMentoringSchema';

const settingsQuery = vi.fn();
const createOpeningMock = vi.fn();

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringSettingsQuery: (mentorId: number | null) =>
    settingsQuery(mentorId),
  useCreateAdminLiveMentoringOpeningMutation: () => ({
    mutate: createOpeningMock,
    isPending: false,
  }),
}));

import ForceOpenDialog from './ForceOpenDialog';

const row: AdminLiveMentoring = {
  liveMentoringId: 10,
  mentorId: 21,
  mentorNickname: '렛츠멘토',
  mentorProfileImage: null,
  title: '이력서 첨삭',
  status: 'APPROVED',
  categories: ['RESUME'],
  hasDetailPage: true,
  createDate: '2026-08-03T12:00:00',
  lastModifiedDate: '2026-08-03T12:00:00',
  currentOpening: null,
  upcomingParticipantCount: 0,
  mentorReviewCount: 0,
};

const settings: AdminLiveMentoringSettings = {
  liveMentoringId: 10,
  nickname: '렛츠멘토',
  title: '이력서 첨삭',
  thumbnail: undefined,
  status: 'APPROVED',
  categories: ['RESUME', 'INTERVIEW'],
  durations: [30, 60],
};

const renderDialog = (data: AdminLiveMentoringSettings) => {
  settingsQuery.mockReturnValue({ data, isLoading: false });
  const handlers = { onOpened: vi.fn(), onFailed: vi.fn() };
  render(<ForceOpenDialog row={row} onClose={vi.fn()} {...handlers} />);
  return handlers;
};

afterEach(() => {
  settingsQuery.mockReset();
  createOpeningMock.mockReset();
});

describe('ForceOpenDialog', () => {
  it('멘토의 현재 설정을 보여 주고, 확인하면 그 값으로 개설을 요청한다', () => {
    const { onOpened } = renderDialog(settings);

    expect(settingsQuery).toHaveBeenCalledWith(21);
    expect(
      screen.getByText('이력서 · 면접 준비, 모의 면접'),
    ).toBeInTheDocument();
    expect(screen.getByText('30분 / 60분')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '개설하기' }));

    const [variables, options] = createOpeningMock.mock.calls[0];
    expect(variables).toEqual({
      mentorId: 21,
      settings: {
        title: '이력서 첨삭',
        categories: ['RESUME', 'INTERVIEW'],
        durations: [30, 60],
        thumbnail: null,
      },
    });
    act(() => options.onSuccess());
    expect(onOpened).toHaveBeenCalled();
  });

  it('실패하면 서버 메시지를 넘긴다', () => {
    const { onFailed } = renderDialog(settings);

    fireEvent.click(screen.getByRole('button', { name: '개설하기' }));
    act(() =>
      createOpeningMock.mock.calls[0][1].onError({
        message: '라이브 멘토링 상품이 없습니다.',
        code: 'LIVE_MENTORING_NOT_FOUND',
      }),
    );

    expect(onFailed).toHaveBeenCalledWith(
      '라이브 멘토링 상품이 없습니다. (LIVE_MENTORING_NOT_FOUND)',
    );
  });

  it('설정에 빈 값이 있으면 개설할 수 없다', () => {
    renderDialog({ ...settings, durations: [] });

    expect(screen.getByRole('button', { name: '개설하기' })).toBeDisabled();
    expect(
      screen.getByText(/모두 있어야 개설할 수 있습니다/),
    ).toBeInTheDocument();
  });
});
