import clsx from 'clsx';
import { CiTrash } from 'react-icons/ci';

import { usePageableWithSearchParams } from '@/hooks/usePageableWithSearchParams';
import dayjs from '@/lib/dayjs';
import { Link } from 'react-router-dom';
import { ChangeEvent, useCallback } from 'react';
import {
  useBlogListQuery,
  useDeleteBlogMutation,
  usePatchBlogMutation,
} from '@/api/blog/blog';
import { BlogThumbnail, PatchBlogReqBody } from '@/api/blog/blogSchema';
import { blogCategory } from '@/utils/convert';
import MuiPagination from '@/domain/program/pagination/MuiPagination';

// 메인 web 으로 이동하는 외부 링크의 호스트.
// VITE_WEB_URL 미설정 시 admin 자기 자신의 root 로 fallback (안전장치).
const WEB_URL = import.meta.env.VITE_WEB_URL ?? '/';

// 제목이 남는 폭을 다 쓰도록 나머지 칸은 내용만큼만 잡는다
const blogColumnWidth = {
  id: 'w-16 shrink-0',
  displayDate: 'w-36 shrink-0',
  category: 'w-32 shrink-0',
  title: 'min-w-0 flex-1',
  isVisible: 'w-20 shrink-0',
  management: 'w-28 shrink-0',
  status: 'w-20 shrink-0',
};
const EMPTY_PAGE_INFO = { totalPages: 0 };

export default function BlogTable() {
  const { pageable, handlePageChange: handlePageChangeBase } =
    usePageableWithSearchParams({ defaultPage: 1, defaultSize: 10 });

  const { data, isLoading } = useBlogListQuery({
    pageable,
  });
  const deleteBlogMutation = useDeleteBlogMutation();
  const patchBlogMutation = usePatchBlogMutation();

  const deleteBlog = (blogId: number) => {
    const isDelete = window.confirm('정말로 삭제하시겠습니까?');
    if (isDelete) {
      deleteBlogMutation.mutate(blogId);
    }
  };

  const handleCheck = (
    event: ChangeEvent<HTMLInputElement>,
    checkedBlog: BlogThumbnail,
  ) => {
    if (event.target.checked) {
      const reqBody: PatchBlogReqBody = {
        id: checkedBlog.id,
        isDisplayed: true,
        displayDate: checkedBlog.displayDate
          ? dayjs(checkedBlog.displayDate).format('YYYY-MM-DDTHH:mm')
          : dayjs().format('YYYY-MM-DDTHH:mm'),
      };
      patchBlogMutation.mutate(reqBody);
    } else {
      const reqBody: PatchBlogReqBody = {
        id: checkedBlog.id,
        isDisplayed: false,
      };
      patchBlogMutation.mutate(reqBody);
    }
  };

  const handlePageChange = useCallback(
    (event: React.ChangeEvent<unknown>, page: number) => {
      handlePageChangeBase(event, page);
      window.scrollTo(0, 0);
    },
    [handlePageChangeBase],
  );

  return (
    <div className="mt-3 min-w-[60rem]">
      {/* TableHeader */}
      <div className="flex rounded-sm bg-[#E5E5E5]">
        <TableHeaderCell widthClassName={blogColumnWidth.id}>
          id
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.displayDate}>
          게시일자
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.category}>
          카테고리
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.title}>
          제목
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.isVisible}>
          노출여부
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.status}>
          상태
        </TableHeaderCell>
        <TableHeaderCell widthClassName={blogColumnWidth.management}>
          관리
        </TableHeaderCell>
      </div>

      {/* TableBody */}
      {isLoading ? (
        <div className="py-6 text-center">블로그를 가져오는 중입니다..</div>
      ) : data?.blogInfos.length === 0 ? (
        <div className="py-6 text-center">개설된 블로그가 없습니다.</div>
      ) : (
        <div className="mb-8 mt-3 flex flex-col gap-2">
          {data?.blogInfos.map((blogInfo) => (
            <div
              key={blogInfo.blogThumbnailInfo.id}
              className="flex rounded-md border border-neutral-200"
            >
              <TableBodyCell widthClassName={blogColumnWidth.id}>
                <a
                  href={`${WEB_URL}/blog/${blogInfo.blogThumbnailInfo.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  {blogInfo.blogThumbnailInfo.id}
                </a>
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.displayDate}>
                {blogInfo.blogThumbnailInfo.displayDate
                  ? dayjs(blogInfo.blogThumbnailInfo.displayDate).format(
                      'YYYY년 M월 D일',
                    )
                  : null}
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.category}>
                {blogCategory[blogInfo.blogThumbnailInfo.category!]}
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.title}>
                <span
                  className="w-full truncate px-3 text-left"
                  title={blogInfo.blogThumbnailInfo.title ?? undefined}
                >
                  {blogInfo.blogThumbnailInfo.title}
                </span>
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.isVisible}>
                <input
                  type="checkbox"
                  data-blog-id={blogInfo.blogThumbnailInfo.id}
                  checked={blogInfo.blogThumbnailInfo.isDisplayed!}
                  onChange={(event) =>
                    handleCheck(
                      event,
                      blogInfo.blogThumbnailInfo as BlogThumbnail,
                    )
                  }
                />
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.status}>
                {blogInfo.blogThumbnailInfo.isDisplayed ? '발행' : '임시저장'}
              </TableBodyCell>
              <TableBodyCell widthClassName={blogColumnWidth.management}>
                <div className="flex items-center gap-4">
                  <Link to={`/blog/edit/${blogInfo.blogThumbnailInfo.id}`}>
                    <i>
                      <img src="/icons/edit-icon.svg" alt="수정 아이콘" />
                    </i>
                  </Link>
                  <button
                    onClick={() => deleteBlog(blogInfo.blogThumbnailInfo.id)}
                  >
                    <i className="text-[1.75rem]">
                      <CiTrash />
                    </i>
                  </button>
                </div>
              </TableBodyCell>
            </div>
          ))}
        </div>
      )}

      {/* 화면 맨 아래에 붙으면 누르기 어려워 아래 여백을 둔다 */}
      <div className="flex pb-24">
        <MuiPagination
          page={pageable.page}
          pageInfo={data?.pageInfo ?? EMPTY_PAGE_INFO}
          onChange={handlePageChange}
        />
      </div>
    </div>
  );
}

interface TableHeaderCellProps {
  widthClassName: string;
  children: React.ReactNode;
}

function TableHeaderCell({ widthClassName, children }: TableHeaderCellProps) {
  return (
    <div
      className={clsx(
        'flex justify-center py-2 text-sm font-medium text-[#717179]',
        widthClassName,
      )}
    >
      {children}
    </div>
  );
}

interface TableBodyCellProps {
  widthClassName: string;
  children: React.ReactNode;
}

function TableBodyCell({ widthClassName, children }: TableBodyCellProps) {
  return (
    <div
      className={clsx(
        'flex items-center justify-center py-4 text-center text-sm text-zinc-600',
        widthClassName,
      )}
    >
      {children}
    </div>
  );
}
