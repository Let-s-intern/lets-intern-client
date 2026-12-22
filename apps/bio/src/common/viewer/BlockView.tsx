'use client';

import { CircleAlert } from 'lucide-react';
import { metaOf } from '@/common/doc/blockMeta';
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
import { ContactBlock, GroupBlock, LinkBlock, SnsBlock } from './blocks/links';

export function BlockView({
  block,
  query,
  onQuery,
}: {
  block: Block;
  query: string;
  onQuery: (value: string) => void;
}) {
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
    <div className="flex items-center gap-3 rounded-[14px] border border-dashed border-current p-3">
      <span
        className="flex size-[26px] shrink-0 items-center justify-center rounded-[5px]"
        style={{ background: bg, color: fg }}
      >
        <Icon size={16} />
      </span>
      <span className="text-xs">
        <b className="block">{name} 블럭이 들어갈 자리</b>
        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-danger">
          <CircleAlert size={11} /> {reason}
        </span>
      </span>
    </div>
  );
}
