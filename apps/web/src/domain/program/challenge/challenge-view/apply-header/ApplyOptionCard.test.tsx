/**
 * @jest-environment jsdom
 */
import { render, screen } from '@testing-library/react';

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
});
