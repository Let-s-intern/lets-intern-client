/** 라이브 피드백 입장 리드타임 — 시작 20분 전부터 입장 가능. */
export const LIVE_ENTER_LEAD_MS = 20 * 60 * 1000;

/** 종료 후 재입장 허용 시간 — 종료 30분 뒤까지. 1대1 세션과 같은 값이다. */
export const LIVE_ENTER_GRACE_AFTER_END_MS = 30 * 60 * 1000;
