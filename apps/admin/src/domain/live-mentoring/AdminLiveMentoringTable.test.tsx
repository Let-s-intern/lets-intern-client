import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AdminLiveMentoring } from '@/api/live-mentoring/liveMentoringSchema';

const listQuery = vi.fn();
const closeMock = vi.fn();
const updateThumbnailMock = vi.fn();
const updatePricesMock = vi.fn();
const snackbarMock = vi.fn();
const settingsQuery = vi.fn();
const saveSettingsMock = vi.fn();
const createOpeningMock = vi.fn();

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringListQuery: (params: unknown) => listQuery(params),
  useCloseLiveMentoringOpeningMutation: () => ({
    mutate: closeMock,
    isPending: false,
  }),
  useUpdateAdminLiveMentoringThumbnailMutation: () => ({
    mutate: updateThumbnailMock,
    isPending: false,
  }),
  useUpdateAdminLiveMentoringPricesMutation: () => ({
    mutate: updatePricesMock,
    isPending: false,
  }),
  useAdminLiveMentoringSettingsQuery: (mentorId: number | null) =>
    settingsQuery(mentorId),
  useSaveAdminLiveMentoringSettingsMutation: () => ({
    mutate: saveSettingsMock,
    isPending: false,
  }),
  useCreateAdminLiveMentoringOpeningMutation: () => ({
    mutate: createOpeningMock,
    isPending: false,
  }),
  useCreateAdminLiveMentoringSlotsMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
  useDeleteAdminLiveMentoringSlotsMutation: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

const slotsQuery = vi.fn();
vi.mock('@/api/feedback/feedback', () => ({
  useMentorFeedbackSlotsQuery: (mentorId: number, range: unknown) =>
    slotsQuery(mentorId, range),
}));

vi.mock('@/api/mentor/mentor', () => ({
  useAdminUserMentorListQuery: () => ({
    data: { mentorList: [{ id: 99, name: '새멘토', nickname: null }] },
    isLoading: false,
  }),
}));

// 업로드는 모달 테스트(`ui/ThumbnailEditModal.test.tsx`)에서 따로 검증한다.
vi.mock('@/api/file', () => ({ uploadFile: vi.fn() }));

vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar: snackbarMock }),
}));

import AdminLiveMentoringTable from './AdminLiveMentoringTable';

const draftRow: AdminLiveMentoring = {
  liveMentoringId: 10,
  mentorId: 21,
  mentorNickname: '렛츠멘토',
  mentorProfileImage: null,
  title: '이력서 피드백',
  status: 'DRAFT',
  categories: ['RESUME', 'PORTFOLIO'],
  hasDetailPage: true,
  createDate: '2026-08-03T12:00:00',
  lastModifiedDate: '2026-08-03T12:00:00',
  currentOpening: null,
  upcomingParticipantCount: 3,
  mentorReviewCount: 12,
};

const approvedRow: AdminLiveMentoring = {
  ...draftRow,
  liveMentoringId: 11,
  mentorNickname: '오픈멘토',
  status: 'APPROVED',
  currentOpening: {
    openingId: 100,
    status: 'OPEN',
    durationPrices: [
      { duration: 30, price: 35000 },
      { duration: 60, price: 60000 },
    ],
    openedAt: '2026-08-04T14:30:00',
    closedAt: null,
    closeReason: null,
    closedByUserId: null,
    createDate: '2026-08-04T14:30:00',
    lastModifiedDate: '2026-08-04T14:30:00',
  },
};

/** 필터 칩과 행 액션·상태 배지가 같은 단어를 쓰므로 늘 영역을 좁혀 찾는다. */
const filterBar = () => screen.getByRole('group', { name: '상태 필터' });

const renderTable = (rows: AdminLiveMentoring[]) => {
  listQuery.mockReturnValue({
    data: {
      liveMentoringList: rows,
      pageInfo: {
        pageNum: 0,
        pageSize: 20,
        totalElements: rows.length,
        totalPages: 1,
      },
    },
    isLoading: false,
    isError: false,
  });
  return render(<AdminLiveMentoringTable />);
};

afterEach(() => {
  listQuery.mockReset();
  closeMock.mockReset();
  updateThumbnailMock.mockReset();
  updatePricesMock.mockReset();
  snackbarMock.mockReset();
  settingsQuery.mockReset();
  saveSettingsMock.mockReset();
  createOpeningMock.mockReset();
});

