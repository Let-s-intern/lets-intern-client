import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { FeedbackSlotVo } from '@/api/feedback/feedbackSchema';

const slotsQuery = vi.fn();
const refetchMock = vi.fn();
const createSlotsMock = vi.fn();
const deleteSlotsMock = vi.fn();
const snackbarMock = vi.fn();

vi.mock('@/api/feedback/feedback', () => ({
  useMentorFeedbackSlotsQuery: (mentorId: number, range: unknown) =>
    slotsQuery(mentorId, range),
}));

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useCreateAdminLiveMentoringSlotsMutation: () => ({
    mutateAsync: createSlotsMock,
  }),
  useDeleteAdminLiveMentoringSlotsMutation: () => ({
    mutateAsync: deleteSlotsMock,
  }),
}));

vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar: snackbarMock }),
}));

import AdminLiveMentoringSlotDialog from './AdminLiveMentoringSlotDialog';

const slots: FeedbackSlotVo[] = [
  {
    feedbackSlotId: 1,
    startDate: '2026-12-18T10:00:00',
    endDate: '2026-12-18T10:30:00',
    status: 'OPEN',
  },
  {
    feedbackSlotId: 2,
    startDate: '2026-12-18T11:00:00',
    endDate: '2026-12-18T11:30:00',
    status: 'RESERVED',
  },
  {
    feedbackSlotId: 3,
    startDate: '2026-12-18T11:30:00',
    endDate: '2026-12-18T12:00:00',
    status: 'HELD',
  },
];

const queryResult = { data: slots, isError: false, refetch: refetchMock };

const renderDialog = (onClose = vi.fn()) => {
  render(
    <AdminLiveMentoringSlotDialog
      mentorId={21}
      mentorLabel="렛츠멘토"
      onClose={onClose}
    />,
  );
  return onClose;
};

const cell = (label: string) => screen.getByRole('button', { name: label });
const changedText = (count: number) => screen.getByText(`변경사항 ${count}개`);

beforeEach(() => {
  // 2026-12-17(목) 12:00. 이번 주는 12.14(월) ~ 12.20(일)
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-17T12:00:00'));
  slotsQuery.mockReturnValue(queryResult);
  refetchMock.mockResolvedValue({});
  createSlotsMock.mockResolvedValue({});
  deleteSlotsMock.mockResolvedValue({});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  slotsQuery.mockReset();
  refetchMock.mockReset();
  createSlotsMock.mockReset();
  deleteSlotsMock.mockReset();
  snackbarMock.mockReset();
});

