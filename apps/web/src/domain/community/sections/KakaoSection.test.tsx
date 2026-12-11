import { render, screen } from '@testing-library/react';

import KakaoSection from './KakaoSection';

// jsdom 에는 IntersectionObserver 가 없다 — motion 의 whileInView 용 폴리필
beforeAll(() => {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
});

describe('KakaoSection', () => {
  it('QNA 카드 3장을 보여 준다', () => {
    render(<KakaoSection />);

    expect(screen.getAllByRole('link', { name: '참여하기' })).toHaveLength(3);
    expect(
      screen.getByText('렛츠커리어 대표 쥬디 멘토의 취준 QNA방'),
    ).toBeInTheDocument();
    expect(screen.getByText('레오 멘토의 하드스킬 QNA방')).toBeInTheDocument();
    expect(screen.getByText('무료 세미나 톡방')).toBeInTheDocument();
  });

  it('오공고 직무 카드 5장을 보여 준다', () => {
    render(<KakaoSection />);

    expect(screen.getAllByRole('link', { name: '참여하기 →' })).toHaveLength(5);
    for (const name of ['기획', 'HR', '세일즈', '마케팅', '대기업 공채']) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(
      screen
        .getAllByRole('link', { name: '참여하기 →' })
        .map((link) => link.getAttribute('href')),
    ).toContain('https://open.kakao.com/o/g4kpwxKi');
  });
});