describe('AdminLiveMentoringTable — 조회', () => {
  it('기본 필터는 전체이고, 1-based 페이지로 요청한다', () => {
    renderTable([draftRow]);

    expect(listQuery).toHaveBeenCalledWith({
      opened: undefined,
      page: 1,
      size: 20,
    });
  });

  it('오픈중 필터는 열린 개설이 있는 상품으로 다시 조회한다', () => {
    renderTable([draftRow]);

    fireEvent.click(
      within(filterBar()).getByRole('button', { name: '오픈중' }),
    );

    expect(listQuery).toHaveBeenLastCalledWith({
      opened: true,
      page: 1,
      size: 20,
    });
  });

  it('미오픈 필터는 열린 개설이 없는 상품으로 다시 조회한다', () => {
    renderTable([draftRow]);

    fireEvent.click(
      within(filterBar()).getByRole('button', { name: '미오픈' }),
    );

    expect(listQuery).toHaveBeenLastCalledWith({
      opened: false,
      page: 1,
      size: 20,
    });
  });

  it('전체 필터는 opened 파라미터를 보내지 않는다', () => {
    renderTable([draftRow]);

    fireEvent.click(
      within(filterBar()).getByRole('button', { name: '오픈중' }),
    );
    fireEvent.click(within(filterBar()).getByRole('button', { name: '전체' }));

    expect(listQuery).toHaveBeenLastCalledWith({
      opened: undefined,
      page: 1,
      size: 20,
    });
  });

  it('상품 정보를 한글 라벨로 렌더한다', () => {
    renderTable([draftRow]);

    expect(screen.getByText('렛츠멘토')).toBeInTheDocument();
    expect(screen.getByText('이력서 피드백')).toBeInTheDocument();
    expect(screen.getByText('이력서 · 포트폴리오')).toBeInTheDocument();
  });

  /*
    LC-3336 — 배지는 상품 상태가 아니라 열린 개설이 있는지로 가른다.
    승인 절차가 없어진 뒤로 새 상품은 처음부터 APPROVED 라 상품 상태로는 구분이 안 된다.
  */
  it('열린 개설이 있으면 오픈중, 없으면 미오픈으로 표시한다', () => {
    const notOpenedRow: AdminLiveMentoring = {
      ...approvedRow,
      liveMentoringId: 12,
      mentorNickname: '미개설멘토',
      currentOpening: null,
    };
    renderTable([approvedRow, notOpenedRow, draftRow]);

    const badgeOf = (nickname: string) =>
      within(
        screen.getByText(nickname).closest('tr') as HTMLElement,
      ).getAllByRole('cell')[3].textContent;

    expect(badgeOf('오픈멘토')).toBe('오픈중');
    // 상품 상태가 APPROVED 여도 개설이 없으면 팔고 있지 않다.
    expect(badgeOf('미개설멘토')).toBe('미오픈');
    expect(badgeOf('렛츠멘토')).toBe('미오픈');
    expect(
      within(screen.getByRole('table')).queryByText('오픈 중'),
    ).not.toBeInTheDocument();
  });

  it('LC-3336 에 추가된 유형도 한글 라벨로 렌더한다', () => {
    renderTable([
      {
        ...draftRow,
        categories: ['CAREER_COFFEE_CHAT', 'INTERVIEW', 'EXPERIENCE'],
      },
    ]);

    expect(
      screen.getByText('커리어 커피챗 · 면접 준비, 모의 면접 · 경험 정리'),
    ).toBeInTheDocument();
  });

  /** 기간이 빠지고 가격만 남은 칸이라 헤더도 "가격" 으로 부른다. */
  it('개설 칸의 헤더를 가격으로 표기한다', () => {
    renderTable([approvedRow]);

    const headers = within(screen.getByRole('table'))
      .getAllByRole('columnheader')
      .map((header) => header.textContent);

    expect(headers).toEqual([
      '멘토',
      '상품명',
      '썸네일',
      '상태',
      '타입',
      '상세',
      '가격',
      '최종 수정',
      '관리',
    ]);
  });

  it('현재 개설의 진행시간별 가격을 보여준다', () => {
    renderTable([approvedRow]);

    expect(
      screen.getByText('30분 35,000원 / 60분 60,000원'),
    ).toBeInTheDocument();
  });

  /**
   * 슬롯 오픈 전환으로 개설에서 모집 기간이 사라졌다. 기간 표기와,
   * 기간이 지나도 OPEN 으로 남는 상황을 알리던 만료 경고를 함께 걷어냈다.
   */
  it('기간과 만료 경고를 노출하지 않는다', () => {
    renderTable([approvedRow]);

    const table = screen.getByRole('table');
    expect(within(table).queryByText(/\d{4}-\d{2}-\d{2} ~ /)).toBeNull();
    expect(within(table).queryByText(/기간 만료/)).toBeNull();
    expect(within(table).queryByText(/종료 처리 안 됨/)).toBeNull();
  });

  it('목록이 비면 빈 상태 문구를 한 행으로 펼쳐 노출한다', () => {
    renderTable([]);

    const emptyCell = screen.getByText('해당 조건의 상품이 없습니다.');
    expect(emptyCell).toBeInTheDocument();
    // 빈 상태도 썸네일 칸을 포함한 9칸을 그대로 덮는다.
    expect(emptyCell).toHaveAttribute('colspan', '9');
    expect(
      within(screen.getByRole('table')).getAllByRole('columnheader'),
    ).toHaveLength(9);
  });
});

