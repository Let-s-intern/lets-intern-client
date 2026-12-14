import { render, screen } from '@testing-library/react';
import AllInOnePassLanding from './AllInOnePassLanding';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: '1' }),
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

let mockLandingDescription: string | null = null;
// 실제 모듈은 axios 를 거쳐 import.meta 를 읽어 jest 에서 못 불러온다
jest.mock('@/domain/all-in-one-pass/api/landing', () => ({
  useGetAllInOnePassLanding: () => ({
    isLoading: false,
    data: {
      id: 1,
      title: '대학생 인턴 패스',
      introduction: null,
      landingDescription: mockLandingDescription,
      thumbnail: null,
      beginning: null,
      deadline: null,
      periodDays: 30,
      plans: [],
      faqs: [{ id: 1, question: '환불되나요?', answer: '네', category: null }],
    },
  }),
}));
jest.mock('@/domain/all-in-one-pass/api/purchase', () => ({
  useGetMembershipApplicationForm: () => ({
    data: undefined,
    refetch: jest.fn(),
  }),
}));
jest.mock('@/store/useAuthStore', () => ({
  __esModule: true,
  default: () => ({ isLoggedIn: false }),
}));
jest.mock('@/common/lexical/LexicalContent', () => ({
  __esModule: true,
  default: () => '자유 템플릿 본문',
}));

// 하드코딩 섹션은 이름만 그린다
jest.mock('./HeroSection', () => ({ __esModule: true, default: () => 'HERO' }));
jest.mock('./LandingNav', () => ({ __esModule: true, default: () => 'NAV' }));
jest.mock('./IntroSection', () => ({
  __esModule: true,
  default: () => 'INTRO',
}));
jest.mock('./BenefitSummarySection', () => ({
  __esModule: true,
  default: () => 'BENEFIT_SUMMARY',
}));
jest.mock('./BenefitDetailSection', () => ({
  __esModule: true,
  default: () => 'BENEFIT_DETAIL',
}));
jest.mock('./ReviewsSection', () => ({
  __esModule: true,
  default: () => 'REVIEWS',
}));
jest.mock('./LandingLexicalSection', () => ({
  __esModule: true,
  default: () => 'REVIEW_LEXICAL',
}));
jest.mock('./PriceSection', () => ({
  __esModule: true,
  default: () => 'PRICE',
}));
jest.mock('./FinalCtaSection', () => ({
  __esModule: true,
  default: () => 'FINAL_CTA',
}));
jest.mock('./LandingApplyBar', () => ({
  __esModule: true,
  default: () => 'APPLY_BAR',
}));
jest.mock('@/domain/all-in-one-pass/ui/MembershipPlanBottomSheet', () => ({
  __esModule: true,
  default: () => 'PLAN_SHEET',
}));

const FREE_CONTENT = JSON.stringify({
  root: { type: 'root', children: [], version: 1 },
});

// 히어로·최종 CTA 를 뺀 하드코딩 섹션 (둘은 자유 템플릿에서도 항상 보인다)
const HARDCODED = [
  'NAV',
  'INTRO',
  'BENEFIT_SUMMARY',
  'BENEFIT_DETAIL',
  'REVIEWS',
  'REVIEW_LEXICAL',
  'PRICE',
];

const renderLanding = (
  landing: Record<string, unknown> | null,
  showLegacySections: boolean,
) => {
  mockLandingDescription = landing ? JSON.stringify(landing) : null;
  return render(
    <AllInOnePassLanding showLegacySections={showLegacySections} />,
  );
};

const textOf = (container: HTMLElement) => container.textContent ?? '';

describe('AllInOnePassLanding 자유 템플릿', () => {
  it.each([false, true])(
    '자유 템플릿이 꺼져 있으면 플래그(%s)와 무관하게 지금 섹션을 그대로 그린다',
    (showLegacySections) => {
      const { container } = renderLanding(
        { hero: { title: '헤드라인' } },
        showLegacySections,
      );

      const text = textOf(container);
      expect(text).toContain('HERO');
      HARDCODED.forEach((name) => expect(text).toContain(name));
      expect(text).toContain('FINAL_CTA');
      expect(screen.getByText('환불되나요?')).toBeInTheDocument();
      expect(text).not.toContain('자유 템플릿 본문');
    },
  );

  it('자유 템플릿이 켜지고 플래그가 꺼지면 히어로, 본문, FAQ, 최종 CTA, 신청 바만 그린다', () => {
    const { container } = renderLanding(
      { isFreeTemplate: true, freeContent: FREE_CONTENT },
      false,
    );

    const text = textOf(container);
    const order = [
      'HERO',
      '자유 템플릿 본문',
      '환불되나요?',
      'FINAL_CTA',
      'APPLY_BAR',
    ].map(
      (name) => text.indexOf(name),
    );
    order.forEach((index) => expect(index).toBeGreaterThanOrEqual(0));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(text).toContain('APPLY_BAR');
    expect(text).toContain('PLAN_SHEET');
    HARDCODED.forEach((name) => expect(text).not.toContain(name));
  });

  it('자유 템플릿이 켜지고 플래그도 켜지면 히어로, 본문, 하드코딩 섹션, FAQ, 최종 CTA 순서로 그린다', () => {
    const { container } = renderLanding(
      { isFreeTemplate: true, freeContent: FREE_CONTENT },
      true,
    );

    const text = textOf(container);
    const order = [
      'HERO',
      '자유 템플릿 본문',
      ...HARDCODED,
      '환불되나요?',
      'FINAL_CTA',
      'APPLY_BAR',
    ].map((name) => text.indexOf(name));
    order.forEach((index) => expect(index).toBeGreaterThanOrEqual(0));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });
});
