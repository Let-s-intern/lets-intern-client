import { Button } from '@mui/material';

interface BlogFloatingActionsProps {
  onCancel: () => void;
  onSaveTemp: () => void;
  onPublish: () => void;
}

/**
 * 블로그 등록·수정 화면 아래에 떠 있는 버튼 줄. 스크롤과 상관없이 보인다.
 * 왼쪽 메뉴(w-48)를 뺀 영역의 가운데에 놓고, 안내는 버튼 밑에 작게 단다
 */
const BlogFloatingActions = ({
  onCancel,
  onSaveTemp,
  onPublish,
}: BlogFloatingActionsProps) => (
  <div className="pointer-events-none fixed bottom-4 left-48 right-0 z-40 flex justify-center">
    <div className="pointer-events-auto flex flex-col items-center gap-1 rounded-xl bg-neutral-0 px-5 pb-1.5 pt-2.5 shadow-2xl ring-1 ring-black/10">
      <div className="flex items-center gap-3">
        <Button
          variant="text"
          type="button"
          onClick={onCancel}
          sx={{ color: 'rgba(255,255,255,0.7)' }}
        >
          취소
        </Button>
        <Button
          variant="outlined"
          type="button"
          onClick={onSaveTemp}
          sx={{
            color: '#fff',
            borderColor: 'rgba(255,255,255,0.6)',
            '&:hover': {
              borderColor: '#fff',
              bgcolor: 'rgba(255,255,255,0.08)',
            },
          }}
        >
          임시 저장
        </Button>
        <Button
          variant="contained"
          type="button"
          onClick={onPublish}
          sx={{ px: 3, fontWeight: 700 }}
        >
          발행
        </Button>
      </div>
      <span className="whitespace-nowrap text-xxsmall12 text-neutral-60">
        임시 저장은 숨김, 발행은 바로 게시
      </span>
    </div>
  </div>
);

export default BlogFloatingActions;
