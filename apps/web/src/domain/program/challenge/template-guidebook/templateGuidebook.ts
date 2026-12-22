import { ChallengeType } from '@/schema';

export interface TemplateGuidebookOption {
  /** 참여 대상 버튼에 보일 이름. 챌린지 버전명과 같으면 그 버전에서 기본으로 고른다 */
  label: string;
  guidebookId: number;
}

const STUDENT = '대학생·무경력자 Ver.';
const EXPERIENCED = '인턴·실무 경험자 Ver.';

/**
 * 챌린지 상세의 '템플릿으로 혼자' 가 보여 줄 가이드북 (LC-3631).
 * 서버에 챌린지와 가이드북을 잇는 데이터가 없어 프론트 상수로 둔다.
 * 운영 가이드북 id 기준이다. 여기에 없는 챌린지 타입은 진행 방식 선택을 보이지 않는다.
 * 가이드북 버전은 챌린지 버전과 따로 관리된다. 둘 이상이면 가이드북 모드의 참여 대상에서 고른다.
 */
const TEMPLATE_GUIDEBOOKS: Partial<
  Record<ChallengeType, TemplateGuidebookOption[]>
> = {
  CAREER_START: [
    { label: STUDENT, guidebookId: 6 }, // 이력서 완성 가이드북
    { label: EXPERIENCED, guidebookId: 28 },
  ],
  PERSONAL_STATEMENT: [{ label: '', guidebookId: 5 }], // 자기소개서 완성 가이드북
  PORTFOLIO: [
    { label: STUDENT, guidebookId: 2 }, // 포트폴리오 완성 가이드북
    { label: EXPERIENCED, guidebookId: 29 },
  ],
  EXPERIENCE_SUMMARY: [
    { label: STUDENT, guidebookId: 7 }, // 경험정리 완성 가이드북
    { label: EXPERIENCED, guidebookId: 13 },
  ],
  PERSONAL_STATEMENT_LARGE_CORP: [{ label: '', guidebookId: 15 }], // 대기업 자기소개서 완성 가이드북
  MEETING_PREPARATION: [{ label: '', guidebookId: 9 }], // 면접 준비 끝장 가이드북
};

export const getTemplateGuidebookOptions = (challengeType: ChallengeType) =>
  TEMPLATE_GUIDEBOOKS[challengeType] ?? [];

/**
 * 지금 보일 가이드북 id. 고른 것이 목록에 있으면 그것, 없으면 챌린지 버전명과 같은 것,
 * 그것도 없으면 첫 번째다. 연결된 가이드북이 없으면 null
 */
export const pickTemplateGuidebookId = (
  options: TemplateGuidebookOption[],
  selectedId: number | null,
  versionTitle: string | null,
) =>
  (
    options.find((option) => option.guidebookId === selectedId) ??
    options.find((option) => option.label === versionTitle) ??
    options[0]
  )?.guidebookId ?? null;
