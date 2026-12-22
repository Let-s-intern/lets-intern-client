'use client';

import clsx from 'clsx';
import { X } from 'lucide-react';
import { useEffect } from 'react';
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

export function useActionClass(): string {
  const { design } = useViewer();
  return clsx('bio-act', `bio-act-${design.action}`);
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
  const { settings, track, preview } = useViewer();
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
      href={withUtm(href, settings.utmMedium, settings.utmSource)}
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
  onClose,
  children,
}: {
  title: string;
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="no-scrollbar max-h-[90%] w-full max-w-[420px] overflow-y-auto rounded-[20px] bg-white p-5 text-[#111]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="whitespace-pre-line text-lg font-bold">{title}</h2>
          <button type="button" aria-label="닫기" onClick={onClose}>
            <X size={22} />
          </button>
        </div>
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
