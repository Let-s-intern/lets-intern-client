'use client';

import { useEffect, useRef, useState } from 'react';
import type { Tab } from '@/common/doc/schema';
import { tabName } from '@/common/doc/tabs';

/** 페이지 안에서 블럭 묶음을 바꾸는 탭. 모서리와 그림자는 버튼 디자인을 따른다. */
export function TabBar({
  tabs,
  value,
  onChange,
}: {
  tabs: Tab[];
  value: string;
  onChange: (id: string) => void;
}) {
  const bar = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);

  // 고른 탭 뒤의 색판을 옮긴다. 이름을 고치거나 폰트가 늦게 와서 폭이 바뀌면 다시 잰다
  useEffect(() => {
    const active = bar.current?.querySelector<HTMLElement>(
      '[aria-selected="true"]',
    );
    if (!bar.current || !active) return;
    const measure = () =>
      setBox({ left: active.offsetLeft, width: active.offsetWidth });
    measure();
    // 탭이 많아 넘칠 때 고른 탭이 가운데 오게 한다
    const scroller = bar.current.parentElement;
    scroller?.scrollTo({
      left: active.offsetLeft - (scroller.clientWidth - active.offsetWidth) / 2,
      behavior: 'smooth',
    });
    const observer = new ResizeObserver(measure);
    for (const button of bar.current.querySelectorAll('button')) {
      observer.observe(button);
    }
    return () => observer.disconnect();
  }, [value, tabs]);

  const shape = { borderRadius: 'var(--radius)' };
  const fill = { ...shape, background: 'var(--btn)' };
  return (
    <div className="relative flex justify-center px-[15px] pb-[30px]">
      <div
        className="no-scrollbar max-w-full overflow-x-auto bg-white p-0.5"
        style={{ ...shape, boxShadow: 'var(--shadow)' }}
      >
        <div
          ref={bar}
          role="tablist"
          aria-label="페이지 탭"
          className="relative flex w-max gap-0.5"
        >
          {box && (
            <span
              aria-hidden
              className="absolute top-0 h-full transition-[left,width] duration-300"
              style={{ ...fill, ...box }}
            />
          )}
          {tabs.map(({ id }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={value === id}
              onClick={() => onChange(id)}
              className="relative h-[38px] whitespace-nowrap px-6 text-base font-medium transition-colors duration-300"
              style={{
                ...(value === id && !box ? fill : shape),
                color: value === id ? 'var(--on-btn)' : '#111111',
              }}
            >
              {tabName(tabs, id)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
