'use client';

import clsx from 'clsx';
import { ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { FEED_INFO, feedItems } from '@/common/doc/feed';
import type { Block, FeedType, LinkItem } from '@/common/doc/schema';
import { SNS_CHANNELS, snsHref } from '@/common/doc/sns';
import { isFilledLink } from '@/common/doc/visibility';
import { useViewer } from '../context';
import { cardStyle, Img, TrackedLink, useActionClass } from '../parts';
import { SnsIcon } from '../SnsIcon';

type LinkContent = Omit<LinkItem, 'id'>;

function price(value: string): string {
  const number = Number(value.replace(/,/g, ''));
  return value && Number.isFinite(number)
    ? `${number.toLocaleString('ko-KR')}원`
    : value;
}

function Details({
  data,
  center,
  large,
}: {
  data: LinkContent;
  center?: boolean;
  large?: boolean;
}) {
  // 색을 채운 카드에서는 빨간 글자가 묻히므로 카드 글자색을 그대로 쓴다
  const { design } = useViewer();
  const now = Number(data.price.replace(/,/g, ''));
  const before = Number(data.originalPrice.replace(/,/g, ''));
  const discount =
    now > 0 && before > now ? Math.round((1 - now / before) * 100) : 0;
  return (
    <div className={clsx('min-w-0', center && 'text-center')}>
      {data.tags.length > 0 && (
        <div
          className={clsx(
            'mb-1 flex flex-wrap gap-1',
            center && 'justify-center',
          )}
        >
          {data.tags.map((tag) => (
            <span
              key={tag}
              className="bio-tag rounded-[4px] px-1.5 py-0.5 text-[11px] font-bold"
              style={{
                background: 'var(--btn)',
                color: 'var(--on-btn)',
                // 카드까지 같은 색으로 채우면 태그 경계가 사라진다
                outline:
                  design.buttonScope === 'full'
                    ? '1px solid currentColor'
                    : undefined,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <p
        className={clsx(
          'line-clamp-2 leading-snug',
          large
            ? 'text-[17px] font-bold tracking-[-0.01em]'
            : 'text-[15px] font-semibold',
        )}
      >
        {data.title}
      </p>
      {data.price && (
        <p
          className={clsx(
            'mt-1 flex flex-wrap items-baseline gap-1.5 text-sm',
            center && 'justify-center',
          )}
        >
          {discount > 0 && (
            <b
              className={clsx(
                design.buttonScope === 'partial' && 'text-danger',
              )}
            >
              {discount}%
            </b>
          )}
          <b>{price(data.price)}</b>
          {data.originalPrice && (
            <s className="text-xs opacity-60">{price(data.originalPrice)}</s>
          )}
        </p>
      )}
    </div>
  );
}

function RowCard({
  blockId,
  data,
  item,
  large,
}: {
  blockId: string;
  data: LinkContent;
  item?: string;
  large?: boolean;
}) {
  const action = useActionClass();
  const { depth } = useViewer().design;
  return (
    <TrackedLink
      url={data.url}
      blockId={blockId}
      item={item}
      className={clsx(
        'bio-card flex w-full items-center gap-3 p-2.5',
        action,
        large ? 'min-h-[112px]' : 'min-h-[60px]',
      )}
      style={cardStyle}
    >
      {data.image && (
        <Img
          src={data.image}
          className={clsx(
            'shrink-0 rounded-[8px] object-cover',
            large ? 'size-[92px]' : 'size-[44px]',
          )}
        />
      )}
      <div className={clsx('min-w-0 flex-1', !data.image && 'px-2')}>
        <Details data={data} center={!data.image} />
      </div>
      {data.image &&
        !large &&
        (depth ? (
          <ChevronRight size={20} className="shrink-0 opacity-40" />
        ) : (
          <span className="w-[20px] shrink-0" />
        ))}
    </TrackedLink>
  );
}

/** ratio 를 주지 않으면 이미지를 자르지 않고 원본 비율로 보여준다. */
function ImageCard({
  blockId,
  data,
  item,
  ratio,
  large,
}: {
  blockId: string;
  data: LinkContent;
  item?: string;
  ratio?: string;
  large?: boolean;
}) {
  const action = useActionClass();
  return (
    <TrackedLink
      url={data.url}
      blockId={blockId}
      item={item}
      className={clsx('bio-card bio-split block w-full', action)}
      style={cardStyle}
    >
      {data.image ? (
        <Img src={data.image} className={clsx('w-full object-cover', ratio)} />
      ) : (
        <div className={clsx('w-full bg-black/5', ratio ?? 'aspect-[16/9]')} />
      )}
      {large ? (
        <div className="bio-fill flex items-center gap-3 px-[18px] py-4">
          <div className="min-w-0 flex-1">
            <Details data={data} large />
          </div>
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-full"
            style={{
              background: 'color-mix(in srgb, currentColor 8%, transparent)',
            }}
          >
            <ArrowUpRight size={17} strokeWidth={2.2} />
          </span>
        </div>
      ) : (
        <div className="bio-fill p-3">
          <Details data={data} />
        </div>
      )}
    </TrackedLink>
  );
}

export function LinkBlock({ block }: { block: Block<'link'> }) {
  const { data } = block;
  return data.layout === 'large' ? (
    <ImageCard blockId={block.id} data={data} large />
  ) : (
    <RowCard blockId={block.id} data={data} large={data.layout === 'medium'} />
  );
}

/** 링크 여러 개를 고른 배치로 늘어놓는다. ratio 를 주면 배치와 상관없이 그 비율로 자른다. */
function Cards({
  blockId,
  items,
  layout,
  ratio,
}: {
  blockId: string;
  items: LinkItem[];
  layout: Block<FeedType>['data']['layout'];
  ratio?: string;
}) {
  const wide = layout === 'carousel1' || layout === 'large';
  return (
    <div
      className={clsx(
        (layout === 'list' || layout === 'large') && 'flex flex-col gap-2.5',
        layout === 'grid2' && 'grid grid-cols-2 gap-2.5',
        layout === 'grid3' && 'grid grid-cols-3 gap-2',
        layout.startsWith('carousel') &&
          'no-scrollbar -mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-2',
      )}
    >
      {items.map((item) => {
        const props = { blockId, data: item, item: item.title };
        if (layout === 'list') return <RowCard key={item.id} {...props} />;
        return (
          <div
            key={item.id}
            className={clsx(
              layout === 'carousel1' && 'w-[82%] shrink-0 snap-center',
              layout === 'carousel2' && 'w-[46%] shrink-0 snap-start',
            )}
          >
            <ImageCard
              {...props}
              large={wide}
              ratio={ratio ?? (wide ? 'aspect-[16/9]' : 'aspect-square')}
            />
          </div>
        );
      })}
    </div>
  );
}

export function GroupBlock({ block }: { block: Block<'group'> }) {
  const { title, items, layout, collapse } = block.data;
  const [open, setOpen] = useState(!collapse);
  return (
    <section>
      {collapse ? (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between p-4 text-[15px] font-bold"
          style={cardStyle}
        >
          <span>{title || '링크 모음'}</span>
          <ChevronDown
            size={20}
            className={clsx('transition-transform', open && 'rotate-180')}
          />
        </button>
      ) : (
        title && (
          <h2 className="mb-3 text-center text-base font-bold">{title}</h2>
        )
      )}
      {open && (
        <div className={clsx(collapse && 'mt-2.5')}>
          <Cards
            blockId={block.id}
            items={items.filter(isFilledLink)}
            layout={layout}
          />
        </div>
      )}
    </section>
  );
}

/** 렛츠커리어에서 자동으로 가져온 목록. */
export function FeedBlock({ block }: { block: Block<FeedType> }) {
  const { feeds } = useViewer();
  const { title, layout, more } = block.data;
  return (
    <section>
      {title && (
        <h2 className="mb-3 text-center text-base font-bold">{title}</h2>
      )}
      <Cards
        blockId={block.id}
        items={feedItems(block, feeds)}
        layout={layout}
        // 썸네일이 모두 4:3 이라 글자가 잘리지 않게 맞춘다
        ratio="aspect-[4/3]"
      />
      {more && (
        <TrackedLink
          url={FEED_INFO[block.type].more}
          blockId={block.id}
          item="전체 보기"
          className="mt-2.5 flex items-center justify-center gap-0.5 py-2 text-sm font-semibold"
        >
          전체 보기 <ChevronRight size={16} />
        </TrackedLink>
      )}
    </section>
  );
}

export function SnsBlock({ block }: { block: Block<'sns'> }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-5 py-2">
      {block.data.items.map(({ id, channel, value }) => {
        const href = snsHref(channel, value);
        const name = SNS_CHANNELS.find((c) => c.id === channel)?.name ?? '';
        return href ? (
          <TrackedLink
            key={id}
            url={href}
            blockId={block.id}
            item={name}
            label={name}
          >
            <SnsIcon channel={channel} />
          </TrackedLink>
        ) : null;
      })}
    </div>
  );
}

export function ContactBlock({ block }: { block: Block<'contact'> }) {
  const action = useActionClass();
  return (
    <div className="flex flex-col gap-2.5">
      {block.data.items
        .filter((item) => item.value.trim())
        .map(({ id, kind, label, value }) => (
          <TrackedLink
            key={id}
            url={snsHref(kind, value)}
            blockId={block.id}
            item={label || value}
            className={clsx(
              'bio-card flex min-h-[60px] items-center gap-3 px-4',
              action,
            )}
            style={cardStyle}
          >
            <SnsIcon channel={kind} size={20} />
            <span className="min-w-0 flex-1">
              {label && (
                <span className="block text-xs opacity-70">{label}</span>
              )}
              <span className="block truncate text-[15px] font-semibold">
                {value}
              </span>
            </span>
          </TrackedLink>
        ))}
    </div>
  );
}
