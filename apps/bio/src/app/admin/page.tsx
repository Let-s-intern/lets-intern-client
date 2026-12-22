import { redirect } from 'next/navigation';
import { isLoggedIn } from '@/domain/auth/server/session';
import { NewPageForm } from '@/domain/editor/ui/NewPageForm';
import { listPages } from '@/domain/page/server/repo';
import { getDb } from '@/lib/db';

export default async function Page() {
  if (!(await isLoggedIn())) redirect('/login');
  const [first] = await listPages(await getDb());
  if (first) redirect(`/admin/${first.id}/edit`);
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <div className="w-full max-w-[440px] rounded-[16px] bg-white p-8">
        <h1 className="mb-5 text-center text-xl font-bold">첫 페이지 만들기</h1>
        <NewPageForm />
      </div>
    </main>
  );
}
