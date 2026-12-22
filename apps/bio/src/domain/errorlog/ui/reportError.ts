let sent = 0;

/** 브라우저 오류를 서버에 남긴다. 한 화면에서 반복되는 오류가 쏟아지지 않게 다섯 번까지만 보낸다. */
export function reportError(error: unknown) {
  if (sent >= 5) return;
  sent += 1;
  const { message, stack } =
    error instanceof Error ? error : new Error(String(error));
  fetch('/api/errors', {
    method: 'POST',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      path: location.pathname,
      message: message.slice(0, 500),
      stack: (stack ?? '').slice(0, 4000),
    }),
  }).catch(() => {});
}
