'use client';

import clsx from 'clsx';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import type { Design } from '@/common/doc/schema';
import { safeUrl, withUtm } from '@/common/doc/url';
import { useViewer } from './context';

export const cardStyle = {
  background: 'var(--card)',
  color: 'var(--on-card)',
  borderRadius: 'var(--radius)',
  boxShadow: 'var(--shadow)',
};
export const buttonStyle = {
  background: 'var(--btn)',
  color: 'var(--on-btn)',
  borderRadius: 'var(--radius)',
};

/** 카드 배경과 내용 사이에 색을 까는 액션 */
const PAINTS: Design['action'][] = [
  'splash',
  'swipe',
  'circle',
  'rise',
  'curtain',
  'diagonal',
  'gradient',
];

export function actionClass(action: Design['action']): string {
  return clsx(
    'bio-act',
    `bio-act-${action}`,
    PAINTS.includes(action) && 'bio-paint',
  );
}

export function useActionClass(): string {
  return actionClass(useViewer().design.action);
}

/** 방문자용 링크. 클릭을 기록하고 UTM 을 붙인다. 주소가 없으면 링크가 아닌 상자로 그린다. */
export function TrackedLink({
  url,
  blockId,
  item,
  className,
  style,
  label,
  children,
}: {
  url: string;
  blockId: string;
  item?: string;
  className?: string;
  style?: React.CSSProperties;
  label?: string;
  children: React.ReactNode;
}) {
  const { settings, utm, track, preview } = useViewer();
  const href = safeUrl(url);
  if (!href) {
    return (
      <div className={className} style={style}>
        {children}
      </div>
    );
  }
  const newTab =
    preview || (settings.linkTarget === 'new' && /^https?:/.test(href));
  return (
    <a
      href={withUtm(href, utm)}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      aria-label={label}
      className={className}
      style={style}
      onClick={() => track(blockId, item)}
    >
      {children}
    </a>
  );
}

export function Sheet({
  title,
  hero,
  description,
  bare,
  onClose,
  children,
}: {
  title: string;
  /** 제목 위 가운데에 놓는 사진 */
  hero?: React.ReactNode;
  description?: string;
  /** 제목 줄 없이 내용만 채운다. 닫기 버튼은 창 위에 뜬다 */
  bare?: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const close = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      {bare && (
        <button
          type="button"
          aria-label="닫기"
          className="mb-4 flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-[#111]"
          onClick={onClose}
        >
          <X size={20} strokeWidth={1.6} />
        </button>
      )}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={clsx(
          'no-scrollbar relative max-h-[90%] w-full overflow-y-auto bg-white text-[#111]',
          bare
            ? 'max-w-[345px] rounded-[20px]'
            : 'max-w-[420px] rounded-[16px] px-5 pb-5 pt-14',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {!bare && (
          <>
            <button
              type="button"
              aria-label="닫기"
              className="absolute right-5 top-5"
              onClick={onClose}
            >
              <X size={24} strokeWidth={1.5} />
            </button>
            <div className="mb-6 flex flex-col items-center text-center">
              {hero}
              <h2
                className={clsx(
                  'whitespace-pre-line text-lg font-bold',
                  hero && 'mt-4',
                )}
              >
                {title}
              </h2>
              {description && (
                <p className="mt-1 whitespace-pre-line text-sm">
                  {description}
                </p>
              )}
            </div>
          </>
        )}
        {children}
      </div>
    </div>
  );
}

export function Img({
  src,
  className,
  alt = '',
}: {
  src: string;
  className?: string;
  alt?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={className} />
  );
}
