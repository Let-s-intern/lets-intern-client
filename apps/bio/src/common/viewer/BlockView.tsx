'use client';

import { FaCircleExclamation } from 'react-icons/fa6';
import { metaOf } from '@/common/doc/blockMeta';
import { isFeedBlock } from '@/common/doc/feed';
import type { Block } from '@/common/doc/schema';
import {
  CustomerBlock,
  GuestbookBlock,
  InquiryBlock,
  ScheduleBlock,
  SearchBlock,
} from './blocks/communication';
import {
  FileBlock,
  GalleryBlock,
  MapBlock,
  MusicBlock,
  SpacerBlock,
  TextBlock,
  VideoBlock,
} from './blocks/content';
import {
  ContactBlock,
  FeedBlock,
  GroupBlock,
  LinkBlock,
  SnsBlock,
} from './blocks/links';

export function BlockView({
  block,
  query,
  onQuery,
}: {
  block: Block;
  query: string;
  onQuery: (value: string) => void;
}) {
  if (isFeedBlock(block)) return <FeedBlock block={block} />;
  switch (block.type) {
    case 'link':
      return <LinkBlock block={block} />;
    case 'group':
      return <GroupBlock key={String(block.data.collapse)} block={block} />;
    case 'sns':
      return <SnsBlock block={block} />;
    case 'video':
      return <VideoBlock block={block} />;
    case 'text':
      return <TextBlock block={block} />;
    case 'gallery':
      return <GalleryBlock block={block} />;
    case 'spacer':
      return <SpacerBlock block={block} />;
    case 'music':
      return <MusicBlock block={block} />;
    case 'map':
      return <MapBlock block={block} />;
    case 'file':
      return <FileBlock block={block} />;
    case 'inquiry':
      return <InquiryBlock block={block} />;
    case 'schedule':
      return <ScheduleBlock block={block} />;
    case 'customer':
      return <CustomerBlock block={block} />;
    case 'contact':
      return <ContactBlock block={block} />;
    case 'search':
      return <SearchBlock block={block} query={query} onChange={onQuery} />;
    case 'guestbook':
      return <GuestbookBlock block={block} />;
    default:
      return null;
  }
}

/** 편집 미리보기에서만 보이는 미완성 블럭 자리. */
export function Placeholder({
  block,
  reason,
}: {
  block: Block;
  reason: string;
}) {
  const { icon: Icon, name, bg, fg } = metaOf(block.type);
  return (
    <div className="flex h-16 items-center gap-[15px] rounded-[16px] border border-dashed border-current px-[15px]">
      <span
        className="flex size-8 shrink-0 items-center justify-center rounded-[6px]"
        style={{ background: bg, color: fg }}
      >
        <Icon size={18} />
      </span>
      <span className="min-w-0 leading-[1.4]">
        <span className="block text-sm font-semibold">
          {name} 블럭이 들어갈 자리
        </span>
        <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-danger">
          <FaCircleExclamation size={11} /> {reason}
        </span>
      </span>
    </div>
  );
}
