import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

const get = vi.fn();
const put = vi.fn();

vi.mock('@/utils/axios', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    put: (...args: unknown[]) => put(...args),
  },
}));

import PassHeaderSettingDialog from './PassHeaderSettingDialog';

const pass = (membershipId: number, title: string) => ({
  membershipId,
  title,
  isVisible: true,
});

const mockServer = (headerItems: { membershipId: number; title: string }[]) =>
  get.mockImplementation((url: string) =>
    Promise.resolve({
      data: {
        data:
          url === '/admin/membership/header'
            ? {
                items: headerItems.map((item, sortOrder) => ({
                  ...item,
                  sortOrder,
                })),
              }
            : {
                membershipList: [
                  pass(5, '하반기 패스'),
                  pass(6, '상반기 패스'),
                  pass(7, '지난 패스'),
                ],
              },
      },
    }),
  );

const onClose = vi.fn();

const renderDialog = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AdminSnackbarProvider>
        <PassHeaderSettingDialog open onClose={onClose} />
      </AdminSnackbarProvider>
    </QueryClientProvider>,
  );

const radio = (name: string) => screen.getByRole('radio', { name });
const saveButton = () => screen.getByRole('button', { name: '저장' });

beforeEach(() => {
  get.mockReset();
  put.mockReset();
  onClose.mockReset();
  put.mockResolvedValue({ data: {} });
});

describe('올인원패스 헤더 설정 다이얼로그', () => {
  it('저장된 패스가 없으면 목록으로 이동이 선택돼 있다', async () => {
    mockServer([]);

    renderDialog();

    await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('저장된 패스가 있으면 선택한 패스 노출로 열리고 그 순서가 위에 온다', async () => {
    mockServer([
      { membershipId: 6, title: '상반기 패스' },
      { membershipId: 5, title: '하반기 패스' },
    ]);

    renderDialog();

    await waitFor(() => expect(radio('선택한 패스 노출')).toBeChecked());
    expect(
      screen
        .getAllByRole('checkbox')
        .map((box) => box.getAttribute('aria-label')),
    ).toEqual(['상반기 패스', '하반기 패스', '지난 패스']);
    expect(screen.getByRole('checkbox', { name: '상반기 패스' })).toBeChecked();
    expect(
      screen.getByRole('checkbox', { name: '지난 패스' }),
    ).not.toBeChecked();
  });

  it('목록으로 이동으로 저장하면 빈 배열을 보내고 닫힌다', async () => {
    const user = userEvent.setup();
    mockServer([{ membershipId: 6, title: '상반기 패스' }]);

    renderDialog();
    await waitFor(() => expect(radio('선택한 패스 노출')).toBeChecked());
    await user.click(radio('목록으로 이동'));
    await user.click(saveButton());

    await waitFor(() =>
      expect(put).toHaveBeenCalledWith('/admin/membership/header', {
        membershipIdList: [],
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(
      await screen.findByText('헤더 설정을 저장했습니다.'),
    ).toBeInTheDocument();
  });

  it('체크한 순서와 위·아래로 바꾼 순서대로 보낸다', async () => {
    const user = userEvent.setup();
    mockServer([]);

    renderDialog();
    await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
    await user.click(radio('선택한 패스 노출'));
    await user.click(screen.getByRole('checkbox', { name: '하반기 패스' }));
    await user.click(screen.getByRole('checkbox', { name: '상반기 패스' }));
    await user.click(screen.getByRole('button', { name: '상반기 패스 위로' }));
    await user.click(saveButton());

    await waitFor(() =>
      expect(put).toHaveBeenCalledWith('/admin/membership/header', {
        membershipIdList: [6, 5],
      }),
    );
  });

  it('선택한 패스 노출인데 하나도 고르지 않으면 저장할 수 없다', async () => {
    const user = userEvent.setup();
    mockServer([{ membershipId: 6, title: '상반기 패스' }]);

    renderDialog();
    await waitFor(() => expect(radio('선택한 패스 노출')).toBeChecked());
    await user.click(screen.getByRole('checkbox', { name: '상반기 패스' }));

    expect(saveButton()).toBeDisabled();
    expect(
      screen.getByText('패스를 1개 이상 선택해 주세요.'),
    ).toBeInTheDocument();
  });

  it('저장에 실패하면 서버 메시지를 스낵바로 알리고 닫지 않는다', async () => {
    const user = userEvent.setup();
    mockServer([]);
    put.mockRejectedValue(new Error('존재하지 않는 멤버십입니다.'));

    renderDialog();
    await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
    await user.click(saveButton());

    expect(
      await screen.findByText('존재하지 않는 멤버십입니다.'),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
