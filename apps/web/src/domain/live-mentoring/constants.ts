import type {
  LiveMentoringCategory,
  LiveMentoringDuration,
  LiveMentoringSlot,
  RepresentativeCareer,
} from '@/api/live-mentoring/liveMentoringSchema';
import type { LiveMentorSort } from '@/api/live-mentoring/liveMentoring';

/**
 * 사용자 화면의 네비게이션에 1:1 LIVE 멘토링을 노출할지(LC-3281).
 *
 * 「1:1 LIVE 멘토링」과 「멘토 소개」(`/mentors`) 두 메뉴를 함께 가린다. 둘은 같은
 * 출시에 딸린 한 벌이라 — 멘토 목록만 남으면 거기서 상세로 들어가는데, 정작 신청
 * 흐름의 입구는 없는 화면이 된다.
 *
 * 출시 전까지 감춘다. 지우지 않고 플래그로 두는 이유는 곧 다시 켤 것이기 때문이다 —
 * 지웠다 되살리면 그 사이 네비가 바뀌었을 때 어디에 무엇을 넣어야 했는지 알 수 없다.
 *
 * 감추는 것은 **메뉴뿐**이다. `/live-mentoring`·`/mentors` 와 상세 주소는 그대로
 * 열린다 — 멘토가 자기 페이지를 확인하고 알림톡 링크로 들어오는 경로가 살아 있어야 한다.
 *
 * 출시할 때 이 값을 `true` 로 바꾸면 된다.
 */
export const SHOW_LIVE_MENTORING_NAV = true;

/**
 * 메인 헤더(GNB)에만 1:1 LIVE 멘토링과 렛츠커리어 멘토를 먼저 연다.
 *
 * 헤더 링크의 목적지인 `/program?catalog=mentoring` 목록과 카탈로그 「멘토링」 탭도
 * 이 값을 본다. 열지 않으면 헤더 링크가 일반 프로그램 목록으로 떨어진다.
 * 사이드 메뉴·푸터·카테고리 드롭다운·마이페이지는 `SHOW_LIVE_MENTORING_NAV` 를 그대로 본다.
 */
export const SHOW_LIVE_MENTORING_HEADER_NAV = true;

/**
 * 카테고리 한글 라벨 매핑.
 * 공유 스키마에는 enum 값만 존재하므로 라벨은 UI 레이어(web 도메인)에서 정의한다.
 * (mentor 앱 `pages/live-mentoring/constants.ts` 와 동일 규칙 — 앱별 중복 허용)
 */
export const CATEGORY_LABELS: Record<LiveMentoringCategory, string> = {
  PERSONAL_STATEMENT: '자기소개서',
  RESUME: '이력서',
  PORTFOLIO: '포트폴리오',
  CAREER_COFFEE_CHAT: '커리어 커피챗',
  INTERVIEW: '면접 준비, 모의 면접',
  EXPERIENCE: '경험 정리',
};

/** 필터 사이드바에 노출할 카테고리 순서 (LC-3772). */
export const CATEGORY_FILTER_ORDER: LiveMentoringCategory[] = [
  'EXPERIENCE',
  'RESUME',
  'PERSONAL_STATEMENT',
  'PORTFOLIO',
  'INTERVIEW',
  'CAREER_COFFEE_CHAT',
];

/**
 * 필터 사이드바 "키워드" 묶음에 노출할 노출 분류 이름과 순서 (LC-3772).
 *
 * 멘토링 유형(멘토가 고르는 enum)과 따로, 어드민이 멘토링에 붙이는 노출 분류(program_category)로 거른다.
 * 이름이 같은 분류를 찾고, 없으면 이름이 같은 분류 묶음 전체를 쓴다(예: "대기업" 묶음).
 * 둘 다 없으면 그 키워드는 보이지 않는다 — 어드민에서 분류를 만들면 바로 나타난다.
 * 유형과 겹치는 분류(이력서·면접 등)는 넣지 않는다. 같은 조건이 두 번 보이게 된다.
 */
export const MENTORING_KEYWORDS = [
  '대기업',
  '직무무관',
  '기획',
  '마케팅',
  'HR',
  '영업',
  '개발',
] as const;

