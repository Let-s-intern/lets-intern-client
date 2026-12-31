import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { z } from 'zod';

import axiosV2 from '@/utils/axiosV2';
import { client } from '@/utils/client';
import {
  ChallengeIdSchema,
  CreateChallengeReq,
  CreateGuidebookReq,
  CreateLiveReq,
  CreateVodReq,
  faqSchema,
  getChallengeIdPrimitiveSchema,
  getChallengeIdSchema,
  getGuidebookIdSchema,
  getLiveIdSchema,
  getPublicGuidebookSchema,
  getPublicVodSchema,
  getVodIdSchema,
  LiveIdSchema,
  liveTitleSchema,
  Program,
  programAdminSchema,
  programBannerAdminDetailSchema,
  programBannerAdminListSchema,
  programBannerUserListSchema,
  ProgramClassification,
  programRecommendSchema,
  programSchema,
  ProgramStatus,
  ProgramStatusEnum,
  ProgramTypeEnum,
  ProgramTypeUpperCase,
  PublicGuidebookSchema,
  PublicVodSchema,
  UpdateChallengeReq,
  UpdateGuidebookReq,
  UpdateLiveReq,
  UpdateVodReq,
} from '../schema';
import { IPageable } from '../types/interface';
import axios from '../utils/axios';

export const useProgramQuery = ({
  programId,
  type,
}: {
  type: 'live' | 'vod' | 'challenge' | 'guidebook';
  programId: number;
}) => {
  const liveQuery = useGetLiveQuery({
    liveId: programId,
    enabled: type === 'live' && programId !== -1,
  });

  const challengeQuery = useGetChallengeQuery({
    challengeId: programId,
    enabled: type === 'challenge' && programId !== -1,
  });

  const guidebookQuery = useQuery({
    enabled: type === 'guidebook' && programId !== -1,
    queryKey: ['publicGuidebook', programId],
    queryFn: async () => {
      const res = await axios.get(`/guidebooks/${programId}`);
      return getPublicGuidebookSchema.parse(res.data.data);
    },
  });

  const vodQuery = useQuery({
    enabled: type === 'vod' && programId !== -1,
    queryKey: ['publicVod', programId],
    queryFn: async () => {
      const res = await axios.get(`/vods/${programId}`);
      return getPublicVodSchema.parse(res.data.data);
    },
  });

  switch (type) {
    case 'live':
      return {
        type: 'live' as const,
        query: liveQuery,
      };
    case 'vod':
      return {
        type: 'vod' as const,
        query: vodQuery,
      };
    case 'challenge':
      return {
        type: 'challenge' as const,
        query: challengeQuery,
      };
    case 'guidebook':
      return {
        type: 'guidebook' as const,
        query: guidebookQuery,
      };
  }
};

export type ProgramQuery = ReturnType<typeof useProgramQuery>;

// 레거시(챌린지/라이브) 전용 프로그램 조회 훅
export const useLegacyProgramQuery = (args: {
  type: 'live' | 'challenge';
  programId: number;
}) => {
  return useProgramQuery(args);
};

export const useUserProgramQuery = ({
  pageable,
  searchParams,
}: {
  pageable: IPageable;
  searchParams: URLSearchParams;
}) => {
  return useQuery({
    queryKey: [useUserProgramQuery, pageable.page, searchParams.toString()],
    queryFn: async () => {
      const pageableQuery = Object.entries({
        ...pageable,
      })?.map(([key, value]) => `${key}=${value}`);

      const res = await axios.get(
        `/program?${pageableQuery.join('&')}&${searchParams.toString()}`,
      );

      return programSchema.parse(res.data.data);
    },
  });
};

export const useGetProgramAdminQueryKey = 'useGetProgramAdminQueryKey';

