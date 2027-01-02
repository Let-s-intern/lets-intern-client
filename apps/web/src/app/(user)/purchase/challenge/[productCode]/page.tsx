import ChallengePurchaseView from '@/domain/challenge-purchase/ui/ChallengePurchaseView';
import { isProductCode } from '@/domain/challenge-purchase/utils/purchaseWindow';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: '챌린지 신청',
  robots: { index: false, follow: false },
};

const ChallengePurchasePage = async ({
  params,
}: {
  params: Promise<{ productCode: string }>;
}) => {
  const { productCode } = await params;
  if (!isProductCode(productCode)) notFound();

  return (
    <Suspense>
      <ChallengePurchaseView productCode={productCode} />
    </Suspense>
  );
};

export default ChallengePurchasePage;
