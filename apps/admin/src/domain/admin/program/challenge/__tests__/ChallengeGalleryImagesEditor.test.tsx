import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChallengeContent } from '@/types/interface';
import ChallengeGalleryImagesEditor from '../ChallengeGalleryImagesEditor';

const { uploadFile, snackbar } = vi.hoisted(() => ({
  uploadFile: vi.fn(),
  snackbar: vi.fn(),
}));

vi.mock('@/api/file', () => ({
  fileType: { enum: { CHALLENGE: 'CHALLENGE' } },
  getUploadErrorMessage: () => '업로드 실패',
  uploadFile,
}));
vi.mock('@/hooks/useAdminSnackbar', () => ({
  useAdminSnackbar: () => ({ snackbar }),
}));

let latest: ChallengeContent;

function Harness({ initial }: { initial: string[] }) {
  const [content, setContent] = useState<ChallengeContent>({
    galleryImages: initial,
  } as ChallengeContent);
  latest = content;
  return (
    <ChallengeGalleryImagesEditor
      images={content.galleryImages}
      setContent={setContent}
    />
  );
}

const files = (n: number) =>
  Array.from({ length: n }, (_, i) => new File(['x'], `${i}.png`));

const select = (list: File[]) =>
  fireEvent.change(screen.getByLabelText('갤러리 이미지 추가'), {
    target: { files: list },
  });

describe('ChallengeGalleryImagesEditor', () => {
  beforeEach(() => {
    uploadFile.mockReset();
    snackbar.mockReset();
    uploadFile.mockImplementation(async ({ file }: { file: File }) => {
      return `https://cdn/${file.name}`;
    });
  });

  it('고른 이미지를 올려 뒤에 붙인다', async () => {
    render(<Harness initial={['a']} />);
    select(files(2));

    await waitFor(() =>
      expect(latest.galleryImages).toEqual([
        'a',
        'https://cdn/0.png',
        'https://cdn/1.png',
      ]),
    );
  });

  it('8장을 넘는 만큼은 올리지 않고 알린다', async () => {
    render(<Harness initial={['a', 'b', 'c', 'd', 'e', 'f']} />);
    select(files(4));

    await waitFor(() => expect(latest.galleryImages).toHaveLength(8));
    expect(uploadFile).toHaveBeenCalledTimes(2);
    expect(snackbar).toHaveBeenCalled();
  });

  it('8장이 차면 추가 칸을 숨긴다', () => {
    render(<Harness initial={Array.from({ length: 8 }, (_, i) => `${i}`)} />);

    expect(screen.queryByLabelText('갤러리 이미지 추가')).toBeNull();
  });

  it('순서를 바꾸고 지운다', () => {
    render(<Harness initial={['a', 'b', 'c']} />);

    fireEvent.click(screen.getByLabelText('1번째 이미지 뒤로'));
    expect(latest.galleryImages).toEqual(['b', 'a', 'c']);

    fireEvent.click(screen.getByLabelText('3번째 이미지 앞으로'));
    expect(latest.galleryImages).toEqual(['b', 'c', 'a']);

    fireEvent.click(screen.getByLabelText('1번째 이미지 삭제'));
    expect(latest.galleryImages).toEqual(['c', 'a']);
  });

  it('업로드가 실패하면 목록을 그대로 두고 알린다', async () => {
    uploadFile.mockRejectedValue(new Error('x'));
    render(<Harness initial={['a']} />);
    select(files(1));

    await waitFor(() => expect(snackbar).toHaveBeenCalledWith('업로드 실패'));
    expect(latest.galleryImages).toEqual(['a']);
  });
});
