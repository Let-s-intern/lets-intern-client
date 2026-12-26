import { useState } from 'react';

import {
  CommonBannerFormValue,
  usePostCommonBannerForAdmin,
} from '@/api/banner';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { useNavigate } from 'react-router-dom';

const useCommonBannerCreate = () => {
  const navigate = useNavigate();
  const { snackbar } = useAdminSnackbar();

  const [value, setValue] = useState<CommonBannerFormValue>({
    title: '',
    landingUrl: '',
    isVisible: true,
    startDate: '',
    endDate: '',
    // 노출 위치 체크박스
    types: {
      HOME_TOP: false,
      HOME_BOTTOM: false,
      PROGRAM: false,
      MY_PAGE: false,
      MENTOR: false,
    },
    // 이미지 파일
    homePcFile: null,
    homeMobileFile: null,
    programPcFile: null,
    programMobileFile: null,
    mentorPcFile: null,
    mentorMobileFile: null,
  });

  const { mutate: tryCreateCommonBanner } = usePostCommonBannerForAdmin({
    successCallback: () => {
      navigate('/banner/common-banners');
    },
    errorCallback: (error) => {
      console.error('[useCommonBannerCreate]', error);
      const message =
        error instanceof Error ? error.message : '알 수 없는 오류';
      snackbar(`통합 배너 등록에 실패했습니다: ${message}`);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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

    // 필수 이미지 검증
    const needsHome = types.HOME_TOP || types.HOME_BOTTOM;
    const needsProgram = types.PROGRAM;
    const needsMyPage = types.MY_PAGE;

    if (needsHome && !value.homePcFile) {
      alert('홈 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if ((needsHome || needsMyPage) && !value.homeMobileFile) {
      alert('홈 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }
    if (needsProgram && !value.programPcFile) {
      alert('프로그램 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if (needsProgram && !value.programMobileFile) {
      alert('프로그램 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }

    if (types.MENTOR && !value.mentorPcFile) {
      alert('멘토 페이지 배너 (PC) 이미지를 업로드해주세요.');
      return;
    }
    if (types.MENTOR && !value.mentorMobileFile) {
      alert('멘토 페이지 배너 (모바일) 이미지를 업로드해주세요.');
      return;
    }

    tryCreateCommonBanner(value);
  };

  return { value, setValue, handleSubmit };
};

export default useCommonBannerCreate;
