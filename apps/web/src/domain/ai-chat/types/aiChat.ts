export type AiChatItemKind =
  | 'CHALLENGE'
  | 'LIVE'
  | 'LIVE_MENTORING'
  | 'VOD'
  | 'REPORT'
  | 'GUIDEBOOK'
  | 'MEMBERSHIP'
  | 'BLOG'
  | 'MAGNET';

export interface AiChatPrice {
  /** 실제 결제 금액 */
  selling: number;
  /** 할인 전 금액. 할인이 없으면 null */
  original: number | null;
  /** 베이직 기준, 보증금 포함 같은 보조 설명 */
  note: string | null;
}

export interface AiChatPeriod {
  start: string | null;
  end: string | null;
}

export interface AiChatItem {
  key: string;
  kind: AiChatItemKind;
  title: string;
  description: string;
  thumbnail: string | null;
  href: string;
  price: AiChatPrice | null;
  /** 모집 기간 */
  recruit: AiChatPeriod | null;
  /** 진행 기간 */
  schedule: AiChatPeriod | null;
}

export interface AiChatReview {
  title: string | null;
  content: string;
  author: string | null;
  meta: string | null;
}

/** 한 프로그램 상세 소개 패널 데이터 */
export interface AiChatProgramDetail {
  item: AiChatItem;
  summary: string | null;
  highlights: { title: string; description: string | null }[];
  /** 커리큘럼(챌린지 회차) 또는 진행 방식(멘토링 시간별 가격) */
  steps: { label: string; title: string }[];
  stepsTitle: string;
  reviews: AiChatReview[];
}

/** AI 가 도구로 띄우는 오른쪽 패널 */
export type AiChatPanel =
  | { type: 'recommend'; items: AiChatItem[] }
  | { type: 'compare'; items: AiChatItem[] }
  | { type: 'detail'; detail: AiChatProgramDetail };

/** 답변 아래에 함께 띄우는 카카오톡 오픈채팅방 하나 */
export interface AiChatRoom {
  id: string;
  name: string;
  /** 한 줄 소개 */
  subtitle: string;
  link: string;
}

/** 오공고에서 모집 중인 공고 한 건 */
export interface AiChatOgonggoJob {
  title: string;
  companyName: string;
  href: string;
  /** "D-3", "오늘 마감", "상시" */
  deadlineLabel: string;
}

/** 기업명 검색일 때, 오공고에 그 회사의 모집 중 공고가 있으면 함께 보낸다 */
export interface AiChatJobLink {
  company: string;
  /** 모집 중인 그 회사 공고 수 */
  count: number;
  /** 오공고 검색. 카드에 다 못 보여 줄 때만 "전체 보기"로 쓴다 */
  href: string;
  logoUrl: string | null;
  /** 앞의 최대 3건 */
  jobs: AiChatOgonggoJob[];
}

/** 오늘의 공고 추천 카드에 미리 보여 주는 공고. 회사 로고를 함께 둔다 */
export interface AiChatOgonggoSiteJob extends AiChatOgonggoJob {
  logoUrl: string | null;
}

/** 채용공고를 찾는 질문이면 오늘의 공고 첫 화면을 함께 추천한다 */
export interface AiChatOgonggoSite {
  href: string;
  /** 지금 모집 중인 공고 수. 오공고를 부르지 못하면 null */
  openCount: number | null;
  /** 오공고 첫 화면 순서대로, 회사가 겹치지 않게 앞의 최대 3건. 못 부르면 빈 배열 */
  jobs: AiChatOgonggoSiteJob[];
}

