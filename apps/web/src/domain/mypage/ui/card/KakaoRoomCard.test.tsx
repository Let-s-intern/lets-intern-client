import { render, screen } from '@testing-library/react';

import KakaoRoomCard from './KakaoRoomCard';

describe('KakaoRoomCard', () => {
  it('무료 세미나 톡방 이름과 새 창 링크를 보여 준다', () => {
    render(<KakaoRoomCard />);

    const link = screen.getByRole('link');
    expect(link).toHaveTextContent('무료 세미나 톡방');
    expect(link).toHaveAttribute('href', 'https://open.kakao.com/o/guaBczKh');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
