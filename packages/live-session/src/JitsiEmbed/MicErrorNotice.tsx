/**
 * 마이크를 못 잡았을 때 회의 화면 위에 띄우는 안내.
 *
 * 12/12·12/21 소리 CS 는 멘티 기기가 마이크 없이 입장한 것이었는데, 화면에 아무 안내가 없어
 * 본인도 몰랐다. Jitsi 의 `micError` type(예: `gum.permission_denied`)으로 원인을 나눠 알려 준다.
 */
export function getMicErrorMessage(type: string | null | undefined): {
  title: string;
  description: string;
} {
  const t = (type ?? '').toLowerCase();
  if (t.includes('permission')) {
    return {
      title: '마이크 권한이 꺼져 있어요',
      description:
        '주소창 왼쪽의 사이트 설정에서 마이크를 허용한 뒤 다시 입장해 주세요. 그래도 안 되면 컴퓨터 설정의 개인정보 보호에서 브라우저의 마이크 접근을 켜 주세요.',
    };
  }
  if (t.includes('not_found') || t.includes('notfound')) {
    return {
      title: '마이크를 찾을 수 없어요',
      description:
        '마이크나 이어폰이 연결돼 있는지 확인한 뒤 다시 입장해 주세요.',
    };
  }
  return {
    title: '마이크를 사용할 수 없어요',
    description:
      '다른 프로그램(줌, 팀즈 등)이 마이크를 쓰고 있다면 종료한 뒤 다시 입장해 주세요.',
  };
}

export function MicErrorNotice({
  type,
  onClose,
}: {
  type: string | null;
  onClose: () => void;
}) {
  const { title, description } = getMicErrorMessage(type);
  return (
    <div
      role="alert"
      className="absolute left-1/2 top-16 z-20 w-[min(420px,calc(100%-1.5rem))] -translate-x-1/2 rounded-xl bg-white p-4 shadow-2xl"
    >
      <p className="text-sm font-semibold text-neutral-900">{title}</p>
      <p className="mt-1 text-xs leading-5 text-neutral-600">{description}</p>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-neutral-100 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-200"
        >
          확인
        </button>
      </div>
    </div>
  );
}
