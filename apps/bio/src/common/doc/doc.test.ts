import { describe, expect, it } from 'vitest';
import { themeVars } from '@/common/viewer/theme';
import {
  type Block,
  blockData,
  type BlockType,
  createBlock,
  createDoc,
  docSchema,
  slugSchema,
} from './schema';
import { snsHref } from './sns';
import { currentTab, reorderIn, tabAt, tabName, tabOf, tabPath } from './tabs';
import { musicEmbed, safeUrl, utmOf, videoEmbed, withUtm } from './url';
import { isScheduledVisible, missingReason, toPublicDoc } from './visibility';

const block = <T extends BlockType>(type: T, data: object, extra = {}) =>
  ({
    ...createBlock(type),
    ...extra,
    data: blockData[type].parse(data),
  }) as Block;

describe('문서 스키마', () => {
  it('블럭 24종이 저장 후 다시 읽어도 같다', () => {
    const doc = createDoc();
    doc.blocks = (Object.keys(blockData) as BlockType[]).map((type) =>
      createBlock(type),
    );
    expect(doc.blocks).toHaveLength(24);
    expect(docSchema.parse(JSON.parse(JSON.stringify(doc)))).toEqual(doc);
  });

  it('빨간 버튼에는 흰 글자, 밝은 버튼에는 검은 글자를 쓴다', () => {
    const on = (buttonColor: string) =>
      (
        themeVars({ ...createDoc().design, buttonColor }) as Record<
          string,
          string
        >
      )['--on-btn'];
    expect(on('#D63A55')).toBe('#FFFFFF');
    expect(on('#C9FF5B')).toBe('#111111');
  });

  it('텍스트 블럭 글자색은 비우거나 색 코드만 받는다', () => {
    expect(blockData.text.parse({}).color).toBe('');
    expect(blockData.text.safeParse({ color: '#4D55F5' }).success).toBe(true);
    expect(blockData.text.safeParse({ color: 'red;x:y' }).success).toBe(false);
  });

  it('스크립트에 들어가는 추적 ID 는 정해진 형식만 받는다', () => {
    const parse = (ga4: string) => docSchema.safeParse({ settings: { ga4 } });
    expect(parse('G-ABC123').success).toBe(true);
    expect(parse("G-1');alert(1)").success).toBe(false);
  });

  it('예약된 주소와 잘못된 주소를 막는다', () => {
    expect(slugSchema.safeParse('lets.career_1').success).toBe(true);
    for (const slug of ['admin', 'A', '한글주소', '-ab', 'a/b']) {
      expect(slugSchema.safeParse(slug).success).toBe(false);
    }
  });
});

describe('서브 페이지', () => {
  const tabs = [
    { id: 'a', name: '프로그램' },
    { id: 'b', name: ' ' },
  ];
  const at = (id: string, tab: string) =>
    block('text', { body: id }, { id, tab });

  it('탭이 생기기 전에 저장한 문서는 탭 없이 열린다', () => {
    const doc = docSchema.parse({
      blocks: [{ id: 'x', type: 'link', data: {} }],
    });
    expect(doc.tabs).toEqual([]);
    expect(tabOf(doc.blocks[0], doc.tabs)).toBe(currentTab(doc.tabs, ''));
  });

  it('탭이 없거나 지워진 블럭은 첫 탭에 보인다', () => {
    expect(tabOf(at('1', 'b'), tabs)).toBe('b');
    expect(tabOf(at('1', ''), tabs)).toBe('a');
    expect(tabOf(at('1', 'gone'), tabs)).toBe('a');
    expect(currentTab(tabs, 'gone')).toBe('a');
  });

  it('이름이 비면 순서로 부른다', () => {
    expect(tabName(tabs, 'a')).toBe('프로그램');
    expect(tabName(tabs, 'b')).toBe('페이지 1');
    expect(tabName([{ id: 'a', name: '' }], 'a')).toBe('홈화면');
  });

  it('서브 페이지마다 주소가 있고 없는 주소는 걸러낸다', () => {
    expect(tabPath(tabs, 'a')).toBe('');
    expect(tabPath(tabs, 'b')).toBe('/page1');
    expect(tabAt(tabs)).toBe('a');
    expect(tabAt([])).toBe('');
    expect(tabAt(tabs, ['page1'])).toBe('b');
    for (const path of [['page0'], ['page2'], ['x'], ['page1', 'x']]) {
      expect(tabAt(tabs, path)).toBeNull();
    }
    expect(tabAt([], ['page1'])).toBeNull();
  });

  it('한 탭의 순서를 바꿔도 다른 탭의 블럭은 그대로다', () => {
    const [one, two, three] = [at('1', 'a'), at('2', 'b'), at('3', 'a')];
    const next = reorderIn([one, two, three], [three, one]);
    expect(next.map((b) => b.id)).toEqual(['3', '2', '1']);
  });
});

