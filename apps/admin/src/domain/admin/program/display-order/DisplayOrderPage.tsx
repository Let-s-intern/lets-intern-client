import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import Header from '@/domain/admin/ui/header/Header';
import Heading from '@/domain/admin/ui/heading/Heading';
import { twMerge } from '@/lib/twMerge';
import { DISPLAY_ORDER_TYPES, type DisplayOrderType } from './displayOrderApi';
import DisplayOrderEditor from './DisplayOrderEditor';

/** 노출 순서. 웹 프로그램 목록에서 앞에 둘 카드를 유형마다 정한다 */
const DisplayOrderPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const type =
    DISPLAY_ORDER_TYPES.find((t) => t.key === searchParams.get('type'))?.key ??
    'CHALLENGE';
  const [isDirty, setIsDirty] = useState(false);

  const changeType = (next: DisplayOrderType) => {
    if (next === type) return;
    if (
      isDirty &&
      !window.confirm('저장하지 않은 순서가 있습니다. 이동할까요?')
    ) {
      return;
    }
    setSearchParams({ type: next }, { replace: true });
  };

  return (
    <div className="mx-3 mb-40 mt-3">
      <Header>
        <Heading>노출 순서</Heading>
      </Header>
      <p className="mb-4 mt-3 text-xsmall14 text-neutral-30">
        웹 프로그램 목록에서 앞에 둘 카드의 순서를 정합니다. 고르지 않은 카드는
        그 뒤에 지금 순서대로 나오고, 모집이 마감된 카드는 늘 맨 뒤에 나옵니다.
        {type === 'CHALLENGE' ? (
          <>
            <br />
            챌린지는 구분마다 카드 한 장이라 다음 기수로 바뀌어도 순서가
            유지됩니다.
          </>
        ) : null}
      </p>

      <nav className="mb-4 flex gap-1 border-b border-neutral-80">
        {DISPLAY_ORDER_TYPES.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => changeType(key)}
            className={twMerge(
              '-mb-px border-b-2 px-4 py-2 text-xsmall14',
              type === key
                ? 'border-neutral-0 font-semibold text-neutral-0'
                : 'border-transparent text-neutral-40',
            )}
          >
            {label}
          </button>
        ))}
      </nav>

      <DisplayOrderEditor key={type} type={type} onDirtyChange={setIsDirty} />
    </div>
  );
};

export default DisplayOrderPage;
