import { ManagePanel } from '@/domain/submission/ui/SubmissionPanel';

export default async function Page({
  params,
}: {
  params: Promise<{ pageId: string }>;
}) {
  return <ManagePanel pageId={(await params).pageId} />;
}
