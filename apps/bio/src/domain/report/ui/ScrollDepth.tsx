import type { Report } from '../server/report';
import { percent } from '../utils/format';

/** 방문자가 페이지를 어디까지 내려 봤는지 구간별로 보여준다. */
export function ScrollDepth({ scroll }: { scroll: Report['scroll'] }) {
  const [base, ...steps] = scroll;
  return (
    <section className="rounded-[10px] bg-white p-4">
      <h2 className="text-base font-bold">스크롤 뎁스</h2>
      <p className="mb-4 mt-1 text-xs text-sub">
        페이지를 어디까지 내려 봤는지 보여줍니다. 측정한 방문{' '}
        {base.views.toLocaleString()}회 기준
      </p>
      {base.views ? (
        <ul className="flex flex-col gap-3 text-sm">
          {steps.map(({ depth, views }) => {
            const share = percent(views, base.views);
            return (
              <li key={depth} className="flex items-center gap-3">
                <span className="w-[76px] shrink-0">
                  {depth === 100 ? '끝까지' : `${depth}% 지점`}
                </span>
                <span className="h-3 flex-1 overflow-hidden rounded-full bg-[#ECECF0]">
                  <span
                    className="block h-full rounded-full bg-accent"
                    style={{ width: `${share}%` }}
                  />
                </span>
                <span className="w-[104px] shrink-0 text-right">
                  <b>{share}%</b>{' '}
                  <span className="text-sub">{views.toLocaleString()}회</span>
                </span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="py-4 text-center text-sm text-sub">
          아직 측정한 방문이 없습니다
        </p>
      )}
    </section>
  );
}
