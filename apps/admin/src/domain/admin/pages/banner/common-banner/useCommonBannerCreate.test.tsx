import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import useCommonBannerCreate from './useCommonBannerCreate';

const mutate = vi.fn();
vi.mock('@/api/banner', () => ({
  usePostCommonBannerForAdmin: () => ({ mutate }),
}));
vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar: vi.fn() }),
}));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));

const event = { preventDefault: () => {} } as React.FormEvent;
const file = new File([''], 'banner.png');

describe('useCommonBannerCreate 멘토 페이지 배너', () => {
  beforeEach(() => {
    mutate.mockReset();
    vi.stubGlobal('alert', vi.fn());
  });

  const setup = (files: { mentorPcFile?: File; mentorMobileFile?: File }) => {
    const { result } = renderHook(() => useCommonBannerCreate());
    act(() =>
      result.current.setValue((prev) => ({
        ...prev,
        startDate: '2026-12-27T00:00',
        endDate: '2026-12-31T23:59',
        types: { ...prev.types, MENTOR: true },
        ...files,
      })),
    );
    return result;
  };

  it('멘토 페이지만 골라도 PC·모바일 이미지가 있으면 등록한다', async () => {
    const result = setup({ mentorPcFile: file, mentorMobileFile: file });
    await act(() => result.current.handleSubmit(event));
    expect(mutate).toHaveBeenCalledTimes(1);
  });

  it('모바일 이미지가 없으면 막는다', async () => {
    const result = setup({ mentorPcFile: file });
    await act(() => result.current.handleSubmit(event));
    expect(alert).toHaveBeenCalledWith(
      '멘토 페이지 배너 (모바일) 이미지를 업로드해주세요.',
    );
    expect(mutate).not.toHaveBeenCalled();
  });
});