describe('AdminLiveMentoringSlotDialog', () => {
  it('보고 있는 주(월 00:00 ~ 다음 월 00:00)만 조회하고, 이전 주로는 못 간다', () => {
    renderDialog();

    expect(screen.getByText('렛츠멘토 · 일정 관리')).toBeInTheDocument();
    expect(slotsQuery).toHaveBeenLastCalledWith(21, {
      startDate: '2026-12-14T00:00:00',
      endDate: '2026-12-21T00:00:00',
    });
    expect(screen.getByRole('button', { name: '이전 주' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: '다음 주' }));

    expect(slotsQuery).toHaveBeenLastCalledWith(21, {
      startDate: '2026-12-21T00:00:00',
      endDate: '2026-12-28T00:00:00',
    });
    expect(screen.getByText('12.21 ~ 12.27')).toBeInTheDocument();
  });

  it('슬롯 상태대로 칸을 그린다', () => {
    renderDialog();

    expect(cell('12.18 (금) 10:00')).toHaveAttribute('aria-pressed', 'true');
    expect(cell('12.18 (금) 11:00')).toHaveTextContent('예약됨');
    expect(cell('12.18 (금) 11:30')).toHaveTextContent('결제 대기');
    expect(cell('12.18 (금) 09:00')).toHaveAttribute('aria-pressed', 'false');
  });

  it('클릭·드래그로 고른 칸을 세고, 되돌리기로 비운다', () => {
    renderDialog();
    expect(changedText(0)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '저장' })).toBeDisabled();

    fireEvent.mouseDown(cell('12.18 (금) 10:00'));
    fireEvent.mouseUp(window);
    expect(cell('12.18 (금) 10:00')).toHaveAttribute('aria-pressed', 'false');
    expect(changedText(1)).toBeInTheDocument();

    fireEvent.mouseDown(cell('12.19 (토) 09:00'));
    fireEvent.mouseEnter(cell('12.19 (토) 09:30'));
    fireEvent.mouseEnter(cell('12.19 (토) 10:00'));
    fireEvent.mouseUp(window);
    expect(cell('12.19 (토) 09:30')).toHaveAttribute('aria-pressed', 'true');
    expect(changedText(4)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '되돌리기' }));
    expect(changedText(0)).toBeInTheDocument();
    expect(cell('12.18 (금) 10:00')).toHaveAttribute('aria-pressed', 'true');
  });

  it('잠긴 칸은 눌러도 바뀌지 않는다', () => {
    renderDialog();

    fireEvent.mouseDown(cell('12.18 (금) 11:00'));
    fireEvent.mouseDown(cell('12.16 (수) 10:00'));

    expect(changedText(0)).toBeInTheDocument();
  });

  it('주를 옮겨도 고른 칸이 남는다', () => {
    renderDialog();

    fireEvent.mouseDown(cell('12.19 (토) 09:00'));
    fireEvent.mouseUp(window);
    fireEvent.click(screen.getByRole('button', { name: '다음 주' }));
    fireEvent.mouseDown(cell('12.21 (월) 09:00'));
    fireEvent.mouseUp(window);
    expect(changedText(2)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '이전 주' }));
    expect(cell('12.19 (토) 09:00')).toHaveAttribute('aria-pressed', 'true');
    expect(changedText(2)).toBeInTheDocument();
  });

  it('추가분을 POST 한 뒤 해제분을 DELETE 하고, 성공하면 변경을 비운다', async () => {
    renderDialog();

    fireEvent.mouseDown(cell('12.19 (토) 09:00'));
    fireEvent.mouseEnter(cell('12.19 (토) 09:30'));
    fireEvent.mouseUp(window);
    fireEvent.mouseDown(cell('12.18 (금) 10:00'));
    fireEvent.mouseUp(window);

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '저장' }));
    });

    expect(createSlotsMock).toHaveBeenCalledWith({
      mentorId: 21,
      slots: [
        { startDate: '2026-12-19T09:00:00', endDate: '2026-12-19T09:30:00' },
        { startDate: '2026-12-19T09:30:00', endDate: '2026-12-19T10:00:00' },
      ],
    });
    expect(deleteSlotsMock).toHaveBeenCalledWith({
      mentorId: 21,
      slotIds: [1],
    });
    expect(createSlotsMock.mock.invocationCallOrder[0]).toBeLessThan(
      deleteSlotsMock.mock.invocationCallOrder[0],
    );
    expect(snackbarMock).toHaveBeenCalledWith('일정을 저장했습니다.');
    expect(changedText(0)).toBeInTheDocument();
  });

  it.each([
    [
      'CONFLICT_FEEDBACK_SLOT',
      '이미 열린 시간이 있습니다. 최신 일정을 다시 불러왔으니 확인 후 다시 저장해 주세요.',
    ],
    [
      'RESERVED_FEEDBACK_SLOT',
      '예약된 일정은 닫을 수 없습니다. 최신 일정을 다시 불러왔습니다.',
    ],
    [
      'FEEDBACK_SLOT_NOT_FOUND',
      '이미 삭제된 일정입니다. 최신 일정을 다시 불러왔습니다.',
    ],
    ['UNKNOWN', '서버가 보낸 메시지'],
  ])(
    '저장이 %s 로 실패하면 안내를 띄우고 다시 읽되 고른 칸은 둔다',
    async (code, message) => {
      createSlotsMock.mockRejectedValue({
        code,
        message: '서버가 보낸 메시지',
      });
      renderDialog();

      fireEvent.mouseDown(cell('12.19 (토) 09:00'));
      fireEvent.mouseUp(window);
      await act(async () => {
        fireEvent.click(screen.getByRole('button', { name: '저장' }));
      });

      expect(screen.getByRole('alert')).toHaveTextContent(message);
      expect(refetchMock).toHaveBeenCalled();
      expect(deleteSlotsMock).not.toHaveBeenCalled();
      expect(cell('12.19 (토) 09:00')).toHaveAttribute('aria-pressed', 'true');
      expect(changedText(1)).toBeInTheDocument();
    },
  );

  it('변경이 있으면 닫기 전에 묻고, 없으면 바로 닫는다', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const onClose = renderDialog();

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.mouseDown(cell('12.19 (토) 09:00'));
    fireEvent.mouseUp(window);
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);

    confirmSpy.mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
