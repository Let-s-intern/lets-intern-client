import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

const patchMock = vi.fn().mockResolvedValue({ data: {} });
const putMock = vi.fn().mockResolvedValue({ data: {} });
const getMock = vi.fn();
const postMock = vi.fn().mockResolvedValue({ data: {} });
const deleteMock = vi.fn().mockResolvedValue({ data: {} });

vi.mock('@/utils/axios', () => ({
  default: {
    patch: (...args: unknown[]) => patchMock(...args),
    put: (...args: unknown[]) => putMock(...args),
    get: (...args: unknown[]) => getMock(...args),
    post: (...args: unknown[]) => postMock(...args),
    delete: (...args: unknown[]) => deleteMock(...args),
  },
}));

import * as liveMentoringApi from '../liveMentoring';

const createWrapper = (
  client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  }),
) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

/**
 * 백엔드 `LiveMentoringV1AdminController` 에는 목록 조회와 강제 종료 두 엔드포인트뿐이다.
 * `approve`/`reject` 훅은 존재하지 않는 PATCH 를 호출하므로 완전히 제거되어야 한다.
 */
describe('liveMentoring API', () => {
  it('승인·반려 훅은 더 이상 export 되지 않는다', () => {
    expect(
      (liveMentoringApi as Record<string, unknown>)
        .useApproveLiveMentoringMutation,
    ).toBeUndefined();
    expect(
      (liveMentoringApi as Record<string, unknown>)
        .useRejectLiveMentoringMutation,
    ).toBeUndefined();
  });

  it('예약 조회 훅은 빈 필터를 파라미터에서 빼고 applications 를 호출한다', async () => {
    getMock.mockResolvedValue({
      data: {
        data: {
          reservationList: [],
          pageInfo: {
            pageNum: 0,
            pageSize: 20,
            totalElements: 0,
            totalPages: 0,
          },
        },
      },
    });

    const { result } = renderHook(
      () =>
        liveMentoringApi.useAdminLiveMentoringReservationsQuery({
          mentorId: 21,
          reservationStartDate: '',
          size: 100,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith('/admin/live-mentoring/applications', {
      params: { mentorId: 21, page: 1, size: 100 },
    });
  });

  it('예약 조회 훅은 enabled 가 false 면 호출하지 않는다', () => {
    getMock.mockClear();
    renderHook(
      () => liveMentoringApi.useAdminLiveMentoringReservationsQuery({}, false),
      { wrapper: createWrapper() },
    );
    expect(getMock).not.toHaveBeenCalled();
  });

  it('참여자 조회 훅은 mentorId 를 주면 그 멘토 건만 요청한다', async () => {
    getMock.mockResolvedValue({
      data: {
        data: {
          participantList: [],
          pageInfo: {
            pageNum: 0,
            pageSize: 20,
            totalElements: 0,
            totalPages: 0,
          },
        },
      },
    });

    const { result } = renderHook(
      () =>
        liveMentoringApi.useAdminLiveMentoringParticipantsQuery({
          mentorId: 21,
        }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith('/admin/live-mentoring/participants', {
      params: { mentorId: 21, page: 1, size: 20 },
    });
  });

  it('참여자 조회 훅은 mentorId 가 없으면 전체를 요청한다', async () => {
    getMock.mockClear();
    getMock.mockResolvedValue({
      data: {
        data: {
          participantList: [],
          pageInfo: {
            pageNum: 0,
            pageSize: 20,
            totalElements: 0,
            totalPages: 0,
          },
        },
      },
    });

    const { result } = renderHook(
      () => liveMentoringApi.useAdminLiveMentoringParticipantsQuery(),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith('/admin/live-mentoring/participants', {
      params: { page: 1, size: 20 },
    });
  });

  it('매출 조회 훅은 멘토를 넘기고 일별 매출을 돌려준다', async () => {
    getMock.mockClear();
    const day = {
      date: '2026-11-23',
      paidAmount: 39000,
      paidCount: 2,
      refundAmount: 19500,
      refundCount: 1,
    };
    getMock.mockResolvedValue({ data: { data: { dailySalesList: [day] } } });

    const { result } = renderHook(
      () => liveMentoringApi.useAdminLiveMentoringSalesQuery(21),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith('/admin/live-mentoring/sales', {
      params: { mentorId: 21 },
    });
    expect(result.current.data?.dailySalesList).toEqual([day]);
  });

  it('강제 종료 훅은 개설 id 로 close 엔드포인트를 호출한다', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useCloseLiveMentoringOpeningMutation(),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate(100);
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(patchMock).toHaveBeenCalledWith(
      '/admin/live-mentoring/openings/100/close',
    );
  });

  it('썸네일 수정 훅은 멘토 id 로 thumbnail 엔드포인트에 값을 보낸다', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useUpdateAdminLiveMentoringThumbnailMutation(),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, thumbnail: null });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(patchMock).toHaveBeenCalledWith(
      '/admin/live-mentoring/mentors/7/thumbnail',
      { thumbnail: null },
    );
  });

  it('가격 조정 훅은 멘토 id 로 prices 엔드포인트에 진행시간별 가격 목록을 PUT 한다', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useUpdateAdminLiveMentoringPricesMutation(),
      { wrapper: createWrapper() },
    );
    const prices = [
      { duration: 30, price: 45000 },
      { duration: 60, price: 80000 },
    ];

    act(() => {
      result.current.mutate({ mentorId: 7, prices });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(putMock).toHaveBeenCalledWith(
      '/admin/live-mentoring/mentors/7/prices',
      { prices },
    );
  });

  it('가격 조정 훅은 빈 목록도 그대로 보낸다(모든 조정 해제)', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useUpdateAdminLiveMentoringPricesMutation(),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, prices: [] });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(putMock).toHaveBeenLastCalledWith(
      '/admin/live-mentoring/mentors/7/prices',
      { prices: [] },
    );
  });
});

