import {
  useProgramCategoryIdsQuery,
  usePutProgramCategoriesOfTarget,
} from '@/domain/admin/program/category/programCategoryApi';
import { useAdminSnackbar } from '@/hooks/useAdminSnackbar';
import BlogProgramCategoryField from './BlogProgramCategoryField';

interface BlogEditProgramCategoryFieldProps {
  blogId: number;
}

/** 수정 화면의 프로그램 분류. 저장된 값을 태그로 보여 주고, 모달에서 저장하면 바로 서버에 반영한다 */
const BlogEditProgramCategoryField = ({
  blogId,
}: BlogEditProgramCategoryFieldProps) => {
  const { snackbar } = useAdminSnackbar();
  const { data: savedIds } = useProgramCategoryIdsQuery('BLOG', blogId);
  const putCategories = usePutProgramCategoriesOfTarget('BLOG', blogId);

  const save = async (ids: number[]) => {
    try {
      await putCategories.mutateAsync(ids);
    } catch {
      snackbar(
        '프로그램 분류 저장에 실패했습니다. 새로고침 후 다시 확인해 주세요.',
      );
    }
  };

  return (
    <BlogProgramCategoryField
      selectedIds={savedIds ?? []}
      isAuto={false}
      onChange={save}
      disabled={!savedIds}
    />
  );
};

export default BlogEditProgramCategoryField;
