'use client';

import { MypageApplication } from '@/api/application';
import AlertModal from '@/common/alert/AlertModal';
import HybridLink from '@/common/HybridLink';
import { downloadContentAndTrack } from '@/domain/career-board/utils/contentDownload';
import OpenChatLink from '@/domain/mypage/application/ui/OpenChatLink';
import {
  MypageApplicationCardConfig,
  toMypageApplicationCardConfig,
} from '@/domain/mypage/application/utils/applicationCardConfig';
import { resolveChallengeThumbnail } from '@/domain/program/catalog/challengeThumbnail';
import ChallengeThumbnail from '@/domain/program/catalog/ui/ChallengeThumbnail';
import { useDownloadAction } from '@/hooks/useDownloadAction';
import { twMerge } from '@/lib/twMerge';
import { useRouter } from 'next/navigation';
import ActionButton from '../button/ActionButton';

interface NewApplicationCardProps {
  application: MypageApplication;
  /** 버전 `변경` 을 누르면 신청 id 로 부른다. 모달은 ApplicationContent 가 연다. */
  onVersionChangeClick?: (applicationId: number) => void;
}

const NewApplicationCard = ({
  application,
  onVersionChangeClick,
}: NewApplicationCardProps) => {
  const config = toMypageApplicationCardConfig(application);
  return (
    <MypageApplicationCard
      config={config}
      onVersionChangeClick={
        onVersionChangeClick && (() => onVersionChangeClick(config.id))
      }
    />
  );
};

export default NewApplicationCard;

interface MypageApplicationCardProps {
  config: MypageApplicationCardConfig;
  onVersionChangeClick?: () => void;
}

