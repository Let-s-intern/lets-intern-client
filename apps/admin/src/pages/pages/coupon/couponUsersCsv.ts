import type { CouponUser } from '@/api/coupon/couponUsers';
import dayjs from '@/lib/dayjs';

export const marketingAgreeToText = (value?: boolean | null) => {
  if (value === true) return '동의';
  if (value === false) return '미동의';
  return '';
};

export const formatRegisteredAt = (value?: string | null) =>
  value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '';

type CouponUserHolding = Pick<CouponUser, 'registeredAt' | 'autoIssued'>;

/** 쿠폰을 어떻게 가지고 있는지. 결제 화면에서 코드만 입력해 쓴 유저는 `없음` 이다. */
export const holdingPathToText = (user: CouponUserHolding) => {
  const paths = [
    user.registeredAt ? '코드 등록' : null,
    user.autoIssued ? '자동 지급' : null,
  ].filter((path) => path !== null);
  return paths.length > 0 ? paths.join(', ') : '없음';
};

export const usedCountToText = (usedCount?: number | null) =>
  usedCount ? `${usedCount}회` : '미사용';

export const COUPON_USER_FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'UNUSED_HOLDING', label: '미사용 보유' },
  { value: 'USED', label: '사용함' },
] as const;
export type CouponUserFilter = (typeof COUPON_USER_FILTERS)[number]['value'];

export const matchesCouponUserFilter = (
  user: CouponUserHolding & Pick<CouponUser, 'usedCount'>,
  filter: CouponUserFilter,
) => {
  const isUsed = (user.usedCount ?? 0) > 0;
  if (filter === 'USED') return isUsed;
  if (filter === 'UNUSED_HOLDING') {
    return !isUsed && (!!user.registeredAt || !!user.autoIssued);
  }
  return true;
};

const HEADERS = [
  '이름',
  '이메일',
  '전화번호',
  '마케팅 수신 동의',
  '보유 경로',
  '등록 일시',
  '사용',
];

const escapeCsvValue = (value: string) =>
  /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const buildCouponUsersCsv = (rows: CouponUser[]) =>
  [
    HEADERS,
    ...rows.map((row) => [
      row.name ?? '',
      row.email ?? '',
      row.phoneNum ?? '',
      marketingAgreeToText(row.marketingAgree),
      holdingPathToText(row),
      formatRegisteredAt(row.registeredAt),
      usedCountToText(row.usedCount),
    ]),
  ]
    .map((cells) => cells.map(escapeCsvValue).join(','))
    .join('\n');

export const downloadCouponUsersCsv = (
  couponCode: string,
  rows: CouponUser[],
) => {
  // BOM 이 없으면 엑셀이 한글을 깨뜨린다
  const blob = new Blob([`\uFEFF${buildCouponUsersCsv(rows)}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `${couponCode}_보유사용유저_${dayjs().format('YYYYMMDD')}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
