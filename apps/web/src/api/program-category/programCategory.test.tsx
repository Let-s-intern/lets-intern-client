import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import axios from '@/utils/axios';
import { useProgramCategoryTargetsQuery } from './programCategory';

jest.mock('@/utils/axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const mockGet = axios.get as jest.Mock;

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
);

describe('useProgramCategoryTargetsQuery', () => {
  beforeEach(() => {
    mockGet.mockReset();
    mockGet.mockResolvedValue({ data: { data: { targetList: [] } } });
  });

  it('null 이면 categoryIds 없이 전체를 요청한다', async () => {
    renderHook(() => useProgramCategoryTargetsQuery(null), { wrapper });
    await waitFor(() => expect(mockGet).toHaveBeenCalledTimes(1));
    expect(mockGet.mock.calls[0][1].params.categoryIds).toBeUndefined();
  });

  it('고른 분류가 있으면 그 id 만 보낸다', async () => {
    renderHook(() => useProgramCategoryTargetsQuery([1, 2]), { wrapper });
    await waitFor(() => expect(mockGet).toHaveBeenCalledTimes(1));
    expect(mockGet.mock.calls[0][1].params.categoryIds).toBe('1,2');
  });

  it('빈 배열이면 요청하지 않는다', () => {
    renderHook(() => useProgramCategoryTargetsQuery([]), { wrapper });
    expect(mockGet).not.toHaveBeenCalled();
  });
});
