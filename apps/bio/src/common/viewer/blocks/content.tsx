'use client';

import clsx from 'clsx';
import { ChevronDown, Download, ExternalLink, FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Block } from '@/common/doc/schema';
import { musicEmbed, safeUrl, videoEmbed } from '@/common/doc/url';
import { useViewer } from '../context';
import {
  buttonStyle,
  cardStyle,
  Img,
  Sheet,
  TrackedLink,
  useActionClass,
} from '../parts';
import { SubmitForm, type SubmitResult } from '../SubmitForm';
import { fontOf } from '../theme';

export function VideoBlock({ block }: { block: Block<'video'> }) {
  const { items, layout, autoplay } = block.data;
  const videos = items
    .map((item) => ({ ...item, src: videoEmbed(item.url, autoplay) }))
    .filter((item) => item.src);
  return (
    <div
      className={clsx(
        layout === 'basic' && 'flex flex-col gap-3',
        layout === 'grid2' && 'grid grid-cols-2 gap-2.5',
        layout === 'carousel' &&
          'no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto',
      )}
    >
      {videos.map(({ id, src }) => (
        <iframe
          key={id}
          src={src}
          title="동영상"
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          className={clsx(
            'bg-black',
            src.includes('tiktok') ? 'aspect-[9/16]' : 'aspect-video',
            layout === 'carousel' ? 'w-[88%] shrink-0 snap-center' : 'w-full',
          )}
          style={{ borderRadius: 'var(--radius)' }}
        />
      ))}
    </div>
  );
}

const TITLE_SIZE = { s: 'text-base', m: 'text-xl', l: 'text-[26px]' };
const BODY_SIZE = { s: 'text-sm', m: 'text-base', l: 'text-lg' };

export function TextBlock({ block }: { block: Block<'text'> }) {
  const { title, body, layout, align, size, color } = block.data;
  const font = block.data.font ? fontOf(block.data.font) : null;
  const style = {
    ...(color && { color }),
    ...(font && {
      fontFamily: `'${font.family}', 'SUIT Variable', sans-serif`,
    }),
  };
  const fontLink = font?.css && (
    <link rel="stylesheet" href={font.css} precedence="default" />
  );
  const [open, setOpen] = useState(false);
  const alignClass = {
    left: 'text-left',
    center: 'text-center',
    right: 'text-right',
  }[align];
  const bodyNode = body && (
    <p className={clsx('whitespace-pre-line leading-relaxed', BODY_SIZE[size])}>
      {body}
    </p>
  );
  if (layout === 'toggle') {
    return (
      <div style={{ ...cardStyle, ...style }} className={alignClass}>
        {fontLink}
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={clsx(
            'flex w-full items-center gap-2 p-4 font-bold',
            alignClass,
            TITLE_SIZE[size],
          )}
        >
          <span className="flex-1">{title || '자세히 보기'}</span>
          <ChevronDown
            size={20}
            className={clsx(
              'shrink-0 transition-transform',
              open && 'rotate-180',
            )}
          />
        </button>
        {open && <div className="px-4 pb-4">{bodyNode}</div>}
      </div>
    );
  }
  return (
    <div
      style={style}
      className={clsx('flex flex-col gap-2 px-1 py-1', alignClass)}
    >
      {fontLink}
      {title && (
        <h2
          className={clsx(
            'whitespace-pre-line font-bold leading-snug',
            TITLE_SIZE[size],
          )}
        >
          {title}
        </h2>
      )}
      {bodyNode}
    </div>
  );
}

