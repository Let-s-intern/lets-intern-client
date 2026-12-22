import { redirect } from 'next/navigation';
import { isLoggedIn } from '@/domain/auth/server/session';
import { LoginForm } from '@/domain/auth/ui/LoginForm';

export default async function Page() {
  if (await isLoggedIn()) redirect('/admin');
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <LoginForm />
    </main>
  );
}
