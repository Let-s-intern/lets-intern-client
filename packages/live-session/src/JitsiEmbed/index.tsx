'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { JitsiMeeting } from '@jitsi/react-sdk';

import { LetsCareerLogo } from './LetsCareerLogo';
import { MicErrorNotice } from './MicErrorNotice';
import {
  createSessionLogger,
  type LiveSessionLogLevel,
  type SessionLogger,
} from './sessionLog';
import { useJitsiConnection } from './useJitsiConnection';

export { default as LiveSessionTimer } from './LiveSessionTimer';
export {
  LiveFeedbackMaterials,
  type LiveFeedbackMaterialsProps,
} from './LiveFeedbackMaterials';
export {
  setLiveSessionLogIdentity,
  type LiveSessionLogIdentity,
} from './sessionLog';

interface JitsiEmbedProps {
  /** 회의실 URL — 외부에서 buildJitsiRoomUrl로 생성해 전달 (셀프호스팅 단일 사용) */
  roomUrl: string;
  /** 헤더에 노출할 회의실 이름 (현재 UI에는 표시 X. SDK userInfo 등 향후 확장용) */
  spaceName?: string;
  /** 닫기 버튼 또는 Jitsi hangup / End for all 시 호출 */
  onClose: () => void;
  /** 좌상단 로고 패널 안(로고 아래)에 함께 묶어 보여줄 내용(예: 세션 타이머). */
  topLeftSlot?: ReactNode;
  /**
   * 우선순위 순 jitsi base 후보 (앱별 env). 지정하면 현재 서버 로드 실패 시
   * 다음 후보로 자동 재등록(failover)한다. 없으면 프로브 후 에러 UI 만 노출.
   */
  baseCandidates?: ReadonlyArray<string | undefined>;
  /** 다음 base 를 BE 에 재등록하는 콜백 (앱별 `PATCH /feedback/{id}/meeting-url`). */
  registerBaseUrl?: (base: string) => Promise<void>;
  /** 모든 후보 소진(입장 가능한 서버 없음) 시 호출. */
  onExhausted?: () => void;
  /**
   * 회의에 실제로 참가했을 때 1회 호출 (`videoConferenceJoined`).
   * 닫기 버튼·hangup 이 같은 `onClose` 로 수렴하므로, "정말 세션을 했는지"는 이 신호로만 구분된다.
   */
  onJoined?: () => void;
}

/**
 * Jitsi 클라이언트 설정 — 카메라(얼굴)·마이크·화면공유 모드.
 *
 * 정책:
 * - 카메라 허용: toolbarButtons에 'camera' 포함 → 얼굴 공유 가능
 * - 시작 시 비디오 ON, 마이크 ON
 * - 화면공유 1인 (Jitsi 기본 동작)
 * - 카메라 트랙 480p (사용자 우회 대비), 화면공유 5~15FPS
 */
const ALLOWED_TOOLBAR_BUTTONS = [
  'microphone',
  'camera',
  'desktop',
  'chat',
  'tileview',
  'fullscreen',
  'raisehand',
  'settings',
  'hangup',
];

// 모바일: 좁은 툴바에서 채팅·설정을 숨겨 핵심 컨트롤만 노출.
const MOBILE_TOOLBAR_BUTTONS = ALLOWED_TOOLBAR_BUTTONS.filter(
  (b) => b !== 'chat' && b !== 'settings',
);

/** 모바일 뷰포트 판정(768px 미만). SSR 안전(window 없으면 false). */
function isMobileViewport(): boolean {
  return typeof window !== 'undefined' && window.innerWidth < 768;
}

