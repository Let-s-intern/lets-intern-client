import '@testing-library/jest-dom';
import { ApiError } from '@letscareer/api';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AiAccount } from '@/api/aiAccountSchema';

import AiAccounts from '../AiAccounts';

/**
 * 이 화면이 답해야 하는 질문.
 *
 *   1. 어떤 계정이 AI 계정으로 등록돼 있고, 지금 켜져 있는가
 *   2. 이메일로 등록하면 서버에 이메일과 메모가 그대로 가는가
 *   3. 서버가 거절한 사유(없는 이메일 404, 중복 409)를 알아볼 수 있는가
 */

const listQuery = vi.fn();
const createMutate = vi.fn();
const toggleMutate = vi.fn();
const deleteMutate = vi.fn();
let createOptions: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {};

vi.mock('@/api/aiAccount', () => ({
  useAiAccountListQuery: () => listQuery(),
  useCreateAiAccount: (options: typeof createOptions) => {
    createOptions = options;
    return { mutate: createMutate, isPending: false };
  },
  useToggleAiAccountActive: () => ({
    mutate: toggleMutate,
    isPending: false,
  }),
  useDeleteAiAccount: () => ({ mutate: deleteMutate, isPending: false }),
}));

const rows: AiAccount[] = [
  {
    id: 1,
    userId: 9001,
    email: 'mcp@admin.com',
    memo: '챌린지 문의 AI 답변',
    isActive: true,
    createDate: '2026-11-30T10:00:00',
  },
  {
    id: 2,
    userId: 9002,
    email: 'old@admin.com',
    memo: null,
    isActive: false,
    createDate: null,
  },
];

const succeed = (data: AiAccount[] = rows) =>
  listQuery.mockReturnValue({ data, isLoading: false, isError: false });

const renderPage = () =>
  render(
    <MemoryRouter>
      <AiAccounts />
    </MemoryRouter>,
  );

const apiError = (status: number, message: string) =>
  new ApiError({
    code: 'API_ERROR',
    message,
    status,
    endpoint: '/admin/ai-accounts',
    method: 'POST',
  });

beforeEach(() => {
  listQuery.mockReset();
  createMutate.mockReset();
  toggleMutate.mockReset();
  deleteMutate.mockReset();
  createOptions = {};
});

describe('AiAccounts 목록', () => {
  it('이메일과 메모를 행마다 보여주고, 메모가 없으면 - 로 적는다', () => {
    succeed();
    renderPage();

    expect(screen.getByText('mcp@admin.com')).toBeInTheDocument();
    expect(screen.getByText('챌린지 문의 AI 답변')).toBeInTheDocument();

    const row = screen.getByText('old@admin.com').closest('tr')!;

    expect(within(row).getAllByText('-')).toHaveLength(2);
  });

  it('활성 여부를 행마다 구분해 표시한다', () => {
    succeed();
    renderPage();

    expect(
      screen.getByRole('switch', { name: 'mcp@admin.com 활성화' }),
    ).toBeChecked();
    expect(
      screen.getByRole('switch', { name: 'old@admin.com 활성화' }),
    ).not.toBeChecked();
  });

  it('조회에 실패하면 빈 목록이 아니라 실패했다고 적는다', () => {
    listQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
    });
    renderPage();

    expect(
      screen.getByText(/AI 계정 목록을 불러오지 못했습니다/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('등록된 AI 계정이 없습니다.'),
    ).not.toBeInTheDocument();
  });

  it('등록된 계정이 없으면 없다고 적는다', () => {
    succeed([]);
    renderPage();

    expect(screen.getByText('등록된 AI 계정이 없습니다.')).toBeInTheDocument();
  });

  it('이미 저장된 답변의 표시는 그대로라는 안내를 적는다', () => {
    succeed();
    renderPage();

    expect(
      screen.getByText(/이미 저장된 답변의 AI 표시는 그대로입니다/),
    ).toBeInTheDocument();
  });
});

