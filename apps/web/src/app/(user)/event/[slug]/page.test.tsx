import { render } from '@testing-library/react';

import { getStaticPage } from '@/domain/static-page/getStaticPage';

import Page, { generateMetadata } from './page';

jest.mock('@/domain/static-page/getStaticPage', () => ({
  getStaticPage: jest.fn(),
}));
jest.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NEXT_NOT_FOUND');
  },
}));

const mocked = getStaticPage as jest.MockedFunction<typeof getStaticPage>;
const params = (slug: string) => ({ params: Promise.resolve({ slug }) });

describe('/event/[slug]', () => {
  it('노출 중인 정적 페이지가 없으면 404', async () => {
    mocked.mockResolvedValue(null);
    await expect(Page(params('nope'))).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('노출 중이면 iframe 으로 보여준다', async () => {
    mocked.mockResolvedValue({
      id: 1,
      version: 'a_index',
      slug: 'winter-k7x2',
      title: '윈터',
      description: null,
      html: '<p>본문</p>',
    });
    const { container } = render(await Page(params('winter-k7x2')));
    expect(container.querySelector('iframe')?.getAttribute('title')).toBe(
      '윈터',
    );
  });

  it('검색엔진에 노출하지 않는다', async () => {
    mocked.mockResolvedValue(null);
    const metadata = await generateMetadata(params('winter-k7x2'));
    expect(metadata.robots).toEqual({ index: false, follow: false });
  });
});
