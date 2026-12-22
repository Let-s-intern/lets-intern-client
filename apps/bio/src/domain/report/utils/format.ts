export const SLICE_COLORS = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
];
export const REST_COLOR = '#B9BAC6';

export function percent(part: number, whole: number): number {
  return whole ? Math.round((part / whole) * 1000) / 10 : 0;
}

/** 큰 순서로 다섯 개까지 보이고 나머지는 하나로 묶는다. */
export function toSlices(rows: { name: string; views: number }[]) {
  const total = rows.reduce((sum, r) => sum + r.views, 0);
  const top = rows.filter((r) => r.views > 0);
  const slices = top
    .slice(0, 5)
    .map((r, i) => ({ name: r.name, views: r.views, color: SLICE_COLORS[i] }));
  const rest = top.slice(5).reduce((sum, r) => sum + r.views, 0);
  if (rest) slices.push({ name: '그 외', views: rest, color: REST_COLOR });
  return slices.map((s) => ({ ...s, share: percent(s.views, total) }));
}

/** 축 끝을 1, 2, 5 단위로 올린다. */
export function niceMax(value: number): number {
  if (value <= 4) return 4;
  const base = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 5, 10].find((step) => step * base >= value) ?? 10) * base;
}
