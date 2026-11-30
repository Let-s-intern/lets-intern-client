import axiosV2 from '@/utils/axiosV2';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  aiAccountListSchema,
  CreateAiAccountReq,
  UpdateAiAccountReq,
} from './aiAccountSchema';

/**
 * AI 계정 화이트리스트 어드민 API (LC-3689).
 *
 * 경로가 `/api/v2/admin/**` 이라 서버 시큐리티가 ADMIN 권한을 요구한다.
 * 그래서 v1 이 아니라 `axiosV2` 로 부른다.
 */
const AI_ACCOUNT_PATH = '/admin/ai-accounts';

export const aiAccountQueryKey = ['ai-accounts'];

export const useAiAccountListQuery = () =>
  useQuery({
    queryKey: aiAccountQueryKey,
    queryFn: async () => {
      const res = await axiosV2.get(AI_ACCOUNT_PATH);
      return aiAccountListSchema.parse(res.data.data);
    },
  });

interface MutationCallbacks {
  successCallback?: () => void;
  errorCallback?: (error: Error) => void;
}

export const useCreateAiAccount = ({
  successCallback,
  errorCallback,
}: MutationCallbacks = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (req: CreateAiAccountReq) => {
      const res = await axiosV2.post(AI_ACCOUNT_PATH, req);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: aiAccountQueryKey });
      successCallback?.();
    },
    onError: (error: Error) => errorCallback?.(error),
  });
};

export const useToggleAiAccountActive = ({
  successCallback,
  errorCallback,
}: MutationCallbacks = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, isActive }: UpdateAiAccountReq) => {
      const res = await axiosV2.patch(`${AI_ACCOUNT_PATH}/${id}`, {
        isActive,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: aiAccountQueryKey });
      successCallback?.();
    },
    onError: (error: Error) => errorCallback?.(error),
  });
};

export const useDeleteAiAccount = ({
  successCallback,
  errorCallback,
}: MutationCallbacks = {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await axiosV2.delete(`${AI_ACCOUNT_PATH}/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: aiAccountQueryKey });
      successCallback?.();
    },
    onError: (error: Error) => errorCallback?.(error),
  });
};
