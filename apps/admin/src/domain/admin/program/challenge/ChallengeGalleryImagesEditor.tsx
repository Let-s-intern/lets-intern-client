import { fileType, getUploadErrorMessage, uploadFile } from '@/api/file';
import Heading3 from '@/domain/admin/ui/heading/Heading3';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import { ChallengeContent } from '@/types/interface';
import { Dispatch, SetStateAction, useState } from 'react';

/** 상세 상단 갤러리에 대표 이미지·후기 카드 외로 넣는 이미지 최대 장수 (LC-3731) */
export const MAX_GALLERY_IMAGES = 8;

interface Props {
  images?: string[];
  setContent: Dispatch<SetStateAction<ChallengeContent>>;
}

const move = (list: string[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/**
 * 챌린지 상세 상단 갤러리 추가 이미지. 대표 이미지 다음, 후기 카드 앞에 이 순서로 보인다.
 * 상세에서는 정사각형 칸을 꽉 채우므로 1:1 이 아니면 가운데 기준으로 잘린다.
 */
function ChallengeGalleryImagesEditor({ images = [], setContent }: Props) {
  const { snackbar } = useAdminSnackbar();
  const [uploading, setUploading] = useState(false);

  const setImages = (update: (prev: string[]) => string[]) =>
    setContent((prev) => ({
      ...prev,
      galleryImages: update(prev.galleryImages ?? []),
    }));

  const onSelectFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    const room = MAX_GALLERY_IMAGES - images.length;
    if (files.length === 0 || room <= 0) return;
    if (files.length > room) {
      snackbar(
        `최대 ${MAX_GALLERY_IMAGES}장까지 올릴 수 있어 앞의 ${room}장만 올립니다.`,
      );
    }

    setUploading(true);
    try {
      const urls = await Promise.all(
        files
          .slice(0, room)
          .map((file) => uploadFile({ file, type: fileType.enum.CHALLENGE })),
      );
      setImages((prev) => [...prev, ...urls].slice(0, MAX_GALLERY_IMAGES));
    } catch (error) {
      snackbar(getUploadErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="my-6">
      <Heading3>
        상단 갤러리 추가 이미지 ({images.length}/{MAX_GALLERY_IMAGES})
      </Heading3>
      <p className="mb-3 mt-1 text-xsmall14 text-neutral-40">
        대표 이미지 다음, 후기 카드 앞에 이 순서로 보입니다. 1:1 정사각형
        이미지를 올려 주세요. 정사각형이 아니면 가운데 기준으로 잘립니다.
      </p>
      <ul className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <li key={`${src}-${i}`} className="flex w-[120px] flex-col gap-1">
            <img
              src={src}
              alt={`갤러리 이미지 ${i + 1}`}
              className="aspect-square w-full rounded-xxs border border-neutral-80 object-cover"
            />
            <div className="flex justify-between text-xxsmall12">
              <button
                type="button"
                aria-label={`${i + 1}번째 이미지 앞으로`}
                disabled={i === 0}
                onClick={() => setImages((prev) => move(prev, i, i - 1))}
                className="px-1 disabled:text-neutral-70"
              >
                앞으로
              </button>
              <button
                type="button"
                aria-label={`${i + 1}번째 이미지 뒤로`}
                disabled={i === images.length - 1}
                onClick={() => setImages((prev) => move(prev, i, i + 1))}
                className="px-1 disabled:text-neutral-70"
              >
                뒤로
              </button>
              <button
                type="button"
                aria-label={`${i + 1}번째 이미지 삭제`}
                onClick={() =>
                  setImages((prev) => prev.filter((_, j) => j !== i))
                }
                className="px-1 text-system-error"
              >
                삭제
              </button>
            </div>
          </li>
        ))}
        {images.length < MAX_GALLERY_IMAGES && (
          <li className="w-[120px]">
            <label className="flex aspect-square w-full cursor-pointer items-center justify-center rounded-xxs border border-dashed border-neutral-60 bg-neutral-95 text-xsmall14 text-neutral-40">
              {uploading ? '올리는 중' : '이미지 추가'}
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                disabled={uploading}
                onChange={onSelectFiles}
                aria-label="갤러리 이미지 추가"
              />
            </label>
          </li>
        )}
      </ul>
    </section>
  );
}

export default ChallengeGalleryImagesEditor;
