import { useId } from 'react';
import type { IconType } from 'react-icons';
import {
  FaAppStoreIos,
  FaBehance,
  FaDiscord,
  FaEnvelopeOpenText,
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaGooglePlay,
  FaInstagram,
  FaLine,
  FaLinkedin,
  FaLocationDot,
  FaPhone,
  FaPinterest,
  FaSoundcloud,
  FaSpotify,
  FaTelegram,
  FaThreads,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6';
import { SiKakaotalk, SiNotion } from 'react-icons/si';
import { SNS_CHANNELS } from '@/common/doc/sns';

const ICONS: Record<string, IconType> = {
  homepage: FaGlobe,
  email: FaEnvelopeOpenText,
  phone: FaPhone,
  instagram: FaInstagram,
  youtube: FaYoutube,
  x: FaXTwitter,
  threads: FaThreads,
  facebook: FaFacebook,
  tiktok: FaTiktok,
  kakaotalk: SiKakaotalk,
  linkedin: FaLinkedin,
  github: FaGithub,
  notion: SiNotion,
  discord: FaDiscord,
  telegram: FaTelegram,
  line: FaLine,
  pinterest: FaPinterest,
  spotify: FaSpotify,
  soundcloud: FaSoundcloud,
  behance: FaBehance,
  googlemap: FaLocationDot,
  googleplay: FaGooglePlay,
  appstore: FaAppStoreIos,
};

/** 아이콘이 없는 채널은 채운 네모에 줄임 글자를 뚫어서 보여준다. */
export function SnsIcon({
  channel,
  size = 30,
}: {
  channel: string;
  size?: number;
}) {
  const id = useId();
  const Icon = ICONS[channel];
  if (Icon) return <Icon size={size} className="shrink-0" />;
  const short = SNS_CHANNELS.find((c) => c.id === channel)?.short ?? '?';
  return (
    <svg
      viewBox="0 0 30 30"
      width={size}
      height={size}
      className="shrink-0"
      aria-hidden
    >
      <mask id={id}>
        <rect width="30" height="30" fill="#fff" />
        <text
          x="15"
          y={short.length > 1 ? 20 : 21.5}
          textAnchor="middle"
          fontSize={short.length > 1 ? 14 : 19}
          fontWeight="900"
          letterSpacing="-0.5"
          fill="#000"
        >
          {short}
        </text>
      </mask>
      <rect
        x="1"
        y="1"
        width="28"
        height="28"
        rx="7"
        fill="currentColor"
        mask={`url(#${id})`}
      />
    </svg>
  );
}
