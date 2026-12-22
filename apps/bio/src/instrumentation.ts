import type { Instrumentation } from 'next';

/** 처리하지 못한 서버 오류를 개발자 설정의 에러 로그에 남긴다. */
export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { captureServerError } =
    await import('@/domain/errorlog/server/errorLog');
  await captureServerError(error, request.path);
};