export function GalleryBlock({ block }: { block: Block<'gallery'> }) {
  const { images, layout, url, slide, keepRatio } = block.data;
  // 한 장이면 넘길 것이 없어 그림자가 잘리지 않게 둔다
  const raised = useViewer().design.depth && images.length === 1;
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const sliding =
    layout === 'single' || layout === 'carousel' || layout === 'thumb';

  const go = (next: number) => {
    const box = track.current;
    const child = box?.children[next] as HTMLElement | undefined;
    if (box && child) {
      box.scrollTo({
        left: child.offsetLeft - (box.clientWidth - child.clientWidth) / 2,
        behavior: 'smooth',
      });
    }
    setIndex(next);
  };
  useEffect(() => {
    if (!slide || !sliding || images.length < 2) return;
    const timer = setInterval(() => go((index + 1) % images.length), 3000);
    return () => clearInterval(timer);
  });

  const image = (src: string, box: string) => (
    <TrackedLink
      url={url}
      blockId={block.id}
      label="이미지 링크 열기"
      className="block"
    >
      <Img
        src={src}
        className={clsx(
          'w-full',
          keepRatio ? 'h-auto' : clsx(box, 'object-cover'),
        )}
      />
    </TrackedLink>
  );
  if (!sliding) {
    return (
      <div
        className={
          layout === 'free' ? 'columns-2 gap-2.5' : 'flex flex-col gap-2.5'
        }
      >
        {images.map(({ id, src }, i) => (
          <div
            key={id}
            className={clsx(
              'overflow-hidden',
              layout === 'free' && 'mb-2.5 break-inside-avoid',
            )}
            style={{ borderRadius: 'var(--radius)' }}
          >
            {image(
              src,
              layout === 'free' && i % 3 === 0
                ? 'aspect-[3/4]'
                : 'aspect-[4/3]',
            )}
          </div>
        ))}
      </div>
    );
  }
  return (
    <div>
      <div
        ref={track}
        className={clsx(
          'relative flex',
          !raised &&
            'no-scrollbar snap-x snap-mandatory items-center gap-2.5 overflow-x-auto',
        )}
      >
        {images.map(({ id, src }) => (
          <div
            key={id}
            className={clsx(
              'shrink-0 snap-center overflow-hidden',
              layout === 'carousel' ? 'w-[80%]' : 'w-full',
              raised &&
                url &&
                'transition-transform duration-200 hover:-translate-y-1',
            )}
            style={{
              borderRadius: 'var(--radius)',
              boxShadow: raised ? 'var(--shadow)' : undefined,
            }}
          >
            {image(src, 'aspect-[16/10]')}
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {images.map(({ id, src }, i) => (
            <button
              key={id}
              type="button"
              aria-label={`${i + 1}번 이미지`}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              {layout === 'thumb' ? (
                <Img
                  src={src}
                  className={clsx(
                    'size-12 rounded-[6px] object-cover',
                    i !== index && 'opacity-50',
                  )}
                />
              ) : (
                <span
                  className={clsx(
                    'block size-2 rounded-full bg-current',
                    i !== index && 'opacity-30',
                  )}
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const LINES = {
  wave: 'M0 5 Q5 0 10 5 T20 5',
  zigzag: 'M0 8 L5 2 L10 8 L15 2 L20 8',
};

export function SpacerBlock({ block }: { block: Block<'spacer'> }) {
  const { line, height } = block.data;
  return (
    <div className="flex items-center" style={{ height }} aria-hidden>
      {(line === 'solid' || line === 'dashed') && (
        <div
          className="w-full border-t opacity-40"
          style={{ borderStyle: line, borderColor: 'currentColor' }}
        />
      )}
      {(line === 'wave' || line === 'zigzag') && (
        <svg width="100%" height="10" className="opacity-50">
          <defs>
            <pattern
              id={`line-${block.id}`}
              width="20"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d={LINES[line]}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </pattern>
          </defs>
          <rect width="100%" height="10" fill={`url(#line-${block.id})`} />
        </svg>
      )}
    </div>
  );
}

export function MusicBlock({ block }: { block: Block<'music'> }) {
  const { url, title, links } = block.data;
  const { src, height } = musicEmbed(url);
  return (
    <section style={cardStyle} className="overflow-hidden p-3">
      {title && <h2 className="mb-2.5 px-1 text-[15px] font-bold">{title}</h2>}
      <iframe
        src={src}
        title={title || '음악'}
        height={height}
        loading="lazy"
        allow="autoplay; encrypted-media"
        className="w-full rounded-[10px]"
      />
      {links.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {links.map((link) => {
            const href = safeUrl(link.url);
            if (!href) return null;
            const host = new URL(href).hostname.replace(/^www\./, '');
            return (
              <TrackedLink
                key={link.id}
                url={href}
                blockId={block.id}
                item={host}
                className="flex items-center gap-1 rounded-full border border-current px-3 py-1.5 text-xs font-semibold"
              >
                {host} <ExternalLink size={12} />
              </TrackedLink>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function MapBlock({ block }: { block: Block<'map'> }) {
  const query = encodeURIComponent(block.data.address);
  const [copied, setCopied] = useState(false);
  return (
    <section style={cardStyle} className="overflow-hidden">
      <iframe
        src={`https://maps.google.com/maps?q=${query}&hl=ko&z=16&output=embed`}
        title="지도"
        loading="lazy"
        className="h-[220px] w-full"
      />
      <div className="flex items-center gap-2 p-3">
        <p className="min-w-0 flex-1 text-sm font-semibold">
          {block.data.address}
        </p>
        <button
          type="button"
          className="shrink-0 rounded-full border border-current px-3 py-1.5 text-xs font-semibold"
          onClick={async () => {
            await navigator.clipboard.writeText(block.data.address);
            setCopied(true);
          }}
        >
          {copied ? '복사됨' : '주소 복사'}
        </button>
        <TrackedLink
          url={`https://map.naver.com/p/search/${query}`}
          blockId={block.id}
          item="길찾기"
          className="shrink-0 px-3 py-1.5 text-xs font-semibold"
          style={buttonStyle}
        >
          길찾기
        </TrackedLink>
      </div>
    </section>
  );
}

export function FileBlock({ block }: { block: Block<'file'> }) {
  const { title, description, image, files, collect } = block.data;
  const { track } = useViewer();
  const action = useActionClass();
  const gated = Object.values(collect).some(Boolean);
  const [open, setOpen] = useState(false);
  const [received, setReceived] = useState<SubmitResult['files']>();

  return (
    <section style={cardStyle} className="overflow-hidden">
      {image && (
        <Img src={image} className="aspect-[16/9] w-full object-cover" />
      )}
      <div className="p-4 text-center">
        <h2 className="text-[15px] font-bold">{title}</h2>
        {description && (
          <p className="mt-1.5 whitespace-pre-line text-sm opacity-80">
            {description}
          </p>
        )}
        <button
          type="button"
          className={clsx(
            'bio-button mt-3 flex h-[46px] w-full items-center justify-center gap-2 text-base font-semibold',
            action,
          )}
          style={buttonStyle}
          onClick={() => {
            track(block.id);
            setOpen(true);
          }}
        >
          <Download size={17} /> 파일 받기
        </button>
      </div>
      {open && (
        <Sheet title={title} onClose={() => setOpen(false)}>
          {gated && !received ? (
            <SubmitForm
              kind="file"
              blockId={block.id}
              item={title}
              collect={collect}
              button="제출하고 받기"
              onDone={(result) => setReceived(result.files)}
            />
          ) : (
            <ul className="flex flex-col gap-2">
              {(received ?? files).map((file) => (
                <li key={file.id}>
                  <a
                    href={file.src || undefined}
                    download={file.name}
                    className="flex items-center gap-2 rounded-[8px] border border-[#D0D0DA] p-3 text-sm font-semibold"
                  >
                    <FileText size={18} className="shrink-0" />
                    <span className="min-w-0 flex-1 truncate">{file.name}</span>
                    <Download size={18} className="shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Sheet>
      )}
    </section>
  );
}