describe('AiAccounts 등록', () => {
  it('이메일과 메모를 그대로 보낸다', async () => {
    succeed();
    renderPage();

    await userEvent.type(screen.getByLabelText('이메일'), ' new@admin.com ');
    await userEvent.type(screen.getByLabelText('메모'), '새 AI');
    await userEvent.click(screen.getByRole('button', { name: '등록' }));

    expect(createMutate).toHaveBeenCalledWith({
      email: 'new@admin.com',
      memo: '새 AI',
    });
  });

  it('이메일이 비어 있으면 요청하지 않고 사유를 보여준다', async () => {
    succeed();
    renderPage();

    await userEvent.click(screen.getByRole('button', { name: '등록' }));

    expect(createMutate).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(
      '이메일을 입력해 주세요.',
    );
  });

  it('등록에 성공하면 입력을 비운다', async () => {
    succeed();
    renderPage();

    await userEvent.type(screen.getByLabelText('이메일'), 'new@admin.com');
    await userEvent.click(screen.getByRole('button', { name: '등록' }));
    act(() => createOptions.successCallback?.());

    expect(screen.getByLabelText('이메일')).toHaveValue('');
    expect(screen.getByLabelText('메모')).toHaveValue('');
  });

  it('없는 이메일(404)은 사용자를 찾을 수 없다고 적는다', async () => {
    succeed();
    renderPage();

    await userEvent.type(screen.getByLabelText('이메일'), 'nobody@admin.com');
    await userEvent.click(screen.getByRole('button', { name: '등록' }));
    act(() =>
      createOptions.errorCallback?.(
        apiError(404, '해당 이메일의 사용자를 찾을 수 없습니다.'),
      ),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '해당 이메일의 사용자를 찾을 수 없습니다.',
    );
  });

  it('이미 등록된 계정(409)은 이미 등록됐다고 적는다', async () => {
    succeed();
    renderPage();

    await userEvent.type(screen.getByLabelText('이메일'), 'mcp@admin.com');
    await userEvent.click(screen.getByRole('button', { name: '등록' }));
    act(() =>
      createOptions.errorCallback?.(
        apiError(409, '이미 등록된 AI 계정입니다.'),
      ),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '이미 등록된 AI 계정입니다.',
    );
  });

  it('그 밖의 실패는 서버 사유를 그대로 보여준다', async () => {
    succeed();
    renderPage();

    await userEvent.type(screen.getByLabelText('이메일'), 'user@a.com');
    await userEvent.click(screen.getByRole('button', { name: '등록' }));
    act(() =>
      createOptions.errorCallback?.(
        apiError(
          400,
          '어드민 권한이 있는 계정만 AI 계정으로 등록할 수 있습니다.',
        ),
      ),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      '등록에 실패했습니다: 어드민 권한이 있는 계정만 AI 계정으로 등록할 수 있습니다.',
    );
  });
});

describe('AiAccounts 활성 변경과 삭제', () => {
  it('활성 계정을 누르면 비활성으로 바꿔 달라고 요청한다', async () => {
    succeed();
    renderPage();

    await userEvent.click(
      screen.getByRole('switch', { name: 'mcp@admin.com 활성화' }),
    );

    expect(toggleMutate).toHaveBeenCalledWith({ id: 1, isActive: false });
  });

  it('비활성 계정을 누르면 활성으로 바꿔 달라고 요청한다', async () => {
    succeed();
    renderPage();

    await userEvent.click(
      screen.getByRole('switch', { name: 'old@admin.com 활성화' }),
    );

    expect(toggleMutate).toHaveBeenCalledWith({ id: 2, isActive: true });
  });

  it('삭제 버튼만 눌러서는 요청하지 않고, 확인 모달에 대상을 적는다', async () => {
    succeed();
    renderPage();

    await userEvent.click(
      screen.getByRole('button', { name: 'mcp@admin.com 삭제' }),
    );

    expect(deleteMutate).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toHaveTextContent('mcp@admin.com');
  });

  it('확인을 눌러야 삭제를 요청한다', async () => {
    succeed();
    renderPage();

    await userEvent.click(
      screen.getByRole('button', { name: 'old@admin.com 삭제' }),
    );
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: '삭제' }),
    );

    expect(deleteMutate).toHaveBeenCalledWith(2);
  });

  it('취소하면 요청하지 않고 모달을 닫는다', async () => {
    succeed();
    renderPage();

    await userEvent.click(
      screen.getByRole('button', { name: 'old@admin.com 삭제' }),
    );
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: '취소' }),
    );

    expect(deleteMutate).not.toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
