'use client';

import clsx from 'clsx';
import { Bell, Mail, Share } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LogoMark, Wordmark } from '@/common/brand/Logo';
import { type Feeds, feedItems, isFeedBlock } from '@/common/doc/feed';
import { PersonShape } from '@/common/doc/icons';
import { searchText } from '@/common/doc/label';
import type { BioDoc, Block, Profile } from '@/common/doc/schema';
import { utmOf } from '@/common/doc/url';
import { missingReason } from '@/common/doc/visibility';
import { BackgroundEffect } from './BackgroundEffect';
import { BlockView, Placeholder } from './BlockView';
import { type GuestbookEntry, ViewerContext } from './context';
import { Img, Sheet, TrackedLink } from './parts';
import { SharePanel } from './SharePanel';
import { StickerLayer } from './Sticker';
import { SubmitForm } from './SubmitForm';
import { backgroundOf, fontOf, outerOf, themeVars } from './theme';

type Dialog = 'share' | 'subscribe' | 'proposal' | null;

const NAME_SIZE = { s: 'text-lg', m: 'text-[22px]', l: 'text-[28px]' };
const DESCRIPTION_SIZE = { s: 'text-sm', m: 'text-base', l: 'text-lg' };

/**
 * 넓은 화면에서는 휴대폰 틀 전체가 화면 안에 들어오고 내용은 그 안에서 스크롤된다.
 * 휴대폰과 편집기 미리보기에서는 아무것도 하지 않는다.
 */
