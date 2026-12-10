import { fireEvent, render, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FileTooLargeError } from '@/api/file';

import ProgramContentThumbnailSection from '../ProgramContentThumbnailSection';
import type { ContentProgramFormInput } from '../programContentTypes';

const { uploadFile, snackbar } = vi.hoisted(() => ({
  uploadFile: vi.fn(),
  snackbar: vi.fn(),
}));

vi.mock('@/utils/axios', () => ({ default: { post: vi.fn() } }));

vi.mock('@/api/file', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/file')>()),
  uploadFile,
}));

vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar }),
}));

describe('ProgramContentThumbnailSection', () => {
  it('업로드가 용량 초과로 실패하면 원인을 snackbar 로 알리고 값을 바꾸지 않는다', async () => {
    const file = new File(['img'], 'thumb.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: 12_345_678 });
    const error = new FileTooLargeError(file);
    uploadFile.mockRejectedValueOnce(error);
    const setInput = vi.fn();

    render(
      <ProgramContentThumbnailSection
        input={
          { thumbnail: '', desktopThumbnail: '' } as ContentProgramFormInput
        }
        setInput={setInput}
        uploadType="VOD"
      />,
    );

    const input = document.getElementById('thumbnail') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() =>
      expect(snackbar).toHaveBeenCalledWith(
        '이미지 용량이 너무 큽니다. 현재 12.3MB, 최대 10MB 까지 올릴 수 있습니다.',
      ),
    );
    expect(setInput).not.toHaveBeenCalled();
  });
});
