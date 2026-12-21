import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import {
  useGetSeasonEventSetting,
  usePatchSeasonEventSetting,
} from './staticPageApi';

const DEFAULT_NAV_LABEL = '시즌 이벤트';
const NAV_LABEL_MAX_LENGTH = 20;

interface Props {
  open: boolean;
  onClose: () => void;
}

/** 웹 헤더의 시즌 이벤트 메뉴 이름. 저장한 적이 없으면 웹에 보이는 기본 이름으로 채워 연다 */
export default function SeasonEventNavLabelDialog({ open, onClose }: Props) {
  const { data, error } = useGetSeasonEventSetting(open);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>헤더 메뉴 이름</DialogTitle>
      {data ? (
        <NavLabelForm
          savedLabel={data.navLabel ?? DEFAULT_NAV_LABEL}
          onClose={onClose}
        />
      ) : (
        <DialogContent dividers>
          {error ? (
            <p className="py-8 text-center text-neutral-40">
              이름을 불러오지 못했습니다.
            </p>
          ) : (
            <div className="flex justify-center py-8">
              <CircularProgress size={28} />
            </div>
          )}
        </DialogContent>
      )}
    </Dialog>
  );
}

function NavLabelForm({
  savedLabel,
  onClose,
}: {
  savedLabel: string;
  onClose: () => void;
}) {
  const { snackbar } = useAdminSnackbar();
  // 다이얼로그가 닫히면 이 폼이 언마운트되므로, 열 때마다 저장된 값으로 다시 시작한다
  const [label, setLabel] = useState(savedLabel);
  const patch = usePatchSeasonEventSetting();
  const navLabel = label.trim();

  const save = () =>
    patch.mutate(
      { navLabel },
      {
        onSuccess: () => {
          snackbar('헤더 메뉴 이름을 저장했습니다.');
          onClose();
        },
        onError: () => snackbar('저장에 실패했습니다.'),
      },
    );

  return (
    <>
      <DialogContent dividers>
        <TextField
          fullWidth
          size="small"
          label="시즌 이벤트 메뉴 이름"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          inputProps={{ maxLength: NAV_LABEL_MAX_LENGTH }}
          helperText={`헤더 멘토링 드롭다운과 모바일 탭에 보입니다. ${NAV_LABEL_MAX_LENGTH}자 이내`}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          취소
        </Button>
        <Button
          variant="contained"
          disabled={!navLabel || patch.isPending}
          onClick={save}
        >
          저장
        </Button>
      </DialogActions>
    </>
  );
}
