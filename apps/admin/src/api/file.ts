import { ApiError } from '@letscareer/api';
import { z } from 'zod';
import axios from '../utils/axios';
import invariant from '../utils/invariant';
import { generateRandomString } from '../utils/random';

export const fileType = z.enum([
  'BANNER_MAIN',
  'BANNER_PROGRAM',
  'BANNER_POPUP',
  'CHALLENGE',
  'LIVE',
  'VOD',
  'GUIDEBOOK',
  'BLOG',
  'REPORT',
  'BLOG_BANNER',
  'CURATION_ITEM',
  'BANNER_MAIN_BOTTOM',
  'COMMON_BANNER',
  'USER_PROFILE',
  'MEMBERSHIP',
  // 어드민 회사 로고 라이브러리(LC-3498). 서버 `FileType.COMPANY_LOGO("company-logo")`
  'COMPANY_LOGO',
  // 1:1 LIVE 멘토링 썸네일(LC-3508). 서버 `FileType.LIVE_MENTORING("program/live-mentoring/")`
  'LIVE_MENTORING',
  // 정적 페이지 HTML. 서버 `FileType.STATIC_PAGE("static-page/")`
  'STATIC_PAGE',
]);

export type FileType = z.infer<typeof fileType>;

// API Gateway 한도(10,485,760 바이트)보다 작게 십진수 10MB 로 잡아 multipart 오버헤드 여유를 둔다
export const MAX_UPLOAD_FILE_BYTES = 10 * 1000 * 1000;

const toMegabytes = (bytes: number) => (bytes / 1000 / 1000).toFixed(1);

export class FileTooLargeError extends Error {
  constructor(file: File) {
    super(
      `이미지 용량이 너무 큽니다. 현재 ${toMegabytes(file.size)}MB, 최대 ${MAX_UPLOAD_FILE_BYTES / 1000 / 1000}MB 까지 올릴 수 있습니다.`,
    );
    this.name = 'FileTooLargeError';
  }
}

export function getUploadErrorMessage(error: unknown): string {
  if (error instanceof FileTooLargeError || error instanceof ApiError) {
    return error.message;
  }
  return '이미지 업로드에 실패했습니다. 파일 크기와 네트워크 상태를 확인해 주세요.';
}

export async function uploadFile({
  file,
  type,
  name,
}: {
  file: File;
  type: FileType;
  name?: string;
}) {
  if (file.size > MAX_UPLOAD_FILE_BYTES) throw new FileTooLargeError(file);

  const formData = new FormData();
  formData.append(
    'file',
    file,
    name ?? `${generateRandomString(10)}_${file.name}`,
  );

  const res = await axios.post('/file', formData, {
    params: { type },
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  const fileUrl = res?.data?.data?.fileUrl;
  invariant(
    typeof fileUrl === 'string',
    'fileUrl 의 값이 올바르지 않습니다: ' + res.data.data.fileUrl,
  );

  return fileUrl;
}

export async function uploadFileForId({
  file,
  type,
}: {
  file: File;
  type: FileType;
}) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await axios.post('/file', formData, {
    params: { type },
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return res.data.data.fileId as number;
}
