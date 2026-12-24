import { Button } from '@mui/material';
import { useEffect, useState } from 'react';

import {
  useAdminLiveMentoringDetailPageQuery,
  useUpdateAdminLiveMentoringDetailPageMutation,
} from '@/api/live-mentoring/liveMentoringDetailPage';
import { twMerge } from '@/lib/twMerge';

import { publicDetailUrl } from '../constants';
import FreeContentField from './ui/FreeContentField';
import HeroField from './ui/HeroField';
import MentoringIntroField from './ui/MentoringIntroField';
import MentoringTypesField from './ui/MentoringTypesField';
import ResultsField from './ui/ResultsField';
import ReviewsVisibleField from './ui/ReviewsVisibleField';
import StrategyField from './ui/StrategyField';
import VideoField from './ui/VideoField';
import {
  type DetailPageForm,
  findDetailPageBlock,
  toDetailPageForm,
  toDetailPageUpdatePayload,
} from './utils/toDetailPageUpdatePayload';

type TabId =
  | 'hero'
  | 'mentoringIntro'
  | 'mentoringTypes'
  | 'strategy'
  | 'video'
  | 'results'
  | 'reviews'
  | 'freeContent';

const TABS: { id: TabId; label: string }[] = [
  { id: 'hero', label: '핵심 소개' },
  { id: 'mentoringIntro', label: '멘토링 소개' },
  { id: 'mentoringTypes', label: '멘토링 유형' },
  { id: 'strategy', label: '취업 성공 전략' },
  { id: 'video', label: '소개 영상' },
  { id: 'results', label: '결과 사례' },
  { id: 'reviews', label: '후기' },
  { id: 'freeContent', label: '자유 입력란' },
];

const CONFLICT_MESSAGE =
  '다른 곳에서 먼저 수정되었습니다. 새로고침 후 다시 저장하세요';

type Message = { type: 'error' | 'success'; text: string } | null;

interface Props {
  mentorId: number;
  /** 저장하지 않은 변경이 생기거나 사라질 때 알린다. 바깥 탭 이동을 막는 데 쓴다 */
  onDirtyChange?: (isDirty: boolean) => void;
}

/**
 * 어드민 1:1 상세페이지 편집. 멘토 앱 「상세 페이지 설정」 과 같은 내용을 어드민이 고친다.
 * 미리보기는 없다. 저장한 뒤 「상세페이지 보기」 로 공개 페이지를 연다.
 */
