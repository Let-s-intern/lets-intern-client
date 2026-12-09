import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * 슬롯 오픈 기간 게이팅 한시 예외(김소희 멘토, userId 3434)를 고정한다.
 * 예외 멘토만 `slotOpenWindow` 가 null 이 되고, 다른 멘토는 기존대로 게이팅된다.
 */
let mockUserId: number | undefined;
let mockNow = new Date('2026-12-11T12:00:00+09:00');

vi.mock('../constants/mockNow', () => ({
  currentNow: () => mockNow,
}));

vi.mock('@/api/user/user', () => ({
  useUserQuery: () => ({
    data: mockUserId === undefined ? undefined : { userId: mockUserId },
  }),
}));

vi.mock('@/api/feedback/feedback', () => ({
  useFeedbackMentorListWithAttendance: () => ({
    // 먼 미래 미션 → 슬롯 오픈 윈도가 아직 열리지 않은 상태(게이팅 대상)
    data: [
      {
        feedbackId: 1,
        startDate: '2099-01-12T10:00:00',
        endDate: '2099-01-12T10:30:00',
        meetingUrl: null,
        mentorStatus: 'PENDING',
        menteeStatus: 'PENDING',
        status: 'RESERVED',
        programTitle: '챌린지',
        menteeName: '멘티',
        missionStartDate: '2099-01-10T00:00:00',
        missionEndDate: '2099-01-17T23:59:59',
      },
    ],
    isLoading: false,
  }),
  useFeedbackMentorSlotsQuery: () => ({
    data: { feedbackSlotList: [] },
    isLoading: false,
  }),
}));

import { useLiveFeedbackData } from '../hooks/useLiveFeedbackData';

describe('슬롯 오픈 게이팅 한시 예외', () => {
  beforeEach(() => {
    mockUserId = undefined;
    mockNow = new Date('2026-12-11T12:00:00+09:00');
  });

  it('예외 멘토(3434)는 슬롯 오픈 윈도가 null 이라 게이팅되지 않는다', () => {
    mockUserId = 3434;
    const { result } = renderHook(() => useLiveFeedbackData());
    expect(result.current.slotOpenWindow).toBeNull();
  });

  it('예외 멘토도 만료 시각(12/15 00:00 KST) 이후에는 게이팅된다', () => {
    mockUserId = 3434;
    mockNow = new Date('2026-12-15T00:00:00+09:00');
    const { result } = renderHook(() => useLiveFeedbackData());
    expect(result.current.slotOpenWindow).not.toBeNull();
  });

  it('다른 멘토는 기존대로 슬롯 오픈 윈도로 게이팅된다', () => {
    mockUserId = 1;
    const { result } = renderHook(() => useLiveFeedbackData());
    expect(result.current.slotOpenWindow).not.toBeNull();
  });

  it('사용자 정보가 아직 없으면 기존대로 게이팅된다', () => {
    const { result } = renderHook(() => useLiveFeedbackData());
    expect(result.current.slotOpenWindow).not.toBeNull();
  });
});
