import { useBlogCreateForm } from '@/domain/admin/blog/hooks/useBlogCreateForm';
import BlogActionButtons from '@/domain/admin/blog/section/BlogActionButtons';
import BlogCreateBasicSection from '@/domain/admin/blog/section/BlogCreateBasicSection';
import BlogDescriptionSection from '@/domain/admin/blog/section/BlogDescriptionSection';
import BlogProgramCategoryField from '@/domain/admin/blog/section/BlogProgramCategoryField';
import BlogSharePreview from '@/domain/admin/blog/section/BlogSharePreview';
import { resolveBlogDescription } from '@/domain/admin/blog/utils/blogDescription';
import BlogProgramRecommendSection from '@/domain/admin/blog/section/BlogProgramRecommendSection';
import BlogRecommendSection from '@/domain/admin/blog/section/BlogRecommendSection';
import BlogTagSection from '@/domain/admin/blog/section/BlogTagSection';
import { Tab, Tabs } from '@mui/material';
import { lazy, Suspense, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const EditorApp = lazy(() => import('@/common/lexical/EditorApp'));

const BlogCreatePage = () => {
  const navigate = useNavigate();
  const {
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
    isCategoryAuto,
  } = useBlogCreateForm();
  const [tab, setTab] = useState<'write' | 'detail'>('write');

  return (
    <div className="mx-3 mb-40 mt-3">
      <header>
        <h1 className="text-2xl font-semibold">블로그 등록</h1>
      </header>
      <main>
        <Tabs
          value={tab}
          onChange={(_, value) => setTab(value)}
          sx={{ mt: 1, borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="글 작성" value="write" />
          <Tab label="상세 설정" value="detail" />
        </Tabs>

        {/* 탭을 바꿔도 에디터 내용이 사라지지 않게 숨기기만 한다 */}
        <div
          className={`mt-3 flex flex-col gap-3 ${tab === 'write' ? '' : 'hidden'}`}
        >
          <BlogCreateBasicSection
            category={editingValue.category}
            title={editingValue.title}
            thumbnail={editingValue.thumbnail}
            dateTime={dateTime}
            onChangeCategory={onChangeCategory}
            onChangeField={onChangeField}
            onChangeThumbnail={onChangeThumbnail}
            onChangeDateTime={setDateTime}
          >
            <BlogProgramCategoryField
              selectedIds={programCategoryIds}
              isAuto={isCategoryAuto}
              onChange={setProgramCategoryIds}
            />
          </BlogCreateBasicSection>

          <div className="flex items-start gap-4">
            {/* 에디터 기본 위 여백(20px)을 없앤다 */}
            <div className="min-w-0 flex-1 [&_.editor-shell]:mt-0">
              <Suspense fallback={null}>
                <EditorApp onChange={onChangeEditor} />
              </Suspense>
            </div>

            <aside className="sticky top-4 flex w-80 shrink-0 flex-col gap-4">
              <BlogDescriptionSection
                description={editingValue.description}
                lexical={content.lexical}
                onChange={onChangeDescription}
              />
              <BlogSharePreview
                title={editingValue.title}
                description={resolveBlogDescription(
                  editingValue.description,
                  content.lexical,
                )}
                thumbnail={editingValue.thumbnail}
              />
            </aside>
          </div>
        </div>

        <div
          className={`mt-4 flex flex-col gap-6 ${tab === 'detail' ? '' : 'hidden'}`}
        >
          <p className="text-xsmall14 text-neutral-40">
            비워 두면 블로그 상세의 프로그램 추천·블로그 추천은 자동 목록으로
            채워집니다.
          </p>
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
        </div>

        <div className="mt-6">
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
