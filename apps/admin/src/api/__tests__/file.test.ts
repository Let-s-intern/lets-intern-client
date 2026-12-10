import { ApiError } from '@letscareer/api';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  FileTooLargeError,
  getUploadErrorMessage,
  MAX_UPLOAD_FILE_BYTES,
  uploadFile,
} from '../file';

const { post } = vi.hoisted(() => ({ post: vi.fn() }));

vi.mock('../../utils/axios', () => ({ default: { post } }));

function fileOfSize(bytes: number) {
  const file = new File(['x'], 'thumbnail.png', { type: 'image/png' });
  Object.defineProperty(file, 'size', { value: bytes });
  return file;
}

afterEach(() => {
  post.mockReset();
});

describe('uploadFile', () => {
  it('10MB 를 넘으면 요청을 보내지 않고 현재·최대 크기를 알린다', async () => {
    const promise = uploadFile({
      file: fileOfSize(12_345_678),
      type: 'CHALLENGE',
    });

    await expect(promise).rejects.toBeInstanceOf(FileTooLargeError);
    await expect(promise).rejects.toThrow(
      '이미지 용량이 너무 큽니다. 현재 12.3MB, 최대 10MB 까지 올릴 수 있습니다.',
    );
    expect(post).not.toHaveBeenCalled();
  });

  it('10MB 이하면 업로드 요청을 보낸다', async () => {
    post.mockResolvedValue({
      data: { data: { fileUrl: 'https://cdn.example.com/a.png' } },
    });

    const url = await uploadFile({
      file: fileOfSize(MAX_UPLOAD_FILE_BYTES),
      type: 'CHALLENGE',
    });

    expect(post).toHaveBeenCalledTimes(1);
    expect(url).toBe('https://cdn.example.com/a.png');
  });
});

describe('getUploadErrorMessage', () => {
  it('용량 초과면 그 문구를 돌려준다', () => {
    const error = new FileTooLargeError(fileOfSize(11_000_000));
    expect(getUploadErrorMessage(error)).toBe(error.message);
  });

  it('서버 에러면 서버 문구를 돌려준다', () => {
    const error = new ApiError({
      code: 'INVALID_FILE',
      message: '지원하지 않는 파일 형식입니다.',
      status: 400,
      endpoint: '/file',
      method: 'POST',
    });
    expect(getUploadErrorMessage(error)).toBe('지원하지 않는 파일 형식입니다.');
  });

  it('응답 없는 실패면 기본 문구를 돌려준다', () => {
    expect(getUploadErrorMessage(new Error('Network Error'))).toBe(
      '이미지 업로드에 실패했습니다. 파일 크기와 네트워크 상태를 확인해 주세요.',
    );
  });
});
