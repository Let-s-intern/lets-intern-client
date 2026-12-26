import { fireEvent, render, screen } from '@testing-library/react';
import { SEMINAR_MAGNET_ID } from '../constants';
import SuggestSeminarCta from './SuggestSeminarCta';

const mockUseDetail = jest.fn();
const mockToastSuccess = jest.fn();

jest.mock('@/api/magnet/magnet', () => ({
  useGetUserMagnetDetailQuery: (...args: unknown[]) => mockUseDetail(...args),
}));
jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: true }),
}));
jest.mock('@letscareer/ui', () => ({
  useToast: () => ({ success: mockToastSuccess }),
}));
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock('../modal/SuggestSeminarModal', () => ({
  __esModule: true,
  default: () => <div>제안 모달</div>,
}));

const clickSuggest = () =>
  fireEvent.click(
    screen.getByRole('button', { name: '듣고 싶은 세미나 제안하기' }),
  );

describe('SuggestSeminarCta', () => {
  beforeEach(() => jest.clearAllMocks());

  it('세미나 제안 마그넷의 신청 여부를 조회하고, 신청 전이면 모달을 연다', () => {
    mockUseDetail.mockReturnValue({ data: { appliedLaunchAlert: false } });
    render(<SuggestSeminarCta />);
    clickSuggest();
    expect(mockUseDetail).toHaveBeenCalledWith(SEMINAR_MAGNET_ID, {
      enabled: true,
    });
    expect(screen.getByText('제안 모달')).toBeInTheDocument();
  });

  it('이미 제안했으면 모달 대신 안내한다', () => {
    mockUseDetail.mockReturnValue({ data: { appliedLaunchAlert: true } });
    render(<SuggestSeminarCta />);
    clickSuggest();
    expect(screen.queryByText('제안 모달')).not.toBeInTheDocument();
    expect(mockToastSuccess).toHaveBeenCalled();
  });
});
