'use client';

// 챌린지 구매 창의 첫 화면. 외부 서비스가 상품 코드로 연다. 기수를 고르면 기존 플랜 시트와 결제 화면을 지난다.
import { useProgramApplicationQuery } from '@/api/application';
import LoadingContainer from '@/common/loading/LoadingContainer';
import { applyChallengeVersion } from '@/domain/program/challenge/utils/challengeVersionRoute';
import PricePlanBottomSheet from '@/domain/program/PricePlanBottomSheet';
import dayjs from '@/lib/dayjs';
import { twMerge } from '@/lib/twMerge';
import type { ActiveChallengeType } from '@/schema';
import useAuthStore from '@/store/useAuthStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { type ReactNode, useEffect, useState } from 'react';
import { useProductChallengesQuery, usePurchaseChallengeQuery } from '../api';
import {
  buildPurchaseEntryPath,
  REDIRECT_URI_PARAM,
} from '../utils/purchasePath';
import { savePurchaseWindow } from '../utils/purchaseWindow';
import PurchaseReturn from './PurchaseReturn';

const Notice = ({ children }: { children: ReactNode }) => (
  <p className="py-10 text-center text-xsmall14 text-neutral-30">{children}</p>
);

const rowKey = (row: ActiveChallengeType) =>
  `${row.id}-${row.challengeVersionId ?? ''}`;

const CohortOption = ({
  row,
  checked,
  onSelect,
}: {
  row: ActiveChallengeType;
  checked: boolean;
  onSelect: () => void;
}) => (
  <label
    className={twMerge(
      'flex cursor-pointer items-center gap-3 rounded-xs border px-4 py-3',
      checked ? 'border-primary bg-primary-5' : 'border-neutral-80',
    )}
  >
    <input
      type="radio"
      name="cohort"
      className="accent-primary"
      checked={checked}
      onChange={onSelect}
    />
    <span className="min-w-0">
      <span className="block text-xsmall14 font-semibold text-neutral-0">
        {row.programTitle ?? row.title}
      </span>
      <span className="mt-0.5 block text-xsmall14 text-neutral-30">
        {dayjs(row.startDate).format('M월 D일(dd)')} 시작 ·{' '}
        {dayjs(row.endDate).format('M월 D일(dd)')} 종료
      </span>
    </span>
  </label>
);

const CohortPurchase = ({
  row,
  productCode,
  redirectUri,
}: {
  row: ActiveChallengeType;
  productCode: string;
  redirectUri: string;
}) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const challengeQuery = usePurchaseChallengeQuery(row.id);
  const applicationQuery = useProgramApplicationQuery('challenge', row.id);

  if (challengeQuery.isLoading || applicationQuery.isLoading) {
    return <LoadingContainer className="py-6" />;
  }
  if (!challengeQuery.data || !applicationQuery.data) {
    return <Notice>신청 정보를 불러오지 못했어요. 다시 열어 주세요.</Notice>;
  }
  if (applicationQuery.data.applied) {
    return (
      <>
        <p className="text-center text-xsmall14 text-neutral-30">
          이미 신청한 기수예요.
        </p>
        <PurchaseReturn redirectUri={redirectUri} />
      </>
    );
  }

  const versionId = row.challengeVersionId ?? null;
  const version =
    challengeQuery.data.versionList?.find(
      (item) => item.challengeVersionId === versionId,
    ) ?? null;

  return (
    <>
      <a
        href={`/program/challenge/${row.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="self-center text-xsmall14 text-neutral-40 underline"
      >
        챌린지 소개 보기
      </a>
      <button
        type="button"
        className="w-full rounded-md bg-primary px-6 py-3 font-medium text-neutral-100"
        onClick={() => {
          savePurchaseWindow({ productCode, redirectUri, challengeId: row.id });
          setIsSheetOpen(true);
        }}
      >
        신청하기
      </button>
      <PricePlanBottomSheet
        challenge={applyChallengeVersion(challengeQuery.data, version)}
        challengeId={String(row.id)}
        challengeVersionId={versionId}
        isOpen={isSheetOpen}
        onClose={() => setIsSheetOpen(false)}
        showMembershipBenefit
      />
    </>
  );
};

export default function ChallengePurchaseView({
  productCode,
}: {
  productCode: string;
}) {
  const router = useRouter();
  const redirectUri = useSearchParams().get(REDIRECT_URI_PARAM);
  const { isLoggedIn, isInitialized } = useAuthStore();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const challengesQuery = useProductChallengesQuery(productCode);

  useEffect(() => {
    if (!redirectUri || !isInitialized || isLoggedIn) return;
    const params = new URLSearchParams({
      redirect: buildPurchaseEntryPath(productCode, redirectUri),
    });
    router.replace(`/login?${params}`);
  }, [isInitialized, isLoggedIn, productCode, redirectUri, router]);

  const renderBody = () => {
    if (!redirectUri) {
      return <Notice>신청 버튼을 눌렀던 화면에서 다시 열어 주세요.</Notice>;
    }
    if (!isLoggedIn || challengesQuery.isLoading) {
      return <LoadingContainer className="py-10" />;
    }
    if (!challengesQuery.data) {
      return <Notice>모집 정보를 불러오지 못했어요. 다시 열어 주세요.</Notice>;
    }
    const rows = challengesQuery.data;
    if (rows.length === 0) {
      return <Notice>지금 모집 중인 기수가 없어요.</Notice>;
    }

    // 가장 빨리 시작하는 기수를 미리 골라 둔다
    const selected = rows.find((row) => rowKey(row) === selectedKey) ?? rows[0];
    return (
      <>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-3 text-xsmall14 text-neutral-30">
            참여할 기수를 골라 주세요.
          </legend>
          {rows.map((row) => (
            <CohortOption
              key={rowKey(row)}
              row={row}
              checked={row === selected}
              onSelect={() => setSelectedKey(rowKey(row))}
            />
          ))}
        </fieldset>
        <CohortPurchase
          key={rowKey(selected)}
          row={selected}
          productCode={productCode}
          redirectUri={redirectUri}
        />
      </>
    );
  };

  return (
    <main className="flex min-h-screen justify-center bg-neutral-95 px-4 py-6">
      <section className="flex h-fit w-full max-w-[480px] flex-col gap-4 rounded-md bg-white p-5">
        <h1 className="text-medium22 font-bold text-neutral-0">챌린지 신청</h1>
        {renderBody()}
      </section>
    </main>
  );
}
