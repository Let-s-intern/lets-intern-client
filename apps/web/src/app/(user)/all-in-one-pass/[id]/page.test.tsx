import Page from './page';

const redirectMock = jest.fn();
jest.mock('next/navigation', () => ({
  redirect: (path: string) => redirectMock(path),
  unstable_rethrow: jest.fn(),
}));

jest.mock('@/domain/all-in-one-pass/api/openPassPath', () => ({
  ...jest.requireActual('@/domain/all-in-one-pass/api/openPassPath'),
  fetchLatestPassId: () => Promise.resolve(1),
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

  it('최신이 아닌 패스로 들어오면 최신 패스로 보낸다', async () => {
    await renderPage('5', { utm_source: 'x' });
    expect(redirectMock).toHaveBeenCalledWith(
      '/all-in-one-pass/1?utm_source=x',
    );
  });

  it('어드민 미리보기(?preview=1)는 들어온 패스를 그대로 보여준다', async () => {
    await renderPage('5', { preview: '1' });
    expect(redirectMock).not.toHaveBeenCalled();
  });
});
