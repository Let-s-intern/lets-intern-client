import type { ApplicationDownloadType } from '@/api/application';
import { MypageMagnetListItem } from '@/api/magnet/magnetSchema';
import { membershipGuideUrl } from '@/domain/membership/lib/membershipChallenge';
import { ApplicationCategory } from '@/domain/mypage/application/constants';
import { normalizeChatPassword } from '@/domain/mypage/application/utils/chatLinkProvider';
import dayjs from '@/lib/dayjs';
import { PROGRAM_TYPE } from '@/utils/programConst';
import type { CareerGrowthItem } from './careerGrowth';

/** 탭(프로그램/가이드북/자료집) 공통 레이아웃용 카드 뷰모델 */
export interface CareerGrowthCardConfig {
  id: number;
  programId: number;
  thumbnail: string;
  /** 챌린지면 true. 썸네일이 없을 때 유형별 기본 썸네일을 쓴다 */
  isChallenge?: boolean;
  title: string;
  description: string;
  statusLabel: string;
  categoryLabel: string;
  dateLabel: string;
  dateText: string;
  isHtmlDescription?: boolean;
  isDownloaded?: boolean;
  contentUrl?: string;
  contentFileUrl?: string;
  downloadType?: ApplicationDownloadType;
  purchasePlanText?: string;
  /** 챌린지 버전 (LC-3247) */
  version?: { title: string | null; changeable: boolean };
  /** 셀프 플랜 업그레이드 주소 (LC-3247) */
  planUpgradeHref?: string;
  /** 버전 변경 모달 열기. 모달 상태는 섹션이 가지므로 섹션이 채운다 */
  onVersionChangeClick?: () => void;
  /** 오픈채팅방 입장 버튼. 챌린지에서만 채워진다. */
  openChat?: {
    link: string;
    password?: string;
  };
  actionButton?: {
    label: string;
    disabled?: boolean;
    href?: string;
    external?: boolean;
    onClick?: () => void;
    confirm?: {
      title: string;
      description: string;
      confirmText?: string;
      cancelText?: string;
    };
    isDownload?: boolean;
  };
  /**
   * 주 버튼 왼쪽에 함께 놓는 버튼. 지금은 1대1 라이브 멘토링의 질문 버튼만 쓴다.
   * 다운로드·확인 모달은 주 버튼 전용이라 여기서는 다루지 않는다.
   */
  secondaryButton?: {
    label: string;
    onClick: () => void;
  };
  /** 올인원패스 혜택으로 구매·참여한 프로그램이면 true (카드에 뱃지 노출) */
  isMembershipApplied?: boolean;
}

/** 프로그램 탭용 카드 */
export const toProgramCardConfig = (
  item: CareerGrowthItem,
): CareerGrowthCardConfig => {
  const isChallenge = item.programTypeKey === PROGRAM_TYPE.CHALLENGE;
  const period = `${item.startDate} ~ ${item.endDate}`;
  const isDashboardDisabled = item.programStatusType === 'PREV';
  // [LC-3219-MEMBERSHIP] 멤버십 기수는 대시보드가 아니라 기수별 노션 가이드로 보낸다.
  // programId 는 프로그램 타입마다 별도 채번이라 챌린지일 때만 조회한다.
  const guideUrl = isChallenge ? membershipGuideUrl(item.programId) : undefined;

  return {
    id: item.id,
    programId: item.programId,
    thumbnail: item.thumbnail,
    isChallenge,
    title: item.title,
    description: item.description,
    statusLabel: item.status,
    categoryLabel: item.programType,
    dateLabel: '진행기간',
    dateText: period,
    purchasePlanText:
      isChallenge && item.purchasePlan ? item.purchasePlan : undefined,
    version: isChallenge ? item.version : undefined,
    planUpgradeHref: isChallenge ? item.planUpgradeHref : undefined,
    // 커리어 성장은 참여중·참여예정만 노출하므로 종료 여부를 따로 볼 필요가 없다.
    openChat:
      isChallenge && item.chatLink
        ? {
            link: item.chatLink,
            password: normalizeChatPassword(item.chatPassword),
          }
        : undefined,
    actionButton: isChallenge
      ? guideUrl
        ? {
            label: '가이드 확인',
            disabled: isDashboardDisabled,
            href: guideUrl,
            external: true,
          }
        : {
            label: '대시보드 입장',
            disabled: isDashboardDisabled,
            href: `/challenge/${item.id}/${item.programId}`,
          }
      : undefined,
  };
};

/** VOD 탭용 카드 */
export const toVodCardConfig = (
  item: CareerGrowthItem,
): CareerGrowthCardConfig => {
  const purchaseDateText = item.createDate || item.startDate;

  return {
    id: item.id,
    programId: item.programId,
    thumbnail: item.thumbnail,
    title: item.title,
    description: item.description,
    statusLabel: '구매 완료',
    categoryLabel: item.programType,
    dateLabel: '구매일자',
    dateText: purchaseDateText,
    contentUrl: item.contentUrl,
    contentFileUrl: item.contentFileUrl,
    isDownloaded: item.isDownloaded,
    downloadType: 'VOD',
    actionButton: {
      label: 'VOD 시청',
      isDownload: true,
      confirm: {
        title: 'VOD를 시청하시겠습니까?',
        description:
          '디지털 콘텐츠 특성상 시청 이후에는 단순 변심으로 인한 취소 및 환불이 불가능합니다.',
        confirmText: 'VOD 시청',
        cancelText: '닫기',
      },
    },
  };
};

