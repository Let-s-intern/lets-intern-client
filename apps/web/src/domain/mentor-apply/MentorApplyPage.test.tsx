import { render, screen } from '@testing-library/react';

import { metadata } from '@/app/(user)/mentor-apply/page';
import MentorApplyPage from './MentorApplyPage';

describe('MentorApplyPage', () => {
  it('모집을 쉬는 동안 신청서 대신 재오픈 안내를 보인다', () => {
    render(<MentorApplyPage />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: '1월에 다시 오픈될 예정이에요',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '신청서 제출하기' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: '신청 현황 조회' }),
    ).toHaveAttribute('href', '/mentor-apply/status');
  });

  it('라우트 metadata 에 canonical 과 OG 를 둔다', () => {
    expect(metadata.alternates?.canonical).toBe('/mentor-apply');
    expect(metadata.openGraph?.url).toBe('/mentor-apply');
    expect(metadata.description).toBe(
      '취업준비생과 함께할 현직자 멘토를 모집합니다.',
    );
  });
});
