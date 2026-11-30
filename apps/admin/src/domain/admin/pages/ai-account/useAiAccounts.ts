import { ApiError } from '@letscareer/api';
import { isAxiosError } from 'axios';
import { useState } from 'react';

import {
  useAiAccountListQuery,
  useCreateAiAccount,
  useDeleteAiAccount,
  useToggleAiAccountActive,
} from '@/api/aiAccount';
import type { AiAccount } from '@/api/aiAccountSchema';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';

/**
 * AI 계정 화이트리스트 화면의 상태 (LC-3689).
 *
 * 조회·등록·활성 여부 변경·삭제를 한 훅에 둔다. 넷 다 같은 목록을 다시 읽어야 화면이 맞다.
 */

// 공용 axios 는 응답 오류를 ApiError 로 다시 포장하지만, 일부는 axios 오류 그대로다.
const getErrorStatus = (error: Error) => {
  if (error instanceof ApiError) return error.status;
  if (isAxiosError(error)) return error.response?.status;
  return undefined;
};

/**
 * 서버 오류를 운영이 고칠 수 있는 문구로 바꾼다.
 *
 * 없는 이메일(404)과 이미 등록된 계정(409)은 입력을 고치면 되는 사유라 따로 적는다.
 * 그 밖의 사유(어드민이 아닌 계정 등)는 서버 문구를 그대로 보여준다.
 */
export const getCreateErrorMessage = (error: Error) => {
  const status = getErrorStatus(error);
  if (status === 404) {
    return '해당 이메일의 사용자를 찾을 수 없습니다. 이메일을 확인해 주세요.';
  }
  if (status === 409) return '이미 등록된 AI 계정입니다.';
  return `등록에 실패했습니다: ${error.message}`;
};

const useAiAccounts = () => {
  const { snackbar } = useAdminSnackbar();

  const { data, isLoading, isError } = useAiAccountListQuery();

  const [email, setEmail] = useState('');
  const [memo, setMemo] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);

  const { mutate: create, isPending: isCreating } = useCreateAiAccount({
    successCallback: () => {
      setEmail('');
      setMemo('');
      setCreateError(null);
      snackbar('AI 계정으로 등록했습니다.');
    },
    errorCallback: (error) => {
      console.error('[useAiAccounts] create failed', error);
      setCreateError(getCreateErrorMessage(error));
    },
  });

  const submitCreate = () => {
    // 응답을 기다리는 동안 다시 누르면 같은 계정이 두 번 요청된다.
    if (isCreating) return;

    if (!email.trim()) {
      setCreateError('이메일을 입력해 주세요.');
      return;
    }

    setCreateError(null);
    create({ email: email.trim(), memo: memo.trim() || undefined });
  };

  const { mutate: toggle, isPending: isToggling } = useToggleAiAccountActive({
    // 낙관적 갱신을 하지 않으므로 실패하면 화면은 그대로다. 알림이 없으면 안 바뀌는 이유를 모른다.
    errorCallback: (error) => {
      console.error('[useAiAccounts] toggle failed', error);
      snackbar('활성 여부를 변경하지 못했습니다.');
    },
  });

  const toggleActive = (item: AiAccount) =>
    toggle({ id: item.id, isActive: !item.isActive });

  /** 삭제 확인 중인 항목. 확인 모달에 어떤 계정을 지우는지 적어야 해서 항목을 통째로 든다. */
  const [itemForDeleting, setItemForDeleting] = useState<AiAccount | null>(
    null,
  );

  const { mutate: remove, isPending: isDeleting } = useDeleteAiAccount({
    successCallback: () => {
      setItemForDeleting(null);
      snackbar('AI 계정을 삭제했습니다.');
    },
    errorCallback: (error) => {
      console.error('[useAiAccounts] delete failed', error);
      // 모달을 닫지 않는다. 닫아 버리면 지워진 줄 알고 넘어간다.
      snackbar(`삭제하지 못했습니다: ${error.message}`);
    },
  });

  const confirmDelete = () => {
    if (!itemForDeleting) return;
    remove(itemForDeleting.id);
  };

  return {
    accounts: data ?? [],
    isLoading,
    isError,
    email,
    setEmail,
    memo,
    setMemo,
    createError,
    isCreating,
    submitCreate,
    isToggling,
    toggleActive,
    itemForDeleting,
    isDeleting,
    askDelete: setItemForDeleting,
    cancelDelete: () => setItemForDeleting(null),
    confirmDelete,
  };
};

export default useAiAccounts;
