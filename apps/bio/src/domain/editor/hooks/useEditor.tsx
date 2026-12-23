'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Feeds } from '@/common/doc/feed';
import type { BioDoc, Block } from '@/common/doc/schema';
import { currentTab } from '@/common/doc/tabs';

export type SaveStatus = 'saved' | 'saving' | 'error' | 'conflict';

interface EditorValue {
  pageId: string;
  slug: string;
  setSlug: (slug: string) => void;
  doc: BioDoc;
  feeds: Feeds;
  update: (change: (draft: BioDoc) => void) => void;
  updateBlock: (id: string, change: (draft: Block) => void) => void;
  status: SaveStatus;
  retry: () => void;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  /** 편집 중인 탭. 탭을 쓰지 않으면 빈 문자열 */
  tab: string;
  setTab: (id: string) => void;
}

const EditorContext = createContext<EditorValue | null>(null);

export function useEditor(): EditorValue {
  const value = useContext(EditorContext);
  if (!value) throw new Error('EditorProvider 가 없습니다');
  return value;
}

const DELAY = 800;

export function EditorProvider({
  page,
  feeds,
  children,
}: {
  page: { id: string; slug: string; doc: BioDoc; version: number };
  feeds: Feeds;
  children: React.ReactNode;
}) {
  const [doc, setDoc] = useState(page.doc);
  const [slug, setSlug] = useState(page.slug);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [picked, setPicked] = useState('');
  const tab = currentTab(doc.tabs, picked);
  const setTab = useCallback((id: string) => {
    setPicked(id);
    setActiveId(null);
  }, []);
  const version = useRef(page.version);
  const latest = useRef(page.doc);
  const saved = useRef(page.doc);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  /** 한 번에 하나씩 보낸다. 보내는 동안 바뀐 내용은 이어서 다시 보낸다. */
  const flush = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      while (saved.current !== latest.current) {
        const sending = latest.current;
        const response = await fetch(`/api/pages/${page.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ doc: sending, version: version.current }),
        });
        if (!response.ok) {
          setStatus(response.status === 409 ? 'conflict' : 'error');
          return;
        }
        version.current = (await response.json()).version;
        saved.current = sending;
      }
      setStatus('saved');
    } catch {
      setStatus('error');
    } finally {
      busy.current = false;
    }
  }, [page.id]);

  const update = useCallback(
    (change: (draft: BioDoc) => void) => {
      const draft = structuredClone(latest.current);
      change(draft);
      latest.current = draft;
      setDoc(draft);
      setStatus((s) => (s === 'conflict' ? s : 'saving'));
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, DELAY);
    },
    [flush],
  );
  const updateBlock = useCallback(
    (id: string, change: (draft: Block) => void) =>
      update((draft) => {
        const block = draft.blocks.find((b) => b.id === id);
        if (block) change(block);
      }),
    [update],
  );

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (saved.current !== latest.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  const value = useMemo(
    () => ({
      pageId: page.id,
      slug,
      setSlug,
      doc,
      feeds,
      update,
      updateBlock,
      status,
      retry: flush,
      activeId,
      setActiveId,
      tab,
      setTab,
    }),
    [
      page.id,
      slug,
      doc,
      feeds,
      update,
      updateBlock,
      status,
      flush,
      activeId,
      tab,
      setTab,
    ],
  );
  return (
    <EditorContext.Provider value={value}>{children}</EditorContext.Provider>
  );
}
