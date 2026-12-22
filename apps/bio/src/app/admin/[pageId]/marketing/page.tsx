import { MarketingPanel } from '@/domain/submission/ui/SubmissionPanel';

export default async function Page({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  return <MarketingPanel pageId={(await params).pageId} />;
}
