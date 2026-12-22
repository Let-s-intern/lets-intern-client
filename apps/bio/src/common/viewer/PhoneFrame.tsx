import clsx from 'clsx';

const KEYS = [
  '-left-[2px] top-[17%] h-[26px] rounded-l-[2px]',
  '-left-[2px] top-[23.5%] h-[50px] rounded-l-[2px]',
  '-left-[2px] top-[31.5%] h-[50px] rounded-l-[2px]',
  '-right-[2px] top-[26%] h-[78px] rounded-r-[2px]',
];

/**
 * 편집기 미리보기의 휴대폰 모양 틀. 크기는 className 으로 정하고,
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
        'relative rounded-[58px] bg-[linear-gradient(135deg,#F1F2F5,#A3A7B1_22%,#DDDFE5_48%,#8D919B_76%,#E4E6EB)] p-[2px] shadow-[0_1px_2px_rgb(20_30_60/20%),0_28px_56px_-16px_rgb(20_28_70/38%)]',
        className,
      )}
    >
      {KEYS.map((position) => (
        <span
          key={position}
          aria-hidden
          className={clsx('absolute w-[2px] bg-[#8D919B]', position)}
        />
      ))}
      <div className="size-full rounded-[56px] bg-[#08090B] p-[9px]">
        {/* transform 이 있어야 안쪽의 fixed 요소가 틀 안에 머문다 */}
        <div className="relative size-full overflow-hidden rounded-[47px] bg-white [transform:translateZ(0)]">
          {children}
          <span
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[11px] z-40 h-[26px] w-[88px] -translate-x-1/2 rounded-full bg-[#08090B]"
          />
        </div>
      </div>
    </div>
  );
}
