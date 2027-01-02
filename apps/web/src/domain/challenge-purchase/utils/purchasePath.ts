// 구매 창 첫 화면의 주소. 서버 컴포넌트에서도 쓰므로 훅이 든 purchaseWindow 와 나눠 둔다.
export const REDIRECT_URI_PARAM = 'redirect_uri';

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
