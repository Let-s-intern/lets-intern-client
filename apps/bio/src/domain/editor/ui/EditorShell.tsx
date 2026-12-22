'use client';

import clsx from 'clsx';
import {
  CodeXml,
  Copy,
  Link2,
  LogOut,
  Megaphone,
  Plus,
  Settings,
  Share,
  SquarePen,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Logo } from '@/common/brand/Logo';
import {
  BarsNavIcon,
  BrushNavIcon,
  PageNavIcon,
  PersonShape,
} from '@/common/doc/icons';
import { Modal } from '@/common/ui/Modal';
import { BioPage } from '@/common/viewer/BioPage';
import type { GuestbookEntry } from '@/common/viewer/context';
import { SharePanel } from '@/common/viewer/SharePanel';
import { useEditor } from '../hooks/useEditor';
import { NewPageForm } from './NewPageForm';
import { PageShortUrl, usePageAddress } from './PageShortUrl';
import { SettingsModal, SlugField } from './SettingsModal';

const TABS = [
  { id: 'edit', name: '페이지', icon: PageNavIcon },
  { id: 'design', name: '디자인', icon: BrushNavIcon },
  { id: 'report', name: '분석', icon: BarsNavIcon },
  { id: 'manage', name: '관리', icon: UserRound },
  { id: 'marketing', name: '마케팅', icon: Megaphone },
];

interface PageLink {
  id: string;
  slug: string;
  title: string;
  image: string;
}

function SaveState() {
  const { status, retry } = useEditor();
  if (status === 'conflict') {
    return (
      <div
        role="alert"
        className="fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-3 bg-danger p-3 text-sm font-semibold text-white"
      >
        다른 곳에서 이 페이지를 먼저 수정했습니다. 지금 수정한 내용은 저장되지
        않습니다
        <button
          type="button"
          className="rounded bg-white px-3 py-1 text-danger"
          onClick={() => location.reload()}
        >
          새로고침
        </button>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div
        role="alert"
        className="fixed inset-x-0 top-0 z-40 flex items-center justify-center gap-3 bg-danger p-3 text-sm font-semibold text-white"
      >
        저장하지 못했습니다
        <button
          type="button"
          className="rounded bg-white px-3 py-1 text-danger"
          onClick={retry}
        >
          다시 저장
        </button>
      </div>
    );
  }
  return (
    <p role="status" className="text-xs text-sub">
      {status === 'saving' ? '저장 중' : '저장됨'}
    </p>
  );
}

