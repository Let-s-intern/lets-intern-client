import {
  PassHeaderDisplayMode,
  usePassHeaderQuery,
  usePutPassHeaderMutation,
} from '@/api/all-in-one-pass/usePassHeader';
import { useGetAllInOnePassListQuery } from '@/api/all-in-one-pass/usePassList';
import { AllInOnePassListItem } from '@/domain/all-in-one-pass/types';
import {
  getPassRecruitmentStatus,
  passRecruitmentStatusToText,
} from '@/domain/all-in-one-pass/util/passStatus';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import {
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
} from '@mui/material';
import { useState } from 'react';
import { FaArrowDown, FaArrowUp } from 'react-icons/fa';

interface Props {
  open: boolean;
  onClose: () => void;
}

/**
 * 헤더 올인원패스 메뉴 설정 (LC-3746, LC-3747). 판매 중인 패스가 2개 이상일 때만 쓰인다.
 *
 * 목록으로 이동: "올인원패스" 하나로 프로그램 목록에 연결
 * 드롭다운으로 노출: 고른 패스들을 정한 순서로 "올인원패스" 드롭다운에 노출
 * 헤더에 각각 노출: 고른 패스들을 정한 순서로 헤더 최상위 메뉴에 하나씩 노출
 */
export default function PassHeaderSettingDialog({ open, onClose }: Props) {
  const passQuery = useGetAllInOnePassListQuery();
  const headerQuery = usePassHeaderQuery(open);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>헤더 설정</DialogTitle>
      {passQuery.data && headerQuery.data ? (
        <PassHeaderForm
          passes={passQuery.data}
          savedMode={headerQuery.data.displayMode}
          savedIds={headerQuery.data.items.map((item) => item.membershipId)}
          onClose={onClose}
        />
      ) : (
        <DialogContent dividers>
          {passQuery.error || headerQuery.error ? (
            <p className="py-8 text-center text-neutral-40">
              설정을 불러오지 못했습니다.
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

function PassHeaderForm({
  passes,
  savedMode,
  savedIds,
  onClose,
}: {
  passes: AllInOnePassListItem[];
  savedMode: PassHeaderDisplayMode;
  savedIds: number[];
  onClose: () => void;
}) {
  const { snackbar } = useAdminSnackbar();
  // 다이얼로그가 닫히면 이 폼이 언마운트되므로, 열 때마다 저장된 값으로 다시 시작한다
  const [mode, setMode] = useState(savedMode);
  const [selectedIds, setSelectedIds] = useState(() =>
    savedIds.filter((id) => passes.some((pass) => pass.id === id)),
  );
  const putHeader = usePutPassHeaderMutation({
    onSuccess: () => {
      snackbar('헤더 설정을 저장했습니다.');
      onClose();
    },
    onError: snackbar,
  });

  // 고른 패스를 순서대로 위에, 나머지를 아래에
  const orderedPasses = [
    ...selectedIds.flatMap((id) => passes.filter((pass) => pass.id === id)),
    ...passes.filter((pass) => !selectedIds.includes(pass.id)),
  ];
  const canSave = mode === 'LIST' || selectedIds.length > 0;

  const toggle = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const move = (index: number, offset: -1 | 1) =>
    setSelectedIds((prev) => {
      const next = [...prev];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });

  return (
    <>
      <DialogContent dividers>
        <p className="text-xsmall14 text-neutral-40">
          판매 중인 패스가 2개 이상일 때 헤더의 올인원패스 메뉴를 어떻게 보일지
          정합니다.
        </p>
        <RadioGroup
          value={mode}
          onChange={(_, value) => setMode(value as PassHeaderDisplayMode)}
        >
          <FormControlLabel
            value="LIST"
            control={<Radio size="small" />}
            label="목록으로 이동"
          />
          <FormControlLabel
            value="DROPDOWN"
            control={<Radio size="small" />}
            label="드롭다운으로 노출"
          />
          <FormControlLabel
            value="SEPARATE"
            control={<Radio size="small" />}
            label="헤더에 각각 노출"
          />
        </RadioGroup>

        {mode !== 'LIST' && (
          <ul className="mt-2 flex flex-col border-t border-neutral-80">
            {orderedPasses.map((pass) => {
              const order = selectedIds.indexOf(pass.id);
              const checked = order >= 0;
              return (
                <li
                  key={pass.id}
                  className="flex items-center gap-2 border-b border-neutral-80 py-1"
                >
                  <Checkbox
                    size="small"
                    checked={checked}
                    onChange={() => toggle(pass.id)}
                    inputProps={{ 'aria-label': pass.title }}
                  />
                  <span className="flex-1 text-xsmall14">{pass.title}</span>
                  <span className="text-xxsmall12 text-neutral-40">
                    {
                      passRecruitmentStatusToText[
                        getPassRecruitmentStatus(pass)
                      ]
                    }
                  </span>
                  {checked && (
                    <>
                      <IconButton
                        size="small"
                        aria-label={`${pass.title} 위로`}
                        disabled={order === 0}
                        onClick={() => move(order, -1)}
                      >
                        <FaArrowUp size={10} />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label={`${pass.title} 아래로`}
                        disabled={order === selectedIds.length - 1}
                        onClick={() => move(order, 1)}
                      >
                        <FaArrowDown size={10} />
                      </IconButton>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {!canSave && (
          <p className="mt-2 text-xsmall14 text-red-500">
            패스를 1개 이상 선택해 주세요.
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">
          취소
        </Button>
        <Button
          variant="contained"
          disabled={!canSave || putHeader.isPending}
          onClick={() =>
            putHeader.mutate({
              displayMode: mode,
              membershipIdList: mode === 'LIST' ? [] : selectedIds,
            })
          }
        >
          저장
        </Button>
      </DialogActions>
    </>
  );
}
