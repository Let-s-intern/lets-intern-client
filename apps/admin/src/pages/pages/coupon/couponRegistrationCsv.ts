import type { CouponRegistration } from '@/api/coupon/couponRegistrations';
import dayjs from '@/lib/dayjs';

export const marketingAgreeToText = (value?: boolean | null) => {
  if (value === true) return '동의';
  if (value === false) return '미동의';
  return '';
};

export const formatRegisteredAt = (value?: string | null) =>
  value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '';

const HEADERS = [
  '이름',
  '이메일',
  '전화번호',
  '마케팅 수신 동의',
  '등록 일시',
  '사용 횟수',
];

const escapeCsvValue = (value: string) =>
  /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const buildCouponRegistrationCsv = (rows: CouponRegistration[]) =>
  [
    HEADERS,
    ...rows.map((row) => [
      row.name ?? '',
      row.email ?? '',
      row.phoneNum ?? '',
      marketingAgreeToText(row.marketingAgree),
      formatRegisteredAt(row.registeredAt),
      String(row.usedCount ?? 0),
    ]),
  ]
    .map((cells) => cells.map(escapeCsvValue).join(','))
    .join('\n');

export const downloadCouponRegistrationCsv = (
  couponCode: string,
  rows: CouponRegistration[],
) => {
  // BOM 이 없으면 엑셀이 한글을 깨뜨린다
  const blob = new Blob([`\uFEFF${buildCouponRegistrationCsv(rows)}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute(
    'download',
    `${couponCode}_등록유저_${dayjs().format('YYYYMMDD')}.csv`,
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
