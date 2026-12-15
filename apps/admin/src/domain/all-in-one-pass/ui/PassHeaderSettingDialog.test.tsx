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

const mockServer = (
  displayMode: 'LIST' | 'DROPDOWN' | 'SEPARATE',
  headerItems: {
    membershipId: number;
    title: string;
    displayName?: string | null;
  }[] = [],
) =>
  get.mockImplementation((url: string) =>
    Promise.resolve({
      data: {
        data:
          url === '/admin/membership/header'
            ? {
                displayMode,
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
  it('목록으로 이동이 저장돼 있으면 그 방식으로 열리고 패스 목록이 없다', async () => {
    mockServer('LIST');

    renderDialog();

    await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('드롭다운으로 노출이 저장돼 있으면 그 방식으로 열리고 고른 순서가 위에 온다', async () => {
    mockServer('DROPDOWN', [
      { membershipId: 6, title: '상반기 패스' },
      { membershipId: 5, title: '하반기 패스' },
    ]);

    renderDialog();

    await waitFor(() => expect(radio('드롭다운으로 노출')).toBeChecked());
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

  it('헤더에 각각 노출이 저장돼 있으면 그 방식으로 열리고 패스 목록이 보인다', async () => {
    mockServer('SEPARATE', [{ membershipId: 6, title: '상반기 패스' }]);

    renderDialog();

    await waitFor(() => expect(radio('헤더에 각각 노출')).toBeChecked());
    expect(screen.getByRole('checkbox', { name: '상반기 패스' })).toBeChecked();
  });

  it('목록으로 이동으로 저장하면 빈 배열을 보내고 닫힌다', async () => {
    const user = userEvent.setup();
    mockServer('DROPDOWN', [{ membershipId: 6, title: '상반기 패스' }]);

    renderDialog();
    await waitFor(() => expect(radio('드롭다운으로 노출')).toBeChecked());
    await user.click(radio('목록으로 이동'));
    await user.click(saveButton());

    await waitFor(() =>
      expect(put).toHaveBeenCalledWith('/admin/membership/header', {
        displayMode: 'LIST',
        membershipIdList: [],
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(
      await screen.findByText('헤더 설정을 저장했습니다.'),
    ).toBeInTheDocument();
  });

  it.each([
    ['드롭다운으로 노출', 'DROPDOWN'],
    ['헤더에 각각 노출', 'SEPARATE'],
  ])(
    '%s 은 체크한 순서와 위·아래로 바꾼 순서대로 보낸다',
    async (label, displayMode) => {
      const user = userEvent.setup();
      mockServer('LIST');

      renderDialog();
      await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
      await user.click(radio(label));
      await user.click(screen.getByRole('checkbox', { name: '하반기 패스' }));
      await user.click(screen.getByRole('checkbox', { name: '상반기 패스' }));
      await user.click(
        screen.getByRole('button', { name: '상반기 패스 위로' }),
      );
      await user.click(saveButton());

      await waitFor(() =>
        expect(put).toHaveBeenCalledWith('/admin/membership/header', {
          displayMode,
          membershipIdList: [6, 5],
          displayNameList: [null, null],
        }),
      );
    },
  );

  it('저장된 헤더 이름으로 채워 열리고, 고친 이름을 고른 순서대로 보낸다', async () => {
    const user = userEvent.setup();
    mockServer('DROPDOWN', [
      { membershipId: 6, title: '상반기 패스', displayName: '취업 패스' },
      { membershipId: 5, title: '하반기 패스', displayName: null },
    ]);

    renderDialog();
    const first = await screen.findByRole('textbox', {
      name: '상반기 패스 헤더 이름',
    });
    expect(first).toHaveValue('취업 패스');
    expect(
      screen.getByRole('textbox', { name: '하반기 패스 헤더 이름' }),
    ).toHaveValue('');
    expect(
      screen.queryByRole('textbox', { name: '지난 패스 헤더 이름' }),
    ).not.toBeInTheDocument();

    await user.clear(first);
    await user.type(first, '  ');
    await user.type(
      screen.getByRole('textbox', { name: '하반기 패스 헤더 이름' }),
      ' 이직 패스 ',
    );
    await user.click(saveButton());

    await waitFor(() =>
      expect(put).toHaveBeenCalledWith('/admin/membership/header', {
        displayMode: 'DROPDOWN',
        membershipIdList: [6, 5],
        displayNameList: [null, '이직 패스'],
      }),
    );
  });

  it.each(['드롭다운으로 노출', '헤더에 각각 노출'])(
    '%s 인데 하나도 고르지 않으면 저장할 수 없다',
    async (label) => {
      const user = userEvent.setup();
      mockServer('LIST');

      renderDialog();
      await waitFor(() => expect(radio('목록으로 이동')).toBeChecked());
      await user.click(radio(label));

      expect(saveButton()).toBeDisabled();
      expect(
        screen.getByText('패스를 1개 이상 선택해 주세요.'),
      ).toBeInTheDocument();
    },
  );

  it('저장에 실패하면 서버 메시지를 스낵바로 알리고 닫지 않는다', async () => {
    const user = userEvent.setup();
    mockServer('LIST');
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
