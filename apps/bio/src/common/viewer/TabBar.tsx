'use client';

import clsx from 'clsx';
import type { Tab } from '@/common/doc/schema';
import { tabName } from '@/common/doc/tabs';

/** 페이지 안에서 블럭 묶음을 바꾸는 알약 모양 탭. */
export function TabBar({
  tabs,
  value,
  onChange,
}: {
  tabs: Tab[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="relative flex justify-center px-[15px] pb-6 pt-1">
      <div
        role="tablist"
        aria-label="페이지 탭"
        className="no-scrollbar flex max-w-full overflow-x-auto rounded-full bg-white p-[3px] shadow-[0_6px_20px_rgb(20_30_60/8%)]"
      >
        {tabs.map(({ id }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={value === id}
            onClick={() => onChange(id)}
            className={clsx(
              'h-9 shrink-0 whitespace-nowrap rounded-full px-6 text-[15px] font-medium transition-colors',
              value !== id && 'text-[#111]',
            )}
            style={
              value === id
                ? { background: 'var(--btn)', color: 'var(--on-btn)' }
                : undefined
            }
          >
            {tabName(tabs, id)}
          </button>
        ))}
      </div>
    </div>
  );
}
