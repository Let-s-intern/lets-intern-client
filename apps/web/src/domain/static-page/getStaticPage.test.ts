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

  // null 이면 노출 중인데도 기존 페이지가 캐시되어 모두에게 보인다
  it('조회에 거듭 실패하면 null 이 아니라 던진다', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    await expect(getStaticPage('bigfirm')).rejects.toThrow('500');
  });

  it('빌드 중에는 실패해도 배포를 막지 않고 null', async () => {
    fetchMock.mockRejectedValue(new Error('network'));
    process.env.NEXT_PHASE = 'phase-production-build';
    try {
      expect(await getStaticPage('bigfirm')).toBeNull();
    } finally {
      delete process.env.NEXT_PHASE;
    }
  });

  it('한 번 실패해도 다시 받아 보여준다', async () => {
    fetchMock
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { staticPageInfo: null } }),
      });
    expect(await getStaticPage('bigfirm')).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('노출 중이면 HTML 과 메타 정보를 준다', async () => {
    fetchMock
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            staticPageInfo: {
              id: 4,
              title: '윈터',
              description: null,
              htmlUrl: 'https://bucket/static-page/Vli_index.html',
            },
          },
        }),
      })
      .mockResolvedValueOnce({ ok: true, text: async () => '<p>본문</p>' });

    expect(await getStaticPage('winter-k7x2')).toEqual({
      id: 4,
      version: 'Vli_index',
      slug: 'winter-k7x2',
      title: '윈터',
      description: null,
      html: '<p>본문</p>',
    });
  });
});
