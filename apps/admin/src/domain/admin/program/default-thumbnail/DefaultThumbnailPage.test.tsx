import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReactElement } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AdminSnackbarProvider } from '@/hooks/useAdminSnackbar';

const { get, put, del, uploadFile } = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
  uploadFile: vi.fn(),
}));

vi.mock('@/utils/axios', () => ({ default: { get, put, delete: del } }));
vi.mock('@/api/file', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/file')>()),
  uploadFile,
}));

import { challengeTypes } from '@/utils/convert';
import DefaultThumbnailPage from './DefaultThumbnailPage';
import DefaultThumbnailPreview from './DefaultThumbnailPreview';

const renderWithProviders = (ui: ReactElement) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <AdminSnackbarProvider>{ui}</AdminSnackbarProvider>
    </QueryClientProvider>,
  );

const row = (name: string) => screen.findByRole('listitem', { name });

beforeEach(() => {
  vi.resetAllMocks();
  get.mockResolvedValue({
    data: {
      data: {
        thumbnailList: [
          { challengeType: 'PORTFOLIO', thumbnail: 'https://cdn/p.png' },
          { challengeType: 'NOT_YET_KNOWN', thumbnail: 'https://cdn/x.png' },
        ],
      },
    },
  });
  put.mockResolvedValue({ data: {} });
  del.mockResolvedValue({ data: {} });
});

describe('썸네일 관리', () => {
  it('챌린지 구분을 모두 보이고, 등록하지 않은 구분은 미등록으로 표시한다', async () => {
    renderWithProviders(<DefaultThumbnailPage />);

    expect(within(await row('포트폴리오')).getByRole('img')).toHaveAttribute(
      'src',
      'https://cdn/p.png',
    );
    expect(
      within(await row('산업/기업 분석')).getByText('미등록'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(challengeTypes.length);
  });

  it('이미지를 고르면 올린 주소를 그 구분에 저장한다', async () => {
    uploadFile.mockResolvedValue('https://cdn/new.png');
    renderWithProviders(<DefaultThumbnailPage />);
    await row('산업/기업 분석');

    const file = new File(['img'], 'a.png', { type: 'image/png' });
    await userEvent.upload(
      screen.getByLabelText('산업/기업 분석 이미지 선택'),
      file,
    );

    await waitFor(() =>
      expect(put).toHaveBeenCalledWith(
        '/admin/challenge-default-thumbnail/INDUSTRY_ANALYSIS',
        { thumbnail: 'https://cdn/new.png' },
      ),
    );
    expect(uploadFile).toHaveBeenCalledWith({ file, type: 'CHALLENGE' });
  });

  it('업로드에 실패하면 저장하지 않는다', async () => {
    uploadFile.mockRejectedValue(new Error('network'));
    renderWithProviders(<DefaultThumbnailPage />);
    await row('회고');

    await userEvent.upload(
      screen.getByLabelText('회고 이미지 선택'),
      new File(['img'], 'a.png', { type: 'image/png' }),
    );

    expect(
      await screen.findByText(/이미지 업로드에 실패했습니다/),
    ).toBeInTheDocument();
    expect(put).not.toHaveBeenCalled();
  });

  it('삭제는 확인한 뒤에만 한다', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    renderWithProviders(<DefaultThumbnailPage />);
    const button = within(await row('포트폴리오')).getByRole('button', {
      name: '삭제',
    });

    await userEvent.click(button);
    expect(del).not.toHaveBeenCalled();

    confirm.mockReturnValue(true);
    await userEvent.click(button);
    await waitFor(() =>
      expect(del).toHaveBeenCalledWith(
        '/admin/challenge-default-thumbnail/PORTFOLIO',
      ),
    );
  });
});

describe('챌린지 생성 화면의 기본 썸네일 미리보기', () => {
  it('등록된 구분이면 들어갈 이미지를 보인다', async () => {
    renderWithProviders(<DefaultThumbnailPreview challengeType="PORTFOLIO" />);

    expect(
      await screen.findByRole('img', { name: '기본 썸네일' }),
    ).toHaveAttribute('src', 'https://cdn/p.png');
  });

  it('미등록 구분이면 이미지 없이 안내만 보인다', async () => {
    renderWithProviders(<DefaultThumbnailPreview challengeType="LETS_RUN" />);

    expect(
      await screen.findByText(/이 구분은 기본 썸네일이 없습니다/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
