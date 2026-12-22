'use client';

import clsx from 'clsx';
import { Bell, Mail, Share, UserRound } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { searchText } from '@/common/doc/label';
import type { BioDoc, Block, Profile } from '@/common/doc/schema';
import { missingReason } from '@/common/doc/visibility';
import { BlockView, Placeholder } from './BlockView';
import { type GuestbookEntry, ViewerContext } from './context';
import { Img, Sheet, TrackedLink } from './parts';
import { SharePanel } from './SharePanel';
import { StickerLayer } from './Sticker';
import { SubmitForm } from './SubmitForm';
import { backgroundOf, fontOf, themeVars } from './theme';

type Dialog = 'share' | 'subscribe' | 'proposal' | null;

const NAME_SIZE = { s: 'text-lg', m: 'text-[22px]', l: 'text-[28px]' };
const DESCRIPTION_SIZE = { s: 'text-sm', m: 'text-base', l: 'text-lg' };

function Avatar({
  profile,
  className,
}: {
  profile: Profile;
  className?: string;
}) {
  return profile.image ? (
    <Img
      src={profile.image}
      alt={profile.title}
      className={clsx('object-cover', className)}
    />
  ) : (
    <div
      className={clsx(
        'flex items-center justify-center bg-[#CDCED9] text-white',
        className,
      )}
    >
      <UserRound className="size-2/3" fill="currentColor" strokeWidth={0} />
    </div>
  );
}

function ProfileHeader({
  profile,
  onProposal,
}: {
  profile: Profile;
  onProposal: () => void;
}) {
  const { layout, cover } = profile;
  const banner = layout === 'banner' || layout === 'cover';
  return (
    <header className="relative flex flex-col items-center pb-5 text-center">
      {layout === 'backdrop' && (
        <div className="absolute inset-x-0 top-0 h-[200px] overflow-hidden [mask-image:linear-gradient(#000,transparent)]">
          {(cover || profile.image) && (
            <Img
              src={cover || profile.image}
              className="size-full scale-110 object-cover opacity-70 blur-md"
            />
          )}
        </div>
      )}
      {banner && (
        <div
          className={clsx(
            'w-full bg-black/10',
            layout === 'cover' ? 'h-[240px]' : 'h-[150px]',
          )}
        >
          {cover && <Img src={cover} className="size-full object-cover" />}
        </div>
      )}
      {layout !== 'cover' && (
        <Avatar
          profile={profile}
          className={clsx(
            'relative size-[88px] rounded-[34px]',
            banner ? '-mt-11 ring-4 ring-white' : 'mt-[60px]',
          )}
        />
      )}
      {profile.title && (
        <h1
          className={clsx(
            'relative mt-4 px-5 font-bold',
            NAME_SIZE[profile.size],
          )}
        >
          {profile.title}
        </h1>
      )}
      {profile.description && (
        <p
          className={clsx(
            'relative mt-1.5 whitespace-pre-line px-5',
            DESCRIPTION_SIZE[profile.size],
          )}
        >
          {profile.description}
        </p>
      )}
      {profile.proposal && (
        <button
          type="button"
          onClick={onProposal}
          className="relative mt-4 flex items-center gap-1.5 rounded-[12px] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111]"
        >
          <Mail size={15} /> 협업 제안
        </button>
      )}
    </header>
  );
}

function NoticeBar({
  block,
  onClose,
}: {
  block: Block<'notice'>;
  onClose: () => void;
}) {
  const { text, url, layout } = block.data;
  if (layout === 'popup') {
    return (
      <Sheet title="공지" onClose={onClose}>
        <p className="whitespace-pre-line text-[15px] leading-relaxed">
          {text}
        </p>
        {url && (
          <TrackedLink
            url={url}
            blockId={block.id}
            className="mt-4 block rounded-[10px] bg-black py-3 text-center text-sm font-bold text-white"
          >
            자세히 보기
          </TrackedLink>
        )}
      </Sheet>
    );
  }
  return (
    <TrackedLink
      url={url}
      blockId={block.id}
      className="relative z-20 block truncate px-5 py-3 text-center text-sm font-semibold"
      style={{ background: 'var(--btn)', color: 'var(--on-btn)' }}
    >
      {text}
    </TrackedLink>
  );
}

export interface BioPageProps {
  doc: BioDoc;
  pageId: string;
  url: string;
  guestbook: GuestbookEntry[];
  track?: (blockId: string, item?: string) => void;
  /** 편집기 미리보기 */
  preview?: {
    activeId: string | null;
    onSelect: (id: string) => void;
    onStickerMove: (id: string, x: number, y: number) => void;
  };
}

const noop = () => {};

