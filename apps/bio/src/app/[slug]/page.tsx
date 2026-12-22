import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { toPublicDoc } from '@/common/doc/visibility';
import { PublicPage } from '@/common/viewer/PublicPage';
import { getFeeds } from '@/domain/feed/server/feed';
import { getPageBySlug } from '@/domain/page/server/repo';
import { listGuestbook } from '@/domain/submission/server/submission';
import { getDb } from '@/lib/db';
import { originOf } from '@/lib/http';

interface Props {
  params: Promise<{ slug: string }>;
}

const load = cache(async (slug: string) => {
  const page = await getPageBySlug(await getDb(), decodeURIComponent(slug));
  return page?.doc.settings.published ? page : null;
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await load((await params).slug);
  if (!page) return {};
  const { profile, settings } = page.doc;
  const title = settings.metaTitle || profile.title || page.slug;
  const description = settings.metaDescription || profile.description;
  const image = settings.og.image || profile.image || profile.cover;
  const base = originOf(await headers());
  return {
    metadataBase: new URL(base),
    title,
    description,
    alternates: { canonical: `/${page.slug}` },
    icons: settings.favicon ? { icon: settings.favicon } : undefined,
    robots: { index: settings.searchable, follow: settings.searchable },
    openGraph: {
      title: settings.og.title || title,
      description: settings.og.description || description,
      url: `/${page.slug}`,
      images: image ? [image] : undefined,
    },
  };
}

export default async function Page({ params }: Props) {
  const page = await load((await params).slug);
  if (!page) notFound();
  const doc = toPublicDoc(page.doc);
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
    />
  );
}
