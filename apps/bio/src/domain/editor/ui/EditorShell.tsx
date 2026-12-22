'use client';

import clsx from 'clsx';
import {
  ChartNoAxesColumn,
  Copy,
  FileText,
  LogOut,
  Megaphone,
  Paintbrush,
  Plus,
  Settings,
  Share,
  SquarePen,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '@/common/ui/Modal';
import { BioPage } from '@/common/viewer/BioPage';
import type { GuestbookEntry } from '@/common/viewer/context';
import { SharePanel } from '@/common/viewer/SharePanel';
import { useEditor } from '../hooks/useEditor';
import { NewPageForm } from './NewPageForm';
import { SettingsModal, SlugField } from './SettingsModal';

const TABS = [
  { id: 'edit', name: '페이지', icon: FileText },
  { id: 'design', name: '디자인', icon: Paintbrush },
  { id: 'report', name: '분석', icon: ChartNoAxesColumn },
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
    <p role="status" className="text-center text-xs text-sub">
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
  const { doc, pageId, activeId, setActiveId, update } = useEditor();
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
    // transform 이 있어야 안쪽의 fixed 요소가 휴대폰 틀 안에 갇힌다
    <div
      className="h-[min(670px,calc(100vh-150px))] w-[294px] overflow-hidden rounded-[48px] border-[6px] border-[#F1F3F6] bg-white shadow-[40px_40px_80px_rgb(90_110_150/22%)]"
      style={{ transform: 'translateZ(0)' }}
    >
      <div ref={box} className="no-scrollbar h-full overflow-y-auto">
        <BioPage
          doc={doc}
          pageId={pageId}
          url={url}
          guestbook={guestbook}
          preview={preview}
        />
      </div>
    </div>
  );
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
    'settings' | 'share' | 'slug' | 'new' | null
  >(null);
  const [copied, setCopied] = useState(false);
  const url = `${origin}/${slug}`;
  const close = () => setModal(null);

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };
  const address = (
    <div className="relative z-10 flex h-9 w-[242px] items-center gap-2 rounded-full bg-white px-4 text-[13px]">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 flex-1 truncate text-accent underline"
      >
        {copied ? '복사했습니다' : url.replace(/^https?:\/\//, '')}
      </a>
      <button
        type="button"
        aria-label="주소 바꾸기"
        onClick={() => setModal('slug')}
      >
        <SquarePen size={15} />
      </button>
      <button type="button" aria-label="주소 복사" onClick={copy}>
        <Copy size={15} />
      </button>
      <button type="button" aria-label="공유" onClick={() => setModal('share')}>
        <Share size={15} />
      </button>
    </div>
  );
  return (
    <div className="min-h-screen bg-canvas text-black">
      <div className="mx-auto flex max-w-[1080px] justify-center gap-[clamp(32px,8vw,128px)] px-4">
        <aside className="sticky top-0 hidden h-screen shrink-0 items-start gap-4 pt-8 lg:flex">
          <div className="no-scrollbar flex max-h-[calc(100vh-64px)] w-16 flex-col items-center gap-4 overflow-y-auto pt-8 text-center text-[11px] font-semibold">
            <button
              type="button"
              aria-label="페이지 설정"
              onClick={() => setModal('settings')}
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#D6D8DB]"
            >
              <Settings size={19} />
            </button>
            {pages.map((page) => (
              <Link
                key={page.id}
                href={`/admin/${page.id}/edit`}
                aria-current={page.id === pageId}
                className="w-full"
              >
                <span
                  className={clsx(
                    'mx-auto mb-1 flex size-9 items-center justify-center overflow-hidden rounded-full bg-[#CDCED9] text-white',
                    page.id === pageId && 'ring-2 ring-accent ring-offset-2',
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
                    <UserRound size={20} />
                  )}
                </span>
                <span className="block truncate">
                  {page.title || page.slug}
                </span>
              </Link>
            ))}
            <button type="button" onClick={() => setModal('new')}>
              <span className="mx-auto mb-1 flex size-8 items-center justify-center rounded-full border border-dashed border-black">
                <Plus size={14} />
              </span>
              페이지 추가
            </button>
            <button
              type="button"
              onClick={logout}
              className="flex flex-col items-center gap-1 text-sub"
            >
              <LogOut size={16} /> 로그아웃
            </button>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Preview url={url} guestbook={guestbook} />
            {address}
            <SaveState />
          </div>
        </aside>
        <main className="min-w-0 max-w-[550px] flex-1 pb-24 pt-5">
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
                    'flex flex-1 items-center justify-center gap-1 rounded-full text-[13px] font-bold sm:text-base',
                    active && 'bg-black text-white',
                  )}
                >
                  <Icon size={18} className="hidden sm:block" /> {name}
                </Link>
              );
            })}
          </nav>
          <div className="mb-3 flex items-center justify-between gap-2 lg:hidden">
            {address}
            <span className="flex gap-3">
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
