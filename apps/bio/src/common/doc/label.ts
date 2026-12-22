import { isFeedBlock } from './feed';
import type { Block } from './schema';

/** 편집기 목록과 통계에서 블럭을 알아볼 수 있는 짧은 이름. 없으면 빈 문자열. */
export function blockLabel(block: Block): string {
  if (isFeedBlock(block)) return block.data.title;
  switch (block.type) {
    case 'notice':
      return block.data.text;
    case 'map':
      return block.data.address;
    case 'link':
    case 'group':
    case 'text':
    case 'music':
    case 'file':
    case 'inquiry':
    case 'schedule':
    case 'customer':
    case 'guestbook':
      return block.data.title;
    default:
      return '';
  }
}

/** 검색 블럭이 찾는 글자. 방문자에게 보이는 문구만 모은다. */
export function searchText(block: Block): string {
  const parts = [blockLabel(block)];
  if (block.type === 'text') parts.push(block.data.body);
  if (block.type === 'link') parts.push(...block.data.tags);
  if (block.type === 'group') {
    for (const item of block.data.items) parts.push(item.title, ...item.tags);
  }
  if (block.type === 'schedule' || block.type === 'inquiry') {
    for (const item of block.data.items) parts.push(item.title);
  }
  if (block.type === 'file' || block.type === 'customer') {
    parts.push(block.data.description);
  }
  if (block.type === 'contact') {
    for (const item of block.data.items) parts.push(item.label, item.value);
  }
  return parts.join(' ').toLowerCase();
}
