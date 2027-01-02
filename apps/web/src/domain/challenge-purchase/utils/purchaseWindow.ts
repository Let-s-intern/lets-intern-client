import useProgramStore from '@/store/useProgramStore';
import { useSyncExternalStore } from 'react';

// 인적성 플랫폼 등 외부 서비스가 팝업으로 여는 챌린지 구매 창(LC-3800).
// 결제 단계는 기존 화면(/payment-input, /payment, /order/*)을 그대로 쓰므로, 구매 창에서 왔다는 표시를
// 그 창에만 남는 sessionStorage 에 둔다. 토스에 다녀와도 같은 창이면 남아 있다.
const STORAGE_KEY = 'challengePurchaseWindow';

export const REDIRECT_URI_PARAM = 'redirect_uri';

export interface PurchaseWindow {
  productCode: string;
  /** 구매가 끝나면 돌아갈 SSO 콜백. 서버가 허용 주소인지 확인한다 */
  redirectUri: string;
  challengeId: number;
}

export const isProductCode = (value: string) =>
  /^[a-z0-9_-]{1,50}$/i.test(value);

export const buildPurchaseEntryPath = (
  productCode: string,
  redirectUri: string | null,
) => {
  const path = `/purchase/challenge/${productCode}`;
  if (!redirectUri) return path;
  return `${path}?${new URLSearchParams({ [REDIRECT_URI_PARAM]: redirectUri })}`;
};

const readRaw = () => {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const parse = (raw: string | null): PurchaseWindow | null => {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<PurchaseWindow> | null;
    return typeof value?.productCode === 'string' &&
      isProductCode(value.productCode) &&
      typeof value.redirectUri === 'string' &&
      typeof value.challengeId === 'number'
      ? (value as PurchaseWindow)
      : null;
  } catch {
    return null;
  }
};

export const savePurchaseWindow = (value: PurchaseWindow) => {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
};

/** 결제 중인 프로그램이 구매 창에서 고른 챌린지일 때만 구매 창으로 본다. 같은 탭의 일반 결제와 섞이지 않는다 */
const matchProgram = (
  value: PurchaseWindow | null,
  program: { programType: string | null; programId: number | null },
) =>
  value &&
  program.programType === 'challenge' &&
  program.programId === value.challengeId
    ? value
    : null;

export const readPurchaseWindow = () =>
  matchProgram(parse(readRaw()), useProgramStore.getState().data);

const subscribe = () => () => {};

/** 서버 렌더와 첫 렌더에서는 null 이다 */
export const usePurchaseWindow = (): PurchaseWindow | null => {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const { data } = useProgramStore();
  return matchProgram(parse(raw), data);
};