/**
 * 정렬 옵션 — 백엔드 `sortType` 이 받는 값만 노출한다.
 *
 * 지금은 최신순 하나뿐이다. 개설에서 모집 기간이 사라지면서(LC-3206) 서버
 * `LiveMentoringSortType` enum 에서 `FEEDBACK_START_DATE` 가 빠졌다.
 * 평점순·후기순은 목록 응답에 평점/후기 필드가 없어 아직 제공하지 않는다.
 * 선택지가 하나여도 셀렉트는 그대로 둔다 — 정렬이 다시 늘어날 때 되돌릴 일이 없다.
 */
export const SORT_OPTIONS: { value: LiveMentorSort; label: string }[] = [
  { value: 'LATEST', label: '최신순' },
];

/** 진행시간 라벨 (예: "30분"). */
export const durationLabel = (durationMin: LiveMentoringDuration): string =>
  `${durationMin}분`;

/** 리스트 카드 하단 바의 진행시간 표기 (예: "30분 / 60분"). */
export const durationsLabel = (durations: LiveMentoringDuration[]): string =>
  durations.map(durationLabel).join(' / ');

/** 가격 표시 포맷 (예: "35,000원"). 여러 진행시간이면 최저가가 들어온다. */
export const formatPrice = (price: number): string =>
  `${price.toLocaleString('ko-KR')}원`;

/** 여러 진행시간이면 최저가임을 나타내는 접두("최저 "). */
export const priceLabel = (
  durations: LiveMentoringDuration[],
  price: number,
): string => `${durations.length > 1 ? '최저 ' : ''}${formatPrice(price)}`;

/**
 * 리스트 카드 하단 바의 가격 표기 (예: "30,000원~").
 * 여러 진행시간을 열었으면 최저가라는 뜻으로 물결(`~`)을 붙인다.
 */
export const cardPriceLabel = (
  durations: LiveMentoringDuration[],
  price: number,
): string => `${formatPrice(price)}${durations.length > 1 ? '~' : ''}`;

/** 피드백 진행 일정(오픈 기간) 표시 (예: "07.14 ~ 07.28"). */
export const formatFeedbackPeriod = (start: string, end: string): string => {
  const md = (iso: string) => iso.slice(5).replace('-', '.');
  return `${md(start)} ~ ${md(end)}`;
};

/** 진행기간 — 예약 가능 슬롯 목록에서 뽑아낸 시작·종료 시각. */
export interface SlotPeriod {
  /** 첫 슬롯의 시작 시각 (`LocalDateTime`). */
  beginning: string;
  /** 마지막 슬롯의 종료 시각 (`LocalDateTime`). */
  deadline: string;
}

/**
 * 예약 가능 슬롯 목록에서 진행기간을 만든다. 슬롯이 없으면 null.
 *
 * 값은 슬롯 원본 `LocalDateTime`("2026-09-01T10:00:00") 그대로 돌려준다 —
 * 하단 신청 CTA 가 마지막 슬롯의 **종료 시각**까지 필요로 하기 때문이다.
 * 날짜만 쓰는 `formatDetailPeriod` 는 호출부에서 앞 10자를 잘라 넘긴다.
 *
 * 서버가 시작 시각 오름차순으로 내려주지만, 정렬이 계약에 명시된 것은 멘토용
 * 슬롯 조회 API 뿐이다. 순서가 어긋나면 공개 상세에 뒤집힌 기간이 그대로 노출되므로
 * min/max 로 방어한다. ISO 문자열은 자리수가 고정이라 사전순 비교가 곧 시간순이다.
 *
 * 앞쪽 슬롯이 예약될수록 시작이 뒤로 밀린다 — 공개 슬롯 API 가 미래의 OPEN 슬롯만
 * 내려주기 때문이다. 예약을 포함한 기간은 백엔드가 별도 필드를 줘야 알 수 있다.
 */
export const slotPeriod = (slots: LiveMentoringSlot[]): SlotPeriod | null => {
  if (slots.length === 0) return null;
  return {
    beginning: slots.reduce(
      (min, slot) => (slot.startDate < min ? slot.startDate : min),
      slots[0].startDate,
    ),
    deadline: slots.reduce(
      (max, slot) => (slot.endDate > max ? slot.endDate : max),
      slots[0].endDate,
    ),
  };
};

