import { render, screen } from '@testing-library/react';

import BannerSection from './BannerSection';

describe('BannerSection', () => {
  it('등록된 배너가 없으면 기본 배너와 파란 띠를 보여준다', () => {
    const { container } = render(<BannerSection banner={null} />);
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      '/mentoring-event',
    );
    expect(container.querySelector('section')).toHaveClass('bg-[#205FFF]');
  });

  it('등록된 배너가 있으면 그 링크와 이미지를 띠 없이 보여준다', () => {
    const base = 'https://letsintern-bucket.s3.ap-northeast-2.amazonaws.com';
    const { container } = render(
      <BannerSection
        banner={{
          title: '크리스마스',
          landingUrl: 'https://l.letscareer.co.kr/K9dNW',
          pcImgUrl: `${base}/pc.png`,
          mobileImgUrl: `${base}/mobile.png`,
        }}
      />,
    );
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      'https://l.letscareer.co.kr/K9dNW',
    );
    expect(container.querySelector('source')?.srcset).toContain('pc.png');
    expect(screen.getByAltText('크리스마스').getAttribute('src')).toContain(
      'mobile.png',
    );
    expect(container.querySelector('section')).not.toHaveClass('bg-[#205FFF]');
  });
});