function Frame({
  phone,
  children,
}: {
  phone: boolean;
  children: React.ReactNode;
}) {
  const screen = useRef<HTMLDivElement>(null);
  if (!phone) return children;
  return (
    <div
      className="relative sm:flex sm:h-screen sm:items-center sm:justify-center sm:[--phone:min(calc(100vh-76px),920px)]"
      onWheel={(e) => {
        // 틀 바깥에서 굴려도 내용이 움직이게 한다
        if (!screen.current?.contains(e.target as Node)) {
          screen.current?.scrollBy({ top: e.deltaY });
        }
      }}
    >
      {/* transform 이 있어야 따라오는 상단바가 틀 안에 머문다 */}
      <div className="sm:h-[var(--phone)] sm:w-[473px] sm:overflow-hidden sm:rounded-[56px] sm:shadow-[0_0_0_12px_rgb(255_255_255/28%),0_0_60px_rgb(0_0_0/8%)] sm:[transform:translateZ(0)]">
        <div ref={screen} className="no-scrollbar sm:h-full sm:overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}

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
    <div className={clsx('overflow-hidden bg-[#CDCED9] text-white', className)}>
      <PersonShape className="size-full" />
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
      {layout === 'banner' && (
        <div className="h-[150px] w-full bg-black/10">
          {cover && <Img src={cover} className="size-full object-cover" />}
        </div>
      )}
      {layout === 'cover' && (
        // 아래쪽이 페이지 배경으로 스며든다
        <div className="w-full [mask-image:linear-gradient(#000_calc(100%-96px),transparent)]">
          {cover ? (
            <Img
              src={cover}
              className="max-h-[440px] min-h-[240px] w-full object-cover"
            />
          ) : (
            <div className="h-[240px] bg-black/10" />
          )}
        </div>
      )}
      {layout !== 'cover' && (
        <Avatar
          profile={profile}
          className={clsx(
            'relative size-[96px] rounded-[38px]',
            layout === 'banner'
              ? '-mt-11 ring-4 ring-white'
              : 'mt-[63px] border border-white/70',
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
          className="relative mt-5 flex h-[38px] items-center gap-1 rounded-[14px] bg-white px-3 text-base font-medium text-[#111]"
        >
          <Mail size={17} strokeWidth={1.8} />{' '}
          {profile.proposalButton || '협업 제안'}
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
  feeds: Feeds;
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
  feeds,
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
      utm: utmOf(settings, new URL(url).pathname.slice(1)),
      guestbook,
      feeds,
      track,
    }),
    [pageId, preview, design, settings, url, guestbook, feeds, track],
  );
  const canShare = design.share === 'both' || design.share === 'share';
  const canSubscribe = design.share === 'both' || design.share === 'subscribe';
  const reasonOf = (b: Block) =>
    isFeedBlock(b) && !feedItems(b, feeds).length
      ? b.data.pick && !b.data.picked.length
        ? '보여줄 항목을 켜 주세요'
        : '지금 보여줄 항목이 없습니다'
      : missingReason(b);
  const textOf = (b: Block) =>
    isFeedBlock(b)
      ? [b.data.title, ...feedItems(b, feeds).map((i) => i.title)]
          .join(' ')
          .toLowerCase()
      : searchText(b);
  const word = query.trim().toLowerCase();
  const notices = blocks.filter(
    (b): b is Block<'notice'> => b.type === 'notice' && !missingReason(b),
  );
  const others = blocks.filter(
    (b) =>
      // 미완성 공지는 다른 블럭처럼 목록에 자리만 보여준다
      (b.type !== 'notice' || missingReason(b)) &&
      (!word || b.type === 'search' || textOf(b).includes(word)),
  );
  const dialogAvatar = (
    <Avatar profile={profile} className="size-[90px] rounded-[35px]" />
  );
  const font = fontOf(design.font);
  // 편집기 안에서는 바깥에 이미 main 이 있다
  const Content = preview ? 'div' : 'main';
  const iconButton =
    'flex size-[38px] items-center justify-center rounded-full bg-white text-[#111]';
  const shareButton = canShare ? (
    <button
      type="button"
      aria-label="공유"
      className={iconButton}
      onClick={() => setDialog('share')}
    >
      <Share size={18} strokeWidth={1.8} />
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
      <Bell size={18} strokeWidth={1.8} />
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
        className={clsx(
          'relative',
          preview ? 'flex min-h-full flex-col' : 'min-h-screen',
        )}
        style={themeVars(design)}
      >
        {!preview && (
          <div
            className="fixed inset-0 hidden overflow-hidden sm:block"
            aria-hidden
          >
            <div className="size-full" style={outerOf(design)} />
          </div>
        )}
        <Frame phone={!preview}>
          <Content
            className={clsx(
              'relative mx-auto flex w-full max-w-[473px] flex-col pb-10',
              preview ? 'flex-1' : 'min-h-screen sm:min-h-[var(--phone)]',
            )}
          >
            <div className="absolute inset-0 overflow-clip" aria-hidden>
              <div
                className={clsx(
                  'sticky top-0 overflow-hidden',
                  preview ? 'h-[862px]' : 'h-screen sm:h-[var(--phone)]',
                )}
                style={backgroundOf(design)}
              >
                <BackgroundEffect design={design} />
              </div>
            </div>
            <div className="relative">
              {notices.map((block) => {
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
                className={clsx(
                  'absolute inset-x-0 z-20 flex justify-between px-[18px] pt-[18px]',
                  !preview && 'sm:px-7 sm:pt-7',
                )}
              >
                {shareButton}
                {subscribeButton}
              </div>
              {profile.visible ? (
                <div
                  data-block="profile"
                  onClickCapture={
                    preview && (() => preview.onSelect('profile'))
                  }
                  className={clsx(
                    preview?.activeId === 'profile' && 'bio-active-inset',
                  )}
                >
                  <ProfileHeader
                    profile={profile}
                    onProposal={() => setDialog('proposal')}
                  />
                </div>
              ) : (
                <div className="h-[68px]" />
              )}
            </div>
            {scrolled && design.scrollMenu !== 'none' && (
              <div className="bio-topbar fixed inset-x-0 top-3 z-30 mx-auto flex h-[58px] w-[calc(100%-24px)] max-w-[380px] items-center justify-between rounded-[20px] border border-white/60 bg-white/75 px-2.5 text-[#111] shadow-[0_6px_24px_rgb(20_30_60/14%)] backdrop-blur-xl [&_button]:bg-transparent">
                {shareButton}
                <span className="flex min-w-0 items-center gap-2">
                  {design.scrollMenu === 'profile' && (
                    <Avatar
                      profile={profile}
                      className="size-9 shrink-0 rounded-full"
                    />
                  )}
                  <span className="truncate text-[15px] font-semibold">
                    {profile.title}
                  </span>
                </span>
                {subscribeButton}
              </div>
            )}
            <div
              className={clsx(
                'relative flex flex-col gap-3.5 px-[15px]',
                !preview && 'sm:px-7',
              )}
            >
              {others.map((block) => {
                const reason = reasonOf(block);
                if (reason && !preview) return null;
                return (
                  <div
                    key={block.id}
                    data-block={block.id}
                    onClickCapture={
                      preview && (() => preview.onSelect(block.id))
                    }
                    className={clsx(
                      'min-w-0 scroll-my-24 rounded-[var(--radius)]',
                      block.highlight && !reason && 'bio-highlight',
                      preview?.activeId === block.id && 'bio-active',
                    )}
                  >
                    {reason ? (
                      <Placeholder block={block} reason={reason} />
                    ) : (
                      <BlockView
                        block={block}
                        query={query}
                        onQuery={setQuery}
                      />
                    )}
                  </div>
                );
              })}
              {word && others.every((b) => b.type === 'search') && (
                <p className="py-6 text-center text-sm">찾는 내용이 없습니다</p>
              )}
            </div>
            {design.logo === 'image' && design.logoImage && (
              <div className="relative mt-auto flex justify-center pt-12">
                <Img
                  src={design.logoImage}
                  alt="로고"
                  className="h-10 object-contain"
                />
              </div>
            )}
            {design.logo === 'brand' && (
              <div className="relative mt-auto flex justify-center pt-14">
                <span className="flex h-11 items-center gap-2 rounded-full bg-white/90 px-5 text-sm font-semibold text-[#111]">
                  <LogoMark size={18} /> <Wordmark />
                </span>
              </div>
            )}
            <StickerLayer
              stickers={design.stickers}
              onMove={preview?.onStickerMove}
            />
          </Content>
        </Frame>
        {dialog === 'share' && (
          <Sheet title="페이지 공유" bare onClose={() => setDialog(null)}>
            <SharePanel url={url} hero={dialogAvatar} cover={profile.image} />
          </Sheet>
        )}
        {dialog === 'subscribe' && (
          <Sheet
            title={settings.subscribe.title || '새 소식 받기'}
            description={
              settings.subscribe.message ||
              '이메일을 남기면 새 소식을 보내드립니다'
            }
            hero={dialogAvatar}
            onClose={() => setDialog(null)}
          >
            <SubmitForm
              kind="subscribe"
              collect={{ name: false, email: true, phone: false }}
              button="구독하기"
            />
          </Sheet>
        )}
        {dialog === 'proposal' && (
          <Sheet
            title={profile.proposalButton || '협업 제안'}
            description={profile.proposalText}
            hero={dialogAvatar}
            onClose={() => setDialog(null)}
          >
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
