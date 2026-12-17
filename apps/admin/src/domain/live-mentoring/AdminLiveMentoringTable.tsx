import { useState } from 'react';
import { Button } from '@mui/material';

import {
  useAdminLiveMentoringListQuery,
  useCloseLiveMentoringOpeningMutation,
} from '@/api/live-mentoring/liveMentoring';
import type { AdminLiveMentoring } from '@/api/live-mentoring/liveMentoringSchema';
import MuiPagination from '@/domain/program/pagination/MuiPagination';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import ConfirmActionDialog, {
  type PendingAction,
} from './ui/ConfirmActionDialog';
import AdminLiveMentoringSettingsDialog from './settings/AdminLiveMentoringSettingsDialog';
import MentorPickerDialog from './settings/MentorPickerDialog';
import ForceOpenDialog from './opening/ForceOpenDialog';
import AdminLiveMentoringSlotDialog from './slots/AdminLiveMentoringSlotDialog';
import PriceEditModal from './ui/PriceEditModal';
import ThumbnailEditModal from './ui/ThumbnailEditModal';
import {
  CATEGORY_LABELS,
  CLOSE_REASON_LABELS,
  durationPricesLabel,
  formatDateTime,
  OPENING_BADGE,
  publicDetailUrl,
  OPENING_FILTERS,
} from './constants';
import { errorMessage } from './utils/errorMessage';

const PAGE_SIZE = 20;

const headerCellClass =
  'whitespace-nowrap px-4 py-3 text-left text-xs font-medium text-neutral-40';
const bodyCellClass = 'px-4 py-3 text-sm text-neutral-10 align-top';

interface AdminLiveMentoringTableProps {
  /**
   * 이 멘토의 참여자만 보러 가기. 주면 행마다 버튼을 내건다.
   * 참여자 탭으로 넘기는 것은 페이지가 한다(URL 로 유지해야 새로고침에도 남는다).
   */
  onSelectMentor?: (mentorId: number) => void;
  /** 이 멘토의 멘토 페이지 후기를 관리하러 가기. 주면 행마다 버튼을 내건다. */
  onSelectMentorReviews?: (mentorId: number) => void;
  /** 멘토 정보 수정 모달 열기. 주면 멘토 이름 밑에 버튼을 내건다. 모달은 페이지가 띄운다. */
  onEditMentor?: (mentorId: number) => void;
  /** 1:1 상세페이지 수정 화면으로 가기. 주면 「멘토 수정」 옆에 버튼을 내건다. */
  onEditDetailPage?: (mentorId: number) => void;
}

/**
 * 관리자 라이브 멘토링 상품 목록.
 *
 * 승인은 멘토가 검토 제출 시 자가승인으로 처리되고, 서버가 같은 트랜잭션에서
 * 개설까지 만든다. 관리자는 승인·반려하지 않는다. 대신 멘토를 대신해 상품 설정·개설·
 * 일정 열기/삭제를 하고, 열린 개설을 강제 종료할 수 있다(LC-3757).
 */
