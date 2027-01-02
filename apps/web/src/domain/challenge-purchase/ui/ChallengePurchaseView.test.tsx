import { fireEvent, render, screen } from '@testing-library/react';

const replaceMock = jest.fn();
let mockSearch = '';
jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));

let mockAuth = { isLoggedIn: true, isInitialized: true };
jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => mockAuth,
}));

let mockRows: { id: number }[] | undefined;
jest.mock('../api', () => ({
  useProductChallengesQuery: () => ({ data: mockRows, isLoading: false }),
  usePurchaseChallengeQuery: () => ({
    data: { title: '인적성', versionList: [] },
    isLoading: false,
  }),
}));

let mockAppliedIds: number[] = [];
jest.mock('@/api/application', () => ({
  useProgramApplicationQuery: (_type: string, id: number) => ({
    data: { applied: mockAppliedIds.includes(id) },
    isLoading: false,
  }),
}));

jest.mock('@/domain/program/PricePlanBottomSheet', () => ({
  __esModule: true,
  default: ({
    isOpen,
    challengeId,
  }: {
    isOpen: boolean;
    challengeId: string;
  }) => (isOpen ? <div data-testid="sheet">{challengeId}</div> : null),
}));

jest.mock('./PurchaseReturn', () => ({
  __esModule: true,
  default: ({ redirectUri }: { redirectUri: string }) => (
    <div data-testid="return">{redirectUri}</div>
  ),
}));

import ChallengePurchaseView from './ChallengePurchaseView';

const REDIRECT_URI = 'https://gongchae.letscareer.co.kr/auth/callback';
const row = (id: number, title: string, startDate: string) => ({
  id,
  title,
  beginning: '2026-12-09T00:00:00',
  deadline: '2027-01-20T00:00:00',
  startDate,
  endDate: '2027-02-28T23:59:59',
  challengeVersionId: null,
  versionTitle: null,
  programTitle: null,
});

const renderView = () => render(<ChallengePurchaseView productCode="gsat" />);

beforeEach(() => {
  replaceMock.mockClear();
  window.sessionStorage.clear();
  mockSearch = new URLSearchParams({ redirect_uri: REDIRECT_URI }).toString();
  mockAuth = { isLoggedIn: true, isInitialized: true };
  mockAppliedIds = [];
  mockRows = [
    row(505, '인적성 1기', '2027-01-11T00:00:00'),
    row(512, '인적성 2기', '2027-01-25T00:00:00'),
  ];
});

describe('ChallengePurchaseView', () => {
  it('가장 빨리 시작하는 기수가 골라져 있고, 바꾼 기수로 신청한다', () => {
    renderView();
    expect(screen.getByRole('radio', { name: /1기/ })).toBeChecked();

    fireEvent.click(screen.getByRole('radio', { name: /2기/ }));
    fireEvent.click(screen.getByRole('button', { name: '신청하기' }));

    expect(screen.getByTestId('sheet')).toHaveTextContent('512');
    expect(
      JSON.parse(window.sessionStorage.getItem('challengePurchaseWindow')!),
    ).toEqual({
      productCode: 'gsat',
      redirectUri: REDIRECT_URI,
      challengeId: 512,
    });
  });

  it('이미 신청한 기수는 결제하지 않고 돌아간다', () => {
    mockAppliedIds = [505];
    renderView();
    expect(screen.getByTestId('return')).toHaveTextContent(REDIRECT_URI);
    expect(screen.queryByRole('button', { name: '신청하기' })).toBeNull();
  });

  it('로그인하지 않았으면 로그인하고 이 화면으로 돌아온다', () => {
    mockAuth = { isLoggedIn: false, isInitialized: true };
    renderView();
    const target = new URL(replaceMock.mock.calls[0][0], 'https://x.test');
    expect(target.pathname).toBe('/login');
    expect(target.searchParams.get('redirect')).toBe(
      `/purchase/challenge/gsat?redirect_uri=${encodeURIComponent(REDIRECT_URI)}`,
    );
  });

  it('모집 중인 기수가 없으면 알린다', () => {
    mockRows = [];
    renderView();
    expect(
      screen.getByText('지금 모집 중인 기수가 없어요.'),
    ).toBeInTheDocument();
  });

  it('돌아갈 주소 없이 열면 신청을 받지 않는다', () => {
    mockSearch = '';
    renderView();
    expect(screen.queryByRole('button', { name: '신청하기' })).toBeNull();
  });
});
