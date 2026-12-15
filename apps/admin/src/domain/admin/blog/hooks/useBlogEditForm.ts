import { usePatchBlogMutation } from '@/api/blog/blog';
import {
  AutoThumbnailSettings,
  BlogContent,
  BlogSchema,
  ProgramRecommendItem,
  TagDetail,
} from '@/api/blog/blogSchema';
import { useAutoThumbnailPreview } from '@/domain/admin/blog/hooks/useAutoThumbnailPreview';
import { useBlogDraft } from '@/domain/admin/blog/hooks/useBlogDraft';
import {
  AutoThumbnailSpec,
  createAutoThumbnailSettings,
  isAutoThumbnail,
  resolveAutoThumbnail,
  uploadAutoThumbnail,
} from '@/domain/admin/blog/utils/autoThumbnail';
import { resolveBlogDescription } from '@/domain/admin/blog/utils/blogDescription';
import { blogCategory } from '@/utils/convert';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import { Dayjs } from 'dayjs';
import { ChangeEvent, useMemo, useState } from 'react';

interface EditBlog {
  title: string;
  category: string;
  thumbnail: string;
  description: string;
  content: string;
  ctaLink: string;
  ctaText: string;
  displayDate: Dayjs | null;
  tagList: TagDetail[];
}

const RECOMMEND_SLOT_COUNT = 4;

function createEmptyRecommend(): Pick<
  BlogContent,
  'programRecommend' | 'blogRecommend'
> {
  return {
    programRecommend: Array(RECOMMEND_SLOT_COUNT).fill({
      id: null,
      ctaTitle: undefined,
      ctaLink: undefined,
    }),
    blogRecommend: new Array(RECOMMEND_SLOT_COUNT).fill(null),
  };
}

// 구버전: content에 렉시컬 저장
// 신버전: content에 렉시컬과 추천 콘텐츠 저장
// 구버전을 신버전 구조로 만드는 과정
export function parseInitialContent(blogData: BlogSchema): BlogContent {
  const rawContent = blogData.blogDetailInfo.content;
  const emptyRecommend = createEmptyRecommend();

  if (!rawContent || rawContent === '') return emptyRecommend;

  // JSON이 아닌 content(과거 HTML 본문 등)도 있다. 파싱 실패로 훅이 던지면
  // errorElement가 없는 라우트라 수정 화면 전체가 죽어 글을 되살릴 방법이 없어진다.
  // 파싱되지 않으면 아래 구버전 경로와 같게 원문을 렉시컬로 넘긴다.
  let json: unknown;
  try {
    json = JSON.parse(rawContent);
  } catch {
    return { ...emptyRecommend, lexical: rawContent };
  }

  if (json && typeof json === 'object' && 'blogRecommend' in json) {
    return json as BlogContent;
  }

  return { ...emptyRecommend, lexical: rawContent };
}

function buildEditingValue(blogData: BlogSchema): Omit<EditBlog, 'content'> {
  const { blogDetailInfo, tagDetailInfos } = blogData;
  const displayDate = blogDetailInfo.displayDate
    ? dayjs(blogDetailInfo.displayDate)
    : null;

  return {
    title: blogDetailInfo.title ?? '',
    category: blogDetailInfo.category ?? '',
    thumbnail: blogDetailInfo.thumbnail ?? '',
    description: blogDetailInfo.description ?? '',
    ctaLink: blogDetailInfo.ctaLink ?? '',
    ctaText: blogDetailInfo.ctaText ?? '',
    displayDate,
    tagList: tagDetailInfos,
  };
}

interface UseBlogEditFormParams {
  blogId: string;
  initialBlogData: BlogSchema;
}

