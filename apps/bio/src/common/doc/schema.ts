import { z } from 'zod';

const text = (max = 2000) => z.string().max(max).default('');
const flag = (value = false) => z.boolean().default(value);
const id = z.string().min(1).max(64);
const list = <T extends z.ZodTypeAny>(item: T, max = 50) =>
  z.array(item).max(max).default([]);

const linkFields = {
  url: text(),
  title: text(200),
  image: text(),
  tags: list(z.string().max(30), 10),
  price: text(20),
  originalPrice: text(20),
};

const collect = z
  .object({ email: flag(), phone: flag(), name: flag() })
  .default({});

const listLayout = z
  .enum(['list', 'grid2', 'grid3', 'carousel1', 'carousel2'])
  .default('list');

/** 렛츠커리어 서버에서 목록을 자동으로 가져오는 블럭 */
export const FEED_TYPES = [
  'challenge',
  'live',
  'mentoring',
  'vod',
  'guidebook',
  'blog',
  'library',
] as const;
export type FeedType = (typeof FEED_TYPES)[number];

const feed = z.object({
  title: text(200),
  layout: z
    .enum(['large', 'list', 'grid2', 'grid3', 'carousel1', 'carousel2'])
    .default('large'),
  count: z.number().int().min(1).max(20).default(3),
  /** 켜면 picked 에 고른 것만, 끄면 앞에서부터 count 개를 자동으로 보여준다 */
  pick: flag(),
  picked: list(z.string().max(64), 200),
  /** 자동일 때 뺄 항목의 id. 직접 선택이 생기기 전에 숨긴 것이 남아 있다 */
  hidden: list(z.string().max(64), 200),
  /** 마감일, 가격 */
  info: flag(true),
  more: flag(true),
});

