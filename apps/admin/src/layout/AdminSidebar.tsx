import { Fragment, useState } from 'react';
import { ImExit } from 'react-icons/im';
import { IoIosArrowDown } from 'react-icons/io';
import { Link, useLocation } from 'react-router-dom';

import {
  useAdminPinnedMenuQuery,
  usePutAdminPinnedMenuMutation,
} from '@/api/pinned-menu/pinnedMenu';
import { useIsAdminQuery } from '@/api/user/user';
import PinnedMenuEditDialog from './pinned-menu/PinnedMenuEditDialog';
import AdminSidebarSearch from './sidebar-search/AdminSidebarSearch';
import StatsEmbedSection from './StatsEmbedSection';

// 메인 web 으로 이동하는 외부 링크의 호스트.
// VITE_WEB_URL 미설정 시 admin 자기 자신의 root 로 fallback (안전장치).
const WEB_URL = import.meta.env.VITE_WEB_URL ?? '/';

export const navData = [
  {
    title: '프로그램 관리',
    itemList: [
      {
        name: '프로그램 개설',
        url: '/programs',
      },
      {
        name: '1:1 LIVE 멘토링',
        url: '/live-mentoring',
      },
      {
        name: '후기 관리',
        url: '/review/challenge',
      },
      {
        name: '프로그램 분류',
        url: '/program-category',
      },
      {
        name: '썸네일 관리',
        url: '/default-thumbnail',
      },
      {
        name: '노출 순서',
        url: '/program-display-order',
      },
    ],
  },
  {
    title: '챌린지 관리',
    itemList: [
      {
        name: '콘텐츠 관리',
        url: '/challenge/contents',
      },
      {
        name: '미션 관리',
        url: '/challenge/missions',
      },
      {
        name: '전체 공지 관리',
        url: '/challenge/notices',
      },
      {
        name: '챌린지 운영',
        url: '/challenge/operation',
      },
      {
        name: '피드백 운영',
        url: '/challenge/feedback-operation',
      },
      {
        name: '1:1 문의',
        url: '/challenge/inquiry',
      },
    ],
  },
  {
    title: '올인원패스 관리',
    itemList: [
      {
        name: '올인원패스 개설',
        url: '/all-in-one-pass',
      },
      {
        name: '자료집 관리',
        url: '/all-in-one-pass/materials',
      },
      {
        name: '공지/가이드 관리',
        url: '/all-in-one-pass/notices',
      },
      {
        name: '회고 관리',
        url: '/all-in-one-pass/retrospectives',
      },
      {
        name: '참여중인 유저 목록',
        url: '/all-in-one-pass/participants',
      },
    ],
  },
  {
    title: 'VOD 관리',
    itemList: [
      {
        name: 'VOD 이용권 설정',
        url: '/vod-pass-product',
      },
      {
        name: 'VOD 이용권 판매 설정',
        url: '/vod-pass-sale-settings',
      },
      {
        name: 'VOD 이용권 구매자',
        url: '/vod-pass-applications',
      },
    ],
  },
  {
    // 다른 그룹과 달리 "관리"를 붙이지 않는다. 이 그룹은 읽기 전용 조회고,
    // 이용 이력은 결제가 아니라 행동이라 결제 그룹 아래에 두면 분류가 어긋난다.
    title: '히스토리',
    itemList: [
      {
        name: '환불 히스토리',
        // 경로는 그대로 둔다. 바꾸면 북마크가 깨진다.
        url: '/refund-history',
      },
      {
        name: '이용 히스토리',
        url: '/usage-history',
      },
    ],
  },
  {
    // 멘토 목록·등록·키워드·렛커 픽·회사 로고. 화면 안 탭으로 오가던 것을 메뉴로 옮겼다(LC-3492)
    title: '멘토 관리',
    itemList: [
      {
        name: '멘토 목록',
        url: '/mentors',
      },
      {
        name: '멘토 등록',
        url: '/mentors/register',
      },
      {
        name: '키워드',
        url: '/mentors/keywords',
      },
      {
        name: '렛커 픽',
        url: '/mentors/pick',
      },
      {
        name: '회사 로고',
        url: '/mentors/company-logos',
      },
    ],
  },
  {
    title: '사용자 관리',
    itemList: [
      {
        name: '커리어 DB',
        url: '/users',
      },
      {
        name: '쿠폰 관리',
        url: '/coupons',
      },
      {
        name: '리드 관리',
        url: '/leads/managements',
      },
      {
        name: '합격 인증 관리',
        url: '/pass-certification',
      },
    ],
  },
  {
    // 로그인·회의 입장처럼 서비스 동작을 바꾸는 설정이라 사용자 관리 바로 뒤에 둔다.
    title: '시스템 관리',
    itemList: [
      {
        name: 'SSO 리다이렉트 화이트리스트',
        url: '/sso/redirect-whitelist',
      },
      {
        name: 'AI 계정 관리',
        url: '/ai-accounts',
      },
      {
        name: '회의 서버 관리',
        url: '/meeting-servers',
      },
      {
        name: '정적 페이지 관리',
        url: '/static-page',
      },
    ],
  },
  {
    title: '큐레이션 관리',
    itemList: [
      {
        name: '큐레이션 목록',
        url: '/home/curation',
      },
    ],
  },
  {
    title: '배너/팝업 관리',
    itemList: [
      {
        name: '상단 띠 배너 관리',
        url: '/banner/top-bar-banners',
      },
      {
        name: '통합 배너 관리',
        url: '/banner/common-banners',
      },
      {
        name: '팝업 관리',
        url: '/banner/pop-up',
      },
    ],
  },
  {
    title: '블로그',
    itemList: [
      {
        name: '블로그 글 관리/등록',
        url: '/blog/list',
      },
      {
        name: '블로그 후기',
        url: '/blog/reviews',
      },
      {
        name: '블로그 광고 배너',
        url: '/blog/banner',
      },
      {
        name: '블로그 팝업 관리',
        url: '/blog/popup',
      },
    ],
  },
  {
    title: '마그넷',
    itemList: [
      {
        name: '마그넷 관리/등록',
        url: '/magnet/list',
      },
    ],
  },
  {
    title: '리드 관리',
    itemList: [
      {
        name: '리드 이벤트',
        url: '/leads/events',
      },
    ],
  },
  {
    title: '서류 진단',
    itemList: [
      {
        name: '서류 진단 프로그램 관리',
        url: '/report/list',
      },
    ],
  },
  {
    title: '나가기',
    itemList: [
      {
        name: '홈페이지로 이동',
        url: WEB_URL,
        isExit: true,
        external: true,
      },
    ],
  },
];

