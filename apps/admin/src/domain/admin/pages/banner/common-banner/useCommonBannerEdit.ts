import { useEffect, useState } from 'react';

import {
  CommonBannerDetailResponse,
  CommonBannerFormValue,
  CommonBannerType,
  useEditCommonBannerForAdmin,
  useGetCommonBannerDetailForAdmin,
} from '@/api/banner';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import { useParams, useNavigate } from 'react-router-dom';

const toDatetimeLocal = (iso: string) => {
  if (!iso) return '';
  return dayjs(iso).format('YYYY-MM-DDTHH:mm');
};

const mapDetailToFormValue = (
  detail: CommonBannerDetailResponse,
): CommonBannerFormValue => {
  const types: Record<CommonBannerType, boolean> = {
    HOME_TOP: false,
    HOME_BOTTOM: false,
    PROGRAM: false,
    MY_PAGE: false,
    MENTOR: false,
  };

  let homePcFileId: number | null = null;
  let homeMobileFileId: number | null = null;
  let programPcFileId: number | null = null;
  let programMobileFileId: number | null = null;
  let mentorPcFileId: number | null = null;
  let mentorMobileFileId: number | null = null;
  let homePcFileUrl: string | null = null;
  let homeMobileFileUrl: string | null = null;
  let programPcFileUrl: string | null = null;
  let programMobileFileUrl: string | null = null;
  let mentorPcFileUrl: string | null = null;
  let mentorMobileFileUrl: string | null = null;

  for (const item of detail.commonBannerDetailList ?? []) {
    types[item.type] = true;

    if (item.type === 'HOME_TOP' || item.type === 'HOME_BOTTOM') {
      if (item.agentType === 'PC') {
        homePcFileId = item.fileId;
        homePcFileUrl = item.fileUrl ?? null;
      }
      if (item.agentType === 'MOBILE') {
        homeMobileFileId = item.fileId;
        homeMobileFileUrl = item.fileUrl ?? null;
      }
    } else if (item.type === 'PROGRAM') {
      if (item.agentType === 'PC') {
        programPcFileId = item.fileId;
        programPcFileUrl = item.fileUrl ?? null;
      }
      if (item.agentType === 'MOBILE') {
        programMobileFileId = item.fileId;
        programMobileFileUrl = item.fileUrl ?? null;
      }
    } else if (item.type === 'MENTOR') {
      if (item.agentType === 'PC') {
        mentorPcFileId = item.fileId;
        mentorPcFileUrl = item.fileUrl ?? null;
      }
      if (item.agentType === 'MOBILE') {
        mentorMobileFileId = item.fileId;
        mentorMobileFileUrl = item.fileUrl ?? null;
      }
    } else if (item.type === 'MY_PAGE') {
      // MY_PAGE PC, MOBILE 모두 홈 배너 (모바일) 이미지 사용
      if (item.agentType === 'MOBILE') {
        homeMobileFileId = item.fileId;
        homeMobileFileUrl = item.fileUrl ?? null;
      }
      if (item.agentType === 'PC' && !homeMobileFileId) {
        homeMobileFileId = item.fileId;
        homeMobileFileUrl = item.fileUrl ?? null;
      }
    }
  }

  const { commonBanner } = detail;

  return {
    title: commonBanner.title || '',
    landingUrl: commonBanner.landingUrl || '',
    isVisible: commonBanner.isVisible,
    startDate: commonBanner.startDate
      ? toDatetimeLocal(commonBanner.startDate)
      : '',
    endDate: commonBanner.endDate ? toDatetimeLocal(commonBanner.endDate) : '',
    types,
    homePcFile: null,
    homeMobileFile: null,
    programPcFile: null,
    programMobileFile: null,
    mentorPcFile: null,
    mentorMobileFile: null,
    homePcFileId,
    homeMobileFileId,
    programPcFileId,
    programMobileFileId,
    mentorPcFileId,
    mentorMobileFileId,
    homePcFileUrl,
    homeMobileFileUrl,
    programPcFileUrl,
    programMobileFileUrl,
    mentorPcFileUrl,
    mentorMobileFileUrl,
  };
};

const useCommonBannerEdit = () => {
  const navigate = useNavigate();
  const { snackbar } = useAdminSnackbar();
  const params = useParams();
  const commonBannerId = Number(params.id);

  const { data, isLoading } = useGetCommonBannerDetailForAdmin({
    commonBannerId,
  });

  const [value, setValue] = useState<CommonBannerFormValue | null>(null);

  useEffect(() => {
    if (data && !value) {
      setValue(mapDetailToFormValue(data));
    }
  }, [data, value]);

  const { mutate: tryEditCommonBanner } = useEditCommonBannerForAdmin({
    successCallback: () => {
      navigate('/banner/common-banners');
    },
    errorCallback: (error) => {
      console.error('[useCommonBannerEdit]', error);
      const message =
        error instanceof Error ? error.message : '알 수 없는 오류';
      snackbar(`통합 배너 수정에 실패했습니다: ${message}`);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value) return;

    // 노출 기간 검증
    if (!value.startDate || !value.endDate) {
      alert('노출 시작일과 종료일을 모두 입력해주세요.');
      return;
    }
    if (new Date(value.startDate) >= new Date(value.endDate)) {
      alert('노출 종료일은 시작일보다 이후여야 합니다.');
      return;
    }

    // 노출 위치 선택 여부
    const { types } = value;
    if (
      !types.HOME_TOP &&
      !types.HOME_BOTTOM &&
      !types.PROGRAM &&
      !types.MY_PAGE &&
      !types.MENTOR
    ) {
      alert('노출 위치를 하나 이상 선택해주세요.');
      return;
    }

    // 필수 이미지 검증 (새 파일 또는 기존 fileId가 있어야 함)
    const needsHome = types.HOME_TOP || types.HOME_BOTTOM;
    const needsProgram = types.PROGRAM;
    const needsMyPage = types.MY_PAGE;

    if (needsHome && !value.homePcFile && !value.homePcFileId) {
      alert('홈 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if (
      (needsHome || needsMyPage) &&
      !value.homeMobileFile &&
      !value.homeMobileFileId
    ) {
      alert('홈 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }
    if (needsProgram && !value.programPcFile && !value.programPcFileId) {
      alert('프로그램 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if (
      needsProgram &&
      !value.programMobileFile &&
      !value.programMobileFileId
    ) {
      alert('프로그램 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }

    if (types.MENTOR && !value.mentorPcFile && !value.mentorPcFileId) {
      alert('멘토 페이지 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if (types.MENTOR && !value.mentorMobileFile && !value.mentorMobileFileId) {
      alert('멘토 페이지 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }

    tryEditCommonBanner({ commonBannerId, form: value });
  };

  return { value, setValue, isLoading, handleSubmit };
};

export default useCommonBannerEdit;