export const useGetUserProgramQuery = ({
  pageable,
  searchParams,
}: {
  pageable: IPageable;
  searchParams: {
    type?: ProgramTypeUpperCase;
    status?: ProgramStatus[];
    classification?: ProgramClassification[];
    startDate?: string;
    endDate?: string;
  };
}) => {
  return useQuery({
    queryKey: [useGetProgramAdminQueryKey, pageable, searchParams],
    queryFn: async () => {
      const res = await axios.get(`/program`, {
        params: {
          status: searchParams.status?.join(','),
          classification: searchParams.classification?.join(','),
          type: searchParams.type,
          startDate: searchParams.startDate,
          endDate: searchParams.endDate,
          ...pageable,
        },
      });

      return programSchema.parse(res.data.data);
    },
  });
};

export const useGetProgramAdminQuery = (params: {
  type?: ProgramTypeUpperCase;
  classification?: ProgramClassification;
  status?: ProgramStatus[];
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  /** 제목 부분 일치(대소문자 무시). 숫자만이면 id 일치도 함께 찾는다 */
  keyword?: string;
  page: number | string;
  size: number | string;
  enabled?: boolean;
  /** 조건이 바뀌어 다시 받는 동안 이전 목록을 그대로 둔다 */
  keepPrevious?: boolean;
}) => {
  return useQuery({
    queryKey: [useGetProgramAdminQueryKey, params],
    queryFn: async () => {
      const {
        enabled: _enabled,
        keepPrevious: _keepPrevious,
        ...apiParams
      } = params;
      const res = await axios.get(`/program/admin`, {
        params: { ...apiParams, status: params.status?.join(',') },
      });
      return programAdminSchema.parse(res.data.data);
    },
    enabled: params.enabled,
    placeholderData: params.keepPrevious ? keepPreviousData : undefined,
  });
};

/**
 * GET /program/admin?keyword= — 유형과 상관없이 프로그램을 제목·id 로 찾는다. 메뉴 검색 패널이 입력마다
 * 부르므로 요청을 취소할 수 있게 signal 을 받는다. 이 API 는 page 를 1부터 센다.
 */
export const fetchAdminPrograms = async (
  keyword: string,
  size: number,
  signal?: AbortSignal,
) => {
  const res = await axios.get(`/program/admin`, {
    params: { keyword, page: 1, size },
    signal,
  });
  return programAdminSchema.parse(res.data.data).programList;
};

export const useGetProgramRecommend = () => {
  return useQuery({
    queryKey: ['useGetProgramRecommend'],
    queryFn: async () => {
      const res = await axios.get(`/program/recommend`);
      return programRecommendSchema.parse(res.data.data);
    },
  });
};

export const useGetChallengeQueryKey = 'challenge';

export const useGetChallengeQuery = ({
  challengeId,
  enabled,
  refetchOnWindowFocus = true,
}: {
  challengeId: number;
  enabled?: boolean;
  refetchOnWindowFocus?: boolean;
}) => {
  return useQuery({
    enabled,
    refetchOnWindowFocus,
    queryKey: [useGetChallengeQueryKey, challengeId],
    queryFn: async () => {
      const res = await axios.get(`/challenge/${challengeId}`);
      return getChallengeIdSchema.parse(res.data.data);
    },
  });
};

export const getChallengeNotionUrlQueryKey = (
  challengeId: string | undefined,
) => ['challenge-notion-url', challengeId];

export const challengeNotionUrlSchema = z.object({
  /** 대시보드 대신 이동할 링크. 대시보드를 쓰는 챌린지면 null */
  notionUrl: z.string().nullable(),
  /** 인적성 플랫폼 상품 코드. 이 필드가 없는 이전 서버도 받는다 */
  learningProductCode: z.string().nullish(),
});

/**
 * 대시보드 이동 링크와 인적성 플랫폼 상품 코드.
 * 챌린지 상세 API 는 로그인 없이 열려서 이 값을 싣지 않는다. 어드민 전용 API 로 따로 받는다
 */
