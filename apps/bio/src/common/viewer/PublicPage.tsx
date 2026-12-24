'use client';

import Script from 'next/script';
import { useCallback, useEffect, useRef } from 'react';
import type { Feeds } from '@/common/doc/feed';
import type { BioDoc } from '@/common/doc/schema';
import { SCROLL_STEPS, scrollDepth } from '@/domain/report/utils/scroll';
import { BioPage } from './BioPage';
import type { GuestbookEntry } from './context';

function storedId(storage: Storage, key: string): string {
  const id = storage.getItem(key) ?? crypto.randomUUID();
  storage.setItem(key, id);
  return id;
}

function send(body: object) {
  let ids = { visitor: '', session: '' };
  try {
    ids = {
      visitor: storedId(localStorage, 'bio_visitor'),
      session: storedId(sessionStorage, 'bio_session'),
    };
  } catch {
    // 저장소를 막아 둔 브라우저는 방문마다 새 방문자로 센다
    ids = { visitor: crypto.randomUUID(), session: crypto.randomUUID() };
  }
  fetch('/api/track', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...ids,
      referrer: document.referrer,
      utmSource: new URLSearchParams(location.search).get('utm_source') ?? '',
      ...body,
    }),
  }).catch(() => {});
}

/** 방문자가 여는 페이지. 방문, 클릭, 머문 시간을 기록하고 외부 분석 도구를 붙인다. */
export function PublicPage({
  doc,
  pageId,
  url,
  guestbook,
  feeds,
  startTab,
}: {
  doc: BioDoc;
  pageId: string;
  url: string;
  guestbook: GuestbookEntry[];
  feeds: Feeds;
  startTab: string;
}) {
  const viewed = useRef(false);
  useEffect(() => {
    if (!viewed.current) {
      viewed.current = true;
      send({ pageId, type: 'view' });
    }
    let since = Date.now();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        since = Date.now();
        return;
      }
      const dwell = Math.min(3600, Math.round((Date.now() - since) / 1000));
      if (dwell > 0) send({ pageId, type: 'leave', dwell });
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [pageId]);

  useEffect(() => {
    let next = 0;
    const measure = () => {
      const { scrollHeight } = document.documentElement;
      const depth = scrollDepth(scrollY, innerHeight, scrollHeight);
      while (next < SCROLL_STEPS.length && SCROLL_STEPS[next] <= depth) {
        send({ pageId, type: 'scroll', item: String(SCROLL_STEPS[next]) });
        next += 1;
      }
    };
    // 이미지가 자리를 잡기 전에 재면 깊이가 부풀려진다
    const timer = setTimeout(() => {
      measure();
      addEventListener('scroll', measure, { passive: true });
    }, 1000);
    return () => {
      clearTimeout(timer);
      removeEventListener('scroll', measure);
    };
  }, [pageId]);

  const track = useCallback(
    (blockId: string, item?: string) =>
      send({ pageId, type: 'click', blockId, item }),
    [pageId],
  );
  const { ga4, metaPixel, tiktokPixel } = doc.settings;
  return (
    <>
      <BioPage
        doc={doc}
        pageId={pageId}
        url={url}
        guestbook={guestbook}
        feeds={feeds}
        track={track}
        startTab={startTab}
      />
      {ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} />
          <Script id="ga4">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4}');`}</Script>
        </>
      )}
      {metaPixel && (
        <Script id="meta-pixel">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}</Script>
      )}
      {tiktokPixel && (
        <Script id="tiktok-pixel">{`!function(w,d,t){w.TiktokAnalyticsObject=t;var q=w[t]=w[t]||[];q.methods=['page','track','identify'];q.setAndDefer=function(o,m){o[m]=function(){o.push([m].concat([].slice.call(arguments,0)))}};q.methods.forEach(function(m){q.setAndDefer(q,m)});q.load=function(id){var u='https://analytics.tiktok.com/i18n/pixel/events.js';q._i=q._i||{};q._i[id]=[];q._i[id]._u=u;q._t=q._t||{};q._t[id]=+new Date;q._o=q._o||{};q._o[id]={};var s=d.createElement('script');s.async=!0;s.src=u+'?sdkid='+id+'&lib='+t;d.head.appendChild(s)};q.load('${tiktokPixel}');q.page()}(window,document,'ttq');`}</Script>
      )}
    </>
  );
}
