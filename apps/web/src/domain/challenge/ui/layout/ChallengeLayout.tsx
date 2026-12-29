import {
  useGetChallengeGoal,
  useGetChallengeValideUser,
  useGetUserChallengeInfo,
} from '@/api/challenge/challenge';
import { useGetChallengeQuery } from '@/api/program';
import LoadingContainer from '@/common/loading/LoadingContainer';
import { useCurrentChallenge } from '@/context/CurrentChallengeProvider';
import dayjs from '@/lib/dayjs';
import useAuthStore from '@/store/useAuthStore';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import ChallengeInquiryLauncher from '../../inquiry/floating/ChallengeInquiryLauncher';
import RecommendedProgramSection from '../../my-challenge/recommended-program/RecommendedProgramSection';
import NavBar from './NavBar';
import NotionDashboardEntry from './NotionDashboardEntry';

export const GOAL_DATE = dayjs('2025-01-19');
const CHALLENGE_DASHBOARD_ID_THRESHOLD =
  process.env.NEXT_PUBLIC_PROFILE === 'development' ? 60 : 116;

const ChallengeLayout = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ programId: string; applicationId: string }>();
  const { isLoggedIn, isInitialized } = useAuthStore();
  const { isLoading: isChallengeContextLoading } = useCurrentChallenge();

  const [redirecting, setRedirecting] = useState(true);

  const programId = params.programId;
  const applicationId = params.applicationId;

  const { data: challenge, isLoading: challengeIsLoading } =
    useGetChallengeQuery({
      challengeId: Number(programId),
      enabled: !!programId && !isNaN(Number(programId)),
    });

  const { data: accessibleData, isLoading: isValidUserAccessLoading } =
    useGetChallengeValideUser(programId);

  const { data: isValidUserInfoData, isLoading: isValidUserInfoLoading } =
    useGetUserChallengeInfo();

  const { data: challengeGoal, isLoading: challengeGoalLoading } =
    useGetChallengeGoal(programId);

  const isValidUserInfo = isValidUserInfoData?.pass;
  const isLoading =
    isValidUserInfoLoading ||
    isValidUserAccessLoading ||
    challengeIsLoading ||
    challengeGoalLoading ||
    isChallengeContextLoading;
  const isStartAfterGoal =
    challenge?.startDate && GOAL_DATE.isBefore(challenge.startDate);
  const hasChallengeGoal = challengeGoal?.goal != null;

  useEffect(() => {
    if (!isInitialized) return;

    if (!isLoggedIn) {
      const newUrl = new URL(window.location.href);
      const searchParams = new URLSearchParams();
      searchParams.set('redirect', `${newUrl.pathname}?${newUrl.search}`);
      router.push(`/login?${searchParams.toString()}`);
      return;
    }

    if (Number(programId) <= CHALLENGE_DASHBOARD_ID_THRESHOLD) {
      router.push(`/old/challenge/${applicationId}/${programId}`);
      return;
    } else {
      setRedirecting(false);
    }

    if (isLoading) return;

    if (!accessibleData) {
      alert('접근 권한이 없습니다.');
      router.push('/');
      return;
    }

    if (!isValidUserInfo || !hasChallengeGoal) {
      router.push(`/challenge/${applicationId}/${programId}/user/info`);
      return;
    }
  }, [
    isInitialized,
    isLoading,
    isLoggedIn,
    isValidUserInfo,
    router,
    pathname,
    programId,
    applicationId,
    accessibleData,
    isStartAfterGoal,
    hasChallengeGoal,
  ]);

  if (isLoading || redirecting) {
    return <LoadingContainer />;
  }

  // 문의·피드백 같은 하위 화면은 알림 링크로 바로 들어오므로 그대로 둔다
  const isDashboardHome =
    pathname === `/challenge/${applicationId}/${programId}`;
  if (
    isDashboardHome &&
    accessibleData?.notionUrl &&
    isValidUserInfo &&
    hasChallengeGoal
  ) {
    return (
      <NotionDashboardEntry
        challengeId={Number(programId)}
        notionUrl={accessibleData.notionUrl}
        startDate={challenge?.startDate}
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-6rem)]">
      <div className="mx-auto flex flex-col md:w-[1120px] md:flex-row md:pt-12">
        <NavBar />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {!pathname.endsWith('/inquiry') && <RecommendedProgramSection />}
      <ChallengeInquiryLauncher />
    </div>
  );
};

export default ChallengeLayout;
