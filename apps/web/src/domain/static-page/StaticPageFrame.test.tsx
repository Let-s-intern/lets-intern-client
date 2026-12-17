import { act, render } from '@testing-library/react';

import StaticPageFrame from './StaticPageFrame';

function renderFrame() {
  const { container } = render(
    <StaticPageFrame slug="bigfirm" title="윈터" html="<p>본문</p>" />,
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
      href: '/live-mentoring/13276',
    });

    expect(window.dataLayer).toEqual([
      expect.objectContaining({
        event: 'static_page_click',
        static_page: 'bigfirm',
        button_target: 'mentor',
        button_location: 'card',
        mentor_id: '13276',
        click_url: '/live-mentoring/13276',
      }),
    ]);
  });

  it('다른 창이 보낸 메시지는 무시한다', () => {
    renderFrame();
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
      <StaticPageFrame slug="bigfirm" title="윈터" html="<p>본문</p>" />,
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
