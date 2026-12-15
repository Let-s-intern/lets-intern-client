import { usePostBlogMutation } from '@/api/blog/blog';
import {
  putProgramCategoriesOfTarget,
  useAdminProgramCategoryGroupsQuery,
} from '@/domain/admin/program/category/programCategoryApi';
import { suggestTags } from '@/domain/admin/program/category/utils/autoTag';
import { autoTagRulesOf } from '@/domain/admin/program/category/utils/tagUtils';
import {
  BlogContent,
  ProgramRecommendItem,
  TagDetail,
} from '@/api/blog/blogSchema';
import { useBlogDraft } from '@/domain/admin/blog/hooks/useBlogDraft';
import { resolveBlogDescription } from '@/domain/admin/blog/utils/blogDescription';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import dayjs from '@/lib/dayjs';
import { Dayjs } from 'dayjs';
import { ChangeEvent, useState } from 'react';

interface CreateBlog {
  title: string;
  category: string;
  thumbnail: string;
  description: string;
  ctaLink: string;
  ctaText: string;
  tagList: TagDetail[];
}

const RECOMMEND_SLOT_COUNT = 4;

const initialBlog: CreateBlog = {
  title: '',
  // 운영 블로그 대부분이 취준 TIP 이라 미리 골라 둔다
  category: 'JOB_PREPARATION_TIPS',
  thumbnail: '',
  description: '',
  ctaLink: '',
  ctaText: '',
  tagList: [],
};

/** 새로고침해도 남도록 브라우저에 보관하는 키. 새 글은 하나만 보관한다 */
const DRAFT_KEY = 'admin-blog-draft:create';

interface CreateBlogDraft {
  editingValue: CreateBlog;
  content: BlogContent;
  dateTime: string | null;
  pickedCategoryIds: number[] | null;
}

const initialContent: BlogContent = {
  programRecommend: Array(RECOMMEND_SLOT_COUNT).fill({ id: null }),
  blogRecommend: new Array(RECOMMEND_SLOT_COUNT).fill(null),
};

export const useBlogCreateForm = () => {
  const { snackbar: setSnackbar } = useAdminSnackbar();
  const createBlogMutation = usePostBlogMutation();

  const [editingValue, setEditingValue] = useState<CreateBlog>(initialBlog);
  const [dateTime, setDateTime] = useState<Dayjs | null>(() => dayjs());
  const [content, setContent] = useState<BlogContent>(initialContent);
  // 생성 화면에서 고른 노출 분류. 블로그가 만들어진 뒤 새 id 로 저장한다.
  // 직접 고르기 전에는 제목·태그로 추천된 분류를 그대로 쓴다
  const { data: categoryGroups = [] } = useAdminProgramCategoryGroupsQuery();
  const [pickedCategoryIds, setPickedCategoryIds] = useState<number[] | null>(
    null,
  );
  const programCategoryIds =
    pickedCategoryIds ??
    suggestTags(
      {
        title: editingValue.title,
        blogTagNames: editingValue.tagList.flatMap((t) =>
          t.title ? [t.title] : [],
        ),
      },
      autoTagRulesOf(categoryGroups),
    ).map((s) => s.tagId);
  const setProgramCategoryIds = (ids: number[]) => setPickedCategoryIds(ids);

  const draft = useBlogDraft<CreateBlogDraft>(DRAFT_KEY, {
    editingValue,
    content,
    dateTime: dateTime?.toISOString() ?? null,
    pickedCategoryIds,
  });
  // 보관본을 불러오면 에디터를 그 본문으로 다시 띄운다
  const [editorSeed, setEditorSeed] = useState<{
    key: number;
    lexical?: string;
  }>({ key: 0 });

  const restoreDraft = () => {
    const saved = draft.acceptDraft();
    if (!saved) return;
    setEditingValue(saved.editingValue);
    setContent(saved.content);
    setDateTime(saved.dateTime ? dayjs(saved.dateTime) : null);
    setPickedCategoryIds(saved.pickedCategoryIds);
    setEditorSeed((prev) => ({
      key: prev.key + 1,
      lexical: saved.content.lexical,
    }));
  };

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

  const postBlog = async (isPublish: boolean) => {
    const displayDate =
      isPublish && !dateTime
        ? dayjs().format('YYYY-MM-DDTHH:mm')
        : (dateTime?.format('YYYY-MM-DDTHH:mm') ?? '');

    const res = await createBlogMutation.mutateAsync({
      ...editingValue,
      description: resolveBlogDescription(
        editingValue.description,
        content.lexical,
      ),
      content: JSON.stringify(content),
      isDisplayed: isPublish,
      tagList: editingValue.tagList.map((tag) => tag.id),
      displayDate,
    });
    draft.clearDraft();

    const newBlogId: number | undefined = res?.data?.data?.blogId;
    if (newBlogId && programCategoryIds.length > 0) {
      try {
        await putProgramCategoriesOfTarget(
          'BLOG',
          newBlogId,
          programCategoryIds,
        );
      } catch {
        setSnackbar('블로그는 생성됐지만 노출 분류 저장에 실패했습니다.');
        return;
      }
    }

    setSnackbar('블로그가 생성되었습니다.');
  };

  return {
    editingValue,
    dateTime,
    content,
    onChangeField,
    onChangeDescription,
    onChangeCategory,
    onChangeThumbnail,
    onChangeTagList,
    onChangeProgramRecommend,
    onChangeBlogRecommend,
    onChangeEditor,
    setDateTime,
    postBlog,
    programCategoryIds,
    setProgramCategoryIds,
    isCategoryAuto: pickedCategoryIds === null,
    pendingDraft: draft.pendingDraft,
    restoreDraft,
    discardDraft: draft.discardDraft,
    clearDraft: draft.clearDraft,
    editorSeed,
  };
};
