import PaybackTicket from '@/domain/program/challenge/challenge-view/PaybackTicket';
import PaybackTicketIcon from '@/domain/program/challenge/challenge-view/PaybackTicketIcon';
import DifferentCard, {
  DifferentCardProps,
} from '@/domain/program/program-detail/different/DifferentCard';
import SuperTitle from '@/domain/program/program-detail/SuperTitle';
import { ChallengeType, challengeTypeSchema } from '@/schema';
import { useEtcPalette } from '@/domain/program/challenge/etc-theme/EtcPaletteContext';
import { etcDifferentIconSrc } from '@/domain/program/challenge/etc-theme/etcIcons';

const { PERSONAL_STATEMENT, PORTFOLIO, CAREER_START, EXPERIENCE_SUMMARY, ETC } =
  challengeTypeSchema.enum;

interface DifferentSectionProps {
  challengeType: ChallengeType;
  challengeTitle: string;
  deposit: number;
  isResumeTemplate: boolean;
  iconName?: string;
  differentList: DifferentCardProps[];
  styles: DifferentCardProps['styles'];
}

const DifferentSection = ({
  challengeType,
  challengeTitle,
  deposit,
  isResumeTemplate,
  iconName,
  differentList,
  styles,
}: DifferentSectionProps) => {
  const etcPalette = useEtcPalette();
  return (
    <div className="flex w-full flex-col gap-y-8 md:gap-y-20">
      <div className="flex w-full flex-col gap-y-6 md:gap-y-12">
        <SuperTitle style={{ color: styles.primaryColor }}>차별점</SuperTitle>
        <div className="flex flex-col gap-y-3 md:items-center">
          <p
            className="text-xsmall16 font-bold md:text-small18"
            style={{ color: styles.primaryColor }}
          >
            {isResumeTemplate
              ? `${challengeTitle}에서 얻어갈 수 있는 것들`
              : '비교 불가!'}
          </p>
          <div className="whitespace-pre text-[22px] font-bold text-black md:text-center md:text-xlarge28 min-[1025px]:whitespace-pre-line">
            {isResumeTemplate ? (
              <>
                <span>렛츠커리어 챌린지만의 차별점</span>
                <br />
              </>
            ) : (
              <>
                <span>{challengeTitle}만의</span>
                <br />
              </>
            )}
            <span>
              {isResumeTemplate ? '이 모든걸 ' : '차별점, 이 모든걸 '}
              <img
                className="inline-block h-auto w-8 md:w-10"
                src={
                  etcPalette
                    ? etcDifferentIconSrc(etcPalette)
                    : `/icons/${iconName}`
                }
                alt=""
              />{' '}
              얻어가실 수 있어요!
            </span>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-y-6">
        {differentList.map((different) => (
          <DifferentCard
            key={different.title}
            order={different.order}
            title={different.title}
            options={different.options}
            imageUrl={different.imageUrl}
            styles={styles}
          />
        ))}
        {deposit >= 10000 && (
          <div
            className="relative flex w-full gap-x-2 overflow-hidden rounded-md px-5 pb-10 pt-[30px] text-small18 font-bold md:px-10 md:py-[50px] md:text-medium22 min-[1025px]:py-9 min-[1025px]:text-small18 xl:text-medium22"
            style={{
              backgroundColor: styles.primaryLightColor,
              color: styles.primaryLightColor,
            }}
          >
            <span style={{ color: styles.primaryColor }}>혜택</span>
            <p className="z-10 whitespace-pre text-black min-[1025px]:whitespace-pre-line">
              모든 커리큘럼을 따라오기만 하면,
              <br className="md:hidden min-[1025px]:inline" /> {deposit / 10000}
              만원을 페이백해드려요!
            </p>
            {challengeType === PERSONAL_STATEMENT ? (
              <PaybackTicket
                deposit={deposit}
                className="absolute bottom-0 right-0 h-auto w-28 md:top-0 md:w-48"
              />
            ) : (
              (challengeType === PORTFOLIO ||
                challengeType === CAREER_START ||
                challengeType === EXPERIENCE_SUMMARY ||
                challengeType === ETC) && (
                <PaybackTicketIcon
                  deposit={deposit}
                  challengeType={challengeType}
                  accentColor={styles.primaryColor}
                  className="absolute bottom-0 right-0 h-auto w-28 md:top-0 md:w-48"
                />
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DifferentSection;