const PINNED_TITLE = '고정 메뉴';

/** 고정할 수 있는 메뉴. 밖으로 나가는 링크는 뺀다 */
const pinnableSections = navData
  .map((section) => ({
    title: section.title,
    itemList: section.itemList
      .filter((item) => !('external' in item && item.external))
      .map(({ name, url }) => ({ name, url })),
  }))
  .filter((section) => section.itemList.length > 0);

const pinnableNameByUrl = new Map(
  pinnableSections.flatMap((section) =>
    section.itemList.map((item) => [item.url, item.name] as const),
  ),
);

/**
 * 서버에 저장된 고정 메뉴 주소를 사이드바 그룹 모양으로 바꾼다. 모든 어드민이 같은 목록을 본다.
 * 이름은 navData 에서 찾고, 메뉴에서 사라진 주소는 뺀다.
 * navData 에는 넣지 않는다. 넣으면 메뉴 검색 결과에 같은 항목이 두 번 나온다.
 */
export const toPinnedNavSection = (urls: string[]) => ({
  title: PINNED_TITLE,
  itemList: urls.flatMap((url) => {
    const name = pinnableNameByUrl.get(url);
    return name ? [{ name, url }] : [];
  }),
});

/**
 * 지금 주소에 해당하는 메뉴 주소. 같은 주소거나 그 아래 경로면 맞고, 여럿이 맞으면 가장 긴 것을 고른다.
 * `/mentors/7`(멘토 상세)은 「멘토 목록」 이지만 `/mentors/pick` 은 「렛커 픽」 하나만 켜진다.
 */
