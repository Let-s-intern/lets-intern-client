/** 모집을 쉬는 동안 신청·문의 버튼 자리에 두는, 눌리지 않는 안내 버튼 */
export default function ReopenNotice({ className }: { className: string }) {
  return (
    <button
      type="button"
      disabled
      className={`cursor-not-allowed whitespace-nowrap bg-[#cfcfcf] text-center text-[#4c4f56] ${className}`}
    >
      1월에 다시 오픈될 예정이에요
    </button>
  );
}
