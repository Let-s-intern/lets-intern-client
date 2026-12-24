import { fileType, getUploadErrorMessage, uploadFile } from '@/api/file';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { ChallengeType } from '@/schema';
import { challengeTypeToText } from '@/utils/convert';
import { Button } from '@mui/material';
import { ChangeEvent, useState } from 'react';
import {
  useDeleteChallengeDefaultThumbnail,
  usePutChallengeDefaultThumbnail,
} from './challengeDefaultThumbnailApi';

interface Props {
  challengeType: ChallengeType;
  /** 없으면 미등록 */
  thumbnail?: string;
}

const DefaultThumbnailRow = ({ challengeType, thumbnail }: Props) => {
  const { snackbar } = useAdminSnackbar();
  const [isUploading, setIsUploading] = useState(false);
  const { mutateAsync: putThumbnail, isPending: isSaving } =
    usePutChallengeDefaultThumbnail();
  const { mutate: deleteThumbnail, isPending: isDeleting } =
    useDeleteChallengeDefaultThumbnail();
  const label = challengeTypeToText[challengeType];
  const busy = isUploading || isSaving || isDeleting;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // 같은 파일을 다시 골라도 change 가 일어나게 비운다
    e.target.value = '';
    if (!file) return;

    setIsUploading(true);
    let url: string;
    try {
      url = await uploadFile({ file, type: fileType.enum.CHALLENGE });
    } catch (error) {
      snackbar(getUploadErrorMessage(error));
      return;
    } finally {
      setIsUploading(false);
    }

    try {
      await putThumbnail({ challengeType, thumbnail: url });
      snackbar(`${label} 기본 썸네일을 저장했습니다.`);
    } catch {
      snackbar('저장하지 못했습니다. 다시 시도해 주세요.');
    }
  };

  const handleDelete = () => {
    if (!window.confirm(`${label} 기본 썸네일을 삭제할까요?`)) return;
    deleteThumbnail(challengeType, {
      onSuccess: () => snackbar(`${label} 기본 썸네일을 삭제했습니다.`),
      onError: () => snackbar('삭제하지 못했습니다. 다시 시도해 주세요.'),
    });
  };

  return (
    <li className="flex items-center gap-5 py-3" aria-label={label}>
      <div className="flex aspect-[4/3] w-28 shrink-0 items-center justify-center overflow-hidden rounded-xs bg-neutral-95">
        {thumbnail ? (
          <img
            src={thumbnail}
            alt={`${label} 기본 썸네일`}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-xsmall14 text-neutral-40">미등록</span>
        )}
      </div>
      <span className="flex-1 text-xsmall16 font-semibold text-neutral-0">
        {label}
      </span>
      <Button component="label" variant="outlined" size="small" disabled={busy}>
        {isUploading || isSaving ? '저장 중' : thumbnail ? '교체' : '등록'}
        <input
          type="file"
          accept="image/*"
          hidden
          aria-label={`${label} 이미지 선택`}
          onChange={handleFileChange}
        />
      </Button>
      {thumbnail && (
        <Button
          variant="text"
          color="error"
          size="small"
          disabled={busy}
          onClick={handleDelete}
        >
          삭제
        </Button>
      )}
    </li>
  );
};

export default DefaultThumbnailRow;
