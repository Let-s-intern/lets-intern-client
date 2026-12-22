export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-canvas p-6 text-center">
      <h1 className="text-xl font-bold">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-sub">
        주소가 바뀌었거나 비공개로 전환된 페이지입니다
      </p>
    </main>
  );
}