export const useChallengeNotionUrlQuery = (challengeId: string | undefined) => {
  return useQuery({
    enabled: Boolean(challengeId),
    refetchOnWindowFocus: false,
    queryKey: getChallengeNotionUrlQueryKey(challengeId),
    queryFn: async () => {
      const res = await axiosV2.get(
        `/admin/challenge/${challengeId}/notion-url`,
      );
      return challengeNotionUrlSchema.parse(res.data.data);
    },
  });
};

/** 1회용으로 사용하기 위한 함수 */
export const getChallenge = async (challengeId: number) => {
  const res = await axios.get(`/challenge/${challengeId}`);
  return getChallengeIdSchema.parse(res.data.data);
};

export const usePostChallengeMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: CreateChallengeReq) => {
      const res = await axios.post(`/challenge`, data);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

/** 챌린지 상세 조회 */
export const useChallengeQuery = (challengeId?: string | number) => {
  return useQuery({
    queryKey: ['useChallengeQuery', challengeId],
    queryFn: async () => {
      const res = await axios.get(`/challenge/${challengeId}`);
      return getChallengeIdPrimitiveSchema.parse(res.data.data);
    },
    enabled: !!challengeId,
  });
};

export const usePatchChallengeMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: UpdateChallengeReq & { challengeId: number }) => {
      const { challengeId, ...rest } = data;
      const res = await axios.patch(`/challenge/${challengeId}`, rest);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useDeleteChallengeMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (challengeId: number) => {
      const res = await axios.delete(`/challenge/${challengeId}`);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useGetLiveQueryKey = 'useGetLiveQueryKey';

export const useGetLiveQuery = ({
  liveId,
  enabled,
}: {
  liveId: number;
  enabled?: boolean;
}) => {
  return useQuery({
    enabled,
    queryKey: [useGetLiveQueryKey, liveId],
    queryFn: async () => {
      const res = await axios.get(`/live/${liveId}`);
      return getLiveIdSchema.parse(res.data.data);
    },
  });
};

/** 1회용으로 사용하기 위한 함수 */
export const getLive = async (liveId: number) => {
  const res = await axios.get(`/live/${liveId}`);
  return getLiveIdSchema.parse(res.data.data);
};

export const usePostLiveMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: CreateLiveReq) => {
      const res = await axios.post(`/live`, data);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const usePatchLiveMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: UpdateLiveReq & { liveId: number }) => {
      const { liveId, ...rest } = data;
      const res = await axios.patch(`/live/${liveId}`, rest);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useDeleteLiveMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (liveId: number) => {
      const res = await axios.delete(`/live/${liveId}`);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useGetLiveFaq = (liveId: number | string) => {
  return useQuery({
    queryKey: ['useGetLiveFaq', liveId],
    queryFn: async () => {
      const res = await axios.get(`/live/${liveId}/faqs`);
      return faqSchema.parse(res.data.data);
    },
  });
};

export const useGetGuidebookQueryKey = 'useGetGuidebookQueryKey';

export const useGetGuidebookQuery = ({
  guidebookId,
  enabled,
}: {
  guidebookId: number;
  enabled?: boolean;
}) => {
  return useQuery({
    enabled,
    queryKey: [useGetGuidebookQueryKey, guidebookId],
    queryFn: async () => {
      const res = await axios.get(`/guidebook/${guidebookId}`);
      return getGuidebookIdSchema.parse(res.data.data);
    },
  });
};

/** GET /api/v1/guidebooks/{guidebookId} 가이드북 상세 조회 (유저용: 자료정보 X) */
export const fetchPublicGuidebookData = async (
  guidebookId: string,
): Promise<PublicGuidebookSchema> => {
  const res = await fetch(
    `${import.meta.env.VITE_SERVER_API}/guidebooks/${guidebookId}`,
  );

  if (!res.ok) {
    throw new Error('가이드북 상세 조회에 실패했습니다.');
  }

  const data = await res.json();
  return getPublicGuidebookSchema.parse(data.data);
};

/** 1회용으로 사용하기 위한 함수 */
export const getGuidebook = async (guidebookId: number) => {
  const res = await axios.get(`/guidebook/${guidebookId}`);
  return getGuidebookIdSchema.parse(res.data.data);
};

export const usePostGuidebookMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: CreateGuidebookReq) => {
      const res = await axios.post(`/guidebook`, data);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const usePatchGuidebookMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: UpdateGuidebookReq & { guidebookId: number }) => {
      const { guidebookId, ...rest } = data;
      const res = await axios.patch(`/guidebook/${guidebookId}`, rest);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

/** DELETE /guidebook/{id} 가이드북 삭제 */
export const useDeleteGuidebookMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (guidebookId: number) => {
      const res = await axios.delete(`/guidebook/${guidebookId}`);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useGetVodQueryKey = 'useGetVodQueryKey';

export const useGetVodQuery = ({
  vodId,
  enabled,
}: {
  vodId: number;
  enabled?: boolean;
}) => {
  return useQuery({
    enabled,
    queryKey: [useGetVodQueryKey, vodId],
    queryFn: async () => {
      const res = await axios.get(`/vod/${vodId}`);
      return getVodIdSchema.parse(res.data.data);
    },
  });
};

/** 1회용으로 사용하기 위한 함수 (어드민) */
export const getVod = async (vodId: number) => {
  const res = await axios.get(`/vod/${vodId}`);
  return getVodIdSchema.parse(res.data.data);
};

/** GET /api/v1/vods/{vodId} VOD 상세 조회 (사용자용: 자료정보 X) */
export const fetchPublicVodData = async (
  vodId: string,
): Promise<PublicVodSchema> => {
  const res = await fetch(`${import.meta.env.VITE_SERVER_API}/vods/${vodId}`);

  if (!res.ok) {
    throw new Error('VOD 상세 조회에 실패했습니다.');
  }

  const data = await res.json();
  return getPublicVodSchema.parse(data.data);
};

export const usePostVodMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: CreateVodReq) => {
      const res = await axios.post(`/vod`, data);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const usePatchVodMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (data: UpdateVodReq & { vodId: number }) => {
      const { vodId, ...rest } = data;
      const res = await axios.patch(`/vod/${vodId}`, rest);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useDeleteVodMutation = ({
  errorCallback,
  successCallback,
}: {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
} = {}) => {
  return useMutation({
    mutationFn: async (vodId: number) => {
      const res = await axios.delete(`/vod/${vodId}`);
      return res.data as unknown;
    },
    onSuccess: successCallback,
    onError: errorCallback,
  });
};

export const useGetLiveTitle = (liveId: number | string) => {
  return useQuery({
    queryKey: [liveId, 'useGetLiveTitle'],
    queryFn: async () => {
      const res = await axios.get(`/live/${liveId}/title`);
      return liveTitleSchema.parse(res.data.data);
    },
  });
};

// 프로그램 배너 목록 조회
const getProgramBannerListQueryKey = ['useGetProgramBannerListQueryKey'];

export const useGetProgramBannerListQuery = () => {
  return useQuery({
    queryKey: getProgramBannerListQueryKey,
    queryFn: async () => {
      const res = await axios.get('/banner/admin', {
        params: {
          type: 'PROGRAM',
        },
      });
      return programBannerAdminListSchema.parse(res.data.data);
    },
  });
};

// 유저단 프로그램 배너 목록 조회
const getUserProgramBannerListQueryKey = [
  'useGetUserProgramBannerListQueryKey',
];

export const useGetUserProgramBannerListQuery = () => {
  return useQuery({
    queryKey: getUserProgramBannerListQueryKey,
    queryFn: async () => {
      const res = await axios.get('/banner', {
        params: {
          type: 'PROGRAM',
        },
      });
      return programBannerUserListSchema.parse(res.data.data);
    },
  });
};

// 프로그램 배너 상세 조회
export const getProgramBannerDetailQueryKey = (bannerId: number) => [
  'banner',
  'admin',
  bannerId,
];

export const useGetProgramBannerDetailQuery = (bannerId: number) => {
  return useQuery({
    queryKey: getProgramBannerDetailQueryKey(bannerId),
    queryFn: async () => {
      const res = await axios.get(`/banner/admin/${bannerId}`, {
        params: {
          type: 'PROGRAM',
        },
      });
      return programBannerAdminDetailSchema.parse(res.data.data);
    },
  });
};

// 프로그램 배너 등록
export const useCreateProgramBannerMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await axios.post('/banner', formData, {
        params: {
          type: 'PROGRAM',
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...getProgramBannerListQueryKey],
      });
      return onSuccess && onSuccess();
    },
    onError: (error) => {
      return onError && onError(error);
    },
  });
};

// 프로그램 배너 수정
export const useEditProgramBannerMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bannerId,
      formData,
    }: {
      bannerId: number;
      formData: FormData;
    }) => {
      const res = await axios.patch(`/banner/${bannerId}`, formData, {
        params: {
          type: 'PROGRAM',
        },
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return { data: res.data, bannerId };
    },
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: getProgramBannerDetailQueryKey(data.bannerId),
      });
      await queryClient.invalidateQueries({
        queryKey: getProgramBannerListQueryKey,
      });
      return onSuccess && onSuccess();
    },
    onError: (error) => {
      return onError && onError(error);
    },
  });
};

