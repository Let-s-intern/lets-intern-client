import { useChallengeHome } from '@/api/challenge/challenge';
import LoadingContainer from '@/common/loading/LoadingContainer';
import dayjs from '@/lib/dayjs';
import { Dayjs } from 'dayjs';
import { useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { isAptitudeUrl } from '../../utils/aptitudeUrl';

interface Props {
  challengeId: number;
  notionUrl: string;
  startDate?: Dayjs | null;
}

/**
 * 노션이나 인적성 플랫폼으로 운영하는 챌린지의 대시보드 첫 화면.
 *
 * 서버는 홈 API 호출을 대시보드 이용 로그로 남기고, 환불 상담이 그 로그를 본다.
 * 그래서 홈 API 를 부른 뒤에 이동시킨다. 실패해도 입장은 막지 않는다.
 * 인적성 플랫폼은 일차별 열림을 스스로 관리하므로 시작 전에도 들여보낸다.
 */
const NotionDashboardEntry = ({ challengeId, notionUrl, startDate }: Props) => {
  // 어드민 미리보기(?testDate=)에서는 그 날짜를 '지금' 으로 본다
  const testDate = useSearchParams().get('testDate') ?? undefined;
  const canEnter =
    !startDate ||
    isAptitudeUrl(notionUrl) ||
    !dayjs(testDate).isBefore(startDate);

  const { isSuccess, isError } = useChallengeHome(
    canEnter ? challengeId : undefined,
    { testDate },
  );
  const isLogged = isSuccess || isError;

  useEffect(() => {
    if (!canEnter || !isLogged) return;
    // 뒤로가기로 이 주소에 돌아오면 다시 튕기므로 기록을 남기지 않는다
    window.location.replace(notionUrl);
  }, [canEnter, isLogged, notionUrl]);

  if (canEnter) return <LoadingContainer />;

  return (
    <section className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-2 px-5 text-center sm:min-h-[calc(100vh-6rem)]">
      <h1 className="text-small20 font-semibold text-neutral-0">
        아직 챌린지 시작 전이에요
      </h1>
      <p className="text-xsmall16 text-neutral-40">
        {startDate.format('M월 D일 HH:mm')}부터 입장할 수 있어요.
      </p>
    </section>
  );
};

export default NotionDashboardEntry;
