import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

const get = vi.fn();
const patch = vi.fn();

vi.mock('@/utils/axios', () => ({
  default: {
    get: (...args: unknown[]) => get(...args),
    patch: (...args: unknown[]) => patch(...args),
  },
}));

import SeasonEventNavLabelDialog from './SeasonEventNavLabelDialog';

const mockSaved = (navLabel: string | null) =>
  get.mockResolvedValue({ data: { data: { navLabel } } });

const onClose = vi.fn();

const renderDialog = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AdminSnackbarProvider>
        <SeasonEventNavLabelDialog open onClose={onClose} />
      </AdminSnackbarProvider>
    </QueryClientProvider>,
  );

const nameField = () =>
  screen.findByRole('textbox', { name: '시즌 이벤트 메뉴 이름' });
const saveButton = () => screen.getByRole('button', { name: '저장' });

beforeEach(() => {
  get.mockReset();
  patch.mockReset();
  onClose.mockReset();
  patch.mockResolvedValue({ data: {} });
});

describe('헤더 메뉴 이름 다이얼로그', () => {
  it('저장된 이름으로 채워 연다', async () => {
    mockSaved('윈터 이벤트');

    renderDialog();

    expect(await nameField()).toHaveValue('윈터 이벤트');
    expect(get).toHaveBeenCalledWith('/season-event-setting');
  });

  it('저장한 적이 없으면 웹에 보이는 기본 이름으로 채운다', async () => {
    mockSaved(null);

    renderDialog();

    expect(await nameField()).toHaveValue('시즌 이벤트');
  });

  it('고친 이름을 앞뒤 공백 없이 보내고 닫힌다', async () => {
    const user = userEvent.setup();
    mockSaved(null);

    renderDialog();
    const field = await nameField();
    await user.clear(field);
    await user.type(field, '  봄 이벤트 ');
    await user.click(saveButton());

    await waitFor(() =>
      expect(patch).toHaveBeenCalledWith('/admin/season-event-setting', {
        navLabel: '봄 이벤트',
      }),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(
      await screen.findByText('헤더 메뉴 이름을 저장했습니다.'),
    ).toBeInTheDocument();
  });

  it('비우거나 공백만 있으면 저장할 수 없다', async () => {
    const user = userEvent.setup();
    mockSaved('윈터 이벤트');

    renderDialog();
    const field = await nameField();
    await user.clear(field);
    expect(saveButton()).toBeDisabled();

    await user.type(field, '   ');
    expect(saveButton()).toBeDisabled();
    expect(patch).not.toHaveBeenCalled();
  });

  it('20자를 넘겨 입력할 수 없다', async () => {
    mockSaved(null);

    renderDialog();

    expect(await nameField()).toHaveAttribute('maxLength', '20');
  });

  it('저장에 실패하면 닫지 않고 알린다', async () => {
    const user = userEvent.setup();
    mockSaved('윈터 이벤트');
    patch.mockRejectedValue(new Error('Request failed with status code 400'));

    renderDialog();
    await nameField();
    await user.click(saveButton());

    expect(await screen.findByText('저장에 실패했습니다.')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
