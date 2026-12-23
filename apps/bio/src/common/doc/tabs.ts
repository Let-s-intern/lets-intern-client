import type { Block, Tab } from './schema';

/** 블럭이 보이는 탭의 id. 탭을 지우면 그 탭의 블럭은 첫 탭으로 온다. */
export function tabOf(block: Block, tabs: Tab[]): string {
  return tabs.some((t) => t.id === block.tab) ? block.tab : (tabs[0]?.id ?? '');
}

/** 고른 탭의 id. 고른 적이 없거나 지워졌으면 첫 탭이다. */
export function currentTab(tabs: Tab[], id: string): string {
  return tabs.some((t) => t.id === id) ? id : (tabs[0]?.id ?? '');
}

export function tabName(tabs: Tab[], id: string): string {
  const index = tabs.findIndex((t) => t.id === id);
  return tabs[index]?.name.trim() || `탭 ${index + 1}`;
}

/** 한 탭의 블럭 순서만 바꾼다. 다른 탭의 블럭은 제자리에 둔다. */
export function reorderIn(blocks: Block[], ordered: Block[]): Block[] {
  const ids = new Set(ordered.map((b) => b.id));
  const next = [...ordered];
  return blocks.map((b) => (ids.has(b.id) ? next.shift()! : b));
}
