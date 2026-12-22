'use client';

import { isFeedBlock } from '@/common/doc/feed';
import type { Block } from '@/common/doc/schema';
import {
  CustomerForm,
  GuestbookForm,
  InquiryForm,
  NoticeForm,
  ScheduleForm,
  SearchForm,
} from './forms/communication';
import {
  FileForm,
  GalleryForm,
  MapForm,
  MusicForm,
  SpacerForm,
  TextForm,
  VideoForm,
} from './forms/content';
import { FeedForm } from './forms/feed';
import { ContactForm, GroupForm, LinkForm, SnsForm } from './forms/links';

export function BlockForm({
  block,
  set,
}: {
  block: Block;
  set: (patch: object) => void;
}) {
  if (isFeedBlock(block)) return <FeedForm block={block} set={set} />;
  switch (block.type) {
    case 'link':
      return <LinkForm block={block} set={set} />;
    case 'group':
      return <GroupForm block={block} set={set} />;
    case 'sns':
      return <SnsForm block={block} set={set} />;
    case 'video':
      return <VideoForm block={block} set={set} />;
    case 'text':
      return <TextForm block={block} set={set} />;
    case 'gallery':
      return <GalleryForm block={block} set={set} />;
    case 'spacer':
      return <SpacerForm block={block} set={set} />;
    case 'music':
      return <MusicForm block={block} set={set} />;
    case 'map':
      return <MapForm block={block} set={set} />;
    case 'file':
      return <FileForm block={block} set={set} />;
    case 'inquiry':
      return <InquiryForm block={block} set={set} />;
    case 'schedule':
      return <ScheduleForm block={block} set={set} />;
    case 'customer':
      return <CustomerForm block={block} set={set} />;
    case 'contact':
      return <ContactForm block={block} set={set} />;
    case 'notice':
      return <NoticeForm block={block} set={set} />;
    case 'search':
      return <SearchForm block={block} set={set} />;
    case 'guestbook':
      return <GuestbookForm block={block} set={set} />;
    default:
      return null;
  }
}
