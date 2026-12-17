'use client';

import { useEffect, useRef, useState } from 'react';

export type FrameMode = 'auto' | 'viewport';

type BridgeMessage =
  | { __staticPage: 1; type: 'height'; height: number }
  | { __staticPage: 1; type: 'scroll'; top: number }
  | {
      __staticPage: 1;
      type: 'track';
      data: Record<string, string>;
      href: string;
    };

// 헤더(Spacer) 높이. NavBar 의 Spacer 와 맞춘다
const HEADER_OFFSET = { mobile: 84, desktop: 156 };

interface Props {
  slug: string;
  html: string;
  title: string;
  mode: FrameMode;
}

/**
 * 운영이 올린 HTML 을 sandbox iframe 으로 보여준다. allow-same-origin 을 주지 않아
 * 그 HTML 의 스크립트는 렛츠커리어 쿠키·로그인 토큰에 닿지 못한다.
 * - auto: iframe 높이를 문서 높이에 맞춘다. 창이 스크롤된다. 헤더·푸터가 자연스럽다
 * - viewport: iframe 을 화면 높이로 고정하고 안에서 스크롤한다. position:fixed·100vh 가 원래대로 동작한다
 */
export default function StaticPageFrame({ slug, html, title, mode }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;

    const sendViewport = () =>
      frame.contentWindow?.postMessage(
        { type: 'viewport', height: window.innerHeight },
        '*',
      );

    const onMessage = (e: MessageEvent<BridgeMessage>) => {
      if (e.source !== frame.contentWindow || e.data?.__staticPage !== 1)
        return;
      const msg = e.data;
      if (msg.type === 'height') {
        if (mode === 'auto') setHeight(msg.height);
      } else if (msg.type === 'scroll') {
        const headerOffset =
          window.innerWidth >= 1024
            ? HEADER_OFFSET.desktop
            : HEADER_OFFSET.mobile;
        window.scrollTo({
          top:
            frame.getBoundingClientRect().top +
            window.scrollY +
            msg.top -
            headerOffset,
          behavior: 'smooth',
        });
      } else if (msg.type === 'track') {
        window.dataLayer?.push({
          event: 'static_page_click',
          static_page: slug,
          button_target: msg.data.trackTarget ?? '',
          button_location: msg.data.trackLocation ?? '',
          mentor_id: msg.data.trackMentorId ?? '',
          click_url: msg.href,
          page_url: window.location.pathname,
        });
      }
    };

    window.addEventListener('message', onMessage);
    window.addEventListener('resize', sendViewport);
    // 이미 로드된 iframe 이면 지금 보내고, 아직이면 load 때 보낸다. 둘 다 iframe 이 높이를 다시 보고하게 만든다
    frame.addEventListener('load', sendViewport);
    sendViewport();
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('resize', sendViewport);
      frame.removeEventListener('load', sendViewport);
    };
  }, [mode, slug]);

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={html}
      sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation allow-forms"
      className={
        mode === 'viewport'
          ? 'block h-[calc(100dvh-84px)] w-full border-0 lg:h-[calc(100dvh-156px)]'
          : 'block w-full border-0'
      }
      style={mode === 'auto' ? { height: height ?? '100vh' } : undefined}
    />
  );
}
