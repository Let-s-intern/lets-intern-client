'use client';

import { useEffect, useState } from 'react';

export type StaticPageScrollDirection = 'UP' | 'DOWN';

const EVENT = 'static-page:scroll';

/**
 * 정적 페이지는 iframe 안에서 스크롤해 창 스크롤이 없다. 그래서 헤더가 창 스크롤로 숨지 못한다.
 * iframe 안 스크롤 방향을 창 이벤트로 알린다. null 이면 정적 페이지를 벗어난 것이다.
 */
export function announceStaticPageScroll(
  direction: StaticPageScrollDirection | null,
) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: direction }));
}

/** 정적 페이지 스크롤 방향. 정적 페이지가 아니면 null */
export function useStaticPageScrollDirection() {
  const [direction, setDirection] = useState<StaticPageScrollDirection | null>(
    null,
  );

  useEffect(() => {
    const onScroll = (e: Event) =>
      setDirection((e as CustomEvent<StaticPageScrollDirection | null>).detail);
    window.addEventListener(EVENT, onScroll);
    return () => window.removeEventListener(EVENT, onScroll);
  }, []);

  return direction;
}
