import type { PublicProgramCategoryGroup } from '@/api/program-category/programCategory';
import { MENTORING_KEYWORDS } from '../constants';

export interface MentoringKeyword {
  label: string;
  /** 이 키워드로 거를 노출 분류 id. 하나라도 붙은 멘토링이 남는다 */
  categoryIds: number[];
}

/** 띄어쓰기만 다른 이름("직무 무관")도 같은 분류로 본다 */
const normalize = (title: string) => title.replace(/\s+/g, '');

/**
 * 키워드 이름을 노출 분류 id 로 바꾼다. 같은 이름의 분류가 먼저, 없으면 같은 이름의 묶음 전체.
 * 어느 쪽도 없는 키워드는 빠진다.
 */
export const resolveMentoringKeywords = (
  groups: PublicProgramCategoryGroup[],
): MentoringKeyword[] =>
  MENTORING_KEYWORDS.flatMap((label) => {
    const key = normalize(label);
    const category = groups
      .flatMap((group) => group.categoryList)
      .find((c) => normalize(c.title) === key);
    if (category) return [{ label, categoryIds: [category.id] }];

    const group = groups.find((g) => normalize(g.title) === key);
    const ids = group?.categoryList.map((c) => c.id) ?? [];
    return ids.length > 0 ? [{ label, categoryIds: ids }] : [];
  });
