'use client';

// 올인원패스 랜딩. [id]=membershipId. 구매 → 플랜 바텀시트. 섹션은 landing/ 에서 조립.
// 최신 패스가 아니면 라우트(page.tsx)가 먼저 리다이렉트한다.

import LoadingContainer from '@/common/loading/LoadingContainer';
import { useGetAllInOnePassLanding } from '@/domain/all-in-one-pass/api/landing';
import { useGetMembershipApplicationForm } from '@/domain/all-in-one-pass/api/purchase';
import BenefitDetailSection from '@/domain/all-in-one-pass/landing/BenefitDetailSection';
import BenefitSummarySection from '@/domain/all-in-one-pass/landing/BenefitSummarySection';
import FaqSection from '@/domain/all-in-one-pass/landing/FaqSection';
import FinalCtaSection from '@/domain/all-in-one-pass/landing/FinalCtaSection';
import FreeTemplateSection from '@/domain/all-in-one-pass/landing/FreeTemplateSection';
import HeroSection from '@/domain/all-in-one-pass/landing/HeroSection';
import IntroSection from '@/domain/all-in-one-pass/landing/IntroSection';
import LandingApplyBar from '@/domain/all-in-one-pass/landing/LandingApplyBar';
import LandingLexicalSection from '@/domain/all-in-one-pass/landing/LandingLexicalSection';
import LandingNav from '@/domain/all-in-one-pass/landing/LandingNav';
import PriceSection from '@/domain/all-in-one-pass/landing/PriceSection';
import ReviewsSection from '@/domain/all-in-one-pass/landing/ReviewsSection';
import { parseLandingDescription } from '@/domain/all-in-one-pass/landing/landingContent';
import { useCtaState } from '@/domain/all-in-one-pass/landing/useCtaState';
import MembershipPlanBottomSheet from '@/domain/all-in-one-pass/ui/MembershipPlanBottomSheet';
import useAuthStore from '@/store/useAuthStore';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

interface Props {
  /** 자유 템플릿 패스에서 하드코딩 섹션 노출 (Vercel 플래그, 서버에서 평가) */
  showLegacySections: boolean;
}

export default function AllInOnePassLanding({ showLegacySections }: Props) {
  const params = useParams<{ id: string }>();
  const membershipId = Number(params.id);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { data: pass, isLoading } = useGetAllInOnePassLanding(membershipId);
  const { data: applicationForm, refetch } =
    useGetMembershipApplicationForm(membershipId);
  const { isLoggedIn } = useAuthStore();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (isLoggedIn) refetch();
  }, [isLoggedIn, refetch]);

  const landing = useMemo(
    () => parseLandingDescription(pass?.landingDescription),
    [pass?.landingDescription],
  );

  const handleBuyClick = () => {
    if (!isLoggedIn) {
      const path = window.location.pathname;
      const search = searchParams.toString();
      const redirect = search ? `${path}?${search}` : path;
      router.push(`/login?redirect=${encodeURIComponent(redirect)}`);
      return;
    }
    setSheetOpen(true);
  };

  const scrollToBenefit = () =>
    document.getElementById('benefit')?.scrollIntoView({ behavior: 'smooth' });

  const { ctaText, barCtaText, ctaDisabled } = useCtaState(
    applicationForm,
    landing.displayDeadline,
  );

  if (isLoading || !pass) {
    return <LoadingContainer />;
  }

  const vodOptionOnSale = applicationForm?.vodPassProduct != null;

  // 노출용 종료일이 있으면 카운트다운·마감도 그 값 기준(없으면 실제 판매 deadline).
  const effectiveDeadline = landing.displayDeadline ?? pass.deadline;

  // 자유 템플릿 패스는 히어로 외 하드코딩 섹션을 플래그가 켜졌을 때만 보여 준다
  const showHardcodedSections = !landing.isFreeTemplate || showLegacySections;

  return (
    <main>
      {/* 히어로는 패스 정보(패스명·기간·마감)로 채워지므로 자유 템플릿에서도 맨 위에 둔다 */}
      <HeroSection
        passTitle={pass.title}
        hero={landing.hero}
        periodDays={pass.periodDays}
        deadline={effectiveDeadline}
        ctaText={ctaText}
        ctaDisabled={ctaDisabled}
        onStart={handleBuyClick}
        onScrollToBenefit={showHardcodedSections ? scrollToBenefit : undefined}
      />
      {landing.isFreeTemplate && (
        <FreeTemplateSection content={landing.freeContent} />
      )}
      {showHardcodedSections && (
        <>
          <LandingNav isReady={!isLoading} />

          <IntroSection introLexical={landing.lexical.introSection} />
          <BenefitSummarySection
            passTitle={pass.title}
            periodDays={pass.periodDays}
            benefitsSummary={landing.benefitsSummary}
            vodCount={landing.vodCount}
            vodOptionOnSale={vodOptionOnSale}
            onBenefitClick={scrollToBenefit}
          />
          <BenefitDetailSection
            passTitle={pass.title}
            plans={pass.plans}
            vods={landing.vods}
            vodCount={landing.vodCount}
            playbookLexical={landing.lexical.playbookSection}
            benefitLexical={landing.lexical.benefitSection}
            vodOptionOnSale={vodOptionOnSale}
            mentoringCouponDiscount={landing.mentoringCouponDiscount}
          />
          <ReviewsSection reviews={landing.reviews} />
          <LandingLexicalSection lexical={landing.lexical.reviewSection} />
          <PriceSection
            passTitle={pass.title}
            plans={pass.plans}
            periodDays={pass.periodDays}
            specialBenefitTitles={landing.specialBenefitTitles}
            ctaText={ctaText}
            ctaDisabled={ctaDisabled}
            onStart={handleBuyClick}
          />
        </>
      )}
      <FaqSection faqs={pass.faqs} />
      {/* 최종 CTA 도 히어로처럼 패스 정보로 채워지므로 자유 템플릿에서도 FAQ 다음에 둔다 */}
      <FinalCtaSection
        passTitle={pass.title}
        finalCta={landing.finalCta}
        deadline={effectiveDeadline}
        ctaText={ctaText}
        ctaDisabled={ctaDisabled}
        onStart={handleBuyClick}
      />

      {!sheetOpen && (
        <LandingApplyBar
          passTitle={pass.title}
          periodDays={pass.periodDays}
          deadline={effectiveDeadline}
          ctaText={barCtaText}
          ctaDisabled={ctaDisabled}
          onStart={handleBuyClick}
        />
      )}

      <MembershipPlanBottomSheet
        membershipId={membershipId}
        isOpen={sheetOpen}
        onClose={() => setSheetOpen(false)}
      />
    </main>
  );
}
