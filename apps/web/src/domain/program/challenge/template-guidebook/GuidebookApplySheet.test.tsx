import { fireEvent, render, screen } from '@testing-library/react';
import { useChallengeApplySheetStore } from '../store/useChallengeApplySheetStore';
import GuidebookApplySheet from './GuidebookApplySheet';

const pushMock = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: pushMock }),
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: true }),
}));

const setProgramApplicationForm = jest.fn();
jest.mock('@/store/useProgramStore', () => ({
  __esModule: true,
  default: () => ({ setProgramApplicationForm }),
}));

jest.mock('@/domain/all-in-one-pass/api/privilege', () => ({
  useGetMembershipPrivilege: () => ({ data: { hasPrivilege: false } }),
}));

jest.mock('@/common/sheet/BaseBottomSheet', () => ({
  __esModule: true,
  default: ({
    isOpen,
    children,
  }: {
    isOpen: boolean;
    children: React.ReactNode;
  }) => (isOpen ? <div>{children}</div> : null),
}));

jest.mock('@/lib/order', () => ({
  generateOrderId: () => 'order-id',
  getPayInfo: () => ({
    price: 15000,
    discount: 5000,
    guideBookPriceType: 'CHARGE',
  }),
}));

let mockApplication: Record<string, unknown> = {};
jest.mock('@/api/application', () => ({
  useProgramApplicationQuery: () => ({
    data: mockApplication,
    refetch: jest.fn(),
  }),
}));

const VOD_PASS_PRODUCT = {
  id: 7,
  title: 'VOD 전체 이용권',
  price: 20000,
  additionalMonthPrice: 10000,
  durationDays: 30,
};

const renderSheet = () =>
  render(
    <GuidebookApplySheet
      isOpen
      onClose={jest.fn()}
      guidebookId={12}
      title="포트폴리오 가이드북"
      price={10000}
    />,
  );

beforeEach(() => {
  setProgramApplicationForm.mockClear();
  useChallengeApplySheetStore.setState({
    isVodPassChecked: false,
    vodPassMonths: 1,
  });
  mockApplication = {
    priceList: [{ priceId: 3 }],
    vodPassProduct: VOD_PASS_PRODUCT,
  };
});

describe('GuidebookApplySheet (모바일 템플릿 모드)', () => {
  it('VOD 이용권을 고르면 총 결제 금액과 결제 정보에 더한다', () => {
    renderSheet();

    fireEvent.click(screen.getByRole('checkbox', { name: /VOD 전체 이용권/ }));
    expect(screen.getByText('30,000원')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '구매하기' }));
    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({
        programType: 'guidebook',
        totalPrice: 30000,
        vodPassProductId: 7,
        vodPassMonths: 1,
      }),
    );
    expect(pushMock).toHaveBeenCalledWith('/payment-input');
  });

  it('판매를 켜지 않은 가이드북은 VOD 카드 없이 가이드북만 결제한다', () => {
    mockApplication = { ...mockApplication, vodPassProduct: null };
    renderSheet();

    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '구매하기' }));
    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({ totalPrice: 10000, vodPassProductId: 0 }),
    );
  });
});
