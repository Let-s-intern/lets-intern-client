'use client';

import { useEffect } from 'react';
import { reportError } from '@/domain/errorlog/ui/reportError';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // digest 가 있으면 서버에서 난 오류라 서버가 이미 남겼다
    if (!error.digest) reportError(error);
  }, [error]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas p-4 text-center">
      <h1 className="text-xl font-bold">화면을 불러오지 못했습니다</h1>
      <button
        type="button"
        onClick={reset}
        className="h-[46px] rounded-[5px] bg-black px-6 font-semibold text-white"
      >
        다시 시도
      </button>
    </main>
  );
}
