import clsx from 'clsx';

/** 디자인 탭의 흰 카드. */
export function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[10px] bg-white px-[26px] pb-7 pt-5">
      <h2 className="mb-4 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Group({
  title,
  line,
  children,
}: {
  title: string;
  /** 위쪽 구분선 */
  line?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={clsx(
        'mt-6',
        line && '-mx-[26px] border-t border-[#ECECF0] px-[26px] pt-6',
      )}
    >
      <h3 className="mb-2.5 text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export function Tile({
  active,
  label,
  onClick,
  className,
  style,
  children,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={label}
      title={label}
      onClick={onClick}
      style={style}
      className={clsx(
        className,
        'flex h-[66px] min-w-0 flex-1 items-center justify-center gap-2 rounded-[5px] border text-sm font-semibold',
        active ? 'border-black text-black' : 'border-line text-[#B9BAC6]',
      )}
    >
      {children}
    </button>
  );
}

export function Chips({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={clsx(
            'rounded-full border px-3.5 py-1.5 text-sm font-semibold',
            value === name
              ? 'border-[#171C2E] bg-[#171C2E] text-white'
              : 'border-line text-sub',
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