export const findActiveNavUrl = (pathname: string): string | undefined =>
  navData
    .flatMap((section) => section.itemList)
    .filter((item) => !('external' in item && item.external))
    .map((item) => item.url)
    .filter((url) => pathname === url || pathname.startsWith(`${url}/`))
    .sort((a, b) => b.length - a.length)[0];

export const AdminSidebar = () => {
  const { data: isAdmin, isLoading } = useIsAdminQuery();
  const { pathname } = useLocation();
  const activeUrl = findActiveNavUrl(pathname);
  const { data: pinnedUrls = [] } = useAdminPinnedMenuQuery(!!isAdmin);
  const putPinnedMenu = usePutAdminPinnedMenuMutation();
  const [isEditingPinned, setIsEditingPinned] = useState(false);

  if (isLoading || !isAdmin) return null;

  const pinnedNavSection = toPinnedNavSection(pinnedUrls);

  return (
    <aside>
      <nav className="sticky left-0 top-0 z-50 flex h-screen w-48 flex-col gap-4 overflow-y-auto bg-[#353535] py-20 pt-4 text-white shadow-xl">
        <AdminSidebarSearch navData={navData} />
        {[pinnedNavSection, ...navData].map((navSection, index) => (
          <Fragment key={index}>
            {/* 통계(PostHog 임베드) 드롭다운은 나가기 바로 위에 둔다. */}
            {navSection.title === '나가기' && <StatsEmbedSection />}
            <div>
              <div className="flex items-center justify-between border-b border-b-neutral-600 px-4 pb-3">
                <h3 className="text-xsmall16 font-medium">
                  {navSection.title}
                </h3>
                {navSection.title === PINNED_TITLE ? (
                  <button
                    type="button"
                    className="text-xsmall14 text-neutral-400 hover:text-white"
                    onClick={() => setIsEditingPinned(true)}
                  >
                    편집
                  </button>
                ) : (
                  <i className="text-xl text-neutral-600">
                    <IoIosArrowDown />
                  </i>
                )}
              </div>
              <ul>
                {navSection.itemList.map((navItem, index) => {
                  const isExternal =
                    'external' in navItem && navItem.external === true;
                  const isActive = !isExternal && navItem.url === activeUrl;
                  const className = `flex items-center gap-1 py-2 pl-6 text-xsmall14 hover:bg-[#2A2A2A]${
                    isActive ? ' bg-[#2A2A2A] font-semibold' : ''
                  }`;
                  const content = (
                    <>
                      {navItem.name}
                      {'isExit' in navItem && (
                        <i>
                          <ImExit className="translate-y-[1px]" />
                        </i>
                      )}
                    </>
                  );

                  return (
                    <li key={index}>
                      {isExternal ? (
                        <a href={navItem.url} className={className}>
                          {content}
                        </a>
                      ) : (
                        <Link
                          to={navItem.url}
                          className={className}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          {content}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </Fragment>
        ))}
      </nav>
      {isEditingPinned && (
        <PinnedMenuEditDialog
          sections={pinnableSections}
          pinnedUrls={pinnedNavSection.itemList.map((item) => item.url)}
          isSaving={putPinnedMenu.isPending}
          onClose={() => setIsEditingPinned(false)}
          onSave={(urls) =>
            putPinnedMenu.mutate(urls, {
              onSuccess: () => setIsEditingPinned(false),
              onError: () => alert('고정 메뉴를 저장하지 못했습니다.'),
            })
          }
        />
      )}
    </aside>
  );
};
