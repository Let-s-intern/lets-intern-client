import { act, renderHook } from '@testing-library/react';
import { useGuidebookApply } from './useGuidebookApply';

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

let mockHasPrivilege = false;
jest.mock('@/domain/all-in-one-pass/api/privilege', () => ({
  useGetMembershipPrivilege: () => ({
    data: { hasPrivilege: mockHasPrivilege },
  }),
}));

const VOD_PASS_PRODUCT = {
  id: 7,
  title: 'VOD 전체 이용권',
  price: 20000,
  additionalMonthPrice: 10000,
  durationDays: 30,
};

let mockApplication: Record<string, unknown> = {};
jest.mock('@/api/application', () => ({
  useProgramApplicationQuery: () => ({
    data: mockApplication,
    refetch: jest.fn(),
  }),
}));

jest.mock('@/lib/order', () => ({
  generateOrderId: () => 'order-id',
  getPayInfo: () => ({
    price: 15000,
    discount: 5000,
    guideBookPriceType: 'CHARGE',
  }),
}));

beforeEach(() => {
  setProgramApplicationForm.mockClear();
  pushMock.mockClear();
  mockHasPrivilege = false;
  mockApplication = {
    name: 'QA',
    email: 'qa@letscareer.test',
    phoneNumber: '010-0000-0000',
    contactEmail: '',
    priceList: [{ priceId: 3 }],
    vodPassProduct: VOD_PASS_PRODUCT,
  };
});

const apply = (selection?: { checked: boolean; months: number }) => {
  const { result } = renderHook(() =>
    useGuidebookApply('12', '면접 템플릿', selection),
  );
  act(() => result.current.onApplyClick());
};

describe('useGuidebookApply — VOD 이용권', () => {
  it('고른 이용권과 개월 수를 가이드북 결제에 더한다', () => {
    apply({ checked: true, months: 2 });

    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({
        programType: 'guidebook',
        totalPrice: 40000,
        isFree: false,
        vodPassProductId: 7,
        vodPassPrice: 30000,
        vodPassDurationDays: 60,
        vodPassMonths: 2,
      }),
    );
    expect(pushMock).toHaveBeenCalledWith('/payment-input');
  });

  it('패스 권한으로 가이드북이 0원이어도 이용권을 담으면 유료 결제다', () => {
    mockHasPrivilege = true;
    apply({ checked: true, months: 1 });

    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({
        totalPrice: 20000,
        membershipDiscount: 10000,
        isFree: false,
        vodPassPrice: 20000,
      }),
    );
  });

  it('고르지 않았으면 이전에 남은 이용권 값을 0 으로 비운다', () => {
    apply();

    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({
        totalPrice: 10000,
        vodPassProductId: 0,
        vodPassPrice: 0,
        vodPassDurationDays: 0,
        vodPassMonths: 0,
      }),
    );
  });

  it('판매가 꺼져 상품이 없으면 골라도 담지 않는다', () => {
    mockApplication = { ...mockApplication, vodPassProduct: null };
    apply({ checked: true, months: 2 });

    expect(setProgramApplicationForm).toHaveBeenCalledWith(
      expect.objectContaining({ totalPrice: 10000, vodPassProductId: 0 }),
    );
  });
});