/**
 * 상세 히어로의 진행 기간 표시 (예: "2026년 07월 14일(월) ~ 07월 27일(일)").
 * 시안 0 의 "2000년 00월 00일(수) 00시 00분 - 00시 00분" 형식을 따르되,
 * 시각은 계약에 없어 날짜까지만 표기한다.
 */
export const formatDetailPeriod = (
  start: string | null,
  end: string | null,
): string => {
  // 아직 개설한 적 없는 상품(승인 전 미리보기)은 기간이 없다.
  if (!start || !end) return '오픈 준비 중';
  const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
  const label = (iso: string, withYear: boolean) => {
    const date = new Date(`${iso}T00:00:00`);
    const [y, m, d] = iso.split('-');
    const weekday = WEEKDAYS[date.getDay()];
    return `${withYear ? `${y}년 ` : ''}${m}월 ${d}일(${weekday})`;
  };
  return `${label(start, true)} ~ ${label(end, false)}`;
};

/**
 * 리스트 카드 썸네일 좌상단 배지 (예: "네이버 · 서비스 기획").
 *
 * 대표 경력의 **회사명 · 직무**를 표기한다. 연차는 넣지 않는다 —
 * 목록 응답에는 대표 경력 1건만 실려 총 경력을 알 수 없고, 그 1건의 재직 기간을
 * 연차처럼 보여주면 실제와 어긋난다.
 *
 * 대표 경력은 미지정일 수 있고(`null`) 개별 필드도 모두 nullable 이라,
 * 표시할 게 하나도 없으면 빈 문자열을 돌려준다(배지 미렌더).
 */
export const careerBadgeLabel = (career: RepresentativeCareer | null): string =>
  [career?.company, career?.job ?? career?.position]
    .filter((part): part is string => Boolean(part))
    .join(' · ');

/**
 * 질문을 나중에 낼 수 있는 최소 여유 시간(시간 단위).
 *
 * 예약이 이 시간 안이면 나중에 낼 수 없다 — 수정 마감(결제 승인 +3시간)까지 남는
 * 시간이 몇 시간뿐이라, 선택지를 열어 두면 사용자가 기한을 놓친다.
 *
 * **서버가 최종 판단한다** (`LiveMentoringBookingPolicy`). 여기서 미리 보는 이유는
 * 눌러 보고 400 을 받게 두지 않기 위해서다 — `useOrderSubmit` 이 서버
 * `validateQuestion` 을 선반영하는 것과 같은 이유다.
 */
export const DEFERRED_QUESTION_MIN_LEAD_HOURS = 48;

/**
 * 지금 이 예약에 대해 질문을 나중에 내겠다고 할 수 있는지.
 *
 * 경계값은 사용자에게 유리한 쪽에 넣는다 — 정확히 48시간 뒤면 나중에 낼 수 있다.
 * 서버 정책과 같은 규칙이다.
 */
export const isDeferredQuestionAllowed = (
  reservationStartAt: string | null | undefined,
  now: Date,
): boolean => {
  if (!reservationStartAt) return false;
  const start = new Date(reservationStartAt);
  if (Number.isNaN(start.getTime())) return false;
  const earliest = new Date(now);
  earliest.setHours(earliest.getHours() + DEFERRED_QUESTION_MIN_LEAD_HOURS);
  return start.getTime() >= earliest.getTime();
};

/**
 * 할인율 표시에 쓰는 진행시간별 정가.
 *
 * 판매가는 API(`durationPrices`)에서 오지만 정가는 아직 계약에 없어 운영 고정값을 쓴다.
 * 히어로(시안 0)와 플랜 섹션(시안 6)이 같은 값을 봐야 화면 안에서 할인율이 어긋나지 않는다.
 * TODO(BE): 진행시간별 정가(listPrice)가 응답에 추가되면 이 상수를 걷어낼 것.
 */
export const LIST_PRICE_BY_DURATION: Record<LiveMentoringDuration, number> = {
  30: 50000,
  60: 100000,
};

/** 판매가와 정가로 할인율(%)을 낸다. 정가 이상이면 0 — 할인 배지를 숨기는 신호다. */
export const discountRate = (price: number, listPrice: number): number =>
  listPrice > price ? Math.round((1 - price / listPrice) * 100) : 0;