export const useBlogEditForm = ({
  blogId,
  initialBlogData,
}: UseBlogEditFormParams) => {
  const { snackbar: setSnackbar } = useAdminSnackbar();
  const patchBlogMutation = usePatchBlogMutation();

  // 초기 상태 계산
  const initialContent = useMemo(
    () => parseInitialContent(initialBlogData),
    [initialBlogData],
  );
  const initialEditingValue = useMemo(
    () => buildEditingValue(initialBlogData),
    [initialBlogData],
  );

  // 폼 상태
  const [editingValue, setEditingValue] = useState(initialEditingValue);
  const [dateTime, setDateTime] = useState<Dayjs | null>(
    initialEditingValue.displayDate,
  );
  const [content, setContent] = useState<BlogContent>(initialContent);
  // 자동 썸네일 설정이 없는 글은 글 번호로 배경색을 정한다
  const autoThumbnail =
    content.autoThumbnail ?? createAutoThumbnailSettings(Number(blogId));
  const autoSpecOf = (
    settings: AutoThumbnailSettings,
    title: string,
    category: string,
  ): AutoThumbnailSpec =>
    resolveAutoThumbnail(settings, title, blogCategory[category]?.trim() ?? '');
  // 이미 올라가 있는 자동 썸네일이 그려진 값. 같으면 다시 올리지 않는다
  const [uploadedAutoSpec] = useState(() =>
    initialEditingValue.thumbnail &&
    isAutoThumbnail(initialEditingValue.thumbnail)
      ? JSON.stringify(
          autoSpecOf(
            initialContent.autoThumbnail ??
              createAutoThumbnailSettings(Number(blogId)),
            initialEditingValue.title,
            initialEditingValue.category,
          ),
        )
      : null,
  );
  const autoSpec = autoSpecOf(
    autoThumbnail,
    editingValue.title,
    editingValue.category,
  );
  const isAuto = isAutoThumbnail(editingValue.thumbnail);
  const autoThumbnailUrl = useAutoThumbnailPreview(isAuto ? autoSpec : null);

  // 새로고침해도 남도록 글마다 따로 브라우저에 보관한다
  const draft = useBlogDraft(`admin-blog-draft:edit:${blogId}`, {
    editingValue,
    content,
    dateTime: dateTime?.toISOString() ?? null,
  });
  // 보관본을 불러오면 에디터를 그 본문으로 다시 띄운다
  const [editorSeed, setEditorSeed] = useState({
    key: 0,
    lexical: initialContent.lexical,
  });

  const restoreDraft = () => {
    const saved = draft.acceptDraft();
    if (!saved) return;
    // 게시 일자는 dateTime 으로 따로 되돌리고, 문자열이 된 displayDate 는 쓰지 않는다
    setEditingValue((prev) => ({
      ...saved.editingValue,
      displayDate: prev.displayDate,
    }));
    setContent(saved.content);
    setDateTime(saved.dateTime ? dayjs(saved.dateTime) : null);
    setEditorSeed((prev) => ({
      key: prev.key + 1,
      lexical: saved.content.lexical,
    }));
  };

  // 공통 핸들러
  const onChangeField = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setEditingValue((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const onChangeDescription = (description: string) => {
    setEditingValue((prev) => ({ ...prev, description }));
  };

  const onChangeCategory = (category: string) => {
    setEditingValue((prev) => ({ ...prev, category }));
  };

  const onChangeThumbnail = (url: string) => {
    setEditingValue((prev) => ({ ...prev, thumbnail: url }));
  };

  const onChangeTagList = (tagList: TagDetail[]) => {
    setEditingValue((prev) => ({ ...prev, tagList }));
  };

  const onChangeProgramRecommend = (items: ProgramRecommendItem[]) => {
    setContent((prev) => ({ ...prev, programRecommend: items }));
  };

  const onChangeBlogRecommend = (items: (number | null)[]) => {
    setContent((prev) => ({ ...prev, blogRecommend: items }));
  };

  const onChangeEditor = (jsonString: string) => {
    setContent((prev) => ({ ...prev, lexical: jsonString }));
  };

  const onChangeAutoThumbnail = (settings: AutoThumbnailSettings) => {
    setContent((prev) => ({ ...prev, autoThumbnail: settings }));
  };

  const patchBlog = async (isPublish: boolean) => {
    // 자동 썸네일이면 제목·문구·색이 바뀌었을 때만 다시 그려 올린다
    let thumbnail = editingValue.thumbnail;
    if (
      isAuto &&
      autoSpec.lines.length > 0 &&
      (thumbnail === '' || JSON.stringify(autoSpec) !== uploadedAutoSpec)
    ) {
      try {
        thumbnail = await uploadAutoThumbnail(autoSpec);
      } catch {
        setSnackbar('자동 썸네일을 올리지 못했습니다. 다시 시도해 주세요.');
        return;
      }
    }

    await patchBlogMutation.mutateAsync({
      ...editingValue,
      thumbnail,
      description: resolveBlogDescription(
        editingValue.description,
        content.lexical,
      ),
      content: JSON.stringify({ ...content, autoThumbnail }),
      id: Number(blogId),
      isDisplayed: isPublish,
      tagList: editingValue.tagList.map((tag) => tag.id),
      displayDate: dateTime?.format('YYYY-MM-DDTHH:mm'),
    });
    draft.clearDraft();

    setSnackbar('블로그가 수정되었습니다.');
  };

  return {
    editingValue,
    dateTime,
    content,
    // 라우터에 연결되지 않은 pages/blog/BlogEditPage.tsx 복본이 아직 읽는다
    initialEditorStateJsonString: initialContent.lexical,
    editorSeed,
    pendingDraft: draft.pendingDraft,
    restoreDraft,
    discardDraft: draft.discardDraft,
    clearDraft: draft.clearDraft,
    onChangeField,
    onChangeDescription,
    onChangeCategory,
    onChangeThumbnail,
    autoThumbnail,
    autoThumbnailUrl,
    /** 화면과 공유 미리보기에 보일 썸네일 */
    shownThumbnail: isAuto
      ? (autoThumbnailUrl ?? editingValue.thumbnail)
      : editingValue.thumbnail,
    onChangeAutoThumbnail,
    onChangeTagList,
    onChangeProgramRecommend,
    onChangeBlogRecommend,
    onChangeEditor,
    setDateTime,
    patchBlog,
  };
};
