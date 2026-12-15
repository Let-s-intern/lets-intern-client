import { Button } from '@mui/material';

interface BlogFloatingActionsProps {
  onCancel: () => void;
  onSaveTemp: () => void;
  onPublish: () => void;
}

/**
 * 블로그 등록·수정 화면 하단 가운데에 떠 있는 바.
 * 챌린지 개설 화면의 ChallengeEditorActionBar 와 같은 모양으로, 왼쪽 사이드바(w-48)를 뺀 본문 가운데에 둔다.
 * 안내 문구는 버튼 밑에 작게 단다
 */
const BlogFloatingActions = ({
  onCancel,
  onSaveTemp,
  onPublish,
}: BlogFloatingActionsProps) => (
  <div className="fixed bottom-6 left-[calc(50%+6rem)] z-50 flex -translate-x-1/2 flex-col items-center gap-1 rounded-xl border border-gray-200 bg-white/95 px-3 pb-1.5 pt-2 shadow-xl backdrop-blur">
    <div className="flex items-center gap-4">
      <button
        type="button"
        className="rounded-md px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        onClick={onCancel}
      >
        취소 (리스트로)
      </button>
      <span className="h-6 w-px bg-gray-200" aria-hidden />
      <Button
        variant="outlined"
        color="primary"
        onClick={onSaveTemp}
        sx={{ borderRadius: '8px', px: 3, boxShadow: 'none' }}
      >
        임시 저장
      </Button>
      <Button
        variant="contained"
        color="primary"
        onClick={onPublish}
        sx={{ borderRadius: '8px', px: 3, boxShadow: 'none' }}
      >
        발행
      </Button>
    </div>
    <span className="whitespace-nowrap text-[11px] text-gray-500">
      임시 저장은 숨김, 발행은 바로 게시
    </span>
  </div>
);

export default BlogFloatingActions;
