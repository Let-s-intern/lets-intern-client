import {
  Facebook,
  Github,
  Globe,
  Instagram,
  Linkedin,
  type LucideIcon,
  Mail,
  MapPin,
  Phone,
  Send,
  Store,
  Youtube,
} from 'lucide-react';
import { SNS_CHANNELS } from '@/common/doc/sns';

const ICONS: Record<string, LucideIcon> = {
  homepage: Globe,
  email: Mail,
  phone: Phone,
  instagram: Instagram,
  youtube: Youtube,
  facebook: Facebook,
  linkedin: Linkedin,
  github: Github,
  telegram: Send,
  googlemap: MapPin,
  naverplace: MapPin,
  smartstore: Store,
};

/** 아이콘이 없는 채널은 줄임 글자로 보여준다. */
export function SnsIcon({
  channel,
  size = 30,
}: {
  channel: string;
  size?: number;
}) {
  const Icon = ICONS[channel];
  if (Icon) return <Icon size={size} strokeWidth={2.2} />;
  const short = SNS_CHANNELS.find((c) => c.id === channel)?.short ?? '?';
  return (
    <span
      className="inline-flex items-center justify-center rounded-[28%] border-2 border-current font-extrabold leading-none"
      style={{
        width: size,
        height: size,
        fontSize: size * (short.length > 2 ? 0.27 : 0.42),
      }}
    >
      {short}
    </span>
  );
}