/** 가이드북 탭용 카드 */
export const toGuidebookCardConfig = (
  item: CareerGrowthItem,
): CareerGrowthCardConfig => {
  const purchaseDateText = item.createDate || item.startDate;
  const isUrl = !!item.contentUrl && !item.contentFileUrl;

  const urlConfirm = {
    title: '가이드북을 열람하시겠습니까?',
    description:
      '디지털 콘텐츠 특성상 열람 이후에는 단순 변심으로 인한 취소 및 환불이 불가능합니다.',
    confirmText: 'URL 접속하기',
    cancelText: '닫기',
  };

  const pdfConfirm = {
    title: '가이드북을 다운로드하시겠습니까?',
    description:
      '디지털 콘텐츠 특성상 다운로드 이후에는 단순 변심으로 인한 취소 및 환불이 불가능합니다.',
    confirmText: '다운로드',
    cancelText: '닫기',
  };

  return {
    id: item.id,
    programId: item.programId,
    thumbnail: item.thumbnail,
    title: item.title,
    description: item.description,
    statusLabel: '구매 완료',
    categoryLabel: item.programType,
    dateLabel: '구매일자',
    dateText: purchaseDateText,
    contentUrl: item.contentUrl,
    contentFileUrl: item.contentFileUrl,
    isDownloaded: item.isDownloaded,
    actionButton: {
      label: isUrl ? 'URL 접속' : 'PDF 다운로드',
      isDownload: true,
      confirm: isUrl ? urlConfirm : pdfConfirm,
    },
  };
};

export const toMembershipCardConfig = (
  item: CareerGrowthItem,
): CareerGrowthCardConfig => ({
  id: item.id,
  programId: item.programId,
  thumbnail: item.thumbnail,
  title: item.title,
  description: item.description,
  statusLabel: item.status,
  categoryLabel: item.programType,
  dateLabel: '이용기간',
  dateText: `${item.startDate} ~ ${item.endDate}`,
  actionButton: {
    label: '대시보드 입장',
    href: `/all-in-one-pass/${item.programId}/${item.id}`,
  },
});

const MAGNET_TYPE_LABEL: Record<string, string> = {
  MATERIAL: '직무 자료집',
  VOD: '무료 VOD',
  FREE_TEMPLATE: '무료 템플릿',
  LAUNCH_ALERT: '출시 알림',
  EVENT: '이벤트',
};

/** 무료 자료집(마그넷) 카드 */
const toLibraryCardConfig = (
  magnet: MypageMagnetListItem,
): CareerGrowthCardConfig => {
  const dateText = magnet.applicationCreateDate
    ? dayjs(magnet.applicationCreateDate).format('YY.MM.DD')
    : '';

  const slug = encodeURIComponent(magnet.title.replace(/\s+/g, '-'));

  return {
    id: magnet.magnetId,
    programId: magnet.magnetId,
    thumbnail: magnet.desktopThumbnail ?? '',
    title: magnet.title,
    description: (() => {
      try {
        const parsed = JSON.parse(magnet.description ?? '');
        return parsed.metaDescription ?? '';
      } catch {
        return magnet.description ?? '';
      }
    })(),
    statusLabel: '신청완료',
    categoryLabel: MAGNET_TYPE_LABEL[magnet.type] ?? magnet.type,
    dateLabel: '신청일자',
    dateText,
    isHtmlDescription: true,
    actionButton: {
      label: '확인하기',
      href: `/library/${magnet.magnetId}/${slug}`,
    },
  };
};

/** 무료 자료집 목록 → 카드 설정 */
export const toLibraryCardConfigs = (
  magnetList: MypageMagnetListItem[],
): CareerGrowthCardConfig[] => {
  return magnetList
    .filter((magnet) => magnet.type !== 'LAUNCH_ALERT')
    .map(toLibraryCardConfig);
};

/** 탭별 카드 설정 매핑 */
export const toCareerGrowthCardConfigs = (
  items: CareerGrowthItem[],
  category: ApplicationCategory,
): CareerGrowthCardConfig[] => {
  const withBadge = (
    config: CareerGrowthCardConfig,
    item: CareerGrowthItem,
  ): CareerGrowthCardConfig => ({
    ...config,
    isMembershipApplied: item.isMembershipApplied,
  });

  // 멘토링 칩은 프로그램 칩에서 멘토링만 거른 목록이라 같은 카드를 쓴다.
  if (category === 'PROGRAM' || category === 'MENTORING') {
    return items.map((p) => withBadge(toProgramCardConfig(p), p));
  }
  if (category === 'GUIDEBOOK') {
    return items.map((p) => withBadge(toGuidebookCardConfig(p), p));
  }
  if (category === 'VOD') {
    return items.map((p) => withBadge(toVodCardConfig(p), p));
  }
  if (category === 'MEMBERSHIP') {
    return items.map((p) => toMembershipCardConfig(p));
  }
  return [];
};
