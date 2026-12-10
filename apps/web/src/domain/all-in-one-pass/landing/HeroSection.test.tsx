import { render, screen } from '@testing-library/react';
import HeroSection from './HeroSection';

jest.mock('./LandingCountdown', () => ({
  __esModule: true,
  default: () => null,
}));

const renderHero = (onScrollToBenefit?: () => void) =>
  render(
    <HeroSection
      passTitle="대학생 인턴 패스"
      hero={{ title: '', description: '', recruitFootnote: '' }}
      periodDays={30}
      deadline={null}
      ctaText="지금 시작하기"
      ctaDisabled={false}
      onStart={jest.fn()}
      onScrollToBenefit={onScrollToBenefit}
    />,
  );

describe('HeroSection', () => {
  it('헤드라인이 비어 있으면 패스 정보로 기본 문구를 채운다', () => {
    renderHero(jest.fn());

    expect(
      screen.getByText('대학생 인턴 패스 30일 간의 혜택'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('구매 시점부터 30일 이용 가능'),
    ).toBeInTheDocument();
  });

  it('혜택 스크롤 핸들러가 있으면 혜택 먼저 보기 버튼을 그린다', () => {
    renderHero(jest.fn());

    expect(
      screen.getByRole('button', { name: '혜택 먼저 보기' }),
    ).toBeInTheDocument();
  });

  it('혜택 스크롤 핸들러가 없으면 혜택 먼저 보기 버튼을 숨긴다', () => {
    renderHero();

    expect(
      screen.queryByRole('button', { name: '혜택 먼저 보기' }),
    ).not.toBeInTheDocument();
  });
});
