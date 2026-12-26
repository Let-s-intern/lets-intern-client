import { getMentorBanner } from './getMentorBanner';

const item = (
  agentType: 'PC' | 'MOBILE',
  title: string,
  fileUrl = `${title}-${agentType}`,
) => ({
  type: 'MENTOR',
  agentType,
  title,
  landingUrl: `https://l.letscareer.co.kr/${title}`,
  fileUrl,
});

describe('getMentorBanner', () => {
  const fetchMock = jest.fn();
  const respond = (commonBannerList: unknown[]) =>
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { commonBannerList } }),
    });

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it('여러 개면 가장 최근 배너의 PC·모바일 이미지를 준다', async () => {
    respond([
      item('MOBILE', 'new'),
      item('PC', 'new'),
      item('PC', 'old'),
      item('MOBILE', 'old'),
    ]);
    expect(await getMentorBanner()).toEqual({
      title: 'new',
      landingUrl: 'https://l.letscareer.co.kr/new',
      pcImgUrl: 'new-PC',
      mobileImgUrl: 'new-MOBILE',
    });
  });

  it('노출 중인 배너가 없으면 null', async () => {
    respond([]);
    expect(await getMentorBanner()).toBeNull();
  });

  it('한쪽 이미지가 없으면 null', async () => {
    respond([item('PC', 'new')]);
    expect(await getMentorBanner()).toBeNull();
  });

  it('서버가 MENTOR 를 모르거나 연결이 안 되면 null', async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    expect(await getMentorBanner()).toBeNull();
    fetchMock.mockRejectedValueOnce(new Error('network'));
    expect(await getMentorBanner()).toBeNull();
  });
});
