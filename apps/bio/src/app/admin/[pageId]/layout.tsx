import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { isLoggedIn } from '@/domain/auth/server/session';
import { EditorProvider } from '@/domain/editor/hooks/useEditor';
import { EditorShell } from '@/domain/editor/ui/EditorShell';
import { getFeeds } from '@/domain/feed/server/feed';
import { getPage, listPages } from '@/domain/page/server/repo';
import { listGuestbook } from '@/domain/submission/server/submission';
import { getDb } from '@/lib/db';
import { originOf } from '@/lib/http';

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ pageId: string }>;
}) {
  if (!(await isLoggedIn())) redirect('/login');
  const db = await getDb();
  const page = await getPage(db, (await params).pageId);
  if (!page) notFound();
  const [pages, guestbook, feeds] = await Promise.all([
    listPages(db),
    listGuestbook(db, page.id),
    getFeeds(),
  ]);
  return (
    <EditorProvider key={page.id} page={page} feeds={feeds}>
      <EditorShell
        pages={pages}
        guestbook={guestbook}
        origin={originOf(await headers())}
      >
        {children}
      </EditorShell>
    </EditorProvider>
  );
}
