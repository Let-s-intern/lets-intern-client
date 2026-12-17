import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { FeedbackSlotVo } from '@/api/feedback/feedbackSchema';

const slotsQuery = vi.fn();
const createSlotsMock = vi.fn();
const deleteSlotsMock = vi.fn();
const snackbarMock = vi.fn();

vi.mock('@/api/feedback/feedback', () => ({
  useMentorFeedbackSlotsQuery: (mentorId: number, range: unknown) =>
    slotsQuery(mentorId, range),
}));

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useCreateAdminLiveMentoringSlotsMutation: () => ({
    mutate: createSlotsMock,
    isPending: false,
  }),
  useDeleteAdminLiveMentoringSlotsMutation: () => ({
    mutate: deleteSlotsMock,
    isPending: false,
  }),
}));

vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar: snackbarMock }),
}));

import AdminLiveMentoringSlotDialog from './AdminLiveMentoringSlotDialog';

const slots: FeedbackSlotVo[] = [
  {
    feedbackSlotId: 2,
    startDate: '2026-12-21T10:00:00',
    endDate: '2026-12-21T10:30:00',
    status: 'RESERVED',
  },
  {
    feedbackSlotId: 1,
    startDate: '2026-12-20T10:00:00',
    endDate: '2026-12-20T10:30:00',
    status: 'OPEN',
  },
  {
    feedbackSlotId: 3,
    startDate: '2026-12-21T11:00:00',
    endDate: '2026-12-21T11:30:00',
    status: 'HELD',
  },
  {
    feedbackSlotId: 4,
    startDate: '2026-12-21T12:00:00',
    endDate: '2026-12-21T12:30:00',
    status: 'OPEN',
  },
];

const renderDialog = () => {
  slotsQuery.mockReturnValue({ data: slots, isLoading: false });
  render(
    <AdminLiveMentoringSlotDialog
      mentorId={21}
      mentorLabel="렛츠멘토"
      onClose={vi.fn()}
    />,
  );
};

afterEach(() => {
  slotsQuery.mockReset();
  createSlotsMock.mockReset();
  deleteSlotsMock.mockReset();
  snackbarMock.mockReset();
});

describe('AdminLiveMentoringSlotDialog', () => {
  it('그 멘토의 앞으로 4주 슬롯을 날짜별로 상태와 함께 보여 준다', () => {
    renderDialog();

    const [mentorId, range] = slotsQuery.mock.calls[0];
    expect(mentorId).toBe(21);
    expect(range.startDate).toMatch(/T00:00:00$/);
    expect(
      new Date(range.endDate).getTime() - new Date(range.startDate).getTime(),
    ).toBe(28 * 24 * 60 * 60 * 1000);

    expect(screen.getByText(/2026\.12\.20/)).toBeInTheDocument();
    expect(screen.getByText(/2026\.12\.21/)).toBeInTheDocument();
    expect(screen.getByText('예약됨')).toBeInTheDocument();
    expect(screen.getByText('결제 대기')).toBeInTheDocument();
    expect(screen.getAllByText('열림')).toHaveLength(2);
  });

  it('OPEN 이 아닌 슬롯은 체크할 수 없다', () => {
    renderDialog();

    const checkboxes = screen.getAllByRole('checkbox');
    // 날짜·시각 순: 12-20 10:00 OPEN, 12-21 10:00 RESERVED, 11:00 HELD, 12:00 OPEN
    expect(checkboxes.map((c) => (c as HTMLInputElement).disabled)).toEqual([
      false,
      true,
      true,
      false,
    ]);
  });

  it('체크한 OPEN 슬롯의 id 로 삭제를 요청한다', () => {
    renderDialog();

    const deleteButton = screen.getByRole('button', { name: '선택 삭제 (0)' });
    expect(deleteButton).toBeDisabled();

    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[3]);
    fireEvent.click(screen.getByRole('button', { name: '선택 삭제 (2)' }));

    const [variables, options] = deleteSlotsMock.mock.calls[0];
    expect(variables).toEqual({ mentorId: 21, slotIds: [1, 4] });
    act(() => options.onError({ message: '예약된 슬롯입니다.' }));
    expect(snackbarMock).toHaveBeenCalledWith('예약된 슬롯입니다.');
  });

  it('날짜·시작·종료를 30분 슬롯 목록으로 바꿔 추가를 요청한다', () => {
    renderDialog();

    fireEvent.change(screen.getByLabelText('날짜'), {
      target: { value: '2026-12-22' },
    });
    fireEvent.change(screen.getByLabelText('시작'), {
      target: { value: '14:00' },
    });
    fireEvent.change(screen.getByLabelText('종료'), {
      target: { value: '15:00' },
    });
    fireEvent.click(screen.getByRole('button', { name: '추가' }));

    const [variables, options] = createSlotsMock.mock.calls[0];
    expect(variables).toEqual({
      mentorId: 21,
      slots: [
        { startDate: '2026-12-22T14:00:00', endDate: '2026-12-22T14:30:00' },
        { startDate: '2026-12-22T14:30:00', endDate: '2026-12-22T15:00:00' },
      ],
    });
    act(() => options.onSuccess());
    expect(snackbarMock).toHaveBeenCalledWith('일정 2개를 열었습니다.');
  });

  it('입력이 맞지 않으면 요청하지 않고 이유를 보여 준다', () => {
    renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '추가' }));

    expect(createSlotsMock).not.toHaveBeenCalled();
    expect(
      screen.getByText('날짜와 시작·종료 시각을 모두 넣어 주세요.'),
    ).toBeInTheDocument();
  });
});
