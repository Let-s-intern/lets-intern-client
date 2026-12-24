import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import { ADMIN_LIVE_MENTORING_QUERY_KEY } from '@/api/live-mentoring/liveMentoring';
import Heading from '@/domain/admin/ui/heading/Heading';
import MentorDetailEditor from '@/domain/admin/user/mentor-detail/ui/MentorDetailEditor';
import AdminLiveMentoringParticipantTable from '@/domain/live-mentoring/AdminLiveMentoringParticipantTable';
import AdminLiveMentoringTable from '@/domain/live-mentoring/AdminLiveMentoringTable';
import AdminLiveMentoringDetailPageEditor from '@/domain/live-mentoring/detail-page/AdminLiveMentoringDetailPageEditor';
import LiveMentoringKeywordField from '@/domain/live-mentoring/keyword/LiveMentoringKeywordField';
import LiveMentoringKeywordManager from '@/domain/live-mentoring/keyword/LiveMentoringKeywordManager';
import ReviewMentorBar from '@/domain/live-mentoring/ui/ReviewMentorBar';
import MentorPickStatus from '@/domain/mentor/pick/ui/MentorPickStatus';
import MentorReviewExposureSection from '@/domain/mentor/review-exposure/ui/MentorReviewExposureSection';
import LiveMentoringCategoryField from '@/domain/admin/program/category/LiveMentoringCategoryField';
import { twMerge } from '@/lib/twMerge';

type Tab = 'products' | 'participants' | 'reviews' | 'detailPage' | 'keywords';

const tabs: { id: Tab; label: string }[] = [
  { id: 'products', label: '상품 관리' },
  { id: 'participants', label: '참여자' },
  { id: 'reviews', label: '후기' },
  { id: 'detailPage', label: '상세페이지' },
  { id: 'keywords', label: '목록 키워드' },
];

const TAB_DESCRIPTION: Record<Tab, string> = {
  products:
    '멘토의 1:1 LIVE 멘토링 상품과 현재 개설을 조회합니다. 필요하면 멘토 대신 상품을 만들거나 설정을 고치고, 개설·강제 종료와 일정 열기·삭제를 할 수 있습니다.',
  participants:
    '1:1 LIVE 멘토링을 결제한 참여자를 조회합니다. 여기서 하는 조작은 환불뿐입니다.',
  reviews:
    '멘토 프로필과 1:1 LIVE 멘토링 상세에 뜨는 후기를 멘토별로 관리합니다. 노출을 끄거나 별점·내용을 고칠 수 있으며, 원본 후기는 바뀌지 않습니다.',
  detailPage:
    '멘토의 1:1 LIVE 멘토링 상세페이지를 멘토 대신 고칩니다. 저장하면 공개 페이지에 바로 반영됩니다.',
  keywords:
    '웹 1:1 LIVE 멘토링 목록의 왼쪽 필터에 이 순서대로 보입니다. 숨긴 키워드와 열린 멘토링이 없는 키워드는 보이지 않습니다. 멘토 소개에 붙는 키워드는 멘토 관리에서 바꿉니다.',
};

const LEAVE_DETAIL_PAGE_MESSAGE =
  '저장하지 않은 변경 사항이 있습니다. 이동할까요?';

function isTab(value: string | null): value is Tab {
  return tabs.some((tab) => tab.id === value);
}

