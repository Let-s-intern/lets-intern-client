import clsx from 'clsx';

const KEYS = [
  '-left-[2px] top-[17%] h-[26px] rounded-l-[2px]',
  '-left-[2px] top-[23.5%] h-[50px] rounded-l-[2px]',
  '-left-[2px] top-[31.5%] h-[50px] rounded-l-[2px]',
  '-right-[2px] top-[26%] h-[78px] rounded-r-[2px]',
];

/**
 * 휴대폰 모양 틀. 편집기 미리보기와 데스크톱 공개 페이지가 함께 쓴다.
 * 좁은 화면에서는 틀 없이 내용만 남는다. 크기는 className 으로 정하고,
 * 화면은 틀보다 위아래, 좌우로 22px 작다.
 */
export function PhoneFrame({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={clsx(
        'relative sm:rounded-[58px] sm:bg-[linear-gradient(135deg,#F1F2F5,#A3A7B1_22%,#DDDFE5_48%,#8D919B_76%,#E4E6EB)] sm:p-[2px] sm:shadow-[0_1px_2px_rgb(20_30_60/20%),0_28px_56px_-16px_rgb(20_28_70/38%)]',
        className,
      )}
    >
      {KEYS.map((position) => (
        <span
          key={position}
          aria-hidden
          className={clsx(
            'absolute hidden w-[2px] bg-[#8D919B] sm:block',
            position,
          )}
        />
      ))}
      <div className="sm:size-full sm:rounded-[56px] sm:bg-[#08090B] sm:p-[9px]">
        {/* transform 이 있어야 안쪽의 fixed 요소가 틀 안에 머문다 */}
        <div className="relative sm:size-full sm:overflow-hidden sm:rounded-[47px] sm:bg-white sm:[transform:translateZ(0)]">
          {children}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[11px] z-40 hidden h-[26px] w-[88px] -translate-x-1/2 rounded-full bg-[#08090B] sm:block"
          />
        </div>
      </div>
    </div>
  );
}