export const MypageApplicationCard = ({
  config,
  onVersionChangeClick,
}: MypageApplicationCardProps) => {
  const router = useRouter();
  const { actionButton } = config;
  const showActionButton = !!actionButton;
  const hasConfirm = !!actionButton?.confirm;
  const isDownloadButton = actionButton?.isDownload === true;
  const detailHref = getDetailHref(config);

  const downloadAction = useDownloadAction({
    isDownloaded: config.isDownloaded ?? false,
    executeDownload: () =>
      downloadContentAndTrack({
        applicationId: config.id,
        contentFileUrl: config.contentFileUrl,
        contentUrl: config.contentUrl,
        type: config.downloadType,
      }),
  });

  const handleActionClick = () => {
    if (!actionButton || actionButton.disabled) return;

    if (isDownloadButton) {
      downloadAction.handleClick();
      return;
    }

    if (actionButton.href) {
      if (actionButton.external) {
        window.open(actionButton.href, '_blank', 'noopener,noreferrer');
        return;
      }
      router.push(actionButton.href);
      return;
    }

    actionButton.onClick?.();
  };

  return (
    <div className="flex flex-col justify-between gap-5 rounded-xs p-0 md:flex-row md:items-start md:justify-start md:gap-4 md:border md:border-neutral-85 md:p-4">
      <div className="flex w-full flex-col gap-4 md:flex-row md:gap-4">
        <CardThumbnail
          href={detailHref}
          thumbnail={config.thumbnail}
          title={config.title}
          isCompleted={config.isCompleted}
          isChallenge={config.programTypeKey === 'CHALLENGE'}
        />

        <div className="flex flex-1 flex-col justify-between">
          <div className="flex flex-col gap-2">
            <div className="flex w-full flex-wrap items-center gap-2">
              {config.statusLabel && (
                <span
                  className={twMerge(
                    'rounded-xxs px-2 py-1 text-xxsmall12 font-normal',
                    (() => {
                      if (config.statusLabel === '참여예정') {
                        return 'border-neutral-80 text-primary border';
                      }
                      if (config.statusLabel === '참여종료') {
                        return 'bg-neutral-95 text-neutral-40';
                      }
                      return 'bg-primary-10 text-primary';
                    })(),
                  )}
                >
                  {config.statusLabel}
                </span>
              )}

              {config.isMembershipApplied && (
                <span className="rounded-xxs bg-[#edeffe] px-2 py-1 text-xxsmall12 font-medium text-[#4A76FF]">
                  패스 혜택
                </span>
              )}

              {config.categoryLabel && (
                <span className="text-xxsmall12 font-normal text-neutral-40">
                  {config.categoryLabel}
                </span>
              )}

              {config.dateText && (
                <>
                  <div className="hidden h-4 w-px bg-neutral-80 md:block" />
                  <p className="hidden text-xxsmall12 font-normal text-neutral-40 md:line-clamp-1 md:inline">
                    {config.dateLabel} {config.dateText}
                  </p>
                </>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-xsmall16 font-semibold text-neutral-0">
                <HybridLink
                  href={detailHref}
                  className="line-clamp-2 hover:underline"
                >
                  {config.title}
                </HybridLink>
              </h3>
              {config.description &&
                (config.isHtmlDescription ? (
                  <div
                    className="line-clamp-2 text-xsmall14 text-neutral-20"
                    dangerouslySetInnerHTML={{ __html: config.description }}
                  />
                ) : (
                  <p className="line-clamp-2 text-xsmall14 text-neutral-20">
                    {config.description}
                  </p>
                ))}
            </div>

            {config.dateText && (
              <p className="line-clamp-1 text-xxsmall12 font-normal text-neutral-40 md:hidden">
                {config.dateLabel} {config.dateText}
              </p>
            )}
          </div>

          {(config.purchasePlanText || config.version || config.openChat) && (
            <div className="mt-2 flex flex-wrap items-center gap-2 md:mt-0">
              {config.purchasePlanText && (
                <span className="flex flex-row gap-1 text-xxsmall12 text-neutral-0">
                  구매플랜
                  <p className="text-xxsmall12 text-primary-dark">
                    {config.purchasePlanText}
                  </p>
                  {config.planUpgradeHref && (
                    <HybridLink
                      href={config.planUpgradeHref}
                      className="text-xxsmall12 font-medium text-primary hover:underline"
                    >
                      업그레이드
                    </HybridLink>
                  )}
                </span>
              )}
              {config.version && (
                <>
                  {config.purchasePlanText && (
                    <div className="h-3 w-px bg-neutral-80" />
                  )}
                  <span className="flex flex-row gap-1 text-xxsmall12 text-neutral-0">
                    버전
                    {config.version.title ? (
                      <span className="text-xxsmall12 text-primary-dark">
                        {config.version.title}
                      </span>
                    ) : (
                      <span className="text-xxsmall12 text-neutral-40">
                        미선택
                      </span>
                    )}
                  </span>
                  {config.version.changeable && onVersionChangeClick && (
                    <button
                      type="button"
                      className="text-xxsmall12 text-primary"
                      onClick={onVersionChangeClick}
                    >
                      {config.version.title ? '변경' : '선택'}
                    </button>
                  )}
                </>
              )}
              {(config.purchasePlanText || config.version) &&
                config.openChat && <div className="h-3 w-px bg-neutral-80" />}
              {config.openChat && (
                <OpenChatLink
                  link={config.openChat.link}
                  password={config.openChat.password}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {showActionButton && actionButton && (
        <>
          <ActionButton
            label={actionButton.label}
            disabled={actionButton.disabled}
            onClick={handleActionClick}
            variant="desktop"
          />
          <ActionButton
            label={actionButton.label}
            disabled={actionButton.disabled}
            onClick={handleActionClick}
            variant="mobile"
          />
        </>
      )}

      {hasConfirm && downloadAction.showConfirm && actionButton && (
        <AlertModal
          className="m-5 md:m-0"
          title={actionButton.confirm?.title ?? '확인'}
          confirmText={actionButton.confirm?.confirmText ?? '확인'}
          cancelText={actionButton.confirm?.cancelText ?? '취소'}
          onConfirm={() => downloadAction.handleConfirm()}
          onCancel={downloadAction.handleCancel}
        >
          {actionButton.confirm?.description}
        </AlertModal>
      )}
    </div>
  );
};

interface CardThumbnailProps {
  href?: string;
  thumbnail: string;
  title: string;
  isCompleted: boolean;
  isChallenge: boolean;
}

const CardThumbnail = ({
  href = '#',
  thumbnail,
  title,
  isCompleted,
  isChallenge,
}: CardThumbnailProps) => (
  <HybridLink
    href={href}
    className="h-[180px] w-full shrink-0 md:h-[119px] md:w-[158px]"
  >
    {thumbnail ? (
      <div className="relative h-full w-full">
        <img
          src={thumbnail}
          alt={title || '프로그램 썸네일'}
          className="h-[180px] w-full rounded-xs object-cover md:h-[119px] md:w-[158px]"
        />
        {isCompleted && (
          <div className="absolute inset-0 rounded-xs bg-black/40" />
        )}
      </div>
    ) : isChallenge && resolveChallengeThumbnail(title) ? (
      // 버전이 있는 챌린지는 본체 썸네일이 비어 있을 수 있어 유형별 기본 썸네일을 쓴다
      <div className="relative h-full w-full overflow-hidden rounded-xs">
        <ChallengeThumbnail title={title} />
        {isCompleted && <div className="absolute inset-0 bg-black/40" />}
      </div>
    ) : (
      <div className="h-[180px] w-full rounded-xs bg-neutral-80 md:h-[119px] md:w-[158px]" />
    )}
  </HybridLink>
);

export const getDetailHref = (config: MypageApplicationCardConfig): string => {
  const { programTypeKey, programId } = config;

  if (!programId) return '#';

  if (programTypeKey === 'MEMBERSHIP') {
    return `/all-in-one-pass/${programId}/${config.id}`;
  }

  if (programTypeKey === 'CHALLENGE') {
    return `/program/challenge/${programId}`;
  }

  if (programTypeKey === 'LIVE') {
    return `/program/live/${programId}`;
  }

  if (programTypeKey === 'LIVE_MENTORING') {
    return `/live-mentoring/${programId}`;
  }

  if (programTypeKey === 'GUIDEBOOK') {
    return `/program/guidebook/${programId}`;
  }

  if (programTypeKey === 'VOD') {
    return `/program/vod/${programId}`;
  }

  return '#';
};
