import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

import { useGetMembershipHeader } from './header';

const mockGet = jest.fn();

jest.mock('@/utils/axios', () => ({
  __esModule: true,
  default: { get: (...args: unknown[]) => mockGet(...args) },
}));

const fetchHeader = async (data: unknown) => {
  mockGet.mockResolvedValue({ data: { data } });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useGetMembershipHeader(), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  return result.current.data;
};

const ITEMS = [{ membershipId: 6, title: '상반기 패스' }];

describe('useGetMembershipHeader', () => {
  it('공개 헤더 설정을 표시 방식과 함께 받는다', async () => {
    await expect(
      fetchHeader({ displayMode: 'SEPARATE', items: ITEMS }),
    ).resolves.toEqual({ displayMode: 'SEPARATE', items: ITEMS });
    expect(mockGet).toHaveBeenCalledWith('/membership/header');
  });

  it('displayMode 가 없는 응답(LC-3747 이전 서버)은 DROPDOWN 으로 본다', async () => {
    await expect(fetchHeader({ items: ITEMS })).resolves.toEqual({
      displayMode: 'DROPDOWN',
      items: ITEMS,
    });
  });
});
