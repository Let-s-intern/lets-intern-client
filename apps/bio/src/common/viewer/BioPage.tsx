'use client';

import clsx from 'clsx';
import { Bell, Mail, Share } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LogoMark, Wordmark } from '@/common/brand/Logo';
import { type Feeds, feedItems, isFeedBlock } from '@/common/doc/feed';
import { PersonShape } from '@/common/doc/icons';
import { searchText } from '@/common/doc/label';
import type { BioDoc, Block, Profile } from '@/common/doc/schema';
import { currentTab, tabOf, tabPath } from '@/common/doc/tabs';
import { utmOf } from '@/common/doc/url';
import { missingReason } from '@/common/doc/visibility';
import { BackgroundEffect } from './BackgroundEffect';
import { BlockView, Placeholder } from './BlockView';
import { type GuestbookEntry, useViewer, ViewerContext } from './context';
import { Img, Sheet, TrackedLink } from './parts';
import { SharePanel } from './SharePanel';
import { StickerLayer } from './Sticker';
import { SubmitForm } from './SubmitForm';
import { TabBar } from './TabBar';
import { backgroundOf, fontOf, outerOf, themeVars } from './theme';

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
  const { depth } = useViewer().design;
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
      {(layout === 'banner' || layout === 'cover') && (
        // 아래쪽이 페이지 배경으로 스며든다
        <div className="w-full [mask-image:linear-gradient(#000_calc(100%-96px),transparent)]">
          {cover ? (
            <Img
              src={cover}
              className={clsx(
                'w-full object-cover',
                layout === 'cover'
                  ? 'max-h-[440px] min-h-[240px]'
                  : 'h-[210px]',
              )}
            />
          ) : (
            <div
              className={clsx(
                'bg-black/10',
                layout === 'cover' ? 'h-[240px]' : 'h-[210px]',
              )}
            />
          )}
        </div>
      )}
      {layout !== 'cover' && (
        <Avatar
          profile={profile}
          className={clsx(
            'relative size-[96px]',
            depth ? 'rounded-[28px]' : 'rounded-[38px]',
            layout === 'banner' ? '-mt-[74px]' : 'mt-[63px]',
            // 새 디자인은 테두리 없이 평평하게 둔다
            !depth &&
              (layout === 'banner'
                ? 'ring-4 ring-white'
                : 'border border-white/70'),
          )}
        />
      )}
      {profile.title && (
        <h1
          className={clsx(
            'relative mt-4 px-5',
            depth
              ? 'text-[26px] font-extrabold leading-tight tracking-[-0.03em]'
              : 'font-bold',
            !(depth && profile.size === 'm') && NAME_SIZE[profile.size],
          )}
        >
          {profile.title}
        </h1>
      )}
      {profile.description && (
        <p
          className={clsx(
            'relative whitespace-pre-line px-5',
            depth ? 'mt-2.5 leading-relaxed opacity-65' : 'mt-1.5',
            depth && profile.size === 'm'
              ? 'text-[15px]'
              : DESCRIPTION_SIZE[profile.size],
          )}
        >
          {profile.description}
        </p>
      )}
      {profile.proposal && (
        <button
          type="button"
          onClick={onProposal}
          className={clsx(
            'relative mt-5 flex h-[38px] items-center bg-white text-[#111]',
            depth
              ? 'gap-1.5 rounded-full px-4 text-sm font-semibold shadow-[0_4px_14px_rgb(20_30_80/10%)] transition-transform hover:-translate-y-0.5'
              : 'gap-1 rounded-[14px] px-3 text-base font-medium',
          )}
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
  const { preview } = useViewer();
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
      className={clsx(
        'relative z-20 block truncate px-5 py-3 text-center text-sm font-semibold',
        preview && 'first:pt-11',
      )}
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
  /** 처음 보여줄 서브 페이지 */
  startTab?: string;
  /** 편집기 미리보기 */
  preview?: {
    activeId: string | null;
    onSelect: (id: string) => void;
    onStickerMove: (id: string, x: number, y: number) => void;
    tab: string;
    onTab: (id: string) => void;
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
  startTab = '',
  preview,
}: BioPageProps) {
  const { profile, design, settings, blocks, tabs } = doc;
  const [dialog, setDialog] = useState<Dialog>(null);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(startTab);
  const tab = currentTab(tabs, preview ? preview.tab : picked);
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
      tabOf(b, tabs) === tab &&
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
          preview ? 'flex min-h-full flex-col' : 'min-h-screen sm:pt-[66px]',
        )}
        style={themeVars(design)}
      >
        {!preview && (
          <div
            className="fixed inset-0 hidden overflow-hidden sm:block"
            aria-hidden
          >
            <div
              className="size-full"
              style={outerOf(
                design,
                profile.layout === 'center' ? '' : profile.cover,
              )}
            />
          </div>
        )}
        <Content
          className={clsx(
            'relative mx-auto flex w-full max-w-[473px] flex-col pb-10',
            preview
              ? 'flex-1'
              : 'min-h-screen sm:min-h-[calc(100vh-66px)] sm:rounded-t-[64px] sm:shadow-[0_0_0_14px_rgb(255_255_255/55%),0_0_0_15px_rgb(15_20_40/10%),0_20px_80px_rgb(10_15_40/24%)]',
          )}
        >
          <div
            className={clsx(
              'absolute inset-0 overflow-clip',
              !preview && 'sm:rounded-t-[64px]',
            )}
            aria-hidden
          >
            <div
              className={clsx(
                'sticky top-0 overflow-hidden',
                preview ? 'h-[862px]' : 'h-screen',
              )}
              style={backgroundOf(design)}
            >
              <BackgroundEffect design={design} />
            </div>
          </div>
          <div
            className={clsx(
              'relative',
              !preview && 'sm:overflow-hidden sm:rounded-t-[64px]',
            )}
          >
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
                !preview && 'sm:px-8 sm:pt-[25px]',
              )}
            >
              {shareButton}
              {subscribeButton}
            </div>
            {profile.visible ? (
              <div
                data-block="profile"
                onClickCapture={preview && (() => preview.onSelect('profile'))}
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
            <div
              className={clsx(
                'bio-topbar fixed inset-x-0 z-30 mx-auto flex h-[58px] w-[calc(100%-24px)] max-w-[380px] items-center justify-between rounded-[20px] border border-white/60 bg-white/75 px-2.5 text-[#111] shadow-[0_6px_24px_rgb(20_30_60/14%)] backdrop-blur-xl [&_button]:bg-transparent',
                preview ? 'top-[46px]' : 'top-3',
              )}
            >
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
          {tabs.length > 0 && (
            <TabBar
              tabs={tabs}
              value={tab}
              onChange={(id) => {
                // 다른 탭에는 검색 칸이 없을 수 있어 찾던 말을 비운다
                setQuery('');
                if (preview) {
                  preview.onTab(id);
                  return;
                }
                setPicked(id);
                // 다시 불러오지 않고 주소만 바꿔 이 탭을 바로 공유할 수 있게 한다
                const { pathname } = new URL(url);
                window.history.replaceState(
                  null,
                  '',
                  `${pathname}${tabPath(tabs, id)}${location.search}`,
                );
              }}
            />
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
                  onClickCapture={preview && (() => preview.onSelect(block.id))}
                  className={clsx(
                    'min-w-0 scroll-my-24 rounded-[var(--radius)]',
                    block.highlight && !reason && 'bio-highlight',
                    preview?.activeId === block.id && 'bio-active',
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
        {dialog === 'share' && (
          <Sheet title="페이지 공유" bare onClose={() => setDialog(null)}>
            <SharePanel
              url={`${url}${tabPath(tabs, tab)}`}
              hero={dialogAvatar}
              cover={profile.image}
            />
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
              // 버튼 이름을 바꿨으면 제안이 아닐 수 있어 두루 맞는 말을 쓴다
              message={
                profile.proposalButton
                  ? '내용을 적어 주세요'
                  : '제안 내용을 적어 주세요'
              }
              button={profile.proposalButton ? '보내기' : '제안 보내기'}
            />
          </Sheet>
        )}
      </div>
    </ViewerContext.Provider>
  );
}
