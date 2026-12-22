'use client';

import { type RefObject, useEffect, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const GAP = 6;
const EDGE = 8;

/**
 * 버튼에 붙는 뜬 창. 창이나 휴대폰 틀 안에서 잘리지 않게 body 에 그리고,
 * 아래 자리가 모자라면 위로 연다.
 */
export function Popover({
  anchor,
  width,
  height,
  onClose,
  children,
}: {
  anchor: RefObject<HTMLElement>;
  /** 없으면 버튼과 같은 폭 */
  width?: number;
  /** 내용의 최대 높이 */
  height: number;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [style, setStyle] = useState<React.CSSProperties | null>(null);

  useLayoutEffect(() => {
    const button = anchor.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom - GAP - EDGE;
    const above = rect.top - GAP - EDGE;
    const up = below < height && above > below;
    const boxWidth = Math.min(
      width ?? rect.width,
      window.innerWidth - EDGE * 2,
    );
    setStyle({
      left: Math.max(
        EDGE,
        Math.min(rect.left, window.innerWidth - boxWidth - EDGE),
      ),
      width: boxWidth,
      maxHeight: Math.min(height, up ? above : below),
      fontFamily: getComputedStyle(button).fontFamily,
      ...(up
        ? { bottom: window.innerHeight - rect.top + GAP }
        : { top: rect.bottom + GAP }),
    });
  }, [anchor, width, height]);

  useEffect(() => {
    const outside = (e: Event) => {
      const target = e.target as Node;
      const inside =
        target instanceof Element && target.closest('[data-popover]');
      if (!inside && !anchor.current?.contains(target)) onClose();
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('scroll', outside, true);
    window.addEventListener('resize', onClose);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('scroll', outside, true);
      window.removeEventListener('resize', onClose);
    };
  }, [anchor, onClose]);

  if (!style) return null;
  return createPortal(
    <div
      data-popover
      style={style}
      className="fixed z-[100] overflow-y-auto rounded-[10px] border border-[#E3E4EA] bg-white text-black shadow-[0_8px_28px_rgb(20_30_60/16%)]"
    >
      {children}
    </div>,
    document.body,
  );
}
