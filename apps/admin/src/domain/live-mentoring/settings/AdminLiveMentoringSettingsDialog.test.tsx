import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AdminLiveMentoringSettings } from '@/api/live-mentoring/liveMentoringSchema';

const settingsQuery = vi.fn();
const saveMock = vi.fn();

vi.mock('@/api/live-mentoring/liveMentoring', () => ({
  useAdminLiveMentoringSettingsQuery: (mentorId: number | null) =>
    settingsQuery(mentorId),
  useSaveAdminLiveMentoringSettingsMutation: () => ({
    mutate: saveMock,
    isPending: false,
  }),
}));

import AdminLiveMentoringSettingsDialog from './AdminLiveMentoringSettingsDialog';

const existing: AdminLiveMentoringSettings = {
  liveMentoringId: 10,
  nickname: '렛츠멘토',
  title: '이력서 첨삭',
  thumbnail: 'https://cdn.test/t.png',
  status: 'APPROVED',
  categories: ['RESUME'],
  durations: [30],
};

const empty: AdminLiveMentoringSettings = {
  liveMentoringId: null,
  nickname: '새멘토',
  title: null,
  thumbnail: null,
  status: null,
  categories: [],
  durations: [],
};

const renderDialog = (data: AdminLiveMentoringSettings | undefined) => {
  settingsQuery.mockReturnValue({ data, isLoading: !data, isError: false });
  const onSaved = vi.fn();
  render(
    <AdminLiveMentoringSettingsDialog
      mentorId={21}
      onClose={vi.fn()}
      onSaved={onSaved}
    />,
  );
  return { onSaved };
};

afterEach(() => {
  settingsQuery.mockReset();
  saveMock.mockReset();
});

describe('AdminLiveMentoringSettingsDialog', () => {
  it('그 멘토의 설정을 조회해 입력칸을 채운다', () => {
    renderDialog(existing);

    expect(settingsQuery).toHaveBeenCalledWith(21);
    expect(screen.getByText('렛츠멘토 · 상품 설정')).toBeInTheDocument();
    expect(screen.getByLabelText('상품명')).toHaveValue('이력서 첨삭');
    expect(screen.getByLabelText('이력서')).toBeChecked();
    expect(screen.getByLabelText('자기소개서')).not.toBeChecked();
    expect(screen.getByLabelText('30분')).toBeChecked();
    expect(screen.getByLabelText('60분')).not.toBeChecked();
    expect(screen.getByLabelText('썸네일 주소 (선택)')).toHaveValue(
      'https://cdn.test/t.png',
    );
  });

  it('불러오는 중이면 안내만 보인다', () => {
    renderDialog(undefined);
    expect(screen.getByText('불러오는 중...')).toBeInTheDocument();
  });

  it('고친 값을 PUT 본문으로 보낸다(진행시간 오름차순, 빈 썸네일은 null)', () => {
    const { onSaved } = renderDialog(existing);

    fireEvent.change(screen.getByLabelText('상품명'), {
      target: { value: '  면접 코칭  ' },
    });
    fireEvent.click(screen.getByLabelText('면접 준비, 모의 면접'));
    fireEvent.click(screen.getByLabelText('60분'));
    fireEvent.click(screen.getByLabelText('30분'));
    fireEvent.click(screen.getByLabelText('30분'));
    fireEvent.change(screen.getByLabelText('썸네일 주소 (선택)'), {
      target: { value: ' ' },
    });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    expect(saveMock).toHaveBeenCalledTimes(1);
    const [variables, options] = saveMock.mock.calls[0];
    expect(variables).toEqual({
      mentorId: 21,
      settings: {
        title: '면접 코칭',
        categories: ['RESUME', 'INTERVIEW'],
        durations: [30, 60],
        thumbnail: null,
      },
    });
    act(() => options.onSuccess());
    expect(onSaved).toHaveBeenCalled();
  });

  it('상품이 없는 멘토면 새 상품 만들기로 열리고, 필수값을 채워야 저장된다', () => {
    renderDialog(empty);

    expect(screen.getByText('새멘토 · 새 상품 만들기')).toBeInTheDocument();
    const save = screen.getByRole('button', { name: '저장' });
    expect(save).toBeDisabled();
    expect(screen.getByText('상품명을 입력해 주세요.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('상품명'), {
      target: { value: '첫 상품' },
    });
    expect(
      screen.getByText('카테고리를 1개 이상 골라 주세요.'),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('포트폴리오'));
    expect(
      screen.getByText('진행시간을 1개 이상 골라 주세요.'),
    ).toBeInTheDocument();
    expect(save).toBeDisabled();

    fireEvent.click(screen.getByLabelText('60분'));
    expect(save).toBeEnabled();
  });

  it('저장 실패 시 서버 메시지를 보여 준다', async () => {
    renderDialog(existing);

    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    act(() =>
      saveMock.mock.calls[0][1].onError({
        message: '오픈 중에는 수정할 수 없습니다.',
        code: 'LIVE_MENTORING_LOCKED',
      }),
    );

    expect(
      await screen.findByText(
        '오픈 중에는 수정할 수 없습니다. (LIVE_MENTORING_LOCKED)',
      ),
    ).toBeInTheDocument();
  });
});
