import { safeUrl, musicEmbed, videoEmbed } from './url';
import type { BioDoc, Block } from './schema';
import { snsHref } from './sns';

/** 편집기에서 고른 날짜는 한국 시간이다. */
export function parseKst(value: string): number {
  return value ? Date.parse(`${value.slice(0, 16)}:00+09:00`) : Number.NaN;
}

export function isScheduledVisible(block: Block, now: number): boolean {
  const { enabled, mode, start, end } = block.schedule;
  if (!enabled) return true;
  const from = parseKst(start);
  const until = parseKst(end);
  if (mode === 'show') return Number.isNaN(from) || now >= from;
  if (mode === 'hide') return Number.isNaN(until) || now < until;
  return (
    (Number.isNaN(from) || now >= from) && (Number.isNaN(until) || now < until)
  );
}

export function isFilledLink(item: { url: string; title: string }): boolean {
  return Boolean(safeUrl(item.url) && item.title.trim());
}

export function isFilledSchedule(item: {
  title: string;
  start: string;
}): boolean {
  return Boolean(item.title.trim() && item.start);
}

/** 내용이 모자라면 안내 문구를, 충분하면 빈 문자열을 돌려준다. */
export function missingReason(block: Block): string {
  switch (block.type) {
    case 'link':
      if (!safeUrl(block.data.url)) return '연결할 URL을 확인해 주세요';
      return block.data.title.trim() ? '' : '버튼 문구를 입력해 주세요';
    case 'group':
      return block.data.items.some(isFilledLink)
        ? ''
        : '주소와 문구를 채운 링크를 하나 이상 넣어 주세요';
    case 'sns':
      return block.data.items.some((i) => snsHref(i.channel, i.value))
        ? ''
        : 'SNS 채널을 하나 이상 입력해 주세요';
    case 'video':
      return block.data.items.some((i) => videoEmbed(i.url))
        ? ''
        : '유튜브, 비메오, 틱톡 주소를 입력해 주세요';
    case 'text':
      return block.data.title.trim() || block.data.body.trim()
        ? ''
        : '글을 입력해 주세요';
    case 'gallery':
      return block.data.images.length ? '' : '이미지를 올려 주세요';
    case 'music':
      return musicEmbed(block.data.url).src ? '' : '음악 주소를 확인해 주세요';
    case 'map':
      return block.data.address.trim() ? '' : '주소를 입력해 주세요';
    case 'file':
      if (!block.data.title.trim()) return '제목을 입력해 주세요';
      return block.data.files.length ? '' : '파일을 하나 이상 올려 주세요';
    case 'inquiry':
    case 'customer':
      return block.data.title.trim() ? '' : '제목을 입력해 주세요';
    case 'schedule':
      return block.data.items.some(isFilledSchedule)
        ? ''
        : '일정명과 시작 일시를 하나 이상 넣어 주세요';
    case 'contact':
      return block.data.items.some((i) => i.value.trim())
        ? ''
        : '연락처를 하나 이상 입력해 주세요';
    case 'notice':
      return block.data.text.trim() ? '' : '공지 내용을 입력해 주세요';
    default:
      return '';
  }
}

function needsForm(block: Block<'file'>): boolean {
  return Object.values(block.data.collect).some(Boolean);
}

/** 방문자에게 내려보내도 되는 내용만 남긴다. 숨긴 블럭과 접수 전 파일 주소는 빠진다. */
export function toPublicDoc(doc: BioDoc, now = Date.now()): BioDoc {
  return {
    ...doc,
    // 편집기에서만 쓴다
    settings: { ...doc.settings, shortLinks: [] },
    blocks: doc.blocks
      .filter(
        (b) => b.visible && isScheduledVisible(b, now) && !missingReason(b),
      )
      .map((b) =>
        b.type === 'file' && needsForm(b)
          ? {
              ...b,
              data: {
                ...b.data,
                files: b.data.files.map((f) => ({ ...f, src: '' })),
              },
            }
          : b,
      ),
  };
}
