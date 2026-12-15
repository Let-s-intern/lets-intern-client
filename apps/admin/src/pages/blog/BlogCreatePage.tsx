import '@/domain/admin/blog/blogWebTypography.css';
import { useBlogCreateForm } from '@/domain/admin/blog/hooks/useBlogCreateForm';
import BlogDraftRestoreDialog from '@/domain/admin/blog/section/BlogDraftRestoreDialog';
import BlogFloatingActions from '@/domain/admin/blog/section/BlogFloatingActions';
import BlogSymbolPanel from '@/domain/admin/blog/section/BlogSymbolPanel';
import BlogWebFrame from '@/domain/admin/blog/section/BlogWebFrame';
import { insertTextAtCursor } from '@/domain/admin/blog/utils/editorInsert';
import BlogArticleHeader from '@/domain/admin/blog/section/BlogArticleHeader';
import BlogDescriptionSection from '@/domain/admin/blog/section/BlogDescriptionSection';
import BlogProgramCategoryField from '@/domain/admin/blog/section/BlogProgramCategoryField';
import BlogSharePreview from '@/domain/admin/blog/section/BlogSharePreview';
import { resolveBlogDescription } from '@/domain/admin/blog/utils/blogDescription';
import BlogProgramRecommendSection from '@/domain/admin/blog/section/BlogProgramRecommendSection';
import BlogRecommendSection from '@/domain/admin/blog/section/BlogRecommendSection';
import BlogTagSection from '@/domain/admin/blog/section/BlogTagSection';
import { Tab, Tabs } from '@mui/material';
import { LexicalEditor } from 'lexical';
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
    autoThumbnail,
    autoThumbnailUrl,
    shownThumbnail,
    onChangeAutoThumbnail,
    onChangeTagList,
    onChangeProgramRecommend,
    onChangeBlogRecommend,
    onChangeEditor,
    setDateTime,
    postBlog,
    programCategoryIds,
    setProgramCategoryIds,
    isCategoryAuto,
    pendingDraft,
    restoreDraft,
    discardDraft,
    clearDraft,
    editorSeed,
  } = useBlogCreateForm();
  const [tab, setTab] = useState<'write' | 'detail'>('write');
  // 기호 넣기 패널이 커서 위치에 글자를 넣을 수 있게 에디터를 받아 둔다
  const [editor, setEditor] = useState<LexicalEditor | null>(null);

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
          {/* 왼쪽은 실제 블로그 상세와 같은 폭(본문 692px)·모양으로 고치고, 오른쪽에 설정을 둔다 */}
          <div className="flex items-start gap-4">
            {/* 칸은 글 높이만큼 늘이고, 기호 카드는 그 안에서 화면 세로 가운데에 붙는다 */}
            <div className="w-36 shrink-0 self-stretch">
              <BlogSymbolPanel
                onInsert={(text) => insertTextAtCursor(editor, text)}
              />
            </div>
            <BlogWebFrame path={'/blog/새-글'}>
              <article className="w-[714px]">
                <div className="px-[11px]">
                  <BlogArticleHeader
                    category={editingValue.category}
                    title={editingValue.title}
                    thumbnail={editingValue.thumbnail}
                    autoThumbnail={autoThumbnail}
                    autoThumbnailUrl={autoThumbnailUrl}
                    dateTime={dateTime}
                    onChangeCategory={onChangeCategory}
                    onChangeField={onChangeField}
                    onChangeThumbnail={onChangeThumbnail}
                    onChangeAutoThumbnail={onChangeAutoThumbnail}
                    onChangeDateTime={setDateTime}
                  />
                </div>
                {/* 웹 본문과 같은 글꼴·크기·색·줄바꿈으로 보이게 한다 (blogWebTypography.css) */}
                <div className="blog-web-typography">
                  <Suspense fallback={null}>
                    <EditorApp
                      key={editorSeed.key}
                      initialEditorStateJsonString={editorSeed.lexical}
                      onChange={onChangeEditor}
                      onEditorReady={setEditor}
                    />
                  </Suspense>
                </div>
              </article>
            </BlogWebFrame>

            <aside className="sticky top-4 flex min-w-[18.5rem] max-w-[20.5rem] flex-1 flex-col gap-4">
              <BlogProgramCategoryField
                selectedIds={programCategoryIds}
                isAuto={isCategoryAuto}
                onChange={setProgramCategoryIds}
              />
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
                thumbnail={shownThumbnail}
              />
              <BlogFloatingActions
                onCancel={() => {
                  clearDraft();
                  navigate('/blog/list');
                }}
                onSaveTemp={() => postBlog(false)}
                onPublish={() => postBlog(true)}
                className="w-full"
              />
            </aside>
          </div>
        </div>

        <div
          className={`mt-4 flex items-start gap-6 ${tab === 'detail' ? '' : 'hidden'}`}
        >
          <div className="flex min-w-0 flex-1 flex-col gap-6">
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
          <aside className="sticky top-4 w-80 shrink-0">
            <BlogFloatingActions
              onCancel={() => {
                clearDraft();
                navigate('/blog/list');
              }}
              onSaveTemp={() => postBlog(false)}
              onPublish={() => postBlog(true)}
              className="w-full"
            />
          </aside>
        </div>
        <BlogDraftRestoreDialog
          savedAt={pendingDraft?.savedAt ?? null}
          onRestore={restoreDraft}
          onDiscard={discardDraft}
        />
      </main>
    </div>
  );
};

export default BlogCreatePage;
