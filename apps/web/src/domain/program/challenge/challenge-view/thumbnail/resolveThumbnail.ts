/**
 * 어드민에서 올린 썸네일이 없는 챌린지에 쓰는 유형별 기본 썸네일.
 * 이미지는 어드민 썸네일 자동 생성의 배경과 같다.
 * 제목이 그려져 있지 않은 배경(자기소개서·포트폴리오)은 유형별 고정 문구를 얹는다.
 * 문구는 어드민 생성기와 같은 "자기소개서 N주 완성 챌린지" 꼴이고, 제목에서는 기간(N주·N일)만 읽는다.
 * 제목의 다른 부분을 고쳐도 썸네일 글자는 바뀌지 않는다.
 * 유형은 제목으로 가린다. 기본 이미지가 없는 유형(직무·면접 등)은 등록 썸네일을 그대로 쓴다
 */
const BASE = '/images/challenge-default-thumbnail';

interface DefaultThumbnail {
  src: string;
  /** 얹을 문구. 없으면 이미지에 제목이 있다 */
  overlayTitle?: string;
  shadowColor?: string;
}

/** 서버가 주는 챌린지 구분 → 규칙 순서. 없으면 제목으로 가린다 */
const TYPE_RULE: Record<string, number> = {
  PERSONAL_STATEMENT_LARGE_CORP: 0,
  EXPERIENCE_SUMMARY: 1,
  CAREER_START: 2,
  PERSONAL_STATEMENT: 3,
  PORTFOLIO: 4,
};

const RULES: {
  match: RegExp;
  src: string;
  overlay?: { label: string; shadowColor: string };
}[] = [
  { match: /대기업/, src: `${BASE}/personal-statement-large-corp.png` },
  { match: /경험정리/, src: `${BASE}/experience-summary.png` },
  { match: /이력서/, src: `${BASE}/career-start-ver.png` },
  {
    match: /자기소개서|자소서/,
    src: `${BASE}/personal-statement.png`,
    overlay: { label: '자기소개서', shadowColor: '#20A4D9' },
  },
  {
    match: /포트폴리오/,
    src: `${BASE}/portfolio.png`,
    overlay: { label: '포트폴리오', shadowColor: '#E79C00' },
  },
];

/** "자기소개서 2주 완성 챌린지". 제목에 기간이 없으면 "자기소개서 완성 챌린지" */
const getOverlayTitle = (label: string, title: string) => {
  const period = title.match(/\d+(주|일)/)?.[0];
  return period ? `${label} ${period} 완성 챌린지` : `${label} 완성 챌린지`;
};

/** 제목과 챌린지 구분으로 기본 썸네일을 고른다. 없으면 null */
export const resolveChallengeThumbnail = (
  title: string,
  challengeType?: string | null,
): DefaultThumbnail | null => {
  let rule: (typeof RULES)[number] | undefined;
  if (challengeType) {
    rule = RULES[TYPE_RULE[challengeType] ?? -1];
  } else {
    // 구분을 모르면 제목으로. 직무 챌린지는 "서류"·"포트폴리오" 가 들어가도 직무 썸네일을 쓴다
    if (/마케팅|HR|PM|서비스기획/.test(title)) return null;
    rule = RULES.find((r) => r.match.test(title));
  }
  if (!rule) return null;
  return rule.overlay
    ? {
        src: rule.src,
        overlayTitle: getOverlayTitle(rule.overlay.label, title),
        shadowColor: rule.overlay.shadowColor,
      }
    : { src: rule.src };
};

/** 화면 제목. `Ver.` 가 든 대괄호와 뒤의 "N기 …" 만 뗀다. 다른 대괄호는 남긴다 */
export const getChallengeDisplayTitle = (title: string) =>
  title
    .replace(/\s*\[[^\]]*\bver\b[^\]]*\]\s*/gi, ' ')
    .replace(/\s*\d+기(\s.*)?$/, '')
    .trim() || title;
