import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { tabAt, tabName, tabPath } from '@/common/doc/tabs';
import { toPublicDoc } from '@/common/doc/visibility';
import { PublicPage } from '@/common/viewer/PublicPage';
import { getFeeds } from '@/domain/feed/server/feed';
import { getPageBySlug } from '@/domain/page/server/repo';
import { listGuestbook } from '@/domain/submission/server/submission';
import { getDb } from '@/lib/db';
import { originOf } from '@/lib/http';

interface Props {
  /** sub 는 서브 페이지 주소. /letscareer/page1 이면 ['page1'] */
  params: Promise<{ slug: string; sub?: string[] }>;
}

const load = cache(async (slug: string) => {
  const page = await getPageBySlug(await getDb(), decodeURIComponent(slug));
  return page?.doc.settings.published ? page : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, sub } = await params;
  const page = await load(slug);
  if (!page) return {};
  const { profile, settings, tabs } = page.doc;
  const tab = tabAt(tabs, sub);
  if (tab === null) return {};
  const path = `/${page.slug}${tabPath(tabs, tab)}`;
  const name = settings.metaTitle || profile.title || page.slug;
  // 서브 페이지는 무엇을 공유했는지 보이게 자기 이름을 앞세운다
  const title = sub ? `${tabName(tabs, tab)} | ${profile.title || name}` : name;
  const description = settings.metaDescription || profile.description;
  const image = settings.og.image || profile.image || profile.cover;
  const base = originOf(await headers());
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: path },
    icons: settings.favicon ? { icon: settings.favicon } : undefined,
    robots: { index: settings.searchable, follow: settings.searchable },
    openGraph: {
      title: (!sub && settings.og.title) || title,
      description: settings.og.description || description,
      url: path,
      siteName: profile.title || undefined,
      locale: 'ko_KR',
      images: image ? [image] : undefined,
    },
  };
}

export default async function Page({ params }: Props) {
  const { slug, sub } = await params;
  const page = await load(slug);
  if (!page) notFound();
  const doc = toPublicDoc(page.doc);
  const startTab = tabAt(doc.tabs, sub);
  if (startTab === null) notFound();
  const [guestbook, feeds] = await Promise.all([
    getDb().then((db) => listGuestbook(db, page.id)),
    getFeeds(doc),
  ]);
  return (
    <PublicPage
      doc={doc}
      pageId={page.id}
      url={`${originOf(await headers())}/${page.slug}`}
      guestbook={guestbook}
      feeds={feeds}
      startTab={startTab}
    />
  );
}
