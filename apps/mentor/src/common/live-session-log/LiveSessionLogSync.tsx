import { useEffect } from 'react';

import { setLiveSessionLogIdentity } from '@letscareer/live-session/JitsiEmbed/sessionLog';

import { useUserQuery } from '@/api/user/user';
import useAuthStore from '@/store/useAuthStore';

const WEB_URL = import.meta.env.VITE_WEB_URL;

/**
 * 회의 창(JitsiEmbed) 로그에 멘토를 식별해 넣는다.
 * 멘토 앱은 서버가 없어 Turso 토큰을 둘 수 없으므로 웹의 수집 API 로 보낸다.
 */
const LiveSessionLogSync = () => {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const { data: user } = useUserQuery({ enabled: isLoggedIn });

  useEffect(() => {
    if (!WEB_URL || !isLoggedIn || !user) {
      setLiveSessionLogIdentity(null);
      return;
    }
    setLiveSessionLogIdentity({
      endpoint: `${WEB_URL.replace(/\/$/, '')}/api/live-session/log`,
      app: 'mentor',
      role: 'MENTOR',
      userId: user.userId,
      userName: user.name,
    });
  }, [isLoggedIn, user]);

  return null;
};

export default LiveSessionLogSync;
