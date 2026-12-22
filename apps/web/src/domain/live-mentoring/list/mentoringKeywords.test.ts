import type { PublicProgramCategoryGroup } from '@/api/program-category/programCategory';
import { resolveMentoringKeywords } from './mentoringKeywords';

const group = (
  id: number,
  title: string,
  categories: [number, string][],
): PublicProgramCategoryGroup => ({
  id,
  title,
  categoryList: categories.map(([cid, ctitle]) => ({ id: cid, title: ctitle })),
});

describe('resolveMentoringKeywords', () => {
  it('정한 키워드 순서대로, 이름이 같은 분류 id 를 쓴다', () => {
    const result = resolveMentoringKeywords([
      group(1, '직무 특화', [
        [2, 'HR'],
        [1, '마케팅'],
        [11, '개발'],
      ]),
    ]);
    expect(result).toEqual([
      { label: '마케팅', categoryIds: [1] },
      { label: 'HR', categoryIds: [2] },
      { label: '개발', categoryIds: [11] },
    ]);
  });

  it('같은 이름의 분류가 없으면 같은 이름의 묶음 전체를 쓴다', () => {
    const result = resolveMentoringKeywords([
      group(1, '대기업', [
        [8, '대기업 자기소개서'],
        [9, '인적성'],
      ]),
    ]);
    expect(result).toEqual([{ label: '대기업', categoryIds: [8, 9] }]);
  });

  it('분류 이름이 묶음 이름보다 먼저다', () => {
    const result = resolveMentoringKeywords([
      group(1, '대기업', [[8, '대기업 자기소개서']]),
      group(2, '기타', [[20, '대기업']]),
    ]);
    expect(result).toEqual([{ label: '대기업', categoryIds: [20] }]);
  });

  it('띄어쓰기만 다른 이름도 같은 분류로 본다', () => {
    const result = resolveMentoringKeywords([
      group(1, '기타', [[30, '직무 무관']]),
    ]);
    expect(result).toEqual([{ label: '직무무관', categoryIds: [30] }]);
  });

  it('분류도 묶음도 없는 키워드와 빈 묶음은 뺀다', () => {
    expect(resolveMentoringKeywords([group(1, '영업', [])])).toEqual([]);
  });
});
