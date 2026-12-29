import { act, render } from '@testing-library/react';

import StaticPageFrame from './StaticPageFrame';

function renderFrame() {
  const { container } = render(
    <StaticPageFrame
      id={4}
      slug="bigfirm"
      version="Vli_index"
      title="윈터"
      html="<p>본문</p>"
    />,
  );
  return container.querySelector('iframe')!;
}

function post(source: MessageEventSource | null, data: unknown) {
  window.dispatchEvent(new MessageEvent('message', { source, data }));
}

describe('StaticPageFrame', () => {
  beforeEach(() => {
    window.dataLayer = [];
  });

  it('업로드 HTML 이 사이트 쿠키에 닿지 않도록 allow-same-origin 없이 띄운다', () => {
    const sandbox = renderFrame().getAttribute('sandbox')!;
    expect(sandbox).toContain('allow-scripts');
    expect(sandbox).toContain('allow-top-navigation-by-user-activation');
    expect(sandbox).not.toContain('allow-same-origin');
  });

  it('GTM 이 정적 페이지를 알아보는 속성을 단다', () => {
    expect(renderFrame().dataset.staticPage).toBe('bigfirm');
  });

  it('iframe 이 보낸 클릭을 static_page_click 으로 dataLayer 에 남긴다', () => {
    const frame = renderFrame();
    post(frame.contentWindow, {
      __staticPage: 1,
      type: 'track',
      data: {
        trackTarget: 'mentor',
        trackLocation: 'card',
        trackMentorId: '13276',
      },
      text: '멘토 보기',
      href: '/live-mentoring/13276',
    });

    expect(window.dataLayer).toEqual([
      expect.objectContaining({ event: 'static_page_view' }),
      expect.objectContaining({
        event: 'static_page_click',
        static_page: 'bigfirm',
        static_page_id: '4',
        static_page_title: '윈터',
        static_page_version: 'Vli_index',
        click_text: '멘토 보기',
        button_target: 'mentor',
        button_location: 'card',
        mentor_id: '13276',
        click_url: '/live-mentoring/13276',
      }),
    ]);
  });

  it('열릴 때 조회를, 스크롤 구간에 닿으면 깊이를 남긴다', () => {
    const frame = renderFrame();
    post(frame.contentWindow, { __staticPage: 1, type: 'depth', depth: 50 });

    expect(window.dataLayer).toEqual([
      {
        event: 'static_page_view',
        static_page: 'bigfirm',
        static_page_id: '4',
        static_page_title: '윈터',
        static_page_version: 'Vli_index',
        page_url: '/',
      },
      expect.objectContaining({
        event: 'static_page_scroll',
        static_page_id: '4',
        scroll_depth: '50',
      }),
    ]);
  });

  it('다른 창이 보낸 메시지는 무시한다', () => {
    renderFrame();
    window.dataLayer = [];
    post(window, { __staticPage: 1, type: 'track', data: {}, href: '' });
    expect(window.dataLayer).toEqual([]);
  });

  it('iframe 안에서 아래로 스크롤하면 방향을 알리고 헤더 자리까지 올라간다', () => {
    const announced: unknown[] = [];
    const listen = (e: Event) => announced.push((e as CustomEvent).detail);
    window.addEventListener('static-page:scroll', listen);
    jest
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ top: 84 } as DOMRect);

    const { container, unmount } = render(
      <StaticPageFrame
        id={4}
        slug="bigfirm"
        version="Vli_index"
        title="윈터"
        html="<p>본문</p>"
      />,
    );
    const frame = container.querySelector('iframe')!;

    act(() =>
      post(frame.contentWindow, {
        __staticPage: 1,
        type: 'scroll',
        direction: 'DOWN',
      }),
    );
    expect(frame.style.marginTop).toBe('-84px');

    act(() =>
      post(frame.contentWindow, {
        __staticPage: 1,
        type: 'scroll',
        direction: 'UP',
      }),
    );
    expect(frame.style.marginTop).toBe('0px');

    unmount();
    expect(announced).toEqual(['DOWN', 'UP', null]);
    window.removeEventListener('static-page:scroll', listen);
    jest.restoreAllMocks();
  });
});