export default function AdminLiveMentoringPage() {
  // 탭 상태를 URL(?tab=)에 둔다. 새로고침해도 보던 탭이 유지된다.
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab: Tab = isTab(tabParam) ? tabParam : 'products';

  // 멘토별 보기도 URL 에 둔다. 새로고침하면 전체로 돌아가 어느 멘토를 보던 중인지 잃는다.
  const mentorIdParam = Number(searchParams.get('mentorId'));
  const mentorId =
    Number.isInteger(mentorIdParam) && mentorIdParam > 0
      ? mentorIdParam
      : undefined;

  // 멘토 수정 모달. 상품 표에서 고른 멘토를 담고, 닫혀 있으면 null
  const [editingMentorId, setEditingMentorId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  // 모달에서 바꾼 닉네임·사진이 상품 표에 바로 보이도록 닫을 때 다시 불러온다
  const closeMentorEditor = () => {
    setEditingMentorId(null);
    queryClient.invalidateQueries({ queryKey: ADMIN_LIVE_MENTORING_QUERY_KEY });
  };

  // 상세페이지 탭의 저장하지 않은 변경. 탭을 옮기거나 멘토를 바꾸면 편집 중인 내용이 사라지므로 묻는다
  const [isDetailPageDirty, setIsDetailPageDirty] = useState(false);

  const setActiveTab = (tab: Tab) => {
    if (tab === activeTab) return;
    if (
      activeTab === 'detailPage' &&
      isDetailPageDirty &&
      !window.confirm(LEAVE_DETAIL_PAGE_MESSAGE)
    ) {
      return;
    }
    setIsDetailPageDirty(false);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  /** 상품 표에서 고른 멘토의 참여자·후기·상세페이지를 보러 간다. */
  const showMentorTab = (tab: Tab, nextMentorId: number) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    next.set('mentorId', String(nextMentorId));
    setSearchParams(next, { replace: true });
  };

  const clearMentorFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('mentorId');
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="p-5">
      <Heading className="mb-1">1:1 LIVE 멘토링 관리</Heading>
      <p className="mb-4 text-xsmall14 text-neutral-40">
        {TAB_DESCRIPTION[activeTab]}
      </p>

      <nav className="mb-4 flex gap-1 border-b border-neutral-80">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={twMerge(
              '-mb-px border-b-2 px-4 py-2 text-xsmall14',
              activeTab === tab.id
                ? 'border-neutral-0 font-semibold text-neutral-0'
                : 'border-transparent text-neutral-40',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === 'products' ? (
        <AdminLiveMentoringTable
          onSelectMentor={(id) => showMentorTab('participants', id)}
          onSelectMentorReviews={(id) => showMentorTab('reviews', id)}
          onEditMentor={setEditingMentorId}
          onEditDetailPage={(id) => showMentorTab('detailPage', id)}
        />
      ) : activeTab === 'keywords' ? (
        <LiveMentoringKeywordManager />
      ) : activeTab === 'reviews' ? (
        mentorId ? (
          <>
            <ReviewMentorBar
              mentorId={mentorId}
              onChangeMentor={() => setActiveTab('products')}
            />
            <MentorReviewExposureSection key={mentorId} mentorId={mentorId} />
          </>
        ) : (
          <p className="py-16 text-center text-xsmall14 text-neutral-40">
            상품 관리 탭에서 멘토의 후기 관리 버튼을 눌러 주세요.
          </p>
        )
      ) : activeTab === 'detailPage' ? (
        mentorId ? (
          <>
            <ReviewMentorBar
              mentorId={mentorId}
              description="상세페이지를 수정하고 있습니다."
              onChangeMentor={() => setActiveTab('products')}
            />
            <div className="mb-4 flex flex-col gap-4">
              <LiveMentoringKeywordField mentorId={mentorId} />
              <LiveMentoringCategoryField mentorId={mentorId} />
            </div>
            <AdminLiveMentoringDetailPageEditor
              key={mentorId}
              mentorId={mentorId}
              onDirtyChange={setIsDetailPageDirty}
            />
          </>
        ) : (
          <p className="py-16 text-center text-xsmall14 text-neutral-40">
            상품 관리 탭에서 멘토의 상세페이지 수정 버튼을 눌러 주세요.
          </p>
        )
      ) : (
        // 멘토가 바뀌면 다시 마운트해 페이지 번호를 1로 되돌린다.
        <AdminLiveMentoringParticipantTable
          key={mentorId ?? 'all'}
          mentorId={mentorId}
          onClearMentor={clearMentorFilter}
        />
      )}

      {editingMentorId !== null ? (
        // 에디터가 띄우는 프로필 업로드 모달은 Dialog 밖에 포털로 그려진다. 포커스를 빼앗지 않게 한다.
        <Dialog
          open
          onClose={closeMentorEditor}
          maxWidth="lg"
          fullWidth
          disableEnforceFocus
        >
          <DialogTitle className="text-base font-semibold">
            멘토 수정
          </DialogTitle>
          <DialogContent>
            <MentorDetailEditor
              mentorId={editingMentorId}
              headerSlot={<MentorPickStatus mentorId={editingMentorId} />}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeMentorEditor} color="inherit">
              닫기
            </Button>
          </DialogActions>
        </Dialog>
      ) : null}
    </section>
  );
}