function Preview({
  url,
  guestbook,
}: {
  url: string;
  guestbook: GuestbookEntry[];
}) {
  const { doc, feeds, pageId, activeId, setActiveId, update } = useEditor();
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeId) return;
    box.current
      ?.querySelector(`[data-block="${activeId}"]`)
      ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    document
      .querySelector(`[data-card="${activeId}"]`)
      ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeId]);

  const select = useCallback(
    (id: string) => {
      setActiveId(id);
      router.push(`/admin/${pageId}/edit`);
    },
    [pageId, router, setActiveId],
  );
  const moveSticker = useCallback(
    (id: string, x: number, y: number) =>
      update((draft) => {
        const sticker = draft.design.stickers.find((s) => s.id === id);
        if (sticker) Object.assign(sticker, { x, y });
      }),
    [update],
  );
  const preview = useMemo(
    () => ({ activeId, onSelect: select, onStickerMove: moveSticker }),
    [activeId, select, moveSticker],
  );
  return (
    <div className="relative h-[820px] w-[386px] rounded-[58px] bg-gradient-to-br from-[#4A4C55] via-[#17181C] to-[#3A3C44] p-[3px] shadow-[0_2px_6px_rgb(20_30_60/18%),0_30px_60px_-12px_rgb(40_55_100/35%)]">
      {SIDE_KEYS.map((position) => (
        <span
          key={position}
          className={clsx('absolute w-[3px] bg-[#2B2D33]', position)}
        />
      ))}
      <div className="size-full rounded-[55px] bg-[#0B0C0E] p-[8px]">
        {/* transform 이 있어야 안쪽의 fixed 요소가 휴대폰 틀 안에 갇힌다 */}
        <div
          className="size-full overflow-hidden rounded-[47px] bg-white"
          style={{ transform: 'translateZ(0)' }}
        >
          <div ref={box} className="no-scrollbar h-full overflow-y-auto">
            <BioPage
              doc={doc}
              pageId={pageId}
              url={url}
              guestbook={guestbook}
              feeds={feeds}
              preview={preview}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const SIDE_KEYS = [
  '-left-[3px] top-[150px] h-[30px] rounded-l-[3px]',
  '-left-[3px] top-[205px] h-[56px] rounded-l-[3px]',
  '-left-[3px] top-[275px] h-[56px] rounded-l-[3px]',
  '-right-[3px] top-[225px] h-[86px] rounded-r-[3px]',
];

const PHONE = { width: 386, height: 890 };

/** 창 높이에 맞춰 휴대폰과 주소 줄을 통째로 줄인다. */
function usePhoneScale(): number {
  const [scale, setScale] = useState(0.8);
  useEffect(() => {
    const fit = () =>
      setScale(
        Math.min(1, Math.max(0.5, (window.innerHeight - 60) / PHONE.height)),
      );
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  return scale;
}

export function EditorShell({
  pages,
  guestbook,
  origin,
  children,
}: {
  pages: PageLink[];
  guestbook: GuestbookEntry[];
  origin: string;
  children: React.ReactNode;
}) {
  const { pageId, slug } = useEditor();
  const pathname = usePathname();
  const router = useRouter();
  const [modal, setModal] = useState<
    'settings' | 'share' | 'slug' | 'short' | 'new' | null
  >(null);
  const [copied, setCopied] = useState(false);
  const scale = usePhoneScale();
  const url = `${origin}/${slug}`;
  const shownUrl = usePageAddress(url);
  const developer = `/admin/developer?from=${pageId}`;
  const close = () => setModal(null);

  const copy = async () => {
    await navigator.clipboard.writeText(shownUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };
  const address = (
    <div className="relative z-10 flex h-12 w-[320px] min-w-0 max-w-full items-center gap-3 rounded-full bg-white px-5 text-base font-medium">
      <a
        href={shownUrl}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 flex-1 truncate text-accent underline"
      >
        {copied ? '복사했습니다' : shownUrl.replace(/^https?:\/\//, '')}
      </a>
      <button
        type="button"
        aria-label="주소 바꾸기"
        onClick={() => setModal('slug')}
      >
        <SquarePen size={18} strokeWidth={1.8} />
      </button>
      <button type="button" aria-label="주소 복사" onClick={copy}>
        <Copy size={18} strokeWidth={1.8} />
      </button>
      <button
        type="button"
        aria-label="단축 링크"
        title="단축 링크"
        onClick={() => setModal('short')}
      >
        <Link2 size={19} strokeWidth={1.8} />
      </button>
      <button type="button" aria-label="공유" onClick={() => setModal('share')}>
        <Share size={18} strokeWidth={1.8} />
      </button>
    </div>
  );
  return (
    <div className="min-h-screen bg-canvas text-black">
      <div className="lg:grid lg:grid-cols-2">
        <aside className="sticky top-0 hidden h-screen justify-end gap-3 pr-[clamp(24px,6.8vw,100px)] pt-[30px] lg:flex">
          <Link
            href="/admin"
            aria-label="Let's Link in Bio 처음으로"
            className="absolute left-8 top-7"
          >
            <Logo textClass="hidden min-[1360px]:inline" />
          </Link>
          <div className="no-scrollbar mt-[50px] flex max-h-[calc(100vh-240px)] w-[70px] flex-col items-center gap-5 overflow-y-auto px-1 pt-1 text-center text-xs font-semibold">
            <button
              type="button"
              aria-label="페이지 설정"
              onClick={() => setModal('settings')}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-black/[8%] hover:bg-black/[14%]"
            >
              <Settings size={21} strokeWidth={1.8} />
            </button>
            {pages.map((page) => (
              <Link
                key={page.id}
                href={`/admin/${page.id}/edit`}
                aria-current={page.id === pageId}
                className="w-full shrink-0"
              >
                <span
                  className={clsx(
                    'mx-auto mb-1.5 block size-10 overflow-hidden rounded-full bg-[#CDCED9] text-white',
                    page.id === pageId &&
                      'ring-2 ring-accent ring-offset-2 ring-offset-canvas',
                  )}
                >
                  {page.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.image}
                      alt=""
                      className="size-full object-cover"
                    />
                  ) : (
                    <PersonShape className="size-full" />
                  )}
                </span>
                <span className="block truncate">
                  {page.title || page.slug}
                </span>
              </Link>
            ))}
            <button
              type="button"
              className="shrink-0"
              onClick={() => setModal('new')}
            >
              <span className="mx-auto mb-1.5 flex size-[34px] items-center justify-center rounded-full border border-dashed border-black">
                <Plus size={14} />
              </span>
              페이지 추가
            </button>
          </div>
          <div
            style={{
              width: PHONE.width * scale,
              height: PHONE.height * scale,
            }}
          >
            <div
              className="flex origin-top-left flex-col items-center gap-[22px]"
              style={{ width: PHONE.width, transform: `scale(${scale})` }}
            >
              <Preview url={url} guestbook={guestbook} />
              {address}
            </div>
          </div>
          <div className="absolute bottom-10 left-8 flex flex-col items-center gap-2">
            <SaveState />
            <Link
              href={developer}
              className="mb-2 flex flex-col items-center gap-1.5 text-xs font-semibold text-sub hover:text-black"
            >
              <span className="flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-black text-white">
                <CodeXml size={18} />
              </span>
              개발자 설정
            </Link>
            <button
              type="button"
              onClick={logout}
              className="flex flex-col items-center gap-1.5 text-xs font-semibold text-sub hover:text-black"
            >
              <span className="flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-[#CDCED9] text-white">
                <LogOut size={18} />
              </span>
              로그아웃
            </button>
          </div>
        </aside>
        <main className="mx-auto w-full min-w-0 max-w-[582px] px-4 pb-24 pt-5 lg:mx-0 lg:pl-[27px] lg:pr-0">
          <div className="mb-4 lg:hidden">
            <Logo />
          </div>
          <nav
            aria-label="편집 메뉴"
            className="mb-5 flex h-16 rounded-full bg-white p-[5px]"
          >
            {TABS.map(({ id, name, icon: Icon }) => {
              const active = pathname.endsWith(`/${id}`);
              return (
                <Link
                  key={id}
                  href={`/admin/${pageId}/${id}`}
                  aria-current={active ? 'page' : undefined}
                  className={clsx(
                    'flex flex-1 items-center justify-center gap-1 rounded-full text-[13px] font-medium sm:text-base',
                    active && 'bg-black text-white',
                  )}
                >
                  <span className="hidden sm:block">
                    <Icon size={20} strokeWidth={1.6} />
                  </span>
                  {name}
                </Link>
              );
            })}
          </nav>
          <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
            {address}
            <span className="flex shrink-0 gap-3">
              <button
                type="button"
                aria-label="페이지 설정"
                onClick={() => setModal('settings')}
              >
                <Settings size={20} />
              </button>
              <button
                type="button"
                aria-label="페이지 추가"
                onClick={() => setModal('new')}
              >
                <Plus size={20} />
              </button>
              <Link href={developer} aria-label="개발자 설정">
                <CodeXml size={20} />
              </Link>
              <button type="button" aria-label="로그아웃" onClick={logout}>
                <LogOut size={20} />
              </button>
            </span>
          </div>
          {children}
        </main>
      </div>
      {modal === 'settings' && <SettingsModal url={url} onClose={close} />}
      {modal === 'share' && (
        <Modal title="페이지 공유" onClose={close}>
          <SharePanel url={url} />
        </Modal>
      )}
      {modal === 'short' && (
        <Modal title="단축 링크" onClose={close}>
          <PageShortUrl url={url} />
        </Modal>
      )}
      {modal === 'slug' && (
        <Modal title="페이지 주소" onClose={close}>
          <SlugField onSaved={router.refresh} />
        </Modal>
      )}
      {modal === 'new' && (
        <Modal title="페이지 추가" onClose={close}>
          <NewPageForm />
        </Modal>
      )}
    </div>
  );
}
