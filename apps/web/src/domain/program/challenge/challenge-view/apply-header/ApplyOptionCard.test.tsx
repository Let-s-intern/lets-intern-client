/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';

import ApplyOptionCard, { StartDateOption } from './ApplyOptionCard';

const makeOptions = (count: number, selectedIndex: number) =>
  Array.from({ length: count }, (_, i): StartDateOption => ({
    key: `start-${i}`,
    startDate: `2027-01-${String(i + 4).padStart(2, '0')}`,
    endDate: `2027-02-${String(i + 4).padStart(2, '0')}`,
    deadline: null,
    tag: null,
    selected: i === selectedIndex,
    href: `/program/challenge/${i}`,
  }));

const renderCard = (options: StartDateOption[]) =>
  render(
    <ApplyOptionCard
      showModeSelect={false}
      mode="LIVE"
      onChangeMode={() => {}}
      targetOptions={[]}
      startDateOptions={options}
    />,
  );

const getCards = () =>
  screen
    .getAllByText(/종료$/)
    .map((end) => end.closest('a, button') as HTMLElement);

describe('ApplyOptionCard 챌린지 시작일', () => {
  it('카드 여러 건을 고정 너비로 한 줄 가로 스크롤 컨테이너에 그린다', () => {
    renderCard(makeOptions(5, 0));

    const cards = getCards();
    expect(cards).toHaveLength(5);

    const row = cards[0].parentElement as HTMLElement;
    cards.forEach((card) => expect(card.parentElement).toBe(row));
    expect(row).toHaveClass('flex', 'overflow-x-auto', 'snap-x');
    expect(row).not.toHaveClass('grid', 'flex-col', 'flex-wrap');

    cards.forEach((card) => {
      expect(card).toHaveClass('w-[220px]', 'flex-none', 'snap-start');
      expect(card).not.toHaveClass('flex-1');
    });
  });

  describe('처음 그릴 때 선택된 카드로 가로 스크롤', () => {
    // 카드 220px + 간격 10px, 줄 너비 500px 로 레이아웃을 흉내 낸다
    const CARD_WIDTH = 220;
    const CARD_STEP = 230;
    const ROW_WIDTH = 500;
    const scrollLefts = new WeakMap<HTMLElement, number>();
    const originals = (
      ['offsetLeft', 'offsetWidth', 'clientWidth', 'scrollLeft'] as const
    ).map(
      (key) =>
        [
          key,
          Object.getOwnPropertyDescriptor(HTMLElement.prototype, key),
        ] as const,
    );

    beforeAll(() => {
      const isCard = (el: HTMLElement) => /^(A|BUTTON)$/.test(el.tagName);
      const indexInRow = (el: HTMLElement) =>
        Array.from(el.parentElement?.children ?? []).indexOf(el);
      Object.defineProperties(HTMLElement.prototype, {
        offsetLeft: {
          configurable: true,
          get(this: HTMLElement) {
            return isCard(this) ? indexInRow(this) * CARD_STEP : 0;
          },
        },
        offsetWidth: {
          configurable: true,
          get(this: HTMLElement) {
            return isCard(this) ? CARD_WIDTH : ROW_WIDTH;
          },
        },
        clientWidth: {
          configurable: true,
          get: () => ROW_WIDTH,
        },
        scrollLeft: {
          configurable: true,
          get(this: HTMLElement) {
            return scrollLefts.get(this) ?? 0;
          },
          set(this: HTMLElement, value: number) {
            scrollLefts.set(this, value);
          },
        },
      });
    });

    afterAll(() => {
      originals.forEach(([key, descriptor]) => {
        if (descriptor) {
          Object.defineProperty(HTMLElement.prototype, key, descriptor);
        } else {
          delete (HTMLElement.prototype as unknown as Record<string, unknown>)[
            key
          ];
        }
      });
    });

    const getRow = () => getCards()[0].parentElement as HTMLElement;

    it('선택된 카드가 줄 밖에 있으면 그 카드 위치로 scrollLeft 를 옮긴다', () => {
      const originalScrollIntoView = Element.prototype.scrollIntoView;
      const scrollIntoView = jest.fn();
      Element.prototype.scrollIntoView = scrollIntoView;

      renderCard(makeOptions(5, 3));

      expect(getRow().scrollLeft).toBe(3 * CARD_STEP);
      expect(scrollIntoView).not.toHaveBeenCalled();
      Element.prototype.scrollIntoView = originalScrollIntoView;
    });

    it('선택된 카드가 이미 보이면 스크롤하지 않는다', () => {
      renderCard(makeOptions(5, 1));

      expect(getRow().scrollLeft).toBe(0);
    });

    it('선택된 카드가 없으면 스크롤하지 않는다', () => {
      renderCard(makeOptions(5, -1));

      expect(getRow().scrollLeft).toBe(0);
    });
  });
});

describe('ApplyOptionCard 참여 대상', () => {
  const renderTargets = (onSelect?: () => void) =>
    render(
      <ApplyOptionCard
        showModeSelect
        mode="TEMPLATE"
        onChangeMode={() => {}}
        targetOptions={[
          { key: 'a', label: '대학생·무경력자 Ver.', selected: true, href: '' },
          {
            key: 'b',
            label: '인턴·실무 경험자 Ver.',
            selected: false,
            href: '/program/challenge/1?version=2',
            onSelect,
          },
        ]}
        startDateOptions={[]}
      />,
    );

  it('가이드북 모드에서 챌린지 버전은 고를 수 없다', () => {
    renderTargets();

    expect(
      screen.getByText('인턴·실무 경험자 Ver.').closest('button'),
    ).toBeDisabled();
  });

  it('가이드북 모드에서도 가이드북 버전은 누르면 선택만 바꾼다', () => {
    const onSelect = jest.fn();
    renderTargets(onSelect);

    const button = screen.getByText('인턴·실무 경험자 Ver.').closest('button');
    expect(button).toBeEnabled();
    fireEvent.click(button as HTMLElement);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
