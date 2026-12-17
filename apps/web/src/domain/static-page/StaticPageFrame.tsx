'use client';

import { useEffect, useRef, useState } from 'react';

type TrackMessage = {
  __staticPage: 1;
  type: 'track';
  data: Record<string, string>;
  href: string;
};

interface Props {
  slug: string;
  html: string;
  title: string;
}

/**
 * 운영이 올린 HTML 을 sandbox iframe 으로 보여준다. allow-same-origin 을 주지 않아
 * 그 HTML 의 스크립트는 렛츠커리어 쿠키·로그인 토큰에 닿지 못한다.
 * iframe 은 헤더 아래 화면 높이로 고정하고 안에서 스크롤한다. 그래야 HTML 의 position:fixed·sticky·100vh 가
 * 브라우저에서 따로 열었을 때와 같게 동작한다. 안쪽 끝까지 내리면 창이 이어서 스크롤되어 푸터가 보인다.
 */
export default function StaticPageFrame({ slug, html, title }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  // 헤더 높이는 화면 폭·경로마다 다르다. 처음에는 CSS 값으로 그리고, 실제 위치를 재서 맞춘다
  const [top, setTop] = useState<number | null>(null);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;

    const measure = () =>
      setTop(frame.getBoundingClientRect().top + window.scrollY);

    const onMessage = (e: MessageEvent<TrackMessage>) => {
      if (e.source !== frame.contentWindow || e.data?.__staticPage !== 1)
        return;
      if (e.data.type !== 'track') return;
      const { data, href } = e.data;
      window.dataLayer?.push({
        event: 'static_page_click',
        static_page: slug,
        button_target: data.trackTarget ?? '',
        button_location: data.trackLocation ?? '',
        mentor_id: data.trackMentorId ?? '',
        click_url: href,
        page_url: window.location.pathname,
      });
    };

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('message', onMessage);
    };
  }, [slug]);

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-forms"
      className="block h-[calc(100dvh-84px)] w-full border-0 lg:h-[calc(100dvh-156px)]"
      style={top === null ? undefined : { height: `calc(100dvh - ${top}px)` }}
    />
  );
}
