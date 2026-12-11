/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';

import DetailGallery from './DetailGallery';

let mockReviews: unknown;

jest.mock('@/api/program-category/programCategory', () => ({
  useLandingReviewsQuery: () => ({ data: mockReviews }),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  default: ({ fill: _fill, ...props }: Record<string, unknown>) => (
    <img {...(props as React.ImgHTMLAttributes<HTMLImageElement>)} />
  ),
}));

const REVIEWS = {
  totalCount: 260,
  reviewList: [
    {
      reviewId: 1,
      name: '홍길동',
      itemList: [{ questionType: 'GOOD_POINT', answer: '좋았어요' }],
    },
  ],
};

const renderGallery = (extraImages?: string[]) =>
  render(
    <DetailGallery
      main={<div>대표</div>}
      challengeType="ETC"
      extraImages={extraImages}
    />,
  );

const thumbs = () =>
  screen.queryAllByRole('button', { name: /번째 이미지 보기/ });

describe('DetailGallery 추가 이미지', () => {
  beforeEach(() => {
    mockReviews = REVIEWS;
  });

  it('추가 이미지가 없으면 대표·후기 두 장이다', () => {
    renderGallery();

    expect(thumbs()).toHaveLength(2);
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('대표, 추가 이미지, 후기 카드 순으로 놓는다', () => {
    renderGallery(['a.png', 'b.png']);

    expect(thumbs()).toHaveLength(4);
    fireEvent.click(thumbs()[1]);
    expect(screen.getByText('2 / 4')).toBeInTheDocument();
    expect(
      screen
        .getAllByAltText('상세 이미지 1')
        .map((img) => img.getAttribute('src')),
    ).toContain('a.png');

    fireEvent.click(thumbs()[3]);
    expect(screen.getByText('수강생들의 솔직 후기')).toBeInTheDocument();
  });

  it('추가 이미지는 8장까지만 쓴다', () => {
    renderGallery(Array.from({ length: 10 }, (_, i) => `${i}.png`));

    expect(thumbs()).toHaveLength(10);
    expect(screen.getByText('1 / 10')).toBeInTheDocument();
  });

  it('후기가 없어도 추가 이미지가 있으면 넘겨 볼 수 있다', () => {
    mockReviews = { totalCount: 0, reviewList: [] };
    renderGallery(['a.png']);

    expect(thumbs()).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: '다음 이미지' }),
    ).toBeInTheDocument();
  });

  it('후기도 추가 이미지도 없으면 대표 한 장만 둔다', () => {
    mockReviews = { totalCount: 0, reviewList: [] };
    renderGallery([]);

    expect(thumbs()).toHaveLength(0);
    expect(screen.queryByRole('button', { name: '다음 이미지' })).toBeNull();
  });
});