describe('AdminLiveMentoringTable — 액션', () => {
  it('백엔드에 없는 승인·반려 버튼은 어떤 상태 행에도 없다', () => {
    renderTable([draftRow, approvedRow]);

    const table = screen.getByRole('table');
    expect(
      within(table).queryByRole('button', { name: '승인' }),
    ).not.toBeInTheDocument();
    expect(
      within(table).queryByRole('button', { name: '반려' }),
    ).not.toBeInTheDocument();
  });

  it('개설 중(OPEN)인 행에만 강제 종료 버튼이 있다', () => {
    renderTable([draftRow, approvedRow]);

    const table = screen.getByRole('table');
    expect(
      within(table).getAllByRole('button', { name: '개설 강제 종료' }),
    ).toHaveLength(1);
  });

  it('강제 종료는 확인 모달을 거친 뒤 개설 id 로 호출한다', () => {
    renderTable([approvedRow]);

    fireEvent.click(
      within(screen.getByRole('table')).getByRole('button', {
        name: '개설 강제 종료',
      }),
    );
    // 모달이 먼저 뜨고, 이 시점에는 요청이 나가지 않는다.
    expect(closeMock).not.toHaveBeenCalled();
    expect(
      screen.getByText('이 개설을 강제로 종료합니다.'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '강제 종료' }));
    expect(closeMock).toHaveBeenCalledTimes(1);
    expect(closeMock.mock.calls[0][0]).toBe(100);
  });

  it('취소하면 아무 요청도 보내지 않는다', () => {
    renderTable([approvedRow]);

    fireEvent.click(
      within(screen.getByRole('table')).getByRole('button', {
        name: '개설 강제 종료',
      }),
    );
    fireEvent.click(screen.getByRole('button', { name: '취소' }));

    expect(closeMock).not.toHaveBeenCalled();
    expect(
      screen.queryByText('이 개설을 강제로 종료합니다.'),
    ).not.toBeInTheDocument();
  });
});

describe('AdminLiveMentoringTable — 멘토별 참여자', () => {
  it('onSelectMentor 를 주면 행마다 참여자 보기를 내걸고 멘토 id 를 넘긴다', () => {
    const onSelectMentor = vi.fn();
    listQuery.mockReturnValue({
      data: {
        liveMentoringList: [draftRow],
        pageInfo: {
          pageNum: 0,
          pageSize: 20,
          totalElements: 1,
          totalPages: 1,
        },
      },
      isLoading: false,
      isError: false,
    });
    render(<AdminLiveMentoringTable onSelectMentor={onSelectMentor} />);

    fireEvent.click(
      within(screen.getByRole('table')).getByRole('button', {
        name: '참여자 보기 (예정 3명)',
      }),
    );
    expect(onSelectMentor).toHaveBeenCalledWith(draftRow.mentorId);
  });

  it('onSelectMentor 가 없으면 버튼을 내걸지 않는다', () => {
    renderTable([draftRow]);
    expect(
      screen.queryByRole('button', { name: /참여자 보기/ }),
    ).not.toBeInTheDocument();
  });

  it('onSelectMentorReviews 를 주면 행마다 후기 관리를 내걸고 멘토 id 를 넘긴다', () => {
    const onSelectMentorReviews = vi.fn();
    listQuery.mockReturnValue({
      data: {
        liveMentoringList: [draftRow],
        pageInfo: {
          pageNum: 0,
          pageSize: 20,
          totalElements: 1,
          totalPages: 1,
        },
      },
      isLoading: false,
      isError: false,
    });
    render(
      <AdminLiveMentoringTable onSelectMentorReviews={onSelectMentorReviews} />,
    );

    fireEvent.click(
      within(screen.getByRole('table')).getByRole('button', {
        name: '후기 관리 (12건)',
      }),
    );
    expect(onSelectMentorReviews).toHaveBeenCalledWith(draftRow.mentorId);
  });

  it('onEditMentor 를 주면 멘토 이름 밑에 멘토 수정을 내걸고 멘토 id 를 넘긴다', () => {
    const onEditMentor = vi.fn();
    listQuery.mockReturnValue({
      data: {
        liveMentoringList: [draftRow],
        pageInfo: {
          pageNum: 0,
          pageSize: 20,
          totalElements: 1,
          totalPages: 1,
        },
      },
      isLoading: false,
      isError: false,
    });
    render(<AdminLiveMentoringTable onEditMentor={onEditMentor} />);

    fireEvent.click(screen.getByRole('button', { name: '멘토 수정' }));
    expect(onEditMentor).toHaveBeenCalledWith(draftRow.mentorId);
  });

  it('onEditMentor 가 없으면 멘토 수정을 내걸지 않는다', () => {
    renderTable([draftRow]);
    expect(
      screen.queryByRole('button', { name: '멘토 수정' }),
    ).not.toBeInTheDocument();
  });

  it('상세페이지 수정을 누르면 그 멘토 id 로 onEditDetailPage 를 부른다', () => {
    const onEditDetailPage = vi.fn();
    renderTable([draftRow]);
    cleanup();
    render(<AdminLiveMentoringTable onEditDetailPage={onEditDetailPage} />);

    fireEvent.click(screen.getByRole('button', { name: '상세페이지 수정' }));
    expect(onEditDetailPage).toHaveBeenCalledWith(draftRow.mentorId);
  });
});

