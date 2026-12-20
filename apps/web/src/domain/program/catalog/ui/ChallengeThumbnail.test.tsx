/**
 * @jest-environment jsdom
 */
import { render } from '@testing-library/react';

import ChallengeThumbnail from './ChallengeThumbnail';

const imgSrc = (container: HTMLElement) =>
  container.querySelector('img')?.getAttribute('src');

describe('ChallengeThumbnail', () => {
  it('어드민에서 올린 썸네일이 있으면 기본 썸네일 대신 그것을 쓰고 제목을 얹지 않는다', () => {
    const { container } = render(
      <ChallengeThumbnail
        challengeType="PORTFOLIO"
        title="포트폴리오 챌린지 58기"
        displayTitle="포트폴리오 챌린지"
        uploadedSrc="https://cdn.example.com/uploaded.png"
      />,
    );
    expect(imgSrc(container)).toBe('https://cdn.example.com/uploaded.png');
    expect(container.textContent).toBe('');
  });

  it('올린 썸네일이 없으면 유형별 기본 썸네일을 쓴다', () => {
    const { container } = render(
      <ChallengeThumbnail
        challengeType="EXPERIENCE_SUMMARY"
        title="경험정리 챌린지 30기"
        displayTitle="경험정리 챌린지"
      />,
    );
    expect(imgSrc(container)).toBe(
      '/images/challenge-default-thumbnail/experience-summary.png',
    );
  });
});
