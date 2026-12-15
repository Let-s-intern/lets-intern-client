import { useBlogCreateForm } from '@/domain/admin/blog/hooks/useBlogCreateForm';
import ProgramCategoryDraftField from '@/domain/admin/program/category/ProgramCategoryDraftField';
import BlogActionButtons from '@/domain/admin/blog/section/BlogActionButtons';
import BlogCreateBasicSection from '@/domain/admin/blog/section/BlogCreateBasicSection';
import BlogDescriptionSection from '@/domain/admin/blog/section/BlogDescriptionSection';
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
      <main className="max-w-screen-xl">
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
          className={`mt-4 flex flex-col gap-4 ${tab === 'write' ? '' : 'hidden'}`}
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
          />

          <div className="flex flex-col gap-1">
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
            {isCategoryAuto && (
              <span className="text-xxsmall12 text-neutral-40">
                제목·태그로 자동 선택됩니다. 직접 바꾸려면 수정을 누르세요.
              </span>
            )}
          </div>

          <h2 className="mt-4 text-xsmall14 font-semibold text-neutral-0">
            본문
          </h2>

          <Suspense fallback={null}>
            <EditorApp onChange={onChangeEditor} />
          </Suspense>

          <BlogDescriptionSection
            description={editingValue.description}
            lexical={content.lexical}
            onChange={onChangeDescription}
          />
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
