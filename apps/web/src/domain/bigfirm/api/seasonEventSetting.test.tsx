import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';

import axios from '@/utils/axios';

import { useSeasonEventNavLabel } from './seasonEventSetting';

jest.mock('@/utils/axios', () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

const axiosGet = axios.get as jest.Mock;

function renderNavLabel(options?: { enabled?: boolean }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useSeasonEventNavLabel(options), {
    wrapper: Wrapper,
  });
  const status = () => client.getQueryState(['seasonEventSetting'])?.status;
  return { result, status };
}

beforeEach(() => {
  axiosGet.mockReset();
});

describe('useSeasonEventNavLabel', () => {
  it('어드민이 저장한 이름을 쓴다', async () => {
    axiosGet.mockResolvedValue({ data: { data: { navLabel: '윈터 이벤트' } } });

    const { result } = renderNavLabel();

    await waitFor(() => expect(result.current).toBe('윈터 이벤트'));
    expect(axiosGet).toHaveBeenCalledWith('/season-event-setting');
  });

  it('불러오기 전에는 기본 이름이다', () => {
    axiosGet.mockReturnValue(new Promise(() => {}));

    expect(renderNavLabel().result.current).toBe('시즌 이벤트');
  });

  it('저장된 이름이 없으면 기본 이름이다', async () => {
    axiosGet.mockResolvedValue({ data: { data: { navLabel: null } } });

    const { result, status } = renderNavLabel();

    await waitFor(() => expect(status()).toBe('success'));
    expect(result.current).toBe('시즌 이벤트');
  });

  it('불러오지 못하면 기본 이름이다', async () => {
    axiosGet.mockRejectedValue(new Error('Network Error'));

    const { result, status } = renderNavLabel();

    await waitFor(() => expect(status()).toBe('error'));
    expect(result.current).toBe('시즌 이벤트');
  });

  it('꺼져 있으면 부르지 않는다', () => {
    expect(renderNavLabel({ enabled: false }).result.current).toBe(
      '시즌 이벤트',
    );
    expect(axiosGet).not.toHaveBeenCalled();
  });
});
