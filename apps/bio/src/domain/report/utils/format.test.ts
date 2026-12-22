import { describe, expect, it } from 'vitest';
import { niceMax, percent, toSlices } from './format';

describe('통계 표시', () => {
  it('비율은 0 으로 나누지 않는다', () => {
    expect(percent(1, 3)).toBe(33.3);
    expect(percent(1, 0)).toBe(0);
  });
  it('여섯 번째부터는 하나로 묶는다', () => {
    const rows = [6, 5, 4, 3, 2, 1, 1].map((views, i) => ({
      name: String(i),
      views,
    }));
    const slices = toSlices(rows);
    expect(slices).toHaveLength(6);
    expect(slices[5]).toMatchObject({ name: '그 외', views: 2 });
  });
  it('축 끝값을 올림한다', () => {
    expect([0, 7, 13, 45, 120].map(niceMax)).toEqual([4, 10, 20, 50, 200]);
  });
});
