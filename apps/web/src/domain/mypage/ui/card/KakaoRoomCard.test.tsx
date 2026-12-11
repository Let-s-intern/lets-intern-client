import { render, screen } from '@testing-library/react';

import KakaoRoomCard from './KakaoRoomCard';

describe('KakaoRoomCard', () => {
  it('쥬디방 이름과 새 창 링크를 보여 준다', () => {
    render(<KakaoRoomCard />);

    const link = screen.getByRole('link');
    expect(link).toHaveTextContent('렛츠커리어 대표 쥬디 멘토의 취준 QNA방');
    expect(link).toHaveAttribute('href', 'https://open.kakao.com/o/gMl9i82g');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