const CONFIG_OVERWRITE = {
  startWithVideoMuted: false,
  startWithAudioMuted: false,
  disableSelfView: false,
  toolbarButtons: ALLOWED_TOOLBAR_BUTTONS,
  resolution: 480,
  constraints: {
    video: { height: { ideal: 480, max: 480, min: 240 } },
  },
  disableSimulcast: true,
  desktopSharingFrameRate: { min: 5, max: 15 },
  /*
   * 프리조인("Join meeting") 화면 비활성 — 입장 버튼을 누르면 바로 회의에 들어간다.
   *
   * 예전 키 `prejoinPageEnabled` 는 현재 Jitsi 가 읽지 않는다. 두 배포 서버
   * (jitsi-meet.letscareer.co.kr, fallback) 모두 config.js 가 `prejoinConfig` 만
   * 정의하고 기본값이 `enabled: true` 라, 옛 키로는 프리조인이 그대로 떴다.
   *
   * 이게 후기 유도를 조용히 죽이고 있었다. 후기 모달은 `videoConferenceJoined`
   * 이벤트로만 열리는데(아래 onApiReady 참고), 프리조인 화면에 머무는 동안에는
   * 그 이벤트가 발화하지 않는다. 사용자는 "회의에 들어갔다 나왔는데 후기 창이
   * 안 뜬다"고 느낀다.
   */
  prejoinConfig: { enabled: false },
  /*
   * P2P 비활성 — 항상 JVB(미디어 서버)를 거치게 한다.
   *
   * Jitsi 는 참가자가 2명일 때 기본으로 P2P 로 붙어 브라우저끼리 미디어를 직접 주고받는다.
   * 우리 세션은 멘토·멘티 1:1 이라 기본값이면 사실상 항상 P2P 다.
   *
   * P2P 는 JVB 를 우회하므로 위에서 건 정책(resolution·constraints·disableSimulcast)이
   * 그대로 먹지 않고, 서버가 스트림을 보지 못해 녹화·통계도 잡히지 않는다.
   * 참가자끼리 직접 연결하는 특성상 서로의 IP 도 노출된다.
   * 멘토·멘티 양쪽이 이 설정을 공유하므로 여기 한 곳만 끄면 된다.
   */
  p2p: { enabled: false },
  // 모바일 웹에서 "이 회의에 어떻게 참여하시겠습니까?"(앱으로 열기/브라우저 참여) 딥링킹
  // 인터스티셜을 건너뛰고 바로 브라우저 회의로 입장. (HIDE_DEEP_LINKING_LOGO는 로고만 숨김)
  disableDeepLinking: true,
  // 신버전 워터마크 로고 제거(클라이언트 측). 빈 문자열이면 로고를 그리지 않는다.
  defaultLogoUrl: '',
  // 좌상단 비디오 화질 라벨(예: 480p/HD) 숨김.
  hideConferenceSubject: true,
  // Jitsi 내부 warn/error 로그를 `log` 이벤트로 받아 라이브 세션 로그에 남긴다.
  apiLogLevels: ['warn', 'error'],
};

const INTERFACE_CONFIG_OVERWRITE = {
  // Jitsi 로고/워터마크 전부 숨김 (1차)
  SHOW_JITSI_WATERMARK: false,
  SHOW_WATERMARK_FOR_GUESTS: false,
  SHOW_BRAND_WATERMARK: false,
  SHOW_POWERED_BY: false,
  JITSI_WATERMARK_LINK: '',
  BRAND_WATERMARK_LINK: '',
  DEFAULT_LOGO_URL: '',
  DEFAULT_WELCOME_PAGE_LOGO_URL: '',
  DISABLE_PRESENCE_STATUS: true,
  DISABLE_VIDEO_BACKGROUND: true,
  HIDE_DEEP_LINKING_LOGO: true,
  DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
  // 화면 화질(quality) 라벨/연결 표시 숨김
  VIDEO_QUALITY_LABEL_DISABLED: true,
  CONNECTION_INDICATOR_DISABLED: true,
  // 신 버전 deep linking 페이지에서도 로고 숨김
  GENERATE_ROOMNAMES_ON_WELCOME_PAGE: false,
  DISPLAY_WELCOME_FOOTER: false,
  DISPLAY_WELCOME_PAGE_CONTENT: false,
  DISPLAY_WELCOME_PAGE_TOOLBAR_ADDITIONAL_CONTENT: false,
};

const HEARTBEAT_MS = 30_000;
/** 입장 직후에는 로컬 트랙이 아직 없을 수 있어 잠시 뒤 마이크를 확인한다. */
const MEDIA_CHECK_DELAY_MS = 5_000;
/** Jitsi 내부 로그는 많을 수 있어 회의 창 하나당 이만큼만 남긴다. */
const MAX_JITSI_LOGS = 100;

type ApiPayload = Record<string, unknown> | undefined;

