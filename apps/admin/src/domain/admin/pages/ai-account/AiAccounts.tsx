import WarningModal from '@/common/alert/WarningModal';
import TableLayout from '@/domain/admin/ui/table/TableLayout';
import dayjs from '@/lib/dayjs';

import useAiAccounts from './useAiAccounts';

/**
 * AI 계정 화이트리스트 (LC-3689).
 *
 * 여기에 등록된 활성 계정이 챌린지 1:1 문의 답변을 저장하면 서버가 그 답변을 AI 답변으로 기록한다.
 */

const LABEL_CLASS = 'text-xsmall14 font-medium';
const INPUT_CLASS =
  'rounded-xxs border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-primary';

const formatDate = (value: string | null | undefined) =>
  value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';

const AiAccounts = () => {
  const {
    accounts,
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
    askDelete,
    cancelDelete,
    confirmDelete,
  } = useAiAccounts();

  return (
    <>
      <TableLayout title="AI 계정 관리">
        <p className="px-3 text-sm text-neutral-40">
          여기에 등록한 활성 계정이 문의 답변을 저장하면 어드민 문의 목록에 AI
          답변으로 표시됩니다. 어드민 권한이 있는 계정만 등록할 수 있습니다.
          비활성화하거나 삭제해도 이미 저장된 답변의 AI 표시는 그대로입니다.
        </p>

        <form
          className="flex flex-wrap items-end gap-3 px-3 py-2"
          onSubmit={(e) => {
            e.preventDefault();
            submitCreate();
          }}
        >
          <div className="flex flex-col gap-1">
            <label className={LABEL_CLASS} htmlFor="ai-account-email">
              이메일
            </label>
            <input
              id="ai-account-email"
              className={`${INPUT_CLASS} w-72`}
              value={email}
              placeholder="mcp@admin.com"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={LABEL_CLASS} htmlFor="ai-account-memo">
              메모
            </label>
            <input
              id="ai-account-memo"
              className={`${INPUT_CLASS} w-72`}
              value={memo}
              placeholder="챌린지 문의 AI 답변"
              onChange={(e) => setMemo(e.target.value)}
            />
          </div>
          <button
            type="submit"
            disabled={isCreating}
            className="rounded-xxs border border-primary bg-white px-4 py-2 text-xsmall14 text-primary disabled:opacity-50"
          >
            등록
          </button>
        </form>
        {createError && (
          <p role="alert" className="px-3 text-sm text-red-500">
            {createError}
          </p>
        )}

        {/*
          못 읽은 것과 등록된 것이 없는 것을 가른다. 조회 실패를 빈 목록으로 보여주면
          운영은 "등록된 게 없다"로 읽고 이미 있는 계정을 다시 등록한다.
        */}
        {isLoading ? (
          <p className="py-10 text-center text-sm text-neutral-40">
            불러오는 중...
          </p>
        ) : isError ? (
          <p className="py-10 text-center text-sm text-neutral-40">
            AI 계정 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.
          </p>
        ) : accounts.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-40">
            등록된 AI 계정이 없습니다.
          </p>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b bg-neutral-100 text-left">
                <th className="px-3 py-2">이메일</th>
                <th className="px-3 py-2">메모</th>
                <th className="px-3 py-2">활성화</th>
                <th className="px-3 py-2">등록일</th>
                <th className="px-3 py-2">관리</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="px-3 py-2">{item.email}</td>
                  <td className="px-3 py-2">{item.memo || '-'}</td>
                  <td className="px-3 py-2">
                    {/* 상태를 글자로도 적는다. 스위치 모양만으로는 켜진 쪽을 사람마다 다르게 읽는다. */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.isActive}
                      aria-label={`${item.email} 활성화`}
                      disabled={isToggling}
                      onClick={() => toggleActive(item)}
                      className={`rounded-xxs border px-3 py-1 text-xs disabled:opacity-50 ${
                        item.isActive
                          ? 'border-primary text-primary'
                          : 'border-neutral-300 text-neutral-500'
                      }`}
                    >
                      {item.isActive ? '활성' : '비활성'}
                    </button>
                  </td>
                  <td className="px-3 py-2">{formatDate(item.createDate)}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      aria-label={`${item.email} 삭제`}
                      onClick={() => askDelete(item)}
                      className="rounded-xxs border border-red-300 px-3 py-1 text-xs text-red-500"
                    >
                      삭제
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </TableLayout>

      <WarningModal
        isOpen={itemForDeleting !== null}
        isLoading={isDeleting}
        title="AI 계정 삭제"
        content={
          itemForDeleting
            ? `${itemForDeleting.email} 을(를) AI 계정에서 삭제하시겠습니까? 이미 저장된 답변의 AI 표시는 그대로 남습니다.`
            : ''
        }
        confirmText="삭제"
        onConfirm={confirmDelete}
        onCancel={cancelDelete}
      />
    </>
  );
};

export default AiAccounts;
