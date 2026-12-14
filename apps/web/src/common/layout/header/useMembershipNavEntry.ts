import { useGetMembershipHeader } from '@/domain/all-in-one-pass/api/header';
import { useGetAllInOnePassLanding } from '@/domain/all-in-one-pass/api/landing';
import { useGetOpenMembershipPrivilege } from '@/domain/all-in-one-pass/api/privilege';

export interface MembershipNavEntry {
  title: string;
  href: string;
  /** 활성 밑줄 판정용 경로 prefix (쿼리 제외) */
  activePath: string;
  /** 현재 판매 중인 패스가 있는지 */
  isOpen: boolean;
  /**
   * 어드민이 드롭다운·각각 노출로 2개 이상 골랐을 때만 있다(items 와 함께).
   * 데스크톱은 DROPDOWN 이면 "올인원패스" 드롭다운, SEPARATE 면 패스마다 최상위 메뉴. 모바일 드로어는 둘 다 여러 줄
   */
  displayMode?: 'DROPDOWN' | 'SEPARATE';
  items?: { title: string; href: string }[];
}

// 열린 패스가 없을 때: 문구는 "올인원패스", 클릭 시 프로그램 목록의 올인원패스 필터로 이동
const FALLBACK_ENTRY: MembershipNavEntry = {
  title: '올인원패스',
  href: '/program?type=MEMBERSHIP',
  activePath: '/program',
  isOpen: false,
};

const passHref = (membershipId: number) => `/all-in-one-pass/${membershipId}`;

const passEntry = (
  membershipId: number,
  title: string,
): MembershipNavEntry => ({
  title,
  href: passHref(membershipId),
  activePath: passHref(membershipId),
  isOpen: true,
});

/**
 * 현재 판매 중인(노출 ON + 판매기간 내) 패스가 1개면 그 패스의 제목을 띄우고 랜딩으로,
 * 0개면 "올인원패스" 문구로 프로그램 목록으로 연결.
 *
 * 2개 이상이면 어드민 헤더 설정(GET /membership/header, LC-3746·LC-3747)을 따른다.
 * 고른 패스가 2개 이상이면 표시 방식(displayMode)과 items, 1개면 방식과 무관하게 그 패스로 바로,
 * 없거나 LIST 면 "올인원패스" 문구로 프로그램 목록.
 */
export function useMembershipNavEntry(): MembershipNavEntry {
  const { data: open } = useGetOpenMembershipPrivilege();
  const multiOpen = (open?.openCount ?? 0) >= 2;
  const membershipId = open?.exists ? (open.membershipId ?? 0) : 0;
  const { data: landing } = useGetAllInOnePassLanding(
    multiOpen ? 0 : membershipId,
  );
  const { data: header } = useGetMembershipHeader({ enabled: multiOpen });

  if (!multiOpen) {
    return membershipId > 0 && landing?.title
      ? passEntry(membershipId, landing.title)
      : FALLBACK_ENTRY;
  }

  if (!header || header.displayMode === 'LIST') return FALLBACK_ENTRY;

  if (header.items.length === 1) {
    return passEntry(header.items[0].membershipId, header.items[0].title);
  }

  if (header.items.length >= 2) {
    return {
      ...FALLBACK_ENTRY,
      displayMode: header.displayMode,
      items: header.items.map((item) => ({
        title: item.title,
        href: passHref(item.membershipId),
      })),
    };
  }

  return FALLBACK_ENTRY;
}