function asRecord(payload: unknown): ApiPayload {
  return typeof payload === 'object' && payload !== null
    ? (payload as Record<string, unknown>)
    : undefined;
}

function text(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null;
}

/** 오류 payload 에서 종류와 내용을 꺼낸다 (micError·cameraError 는 type/message, errorOccurred 는 name/type/message). */
function describeError(payload: unknown) {
  const p = asRecord(payload);
  return {
    errorType: text(p?.type) ?? text(p?.name),
    errorMessage: text(p?.message),
  };
}

/**
 * 그대로 남기는 IFrame API 이벤트 — Jitsi 이벤트 이름: [로그 이벤트 이름, 레벨].
 * 입장·연결 실패·마이크 오류·장치 목록·내부 로그는 아래 onApiReady 에서 따로 처리한다.
 */
const LOGGED_API_EVENTS: Record<
  string,
  [string, (payload: ApiPayload) => LiveSessionLogLevel]
> = {
  videoConferenceLeft: ['left', () => 'info'],
  errorOccurred: [
    'error_occurred',
    (p) => (p?.isFatal === false ? 'warn' : 'error'),
  ],
  participantKickedOut: ['kicked_out', () => 'warn'],
  suspendDetected: ['suspend_detected', () => 'warn'],
  peerConnectionFailure: ['peer_connection_failure', () => 'error'],
  cameraError: ['camera_error', () => 'error'],
  readyToClose: ['ready_to_close', () => 'info'],
  audioMuteStatusChanged: ['audio_mute_changed', () => 'info'],
  videoMuteStatusChanged: ['video_mute_changed', () => 'info'],
  audioAvailabilityChanged: [
    'audio_availability_changed',
    (p) => (p?.available === false ? 'warn' : 'info'),
  ],
  videoAvailabilityChanged: ['video_availability_changed', () => 'info'],
  participantJoined: ['participant_joined', () => 'info'],
  participantLeft: ['participant_left', () => 'info'],
  browserSupport: [
    'browser_support',
    (p) => (p?.supported === false ? 'warn' : 'info'),
  ],
};

/** "일정 시간 후 모달이 저절로 닫힘" 추적용 — 콘솔에도 남기는 종료/실패 계열 이벤트. */
const CONSOLE_DIAGNOSTIC_EVENTS = new Set([
  'videoConferenceLeft',
  'connectionFailed',
  'errorOccurred',
  'participantKickedOut',
  'suspendDetected',
]);

/** 장치 이름에는 사람 이름이 들어가기도 해서 종류별 개수만 남긴다. */
function countDevices(payload: unknown) {
  const devices = asRecord(asRecord(payload)?.devices);
  if (!devices) return null;
  return Object.fromEntries(
    Object.entries(devices).map(([kind, list]) => [
      kind,
      Array.isArray(list) ? list.length : 0,
    ]),
  );
}

function jitsiLogMessage(payload: unknown) {
  const args = asRecord(payload)?.args;
  if (!Array.isArray(args)) return null;
  return args
    .map((arg) => {
      if (typeof arg === 'string') return arg;
      try {
        return JSON.stringify(arg);
      } catch {
        return String(arg);
      }
    })
    .join(' ');
}

interface JitsiApiLike {
  addListener: (event: string, listener: (payload: unknown) => void) => void;
  isAudioAvailable?: () => Promise<boolean>;
  isAudioMuted?: () => Promise<boolean>;
  isVideoAvailable?: () => Promise<boolean>;
}

/** 입장 직후 마이크가 실제로 잡혔는지 남긴다 — 소리 CS 의 1순위 원인. */
function logMediaCheck(api: JitsiApiLike, logger: SessionLogger) {
  if (!api.isAudioAvailable || !api.isAudioMuted || !api.isVideoAvailable) {
    return;
  }
  Promise.all([
    api.isAudioAvailable(),
    api.isAudioMuted(),
    api.isVideoAvailable(),
  ])
    .then(([audioAvailable, audioMuted, videoAvailable]) => {
      logger.log('media_check', {
        level: audioAvailable ? 'info' : 'warn',
        errorType: audioAvailable ? null : 'no_audio_input',
        detail: { audioAvailable, audioMuted, videoAvailable },
      });
    })
    .catch(() => undefined);
}

