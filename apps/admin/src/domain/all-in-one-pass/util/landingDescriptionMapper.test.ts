import { describe, expect, it } from 'vitest';

import { PassFormInput } from '@/domain/all-in-one-pass/types';
import {
  createEmptyLandingConfig,
  serializeLandingDescription,
  toLandingConfig,
} from './landingDescriptionMapper';

const FREE_CONTENT = JSON.stringify({
  root: { type: 'root', children: [], version: 1 },
});

const createInput = (landing: PassFormInput['landing']): PassFormInput => ({
  title: '',
  shortDescription: '',
  purchaseStartDate: null,
  purchaseEndDate: null,
  passDays: null,
  thumbnailUrl: null,
  plans: [],
  calendarEvents: [],
  externalLinks: [],
  extensionOptions: [],
  landing,
  faqList: [],
  mentoringCouponAutoIssue: true,
});

describe('landingDescription 자유 템플릿 필드', () => {
  it('필드가 없던 기존 JSON 은 자유 템플릿 꺼짐, 빈 본문으로 읽는다', () => {
    const config = toLandingConfig(
      JSON.stringify({ hero: { title: '기존 패스' } }),
    );

    expect(config.isFreeTemplate).toBe(false);
    expect(config.freeContent).toBe('');
    expect(config.hero.title).toBe('기존 패스');
  });

  it('빈 값이면 자유 템플릿 꺼짐, 빈 본문이다', () => {
    const config = toLandingConfig(null);

    expect(config.isFreeTemplate).toBe(false);
    expect(config.freeContent).toBe('');
  });

  it('직렬화 후 다시 읽어도 자유 템플릿 값과 기존 값이 그대로다', () => {
    const landing = {
      ...createEmptyLandingConfig(),
      isFreeTemplate: true,
      freeContent: FREE_CONTENT,
      hero: { title: '헤드라인', description: '설명', recruitFootnote: '' },
    };

    const config = toLandingConfig(
      serializeLandingDescription(createInput(landing)),
    );

    expect(config.isFreeTemplate).toBe(true);
    expect(config.freeContent).toBe(FREE_CONTENT);
    expect(config.hero).toEqual(landing.hero);
  });
});
