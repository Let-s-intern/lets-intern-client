import { useEffect, useRef, useState } from 'react';

/** 브라우저에 보관하는 작성 내용. savedAt 은 ISO 시각 */
export interface BlogDraft<T> {
  savedAt: string;
  data: T;
}

const SAVE_DELAY_MS = 400;

function readDraft<T>(key: string): BlogDraft<T> | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.savedAt !== 'string' || !('data' in parsed)) {
      return null;
    }
    return parsed as BlogDraft<T>;
  } catch {
    return null;
  }
}

function writeDraft(key: string, serialized: string) {
  try {
    localStorage.setItem(
      key,
      `{"savedAt":${JSON.stringify(new Date().toISOString())},"data":${serialized}}`,
    );
  } catch {
    // 저장 공간이 가득 차도 작성은 계속할 수 있어야 한다
  }
}

/**
 * 블로그 작성 내용을 새로고침해도 잃지 않게 localStorage 에 보관한다.
 * 처음 열었을 때와 달라진 뒤에만 보관하고, 보관본이 있으면 불러올지 정하기 전까지는 덮어쓰지 않는다.
 * 저장(임시 저장·발행)에 성공하거나 작성을 취소하면 clear 로 지운다
 */
export const useBlogDraft = <T>(key: string, snapshot: T) => {
  const serialized = JSON.stringify(snapshot);
  const baselineRef = useRef(serialized);
  const latestRef = useRef(serialized);
  latestRef.current = serialized;

  const [pendingDraft, setPendingDraft] = useState<BlogDraft<T> | null>(() =>
    readDraft<T>(key),
  );
  const undecided = pendingDraft !== null;

  useEffect(() => {
    if (undecided || serialized === baselineRef.current) return;
    const timer = setTimeout(() => {
      if (latestRef.current !== baselineRef.current) {
        writeDraft(key, latestRef.current);
      }
    }, SAVE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [key, serialized, undecided]);

  // 보관 지연 중에 새로고침해도 마지막 입력이 남게 한다
  useEffect(() => {
    if (undecided) return;
    const flush = () => {
      if (latestRef.current !== baselineRef.current) {
        writeDraft(key, latestRef.current);
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [key, undecided]);

  /** 보관본을 쓰기로 했다. 돌려준 data 로 화면 상태를 되돌린다 */
  const acceptDraft = () => {
    const data = pendingDraft?.data ?? null;
    setPendingDraft(null);
    return data;
  };

  /** 보관본을 버린다 */
  const discardDraft = () => {
    localStorage.removeItem(key);
    setPendingDraft(null);
  };

  /** 서버에 저장했거나 작성을 취소했다. 지금 내용을 기준으로 삼아 다시 바뀌기 전까지 보관하지 않는다 */
  const clearDraft = () => {
    localStorage.removeItem(key);
    baselineRef.current = latestRef.current;
  };

  return { pendingDraft, acceptDraft, discardDraft, clearDraft };
};