describe('liveMentoring API — 어드민 대리 운영 (LC-3757)', () => {
  const settings = {
    title: '이력서 첨삭',
    categories: ['RESUME' as const],
    durations: [30, 60],
    thumbnail: null,
  };

  it('설정 조회 훅은 멘토 id 로 settings 를 GET 하고 빈 상품 응답도 파싱한다', async () => {
    getMock.mockResolvedValue({
      data: {
        data: {
          liveMentoringId: null,
          nickname: '렛츠멘토',
          profileImage: null,
          careers: [],
          title: null,
          thumbnail: null,
          status: null,
          categories: [],
          durations: [],
        },
      },
    });

    const { result } = renderHook(
      () => liveMentoringApi.useAdminLiveMentoringSettingsQuery(7),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(getMock).toHaveBeenCalledWith(
      '/admin/live-mentoring/mentors/7/settings',
    );
    expect(result.current.data?.liveMentoringId).toBeNull();
    expect(result.current.data?.nickname).toBe('렛츠멘토');
  });

  it('설정 조회 훅은 mentorId 가 null 이면 호출하지 않는다', () => {
    getMock.mockClear();
    renderHook(
      () => liveMentoringApi.useAdminLiveMentoringSettingsQuery(null),
      {
        wrapper: createWrapper(),
      },
    );
    expect(getMock).not.toHaveBeenCalled();
  });

  it('설정 저장 훅은 settings 에 PUT 하고 상품 목록·설정 쿼리를 무효화한다', async () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(
      () => liveMentoringApi.useSaveAdminLiveMentoringSettingsMutation(),
      { wrapper: createWrapper(client) },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, settings });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(putMock).toHaveBeenLastCalledWith(
      '/admin/live-mentoring/mentors/7/settings',
      settings,
    );
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: liveMentoringApi.ADMIN_LIVE_MENTORING_QUERY_KEY,
    });
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: liveMentoringApi.ADMIN_LIVE_MENTORING_SETTINGS_QUERY_KEY,
    });
  });

  it('강제 개설 훅은 openings 에 설정 값을 POST 한다', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useCreateAdminLiveMentoringOpeningMutation(),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, settings });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenLastCalledWith(
      '/admin/live-mentoring/mentors/7/openings',
      settings,
    );
  });

  it('슬롯 생성 훅은 slots 에 배열을 POST 하고 멘토 슬롯 쿼리를 무효화한다', async () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const slots = [
      { startDate: '2026-12-20T10:00:00', endDate: '2026-12-20T10:30:00' },
    ];
    const { result } = renderHook(
      () => liveMentoringApi.useCreateAdminLiveMentoringSlotsMutation(),
      { wrapper: createWrapper(client) },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, slots });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(postMock).toHaveBeenLastCalledWith(
      '/admin/live-mentoring/mentors/7/slots',
      slots,
    );
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ['mentorFeedbackSlots'],
    });
  });

  it('슬롯 삭제 훅은 id 목록을 DELETE 바디(data)로 보낸다', async () => {
    const { result } = renderHook(
      () => liveMentoringApi.useDeleteAdminLiveMentoringSlotsMutation(),
      { wrapper: createWrapper() },
    );

    act(() => {
      result.current.mutate({ mentorId: 7, slotIds: [1, 2] });
    });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteMock).toHaveBeenCalledWith(
      '/admin/live-mentoring/mentors/7/slots',
      { data: [1, 2] },
    );
  });
});
