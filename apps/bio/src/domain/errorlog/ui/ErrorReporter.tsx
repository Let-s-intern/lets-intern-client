'use client';

import { useEffect } from 'react';
import { reportError } from './reportError';

/** 처리하지 못한 브라우저 오류를 모은다. 확장 프로그램이 낸 오류는 우리 주소가 없어 걸러진다. */
export function ErrorReporter() {
  useEffect(() => {
    const report = (error: unknown) => {
      if (error instanceof Error && error.stack?.includes(location.origin)) {
        reportError(error);
      }
    };
    const onError = (e: ErrorEvent) => report(e.error);
    const onRejection = (e: PromiseRejectionEvent) => report(e.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
  return null;
}
