/** 서버 에러(`ApiError`)를 알림 문구로. 코드가 있으면 괄호로 붙인다. */
export const errorMessage = (error: unknown): string => {
  const apiError = error as { code?: string; message?: string } | null;
  if (!apiError?.message) return '문제가 발생했습니다.';
  return apiError.code
    ? `${apiError.message} (${apiError.code})`
    : apiError.message;
};