describe('AdminLiveMentoringTable — 썸네일', () => {
  it('썸네일이 없으면 프로필 사진을 쓴다고 단어로 표시한다', () => {
    renderTable([draftRow]);

    expect(screen.getByText('없음(프로필 사진 사용)')).toBeInTheDocument();
  });

  it('썸네일이 있으면 이미지를 보여준다', () => {
    renderTable([{ ...draftRow, thumbnail: 'https://cdn.test/t.png' }]);

    expect(screen.getByAltText('렛츠멘토 썸네일')).toHaveAttribute(
      'src',
      'https://cdn.test/t.png',
    );
    expect(screen.queryByText('없음(프로필 사진 사용)')).toBeNull();
  });

  it('썸네일 수정을 누르면 그 멘토의 수정 모달이 열린다', () => {
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '썸네일 수정' }));

    expect(
      screen.getByRole('dialog', { name: '렛츠멘토 · 썸네일 수정' }),
    ).toBeInTheDocument();
  });
});

describe('AdminLiveMentoringTable — 가격 조정', () => {
  const adjustedRow: AdminLiveMentoring = {
    ...approvedRow,
    priceOverrides: [{ duration: 30, price: 35000 }],
    defaultPrices: [
      { duration: 30, price: 39000 },
      { duration: 60, price: 69000 },
    ],
  };

  it('조정된 멘토만 가격 열에 가격 조정됨을 표시한다', () => {
    renderTable([adjustedRow, { ...draftRow, priceOverrides: [] }]);

    expect(screen.getAllByText('가격 조정됨')).toHaveLength(1);
    const adjustedCell = within(
      screen.getByText('오픈멘토').closest('tr') as HTMLElement,
    ).getAllByRole('cell')[6];
    expect(adjustedCell).toHaveTextContent('가격 조정됨');
    expect(adjustedCell).toHaveTextContent('30분 35,000원 / 60분 60,000원');
  });

  it('옛 응답처럼 priceOverrides 가 없으면 표시하지 않는다', () => {
    renderTable([approvedRow]);

    expect(screen.queryByText('가격 조정됨')).not.toBeInTheDocument();
  });

  it('열린 개설이 없는 멘토도 가격 조정을 누를 수 있다', () => {
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '가격 조정' }));

    expect(
      screen.getByRole('dialog', { name: '렛츠멘토 · 가격 조정' }),
    ).toBeInTheDocument();
  });

  it('저장하면 서버에 보내고 안내 후 모달을 닫는다', () => {
    updatePricesMock.mockImplementation((_vars, options) =>
      options.onSuccess(),
    );
    renderTable([adjustedRow]);

    fireEvent.click(screen.getByRole('button', { name: '가격 조정' }));
    fireEvent.change(screen.getByLabelText('60분'), {
      target: { value: '80000' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(updatePricesMock.mock.calls[0][0]).toEqual({
      mentorId: 21,
      prices: [
        { duration: 30, price: 35000 },
        { duration: 60, price: 80000 },
      ],
    });
    expect(snackbarMock).toHaveBeenCalledWith('가격을 저장했습니다.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('AdminLiveMentoringTable — 상품 설정 (LC-3757)', () => {
  it('멘토 칸의 상품 설정을 누르면 그 멘토의 설정 다이얼로그가 열리고, 저장하면 안내 후 닫힌다', () => {
    settingsQuery.mockReturnValue({
      data: {
        liveMentoringId: 10,
        nickname: '렛츠멘토',
        title: '이력서 피드백',
        thumbnail: null,
        status: 'DRAFT',
        categories: ['RESUME'],
        durations: [30],
      },
      isLoading: false,
      isError: false,
    });
    saveSettingsMock.mockImplementation((_vars, options) =>
      options.onSuccess(),
    );
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '상품 설정' }));

    expect(settingsQuery).toHaveBeenCalledWith(21);
    expect(
      screen.getByRole('dialog', { name: '렛츠멘토 · 상품 설정' }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(snackbarMock).toHaveBeenCalledWith('상품 설정을 저장했습니다.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('AdminLiveMentoringTable — 새 상품 만들기 (LC-3757)', () => {
  it('표 위 버튼으로 멘토를 고르면 그 멘토로 상품 설정 다이얼로그가 열린다', () => {
    settingsQuery.mockReturnValue({
      data: {
        liveMentoringId: null,
        nickname: '새멘토',
        title: null,
        thumbnail: null,
        status: null,
        categories: [],
        durations: [],
      },
      isLoading: false,
      isError: false,
    });
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '새 상품 만들기' }));
    fireEvent.click(screen.getByRole('button', { name: '새멘토' }));

    expect(settingsQuery).toHaveBeenCalledWith(99);
    expect(
      screen.getByRole('dialog', { name: '새멘토 · 새 상품 만들기' }),
    ).toBeInTheDocument();
  });
});

describe('AdminLiveMentoringTable — 개설하기 (LC-3757)', () => {
  const openingSettings = {
    data: {
      liveMentoringId: 10,
      nickname: '렛츠멘토',
      title: '이력서 피드백',
      thumbnail: null,
      status: 'APPROVED',
      categories: ['RESUME'],
      durations: [30],
    },
    isLoading: false,
    isError: false,
  };

  it('열린 개설이 없는 행에만 개설하기 버튼이 있다', () => {
    renderTable([approvedRow, draftRow]);

    const actionsOf = (nickname: string) =>
      within(screen.getByText(nickname).closest('tr') as HTMLElement);

    expect(
      actionsOf('렛츠멘토').getByRole('button', { name: '개설하기' }),
    ).toBeInTheDocument();
    expect(
      actionsOf('오픈멘토').queryByRole('button', { name: '개설하기' }),
    ).not.toBeInTheDocument();
  });

  it('확인하면 개설하고 안내한다', () => {
    settingsQuery.mockReturnValue(openingSettings);
    createOpeningMock.mockImplementation((_vars, options) =>
      options.onSuccess(),
    );
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '개설하기' }));
    const dialog = screen.getByRole('dialog', {
      name: '렛츠멘토 · 개설하기',
    });
    fireEvent.click(within(dialog).getByRole('button', { name: '개설하기' }));

    expect(createOpeningMock.mock.calls[0][0].mentorId).toBe(21);
    expect(snackbarMock).toHaveBeenCalledWith('개설했습니다.');
  });

  it('실패하면 서버 메시지를 알림으로 보여 준다', () => {
    settingsQuery.mockReturnValue(openingSettings);
    createOpeningMock.mockImplementation((_vars, options) =>
      options.onError({ message: '이미 열려 있습니다.' }),
    );
    renderTable([draftRow]);

    fireEvent.click(screen.getByRole('button', { name: '개설하기' }));
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: '개설하기',
      }),
    );

    expect(snackbarMock).toHaveBeenCalledWith('이미 열려 있습니다.');
  });
});

describe('AdminLiveMentoringTable — 일정 관리 (LC-3757)', () => {
  it('개설 여부와 상관없이 행마다 일정 관리를 두고, 누르면 그 멘토의 일정 다이얼로그가 열린다', () => {
    slotsQuery.mockReturnValue({ data: [], isLoading: false });
    renderTable([approvedRow, draftRow]);

    const buttons = screen.getAllByRole('button', { name: '일정 관리' });
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[0]);

    expect(slotsQuery.mock.calls[0][0]).toBe(21);
    expect(
      screen.getByRole('dialog', { name: '오픈멘토 · 일정 관리' }),
    ).toBeInTheDocument();
  });
});
