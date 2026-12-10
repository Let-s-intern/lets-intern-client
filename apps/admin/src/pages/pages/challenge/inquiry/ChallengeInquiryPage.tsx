import {
  AnswerStatus,
  ChallengeQuestionItem,
  useAllChallengeQuestionsQuery,
  useDeleteQuestionMutation,
  useToggleVisibilityMutation,
} from '@/api/challenge-question/challengeQuestion';
import WarningModal from '@/common/alert/WarningModal';
import EmptyContainer from '@/common/container/EmptyContainer';
import LoadingContainer from '@/common/loading/LoadingContainer';
import AiAnswerBadge from '@/domain/admin/challenge/inquiry/ui/AiAnswerBadge';
import AiSettingsButton from '@/domain/admin/challenge/inquiry/ui/AiSettingsButton';
import TableLayout from '@/domain/admin/ui/table/TableLayout';
import MuiPagination from '@/domain/program/pagination/MuiPagination';
import { usePageableWithSearchParams } from '@/hooks/usePageableWithSearchParams';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

type Tab = 'all' | 'WAITING' | 'COMPLETED';

const tabs: { id: Tab; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'WAITING', label: '답변 대기' },
  { id: 'COMPLETED', label: '답변 완료' },
];

const ChallengeInquiryPage = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('all');
  const [deleteTarget, setDeleteTarget] = useState<{
    challengeId: number;
    questionId: number;
  } | null>(null);

  const { pageable, setPageable, handlePageChange } =
    usePageableWithSearchParams({ defaultPage: 1, defaultSize: 20 });

  const answerStatus: AnswerStatus | undefined =
    activeTab === 'all' ? undefined : activeTab;

  const { data, isLoading } = useAllChallengeQuestionsQuery({
    answerStatus,
    page: pageable.page,
    size: pageable.size,
  });
  const questions = data?.questionList ?? [];
  const pageInfo = data?.pageInfo;

  const { mutate: toggleVisibility } = useToggleVisibilityMutation();
  const { mutate: deleteQuestion, isPending: isDeleting } =
    useDeleteQuestionMutation();

  const columns = useMemo<GridColDef<ChallengeQuestionItem>[]>(
    () => [
      {
        field: 'id',
        headerName: 'id',
        width: 70,
        headerAlign: 'center',
        align: 'center',
      },
      {
        field: 'answerStatus',
        headerName: '답변 상태',
        width: 170,
        valueGetter: (value) =>
          value === 'WAITING' ? '답변 대기' : '답변 완료',
        // AI 가 남긴 답변에만 표시를 붙인다. 사람 답변과 답변 대기에는 붙이지 않는다
        renderCell: ({ row, formattedValue }) => (
          <div className="flex h-full items-center gap-2">
            <span>{formattedValue}</span>
            {row.answeredByAi && <AiAnswerBadge />}
          </div>
        ),
      },
      {
        field: 'isAnswerRead',
        headerName: '유저읽음',
        width: 80,
        headerAlign: 'center',
        align: 'center',
        // 공개된 답변이 있을 때만 읽음/안읽음이 의미가 있다
        renderCell: ({ row }) => {
          const hasVisibleAnswer = Boolean(row.answer) && row.isVisible;
          if (!hasVisibleAnswer)
            return <span className="text-neutral-400">-</span>;
          return row.isAnswerRead ? (
            <span className="text-xs font-bold text-primary">O</span>
          ) : (
            <span className="text-xs font-bold text-red-500">X</span>
          );
        },
      },
      { field: 'title', headerName: '문의 제목', flex: 1 },
      {
        field: 'challengeTitle',
        headerName: '챌린지 명',
        width: 300,
        valueGetter: (value) => value ?? '-',
      },
      {
        field: 'createDate',
        headerName: '문의 등록일시',
        width: 170,
        // 서버는 2026-08-21T16:11:30.865465 로 내려준다. 날짜와 시:분까지 보여준다
        valueGetter: (value: string | null | undefined) =>
          value ? `${value.slice(0, 10)} ${value.slice(11, 16)}` : '-',
      },
      {
        field: 'answer',
        headerName: '답변 등록',
        width: 120,
        align: 'center',
        headerAlign: 'center',
        renderCell: ({ row }) => (
          <button
            className="rounded bg-primary px-3 py-1 text-xs text-white"
            onClick={() =>
              navigate(
                `/challenge/inquiry/${row.challengeId}/${row.id}/answer`,
                { state: { question: row } },
              )
            }
          >
            이동
          </button>
        ),
      },
      {
        field: 'isVisible',
        headerName: '노출여부',
        width: 90,
        headerAlign: 'center',
        align: 'center',
        renderCell: ({ row }) => (
          <input
            type="checkbox"
            checked={row.isVisible}
            onChange={(e) =>
              toggleVisibility({
                challengeId: row.challengeId,
                questionId: row.id,
                isVisible: e.target.checked,
              })
            }
          />
        ),
      },
      {
        field: 'management',
        headerName: '관리',
        width: 160,
        headerAlign: 'center',
        sortable: false,
        renderCell: ({ row }) => (
          <div className="flex h-full items-center justify-center gap-2">
            <button
              className="rounded border border-blue-500 px-3 py-1 text-xs text-blue-500"
              onClick={() =>
                navigate(
                  `/challenge/inquiry/${row.challengeId}/${row.id}/answer`,
                  { state: { question: row } },
                )
              }
            >
              수정
            </button>
            <button
              className="rounded border border-red-500 px-3 py-1 text-xs text-red-500"
              onClick={() =>
                setDeleteTarget({
                  challengeId: row.challengeId,
                  questionId: row.id,
                })
              }
            >
              삭제
            </button>
          </div>
        ),
      },
    ],
    [navigate, toggleVisibility],
  );

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    setPageable((prev) => ({ ...prev, page: 1 }));
  };

  const renderContent = () => {
    if (isLoading) return <LoadingContainer />;
    if (questions.length === 0) return <EmptyContainer />;
    return (
      <DataGrid
        autoHeight
        rows={questions}
        columns={columns}
        hideFooter
        disableRowSelectionOnClick
      />
    );
  };

  return (
    <>
      <TableLayout
        title="챌린지 1:1 문의"
        tabs={
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm">
              {tabs.map((tab, i) => (
                <React.Fragment key={tab.id}>
                  {i > 0 && <span className="text-gray-300">|</span>}
                  <button
                    className={
                      activeTab === tab.id ? 'text-primary' : 'text-neutral-40'
                    }
                    onClick={() => handleTabChange(tab.id)}
                  >
                    {tab.label}
                  </button>
                </React.Fragment>
              ))}
            </div>
            <AiSettingsButton />
          </div>
        }
      >
        <div className="w-full pb-24">
          {renderContent()}
          {pageInfo && pageInfo.totalPages > 1 && (
            <MuiPagination
              className="mt-4"
              pageInfo={pageInfo}
              page={pageable.page}
              onChange={handlePageChange}
            />
          )}
        </div>
      </TableLayout>

      <WarningModal
        isOpen={deleteTarget !== null}
        title="문의 답변 삭제"
        content="정말로 이 문의 답변을 삭제하시겠습니까?"
        confirmText="삭제"
        isLoading={isDeleting}
        onConfirm={() => {
          if (deleteTarget) {
            deleteQuestion(deleteTarget, {
              onSuccess: () => setDeleteTarget(null),
            });
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default ChallengeInquiryPage;