/** roomUrl을 도메인과 방 이름으로 분리 */
function parseRoomUrl(roomUrl: string): { domain: string; roomName: string } {
  const url = new URL(roomUrl);
  return {
    domain: url.host,
    roomName: decodeURIComponent(url.pathname.replace(/^\//, '')),
  };
}

/** 회의실 마운트 전/실패 시 상태 안내 패널 (프로브·재연결·종단 에러). */
function JitsiConnectionPanel({
  variant,
}: {
  variant: 'probing' | 'reconnecting' | 'failed';
}) {
  const message =
    variant === 'failed'
      ? '회의 서버에 연결할 수 없습니다.\n잠시 후 다시 시도해 주세요.'
      : variant === 'reconnecting'
        ? '다른 회의 서버로 연결하고 있어요…'
        : '회의실에 연결하고 있어요…';

  return (
    <div className="flex h-full w-full items-center justify-center p-8">
      <div className="flex flex-col items-center gap-4 text-center">
        {variant !== 'failed' && (
          <span
            aria-hidden
            className="h-8 w-8 animate-spin rounded-full border-2 border-white/25 border-t-white/80"
          />
        )}
        <p className="whitespace-pre-line text-sm text-neutral-300">
          {message}
        </p>
      </div>
    </div>
  );
}

/**
 * Jitsi 회의실을 임베드하는 본문 컴포넌트.
 *
 * - `@jitsi/react-sdk`의 `JitsiMeeting` 사용 — 스크립트 로드/dispose 자동
 * - hangup / End for all → `onReadyToClose` → 모달 자동 닫힘
 * - 모달 셸은 각 앱에서 자체 BaseModal로 감싸 사용
 */
export function JitsiEmbed({
  roomUrl,
  onClose,
  topLeftSlot,
  baseCandidates,
  registerBaseUrl,
  onExhausted,
  onJoined,
}: JitsiEmbedProps) {
  const { domain, roomName } = parseRoomUrl(roomUrl);
  const { status, reportRuntimeError } = useJitsiConnection({
    roomUrl,
    baseCandidates,
    registerBaseUrl,
    onExhausted,
  });

  // 라이브 세션 로그 — 회의 창 하나(마운트 1회)에 로거 하나. failover 로 roomUrl 이 바뀌어도 같은 창이다.
  const roomUrlRef = useRef(roomUrl);
  roomUrlRef.current = roomUrl;
  const [logger] = useState(() =>
    createSessionLogger(() => roomUrlRef.current),
  );
  const joinedRef = useRef(false);
  const jitsiLogCountRef = useRef(0);
  const [micError, setMicError] = useState<{ type: string | null } | null>(
    null,
  );

  useEffect(() => {
    const detach = logger.attach();
    logger.log('open');
    const heartbeat = setInterval(() => {
      if (joinedRef.current) logger.log('heartbeat');
    }, HEARTBEAT_MS);
    const handlePageHide = () => {
      logger.log('page_hide');
      logger.flush();
    };
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('pagehide', handlePageHide);
      logger.log('close');
      detach();
    };
  }, [logger]);

  // 회의 서버 연결 상태 — 프로브 중·다른 서버로 재연결·연결 불가
  useEffect(() => {
    logger.log('connection_status', {
      level:
        status === 'failed'
          ? 'error'
          : status === 'reconnecting'
            ? 'warn'
            : 'info',
      errorType: status === 'failed' ? 'meeting_server_unreachable' : null,
      detail: { status, host: domain },
    });
  }, [logger, status, domain]);

  // 툴바 버튼은 Jitsi 마운트 시 1회 고정 → 렌더 시점 뷰포트로 모바일 여부 결정(mount당 1회).
  const [configOverwrite] = useState(() => ({
    ...CONFIG_OVERWRITE,
    toolbarButtons: isMobileViewport()
      ? MOBILE_TOOLBAR_BUTTONS
      : ALLOWED_TOOLBAR_BUTTONS,
  }));

  return (
    <div className="relative h-full w-full bg-neutral-900">
      {/* 좌상단 — 로고 + (옵션)타이머를 하나의 반투명 아크릴 패널로 묶는다.
          backdrop-blur로 뒤의 화상/잔여 Jitsi 워터마크를 흐리게 덮고, 워터마크 링크 클릭도 막는다. */}
      <div
        data-watermark-cover
        className="rounded-xxl absolute left-3 top-3 z-[5] flex flex-col gap-1.5 overflow-hidden bg-black/35 p-3 backdrop-blur-md"
      >
        <div className="flex h-8 items-center pl-1">
          <LetsCareerLogo className="h-5 w-auto" />
        </div>
        {topLeftSlot}
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="닫기"
        className="absolute right-3 top-3 z-10 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur transition-colors hover:bg-black/80"
      >
        닫기
      </button>
      {status === 'ready' ? (
        <JitsiMeeting
          domain={domain}
          roomName={roomName}
          configOverwrite={configOverwrite}
          interfaceConfigOverwrite={INTERFACE_CONFIG_OVERWRITE}
          onReadyToClose={onClose}
          onApiReady={(rawApi) => {
            const api = rawApi as unknown as JitsiApiLike;
            // 회의 참가 성공 여부 추적 — 참가 후의 일시적 connectionFailed(네트워크
            // 블립)에는 서버를 갈아타지 않는다(멘토·멘티 방이 통째로 바뀌는 것 방지).
            // 참가 전 실패(external_api.js 는 떴지만 회의 백엔드가 죽은 경우)만 다음
            // 후보 서버로 failover 한다.
            let joined = false;
            joinedRef.current = false;

            // 이벤트마다 리스너를 하나만 단다 — 로그·콘솔·기존 동작을 한 핸들러에서 처리한다.
            const on = (event: string, handler: (payload: unknown) => void) => {
              api.addListener(event, (payload: unknown) => {
                if (CONSOLE_DIAGNOSTIC_EVENTS.has(event)) {
                  // eslint-disable-next-line no-console
                  console.warn(`[JitsiEmbed] ${event}`, payload);
                }
                handler(payload);
              });
            };

            for (const [event, [name, levelOf]] of Object.entries(
              LOGGED_API_EVENTS,
            )) {
              on(event, (payload) => {
                const p = asRecord(payload);
                const level = levelOf(p);
                if (event === 'videoConferenceLeft') joinedRef.current = false;
                logger.log(name, {
                  level,
                  ...(level === 'info' ? {} : describeError(payload)),
                  detail: payload,
                });
              });
            }

            on('videoConferenceJoined', (payload) => {
              joined = true;
              joinedRef.current = true;
              logger.setEndpointId(text(asRecord(payload)?.id));
              logger.log('joined', {
                detail: { roomName: asRecord(payload)?.roomName },
              });
              setTimeout(
                () => logMediaCheck(api, logger),
                MEDIA_CHECK_DELAY_MS,
              );
              onJoined?.();
            });
            on('connectionFailed', (payload) => {
              const { errorType, errorMessage } = describeError(payload);
              logger.log('connection_failed', {
                level: 'error',
                errorType: errorType ?? (joined ? 'after_join' : 'before_join'),
                errorMessage,
                detail: { joined, payload },
              });
              if (!joined) reportRuntimeError();
            });
            on('micError', (payload) => {
              const { errorType, errorMessage } = describeError(payload);
              logger.log('mic_error', {
                level: 'error',
                errorType,
                errorMessage,
                detail: payload,
              });
              setMicError({ type: errorType });
            });
            on('deviceListChanged', (payload) => {
              logger.log('device_list_changed', {
                detail: countDevices(payload),
              });
            });
            on('log', (payload) => {
              if (jitsiLogCountRef.current >= MAX_JITSI_LOGS) return;
              jitsiLogCountRef.current += 1;
              const isError = asRecord(payload)?.logLevel === 'error';
              logger.log('jitsi_log', {
                level: isError ? 'error' : 'warn',
                errorType: isError ? 'jitsi_error' : 'jitsi_warn',
                errorMessage: jitsiLogMessage(payload),
              });
            });
          }}
          getIFrameRef={(node) => {
            node.style.height = '100%';
            node.style.width = '100%';
            node.style.border = '0';
          }}
        />
      ) : (
        <JitsiConnectionPanel variant={status} />
      )}
      {micError && (
        <MicErrorNotice
          type={micError.type}
          onClose={() => setMicError(null)}
        />
      )}
    </div>
  );
}
