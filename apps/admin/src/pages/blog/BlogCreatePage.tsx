import { useBlogCreateForm } from '@/domain/admin/blog/hooks/useBlogCreateForm';
import ProgramCategoryDraftField from '@/domain/admin/program/category/ProgramCategoryDraftField';
import TextFieldLimit from '@/domain/admin/blog/TextFieldLimit';
import BlogActionButtons from '@/domain/admin/blog/section/BlogActionButtons';
import BlogAdvancedSettings from '@/domain/admin/blog/section/BlogAdvancedSettings';
import BlogCreateBasicSection from '@/domain/admin/blog/section/BlogCreateBasicSection';
import BlogProgramRecommendSection from '@/domain/admin/blog/section/BlogProgramRecommendSection';
import BlogRecommendSection from '@/domain/admin/blog/section/BlogRecommendSection';
import BlogTagSection from '@/domain/admin/blog/section/BlogTagSection';
import { DESCRIPTION_MAX_LENGTH } from '@/domain/admin/blog/utils/blogDescription';
import { lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';

const EditorApp = lazy(() => import('@/common/lexical/EditorApp'));

const BlogCreatePage = () => {
  const navigate = useNavigate();
  const {
    editingValue,
    dateTime,
    content,
    onChangeField,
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
  } = useBlogCreateForm();

  return (
    <div className="mx-3 mb-40 mt-3">
      <header>
        <h1 className="text-2xl font-semibold">블로그 등록</h1>
      </header>
      <main className="max-w-screen-xl">
        <div className="mt-4 flex flex-col gap-4">
          <BlogCreateBasicSection
            category={editingValue.category}
            title={editingValue.title}
            thumbnail={editingValue.thumbnail}
            dateTime={dateTime}
            onChangeCategory={onChangeCategory}
            onChangeField={onChangeField}
            onChangeThumbnail={onChangeThumbnail}
            onChangeDateTime={setDateTime}
          />

          <ProgramCategoryDraftField
            value={programCategoryIds}
            onChange={setProgramCategoryIds}
            autoTagInput={{
              title: editingValue.title ?? '',
              blogTagNames: editingValue.tagList.flatMap((t) =>
                t.title ? [t.title] : [],
              ),
            }}
          />

          <BlogAdvancedSettings summary="메타 디스크립션 · 태그 · 프로그램 추천 · 블로그 추천">
            <TextFieldLimit
              type="text"
              label="메타 디스크립션"
              placeholder="검색 결과·공유 미리보기에 나오는 설명"
              helperText="비워 두면 본문 앞 100자가 자동으로 들어갑니다."
              name="description"
              value={editingValue.description}
              onChange={onChangeField}
              multiline
              minRows={2}
              autoComplete="off"
              fullWidth
              maxLength={DESCRIPTION_MAX_LENGTH}
            />

            <BlogTagSection
              tagList={editingValue.tagList}
              onChangeTagList={onChangeTagList}
            />

            <div className="flex gap-5">
              <BlogProgramRecommendSection
                programRecommend={content.programRecommend!}
                onChangeProgramRecommend={onChangeProgramRecommend}
              />
              <BlogRecommendSection
                blogRecommend={content.blogRecommend!}
                onChangeBlogRecommend={onChangeBlogRecommend}
              />
            </div>
          </BlogAdvancedSettings>

          <h2 className="mt-4 text-xsmall14 font-semibold text-neutral-0">
            본문
          </h2>

          <Suspense fallback={null}>
            <EditorApp onChange={onChangeEditor} />
          </Suspense>

          <BlogActionButtons
            onCancel={() => navigate('/blog/list')}
            onSaveTemp={() => postBlog(false)}
            onPublish={() => postBlog(true)}
            helperText="*발행: 블로그가 바로 게시됩니다."
          />
        </div>
      </main>
    </div>
  );
};

export default BlogCreatePage;
