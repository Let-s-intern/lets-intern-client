import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';

const postMock = jest.fn();
jest.mock('@/utils/axios', () => ({
  __esModule: true,
  default: { post: (...args: unknown[]) => postMock(...args) },
}));

import PurchaseReturn from './PurchaseReturn';

const REDIRECT_URI = 'https://gongchae.letscareer.co.kr/auth/callback';

const renderReturn = (auto: boolean) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { mutations: { retry: 0 } } })}
    >
      <PurchaseReturn redirectUri={REDIRECT_URI} auto={auto} />
    </QueryClientProvider>,
  );

beforeEach(() => {
  jest.useFakeTimers();
  postMock.mockReset();
  postMock.mockRejectedValue(new Error('x'));
});
afterEach(() => jest.useRealTimers());

const advance = () => act(async () => void jest.advanceTimersByTime(3000));

describe('PurchaseReturn', () => {
  it('auto 면 스스로 이동 주소를 한 번 요청하고, 실패하면 안내한다', async () => {
    renderReturn(true);
    await advance();
    expect(postMock).toHaveBeenCalledTimes(1);
    expect(postMock).toHaveBeenCalledWith('/sso/continue', {
      redirectUri: REDIRECT_URI,
    });
    await advance();
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('버튼을 먼저 누르면 자동 이동이 겹치지 않는다', async () => {
    renderReturn(true);
    fireEvent.click(screen.getByRole('button'));
    await advance();
    expect(postMock).toHaveBeenCalledTimes(1);
  });

  it('auto 가 아니면 누를 때만 요청한다', async () => {
    renderReturn(false);
    await advance();
    expect(postMock).not.toHaveBeenCalled();
  });
});
