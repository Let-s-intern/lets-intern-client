import { getStaticPage } from './getStaticPage';

describe('getStaticPage', () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it.each(['../user', 'Bigfirm', 'a b', '멘토관', ''])(
    '규칙에 어긋나는 주소(%s)는 서버에 묻지 않고 null',
    async (slug) => {
      expect(await getStaticPage(slug)).toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it('노출 중인 것이 없으면 null', async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { staticPageInfo: null } }),
    });
    expect(await getStaticPage('bigfirm')).toBeNull();
  });

  it('HTML 을 받지 못하면 null', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            staticPageInfo: { htmlUrl: 'https://bucket/static-page/a.html' },
          },
        }),
      })
      .mockResolvedValueOnce({ ok: false });
    expect(await getStaticPage('bigfirm')).toBeNull();
  });

  it('노출 중이면 HTML 과 메타 정보를 준다', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            staticPageInfo: {
              title: '윈터',
              description: null,
              htmlUrl: 'https://bucket/static-page/a.html',
            },
          },
        }),
      })
      .mockResolvedValueOnce({ ok: true, text: async () => '<p>본문</p>' });

    expect(await getStaticPage('winter-k7x2')).toEqual({
      slug: 'winter-k7x2',
      title: '윈터',
      description: null,
      html: '<p>본문</p>',
    });
  });
});
