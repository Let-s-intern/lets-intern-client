import Page from './page';

const redirectMock = jest.fn();
jest.mock('next/navigation', () => ({
  redirect: (path: string) => redirectMock(path),
  unstable_rethrow: jest.fn(),
}));

// 1번만 마감, 열린 패스는 6번 하나
jest.mock('@/domain/all-in-one-pass/api/openPassPath', () => ({
  ...jest.requireActual('@/domain/all-in-one-pass/api/openPassPath'),
  isPassEnded: (id: number) => Promise.resolve(id === 1),
  fetchOpenPassPath: () => Promise.resolve('/all-in-one-pass/6'),
}));

jest.mock('@/domain/all-in-one-pass/flags', () => ({
  allInOnePassLegacySections: () => Promise.resolve(false),
}));

jest.mock(
  '@/domain/all-in-one-pass/landing/AllInOnePassLanding',
  () => () => null,
);

const renderPage = (id: string, query: Record<string, string> = {}) =>
  Page({
    params: Promise.resolve({ id }),
    searchParams: Promise.resolve(query),
  });

describe('올인원 패스 랜딩 리다이렉트', () => {
  beforeEach(() => redirectMock.mockClear());

  it('마감된 패스로 들어오면 판매 중인 패스로 보낸다', async () => {
    await renderPage('1', { utm_source: 'x' });
    expect(redirectMock).toHaveBeenCalledWith(
      '/all-in-one-pass/6?utm_source=x',
    );
  });

  it('판매 중인 패스는 ID 가 가장 크지 않아도 그대로 연다', async () => {
    await renderPage('5');
    expect(redirectMock).not.toHaveBeenCalled();
  });

  it('어드민 미리보기(?preview=1)는 마감된 패스도 그대로 보여준다', async () => {
    await renderPage('1', { preview: '1' });
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
