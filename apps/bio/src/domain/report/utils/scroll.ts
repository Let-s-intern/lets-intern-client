/** 페이지를 어디까지 봤는지 나누는 구간(%). 0 은 측정을 시작한 방문이다. */
export const SCROLL_STEPS = [0, 25, 50, 75, 100] as const;

export function isScrollStep(item?: string): boolean {
  return SCROLL_STEPS.some((step) => String(step) === item);
}

/** 화면 아래쪽 끝이 페이지의 몇 % 에 닿았는지. 소수점 배율 때문에 끝에서 2px 은 봐준다. */
export function scrollDepth(
  top: number,
  viewport: number,
  height: number,
): number {
  if (height <= 0) return 0;
  return Math.min(100, Math.floor(((top + viewport + 2) / height) * 100));
}