export const blockData = {
  challenge: feed,
  live: feed,
  mentoring: feed,
  vod: feed,
  guidebook: feed,
  blog: feed,
  library: feed,
  link: z.object({
    ...linkFields,
    layout: z.enum(['small', 'medium', 'large']).default('small'),
  }),
  group: z.object({
    title: text(200),
    items: list(z.object({ id, ...linkFields })),
    layout: listLayout,
    collapse: flag(),
  }),
  sns: z.object({
    items: list(z.object({ id, channel: z.string().max(30), value: text() })),
  }),
  video: z.object({
    items: list(z.object({ id, url: text() })),
    layout: z.enum(['basic', 'carousel', 'grid2']).default('basic'),
    autoplay: flag(),
  }),
  text: z.object({
    title: text(500),
    body: text(5000),
    layout: z.enum(['basic', 'toggle']).default('basic'),
    align: z.enum(['left', 'center', 'right']).default('center'),
    size: z.enum(['s', 'm', 'l']).default('s'),
    /** 비어 있으면 페이지 디자인을 따른다 */
    color: z
      .string()
      .regex(/^(#[0-9a-fA-F]{6})?$/)
      .default(''),
    font: text(40),
  }),
  gallery: z.object({
    images: list(z.object({ id, src: text() }), 30),
    layout: z
      .enum(['single', 'carousel', 'list', 'thumb', 'free'])
      .default('single'),
    url: text(),
    slide: flag(),
    keepRatio: flag(),
  }),
  spacer: z.object({
    line: z.enum(['none', 'dashed', 'solid', 'wave', 'zigzag']).default('none'),
    height: z.number().min(0).max(100).default(50),
  }),
  music: z.object({
    url: text(),
    title: text(200),
    links: list(z.object({ id, url: text() }), 10),
  }),
  map: z.object({ address: text(300) }),
  file: z.object({
    title: text(200),
    description: text(),
    image: text(),
    files: list(
      z.object({ id, name: text(200), src: text(), size: z.number() }),
      10,
    ),
    collect,
  }),
  inquiry: z.object({
    title: text(200),
    button: text(50),
    items: list(z.object({ id, title: text(200), template: text() }), 20),
    collect: z
      .object({ email: flag(true), phone: flag(), name: flag() })
      .default({}),
  }),
  schedule: z.object({
    title: text(200),
    items: list(
      z.object({
        id,
        title: text(200),
        start: text(20),
        end: text(20),
        url: text(),
        image: text(),
      }),
      100,
    ),
    layout: z.enum(['calendar', 'card', 'list']).default('calendar'),
  }),
  customer: z.object({
    title: text(200),
    description: text(),
    collect: z
      .object({ email: flag(true), phone: flag(), name: flag() })
      .default({}),
  }),
  contact: z.object({
    items: list(
      z.object({
        id,
        kind: z.enum(['phone', 'email']),
        label: text(50),
        value: text(200),
      }),
      20,
    ),
  }),
  notice: z.object({
    text: text(500),
    url: text(),
    layout: z.enum(['line', 'popup']).default('line'),
  }),
  search: z.object({ placeholder: text(100) }),
  guestbook: z.object({
    title: z.string().max(200).default('방명록을 남겨주세요'),
    image: text(),
  }),
};

export type BlockType = keyof typeof blockData;
export type BlockDataOf<T extends BlockType> = z.infer<(typeof blockData)[T]>;

const blockBase = {
  id,
  /** 블럭이 놓인 서브 페이지. 비었거나 없는 것이면 홈화면에 보인다 */
  tab: z.string().max(64).default(''),
  visible: flag(true),
  highlight: flag(),
  schedule: z
    .object({
      enabled: flag(),
      mode: z.enum(['show', 'hide', 'range']).default('show'),
      start: text(20),
      end: text(20),
    })
    .default({}),
};

export type Block<T extends BlockType = BlockType> = {
  [K in T]: z.infer<z.ZodObject<typeof blockBase>> & {
    type: K;
    data: BlockDataOf<K>;
  };
}[T];

const blockTypes = Object.keys(blockData) as BlockType[];

export const blockSchema = z.union(
  blockTypes.map((type) =>
    z.object({ ...blockBase, type: z.literal(type), data: blockData[type] }),
  ) as unknown as [z.ZodTypeAny, z.ZodTypeAny],
) as unknown as z.ZodType<Block, z.ZodTypeDef, unknown>;

const color = (value: string) =>
  z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default(value);

export const designSchema = z.object({
  background: z
    .object({
      kind: z.enum(['preset', 'color', 'image']).default('preset'),
      preset: z.string().max(30).default('mist'),
      color: color('#FFFFFF'),
      image: text(),
    })
    .default({}),
  buttonColor: color('#000000'),
  buttonScope: z.enum(['partial', 'full']).default('partial'),
  radius: z.number().min(0).max(40).default(12),
  action: z
    .enum([
      'ripple',
      'wave',
      'fill',
      'none',
      'lift',
      'shake',
      'glow',
      'splash',
      'swipe',
      'circle',
      'heartbeat',
      'rainbow',
      'rise',
      'curtain',
      'diagonal',
      'gradient',
      'outline',
      'press',
      'jelly',
      'tilt',
    ])
    .default('ripple'),
  shadow: z
    .object({
      x: z.number().min(-20).max(20).default(0),
      y: z.number().min(-20).max(20).default(2),
      blur: z.number().min(0).max(40).default(6),
      opacity: z.number().min(0).max(100).default(12),
    })
    .default({}),
  /** 프로필, 이미지, 링크 카드에 그림자와 움직임을 더한다. 이미 만든 페이지가 바뀌지 않게 기본은 끔 */
  depth: flag(),
  textColor: z.enum(['auto', 'custom']).default('auto'),
  customTextColor: color('#111111'),
  stickers: list(
    z.object({
      id,
      kind: z.enum(['shape', 'image']),
      value: text(),
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(4000),
      size: z.number().min(20).max(200),
      rotate: z.number().min(-180).max(180),
    }),
    20,
  ),
  font: z.string().max(40).default('suit'),
  /** 스크롤할 때 따라오는 상단바. 맨 위 공유·구독 버튼과 겹치므로 기본은 숨김 */
  scrollMenu: z.enum(['profile', 'name', 'none']).default('none'),
  share: z.enum(['both', 'none', 'share', 'subscribe']).default('both'),
  logo: z.enum(['brand', 'none', 'image']).default('brand'),
  logoImage: text(),
});

export const profileSchema = z.object({
  visible: flag(true),
  layout: z.enum(['backdrop', 'center', 'cover', 'banner']).default('center'),
  image: text(),
  cover: text(),
  title: text(100),
  description: text(1000),
  size: z.enum(['s', 'm', 'l']).default('s'),
  proposal: flag(),
  /** 비어 있으면 '협업 제안' */
  proposalButton: text(30),
  /** 비어 있으면 보여주지 않는다 */
  proposalText: text(300),
});

export const settingsSchema = z.object({
  published: flag(true),
  favicon: text(),
  og: z
    .object({ title: text(200), description: text(500), image: text() })
    .default({}),
  subscribe: z.object({ title: text(200), message: text(500) }).default({}),
  ga4: z
    .string()
    .regex(/^(G-[A-Z0-9]+)?$/)
    .default(''),
  metaPixel: z.string().regex(/^\d*$/).default(''),
  tiktokPixel: z
    .string()
    .regex(/^[A-Z0-9]*$/)
    .default(''),
  metaTitle: text(200),
  metaDescription: text(500),
  utmMedium: text(100),
  utmSource: text(100),
  utmCampaign: text(100),
  /** 페이지 주소를 줄인 단축 URL. from 이 지금 주소와 다르면 옛 주소의 것이다 */
  shortUrl: z
    .object({ from: text(), to: text(), shown: flag(true) })
    .default({}),
  /** 단축 URL 로 바꾼 링크들. 토글을 끄면 원래 주소(from)로 되돌린다 */
  shortLinks: list(z.object({ from: text(), to: text() }), 500),
  searchable: flag(true),
  linkTarget: z.enum(['new', 'same']).default('new'),
});

/** 홈화면을 포함한 서브 페이지 수 */
export const MAX_TABS = 10;

export const docSchema = z.object({
  /** 서브 페이지. 첫 번째가 홈화면이고, 비어 있으면 탭 없이 모두 보여준다 */
  tabs: list(z.object({ id, name: text(20) }), MAX_TABS),
  profile: profileSchema.default({}),
  design: designSchema.default({}),
  settings: settingsSchema.default({}),
  blocks: z.array(blockSchema).max(200).default([]),
});

export type BioDoc = z.infer<typeof docSchema>;
export type Tab = BioDoc['tabs'][number];
export type Design = BioDoc['design'];
export type Profile = BioDoc['profile'];
export type Settings = BioDoc['settings'];
export type LinkItem = BlockDataOf<'group'>['items'][number];
export type Collect = z.infer<typeof collect>;

export const RESERVED_SLUGS = ['admin', 'api', 'login', '_next', 'favicon'];
export const slugSchema = z
  .string()
  .regex(
    /^[a-z0-9][a-z0-9._-]{1,38}$/,
    '영문 소문자, 숫자, 점, 밑줄, 하이픈으로 2~39자를 입력해 주세요',
  )
  .refine((v) => !RESERVED_SLUGS.includes(v), '사용할 수 없는 주소입니다');

export function newId(): string {
  return crypto.randomUUID().slice(0, 12);
}

/** 새 블럭. 처음 내용을 정해 주면 그대로 채운다. */
export function createBlock<T extends BlockType>(
  type: T,
  initial: Record<string, unknown> = {},
): Block {
  const data: Record<string, unknown> = { ...initial };
  if (type === 'sns') {
    data.items = [{ id: newId(), channel: 'instagram', value: '' }];
  }
  if (type === 'video') data.items = [{ id: newId(), url: '' }];
  if (type === 'contact') {
    data.items = [{ id: newId(), kind: 'phone', label: '', value: '' }];
  }
  return blockSchema.parse({ id: newId(), type, data });
}

export function createDoc(): BioDoc {
  return docSchema.parse({
    blocks: [createBlock('link'), createBlock('group')],
  });
}
