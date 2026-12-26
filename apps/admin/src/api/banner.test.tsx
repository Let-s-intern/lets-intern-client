import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  type CommonBannerFormValue,
  useEditCommonBannerForAdmin,
  usePostCommonBannerForAdmin,
} from './banner';

const { post, patch } = vi.hoisted(() => ({ post: vi.fn(), patch: vi.fn() }));
vi.mock('@/utils/axios', () => ({ default: { post, patch } }));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

const form: CommonBannerFormValue = {
  title: '배너',
  landingUrl: '',
  isVisible: true,
  startDate: '2026-12-27T00:00',
  endDate: '2026-12-31T23:59',
  types: {
    HOME_TOP: false,
    HOME_BOTTOM: false,
    PROGRAM: false,
    MY_PAGE: false,
    MENTOR: true,
  },
  homePcFile: null,
  homeMobileFile: null,
  programPcFile: null,
  programMobileFile: null,
  mentorPcFile: null,
  mentorMobileFile: null,
};
const period = { startDate: '2026-12-27T00:00', endDate: '2026-12-31T23:59' };

describe('통합 배너 노출 기간', () => {
  beforeEach(() => {
    post.mockReset().mockResolvedValue({ data: {} });
    patch.mockReset().mockResolvedValue({ data: {} });
  });

  it('등록할 때 입력한 시각을 그대로 보낸다', async () => {
    const { result } = renderHook(() => usePostCommonBannerForAdmin({}), {
      wrapper,
    });
    await act(() => result.current.mutateAsync(form));
    expect(post.mock.calls[0][1].commonBannerInfo).toMatchObject(period);
  });

  it('수정할 때 입력한 시각을 그대로 보낸다', async () => {
    const { result } = renderHook(() => useEditCommonBannerForAdmin({}), {
      wrapper,
    });
    await act(() => result.current.mutateAsync({ commonBannerId: 1, form }));
    expect(patch.mock.calls[0][1].commonBannerInfo).toMatchObject(period);
  });
});