// 프로그램 배너 삭제
export const useDeleteProgramBannerMutation = ({
  onSuccess,
  onError,
}: {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bannerId: number) => {
      const res = await axios.delete(`/banner/${bannerId}`, {
        params: {
          type: 'PROGRAM',
        },
      });
      return res.data;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [...getProgramBannerListQueryKey],
      });
      return onSuccess && onSuccess();
    },
    onError: (error) => {
      return onError && onError(error);
    },
  });
};

export const fetchChallenge = async (
  id: string | number,
): Promise<ChallengeIdSchema> => {
  const data = await client<ChallengeIdSchema>(`/v1/challenge/${id}`, {
    method: 'GET',
  });
  return getChallengeIdSchema.parse(data);
};

export const fetchLive = async (id: string | number): Promise<LiveIdSchema> => {
  const data = await client<LiveIdSchema>(`/v1/live/${id}`, {
    method: 'GET',
  });
  return getLiveIdSchema.parse(data);
};

export const fetchProgram = async (params: {
  type?: ProgramTypeUpperCase[];
  classification?: ProgramClassification[];
  status?: ProgramStatus[];
  startDate?: string;
  endDate?: string;
  page: number | string;
  size: number | string;
}): Promise<Program> => {
  const data = await client<Program>('/v1/program', {
    method: 'GET',
    params: {
      ...params,
      type: params.type?.join(',') ?? '',
      classification: params.classification?.join(',') ?? '',
      status: params.status?.join(',') ?? '',
      page: String(params.page),
      size: String(params.size),
    },
  });

  return programSchema.parse(data);
};

export const getChallengeByKeyword = async (keyword: string) => {
  // 챌린지 가져오기
  const programs = await fetchProgram({
    page: 1,
    size: 10,
    type: [ProgramTypeEnum.enum.CHALLENGE],
    status: [ProgramStatusEnum.enum.PROCEEDING],
  });

  const filtered = programs.programList.filter((item) =>
    item.programInfo.title?.includes(keyword),
  );

  if (filtered.length === 0) return undefined;

  // 모집 마감일 제일 빠른 챌린지 찾기
  filtered.sort(
    (a, b) =>
      new Date(a.programInfo.deadline ?? '').getTime() -
      new Date(b.programInfo.deadline ?? '').getTime(),
  );

  return filtered[0];
};
