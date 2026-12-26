import { render, screen } from '@testing-library/react';
import NotiModal from './NotiModal';

const mockUseLaunchAlert = jest.fn();

jest.mock('@/api/magnet/magnet', () => ({
  useGetLaunchAlertQuery: () => mockUseLaunchAlert(),
  usePostMagnetApplicationMutation: () => ({
    mutate: jest.fn(),
    isPending: false,
  }),
}));
jest.mock('@/api/user/user', () => ({
  useUserQuery: () => ({ data: { name: '테스트', email: 'a@test.com' } }),
  usePatchUser: () => ({ mutate: jest.fn() }),
}));
jest.mock('@/common/modal/BaseModal', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

describe('NotiModal', () => {
  it('맞는 출시알림이 없으면 안내하고 버튼을 막는다', () => {
    mockUseLaunchAlert.mockReturnValue({ data: undefined, isError: true });
    render(<NotiModal isOpen onClose={jest.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      '지금은 알림을 신청할 수 없어요',
    );
    expect(
      screen.getByRole('button', { name: '알림 신청하기' }),
    ).toBeDisabled();
  });

  it('출시알림이 있으면 안내 없이 신청할 수 있다', () => {
    mockUseLaunchAlert.mockReturnValue({
      data: { magnetId: 1, appliedLaunchAlert: false },
      isError: false,
    });
    render(<NotiModal isOpen onClose={jest.fn()} />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '알림 신청하기' })).toBeEnabled();
  });
});
