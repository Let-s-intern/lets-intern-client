'use client';

import { useEffect, useRef, useState } from 'react';

import {
  announceStaticPageScroll,
  StaticPageScrollDirection,
} from './staticPageScroll';

type FrameMessage =
  | {
      __staticPage: 1;
      type: 'track';
      data: Record<string, string>;
      text: string;
      href: string;
    }
  | { __staticPage: 1; type: 'scroll'; direction: StaticPageScrollDirection }
  | { __staticPage: 1; type: 'depth'; depth: number };

interface Props {
  id: number;
  slug: string;
  version: string;
  html: string;
  title: string;
}

/**
 * 운영이 올린 HTML 을 sandbox iframe 으로 보여준다. allow-same-origin 을 주지 않아
 * 그 HTML 의 스크립트는 렛츠커리어 쿠키·로그인 토큰에 닿지 못한다.
 * iframe 은 헤더 아래 화면 높이로 고정하고 안에서 스크롤한다. 그래야 HTML 의 position:fixed·sticky·100vh 가
 * 브라우저에서 따로 열었을 때와 같게 동작한다. 안쪽 끝까지 내리면 창이 이어서 스크롤되어 푸터가 보인다.
 * 안쪽에서 아래로 스크롤하면 사이트 헤더가 숨고, 그동안 iframe 이 헤더 자리까지 올라가 화면을 채운다.
 * 조회·클릭·스크롤은 static_page_* 이벤트로 dataLayer 에 남긴다. 어느 페이지의 어느 HTML 인지 늘 함께 보낸다.
 */
export default function StaticPageFrame({
  id,
  slug,
  version,
  html,
  title,
}: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  // 헤더 높이는 화면 폭·경로마다 다르다. 처음에는 CSS 값으로 그리고, 실제 위치를 재서 맞춘다
  const [top, setTop] = useState<number | null>(null);
  const [headerHidden, setHeaderHidden] = useState(false);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;

    const track = (event: string, params: Record<string, string> = {}) =>
      window.dataLayer?.push({
        event,
        static_page: slug,
        static_page_id: String(id),
        static_page_title: title,
        static_page_version: version,
        page_url: window.location.pathname,
        ...params,
      });

    // 헤더가 숨어 있으면 iframe 이 음수 margin 으로 올라가 있으니, 그만큼 빼서 원래 자리를 잰다
    const measure = () =>
      setTop(
        frame.getBoundingClientRect().top +
          window.scrollY -
          (parseFloat(getComputedStyle(frame).marginTop) || 0),
      );

    const onMessage = (e: MessageEvent<FrameMessage>) => {
      if (e.source !== frame.contentWindow || e.data?.__staticPage !== 1)
        return;
      if (e.data.type === 'scroll') {
        setHeaderHidden(e.data.direction === 'DOWN');
        announceStaticPageScroll(e.data.direction);
        return;
      }
      if (e.data.type === 'depth') {
        track('static_page_scroll', { scroll_depth: String(e.data.depth) });
        return;
      }
      if (e.data.type !== 'track') return;
      const { data, text, href } = e.data;
      track('static_page_click', {
        button_target: data.trackTarget ?? '',
        button_location: data.trackLocation ?? '',
        mentor_id: data.trackMentorId ?? '',
        click_text: text,
        click_url: href,
      });
    };

    measure();
    track('static_page_view');
    window.addEventListener('resize', measure);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('message', onMessage);
      // 다른 페이지로 가면 헤더가 원래 창 스크롤 기준으로 돌아간다
      announceStaticPageScroll(null);
    };
  }, [id, slug, title, version]);

  return (
    <iframe
      ref={ref}
      title={title}
      // GTM 이 이 속성으로 정적 페이지를 알아보고, 바깥 창 기준의 detail_scroll 을 막는다
      data-static-page={slug}
      srcDoc={html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-forms"
      className="block h-[calc(100dvh-84px)] w-full border-0 transition-[margin,height] duration-300 lg:h-[calc(100dvh-156px)]"
      style={
        top === null
          ? undefined
          : headerHidden
            ? { height: '100dvh', marginTop: -top }
            : { height: `calc(100dvh - ${top}px)`, marginTop: 0 }
      }
    />
  );
}
