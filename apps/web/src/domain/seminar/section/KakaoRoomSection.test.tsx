import { render, screen } from '@testing-library/react';

import KakaoRoomSection from './KakaoRoomSection';

describe('KakaoRoomSection', () => {
  it('무료 세미나 톡방 링크를 보여 준다', () => {
    render(<KakaoRoomSection />);

    expect(screen.getByText('무료 세미나 톡방')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: '톡방 들어가기' });
    expect(link).toHaveAttribute('href', 'https://open.kakao.com/o/guaBczKh');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