export function BioPage({
  doc,
  pageId,
  url,
  guestbook,
  track = noop,
  preview,
}: BioPageProps) {
  const { profile, design, settings, blocks } = doc;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<string[]>([]);
  const [scrolled, setScrolled] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!top.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(!entry.isIntersecting),
    );
    observer.observe(top.current);
    return () => observer.disconnect();
  }, []);

  const value = useMemo(
    () => ({
      pageId,
      preview: Boolean(preview),
      design,
      settings,
      guestbook,
      track,
    }),
    [pageId, preview, design, settings, guestbook, track],
  );
  const canShare = design.share === 'both' || design.share === 'share';
  const canSubscribe = design.share === 'both' || design.share === 'subscribe';
  const word = query.trim().toLowerCase();
  const notices = blocks.filter(
    (b): b is Block<'notice'> => b.type === 'notice',
  );
  const others = blocks.filter(
    (b) =>
      b.type !== 'notice' &&
      (!word || b.type === 'search' || searchText(b).includes(word)),
  );
  const font = fontOf(design.font);
  // 편집기 안에서는 바깥에 이미 main 이 있다
  const Content = preview ? 'div' : 'main';
  const iconButton =
    'flex size-9 items-center justify-center rounded-full bg-white text-[#111]';
  const shareButton = canShare ? (
    <button
      type="button"
      aria-label="공유"
      className={iconButton}
      onClick={() => setDialog('share')}
    >
      <Share size={17} />
    </button>
  ) : (
    <span className="size-9" />
  );
  const subscribeButton = canSubscribe ? (
    <button
      type="button"
      aria-label="구독"
      className={iconButton}
      onClick={() => setDialog('subscribe')}
    >
      <Bell size={17} />
    </button>
  ) : (
    <span className="size-9" />
  );

  return (
    <ViewerContext.Provider value={value}>
      {font.css && (
        <link rel="stylesheet" href={font.css} precedence="default" />
      )}
      <div
        className={clsx('relative', preview ? 'min-h-full' : 'min-h-screen')}
        style={themeVars(design)}
      >
        <div
          className={'fixed inset-0'}
          style={backgroundOf(design)}
          aria-hidden
        />
        <Content
          className={clsx(
            'relative mx-auto w-full max-w-[475px] pb-16',
            preview
              ? 'min-h-full'
              : 'min-h-screen sm:mt-16 sm:rounded-t-[56px] sm:shadow-[0_0_60px_rgb(0_0_0/8%)]',
          )}
        >
          <div
            className={clsx(
              'relative',
              !preview && 'sm:overflow-hidden sm:rounded-t-[56px]',
            )}
          >
            {notices.map((block) => {
              const reason = missingReason(block);
              if (reason) {
                return preview ? (
                  <div key={block.id} data-block={block.id} className="p-3">
                    <Placeholder block={block} reason={reason} />
                  </div>
                ) : null;
              }
              if (closed.includes(block.id)) return null;
              return (
                <NoticeBar
                  key={block.id}
                  block={block}
                  onClose={() => setClosed([...closed, block.id])}
                />
              );
            })}
            <div
              ref={top}
              className="absolute inset-x-0 z-20 flex justify-between p-4"
            >
              {shareButton}
              {subscribeButton}
            </div>
            {profile.visible ? (
              <ProfileHeader
                profile={profile}
                onProposal={() => setDialog('proposal')}
              />
            ) : (
              <div className="h-[68px]" />
            )}
          </div>
          {scrolled && design.topMenu !== 'none' && (
            <div className="fixed inset-x-0 top-0 z-30 mx-auto flex w-full max-w-[475px] items-center justify-between bg-white/90 px-4 py-2 text-[#111] shadow-sm backdrop-blur">
              {shareButton}
              <span className="flex min-w-0 items-center gap-2 font-bold">
                {design.topMenu === 'profile' && (
                  <Avatar profile={profile} className="size-9 rounded-[13px]" />
                )}
                <span className="truncate text-sm">{profile.title}</span>
              </span>
              {subscribeButton}
            </div>
          )}
          <div
            className={clsx(
              'flex flex-col gap-3 px-[13px]',
              !preview && 'sm:px-7',
            )}
          >
            {others.map((block) => {
              const reason = missingReason(block);
              if (reason && !preview) return null;
              return (
                <div
                  key={block.id}
                  data-block={block.id}
                  onClickCapture={preview && (() => preview.onSelect(block.id))}
                  className={clsx(
                    'min-w-0 scroll-my-24 rounded-[var(--radius)]',
                    block.highlight && !reason && 'bio-highlight',
                    preview?.activeId === block.id &&
                      'outline outline-2 outline-offset-4 outline-accent',
                  )}
                >
                  {reason ? (
                    <Placeholder block={block} reason={reason} />
                  ) : (
                    <BlockView block={block} query={query} onQuery={setQuery} />
                  )}
                </div>
              );
            })}
            {word && others.every((b) => b.type === 'search') && (
              <p className="py-6 text-center text-sm">찾는 내용이 없습니다</p>
            )}
          </div>
          {design.logo === 'image' && design.logoImage && (
            <div className="mt-12 flex justify-center">
              <Img
                src={design.logoImage}
                alt="로고"
                className="h-10 object-contain"
              />
            </div>
          )}
          <StickerLayer
            stickers={design.stickers}
            onMove={preview?.onStickerMove}
          />
        </Content>
        {dialog === 'share' && (
          <Sheet title="페이지 공유" onClose={() => setDialog(null)}>
            <SharePanel url={url} />
          </Sheet>
        )}
        {dialog === 'subscribe' && (
          <Sheet
            title={settings.subscribe.title || '새 소식 받기'}
            onClose={() => setDialog(null)}
          >
            <p className="mb-3 whitespace-pre-line text-sm text-[#4A4B57]">
              {settings.subscribe.message ||
                '이메일을 남기면 새 소식을 보내드립니다'}
            </p>
            <SubmitForm
              kind="subscribe"
              collect={{ name: false, email: true, phone: false }}
              button="구독하기"
            />
          </Sheet>
        )}
        {dialog === 'proposal' && (
          <Sheet title="협업 제안" onClose={() => setDialog(null)}>
            {profile.proposalTarget === 'brand' && (
              <p className="mb-3 text-sm text-[#4A4B57]">
                브랜드와 기업의 제안을 받고 있습니다
              </p>
            )}
            <SubmitForm
              kind="proposal"
              collect={{ name: true, email: true, phone: false }}
              message="제안 내용을 적어 주세요"
              button="제안 보내기"
            />
          </Sheet>
        )}
      </div>
    </ViewerContext.Provider>
  );
}
