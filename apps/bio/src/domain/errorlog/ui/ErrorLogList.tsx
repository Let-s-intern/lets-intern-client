'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import type { ErrorLog } from '../server/errorLog';

const time = (ms: number) =>
  new Date(ms).toLocaleTimeString('ko-KR', {
    timeZone: 'Asia/Seoul',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

export function ErrorLogList({ logs }: { logs: ErrorLog[] }) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="font-bold">에러 로그</h2>
        <button
          type="button"
          disabled={loading}
          onClick={() => startTransition(() => router.refresh())}
          className="rounded-[5px] border border-line px-3 py-1.5 text-sm font-semibold disabled:opacity-40"
        >
          {loading ? '불러오는 중' : '새로고침'}
        </button>
      </div>
      <p className="mb-4 mt-1 text-sm text-sub">
        오늘 생긴 오류만 보입니다. 매일 0시에 비웁니다
      </p>
      {logs.length === 0 ? (
        <p className="py-8 text-center text-sm text-sub">
          오늘은 오류가 없습니다
        </p>
      ) : (
        <ul className="divide-y divide-[#ECECF0] border-t border-[#ECECF0]">
          {logs.map((log) => (
            <li key={log.id}>
              <details className="py-3 text-sm">
                <summary className="cursor-pointer list-none">
                  <span className="flex gap-2 text-xs text-sub">
                    <span>{log.source === 'server' ? '서버' : '브라우저'}</span>
                    <span className="min-w-0 flex-1 truncate">{log.path}</span>
                    {log.count > 1 && <span>{log.count}번</span>}
                    <span>{time(log.lastAt)}</span>
                  </span>
                  <span className="mt-1 line-clamp-2 break-all font-semibold">
                    {log.message}
                  </span>
                </summary>
                <pre className="mt-3 max-h-[300px] overflow-auto whitespace-pre-wrap break-all rounded-[5px] bg-[#F3F4F7] p-3 text-xs">
                  {log.stack || '자세한 기록이 없습니다'}
                </pre>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