export interface AiChatResponse {
  /** ai: DeepSeek 답변, keyword: 키 미설정·실패 시 키워드 매칭 결과 */
  mode: 'ai' | 'keyword';
  answer: string | null;
  panel: AiChatPanel | null;
  /** 함께 띄우는 톡방. 카탈로그가 비어 답을 못 만들면 null */
  room: AiChatRoom | null;
  /** 기업명 검색이 아니면 null */
  jobLink: AiChatJobLink | null;
  /** 채용공고를 찾는 질문이 아니거나, 그 회사 공고 카드(jobLink)를 이미 띄우면 null */
  ogonggoSite: AiChatOgonggoSite | null;
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface AiChatTurn {
  id: number;
  /** 로그용: 이 질문의 저장 id. 클릭 로그를 이 질문에 묶는다 */
  logId: string;
  query: string;
  status: 'pending' | 'done' | 'error';
  result?: AiChatResponse;
}

/** 로그용: 로그인 유저 프로필 일부. 계좌·관리자 메모는 보내지 않는다 */
export interface AiChatUserSnapshot {
  userId: number | null;
  name: string | null;
  email: string | null;
  contactEmail: string | null;
  phoneNum: string | null;
  nickname: string | null;
  university: string | null;
  major: string | null;
  grade: string | null;
  careerType: string | null;
  wishField: string | null;
  wishJob: string | null;
  wishIndustry: string | null;
  wishEmploymentType: string | null;
  wishCompany: string | null;
  inflowPath: string | null;
  authProvider: string | null;
  marketingAgree: boolean | null;
}

/** 로그용: AI 상담 입력창을 배치한 화면. 어디서 묻고 눌렀는지 구분한다 */
export type AiChatPlacement = 'home' | 'program_catalog' | 'mentoring_catalog';

/** 로그용: 대화·기기 정보 */
export interface AiChatLogMeta {
  turnId: string | null;
  conversationId: string | null;
  turnIndex: number | null;
  anonId: string | null;
  device: 'mobile' | 'desktop' | null;
  placement: string | null;
  /** 질문한 화면 경로 */
  pagePath: string | null;
  referrer: string | null;
}

/** 로그용: 서버가 답을 만든 과정 */
export interface AiChatTrace {
  /**
   * ai: AI 답변, cache: 캐시된 첫 질문, keyword_*: 키워드 매칭으로 대체,
   * ai_keyword_cards: AI 답변에 카드가 없어 키워드 매칭으로 카드를 채움,
   * category:{slug}: 짧은 첫 질문을 분류 랜딩으로 보내 서버가 카드를 정함,
   * company:{기업명}: 기업명 첫 질문에 서버가 그 회사 멘토링·프로그램으로 카드를 정함
   */
  source:
    | 'ai'
    | `category:${string}`
    | `company:${string}`
    | 'ai_keyword_cards'
    | 'cache'
    | 'keyword_no_key'
    | 'keyword_fallback'
    | 'empty_catalog';
  model: string | null;
  /** 모델이 실제로 호출한 도구와 인자. 패널에 못 띄운 호출도 남는다 */
  toolCalls: { name: string; arguments: string }[];
  /** 도구 결과를 돌려주고 답변을 한 번 더 받았는지 */
  followUp: boolean;
  promptTokens: number;
  completionTokens: number;
  cacheHitTokens: number;
  catalogSize: number;
  error: string | null;
}

/** 패널 항목을 누를 때 호출된다. position 은 화면에 보인 순서, 0부터 */
export type AiChatItemClickHandler = (
  item: AiChatItem,
  position: number,
) => void;

/** 로그용: 패널의 항목 클릭 */
export interface AiChatClickLog {
  turnId: string;
  conversationId: string | null;
  turnIndex: number | null;
  anonId: string | null;
  userId: number | null;
  device: 'mobile' | 'desktop' | null;
  placement: string | null;
  pagePath: string | null;
  /** 패널 종류. 답변 아래 톡방은 room, 오공고 채용공고 링크는 job_link */
  panelType: AiChatPanel['type'] | 'room' | 'job_link';
  /** 톡방은 room:{id}, 오공고 링크는 ogonggo:{기업명}, 오공고 첫 화면은 ogonggo:site */
  itemKey: string;
  itemKind: AiChatItemKind | 'KAKAO_ROOM' | 'OGONGGO';
  itemTitle: string;
  href: string;
  /** 화면에 보인 순서, 0부터 */
  position: number;
}
