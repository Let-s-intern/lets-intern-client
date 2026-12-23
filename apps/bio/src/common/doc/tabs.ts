import type { Block, Tab } from './schema';

/** 블럭이 보이는 탭의 id. 없는 탭을 가리키면 홈화면이다. */
export function tabOf(block: Block, tabs: Tab[]): string {
  return tabs.some((t) => t.id === block.tab) ? block.tab : (tabs[0]?.id ?? '');
}

/** 고른 탭의 id. 고른 적이 없거나 지워졌으면 첫 탭이다. */
export function currentTab(tabs: Tab[], id: string): string {
  return tabs.some((t) => t.id === id) ? id : (tabs[0]?.id ?? '');
}

export function tabName(tabs: Tab[], id: string): string {
  const index = tabs.findIndex((t) => t.id === id);
  const fallback = index > 0 ? `페이지 ${index}` : '홈화면';
  return tabs[index]?.name.trim() || fallback;
}

/** 서브 페이지 주소의 뒷부분. 홈화면은 비어 있고 다음부터 /page1, /page2 다. */
export function tabPath(tabs: Tab[], id: string): string {
  const index = tabs.findIndex((t) => t.id === id);
  return index > 0 ? `/page${index}` : '';
}

/** 주소 뒷부분이 가리키는 서브 페이지의 id. 없는 주소면 null. */
export function tabAt(tabs: Tab[], path: string[] = []): string | null {
  if (!path.length) return tabs[0]?.id ?? '';
  return (
    tabs.find((t, i) => i > 0 && tabPath(tabs, t.id) === `/${path.join('/')}`)
      ?.id ?? null
  );
}

/** 한 탭의 블럭 순서만 바꾼다. 다른 탭의 블럭은 제자리에 둔다. */
export function reorderIn(blocks: Block[], ordered: Block[]): Block[] {
  const ids = new Set(ordered.map((b) => b.id));
  const next = [...ordered];
  return blocks.map((b) => (ids.has(b.id) ? next.shift()! : b));
}
