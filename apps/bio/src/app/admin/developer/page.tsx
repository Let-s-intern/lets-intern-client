import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Logo } from '@/common/brand/Logo';
import { isLoggedIn } from '@/domain/auth/server/session';
import { listErrors } from '@/domain/errorlog/server/errorLog';
import { ErrorLogList } from '@/domain/errorlog/ui/ErrorLogList';
import { ShortUrlSettings } from '@/domain/shortlink/ui/ShortUrlSettings';
import { getDb } from '@/lib/db';

/** 페이지마다가 아니라 서비스 전체에 하나씩 두는 설정. */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ from?: string | string[] }>;
}) {
  if (!(await isLoggedIn())) redirect('/login');
  const { from } = await searchParams;
  const back =
    typeof from === 'string'
      ? `/admin/${encodeURIComponent(from)}/edit`
      : '/admin';
  const logs = await listErrors(await getDb());
  return (
    <div className="min-h-screen bg-canvas text-black">
      <main className="mx-auto w-full max-w-[582px] px-4 pb-24 pt-7">
        <Link href="/admin" aria-label="Let's Link in Bio 처음으로">
          <Logo />
        </Link>
        <Link
          href={back}
          className="mt-10 inline-flex items-center gap-1.5 text-sm font-semibold text-sub hover:text-black"
        >
          <ArrowLeft size={16} /> 편집으로 돌아가기
        </Link>
        <h1 className="mt-3 text-2xl font-bold">개발자 설정</h1>
        <section className="mt-6 rounded-[10px] bg-white p-6">
          <h2 className="font-bold">단축 URL 연결 (Shlink)</h2>
          <p className="mb-5 mt-1 text-sm text-sub">
            모든 페이지의 단축 버튼이 이 서버를 씁니다
          </p>
          <ShortUrlSettings />
        </section>
        <section className="mt-3 rounded-[10px] bg-white p-6">
          <ErrorLogList logs={logs} />
        </section>
      </main>
    </div>
  );
}