describe('주소 처리', () => {
  it('위험한 스킴을 버리고 https 를 붙인다', () => {
    expect(safeUrl('javascript:alert(1)')).toBe('');
    expect(safeUrl('data:text/html,x')).toBe('');
    expect(safeUrl('example.com/a')).toBe('https://example.com/a');
  });

  it('영상과 음악 주소를 바꾼다', () => {
    const embed = 'https://www.youtube.com/embed/dQw4w9WgXcQ';
    expect(videoEmbed('https://youtu.be/dQw4w9WgXcQ')).toBe(embed);
    expect(videoEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(
      embed,
    );
    expect(videoEmbed('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe(embed);
    expect(videoEmbed('https://evil.com/watch?v=dQw4w9WgXcQ')).toBe('');
    expect(musicEmbed('https://open.spotify.com/track/abc123').src).toBe(
      'https://open.spotify.com/embed/track/abc123',
    );
  });

  it('UTM 은 설정이 비어도 붙고, 이미 있던 값을 이 페이지 것으로 바꾼다', () => {
    const empty = { utmSource: '', utmMedium: ' ', utmCampaign: '' };
    const utm = utmOf(empty, 'winter');
    expect(withUtm('https://a.com/p?a=1&utm_source=x', utm)).toBe(
      'https://a.com/p?a=1&utm_source=lets_link_in_bio&utm_medium=bio&utm_campaign=winter',
    );
    expect(utmOf({ ...empty, utmCampaign: 'sale' }, 'winter').campaign).toBe(
      'sale',
    );
    expect(withUtm('tel:010', utm)).toBe('tel:010');
  });

  it('SNS 는 아이디와 주소를 모두 받는다', () => {
    expect(snsHref('instagram', '@lets')).toBe(
      'https://www.instagram.com/lets',
    );
    expect(snsHref('instagram', 'https://instagram.com/lets')).toBe(
      'https://instagram.com/lets',
    );
    expect(snsHref('phone', '010-1234-5678')).toBe('tel:01012345678');
  });
});

describe('공개 여부', () => {
  const at = Date.parse('2026-12-22T12:00:00+09:00');
  const schedule = (mode: string, start: string, end = '') =>
    block(
      'text',
      { body: 'a' },
      { schedule: { enabled: true, mode, start, end } },
    );

  it('예약은 한국 시간으로 판단한다', () => {
    expect(isScheduledVisible(schedule('show', '2026-12-22T12:00'), at)).toBe(
      true,
    );
    expect(isScheduledVisible(schedule('show', '2026-12-22T13:00'), at)).toBe(
      false,
    );
    expect(
      isScheduledVisible(schedule('hide', '', '2026-12-22T12:00'), at),
    ).toBe(false);
    expect(
      isScheduledVisible(
        schedule('range', '2026-12-22T11:00', '2026-12-22T13:00'),
        at,
      ),
    ).toBe(true);
  });

  it('숨김, 미완성, 예약 전 블럭과 접수 전 파일 주소를 내보내지 않는다', () => {
    const doc = createDoc();
    const files = [
      { id: 'f', name: 'a.pdf', src: '/api/files/secret', size: 1 },
    ];
    doc.blocks = [
      block('text', { body: '보임' }),
      block('text', { body: '숨김' }, { visible: false }),
      block('link', {}),
      schedule('show', '2026-12-23T00:00'),
      block('file', { title: '자료', files, collect: { email: true } }),
      block('file', { title: '공개 자료', files }),
    ];
    doc.settings.shortLinks = [{ from: 'https://a.com', to: 'https://b.co/1' }];
    const out = toPublicDoc(doc, at);
    expect(out.settings.shortLinks).toEqual([]);
    expect(out.blocks).toHaveLength(3);
    expect(JSON.stringify(out.blocks[1])).not.toContain('secret');
    expect(JSON.stringify(out.blocks[2])).toContain('secret');
  });

  it('비어 있는 항목만 있는 그룹 링크와 일정은 미완성으로 본다', () => {
    const empty = { id: 'a', url: '', title: '' };
    expect(missingReason(block('group', { items: [empty] }))).not.toBe('');
    expect(missingReason(block('schedule', { items: [empty] }))).not.toBe('');
    const link = { id: 'b', url: 'https://a.com', title: '링크' };
    expect(missingReason(block('group', { items: [empty, link] }))).toBe('');
  });
});
