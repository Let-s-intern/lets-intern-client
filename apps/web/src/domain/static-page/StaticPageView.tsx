import { prepareStaticHtml } from './frameBridge';
import type { StaticPage } from './getStaticPage';
import StaticPageFrame from './StaticPageFrame';

export default function StaticPageView({
  page,
  fallbackTitle,
}: {
  page: StaticPage;
  fallbackTitle: string;
}) {
  return (
    <StaticPageFrame
      id={page.id}
      slug={page.slug}
      version={page.version}
      title={page.title ?? fallbackTitle}
      html={prepareStaticHtml(page.html)}
    />
  );
}
