import { getImageProps } from 'next/image';

import HybridLink from '@/common/HybridLink';
import { BIGFIRM_PATH } from '@/domain/bigfirm/data/links';

import type { MentorBanner } from '../api/getMentorBanner';

const DEFAULT_ALT =
  "서류 탈락, 이유를 모르겠다면? 대기업 현직자에게 '탈락한 서류' 점검 받아보세요! 직무별 현직자 1:1 분석으로 다음 지원 전 개선 포인트 확인하기";

const DEFAULT_BANNER: MentorBanner = {
  title: DEFAULT_ALT,
  landingUrl: BIGFIRM_PATH,
  pcImgUrl: '/images/mentors-list-banner.webp',
  mobileImgUrl: '/images/mentors-list-banner-mobile.webp',
};

interface BannerSectionProps {
  /** 어드민에 등록된 배너. 없으면 기본 배너를 보여준다 */
  banner: MentorBanner | null;
}

const BannerSection = ({ banner }: BannerSectionProps) => {
  const { title, landingUrl, pcImgUrl, mobileImgUrl } =
    banner ?? DEFAULT_BANNER;
  const alt = title ?? '';

  // 화면 폭에 맞는 이미지 하나만 받도록 <picture> 로 분기한다
  const {
    props: { srcSet: desktopSrcSet },
  } = getImageProps({
    src: pcImgUrl,
    alt,
    width: 4480,
    height: 720,
    sizes: '(max-width: 1160px) 100vw, 1120px',
    priority: true,
  });
  const { props: mobileProps } = getImageProps({
    src: mobileImgUrl,
    alt,
    width: 640,
    height: 200,
    sizes: '100vw',
    priority: true,
  });

  const picture = (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktopSrcSet} />
      <img
        {...mobileProps}
        alt={alt}
        className="aspect-[16/5] h-auto w-full object-cover md:aspect-[56/9]"
      />
    </picture>
  );

  // 기본 배너만 이미지 가장자리 색으로 좌우를 채워 화면 폭 전체 띠처럼 보이게 한다
  return (
    <section className={banner ? 'w-full' : 'w-full bg-[#205FFF]'}>
      <h1 className="sr-only">렛츠커리어 멘토</h1>
      {landingUrl ? (
        <HybridLink href={landingUrl} className="mx-auto block max-w-[1120px]">
          {picture}
        </HybridLink>
      ) : (
        <div className="mx-auto max-w-[1120px]">{picture}</div>
      )}
    </section>
  );
};

export default BannerSection;