const AdminLiveMentoringTable = ({
  onSelectMentor,
  onSelectMentorReviews,
  onEditMentor,
  onEditDetailPage,
}: AdminLiveMentoringTableProps = {}) => {
  const { snackbar } = useAdminSnackbar();
  const [opened, setOpened] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [thumbnailTarget, setThumbnailTarget] =
    useState<AdminLiveMentoring | null>(null);
  const [priceTarget, setPriceTarget] = useState<AdminLiveMentoring | null>(
    null,
  );
  const [settingsMentorId, setSettingsMentorId] = useState<number | null>(null);
  const [isPickingMentor, setIsPickingMentor] = useState(false);
  const [openTarget, setOpenTarget] = useState<AdminLiveMentoring | null>(null);
  const [slotTarget, setSlotTarget] = useState<AdminLiveMentoring | null>(null);

  const { data, isLoading, isError } = useAdminLiveMentoringListQuery({
    opened,
    page,
    size: PAGE_SIZE,
  });

  const { mutate: closeOpening, isPending: isClosing } =
    useCloseLiveMentoringOpeningMutation();
  const isMutating = isClosing;

  const handleFilterChange = (next: boolean | undefined) => {
    setOpened(next);
    setPage(1);
  };

  const runPendingAction = () => {
    if (!pendingAction) return;

    closeOpening(pendingAction.openingId, {
      onSuccess: () => {
        snackbar('개설을 종료했습니다.');
        setPendingAction(null);
      },
      onError: (error: unknown) => {
        snackbar(errorMessage(error));
        setPendingAction(null);
      },
    });
  };

  const rows = data?.liveMentoringList ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="상태 필터"
          className="flex flex-wrap gap-2"
        >
          {OPENING_FILTERS.map((filter) => {
            const active = opened === filter.value;
            return (
              <button
                key={filter.label}
                type="button"
                aria-pressed={active}
                onClick={() => handleFilterChange(filter.value)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'border-primary bg-primary-10 text-primary'
                    : 'border-neutral-80 text-neutral-40'
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <Button variant="contained" onClick={() => setIsPickingMentor(true)}>
          새 상품 만들기
        </Button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-neutral-80">
        <table className="w-full min-w-[1180px] border-collapse">
          <thead className="border-b border-neutral-80 bg-neutral-95">
            <tr>
              <th className={headerCellClass}>멘토</th>
              <th className={headerCellClass}>상품명</th>
              <th className={headerCellClass}>썸네일</th>
              <th className={headerCellClass}>상태</th>
              <th className={headerCellClass}>타입</th>
              <th className={headerCellClass}>상세</th>
              <th className={headerCellClass}>가격</th>
              <th className={headerCellClass}>최종 수정</th>
              <th className={headerCellClass}>관리</th>
            </tr>
          </thead>
          <tbody>
            {isError ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-16 text-center text-xsmall14 text-neutral-40"
                >
                  목록을 불러오지 못했습니다.
                </td>
              </tr>
            ) : isLoading ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-16 text-center text-xsmall14 text-neutral-40"
                >
                  불러오는 중...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td
                  colSpan={9}
                  className="py-16 text-center text-xsmall14 text-neutral-40"
                >
                  해당 조건의 상품이 없습니다.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const opening = row.currentOpening;
                const badge =
                  opening?.status === 'OPEN'
                    ? OPENING_BADGE.open
                    : OPENING_BADGE.notOpen;
                return (
                  <tr
                    key={row.liveMentoringId}
                    className="border-b border-neutral-90 last:border-b-0"
                  >
                    <td className={bodyCellClass}>
                      <div className="flex items-center gap-2">
                        {row.mentorProfileImage && (
                          <img
                            src={row.mentorProfileImage}
                            alt=""
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                          />
                        )}
                        <div className="flex flex-col items-start gap-1">
                          <span className="whitespace-nowrap">
                            {row.mentorNickname ?? `멘토 #${row.mentorId}`}
                          </span>
                          {onEditMentor && (
                            <button
                              type="button"
                              onClick={() => onEditMentor(row.mentorId)}
                              className="whitespace-nowrap text-xs text-primary underline"
                            >
                              멘토 수정
                            </button>
                          )}
                          {onEditDetailPage && (
                            <button
                              type="button"
                              onClick={() => onEditDetailPage(row.mentorId)}
                              className="whitespace-nowrap text-xs text-primary underline"
                            >
                              상세페이지 수정
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSettingsMentorId(row.mentorId)}
                            className="whitespace-nowrap text-xs text-primary underline"
                          >
                            상품 설정
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className={`${bodyCellClass} break-keep`}>
                      <div className="flex flex-col gap-0.5">
                        <span>{row.title ?? '-'}</span>
                        {/* 승인 전에도 열린다 — 운영자가 실제 화면을 직접 확인할 수 있다. */}
                        <a
                          href={publicDetailUrl(row.mentorId)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-fit text-xs text-primary underline"
                        >
                          공개 페이지 보기
                        </a>
                      </div>
                    </td>
                    <td className={bodyCellClass}>
                      <div className="flex flex-col items-start gap-1">
                        {row.thumbnail ? (
                          <img
                            src={row.thumbnail}
                            alt={`${row.mentorNickname ?? `멘토 #${row.mentorId}`} 썸네일`}
                            className="rounded aspect-[540/421] w-20 object-cover"
                          />
                        ) : (
                          <span className="whitespace-nowrap text-xs text-neutral-40">
                            없음(프로필 사진 사용)
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => setThumbnailTarget(row)}
                          className="whitespace-nowrap text-xs text-primary underline"
                        >
                          썸네일 수정
                        </button>
                      </div>
                    </td>
                    <td className={bodyCellClass}>
                      <span
                        className={`rounded whitespace-nowrap px-2 py-0.5 text-xs font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className={`${bodyCellClass} whitespace-nowrap`}>
                      {row.categories
                        .map((category) => CATEGORY_LABELS[category])
                        .join(' · ') || '-'}
                    </td>
                    <td className={`${bodyCellClass} whitespace-nowrap`}>
                      {row.hasDetailPage ? '있음' : '없음'}
                    </td>
                    <td className={`${bodyCellClass} whitespace-nowrap`}>
                      <div className="flex flex-col items-start gap-1">
                        {opening ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="text-xs text-neutral-40">
                              {durationPricesLabel(opening.durationPrices)}
                            </span>
                            {opening.closeReason && (
                              <span className="text-xs text-neutral-40">
                                {CLOSE_REASON_LABELS[opening.closeReason]}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-40">없음</span>
                        )}
                        {row.priceOverrides &&
                          row.priceOverrides.length > 0 && (
                            <span className="rounded bg-primary-10 px-2 py-0.5 text-xs font-medium text-primary">
                              가격 조정됨
                            </span>
                          )}
                        <button
                          type="button"
                          onClick={() => setPriceTarget(row)}
                          className="whitespace-nowrap text-xs text-primary underline"
                        >
                          가격 조정
                        </button>
                      </div>
                    </td>
                    <td className={`${bodyCellClass} whitespace-nowrap`}>
                      {formatDateTime(row.lastModifiedDate)}
                    </td>
                    <td className={bodyCellClass}>
                      <div className="flex flex-wrap gap-2">
                        {onSelectMentor && (
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => onSelectMentor(row.mentorId)}
                          >
                            참여자 보기 (예정 {row.upcomingParticipantCount}명)
                          </Button>
                        )}
                        {onSelectMentorReviews && (
                          <Button
                            variant="outlined"
                            size="small"
                            onClick={() => onSelectMentorReviews(row.mentorId)}
                          >
                            후기 관리 ({row.mentorReviewCount}건)
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => setSlotTarget(row)}
                        >
                          일정 관리
                        </Button>
                        {opening?.status !== 'OPEN' && (
                          <Button
                            variant="contained"
                            size="small"
                            onClick={() => setOpenTarget(row)}
                          >
                            개설하기
                          </Button>
                        )}
                        {opening?.status === 'OPEN' && (
                          <Button
                            variant="outlined"
                            size="small"
                            color="error"
                            disabled={isMutating}
                            onClick={() =>
                              setPendingAction({
                                type: 'close',
                                row,
                                openingId: opening.openingId,
                              })
                            }
                          >
                            개설 강제 종료
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {data && data.pageInfo.totalPages > 1 && (
        <MuiPagination
          pageInfo={{ totalPages: data.pageInfo.totalPages }}
          page={page}
          onChange={(_, next) => setPage(next)}
        />
      )}

      <ConfirmActionDialog
        action={pendingAction}
        isPending={isMutating}
        onCancel={() => setPendingAction(null)}
        onConfirm={runPendingAction}
      />

      {priceTarget && (
        <PriceEditModal
          key={priceTarget.liveMentoringId}
          row={priceTarget}
          onClose={() => setPriceTarget(null)}
          onSaved={() => {
            snackbar('가격을 저장했습니다.');
            setPriceTarget(null);
          }}
        />
      )}

      {slotTarget && (
        <AdminLiveMentoringSlotDialog
          key={slotTarget.liveMentoringId}
          mentorId={slotTarget.mentorId}
          mentorLabel={
            slotTarget.mentorNickname ?? `멘토 #${slotTarget.mentorId}`
          }
          onClose={() => setSlotTarget(null)}
        />
      )}

      {openTarget && (
        <ForceOpenDialog
          key={openTarget.liveMentoringId}
          row={openTarget}
          onClose={() => setOpenTarget(null)}
          onOpened={() => {
            snackbar('개설했습니다.');
            setOpenTarget(null);
          }}
          onFailed={(message) => {
            snackbar(message);
            setOpenTarget(null);
          }}
        />
      )}

      {isPickingMentor && (
        <MentorPickerDialog
          onClose={() => setIsPickingMentor(false)}
          onPick={(mentorId) => {
            setIsPickingMentor(false);
            setSettingsMentorId(mentorId);
          }}
        />
      )}

      {settingsMentorId !== null && (
        <AdminLiveMentoringSettingsDialog
          key={settingsMentorId}
          mentorId={settingsMentorId}
          onClose={() => setSettingsMentorId(null)}
          onSaved={() => {
            snackbar('상품 설정을 저장했습니다.');
            setSettingsMentorId(null);
          }}
        />
      )}

      {thumbnailTarget && (
        <ThumbnailEditModal
          key={thumbnailTarget.liveMentoringId}
          row={thumbnailTarget}
          onClose={() => setThumbnailTarget(null)}
          onSaved={() => {
            snackbar('썸네일을 저장했습니다.');
            setThumbnailTarget(null);
          }}
        />
      )}
    </div>
  );
};

export default AdminLiveMentoringTable;
