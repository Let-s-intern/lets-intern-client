import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useBlogDraft } from './useBlogDraft';

const KEY = 'test-blog-draft';

const stored = () => {
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
};

describe('useBlogDraft', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('처음 연 상태 그대로면 보관하지 않는다', () => {
    renderHook(({ s }) => useBlogDraft(KEY, s), {
      initialProps: { s: { title: '' } },
    });
    act(() => vi.advanceTimersByTime(1000));

    expect(stored()).toBeNull();
  });

  it('내용이 바뀌면 잠시 뒤 보관한다', () => {
    const { rerender } = renderHook(({ s }) => useBlogDraft(KEY, s), {
      initialProps: { s: { title: '' } },
    });
    rerender({ s: { title: '자소서 첫 문장' } });
    act(() => vi.advanceTimersByTime(1000));

    expect(stored().data).toEqual({ title: '자소서 첫 문장' });
  });

  it('보관본이 있으면 알려 주고, 고르기 전에는 덮어쓰지 않는다', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        savedAt: '2026-12-15T08:00:00.000Z',
        data: { title: '예전' },
      }),
    );
    const { result, rerender } = renderHook(({ s }) => useBlogDraft(KEY, s), {
      initialProps: { s: { title: '' } },
    });

    expect(result.current.pendingDraft?.data).toEqual({ title: '예전' });
    rerender({ s: { title: '새로 친 글' } });
    act(() => vi.advanceTimersByTime(1000));
    expect(stored().data).toEqual({ title: '예전' });

    let data: unknown;
    act(() => {
      data = result.current.acceptDraft();
    });
    expect(data).toEqual({ title: '예전' });
    expect(result.current.pendingDraft).toBeNull();
  });

  it('버리면 보관본을 지운다', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        savedAt: '2026-12-15T08:00:00.000Z',
        data: { title: '예전' },
      }),
    );
    const { result } = renderHook(() => useBlogDraft(KEY, { title: '' }));

    act(() => result.current.discardDraft());

    expect(stored()).toBeNull();
    expect(result.current.pendingDraft).toBeNull();
  });

  it('저장 뒤 clear 하면 지우고, 다시 바뀌기 전까지 보관하지 않는다', () => {
    const { result, rerender } = renderHook(({ s }) => useBlogDraft(KEY, s), {
      initialProps: { s: { title: '' } },
    });
    rerender({ s: { title: '발행할 글' } });
    act(() => vi.advanceTimersByTime(1000));
    expect(stored()).not.toBeNull();

    act(() => result.current.clearDraft());
    act(() => vi.advanceTimersByTime(1000));
    expect(stored()).toBeNull();

    rerender({ s: { title: '발행할 글 고침' } });
    act(() => vi.advanceTimersByTime(1000));
    expect(stored().data).toEqual({ title: '발행할 글 고침' });
  });

  it('보관본이 깨져 있으면 없는 것으로 본다', () => {
    localStorage.setItem(KEY, '{깨진');
    const { result } = renderHook(() => useBlogDraft(KEY, { title: '' }));

    expect(result.current.pendingDraft).toBeNull();
  });
});