export default function AdminLiveMentoringDetailPageEditor({
  mentorId,
  onDirtyChange,
}: Props) {
  const { data, isLoading, isError } =
    useAdminLiveMentoringDetailPageQuery(mentorId);
  const { mutate: save, isPending: isSaving } =
    useUpdateAdminLiveMentoringDetailPageMutation(mentorId);

  const [form, setForm] = useState<DetailPageForm | null>(null);
  const [original, setOriginal] = useState<DetailPageForm | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('hero');
  const [message, setMessage] = useState<Message>(null);
  // 자유 입력란 에디터는 비제어라, 폼을 통째로 바꿀 때(불러오기·취소) 이 값을 올려 다시 마운트한다
  const [formVersion, setFormVersion] = useState(0);

  // 응답에서 편집 영역만 떼어 폼과 기준선으로 둔다. 저장 뒤 다시 불러오면 서버 값으로 맞춘다
  useEffect(() => {
    if (!data) return;
    const editable = toDetailPageForm(data);
    setForm(editable);
    setOriginal(editable);
    setFormVersion((prev) => prev + 1);
  }, [data]);

  const isDirty =
    form !== null && JSON.stringify(form) !== JSON.stringify(original);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  if (isLoading) {
    return (
      <p className="py-16 text-xsmall14 text-neutral-40">불러오는 중...</p>
    );
  }

  if (isError || !form) {
    return (
      <p className="py-16 text-xsmall14 text-neutral-40">
        상세페이지를 불러오지 못했습니다. 멘토가 맞는지 확인해 주세요.
      </p>
    );
  }

  const patch = (partial: Partial<DetailPageForm>) =>
    setForm((prev) => (prev ? { ...prev, ...partial } : prev));

  const handleSave = () => {
    const blocked = findDetailPageBlock(form);
    if (blocked) {
      setMessage({ type: 'error', text: blocked });
      return;
    }
    save(toDetailPageUpdatePayload(form), {
      onSuccess: () => {
        setOriginal(form);
        setMessage({ type: 'success', text: '저장했습니다.' });
      },
      onError: (error) => {
        const { status, message: serverMessage } = error as {
          status?: number;
          message?: string;
        };
        setMessage({
          type: 'error',
          text:
            status === 409
              ? CONFLICT_MESSAGE
              : (serverMessage ?? '저장하지 못했습니다.'),
        });
      },
    });
  };

  const handleCancel = () => {
    setForm(original);
    setMessage(null);
    setFormVersion((prev) => prev + 1);
  };

  const nickname = data?.intro?.nickname || `멘토 #${mentorId}`;

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-medium22 font-semibold">
          {nickname} 멘토 상세페이지 수정
        </h2>
        <Button
          variant="outlined"
          href={publicDetailUrl(mentorId)}
          target="_blank"
          rel="noopener noreferrer"
        >
          상세페이지 보기
        </Button>
      </div>

      {/* 1:1 화면의 바깥 탭 아래에 있으므로 밑줄 탭 대신 한 단계 작은 칩으로 구분한다 */}
      <nav aria-label="상세페이지 섹션" className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={twMerge(
              'rounded-full border px-3 py-1.5 text-xxsmall12',
              activeTab === tab.id
                ? 'border-neutral-0 bg-neutral-0 font-semibold text-white'
                : 'border-neutral-80 text-neutral-40',
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div className="max-w-3xl rounded-lg border border-neutral-80 p-6">
        {activeTab === 'hero' ? (
          <HeroField value={form.hero} onChange={(hero) => patch({ hero })} />
        ) : activeTab === 'mentoringIntro' ? (
          <MentoringIntroField
            value={form.mentoringIntro}
            onChange={(mentoringIntro) => patch({ mentoringIntro })}
          />
        ) : activeTab === 'mentoringTypes' ? (
          <MentoringTypesField
            value={form.mentoringTypes}
            onChange={(mentoringTypes) => patch({ mentoringTypes })}
          />
        ) : activeTab === 'strategy' ? (
          <StrategyField
            value={form.strategy}
            onChange={(strategy) => patch({ strategy })}
          />
        ) : activeTab === 'video' ? (
          <VideoField
            value={form.video}
            onChange={(video) => patch({ video })}
          />
        ) : activeTab === 'results' ? (
          <ResultsField
            value={form.results}
            onChange={(results) => patch({ results })}
          />
        ) : activeTab === 'reviews' ? (
          <ReviewsVisibleField
            value={form.reviews}
            onChange={(reviews) => patch({ reviews })}
          />
        ) : (
          <FreeContentField
            formVersion={formVersion}
            value={form.freeContents}
            onChange={(freeContents) => patch({ freeContents })}
          />
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-10 flex items-center justify-between gap-4 border-t border-neutral-80 bg-white px-8 py-3">
        <p
          role={message?.type === 'error' ? 'alert' : 'status'}
          className={twMerge(
            'text-xsmall14',
            message?.type === 'error' ? 'text-system-error' : 'text-neutral-40',
          )}
        >
          {message?.text ??
            (isDirty ? '저장하지 않은 변경 사항이 있습니다' : '')}
        </p>
        <div className="flex gap-2">
          <Button
            variant="outlined"
            color="inherit"
            disabled={!isDirty || isSaving}
            onClick={handleCancel}
          >
            취소
          </Button>
          <Button
            variant="contained"
            disabled={!isDirty || isSaving}
            onClick={handleSave}
          >
            {isSaving ? '저장 중...' : '저장'}
          </Button>
        </div>
      </div>
    </div>
  );
}
