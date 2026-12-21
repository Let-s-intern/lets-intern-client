'use client';

import { setLiveSessionLogIdentity } from '@letscareer/live-session/JitsiEmbed/sessionLog';
import { useEffect } from 'react';

import { useUserQuery } from '@/api/user/user';

/**
 * 회의 창(JitsiEmbed) 로그에 멘티를 식별해 넣는다. 웹은 같은 출처의 수집 API 로 보낸다.
 */
const LiveSessionLogSync = () => {
  const { data: user } = useUserQuery();

  useEffect(() => {
    setLiveSessionLogIdentity(
      user
        ? {
            endpoint: '/api/live-session/log',
            app: 'web',
            role: 'MENTEE',
            userId: user.userId,
            userName: user.name,
          }
        : null,
    );
  }, [user]);

  return null;
};

export default LiveSessionLogSync;
