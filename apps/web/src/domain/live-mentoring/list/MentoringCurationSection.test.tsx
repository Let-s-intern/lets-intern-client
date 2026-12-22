import { render, screen } from '@testing-library/react';

import MentoringCurationSection from './MentoringCurationSection';

// 실제 모듈은 api 패키지까지 끌고 와 jest 에서 import.meta 로 깨진다
jest.mock('@/domain/home/banner/MainCurationSection', () => ({
  getProgramUrl: ({ type, programId }: { type: string; programId?: number }) =>
    type === 'GUIDEBOOK' ? `/program/guidebook/${programId}` : '',
}));

const mockItems = jest.fn();
jest.mock('@/api/curation', () => ({
  useGetUserCuration: () => ({
    data: {
      curationList: [
        {
          curationInfo: { title: '멘토링 이벤트' },
          curationItemList: mockItems(),
        },
      ],
    },
  }),
}));

describe('MentoringCurationSection', () => {
  it('프로그램을 골라 넣은 가이드북 항목은 가이드북 상세로 보낸다', () => {
    mockItems.mockReturnValue([
      { id: 1, programType: 'GUIDEBOOK', programId: 27, title: '가이드북' },
    ]);
    render(<MentoringCurationSection />);

    expect(screen.getByRole('link', { name: /가이드북/ })).toHaveAttribute(
      'href',
      '/program/guidebook/27',
    );
  });

  it('url 을 직접 넣은 항목은 그 url 로 보낸다', () => {
    mockItems.mockReturnValue([
      {
        id: 2,
        programType: 'ETC',
        url: 'https://example.com/event',
        title: '이벤트',
      },
    ]);
    render(<MentoringCurationSection />);

    const link = screen.getByRole('link', { name: /이벤트/ });
    expect(link).toHaveAttribute('href', 'https://example.com/event');
    expect(link).toHaveAttribute('target', '_blank');
  });
});
