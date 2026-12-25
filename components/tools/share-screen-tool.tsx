'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type ClipboardEvent, type DragEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import {
  Activity, AlertTriangle, Camera, CameraOff, ChevronDown, Copy, Download, Expand, Flashlight, FlashlightOff, Gauge, MoreHorizontal, Smartphone,
  LoaderCircle, Maximize2, MessageCircle, Mic, MicOff, MonitorUp, Paperclip, PhoneOff,
  PenLine, PictureInPicture2, Send, Settings2, Shrink, Square, SwitchCamera, UsersRound, Volume2, VolumeX, Wifi, X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TOOL_ID, trackEvent } from '@/lib/analytics';
import { createRandomHex } from '@/lib/screenshare/auth';
import {
  getCaptureLevelConstraints, getInitialCaptureConstraints, getPeerBitrateCeiling,
  chooseAutomaticCaptureLevel, classifyConnection, computeConnectionMetrics,
  type AutomaticCaptureLevel, type ConnectionMetrics, type StatsBaseline,
} from '@/lib/screenshare/quality';
import {
  allocatePeerBitrate, estimateUploadTraffic, formatDataAmount, getConsumptionPercent,
  getConsumptionThresholds, getNominalVideoBitrate, getProjectedHourlyBytes,
  measureInboundMediaDelta, measureOutboundMediaDelta,
  type ByteCounterState,
} from '@/lib/screenshare/usage';
import {
  defaultShareScreenPreferences, getSessionLimitForPreset, getUploadBudgetForPreset,
  loadShareScreenPreferences, SHARE_SCREEN_PREFERENCES_KEY, type ShareScreenPreferences,
} from '@/lib/screenshare/preferences';
import { getBrowserNetworkInformation, classifyBrowserNetwork, type BrowserNetworkInfo } from '@/lib/screenshare/network-info';
import { qualityProfiles, SCREENSHARE_TRANSFER_TTL_SECONDS, type KickVoteView, type QualityMode, type ScreenShareSignal, type UnsequencedSignal } from '@/lib/screenshare/protocol';
import { getShareScreenUi } from '@/data/i18n/share-screen-ui';
import { getShareScreenCallCopy } from '@/data/i18n/share-screen-call';
import { bindCallMediaTracks, createCallMediaTransceivers, getDisplayMediaOptions, getRemoteTrackKind, mapCallMediaTransceivers, type CallMediaKind, type CallMediaTransceivers } from '@/lib/screenshare/media';
import { meshParticipantIds } from '@/lib/screenshare/mesh';
import {
  buildCameraConstraints, buildMicrophoneConstraints, detectFacingMode, isScreenCaptureSupported, normalizeDevices,
  shouldMirrorPreview, supportsOutputSelection,
  type DetectedFacing, type FacingMode, type MediaDeviceOption,
} from '@/lib/screenshare/devices';
import {
  CHAT_FILE_LARGE_BYTES, CHAT_FILE_MAX_BYTES, ChatFileReceiver, buildFileMeta, isInlineImageType, openDiskWriter, queueChannelTask, sendFileOverChannel, supportsDiskSave, type DiskWriter,
  parseReplyRef, type CallChatMessage, type ChatAttachment, type ChatFileReceiverEvent,
} from '@/lib/screenshare/chat-files';
import { downloadBlob } from '@/lib/qr-code';
import { formatBytes } from '@/lib/file-size';
import { playJoinSound, playMessageSound } from '@/lib/screenshare/call-sounds';
import { clearCallSession, loadCallSession, saveCallSession, updateCallSessionCursor, type HostCallSession } from '@/lib/screenshare/session';
import { CallSheet } from '@/components/tools/share-screen/call-sheet';
import { ChatMessage } from '@/components/tools/share-screen/chat-message';
import { ChatContextMenu } from '@/components/tools/share-screen/chat-context-menu';
import { Whiteboard, type BoardMessageHandlerRef } from '@/components/tools/share-screen/whiteboard';
import { DevicePicker } from '@/components/tools/share-screen/device-picker';
import { CelularComoWebcamTool } from '@/components/tools/celular-como-webcam-tool';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

type Props = { locale?: AppLocale; initialRoomId?: string };
type ApiError = Error & { code?: string };
type HostPeer = {
  id: string;
  displayName: string;
  cameraOn: boolean;
  microphoneOn: boolean;
  pc: RTCPeerConnection;
  senders: RTCRtpSender[];
  senderKinds: CallMediaKind[];
  transceivers: CallMediaTransceivers;
  chatChannel: RTCDataChannel | null;
  negotiationId: string;
  candidates: RTCIceCandidateInit[];
  metrics: ConnectionMetrics | null;
  state: RTCPeerConnectionState;
  economy: boolean;
  lastAdaptation: number;
  restartCount: number;
  byteCounters: ByteCounterState;
  lastStatsAt: number;
  baseline: StatsBaseline | null;
  congestionSince: number | null;
  stableSince: number | null;
  appliedBitrate: number;
};
type HostRuntime = {
  roomId: string;
  token: string;
  stream: MediaStream;
  deviceStream: MediaStream | null;
  peers: Map<string, HostPeer>;
  cursor: number;
  startedAt: number;
  roomUrl: string;
  audioAvailable: boolean;
  screenSharerId: string | null;
  iceServers: RTCIceServer[];
  lastStatsAt: number;
  byteCounters: ByteCounterState;
  sessionBytes: number;
  lastUploadMbps: number | null;
  captureLevel: AutomaticCaptureLevel;
  captureLevelSince: number;
  lastTrackConstraintAt: number;
  everConnected: boolean;
  closed: boolean;
  /** Set after a reload: the next roster creates connections to viewers who are still in the room. */
  resumeRoster?: boolean;
};
type ViewerMeshPeer = { id: string; pc: RTCPeerConnection; negotiationId: string; candidates: Array<{ negotiationId: string; candidate: RTCIceCandidateInit }>; transceivers: CallMediaTransceivers | null; senders: RTCRtpSender[]; senderKinds: CallMediaKind[]; chatChannel: RTCDataChannel | null; bytes: ByteCounterState; lastStatsAt: number; state: RTCPeerConnectionState };
type ViewerRuntime = { roomId: string; peerId: string; token: string; pc: RTCPeerConnection; transceivers: CallMediaTransceivers | null; senders: RTCRtpSender[]; senderKinds: CallMediaKind[]; chatChannel: RTCDataChannel | null; meshPeers: Map<string, ViewerMeshPeer>; localStream: MediaStream | null; screenStream: MediaStream | null; cursor: number; negotiationId: string | null; candidates: Array<{ negotiationId: string; candidate: RTCIceCandidateInit }>; bytes: ByteCounterState; sessionBytes: number; lastStatsAt: number; lastAdaptation: number; heartbeatTimer: number | null; pollTimer: number | null; recoveryTimer: number | null; connected: boolean; completed: boolean; closed: boolean };
type ViewerRosterPayload = { host: ParticipantView; hostPeerId: string; peers: ParticipantView[]; screenSharerId: string | null; audioAvailable: boolean; kickVote?: KickVoteView | null };
type HostRosterPayload = { host?: { displayName: string }; peers: Array<{ id: string; displayName: string; cameraOn: boolean; microphoneOn: boolean }>; pending: Array<{ id: string; displayName: string }>; screenSharerId: string | null; audioAvailable: boolean; kickVote?: KickVoteView | null };
type PeerView = { id: string; displayName: string; state: RTCPeerConnectionState; metrics: ConnectionMetrics | null; cameraOn: boolean; microphoneOn: boolean };
type ParticipantView = { id: string; displayName: string; state: string; cameraOn: boolean; microphoneOn: boolean };
type RemoteMedia = { camera?: MediaStream; screen?: MediaStream; microphone?: MediaStream; screenAudio?: MediaStream };
type RoomView = { roomId: string; token: string; roomUrl: string; viewerLimit: number; startedAt: number; audioAvailable: boolean; hostName: string; access: 'public' | 'private'; screenSharerId: string | null };
type ViewerRoom = { state: string; viewerCount: number; viewerLimit: number; audioAvailable: boolean; createdAt?: number; qualityMode?: QualityMode; hostName?: string; hostPeerId?: string; access?: 'public' | 'private'; screenSharerId?: string | null; hostCameraOn?: boolean; hostMicrophoneOn?: boolean };
type CallMediaSession = {
  setActionHandler: (action: string, handler: ((details?: unknown) => void) | null) => void;
  setCameraActive?: (active: boolean) => void;
  setMicrophoneActive?: (active: boolean) => void;
};
type ExtendedCopy = {
  warningTitle: string; warningBody: string; dataUseNotice: string; cellularRisk: string; unknownRisk: string;
  startEconomy: string; adjustSettings: string; continueChosen: string; rememberChoice: string;
  network: string; wifi: string; cellular: string; ethernet: string; unknown: string; browserNoNetworkInfo: string;
  saveData: string; limitedConnection: string; dataSaver: string; contentType: string; automatic: string; textWork: string; videoGames: string;
  uploadBudget: string; budgetEconomy: string; budgetModerate: string; budgetBalanced: string; budgetHigh: string; budgetCustom: string;
  viewerLimit: string; maximumViewers: string; sessionDataLimit: string; unlimited: string; custom: string; alertPolicy: string; warnOnly: string; reduceQuality: string; stopAtLimit: string;
  currentRate: string; dataSent: string; averageMinute: string; projectedHour: string; budgetTarget: string; estimated: string; measured: string; mediaOnly: string;
  qualityMode: string; contentHintNote: string; budgetWarning: string; viewerJoined: string; qualityReduced: string; limitReached: string; limitProgress: string;
  economyViewer: string; autoViewer: string; askEconomy: string; viewerData: string; networkType: string; usageEstimate: string; overhead: string;
  profileEconomy: string; profileBalanced: string; profileHigh: string; profileFluid: string; profileMaximum: string; budgetShort: string; budgetExceeded: string; limitedRisk: string; supportedCodecs: string;
  effectiveTypeNote: string; downlinkLabel: string; networkRttLabel: string;
  hotspotNotice: string;
};

function CallVideo({ stream, muted = true, fit = 'contain', className, mirror = false, onPlayBlocked }: {
  stream: MediaStream | null | undefined;
  muted?: boolean;
  fit?: 'contain' | 'cover';
  className?: string;
  mirror?: boolean;
  onPlayBlocked?: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const onPlayBlockedRef = useRef(onPlayBlocked);
  onPlayBlockedRef.current = onPlayBlocked;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.srcObject = stream ?? null;
    if (!stream) return;
    // AbortError only means a newer stream replaced this one before playback began.
    void element.play().catch((error: unknown) => { if ((error as DOMException)?.name !== 'AbortError') onPlayBlockedRef.current?.(); });
  }, [stream]);
  // Absolutely positioned so the stream's intrinsic size can never resize the layout (iOS Safari does this).
  return <video ref={ref} autoPlay playsInline muted={muted} className={`absolute inset-0 ${className ?? `h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`} ${mirror ? '-scale-x-100' : ''}`} />;
}

function CallAudio({ stream, muted, volume = 1, playSignal = 0, sinkId = '', onBlocked }: { stream: MediaStream | null | undefined; muted: boolean; volume?: number; playSignal?: number; sinkId?: string; onBlocked?: () => void }) {
  const ref = useRef<HTMLAudioElement>(null);
  const onBlockedRef = useRef(onBlocked);
  onBlockedRef.current = onBlocked;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    element.srcObject = stream ?? null;
    element.volume = volume;
    element.muted = muted;
    if (stream) void element.play().catch((error: unknown) => { if ((error as DOMException)?.name !== 'AbortError') onBlockedRef.current?.(); });
  }, [muted, playSignal, stream, volume]);
  useEffect(() => {
    const element = ref.current as (HTMLAudioElement & { setSinkId?: (id: string) => Promise<void> }) | null;
    if (element?.setSinkId) void element.setSinkId(sinkId).catch(() => undefined);
  }, [sinkId, stream]);
  return <audio ref={ref} autoPlay playsInline className="hidden" />;
}

const extra: Localized< ExtendedCopy> = {
  'pt-br': {
    warningTitle: 'Sua transmissão pode consumir bastante internet',
    warningBody: 'A conexão P2P envia uma cópia do vídeo para cada espectador. Mais pessoas significam mais upload e mais dados móveis, se a rede usar uma franquia.',
    dataUseNotice: 'Estimativa de mídia por hora com base no perfil e no limite de espectadores. O overhead de rede aparece separado; o bitrate real varia.',
    cellularRisk: 'O navegador informa que a conexão é celular. Confira a franquia antes de transmitir.', unknownRisk: 'O navegador não informa o tipo da rede. Não é possível confirmar se ela usa dados móveis.',
    startEconomy: 'Iniciar no modo econômico', adjustSettings: 'Ajustar configurações', continueChosen: 'Continuar com esta qualidade', rememberChoice: 'Lembrar esta confirmação nesta configuração',
    network: 'Tipo de conexão', wifi: 'Wi-Fi detectado', cellular: 'Rede celular detectada', ethernet: 'Ethernet detectada', unknown: 'Tipo desconhecido', browserNoNetworkInfo: 'O navegador não disponibiliza o tipo de rede.',
    saveData: 'O navegador sugeriu economia de dados.', limitedConnection: 'Estou usando uma conexão com franquia limitada', dataSaver: 'Economizar dados automaticamente', contentType: 'Tipo de conteúdo', automatic: 'Automático', textWork: 'Texto e trabalho', videoGames: 'Vídeos e jogos',
    uploadBudget: 'Orçamento total de upload', budgetEconomy: 'Econômico · 3 Mbps', budgetModerate: 'Moderado · 10 Mbps', budgetBalanced: 'Equilibrado · 20 Mbps', budgetHigh: 'Alto desempenho · 50 Mbps', budgetCustom: 'Personalizado',
    viewerLimit: 'Limite de espectadores', maximumViewers: 'máx.', sessionDataLimit: 'Limite de dados da sessão', unlimited: 'Sem limite', custom: 'Personalizado', alertPolicy: 'Ao atingir o limite', warnOnly: 'Apenas avisar', reduceQuality: 'Reduzir qualidade automaticamente', stopAtLimit: 'Encerrar transmissão',
    currentRate: 'Upload atual', dataSent: 'Dados enviados nesta sessão', averageMinute: 'Média por minuto', projectedHour: 'Projeção por hora', budgetTarget: 'Meta de upload', estimated: 'estimado', measured: 'medido pelo WebRTC', mediaOnly: 'Conta somente bytes de mídia vistos pela aplicação, não o consumo total da operadora ou de outros aplicativos.',
    qualityMode: 'Modo de qualidade', contentHintNote: 'A preferência de conteúdo orienta o encoder; não identifica perfeitamente o que aparece na tela.', budgetWarning: 'O orçamento não comporta a qualidade mínima para todos os espectadores. Reduza o perfil ou o limite de espectadores.', viewerJoined: 'Novo espectador conectado', qualityReduced: 'A qualidade foi reduzida para respeitar sua proteção de dados.', limitReached: 'Limite de dados da sessão atingido.', limitProgress: 'Uso do limite',
    economyViewer: 'Preferir economia de dados', autoViewer: 'Qualidade automática', askEconomy: 'Pedir qualidade econômica', viewerData: 'Dados recebidos nesta sessão', networkType: 'Rede informada pelo navegador', usageEstimate: 'Estimativa de upload', overhead: 'overhead estimado',
    profileEconomy: 'Econômico · 480p / 30 FPS', profileBalanced: 'Equilibrado · 720p / 30 FPS', profileHigh: 'Alta qualidade · 1080p / 30 FPS', profileFluid: 'Fluidez · 720p / 60 FPS', profileMaximum: 'Máxima qualidade · 1080p / 60 FPS', budgetShort: 'O orçamento ficou abaixo do mínimo por espectador.', supportedCodecs: 'Codecs de vídeo aceitos pelo navegador',
    budgetExceeded: 'A qualidade escolhida excede o orçamento de upload. O bitrate individual foi reduzido para se ajustar à meta.', limitedRisk: 'Você informou que esta conexão pode usar uma franquia, inclusive por hotspot.', effectiveTypeNote: 'tipo efetivo; não confirma rede celular', downlinkLabel: 'download estimado pelo navegador', networkRttLabel: 'RTT estimado pelo navegador', hotspotNotice: 'Wi-Fi também pode ser um hotspot com franquia móvel.',
  },
  en: {
    warningTitle: 'Your broadcast may use a lot of data', warningBody: 'P2P sends a separate video copy to each viewer. More viewers mean more upload and more mobile data when the network uses a data plan.',
    dataUseNotice: 'Media-per-hour estimate based on the selected profile and viewer limit. Network overhead is shown separately; actual bitrate varies.', cellularRisk: 'Your browser reports a cellular connection. Check your data allowance before broadcasting.', unknownRisk: 'Your browser does not report the network type, so we cannot confirm whether it uses mobile data.',
    startEconomy: 'Start in data saver mode', adjustSettings: 'Adjust settings', continueChosen: 'Continue with selected quality', rememberChoice: 'Remember this confirmation for these settings',
    network: 'Connection type', wifi: 'Wi-Fi detected', cellular: 'Cellular network detected', ethernet: 'Ethernet detected', unknown: 'Unknown connection type', browserNoNetworkInfo: 'Your browser does not provide the network type.', saveData: 'Your browser suggested saving data.', limitedConnection: 'I am using a metered connection', dataSaver: 'Save data automatically', contentType: 'Content type', automatic: 'Automatic', textWork: 'Text and work', videoGames: 'Video and games',
    uploadBudget: 'Total upload budget', budgetEconomy: 'Economy · 3 Mbps', budgetModerate: 'Moderate · 10 Mbps', budgetBalanced: 'Balanced · 20 Mbps', budgetHigh: 'High performance · 50 Mbps', budgetCustom: 'Custom', viewerLimit: 'Viewer limit', maximumViewers: 'max', sessionDataLimit: 'Session data limit', unlimited: 'No limit', custom: 'Custom', alertPolicy: 'When the limit is reached', warnOnly: 'Warn only', reduceQuality: 'Reduce quality automatically', stopAtLimit: 'End broadcast',
    currentRate: 'Current upload', dataSent: 'Data sent this session', averageMinute: 'Average per minute', projectedHour: 'Projected per hour', budgetTarget: 'Upload target', estimated: 'estimated', measured: 'measured by WebRTC', mediaOnly: 'Counts only media bytes observed by this app, not your carrier total or other apps.', qualityMode: 'Quality mode', contentHintNote: 'Content preference guides the encoder; it does not perfectly detect screen content.', budgetWarning: 'The budget cannot support the minimum quality for every viewer. Lower the profile or viewer limit.', viewerJoined: 'New viewer connected', qualityReduced: 'Quality was reduced to respect your data protection settings.', limitReached: 'Session data limit reached.', limitProgress: 'Limit used', budgetExceeded: 'Selected quality exceeds the upload budget. Individual bitrate was reduced to fit the target.', limitedRisk: 'You reported that this connection may use a data allowance, including through a hotspot.',
    economyViewer: 'Prefer data saver', autoViewer: 'Automatic quality', askEconomy: 'Request economy quality', viewerData: 'Data received this session', networkType: 'Network reported by browser', usageEstimate: 'Upload estimate', overhead: 'estimated overhead', profileEconomy: 'Economy · 480p / 30 FPS', profileBalanced: 'Balanced · 720p / 30 FPS', profileHigh: 'High quality · 1080p / 30 FPS', profileFluid: 'Fluid · 720p / 60 FPS', profileMaximum: 'Maximum · 1080p / 60 FPS', budgetShort: 'The budget is below the minimum per viewer.', supportedCodecs: 'Video codecs supported by this browser', effectiveTypeNote: 'effective type; does not confirm cellular', downlinkLabel: 'browser downlink estimate', networkRttLabel: 'browser RTT estimate', hotspotNotice: 'Wi-Fi can also be a metered mobile hotspot.',
  },
  es: {
    warningTitle: 'La transmisión puede consumir muchos datos', warningBody: 'P2P envía una copia del video a cada espectador. Más personas implican más subida y más datos móviles si la red tiene límite.',
    dataUseNotice: 'Estimación de medios por hora según el perfil y el límite de espectadores. El overhead se muestra por separado; el bitrate real varía.', cellularRisk: 'El navegador informa una conexión celular. Comprueba tu franquicia antes de transmitir.', unknownRisk: 'El navegador no informa el tipo de red, así que no podemos confirmar si usa datos móviles.',
    startEconomy: 'Iniciar en modo ahorro', adjustSettings: 'Ajustar configuración', continueChosen: 'Continuar con esta calidad', rememberChoice: 'Recordar esta confirmación para esta configuración',
    network: 'Tipo de conexión', wifi: 'Wi-Fi detectado', cellular: 'Red celular detectada', ethernet: 'Ethernet detectada', unknown: 'Tipo de conexión desconocido', browserNoNetworkInfo: 'El navegador no proporciona el tipo de red.', saveData: 'El navegador sugirió ahorrar datos.', limitedConnection: 'Estoy usando una conexión con límite de datos', dataSaver: 'Ahorrar datos automáticamente', contentType: 'Tipo de contenido', automatic: 'Automático', textWork: 'Texto y trabajo', videoGames: 'Videos y juegos',
    uploadBudget: 'Presupuesto total de subida', budgetEconomy: 'Económico · 3 Mbps', budgetModerate: 'Moderado · 10 Mbps', budgetBalanced: 'Equilibrado · 20 Mbps', budgetHigh: 'Alto rendimiento · 50 Mbps', budgetCustom: 'Personalizado', viewerLimit: 'Límite de espectadores', maximumViewers: 'máx.', sessionDataLimit: 'Límite de datos de sesión', unlimited: 'Sin límite', custom: 'Personalizado', alertPolicy: 'Al alcanzar el límite', warnOnly: 'Solo avisar', reduceQuality: 'Reducir calidad automáticamente', stopAtLimit: 'Finalizar transmisión',
    currentRate: 'Subida actual', dataSent: 'Datos enviados en esta sesión', averageMinute: 'Promedio por minuto', projectedHour: 'Proyección por hora', budgetTarget: 'Objetivo de subida', estimated: 'estimado', measured: 'medido por WebRTC', mediaOnly: 'Cuenta solo los bytes multimedia observados por la aplicación, no el total del operador ni otras aplicaciones.', qualityMode: 'Modo de calidad', contentHintNote: 'La preferencia orienta el encoder; no detecta perfectamente el contenido de pantalla.', budgetWarning: 'El presupuesto no permite la calidad mínima para todos. Reduce el perfil o el límite de espectadores.', viewerJoined: 'Nuevo espectador conectado', qualityReduced: 'La calidad se redujo para respetar la protección de datos.', limitReached: 'Se alcanzó el límite de datos de sesión.', limitProgress: 'Límite usado', budgetExceeded: 'La calidad elegida supera el presupuesto de subida. El bitrate individual se redujo para ajustarse al objetivo.', limitedRisk: 'Has indicado que esta conexión puede tener límite de datos, incluso mediante un hotspot.',
    economyViewer: 'Preferir ahorro de datos', autoViewer: 'Calidad automática', askEconomy: 'Solicitar calidad económica', viewerData: 'Datos recibidos en esta sesión', networkType: 'Red indicada por el navegador', usageEstimate: 'Estimación de subida', overhead: 'overhead estimado', profileEconomy: 'Económico · 480p / 30 FPS', profileBalanced: 'Equilibrado · 720p / 30 FPS', profileHigh: 'Alta calidad · 1080p / 30 FPS', profileFluid: 'Fluidez · 720p / 60 FPS', profileMaximum: 'Máxima calidad · 1080p / 60 FPS', budgetShort: 'El presupuesto está por debajo del mínimo por espectador.', supportedCodecs: 'Códecs de video compatibles con el navegador', effectiveTypeNote: 'tipo efectivo; no confirma una red celular', downlinkLabel: 'descarga estimada por el navegador', networkRttLabel: 'RTT estimado por el navegador', hotspotNotice: 'La conexión Wi-Fi también puede ser un hotspot móvil con límite de datos.',
  },
  zh: {
    warningTitle: '直播可能消耗较多流量', warningBody: 'P2P 会为每位观众单独发送视频。观众越多，上传和移动数据消耗越大。', dataUseNotice: '根据所选画质和观众上限估算每小时媒体流量。网络开销单独显示，实际码率会变化。', cellularRisk: '浏览器报告当前为蜂窝网络，请先确认流量套餐。', unknownRisk: '浏览器未提供网络类型，无法确认是否正在使用移动数据。', startEconomy: '以省流模式开始', adjustSettings: '调整设置', continueChosen: '按当前画质继续', rememberChoice: '记住此设置下的确认', network: '连接类型', wifi: '检测到 Wi-Fi', cellular: '检测到蜂窝网络', ethernet: '检测到以太网', unknown: '未知连接类型', browserNoNetworkInfo: '浏览器未提供网络类型。', saveData: '浏览器建议节省流量。', limitedConnection: '我正在使用流量有限的连接', dataSaver: '自动节省流量', contentType: '内容类型', automatic: '自动', textWork: '文字与办公', videoGames: '视频与游戏', uploadBudget: '总上传预算', budgetEconomy: '省流 · 3 Mbps', budgetModerate: '适中 · 10 Mbps', budgetBalanced: '均衡 · 20 Mbps', budgetHigh: '高性能 · 50 Mbps', budgetCustom: '自定义', viewerLimit: '观众上限', maximumViewers: '最大', sessionDataLimit: '本次流量上限', unlimited: '不限', custom: '自定义', alertPolicy: '达到上限时', warnOnly: '仅提醒', reduceQuality: '自动降低画质', stopAtLimit: '结束直播', currentRate: '当前上传', dataSent: '本次已发送', averageMinute: '每分钟平均', projectedHour: '每小时预计', budgetTarget: '上传目标', estimated: '估算', measured: 'WebRTC 测量', mediaOnly: '只统计应用观察到的媒体字节，不包括运营商总流量或其他应用。', qualityMode: '画质模式', contentHintNote: '内容偏好会指导编码器，但无法准确识别所有屏幕内容。', budgetWarning: '预算不足以为所有观众维持最低画质，请降低画质或观众上限。', viewerJoined: '新观众已连接', qualityReduced: '已降低画质以遵循流量保护设置。', limitReached: '已达到本次流量上限。', limitProgress: '已使用上限', economyViewer: '优先节省流量', autoViewer: '自动画质', askEconomy: '请求省流画质', viewerData: '本次接收数据', networkType: '浏览器报告的网络', usageEstimate: '上传估算', overhead: '估算开销', profileEconomy: '省流 · 480p / 30 FPS', profileBalanced: '均衡 · 720p / 30 FPS', profileHigh: '高清 · 1080p / 30 FPS', profileFluid: '流畅 · 720p / 60 FPS', profileMaximum: '最高 · 1080p / 60 FPS', budgetShort: '预算低于每位观众的最低值。', supportedCodecs: '浏览器支持的视频编码', budgetExceeded: '所选画质超过上传预算，已降低每位观众的码率。', limitedRisk: '你已说明此连接可能使用有限流量，包括手机热点。', effectiveTypeNote: '有效类型；不能确认蜂窝网络', downlinkLabel: '浏览器估算下载速率', networkRttLabel: '浏览器估算 RTT', hotspotNotice: 'Wi-Fi 也可能是使用移动流量套餐的手机热点。',
  },
};

const budgetEstimateNotice: Localized< string> = {
  'pt-br': 'A estimativa excede o orçamento escolhido. O controlador tentará reduzir os bitrates por espectador dentro das limitações do navegador.',
  en: 'The estimate exceeds the selected budget. The controller will try to lower per-viewer bitrates within browser limits.',
  es: 'La estimación supera el presupuesto elegido. El controlador intentará reducir los bitrates por espectador dentro de los límites del navegador.',
  zh: '估算值超过所选预算。控制器会在浏览器能力范围内尝试降低每位观众的码率。',
};

const audioEstimateNotice: Localized< string> = {
  'pt-br': 'A estimativa inicial não inclui áudio opcional. Se o navegador capturar áudio, ela passa a incluir até 128 kbps por espectador.',
  en: 'The initial estimate excludes optional audio. If the browser captures audio, it includes up to 128 kbps per viewer.',
  es: 'La estimación inicial no incluye audio opcional. Si el navegador captura audio, suma hasta 128 kbps por espectador.',
  zh: '初始估算不含可选音频。如果浏览器捕获音频，估算会为每位观众增加最高 128 kbps。',
};

const api = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  let response: Response;
  try {
    response = await fetch(url, { cache: 'no-store', ...init, signal: init?.signal ?? controller.signal });
  } catch {
    const error = new Error('network_error') as ApiError;
    error.code = 'network_error';
    throw error;
  } finally {
    clearTimeout(timeout);
  }
  const payload = await response.json().catch(() => ({})) as { error?: string } & T;
  if (!response.ok) {
    const error = new Error(payload.error ?? 'request_failed') as ApiError;
    error.code = payload.error;
    throw error;
  }
  return payload;
};

const formatMbps = (bps: number | null | undefined) => bps == null || !Number.isFinite(bps) ? '—' : `${(bps / 1_000_000).toFixed(1)} Mbps`;
const formatMetric = (value: number | null | undefined, suffix = '') => value == null || !Number.isFinite(value) ? '—' : `${value.toFixed(value >= 100 ? 0 : 1)}${suffix}`;
const formatDuration = (startedAt: number, now: number) => {
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1_000));
  return [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map((value) => String(value).padStart(2, '0')).join(':');
};
const supportedVideoCodecs = () => {
  if (typeof RTCRtpSender === 'undefined' || !RTCRtpSender.getCapabilities) return [];
  return Array.from(new Set(RTCRtpSender.getCapabilities('video')?.codecs.map((codec) => codec.mimeType.split('/')[1]).filter(Boolean) ?? []));
};
const serializeCandidate = (candidate: RTCIceCandidate): NonNullable<Extract<UnsequencedSignal, { type: 'candidate' }>['candidate']> => ({
  candidate: candidate.candidate,
  sdpMid: candidate.sdpMid,
  sdpMLineIndex: candidate.sdpMLineIndex,
  usernameFragment: candidate.usernameFragment,
});
const humanError = (error: unknown, ui: ReturnType<typeof getShareScreenUi>, x: ExtendedCopy) => {
  if (!(error instanceof Error)) return ui.genericError;
  if (error.name === 'NotAllowedError' || error.name === 'AbortError') return ui.captureCanceled;
  if (error.name === 'NotFoundError' || error.name === 'NotSupportedError') return ui.captureUnsupported;
  const code = (error as ApiError).code;
  if (code === 'redis_unavailable' || code === 'service_unavailable' || code === 'rate_limited') return ui.redisUnavailable;
  if (code === 'room_full') return ui.roomFull;
  if (code === 'host_recovering') return ui.hostRecovering;
  if (code === 'room_ended') return ui.roomEnded;
  if (code === 'network_error') return ui.unableToConnect;
  return x.unknownRisk && code === 'not_found' ? ui.roomExpired : ui.genericError;
};
const statusCopy = (state: string, ui: ReturnType<typeof getShareScreenUi>) => {
  if (state === 'expired') return ui.roomExpired;
  if (state === 'closed') return ui.roomEnded;
  if (state === 'full') return ui.roomFull;
  if (state === 'recovering') return ui.hostRecovering;
  return '';
};
const getBrowserNetwork = (): BrowserNetworkInfo => classifyBrowserNetwork(getBrowserNetworkInformation());
const CHAT_CHANNEL_LABEL = 'chamada-chat-v1';
const CALL_HISTORY_GUARD_KEY = '__adtoolsShareScreenCallGuard';

const viewerConnectionState = (runtime: ViewerRuntime): 'connecting' | 'connected' | 'disconnected' => {
  const peers = [runtime.pc, ...Array.from(runtime.meshPeers.values(), (peer) => peer.pc)];
  if (peers.some((peer) => peer.connectionState === 'connected')) return 'connected';
  if (peers.every((peer) => peer.connectionState === 'closed' || peer.connectionState === 'failed' || peer.connectionState === 'disconnected')) return 'disconnected';
  return 'connecting';
};

const parseChatMessage = (value: unknown): CallChatMessage | null => {
  if (typeof value !== 'string' || value.length > 2_500) return null;
  try {
    const message = JSON.parse(value) as Partial<CallChatMessage> & { type?: string };
    if (message.type !== 'chat' || typeof message.id !== 'string' || message.id.length > 64 ||
      typeof message.peerId !== 'string' || message.peerId.length > 32 ||
      typeof message.displayName !== 'string' || message.displayName.length > 32 ||
      typeof message.text !== 'string' || message.text.length > 1_000 || !message.text.trim() ||
      typeof message.createdAt !== 'number' || !Number.isFinite(message.createdAt)) return null;
    const replyTo = parseReplyRef((message as { replyTo?: unknown }).replyTo);
    return { id: message.id, peerId: message.peerId, displayName: message.displayName, text: message.text, createdAt: message.createdAt, ...(replyTo ? { replyTo } : {}) };
  } catch {
    return null;
  }
};

export function ShareScreenTool({ locale = 'pt-br', initialRoomId }: Props) {
  const ui = getShareScreenUi(locale);
  const callCopy = getShareScreenCallCopy(locale);
  const x = pickLocale(extra, locale);
  const hostVideoRef = useRef<HTMLVideoElement>(null);
  const pipVideoRef = useRef<HTMLVideoElement>(null);
  const pipRequestRef = useRef<Promise<boolean> | null>(null);
  const historyGuardCleanupTimerRef = useRef<number | null>(null);
  const historyGuardRetireListenerRef = useRef<((event: PopStateEvent) => void) | null>(null);
  const pipCanvasRef = useRef<HTMLCanvasElement>(null);
  const pipAvatarStreamRef = useRef<MediaStream | null>(null);
  const pipDisplayRef = useRef('');
  const localMediaRef = useRef<MediaStream | null>(null);
  const phoneCameraTrackRef = useRef<MediaStreamTrack | null>(null);
  const phoneCameraUsingSourceRef = useRef(false);
  const phoneCameraAutoSelectRef = useRef(false);
  const hostRef = useRef<HostRuntime | null>(null);
  const viewerRef = useRef<ViewerRuntime | null>(null);
  const preferencesRef = useRef<ShareScreenPreferences>(defaultShareScreenPreferences);
  const toastTimerRef = useRef<number | null>(null);
  const alertedThresholds = useRef<Set<number>>(new Set());
  const lastBudgetNoticeRef = useRef<number>(0);
  const baselineRef = useRef<StatsBaseline | null>(null);
  const [preferences, setPreferences] = useState<ShareScreenPreferences>(defaultShareScreenPreferences);
  const [network, setNetwork] = useState<BrowserNetworkInfo>({ type: 'unknown', typeWasReported: false, effectiveType: null, saveData: null, downlinkMbps: null, rttMs: null, available: false });
  const [phase, setPhase] = useState<'idle' | 'starting' | 'active' | 'waiting' | 'connecting' | 'watching' | 'error' | 'ended'>('idle');
  const [rejoinRoomId, setRejoinRoomId] = useState('');
  const [room, setRoom] = useState<RoomView | null>(null);
  const [roomStatus, setRoomStatus] = useState<ViewerRoom | null>(null);
  const [errorText, setErrorText] = useState('');
  const [toast, setToast] = useState('');
  const [peers, setPeers] = useState<PeerView[]>([]);
  const [pendingPeers, setPendingPeers] = useState<Array<{ id: string; displayName: string }>>([]);
  const [participants, setParticipants] = useState<ParticipantView[]>([]);
  const [kickVote, setKickVote] = useState<KickVoteView | null>(null);
  const [kickVoteActionPending, setKickVoteActionPending] = useState(false);
  const [remoteMedia, setRemoteMedia] = useState<Record<string, RemoteMedia>>({});
  const [participantName, setParticipantName] = useState('');
  const [roomAccess, setRoomAccess] = useState<'public' | 'private'>('public');
  const [cameraOn, setCameraOn] = useState(false);
  const [phoneWebcamOpen, setPhoneWebcamOpen] = useState(false);
  const [phoneWebcamMounted, setPhoneWebcamMounted] = useState(false);
  const [phoneWebcamAnchor, setPhoneWebcamAnchor] = useState<HTMLElement | null>(null);
  const [phoneWebcamActive, setPhoneWebcamActive] = useState(false);
  const [microphoneOn, setMicrophoneOn] = useState(false);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [participantVolumes, setParticipantVolumes] = useState<Record<string, number>>({});
  const [mutedParticipantIds, setMutedParticipantIds] = useState<Set<string>>(() => new Set());
  const [participantAudioMenu, setParticipantAudioMenu] = useState<string | null>(null);
  const [screenSharerId, setScreenSharerId] = useState<string | null>(null);
  const [hostCallPanel, setHostCallPanel] = useState<'participants' | 'settings' | 'stats' | 'chat' | null>(null);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const [whiteboardMounted, setWhiteboardMounted] = useState(false);
  const [chatMessages, setChatMessages] = useState<CallChatMessage[]>([]);
  const [chatDraft, setChatDraft] = useState('');
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [focusedTileId, setFocusedTileId] = useState('host');
  const [microphoneLevel, setMicrophoneLevel] = useState(0);
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [viewerPeerId, setViewerPeerId] = useState('');
  const [admissionState, setAdmissionState] = useState<'pending' | 'approved' | 'denied' | null>(null);
  const [viewerMetrics, setViewerMetrics] = useState<ConnectionMetrics | null>(null);
  const [hostMetrics, setHostMetrics] = useState<ConnectionMetrics | null>(null);
  const [hostBytes, setHostBytes] = useState(0);
  const [viewerBytes, setViewerBytes] = useState(0);
  const [hostDataMeasured, setHostDataMeasured] = useState(false);
  const [viewerDataMeasured, setViewerDataMeasured] = useState(false);
  const [currentUploadBps, setCurrentUploadBps] = useState<number | null>(null);
  const [clock, setClock] = useState(Date.now());
  const [diagnosticsOpen, setDiagnosticsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [viewerEconomy, setViewerEconomy] = useState(false);
  const [capturedAudio, setCapturedAudio] = useState(false);
  const [budgetShortfall, setBudgetShortfall] = useState(false);
  const [budgetExceeded, setBudgetExceeded] = useState(false);
  const [hostReconnectText, setHostReconnectText] = useState('');
  const [viewerLimitFromConfig, setViewerLimitFromConfig] = useState(5);
  const [codecs, setCodecs] = useState<string[]>([]);
  const [callPlayBlocked, setCallPlayBlocked] = useState(false);
  const [speakerVolume, setSpeakerVolume] = useState(1);
  const [playAudioSignal, setPlayAudioSignal] = useState(0);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [miniCallSupported, setMiniCallSupported] = useState(false);
  const [miniCallActive, setMiniCallActive] = useState(false);
  const [capturePaused, setCapturePaused] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [pipAvatarStream, setPipAvatarStream] = useState<MediaStream | null>(null);
  const [speakingPeerIds, setSpeakingPeerIds] = useState<Set<string>>(() => new Set());
  const [cameraInputs, setCameraInputs] = useState<MediaDeviceOption[]>([]);
  const [microphoneInputs, setMicrophoneInputs] = useState<MediaDeviceOption[]>([]);
  const [speakerOutputs, setSpeakerOutputs] = useState<MediaDeviceOption[]>([]);
  const [cameraId, setCameraId] = useState('');
  const [microphoneId, setMicrophoneId] = useState('');
  const [speakerId, setSpeakerId] = useState('');
  const [cameraFacing, setCameraFacing] = useState<DetectedFacing>('unknown');
  const [mirrorSelf, setMirrorSelf] = useState(true);
  const [localStreamVersion, setLocalStreamVersion] = useState(0);
  const [screenSupported, setScreenSupported] = useState(true);
  const [touchDevice, setTouchDevice] = useState(false);
  const [outputSupported, setOutputSupported] = useState(false);
  const [desktopLayout, setDesktopLayout] = useState(false);
  const [stageExpanded, setStageExpanded] = useState(false);
  const [stageControlsVisible, setStageControlsVisible] = useState(false);
  const stageControlsTimerRef = useRef<number | null>(null);
  const [photoPreview, setPhotoPreview] = useState<CallChatMessage | null>(null);
  // Which local device is being opened or switched right now; drives the loading state.
  const [devicePending, setDevicePending] = useState<'camera' | 'microphone' | null>(null);
  const [chatWidth, setChatWidth] = useState(320);
  const [replyTarget, setReplyTarget] = useState<CallChatMessage | null>(null);
  const [chatMenu, setChatMenu] = useState<{ message: CallChatMessage; x: number; y: number } | null>(null);
  // Host side: a request waiting for the chosen viewer. Viewer side: a request addressed to this viewer.
  const [pendingTransfer, setPendingTransfer] = useState<{ peerId: string; name: string; expiresAt: number } | null>(null);
  const [incomingTransfer, setIncomingTransfer] = useState<{ expiresAt: number } | null>(null);
  const [chatAwayFromEnd, setChatAwayFromEnd] = useState(false);
  const chatListRef = useRef<HTMLDivElement>(null);
  const chatAtEndRef = useRef(true);
  const chatContentRef = useRef<HTMLDivElement>(null);
  const selfIdRef = useRef('');
  const whiteboardMessageHandlerRef = useRef<BoardMessageHandlerRef['current']>(null);
  const callSoundsRef = useRef(true);
  const [callSoundsOn, setCallSoundsOn] = useState(true);
  // Saves server requests: polls and heartbeats run less often. Read through a ref by timers that are already running.
  const [serverEconomy, setServerEconomy] = useState(false);
  const serverEconomyRef = useRef(false);
  // Joins that happen while the room is still loading its roster are not announced.
  const joinSoundArmedAtRef = useRef(0);
  const knownParticipantIdsRef = useRef<Set<string> | null>(null);
  const devicePendingRef = useRef<'camera' | 'microphone' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileReceiverRef = useRef(new ChatFileReceiver());
  const objectUrlsRef = useRef(new Set<string>());
  const progressShownRef = useRef(new Map<string, number>());
  // Channel each incoming file arrives on, and the disk writes queued for files saved straight to disk.
  const incomingChannelsRef = useRef(new Map<string, object>());
  const diskSinksRef = useRef(new Map<string, { writer: DiskWriter; chain: Promise<void>; failed: boolean }>());
  const [largeFiles, setLargeFiles] = useState<{ files: File[]; size: number } | null>(null);
  const joinAbortRef = useRef(false);
  const joinInFlightRef = useRef(false);
  const startInFlightRef = useRef(false);
  const cameraOnRef = useRef(cameraOn);
  const microphoneOnRef = useRef(microphoneOn);
  const participantsRef = useRef(participants);
  const remoteMediaRef = useRef(remoteMedia);
  const hostCallPanelRef = useRef(hostCallPanel);
  const chatMessageIdsRef = useRef(new Set<string>());
  const previousKickVoteRef = useRef<{ id: string; status: KickVoteView['status'] } | null>(null);
  const previewAttemptRef = useRef(false);
  const lastRoomHostIdRef = useRef('host');
  const selectionRef = useRef({ cameraId: '', microphoneId: '', facing: 'user' as FacingMode });
  const recoveringRef = useRef(false);
  const switchingRef = useRef(false);
  const recoverRef = useRef<() => Promise<void>>(async () => undefined);

  preferencesRef.current = preferences;
  cameraOnRef.current = cameraOn;
  microphoneOnRef.current = microphoneOn;
  participantsRef.current = participants;
  remoteMediaRef.current = remoteMedia;
  hostCallPanelRef.current = hostCallPanel;

  /** Keeps the newest messages and releases the preview URLs of the ones that fall out of the list. */
  const trimChatMessages = useCallback((list: CallChatMessage[]) => {
    const ordered = [...list].sort((a, b) => a.createdAt - b.createdAt);
    for (const dropped of ordered.slice(0, -200)) {
      const url = dropped.attachment?.url;
      if (url) { URL.revokeObjectURL(url); objectUrlsRef.current.delete(url); }
    }
    return ordered.slice(-200);
  }, []);

  const patchAttachment = useCallback((id: string, patch: Partial<ChatAttachment>) => {
    setChatMessages((current) => current.map((message) => message.id === id && message.attachment ? { ...message, attachment: { ...message.attachment, ...patch } } : message));
  }, []);

  /** Runs one disk write after the previous one, so chunks land in order. A failed write marks the file failed. */
  const queueDiskWrite = useCallback((id: string, task: (writer: DiskWriter) => Promise<void>) => {
    const sink = diskSinksRef.current.get(id);
    if (!sink) return;
    sink.chain = sink.chain.then(() => task(sink.writer)).catch(() => { sink.failed = true; });
  }, []);

  const closeDiskSink = useCallback((id: string) => {
    const sink = diskSinksRef.current.get(id);
    if (!sink) return;
    diskSinksRef.current.delete(id);
    sink.chain = sink.chain
      .then(() => (sink.failed ? sink.writer.abort() : sink.writer.close()))
      .then(() => patchAttachment(id, { status: sink.failed ? 'failed' : 'ready', progress: sink.failed ? 0 : 100 }))
      .catch(() => patchAttachment(id, { status: 'failed', progress: 0 }));
  }, [patchAttachment]);

  const applyFileEvent = useCallback((event: ChatFileReceiverEvent) => {
    if (event.type === 'start') {
      const { meta } = event;
      if (chatMessageIdsRef.current.has(meta.id)) return;
      chatMessageIdsRef.current.add(meta.id);
      incomingChannelsRef.current.set(meta.id, event.channel);
      if (meta.peerId !== selfIdRef.current && callSoundsRef.current) playMessageSound();
      const message: CallChatMessage = {
        id: meta.id, peerId: meta.peerId, displayName: meta.displayName, text: '', createdAt: meta.createdAt,
        attachment: { name: meta.name, mime: meta.mime, size: meta.size, kind: isInlineImageType(meta.mime) ? 'image' : 'file', status: 'receiving', progress: 0 },
      };
      setChatMessages((current) => trimChatMessages([...current, message]));
      if (hostCallPanelRef.current !== 'chat') setUnreadChatCount((count) => count + 1);
    } else if (event.type === 'progress') {
      if (diskSinksRef.current.has(event.id)) queueDiskWrite(event.id, (writer) => writer.write(event.chunk));
      const last = progressShownRef.current.get(event.id) ?? 0;
      if (event.percent - last < 3 && event.percent < 100) return;
      progressShownRef.current.set(event.id, event.percent);
      patchAttachment(event.id, { progress: event.percent });
    } else if (event.type === 'done') {
      progressShownRef.current.delete(event.meta.id);
      incomingChannelsRef.current.delete(event.meta.id);
      if (diskSinksRef.current.has(event.meta.id)) { closeDiskSink(event.meta.id); return; }
      const url = event.blob && isInlineImageType(event.meta.mime) ? URL.createObjectURL(event.blob) : undefined;
      if (url) objectUrlsRef.current.add(url);
      patchAttachment(event.meta.id, { status: 'ready', progress: 100, blob: event.blob ?? undefined, url });
    } else {
      progressShownRef.current.delete(event.id);
      incomingChannelsRef.current.delete(event.id);
      const sink = diskSinksRef.current.get(event.id);
      if (sink) { diskSinksRef.current.delete(event.id); void sink.writer.abort().catch(() => undefined); }
      patchAttachment(event.id, { status: 'failed' });
    }
  }, [closeDiskSink, patchAttachment, queueDiskWrite, trimChatMessages]);

  /**
   * The receiver picks a location and the file streams there from now on. Chunks already
   * received are written first, so nothing is lost by asking late.
   */
  const saveIncomingToDisk = useCallback(async (message: CallChatMessage) => {
    const attachment = message.attachment;
    const channel = incomingChannelsRef.current.get(message.id);
    if (!attachment || !channel || diskSinksRef.current.has(message.id)) return;
    const writer = await openDiskWriter(attachment.name);
    if (!writer) return;
    const buffered = fileReceiverRef.current.beginStreaming(channel);
    if (!buffered) { await writer.abort().catch(() => undefined); return; }
    diskSinksRef.current.set(message.id, { writer, chain: Promise.resolve(), failed: false });
    for (const chunk of buffered) queueDiskWrite(message.id, (target) => target.write(chunk));
    patchAttachment(message.id, { onDisk: true });
  }, [patchAttachment, queueDiskWrite]);

  const bindChatChannel = useCallback((channel: RTCDataChannel, remotePeerId: string) => {
    // Chunks must arrive synchronously and in order, so ask for ArrayBuffers instead of Blobs.
    channel.binaryType = 'arraybuffer';
    channel.bufferedAmountLowThreshold = 256 * 1024;
    channel.addEventListener('close', () => {
      const event = fileReceiverRef.current.abort(channel);
      if (event) applyFileEvent(event);
    });
    channel.onmessage = (event) => {
      const data: unknown = event.data;
      if (data instanceof ArrayBuffer) {
        const result = fileReceiverRef.current.handleBinary(channel, data);
        if (result) applyFileEvent(result);
        return;
      }
      if (typeof data !== 'string' || data.length > 16_000) return;
      let parsed: unknown;
      try { parsed = JSON.parse(data); } catch { return; }
      const messageType = (parsed as { type?: unknown } | null)?.type;
      if (messageType === 'board-chunk' || messageType === 'board-sync-request') {
        whiteboardMessageHandlerRef.current?.(channel, parsed, remotePeerId);
        return;
      }
      if (messageType === 'chat') {
        const message = parseChatMessage(data);
        if (!message || chatMessageIdsRef.current.has(message.id)) return;
        chatMessageIdsRef.current.add(message.id);
        if (message.peerId !== selfIdRef.current && callSoundsRef.current) playMessageSound();
        setChatMessages((current) => trimChatMessages([...current, message]));
        if (hostCallPanelRef.current !== 'chat') setUnreadChatCount((count) => count + 1);
        return;
      }
      const result = fileReceiverRef.current.handleText(channel, parsed);
      if (result) applyFileEvent(result);
    };
  }, [applyFileEvent, trimChatMessages]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => { urls.forEach((url) => URL.revokeObjectURL(url)); urls.clear(); };
  }, []);

  useEffect(() => {
    const loaded = loadShareScreenPreferences(localStorage.getItem(SHARE_SCREEN_PREFERENCES_KEY));
    const info = getBrowserNetwork();
    if (info.saveData && !loaded.dataSaver) loaded.dataSaver = true;
    setPreferences(loaded);
    setNetwork(info);
    try { setParticipantName(localStorage.getItem('adtools.share-screen.display-name.v1') ?? ''); } catch { /* storage can be disabled */ }
    try { setCallSoundsOn(localStorage.getItem('adtools.share-screen.sounds.v1') !== 'off'); } catch { /* storage can be disabled */ }
    try { setServerEconomy(localStorage.getItem('adtools.share-screen.server-economy.v1') === 'on'); } catch { /* storage can be disabled */ }
    void api<{ viewerLimit: number }>('/api/screenshare/config').then(({ viewerLimit }) => {
      setViewerLimitFromConfig(viewerLimit);
      setPreferences((current) => current.viewerLimit > viewerLimit ? { ...current, viewerLimit } : current);
    }).catch(() => undefined);
    setCodecs(supportedVideoCodecs());
    setScreenSupported(isScreenCaptureSupported(navigator));
    setTouchDevice(window.matchMedia('(pointer: coarse)').matches);
    setOutputSupported(supportsOutputSelection());
    const connection = getBrowserNetworkInformation();
    const onNetworkChange = () => {
      const next = getBrowserNetwork();
      setNetwork(next);
      if (next.saveData) setPreferences((current) => ({ ...current, dataSaver: true }));
    };
    connection?.addEventListener?.('change', onNetworkChange);
    return () => connection?.removeEventListener?.('change', onNetworkChange);
  }, []);

  useEffect(() => {
    const track = cameraOn ? localMediaRef.current?.getVideoTracks().find((item) => item.readyState === 'live') : null;
    const capabilities = track?.getCapabilities?.() as (MediaTrackCapabilities & { torch?: boolean }) | undefined;
    const supported = capabilities?.torch === true;
    setTorchSupported(supported);
    if (!supported) setTorchOn(false);
  }, [cameraOn, localStreamVersion, phase, previewStatus]);

  useEffect(() => {
    try {
      const name = participantName.trim().slice(0, 32);
      if (name) localStorage.setItem('adtools.share-screen.display-name.v1', name);
    } catch { /* storage can be disabled */ }
  }, [participantName]);

  useEffect(() => {
    try { localStorage.setItem(SHARE_SCREEN_PREFERENCES_KEY, JSON.stringify(preferences)); } catch { /* storage can be disabled */ }
  }, [preferences]);

  useEffect(() => {
    const tick = window.setInterval(() => setClock(Date.now()), 1_000);
    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    if (!microphoneOn) { setMicrophoneLevel(0); return; }
    const track = localMediaRef.current?.getAudioTracks().find((item) => item.readyState === 'live');
    const AudioContextConstructor = window.AudioContext;
    if (!track || !AudioContextConstructor) { setMicrophoneLevel(0); return; }
    const context = new AudioContextConstructor();
    const source = context.createMediaStreamSource(new MediaStream([track]));
    const analyser = context.createAnalyser();
    analyser.fftSize = 256;
    source.connect(analyser);
    const samples = new Uint8Array(analyser.fftSize);
    let lastUiUpdate = 0;
    let frame = 0;
    let active = true;
    const sample = (timestamp: number) => {
      if (!active) return;
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const value of samples) { const normalized = (value - 128) / 128; sum += normalized * normalized; }
      if (timestamp - lastUiUpdate >= 100) {
        setMicrophoneLevel(Math.min(1, Math.sqrt(sum / samples.length) * 4));
        lastUiUpdate = timestamp;
      }
      frame = window.requestAnimationFrame(sample);
    };
    void context.resume().then(() => { if (active) frame = window.requestAnimationFrame(sample); }).catch(() => undefined);
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      source.disconnect();
      analyser.disconnect();
      void context.close().catch(() => undefined);
    };
  }, [microphoneOn]);

  useEffect(() => {
    const update = () => setFullscreenActive(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  useEffect(() => {
    if (!hostRef.current || !hostVideoRef.current) return;
    hostVideoRef.current.srcObject = hostRef.current.stream;
    void hostVideoRef.current.play().catch(() => undefined);
  }, [room?.roomId, phase]);

  const setPreference = useCallback(<K extends keyof ShareScreenPreferences>(key: K, value: ShareScreenPreferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 5_000);
  }, []);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      setCameraInputs(normalizeDevices(list, 'videoinput', callCopy.unnamedCamera));
      setMicrophoneInputs(normalizeDevices(list, 'audioinput', callCopy.unnamedMicrophone));
      setSpeakerOutputs(normalizeDevices(list, 'audiooutput', callCopy.unnamedSpeaker));
    } catch { /* the device list is optional */ }
  }, [callCopy.unnamedCamera, callCopy.unnamedMicrophone, callCopy.unnamedSpeaker]);

  const syncSelectionFromTrack = useCallback((kind: 'camera' | 'microphone', track: MediaStreamTrack) => {
    const settings = track.getSettings();
    const selection = selectionRef.current;
    if (kind === 'camera') {
      selection.cameraId = settings.deviceId ?? selection.cameraId;
      const facing = detectFacingMode(settings, track.label);
      if (facing !== 'unknown') selection.facing = facing;
      setCameraId(selection.cameraId);
      setCameraFacing(facing);
    } else {
      selection.microphoneId = settings.deviceId ?? selection.microphoneId;
      setMicrophoneId(selection.microphoneId);
    }
    void refreshDevices();
  }, [refreshDevices]);

  /** Opens one device. A device the user picked that disappeared falls back to the default one. */
  const acquireTrack = useCallback(async (kind: 'camera' | 'microphone', override?: { deviceId?: string; facingMode?: FacingMode }) => {
    const selection = selectionRef.current;
    const deviceId = override?.deviceId ?? (kind === 'camera' ? selection.cameraId : selection.microphoneId);
    const facingMode = override?.facingMode ?? selection.facing;
    const constraintsFor = (id: string): MediaStreamConstraints => kind === 'camera'
      ? { video: buildCameraConstraints({ deviceId: id || undefined, facingMode }) }
      : { audio: buildMicrophoneConstraints({ deviceId: id || undefined }) };
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraintsFor(deviceId));
    } catch (error) {
      const name = error instanceof Error ? error.name : '';
      if (!deviceId || (name !== 'OverconstrainedError' && name !== 'NotFoundError')) throw error;
      stream = await navigator.mediaDevices.getUserMedia(constraintsFor(''));
    }
    const track = kind === 'camera' ? stream.getVideoTracks()[0] : stream.getAudioTracks()[0];
    if (!track) { stream.getTracks().forEach((item) => item.stop()); throw new Error('missing_track'); }
    syncSelectionFromTrack(kind, track);
    return track;
  }, [syncSelectionFromTrack]);

  const announceDeviceState = useCallback((camera: boolean, microphone: boolean) => {
    const host = hostRef.current;
    if (host) void api(`/api/screenshare/rooms/${host.roomId}/heartbeat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': host.token },
      body: JSON.stringify({ role: 'host', audioAvailable: host.audioAvailable, qualityMode: preferencesRef.current.dataSaver ? 'economy' : preferencesRef.current.qualityMode, cameraOn: camera, microphoneOn: microphone }),
    }).catch(() => undefined);
    const viewer = viewerRef.current;
    if (viewer) {
      const info = getBrowserNetwork();
      void api(`/api/screenshare/rooms/${viewer.roomId}/heartbeat`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': viewer.token },
        body: JSON.stringify({ role: 'viewer', peerId: viewer.peerId, state: viewerConnectionState(viewer), cameraOn: camera, microphoneOn: microphone, networkType: info.type, downlinkMbps: info.downlinkMbps, rttMs: info.rttMs }),
      }).catch(() => undefined);
    }
  }, []);

  /** Puts a new camera/microphone track (or none) into the local stream and every open connection. */
  const setLocalTrack = useCallback(async (kind: 'camera' | 'microphone', track: MediaStreamTrack | null) => {
    const type = kind === 'camera' ? 'video' : 'audio';
    const current = localMediaRef.current;
    const previous = current?.getTracks().filter((item) => item.kind === type) ?? [];
    const kept = current?.getTracks().filter((item) => item.kind !== type) ?? [];
    const next = [...kept, ...(track ? [track] : [])];
    const stream = next.length ? new MediaStream(next) : null;
    localMediaRef.current = stream;
    const replace = (senders: RTCRtpSender[], kinds: CallMediaKind[]) => Promise.all(senders.map((sender, index) => kinds[index] === kind ? sender.replaceTrack(track).catch(() => undefined) : Promise.resolve()));
    const host = hostRef.current;
    if (host) {
      host.deviceStream = stream;
      await Promise.all(Array.from(host.peers.values(), (peer) => replace(peer.senders, peer.senderKinds)));
    }
    const viewer = viewerRef.current;
    if (viewer) {
      viewer.localStream = stream;
      await replace(viewer.senders, viewer.senderKinds);
      await Promise.all(Array.from(viewer.meshPeers.values(), (peer) => replace(peer.senders, peer.senderKinds)));
    }
    for (const old of previous) if (old !== track) { old.onended = null; old.onmute = null; old.onunmute = null; old.stop(); }
    if (track) {
      // iOS mutes capture when the app is backgrounded; a muted track never recovers by itself.
      track.onended = () => { void recoverRef.current(); };
      track.onmute = () => {
        window.setTimeout(() => { if (track.muted && track.readyState === 'live' && document.visibilityState === 'visible') void recoverRef.current(); }, 3_000);
      };
    }
    if (kind === 'camera') { setCameraOn(Boolean(track)); setTorchOn(false); if (!track) setCameraFacing('unknown'); }
    else setMicrophoneOn(Boolean(track));
    setLocalStreamVersion((value) => value + 1);
    announceDeviceState(kind === 'camera' ? Boolean(track) : cameraOnRef.current, kind === 'microphone' ? Boolean(track) : microphoneOnRef.current);
  }, [announceDeviceState]);

  const recoverLocalDevices = useCallback(async () => {
    if (recoveringRef.current || switchingRef.current) return;
    recoveringRef.current = true;
    let recovered = false;
    try {
      for (const kind of ['camera', 'microphone'] as const) {
        if (!(kind === 'camera' ? cameraOnRef.current : microphoneOnRef.current)) continue;
        if (kind === 'camera' && phoneCameraUsingSourceRef.current) continue;
        const stream = localMediaRef.current;
        const track = kind === 'camera' ? stream?.getVideoTracks()[0] : stream?.getAudioTracks()[0];
        if (track && track.readyState === 'live' && !track.muted) continue;
        try {
          track?.stop();
          await setLocalTrack(kind, await acquireTrack(kind));
          recovered = true;
        } catch {
          await setLocalTrack(kind, null);
        }
      }
    } finally {
      recoveringRef.current = false;
    }
    if (recovered) notify(callCopy.deviceRecovered);
  }, [acquireTrack, callCopy.deviceRecovered, notify, setLocalTrack]);
  recoverRef.current = recoverLocalDevices;

  const handlePhoneWebcamStream = useCallback(async (stream: MediaStream | null) => {
    const track = stream?.getVideoTracks().find((item) => item.readyState === 'live') ?? null;
    phoneCameraTrackRef.current = track;
    if (!track) {
      phoneCameraAutoSelectRef.current = false;
      if (phoneCameraUsingSourceRef.current) {
        phoneCameraUsingSourceRef.current = false;
        setPhoneWebcamActive(false);
        await setLocalTrack('camera', null);
      }
      return;
    }
    if (phoneCameraUsingSourceRef.current || phoneCameraAutoSelectRef.current) {
      phoneCameraUsingSourceRef.current = true;
      phoneCameraAutoSelectRef.current = false;
      setPhoneWebcamActive(true);
      await setLocalTrack('camera', track.clone());
    }
  }, [setLocalTrack]);

  const openPhoneWebcam = useCallback((anchor: HTMLElement) => {
    if (phoneWebcamOpen) {
      setPhoneWebcamOpen(false);
      return;
    }
    phoneCameraAutoSelectRef.current = true;
    const phoneTrack = phoneCameraTrackRef.current;
    if (phoneTrack?.readyState === 'live' && !phoneCameraUsingSourceRef.current) {
      phoneCameraUsingSourceRef.current = true;
      phoneCameraAutoSelectRef.current = false;
      setPhoneWebcamActive(true);
      void setLocalTrack('camera', phoneTrack.clone());
    }
    setPhoneWebcamAnchor(anchor);
    setPhoneWebcamMounted(true);
    setPhoneWebcamOpen(true);
  }, [phoneWebcamOpen, setLocalTrack]);

  const closePhoneWebcam = useCallback(() => {
    setPhoneWebcamOpen(false);
    window.requestAnimationFrame(() => phoneWebcamAnchor?.focus());
  }, [phoneWebcamAnchor]);

  const onPhoneWebcamStreamChange = useCallback((stream: MediaStream | null) => {
    void handlePhoneWebcamStream(stream);
  }, [handlePhoneWebcamStream]);

  const toggleLocalDevice = useCallback(async (kind: 'camera' | 'microphone') => {
    if (switchingRef.current || devicePendingRef.current === kind) return;
    if (kind === 'camera' ? cameraOnRef.current : microphoneOnRef.current) {
      await setLocalTrack(kind, null);
      setErrorText('');
      return;
    }
    // Opening a device (permission, hardware start and first frame) can take a moment: show it.
    devicePendingRef.current = kind;
    setDevicePending(kind);
    try {
      if (kind === 'camera' && phoneCameraUsingSourceRef.current && phoneCameraTrackRef.current?.readyState === 'live') {
        await setLocalTrack(kind, phoneCameraTrackRef.current.clone());
      } else {
        await setLocalTrack(kind, await acquireTrack(kind));
      }
      setErrorText('');
    } catch {
      setErrorText(callCopy.permissionError);
      if (phase === 'active' || phase === 'watching' || phase === 'connecting') notify(callCopy.permissionError);
    } finally {
      devicePendingRef.current = null;
      setDevicePending(null);
    }
  }, [acquireTrack, callCopy.permissionError, notify, phase, setLocalTrack]);

  const switchLocalDevice = useCallback(async (kind: 'camera' | 'microphone', override: { deviceId?: string; facingMode?: FacingMode }) => {
    if (switchingRef.current || devicePendingRef.current === kind) return;
    const selection = selectionRef.current;
    if (kind === 'camera') {
      phoneCameraUsingSourceRef.current = false;
      phoneCameraAutoSelectRef.current = false;
      setPhoneWebcamActive(false);
      if (override.deviceId !== undefined) selection.cameraId = override.deviceId;
      if (override.facingMode) selection.facing = override.facingMode;
      setCameraId(selection.cameraId);
    } else if (override.deviceId !== undefined) {
      selection.microphoneId = override.deviceId;
      setMicrophoneId(selection.microphoneId);
    }
    if (!(kind === 'camera' ? cameraOnRef.current : microphoneOnRef.current)) return;
    switchingRef.current = true;
    devicePendingRef.current = kind;
    setDevicePending(kind);
    try {
      // Phones can only open one camera at a time, so release the current one first.
      const stream = localMediaRef.current;
      const previous = kind === 'camera' ? stream?.getVideoTracks()[0] : stream?.getAudioTracks()[0];
      if (kind === 'camera' || touchDevice) previous?.stop();
      try {
        const track = await acquireTrack(kind, override);
        await setLocalTrack(kind, track);
        if (kind === 'camera' && override.facingMode) {
          const result = detectFacingMode(track.getSettings(), track.label);
          if (result !== 'unknown' && result !== override.facingMode) notify(callCopy.noOtherCamera);
        }
      } catch {
        notify(callCopy.deviceChangeFailed);
        try { await setLocalTrack(kind, await acquireTrack(kind, { deviceId: '' })); }
        catch { await setLocalTrack(kind, null); }
      }
    } finally {
      switchingRef.current = false;
      devicePendingRef.current = null;
      setDevicePending(null);
    }
  }, [acquireTrack, callCopy.deviceChangeFailed, callCopy.noOtherCamera, notify, setLocalTrack, touchDevice]);

  const flipCamera = useCallback(() => {
    void switchLocalDevice('camera', { deviceId: '', facingMode: cameraFacing === 'environment' ? 'user' : 'environment' });
  }, [cameraFacing, switchLocalDevice]);

  useEffect(() => {
    void refreshDevices();
    const mediaDevices = navigator.mediaDevices;
    mediaDevices?.addEventListener?.('devicechange', refreshDevices);
    return () => mediaDevices?.removeEventListener?.('devicechange', refreshDevices);
  }, [refreshDevices]);

  useEffect(() => {
    const query = window.matchMedia('(min-width: 768px)');
    const update = () => setDesktopLayout(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const revealStageControls = useCallback(() => {
    setStageControlsVisible(true);
    if (stageControlsTimerRef.current) window.clearTimeout(stageControlsTimerRef.current);
    stageControlsTimerRef.current = window.setTimeout(() => setStageControlsVisible(false), 2_000);
  }, []);

  useEffect(() => {
    let timer: number | null = null;
    const check = () => {
      if (document.visibilityState !== 'visible') return;
      if (timer) window.clearTimeout(timer);
      // Give the browser a moment to unmute the track by itself before reopening it.
      timer = window.setTimeout(() => { void recoverRef.current(); }, 800);
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, []);

  useEffect(() => {
    if (!initialRoomId || !['active', 'recovering'].includes(roomStatus?.state ?? '') || phase !== 'idle' || previewAttemptRef.current) return;
    previewAttemptRef.current = true;
    if (!navigator.mediaDevices?.getUserMedia) { setPreviewStatus('error'); setErrorText(callCopy.permissionError); return; }
    let active = true;
    setPreviewStatus('loading');
    void (async () => {
      const mediaDevices = navigator.mediaDevices;
      const tracks: MediaStreamTrack[] = [];
      let partial = false;
      try {
        // One request for both devices: iOS can mute the first capture when a second one is requested later.
        const stream = await mediaDevices.getUserMedia({ video: buildCameraConstraints({ facingMode: 'user' }), audio: buildMicrophoneConstraints({}) });
        tracks.push(...stream.getTracks());
      } catch {
        for (const request of [{ video: buildCameraConstraints({ facingMode: 'user' }) }, { audio: buildMicrophoneConstraints({}) }] as MediaStreamConstraints[]) {
          try { tracks.push(...(await mediaDevices.getUserMedia(request)).getTracks()); } catch { partial = true; }
        }
      }
      if (!active) { tracks.forEach((track) => track.stop()); return; }
      if (!tracks.length) { setPreviewStatus('error'); setErrorText(callCopy.permissionError); return; }
      setErrorText(partial ? callCopy.permissionError : '');
      for (const track of tracks) {
        const kind = track.kind === 'video' ? 'camera' : 'microphone';
        syncSelectionFromTrack(kind, track);
        await setLocalTrack(kind, track);
      }
      setPreviewStatus('ready');
    })();
    return () => { active = false; };
  }, [callCopy.permissionError, initialRoomId, phase, roomStatus?.state, setLocalTrack, syncSelectionFromTrack]);

  const toggleTorch = useCallback(async () => {
    const track = localMediaRef.current?.getVideoTracks().find((item) => item.readyState === 'live');
    if (!track || !torchSupported) return;
    const enabled = !torchOn;
    const current = track.getConstraints();
    const advanced = (current.advanced ?? []).filter((constraint) => !('torch' in constraint)) as Array<MediaTrackConstraintSet & { torch?: boolean }>;
    if (enabled) advanced.push({ torch: true } as MediaTrackConstraintSet & { torch: boolean });
    try {
      await track.applyConstraints({ ...current, advanced } as unknown as MediaTrackConstraints);
      setTorchOn(enabled);
    } catch {
      setTorchOn(false);
      notify(callCopy.flashUnavailable);
    }
  }, [callCopy.flashUnavailable, notify, torchOn, torchSupported]);

  const attachRemoteTrack = useCallback((peerId: string, transceivers: CallMediaTransceivers, event: RTCTrackEvent) => {
    const kind = getRemoteTrackKind(transceivers, event.transceiver);
    if (!kind) return;
    const stream = new MediaStream([event.track]);
    setRemoteMedia((current) => ({ ...current, [peerId]: { ...current[peerId], [kind]: stream } }));
  }, []);

  const removeRemoteParticipant = useCallback((peerId: string) => {
    setRemoteMedia((current) => {
      const next = { ...current };
      delete next[peerId];
      return next;
    });
  }, []);

  const changeViewerLimit = useCallback(async (viewerLimit: number) => {
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const viewerOwnsRoom = Boolean(viewer && roomStatus?.hostPeerId === viewer.peerId);
    if (!host && !viewerOwnsRoom) {
      setPreference('viewerLimit', viewerLimit);
      return;
    }
    const roomId = host?.roomId ?? viewer?.roomId;
    const token = host?.token ?? viewer?.token;
    if (!roomId || !token) return;
    try {
      const result = await api<{ viewerLimit: number }>(`/api/screenshare/rooms/${roomId}/limits`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': token },
        body: JSON.stringify({ viewerLimit }),
      });
      setPreference('viewerLimit', result.viewerLimit);
      setRoom((current) => current ? { ...current, viewerLimit: result.viewerLimit } : current);
      setRoomStatus((current) => current ? { ...current, viewerLimit: result.viewerLimit } : current);
    } catch (error) {
      notify(humanError(error, ui, x));
    }
  }, [notify, roomStatus?.hostPeerId, setPreference, ui, x]);

  const setContentHint = useCallback((stream: MediaStream, content: ShareScreenPreferences['contentPreference']) => {
    const track = stream.getVideoTracks()[0] as MediaStreamTrack & { contentHint?: string } | undefined;
    if (!track || !('contentHint' in track)) return;
    try { track.contentHint = content === 'text' ? 'detail' : content === 'motion' ? 'motion' : ''; } catch { /* optional browser API */ }
  }, []);

  const roomEstimate = useMemo(() => {
    const screenBitrate = preferences.dataSaver ? qualityProfiles.economy.maxBitrate : getNominalVideoBitrate(preferences.qualityMode);
    const cameraBitrate = cameraOn ? 500_000 : 0;
    const audioBitrate = (microphoneOn ? 96_000 : 0) + 64_000;
    return estimateUploadTraffic(screenBitrate + cameraBitrate, preferences.viewerLimit, undefined, audioBitrate);
  }, [cameraOn, microphoneOn, preferences.dataSaver, preferences.qualityMode, preferences.viewerLimit]);

  const connectionLabel = useMemo(() => {
    if (!network.available) return `${x.unknown} · ${x.browserNoNetworkInfo}`;
    const type = !network.typeWasReported ? x.unknown : network.type === 'wifi' ? x.wifi : network.type === 'cellular' ? x.cellular : network.type === 'ethernet' ? x.ethernet : x.unknown;
    const hints = [
      !network.typeWasReported ? x.browserNoNetworkInfo : null,
      network.effectiveType ? `${x.effectiveTypeNote}: ${network.effectiveType}` : null,
      network.downlinkMbps !== null ? `${x.downlinkLabel}: ${network.downlinkMbps} Mbps` : null,
      network.rttMs !== null ? `${x.networkRttLabel}: ${network.rttMs} ms` : null,
    ].filter(Boolean);
    return hints.length ? `${type} · ${hints.join(' · ')}` : type;
  }, [network, x]);
  const connectionSummary = !network.typeWasReported ? x.unknown : network.type === 'wifi' ? x.wifi : network.type === 'cellular' ? x.cellular : network.type === 'ethernet' ? x.ethernet : x.unknown;
  const showNetworkNotice = network.type === 'cellular' || preferences.limitedConnection || network.saveData === true;

  const sendHostSignal = useCallback(async (runtime: HostRuntime, peerId: string, signal: UnsequencedSignal) => {
    await api(`/api/screenshare/rooms/${runtime.roomId}/signals`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': runtime.token },
      body: JSON.stringify({ role: 'host', toPeerId: peerId, signal }),
    });
  }, []);

  const sendViewerSignal = useCallback(async (runtime: ViewerRuntime, signal: UnsequencedSignal, toPeerId = 'host') => {
    await api(`/api/screenshare/rooms/${runtime.roomId}/signals`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': runtime.token },
      body: JSON.stringify({ role: 'viewer', peerId: runtime.peerId, toPeerId, signal }),
    });
  }, []);

  const closeViewer = useCallback(async (signalBye = true, leaveRoom = true) => {
    joinAbortRef.current = true;
    const runtime = viewerRef.current;
    if (!runtime || runtime.closed) return;
    runtime.closed = true;
    if (runtime.heartbeatTimer) window.clearInterval(runtime.heartbeatTimer);
    if (runtime.pollTimer) window.clearTimeout(runtime.pollTimer);
    if (runtime.recoveryTimer) window.clearTimeout(runtime.recoveryTimer);
    if (signalBye) void sendViewerSignal(runtime, { type: 'bye' }).catch(() => undefined);
    runtime.pc.ontrack = null;
    runtime.pc.onicecandidate = null;
    runtime.pc.close();
    for (const peer of runtime.meshPeers.values()) {
      peer.pc.ontrack = null;
      peer.pc.onicecandidate = null;
      peer.pc.close();
    }
    runtime.meshPeers.clear();
    runtime.localStream?.getTracks().forEach((track) => track.stop());
    runtime.screenStream?.getTracks().forEach((track) => { track.onended = null; track.stop(); });
    if (localMediaRef.current === runtime.localStream) localMediaRef.current = null;
    viewerRef.current = null;
    setCameraOn(false);
    setMicrophoneOn(false);
    setScreenSharerId(null);
    setParticipants([]);
    setRemoteMedia({});
    if (leaveRoom) try {
      await api(`/api/screenshare/rooms/${runtime.roomId}/leave`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': runtime.token },
        body: JSON.stringify({ peerId: runtime.peerId }),
      });
    } catch { /* TTL lease also releases the seat */ }
  }, [sendViewerSignal]);

  const endHost = useCallback(async (notifyViewers = true, keepDevices = false) => {
    const runtime = hostRef.current;
    if (!runtime || runtime.closed) return;
    runtime.closed = true;
    clearCallSession();
    setPhase('ended');
    for (const peer of runtime.peers.values()) {
      peer.pc.onicecandidate = null;
      peer.pc.onconnectionstatechange = null;
      peer.pc.close();
    }
    runtime.peers.clear();
    runtime.stream.getTracks().forEach((track) => track.stop());
    if (!keepDevices) {
      runtime.deviceStream?.getTracks().forEach((track) => track.stop());
      localMediaRef.current = null;
    }
    if (notifyViewers) {
      try {
        await api(`/api/screenshare/rooms/${runtime.roomId}/close`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': runtime.token }, body: '{}',
        });
      } catch { /* server TTL and closed peer connections end the session */ }
    }
    hostRef.current = null;
    setRoom(null);
    setPeers([]);
    setParticipants([]);
    setPendingPeers([]);
    setScreenSharerId(null);
    setRemoteMedia({});
    setCapturedAudio(false);
    if (!keepDevices) {
      setCameraOn(false);
      setMicrophoneOn(false);
    }
    setHostBytes(runtime.sessionBytes);
  }, []);

  const leaveHost = useCallback(async () => {
    const runtime = hostRef.current;
    if (!runtime) return;
    try {
      const result = await api<{ status: string }>(`/api/screenshare/rooms/${runtime.roomId}/handoff`, {
        method: 'POST', headers: { 'X-Screenshare-Host-Token': runtime.token }, body: '{}',
      });
      if (result.status === 'transferred') notify(callCopy.hostTransferred);
      await endHost(false);
    } catch (error) {
      notify(humanError(error, ui, x));
    }
  }, [callCopy.hostTransferred, endHost, notify, ui, x]);

  const stopScreenShare = useCallback(async (captureEnded = false) => {
    const host = hostRef.current;
    if (host) {
      if (host.screenSharerId !== 'host') return;
      for (const peer of host.peers.values()) {
        await Promise.all(peer.senders.map((sender, index) => peer.senderKinds[index] === 'screen' || peer.senderKinds[index] === 'screenAudio' ? sender.replaceTrack(null).catch(() => undefined) : Promise.resolve()));
      }
      if (host.screenSharerId === 'host') {
        await api(`/api/screenshare/rooms/${host.roomId}/screen`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': host.token },
          body: JSON.stringify({ role: 'host', action: 'stop' }),
        }).catch(() => undefined);
      }
      host.screenSharerId = null;
      host.audioAvailable = false;
      setCapturedAudio(false);
      setRoom((current) => current ? { ...current, audioAvailable: false, screenSharerId: null } : current);
      setScreenSharerId(null);
      setFocusedTileId('host');
      const oldStream = host.stream;
      oldStream.getTracks().forEach((track) => { track.onended = null; track.onmute = null; track.onunmute = null; track.stop(); });
      host.stream = new MediaStream();
      if (hostVideoRef.current) hostVideoRef.current.srcObject = null;
      setCapturePaused(false);
      if (!captureEnded) notify(callCopy.stopScreen);
      return;
    }

    const viewer = viewerRef.current;
    if (!viewer?.screenStream) return;
    const headers = { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': viewer.token };
    await api(`/api/screenshare/rooms/${viewer.roomId}/screen`, {
      method: 'POST', headers, body: JSON.stringify({ role: 'viewer', peerId: viewer.peerId, action: 'stop' }),
    }).catch(() => undefined);
    const senderGroups = [{ senders: viewer.senders, kinds: viewer.senderKinds }, ...Array.from(viewer.meshPeers.values(), (peer) => ({ senders: peer.senders, kinds: peer.senderKinds }))];
    await Promise.all(senderGroups.flatMap((group) => group.senders.map((sender, index) => {
      const kind = group.kinds[index];
      return kind === 'screen' || kind === 'screenAudio' ? sender.replaceTrack(null).catch(() => undefined) : Promise.resolve();
    })));
    viewer.screenStream.getTracks().forEach((track) => { track.onended = null; track.onmute = null; track.onunmute = null; track.stop(); });
    viewer.screenStream = null;
    setCapturePaused(false);
    setScreenSharerId(null);
    setFocusedTileId(viewer.peerId);
    setRoomStatus((current) => current ? { ...current, screenSharerId: null, audioAvailable: false } : current);
    if (!captureEnded) notify(callCopy.stopScreen);
  }, [callCopy.stopScreen, notify]);

  const startScreenShare = useCallback(() => {
    // Phone browsers (iOS Safari, Chrome for Android) do not expose screen capture to web pages.
    const unavailable = touchDevice ? callCopy.screenMobileUnsupported : callCopy.screenUnavailable;
    if (typeof navigator === 'undefined' || !isScreenCaptureSupported(navigator)) {
      notify(unavailable);
      return;
    }
    let capture: Promise<MediaStream>;
    try {
      // Request a native picker with no nonstandard display constraints; apply targets after capture.
      capture = navigator.mediaDevices.getDisplayMedia(getDisplayMediaOptions());
    } catch {
      notify(unavailable);
      return;
    }
    void (async () => {
      let nextStream: MediaStream | null = null;
      let lockContext: { roomId: string; token: string; role: 'host' | 'viewer'; peerId?: string; actorId: string } | null = null;
      let lockAcquired = false;
      try {
        nextStream = await capture;
        const nextVideo = nextStream.getVideoTracks()[0];
        if (!nextVideo) throw new Error('missing_video_track');
        nextVideo.onmute = () => setCapturePaused(true);
        nextVideo.onunmute = () => setCapturePaused(false);
        setContentHint(nextStream, preferencesRef.current.contentPreference);
        const economy = preferencesRef.current.dataSaver || viewerEconomy || network.saveData === true;
        await nextVideo.applyConstraints(getInitialCaptureConstraints(economy ? 'economy' : preferencesRef.current.qualityMode, !economy && preferencesRef.current.contentPreference === 'motion')).catch(() => notify(ui.qualityLimited));
        const host = hostRef.current;
        const viewer = viewerRef.current;
        if (!host && !viewer) { nextStream.getTracks().forEach((track) => track.stop()); return; }
        const actorId = host ? 'host' : viewer!.peerId;
        const roomId = host ? host.roomId : viewer!.roomId;
        const token = host ? host.token : viewer!.token;
        const role = host ? 'host' : 'viewer';
        lockContext = { roomId, token, role, ...(viewer ? { peerId: viewer.peerId } : {}), actorId };
        const lock = await api<{ screenSharerId: string | null }>(`/api/screenshare/rooms/${roomId}/screen`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', [host ? 'X-Screenshare-Host-Token' : 'X-Screenshare-Viewer-Token']: token },
          body: JSON.stringify({ role, ...(viewer ? { peerId: viewer.peerId } : {}), action: 'start', audioAvailable: nextStream.getAudioTracks().length > 0 }),
        });
        if (lock.screenSharerId !== actorId) throw Object.assign(new Error(callCopy.screenBusy), { code: 'screen_busy' });
        lockAcquired = true;
        const screenAudio = nextStream.getAudioTracks()[0] ?? null;
        const replaceScreen = async (senders: RTCRtpSender[], kinds: CallMediaKind[]) => Promise.all(senders.map((sender, index) => {
          if (kinds[index] === 'screen') return sender.replaceTrack(nextVideo).catch(() => undefined);
          if (kinds[index] === 'screenAudio') return sender.replaceTrack(screenAudio).catch(() => undefined);
          return Promise.resolve();
        }));
        if (host) {
          const previous = host.stream;
          host.stream = nextStream;
          host.screenSharerId = actorId;
          host.audioAvailable = Boolean(screenAudio);
          await Promise.all(Array.from(host.peers.values(), (peer) => replaceScreen(peer.senders, peer.senderKinds)));
          previous.getTracks().forEach((track) => { track.onended = null; track.onmute = null; track.onunmute = null; track.stop(); });
          setCapturedAudio(Boolean(screenAudio));
          setRoom((current) => current ? { ...current, audioAvailable: Boolean(screenAudio), screenSharerId: actorId } : current);
          if (hostVideoRef.current) { hostVideoRef.current.srcObject = nextStream; void hostVideoRef.current.play().catch(() => undefined); }
        } else if (viewer) {
          const previous = viewer.screenStream;
          viewer.screenStream = nextStream;
          const groups = [{ senders: viewer.senders, kinds: viewer.senderKinds }, ...Array.from(viewer.meshPeers.values(), (peer) => ({ senders: peer.senders, kinds: peer.senderKinds }))];
          await Promise.all(groups.map((group) => replaceScreen(group.senders, group.kinds)));
          previous?.getTracks().forEach((track) => { track.onended = null; track.onmute = null; track.onunmute = null; track.stop(); });
          setRoomStatus((current) => current ? { ...current, screenSharerId: actorId, audioAvailable: Boolean(screenAudio) } : current);
        }
        setScreenSharerId(actorId);
        setFocusedTileId('screen');
        setCapturePaused(false);
        nextVideo.onended = () => { void stopScreenShare(true); };
      } catch (error) {
        if (lockAcquired && lockContext) void api(`/api/screenshare/rooms/${lockContext.roomId}/screen`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', [lockContext.role === 'host' ? 'X-Screenshare-Host-Token' : 'X-Screenshare-Viewer-Token']: lockContext.token },
          body: JSON.stringify({ role: lockContext.role, ...(lockContext.peerId ? { peerId: lockContext.peerId } : {}), action: 'stop' }),
        }).catch(() => undefined);
        nextStream?.getTracks().forEach((track) => track.stop());
        const code = (error as ApiError).code;
        const captureError = error instanceof Error && error.name === 'AbortError' ? ui.captureCanceled
          : error instanceof Error && error.name === 'NotAllowedError' ? callCopy.screenPermission
            : error instanceof Error && (error.name === 'NotFoundError' || error.name === 'NotSupportedError') ? unavailable
              : humanError(error, ui, x);
        notify(code === 'screen_busy' ? callCopy.screenBusy : code === 'room_ended' ? ui.roomEnded : captureError);
      }
    })();
  }, [callCopy, network.saveData, notify, setContentHint, stopScreenShare, touchDevice, ui, viewerEconomy, x]);

  const startCapture = useCallback(async (modeOverride?: QualityMode, reduceData = false) => {
    if (startInFlightRef.current || (hostRef.current && !hostRef.current.closed)) return;
    if (!participantName.trim()) {
      setErrorText(callCopy.noName);
      setPhase('error');
      return;
    }
    startInFlightRef.current = true;
    const mode = modeOverride ?? preferencesRef.current.qualityMode;
    const economy = reduceData || preferencesRef.current.dataSaver || network.saveData === true;
    setPhase('starting');
    setErrorText('');
    alertedThresholds.current.clear();
    trackEvent('tool_started', { tool: TOOL_ID.shareScreen, locale });
    try {
      const token = createRandomHex(32);
      const config = await api<{ iceServers: RTCIceServer[]; viewerLimit: number }>('/api/screenshare/config');
      setViewerLimitFromConfig(config.viewerLimit);
      if (preferencesRef.current.viewerLimit > config.viewerLimit) {
        setPreferences((current) => ({ ...current, viewerLimit: config.viewerLimit }));
      }
      const created = await api<{ roomId: string; viewerLimit: number }>('/api/screenshare/rooms', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': token },
        body: JSON.stringify({ qualityMode: economy ? 'economy' : mode, viewerLimit: Math.min(config.viewerLimit, preferencesRef.current.viewerLimit), hostName: participantName, access: roomAccess, hostCameraOn: cameraOn, hostMicrophoneOn: microphoneOn }),
      });
      const basePath = `/${locale}/share/${created.roomId}`;
      const roomUrl = `${window.location.origin}${basePath}`;
      const stream = new MediaStream();
      const runtime: HostRuntime = {
        roomId: created.roomId, token, stream, deviceStream: localMediaRef.current, peers: new Map(), cursor: 0, startedAt: Date.now(), roomUrl,
        audioAvailable: false, lastStatsAt: Date.now(), byteCounters: new Map(), sessionBytes: 0,
        screenSharerId: null,
        iceServers: config.iceServers,
        lastUploadMbps: null, captureLevel: economy ? 'economy' : mode === 'high' || mode === 'maximum' ? 'high' : 'balanced',
        captureLevelSince: Date.now(), lastTrackConstraintAt: 0, everConnected: false, closed: false,
      };
      hostRef.current = runtime;
      saveCallSession({ role: 'host', roomId: created.roomId, token, name: participantName.trim().slice(0, 32), access: roomAccess, startedAt: runtime.startedAt, cursor: 0 });
      setRoom({ roomId: created.roomId, token, roomUrl, viewerLimit: created.viewerLimit, startedAt: runtime.startedAt, audioAvailable: false, hostName: participantName, access: roomAccess, screenSharerId: null });
      setScreenSharerId(null);
      setCapturedAudio(false);
      setParticipants([{ id: 'host', displayName: participantName, state: 'connected', cameraOn, microphoneOn }]);
      setHostCallPanel(null);
      setViewerLimitFromConfig(created.viewerLimit);
      setPhase('active');
      setDiagnosticsOpen(false);
      try { await navigator.clipboard.writeText(roomUrl); notify(ui.copied); trackEvent('result_copied', { tool: TOOL_ID.shareScreen, locale }); } catch { /* user can copy from visible link field */ }
    } catch (error) {
      setErrorText(humanError(error, ui, x));
      setPhase('error');
      trackEvent('tool_error', { tool: TOOL_ID.shareScreen, locale, error_type: (error as ApiError)?.code === 'redis_unavailable' ? 'network_error' : 'processing_failed' });
    } finally {
      startInFlightRef.current = false;
    }
  }, [callCopy.noName, cameraOn, locale, microphoneOn, network.saveData, notify, participantName, roomAccess, ui, x]);

  const resumeHost = useCallback(async (session: HostCallSession) => {
    const headers = { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': session.token };
    try {
      // A successful heartbeat proves the room still belongs to this token; the room keeps the host's lease for a few minutes.
      await api(`/api/screenshare/rooms/${session.roomId}/heartbeat`, {
        method: 'POST', headers, body: JSON.stringify({ role: 'host', audioAvailable: false, qualityMode: preferencesRef.current.dataSaver ? 'economy' : preferencesRef.current.qualityMode, cameraOn: false, microphoneOn: false }),
      });
      const config = await api<{ iceServers: RTCIceServer[]; viewerLimit: number }>('/api/screenshare/config');
      // Screen capture cannot survive a reload, so release the share the room still holds for this host.
      await api(`/api/screenshare/rooms/${session.roomId}/screen`, { method: 'POST', headers, body: JSON.stringify({ role: 'host', action: 'stop' }) }).catch(() => undefined);
      const roomUrl = `${window.location.origin}/${locale}/share/${session.roomId}`;
      const runtime: HostRuntime = {
        roomId: session.roomId, token: session.token, stream: new MediaStream(), deviceStream: null, peers: new Map(), cursor: session.cursor, startedAt: session.startedAt, roomUrl,
        audioAvailable: false, lastStatsAt: Date.now(), byteCounters: new Map(), sessionBytes: 0, screenSharerId: null, iceServers: config.iceServers,
        lastUploadMbps: null, captureLevel: 'balanced', captureLevelSince: Date.now(), lastTrackConstraintAt: 0, everConnected: true, closed: false, resumeRoster: true,
      };
      hostRef.current = runtime;
      setParticipantName((current) => current || session.name);
      setRoom({ roomId: session.roomId, token: session.token, roomUrl, viewerLimit: config.viewerLimit, startedAt: session.startedAt, audioAvailable: false, hostName: session.name, access: session.access, screenSharerId: null });
      setParticipants([{ id: 'host', displayName: session.name, state: 'connected', cameraOn: false, microphoneOn: false }]);
      setPhase('active');
      notify(callCopy.callResumed);
    } catch (error) {
      clearCallSession();
      setErrorText(humanError(error, ui, x));
      setPhase('error');
    }
  }, [callCopy.callResumed, locale, notify, ui, x]);

  useEffect(() => {
    if (resumeTriedRef.current || initialRoomId) return;
    const session = loadCallSession();
    if (!session || session.role !== 'host') return;
    resumeTriedRef.current = true;
    void resumeHost(session);
  }, [initialRoomId, resumeHost]);

  const startHostCall = useCallback(() => {
    setKickVote(null);
    previousKickVoteRef.current = null;
    setPhase('starting');
    void startCapture(preferencesRef.current.qualityMode);
  }, [startCapture]);

  const changeQuality = useCallback((mode: QualityMode) => {
    setPreference('qualityMode', mode);
  }, [setPreference]);

  const connectViewer = useCallback(async (roomId: string, preferEconomy: boolean, resume?: { peerId: string; token: string; cursor: number }) => {
    if (joinInFlightRef.current || (viewerRef.current && !viewerRef.current.closed)) return;
    if (!participantName.trim()) { setErrorText(callCopy.noName); return; }
    joinInFlightRef.current = true;
    setKickVote(null);
    previousKickVoteRef.current = null;
    trackEvent('tool_started', { tool: TOOL_ID.shareScreen, locale, mode: preferEconomy ? 'economy' : 'automatic' });
    setPhase('connecting');
    setErrorText('');
    joinAbortRef.current = false;
    try {
      const token = resume?.token ?? createRandomHex(32);
      const peerId = resume?.peerId ?? createRandomHex(16);
      const config = await api<{ iceServers: RTCIceServer[]; viewerLimit: number }>('/api/screenshare/config');
      if (joinAbortRef.current) return;
      setViewerLimitFromConfig(config.viewerLimit);
      const pc = new RTCPeerConnection({ iceServers: config.iceServers, iceCandidatePoolSize: 2 });
      const currentScreen = viewerRef.current?.screenStream ?? null;
      const runtime: ViewerRuntime = {
        roomId, peerId, token, pc, transceivers: null, senders: [], senderKinds: [], chatChannel: null,
        meshPeers: new Map(), localStream: localMediaRef.current, screenStream: currentScreen,
        cursor: resume?.cursor ?? 0, negotiationId: null, candidates: [], bytes: new Map(), sessionBytes: 0, lastStatsAt: Date.now(), lastAdaptation: 0,
        heartbeatTimer: null, pollTimer: null, recoveryTimer: null, connected: false, completed: false, closed: false,
      };
      baselineRef.current = null;
      viewerRef.current = runtime;
      lastRoomHostIdRef.current = 'host';
      saveCallSession({ role: 'viewer', roomId, peerId, token, name: participantName.trim().slice(0, 32), economy: preferEconomy, cursor: runtime.cursor });
      if (resume) notify(callCopy.callResumed);
      setViewerPeerId(peerId);
      setViewerEconomy(preferEconomy);
      const join = await api<{ state: 'pending' | 'approved' }>('/api/screenshare/rooms/' + roomId + '/join', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': token },
        body: JSON.stringify({ peerId, displayName: participantName, cameraOn, microphoneOn }),
      });
      if (joinAbortRef.current || runtime.closed) {
        await api(`/api/screenshare/rooms/${roomId}/leave`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': token },
          body: JSON.stringify({ peerId }),
        }).catch(() => undefined);
        clearCallSession();
        return;
      }
      if (join.state === 'pending') {
        setAdmissionState('pending');
        setPhase('waiting');
        const startedAt = Date.now();
        let lastPendingHeartbeat = startedAt;
        while (!runtime.closed && !joinAbortRef.current && Date.now() - startedAt < 90_000) {
          await new Promise((resolve) => window.setTimeout(resolve, serverEconomyRef.current ? 6_000 : 3_000));
          if (runtime.closed || joinAbortRef.current) break;
          const admission = await api<{ state: string; admission: 'pending' | 'approved' | 'denied' }>(`/api/screenshare/rooms/${roomId}/join?peerId=${peerId}`, {
            headers: { 'X-Screenshare-Viewer-Token': token },
          });
          if (admission.admission === 'denied') throw Object.assign(new Error(callCopy.joinRejected), { code: 'join_rejected' });
          if (admission.state === 'closed' || admission.state === 'expired') throw Object.assign(new Error(ui.roomEnded), { code: 'room_ended' });
          if (admission.admission === 'approved') break;
          if (Date.now() - lastPendingHeartbeat > 18_000) {
            lastPendingHeartbeat = Date.now();
            const info = getBrowserNetwork();
            await api(`/api/screenshare/rooms/${roomId}/heartbeat`, {
              method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': token },
              body: JSON.stringify({ role: 'viewer', peerId, state: 'connecting', cameraOn: cameraOnRef.current, microphoneOn: microphoneOnRef.current, networkType: info.type, downlinkMbps: info.downlinkMbps, rttMs: info.rttMs }),
            });
          }
        }
        if (joinAbortRef.current || runtime.closed) {
          await api(`/api/screenshare/rooms/${roomId}/leave`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': token },
            body: JSON.stringify({ peerId }),
          }).catch(() => undefined);
          clearCallSession();
          return;
        }
        if (Date.now() - startedAt >= 90_000) throw Object.assign(new Error(callCopy.waitingApproval), { code: 'approval_timeout' });
      }
      if (runtime.closed || joinAbortRef.current) return;
      setAdmissionState('approved');

      let pollForNegotiation: () => Promise<void> = async () => undefined;
      let pollDelay = 1_500;
      let pollInFlight = false;
      let currentHostId = 'host';
      const schedulePoll = () => {
        if (runtime.closed) return;
        if (runtime.pollTimer) window.clearTimeout(runtime.pollTimer);
        runtime.pollTimer = window.setTimeout(() => { runtime.pollTimer = null; void pollForNegotiation(); }, runtime.connected ? (serverEconomyRef.current ? 60_000 : 15_000) : pollDelay);
      };
      const attachConnectionState = (connection: RTCPeerConnection, otherPeerId: string | 'host') => {
        connection.onconnectionstatechange = () => {
          if (otherPeerId === 'host' && currentHostId !== 'host') return;
          if (otherPeerId === 'host') runtime.connected = connection.connectionState === 'connected';
          if (connection.connectionState === 'connected') {
            if (runtime.recoveryTimer) window.clearTimeout(runtime.recoveryTimer);
            runtime.recoveryTimer = null;
            setPhase('watching');
            setHostReconnectText('');
            if (!runtime.completed) { runtime.completed = true; trackEvent('tool_completed', { tool: TOOL_ID.shareScreen, locale }); }
          } else if (connection.connectionState === 'disconnected' || connection.connectionState === 'failed') {
            if (otherPeerId === 'host') setHostReconnectText(ui.connectionLost);
            if (connection.connectionState === 'failed' && otherPeerId === 'host') void sendViewerSignal(runtime, { type: 'restart-request' }).catch(() => undefined);
            void pollForNegotiation();
            schedulePoll();
            if (otherPeerId === 'host') {
              if (runtime.recoveryTimer) window.clearTimeout(runtime.recoveryTimer);
              runtime.recoveryTimer = window.setTimeout(() => {
                runtime.recoveryTimer = null;
                if (runtime.closed || connection.connectionState === 'connected') return;
                void api<{ state?: string }>(`/api/screenshare/rooms/${roomId}`).then((info) => {
                  if (info.state === 'closed' || info.state === 'expired') { setErrorText(info.state === 'closed' ? ui.roomEnded : ui.roomExpired); setPhase('ended'); void closeViewer(false); }
                }).catch(() => undefined);
              }, 5_000);
            }
          }
        };
      };
      const setMeshTransceivers = (mesh: ViewerMeshPeer, transceivers: CallMediaTransceivers) => {
        const meshKinds: CallMediaKind[] = ['microphone', 'camera', 'screen', 'screenAudio'];
        mesh.transceivers = transceivers;
        mesh.senders = meshKinds.map((kind) => transceivers[kind].sender);
        mesh.senderKinds = meshKinds;
        mesh.pc.ontrack = (event) => attachRemoteTrack(mesh.id, transceivers, event);
      };
      const pendingHostTrackEvents: RTCTrackEvent[] = [];
      const pendingMeshTrackEvents = new Map<string, RTCTrackEvent[]>();
      const bindHostConnection = (connection: RTCPeerConnection) => {
        connection.ontrack = (event) => {
          if (!runtime.transceivers) {
            pendingHostTrackEvents.push(event);
            return;
          }
          attachRemoteTrack('host', runtime.transceivers, event);
        };
        connection.ondatachannel = (event) => {
          runtime.chatChannel = event.channel;
          bindChatChannel(event.channel, 'host');
          // When the host's channel closes (for example, the host reloaded), poll at the reconnect pace instead of the connected pace.
          event.channel.addEventListener('close', () => { if (currentHostId === 'host') { runtime.connected = false; schedulePoll(); } });
        };
        connection.onicecandidate = (event) => {
          if (event.candidate && runtime.negotiationId) void sendViewerSignal(runtime, { type: 'candidate', negotiationId: runtime.negotiationId, candidate: serializeCandidate(event.candidate) }).catch(() => undefined);
        };
        attachConnectionState(connection, 'host');
      };
      bindHostConnection(runtime.pc);
      const makeMeshPeer = (otherPeerId: string, createOfferTransceivers = false): ViewerMeshPeer => {
        const meshPc = new RTCPeerConnection({ iceServers: config.iceServers, iceCandidatePoolSize: 2 });
        const mesh: ViewerMeshPeer = { id: otherPeerId, pc: meshPc, negotiationId: crypto.randomUUID(), candidates: [], transceivers: null, senders: [], senderKinds: [], chatChannel: null, bytes: new Map(), lastStatsAt: Date.now(), state: meshPc.connectionState };
        runtime.meshPeers.set(otherPeerId, mesh);
        meshPc.ondatachannel = (event) => { mesh.chatChannel = event.channel; bindChatChannel(event.channel, otherPeerId); };
        meshPc.ontrack = (event) => {
          if (!mesh.transceivers) {
            const pending = pendingMeshTrackEvents.get(otherPeerId) ?? [];
            pending.push(event);
            pendingMeshTrackEvents.set(otherPeerId, pending);
            return;
          }
          attachRemoteTrack(mesh.id, mesh.transceivers, event);
        };
        if (createOfferTransceivers) {
          mesh.chatChannel = meshPc.createDataChannel(CHAT_CHANNEL_LABEL, { ordered: true });
          bindChatChannel(mesh.chatChannel, otherPeerId);
          const tracks = runtime.localStream?.getTracks() ?? [];
          const shared = runtime.screenStream;
          setMeshTransceivers(mesh, createCallMediaTransceivers(
            meshPc,
            tracks.find((track) => track.kind === 'audio') ?? null,
            tracks.find((track) => track.kind === 'video') ?? null,
            shared?.getVideoTracks()[0] ?? null,
            shared?.getAudioTracks()[0] ?? null,
          ));
        }
        meshPc.onicecandidate = (event) => {
          if (event.candidate) void sendViewerSignal(runtime, { type: 'candidate', negotiationId: mesh.negotiationId, candidate: serializeCandidate(event.candidate) }, otherPeerId).catch(() => undefined);
        };
        attachConnectionState(meshPc, otherPeerId);
        return mesh;
      };
      const createMeshOffer = async (otherPeerId: string) => {
        let mesh = runtime.meshPeers.get(otherPeerId);
        if (!mesh) mesh = makeMeshPeer(otherPeerId, true);
        if (!mesh.transceivers) {
          const tracks = runtime.localStream?.getTracks() ?? [];
          const shared = runtime.screenStream;
          setMeshTransceivers(mesh, createCallMediaTransceivers(
            mesh.pc,
            tracks.find((track) => track.kind === 'audio') ?? null,
            tracks.find((track) => track.kind === 'video') ?? null,
            shared?.getVideoTracks()[0] ?? null,
            shared?.getAudioTracks()[0] ?? null,
          ));
        }
        if (mesh.pc.signalingState !== 'stable') return;
        mesh.negotiationId = crypto.randomUUID();
        const offer = await mesh.pc.createOffer();
        await mesh.pc.setLocalDescription(offer);
        await sendViewerSignal(runtime, { type: 'offer', negotiationId: mesh.negotiationId, description: { type: 'offer', sdp: offer.sdp ?? '' } }, otherPeerId);
      };
      await sendViewerSignal(runtime, { type: 'join' });
      if (preferEconomy) await sendViewerSignal(runtime, { type: 'quality-request', preference: 'economy' });

      const applySignal = async (signal: ScreenShareSignal) => {
        if (signal.type === 'room-closed') {
          clearCallSession(); setErrorText(ui.roomEnded); setPhase('ended'); void closeViewer(false); return; }
        if (signal.fromPeerId === 'host' && currentHostId !== 'host') return;
        if (signal.type === 'bye') {
          const mesh = runtime.meshPeers.get(signal.fromPeerId);
          if (mesh) { mesh.pc.close(); runtime.meshPeers.delete(signal.fromPeerId); removeRemoteParticipant(signal.fromPeerId); }
          return;
        }
        if (signal.type === 'offer' && signal.fromPeerId === 'host') {
          if (signal.fresh) {
            // The host restarted and has no state for the old connection. Renegotiating it does not reliably
            // bring the data channel back, so build a clean connection for the new offer.
            runtime.pc.onconnectionstatechange = null;
            runtime.pc.close();
            runtime.pc = new RTCPeerConnection({ iceServers: config.iceServers, iceCandidatePoolSize: 2 });
            runtime.transceivers = null;
            runtime.senders = [];
            runtime.senderKinds = [];
            runtime.chatChannel = null;
            runtime.candidates = [];
            pendingHostTrackEvents.splice(0);
            bindHostConnection(runtime.pc);
          }
          runtime.negotiationId = signal.negotiationId;
          await runtime.pc.setRemoteDescription(signal.description);
          if (!runtime.transceivers) {
            const transceivers = mapCallMediaTransceivers(runtime.pc);
            if (!transceivers) throw new Error('The remote offer does not contain the expected media sections.');
            runtime.transceivers = transceivers;
            const kinds: CallMediaKind[] = ['microphone', 'camera', 'screen', 'screenAudio'];
            runtime.senderKinds = kinds;
            runtime.senders = kinds.map((kind) => runtime.transceivers![kind].sender);
            await bindCallMediaTracks(runtime.pc, runtime.localStream, runtime.screenStream);
            for (const event of pendingHostTrackEvents.splice(0)) attachRemoteTrack('host', transceivers, event);
          }
          for (const candidate of runtime.candidates.splice(0).filter((item) => item.negotiationId === signal.negotiationId)) await runtime.pc.addIceCandidate(candidate.candidate).catch(() => undefined);
          const answer = await runtime.pc.createAnswer();
          await runtime.pc.setLocalDescription(answer);
          await sendViewerSignal(runtime, { type: 'answer', negotiationId: signal.negotiationId, description: { type: 'answer', sdp: answer.sdp ?? '' } });
          return;
        }
        if (signal.type === 'candidate' && signal.fromPeerId === 'host') {
          if (runtime.pc.remoteDescription && signal.negotiationId === runtime.negotiationId) await runtime.pc.addIceCandidate(signal.candidate).catch(() => undefined);
          else runtime.candidates.push({ negotiationId: signal.negotiationId, candidate: signal.candidate });
          return;
        }
        if (signal.type === 'transfer-request' && signal.fromPeerId === 'host') {
          setIncomingTransfer({ expiresAt: Date.now() + SCREENSHARE_TRANSFER_TTL_SECONDS * 1000 });
          return;
        }
        if (signal.fromPeerId === 'host') return;
        let mesh = runtime.meshPeers.get(signal.fromPeerId);
        if (signal.type === 'offer') {
          if (!mesh) mesh = makeMeshPeer(signal.fromPeerId);
          mesh.negotiationId = signal.negotiationId;
          await mesh.pc.setRemoteDescription(signal.description);
          if (!mesh.transceivers) {
            const transceivers = mapCallMediaTransceivers(mesh.pc);
            if (!transceivers) throw new Error('The remote offer does not contain the expected media sections.');
            setMeshTransceivers(mesh, transceivers);
            await bindCallMediaTracks(mesh.pc, runtime.localStream, runtime.screenStream);
            for (const event of pendingMeshTrackEvents.get(mesh.id) ?? []) attachRemoteTrack(mesh.id, transceivers, event);
            pendingMeshTrackEvents.delete(mesh.id);
          }
          for (const candidate of mesh.candidates.splice(0).filter((item) => item.negotiationId === signal.negotiationId)) await mesh.pc.addIceCandidate(candidate.candidate).catch(() => undefined);
          const answer = await mesh.pc.createAnswer();
          await mesh.pc.setLocalDescription(answer);
          await sendViewerSignal(runtime, { type: 'answer', negotiationId: signal.negotiationId, description: { type: 'answer', sdp: answer.sdp ?? '' } }, signal.fromPeerId);
        } else if (signal.type === 'answer' && mesh && signal.negotiationId === mesh.negotiationId) {
          await mesh.pc.setRemoteDescription(signal.description);
          for (const candidate of mesh.candidates.splice(0)) await mesh.pc.addIceCandidate(candidate.candidate).catch(() => undefined);
        } else if (signal.type === 'candidate') {
          if (!mesh) mesh = makeMeshPeer(signal.fromPeerId);
          if (mesh.pc.remoteDescription && signal.negotiationId === mesh.negotiationId) await mesh.pc.addIceCandidate(signal.candidate).catch(() => undefined);
          else mesh.candidates.push({ negotiationId: signal.negotiationId, candidate: signal.candidate });
        }
      };
      pollForNegotiation = async () => {
        if (runtime.closed || pollInFlight) return;
        pollInFlight = true;
        let succeeded = false;
        try {
          const result = await api<{ status: string; roomState?: string; messages: ScreenShareSignal[]; roster?: ViewerRosterPayload | null }>(`/api/screenshare/rooms/${roomId}/signals?role=viewer&peerId=${peerId}&after=${runtime.cursor}&roster=1`, { headers: { 'X-Screenshare-Viewer-Token': token } });
          if (result.roomState && result.roomState !== 'active') {
            const message = statusCopy(result.roomState, ui);
            if (message) { setErrorText(message); setPhase(result.roomState === 'recovering' ? 'connecting' : 'ended'); }
            if (result.roomState === 'expired' || result.roomState === 'closed') { void closeViewer(false); return; }
          }
          for (const signal of result.messages) { runtime.cursor = Math.max(runtime.cursor, signal.sequence); await applySignal(signal); }
          if (!runtime.closed) updateCallSessionCursor(runtime.cursor);
          if (result.roster) await applyRoster(result.roster);
          succeeded = true;
        } catch (error) {
          if ((error as ApiError).code === 'not_found') {
            try {
              const admission = await api<{ admission?: string }>(`/api/screenshare/rooms/${roomId}/join?peerId=${peerId}`, { headers: { 'X-Screenshare-Viewer-Token': token } });
              if (admission.admission === 'denied') {
                resumeTriedRef.current = true;
                clearCallSession();
                setErrorText(callCopy.kickedFromCall);
                setPhase('ended');
                setViewerPeerId('');
                setRejoinRoomId('');
                void closeViewer(false);
                return;
              }
            } catch { /* a missing room falls through to the normal expiry message */ }
          }
          if ((error as ApiError).code === 'not_found' || (error as ApiError).code === 'room_ended') { setErrorText(ui.roomExpired); setPhase('ended'); void closeViewer(false); return; }
          setHostReconnectText(humanError(error, ui, x));
        } finally {
          pollInFlight = false;
          pollDelay = succeeded ? 1_500 : Math.min(pollDelay * 2, 12_000);
          schedulePoll();
        }
      };
      const applyRoster = async (roster: ViewerRosterPayload) => {
        if (runtime.closed) return;
        try {
          const people = [roster.host, ...roster.peers].filter(Boolean);
          const previousHostPeerId = lastRoomHostIdRef.current;
          lastRoomHostIdRef.current = roster.hostPeerId;
          if (currentHostId === 'host' && roster.hostPeerId !== 'host') {
            currentHostId = roster.hostPeerId;
            runtime.connected = false;
            runtime.pc.onconnectionstatechange = null;
            runtime.pc.ontrack = null;
            runtime.pc.onicecandidate = null;
            runtime.pc.close();
            runtime.transceivers = null;
            runtime.senders = [];
            runtime.senderKinds = [];
            runtime.chatChannel = null;
            if (runtime.recoveryTimer) window.clearTimeout(runtime.recoveryTimer);
            runtime.recoveryTimer = null;
            removeRemoteParticipant('host');
            setHostReconnectText('');
            if (roster.hostPeerId === peerId) setPhase('watching');
          } else {
            currentHostId = roster.hostPeerId;
          }
          if (previousHostPeerId !== roster.hostPeerId) {
            setFocusedTileId((current) => current === 'host' || current === previousHostPeerId ? roster.hostPeerId : current);
          }
          setParticipants(people.map((person) => ({ ...person, state: person.id === roster.hostPeerId ? 'connected' : person.state })));
          setScreenSharerId(roster.screenSharerId);
          setKickVote(roster.kickVote ?? null);
          setRoomStatus((current) => current ? { ...current, hostPeerId: roster.hostPeerId, hostName: roster.host.displayName, screenSharerId: roster.screenSharerId, audioAvailable: roster.audioAvailable } : current);
          const activeIds = meshParticipantIds(people.map((person) => person.id), peerId);
          for (const [id, mesh] of runtime.meshPeers) if (mesh.pc.connectionState === 'failed' || mesh.pc.connectionState === 'closed') { mesh.pc.close(); runtime.meshPeers.delete(id); removeRemoteParticipant(id); }
          for (const person of people) {
            if (!activeIds.has(person.id) || runtime.meshPeers.has(person.id)) continue;
            if (peerId.localeCompare(person.id) < 0) await createMeshOffer(person.id);
          }
          for (const [id, mesh] of runtime.meshPeers) if (!activeIds.has(id)) { mesh.pc.close(); runtime.meshPeers.delete(id); removeRemoteParticipant(id); }
        } catch { /* Redis outages are covered by heartbeat leases and signaling retries. */ }
      };
      void pollForNegotiation();
      let viewerBeats = 0;
      runtime.heartbeatTimer = window.setInterval(() => {
        if (runtime.closed) return;
        viewerBeats += 1;
        if (serverEconomyRef.current && viewerBeats % 2 === 1) return;
        const info = getBrowserNetwork();
        void api<{ ok: boolean }>(`/api/screenshare/rooms/${roomId}/heartbeat`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': token },
          body: JSON.stringify({ role: 'viewer', peerId, state: viewerConnectionState(runtime), cameraOn: cameraOnRef.current, microphoneOn: microphoneOnRef.current, networkType: info.type, downlinkMbps: info.downlinkMbps, rttMs: info.rttMs }),
        }).catch((error) => {
          if ((error as ApiError).code === 'room_ended') { setErrorText(ui.roomEnded); setPhase('ended'); void closeViewer(false); }
          else setHostReconnectText(humanError(error, ui, x));
        });
      }, 20_000);
      setPhase('connecting');
    } catch (error) {
      if (joinAbortRef.current) { clearCallSession(); return; }
      const code = (error as ApiError).code;
      if (code === 'room_ended' || code === 'room_full' || code === 'join_rejected' || code === 'not_found') clearCallSession();
    const message = code === 'join_rejected' ? callCopy.joinRejected : code === 'approval_timeout' ? callCopy.waitingApproval : code === 'room_full' ? callCopy.callFull : humanError(error, ui, x);
      if (viewerRef.current) await closeViewer(false);
      setAdmissionState(code === 'join_rejected' ? 'denied' : null);
      setErrorText(message);
      setPhase(code === 'join_rejected' ? 'idle' : 'error');
      if (code !== 'join_rejected' && code !== 'approval_timeout') trackEvent('tool_error', { tool: TOOL_ID.shareScreen, locale, error_type: code === 'room_full' ? 'validation_failed' : 'network_error' });
    } finally {
      joinInFlightRef.current = false;
    }
  }, [attachRemoteTrack, bindChatChannel, callCopy, cameraOn, closeViewer, locale, microphoneOn, participantName, removeRemoteParticipant, sendViewerSignal, ui, x, notify]);

  const rejoinAfterHostTransfer = useCallback(async (runtime: HostRuntime) => {
    if (runtime.closed || hostRef.current !== runtime) return;
    const roomId = runtime.roomId;
    notify(callCopy.hostTransferred);
    await endHost(false, true);
    setRejoinRoomId(roomId);
    setHostReconnectText('');
    setPhase('connecting');
    void api<ViewerRoom>(`/api/screenshare/rooms/${roomId}`).then(setRoomStatus).catch(() => undefined);
    void connectViewer(roomId, viewerEconomy);
  }, [callCopy.hostTransferred, connectViewer, endHost, notify, viewerEconomy]);

  useEffect(() => {
    if (!initialRoomId || viewerPeerId) return;
    let active = true;
    let timer: number | null = null;
    const refreshRoom = async () => {
      try {
        const response = await api<ViewerRoom & { status: string }>(`/api/screenshare/rooms/${initialRoomId}`);
        if (!active) return;
        setRoomStatus(response);
        if (response.state === 'active') {
          setErrorText('');
          setPhase((current) => current === 'waiting' || current === 'connecting' || current === 'error' ? 'idle' : current);
        } else if (response.state === 'recovering') {
          setErrorText('');
          setPhase((current) => current === 'idle' || current === 'connecting' || current === 'waiting' ? 'idle' : current);
        } else if (response.state === 'expired' || response.state === 'closed') {
          setErrorText(statusCopy(response.state, ui));
          setPhase('ended');
        } else {
          setErrorText(statusCopy(response.state ?? '', ui));
          setPhase((current) => current === 'connecting' ? 'idle' : current);
        }
      } catch (error) {
        if (active) { setErrorText(humanError(error, ui, x)); setPhase((current) => current === 'connecting' ? 'error' : current); }
      } finally {
        if (active) timer = window.setTimeout(() => { void refreshRoom(); }, serverEconomyRef.current ? 30_000 : 10_000);
      }
    };
    setPhase('connecting');
    void refreshRoom();
    return () => { active = false; if (timer) window.clearTimeout(timer); };
  }, [initialRoomId, viewerPeerId, ui, x]);

  const resumeTriedRef = useRef(false);

  useEffect(() => {
    if (resumeTriedRef.current || !initialRoomId || viewerPeerId) return;
    const session = loadCallSession();
    if (!session || session.role !== 'viewer' || session.roomId !== initialRoomId) return;
    if (!['active', 'recovering'].includes(roomStatus?.state ?? '') || !participantName.trim()) return;
    resumeTriedRef.current = true;
    void connectViewer(session.roomId, session.economy, { peerId: session.peerId, token: session.token, cursor: session.cursor });
  }, [connectViewer, initialRoomId, participantName, roomStatus?.state, viewerPeerId]);

  useEffect(() => {
    const runtime = viewerRef.current;
    if (!runtime || phase !== 'watching' || roomStatus?.hostPeerId !== runtime.peerId) return;
    let active = true;
    let timer: number | null = null;
    const syncPending = async () => {
      try {
        const result = await api<{ pending?: Array<{ id: string; displayName: string }> }>(`/api/screenshare/rooms/${runtime.roomId}/peers`, {
          headers: { 'X-Screenshare-Host-Token': runtime.token },
        });
        if (active) setPendingPeers(result.pending ?? []);
      } catch { /* the room owner can retry on the next roster refresh */ }
      finally { if (active) timer = window.setTimeout(() => { void syncPending(); }, serverEconomyRef.current ? 15_000 : 5_000); }
    };
    void syncPending();
    return () => { active = false; if (timer) window.clearTimeout(timer); };
  }, [phase, roomStatus?.hostPeerId, viewerPeerId]);

  useEffect(() => {
    const runtime = hostRef.current;
    if (!runtime || phase !== 'active') return;
    let active = true;
    let pollTimer: number | null = null;
    let pollDelay = 3_000;
    let pollInFlight = false;
    const refreshPeerViews = () => {
      const views = Array.from(runtime.peers, ([id, peer]) => ({ id, displayName: peer.displayName, state: peer.state, metrics: peer.metrics, cameraOn: peer.cameraOn, microphoneOn: peer.microphoneOn }));
      setPeers(views);
      setParticipants([{ id: 'host', displayName: participantName, state: 'connected', cameraOn, microphoneOn }, ...views.map((peer) => ({ id: peer.id, displayName: peer.displayName, state: peer.state, cameraOn: peer.cameraOn, microphoneOn: peer.microphoneOn }))]);
    };
    const schedulePoll = () => {
      if (!active || runtime.closed) return;
      if (pollTimer) window.clearTimeout(pollTimer);
      pollTimer = window.setTimeout(() => { pollTimer = null; void poll(); }, pollDelay);
    };

    const createHostPeer = async (peerId: string, displayName = ui.spectator, fresh = false) => {
      if (runtime.peers.has(peerId) || runtime.closed) return;
      const previousViewers = runtime.peers.size;
      const startPrefs = preferencesRef.current;
      const estimateProfileBps = startPrefs.dataSaver ? qualityProfiles.economy.maxBitrate : startPrefs.qualityMode === 'automatic'
        ? (startPrefs.contentPreference === 'motion' && runtime.captureLevel !== 'economy' ? qualityProfiles.fluid.maxBitrate : qualityProfiles[runtime.captureLevel].maxBitrate)
        : getNominalVideoBitrate(startPrefs.qualityMode);
      const extraCameraBps = runtime.deviceStream?.getVideoTracks().some((track) => track.readyState === 'live') ? 500_000 : 0;
      const outgoingAudioBps = (runtime.deviceStream?.getAudioTracks().some((track) => track.readyState === 'live') ? 96_000 : 0) + (runtime.audioAvailable ? 64_000 : 0);
      const beforeEstimate = estimateUploadTraffic(estimateProfileBps + extraCameraBps, previousViewers, undefined, outgoingAudioBps).totalMbps;
      const pc = new RTCPeerConnection({ iceServers: runtime.iceServers, iceCandidatePoolSize: 2 });
      const initialAllocation = allocatePeerBitrate({ budgetMbps: startPrefs.uploadBudgetMbps, activeViewers: previousViewers + 1, profileCeilingBps: estimateProfileBps + extraCameraBps, viewerPrefersEconomy: startPrefs.dataSaver, audioPerViewerBps: outgoingAudioBps });
      const localDeviceTracks = runtime.deviceStream?.getTracks() ?? [];
      const transceivers = createCallMediaTransceivers(
        pc,
        localDeviceTracks.find((track) => track.kind === 'audio') ?? null,
        localDeviceTracks.find((track) => track.kind === 'video') ?? null,
        runtime.stream.getVideoTracks()[0] ?? null,
        runtime.stream.getAudioTracks()[0] ?? null,
      );
      const senderKinds: CallMediaKind[] = ['microphone', 'camera', 'screen', 'screenAudio'];
      const senders = senderKinds.map((kind) => transceivers[kind].sender);
      const peer: HostPeer = { id: peerId, displayName, cameraOn: false, microphoneOn: false, pc, senders, senderKinds, transceivers, chatChannel: null, negotiationId: crypto.randomUUID(), candidates: [], metrics: null, state: pc.connectionState, economy: false, lastAdaptation: 0, restartCount: 0, byteCounters: new Map(), lastStatsAt: Date.now(), baseline: null, congestionSince: null, stableSince: null, appliedBitrate: Math.min(estimateProfileBps, initialAllocation.bitrateBps) };
      runtime.peers.set(peerId, peer);
      peer.chatChannel = pc.createDataChannel(CHAT_CHANNEL_LABEL, { ordered: true });
      bindChatChannel(peer.chatChannel, peerId);
      pc.ondatachannel = (event) => bindChatChannel(event.channel, peerId);
      const afterEstimate = estimateUploadTraffic(estimateProfileBps + extraCameraBps, previousViewers + 1, undefined, outgoingAudioBps).totalMbps;
      if (afterEstimate > startPrefs.uploadBudgetMbps && (network.type === 'cellular' || startPrefs.limitedConnection || startPrefs.dataSaver || network.type === 'unknown') && Date.now() - lastBudgetNoticeRef.current > 60_000) {
        lastBudgetNoticeRef.current = Date.now();
        notify(`${x.viewerJoined}. ${x.currentRate}: ${beforeEstimate.toFixed(1)} → ${afterEstimate.toFixed(1)} Mbps.`);
      }
      for (const existingPeer of runtime.peers.values()) existingPeer.lastAdaptation = 0;
      pc.ontrack = (event) => attachRemoteTrack(peerId, transceivers, event);
      pc.onicecandidate = (event) => {
        if (!event.candidate) return;
        void sendHostSignal(runtime, peerId, { type: 'candidate', negotiationId: peer.negotiationId, candidate: serializeCandidate(event.candidate) }).catch(() => undefined);
      };
      pc.onconnectionstatechange = () => {
        peer.state = pc.connectionState;
        refreshPeerViews();
        if ((pc.connectionState === 'failed' || pc.iceConnectionState === 'failed') && peer.restartCount < 2) {
          peer.restartCount += 1;
          peer.negotiationId = crypto.randomUUID();
          void pc.createOffer({ iceRestart: true }).then(async (offer) => {
            await pc.setLocalDescription(offer);
            await sendHostSignal(runtime, peerId, { type: 'offer', negotiationId: peer.negotiationId, description: { type: 'offer', sdp: offer.sdp ?? '' } });
          }).catch(() => { setHostReconnectText(ui.unableToConnect); });
        } else if (pc.connectionState === 'connected') {
          peer.restartCount = 0;
          setHostReconnectText('');
          if (!runtime.everConnected) {
            runtime.everConnected = true;
            trackEvent('tool_completed', { tool: TOOL_ID.shareScreen, locale });
          }
        }
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await sendHostSignal(runtime, peerId, { type: 'offer', negotiationId: peer.negotiationId, description: { type: 'offer', sdp: offer.sdp ?? '' }, ...(fresh ? { fresh: true as const } : {}) });
      refreshPeerViews();
    };

    const poll = async () => {
      if (!active || runtime.closed || pollInFlight) return;
      pollInFlight = true;
      let succeeded = false;
      try {
        const response = await api<{ status: string; roomState?: string; messages: ScreenShareSignal[]; roster?: HostRosterPayload | null }>(`/api/screenshare/rooms/${runtime.roomId}/signals?role=host&after=${runtime.cursor}&roster=1`, { headers: { 'X-Screenshare-Host-Token': runtime.token } });
        if (response.roomState === 'recovering') setHostReconnectText(ui.hostRecovering);
        for (const message of response.messages) {
          runtime.cursor = Math.max(runtime.cursor, message.sequence);
          // After a reload, signals sent while the host was away describe connections that no longer exist
          // (for example an old restart request). The roster creates fresh connections instead, so skip them.
          if (runtime.resumeRoster) continue;
          const peer = runtime.peers.get(message.fromPeerId);
          if (message.type === 'join') {
            // A viewer that joins again (for example after a reload) gets a fresh connection, not the old broken one.
            const stale = runtime.peers.get(message.fromPeerId);
            if (stale) { stale.pc.onconnectionstatechange = null; stale.pc.onicecandidate = null; stale.pc.close(); runtime.peers.delete(stale.id); }
            const roster = await api<{ peers: Array<{ id: string; displayName: string; cameraOn: boolean; microphoneOn: boolean }> }>(`/api/screenshare/rooms/${runtime.roomId}/peers`, { headers: { 'X-Screenshare-Host-Token': runtime.token } }).catch(() => ({ peers: [] }));
            const member = roster.peers.find((item) => item.id === message.fromPeerId);
            if (member) await createHostPeer(member.id, member.displayName);
            continue;
          }
          if (message.type === 'transfer-response') {
            setPendingTransfer(null);
            if (!message.accepted) notify(callCopy.transferDeclined);
            continue;
          }
          if (!peer) continue;
          if (message.type === 'bye') { peer.pc.close(); runtime.peers.delete(peer.id); removeRemoteParticipant(peer.id); refreshPeerViews(); continue; }
          if (message.type === 'answer' && message.negotiationId === peer.negotiationId) {
            await peer.pc.setRemoteDescription(message.description);
            for (const candidate of peer.candidates.splice(0)) await peer.pc.addIceCandidate(candidate).catch(() => undefined);
          }
          if (message.type === 'candidate' && message.negotiationId === peer.negotiationId) {
            if (peer.pc.remoteDescription) await peer.pc.addIceCandidate(message.candidate).catch(() => undefined);
            else peer.candidates.push(message.candidate);
          }
          if (message.type === 'restart-request' && peer.restartCount < 2) {
            peer.restartCount += 1;
            peer.negotiationId = crypto.randomUUID();
            const offer = await peer.pc.createOffer({ iceRestart: true });
            await peer.pc.setLocalDescription(offer);
            await sendHostSignal(runtime, peer.id, { type: 'offer', negotiationId: peer.negotiationId, description: { type: 'offer', sdp: offer.sdp ?? '' } });
          }
          if (message.type === 'quality-request') { peer.economy = message.preference === 'economy'; }
        }
        if (response.roster) applyHostRoster(response.roster);
        if (!runtime.closed) updateCallSessionCursor(runtime.cursor);
        succeeded = true;
      } catch (error) {
        if ((error as ApiError).code === 'redis_unavailable') setHostReconnectText(ui.redisUnavailable);
      } finally {
        pollInFlight = false;
        pollDelay = succeeded ? (serverEconomyRef.current ? 6_000 : 3_000) : Math.min(pollDelay * 2, 15_000);
        schedulePoll();
      }
    };

    const applyHostRoster = (result: HostRosterPayload) => {
      if (!active || runtime.closed) return;
      try {
        const activeIds = new Set(result.peers.map((item) => item.id));
        if (runtime.resumeRoster) {
          runtime.resumeRoster = false;
          for (const member of result.peers) if (!runtime.peers.has(member.id)) void createHostPeer(member.id, member.displayName, true);
        }
        setPendingPeers(result.pending ?? []);
        setScreenSharerId(result.screenSharerId ?? null);
        setKickVote(result.kickVote ?? null);
        setRoom((current) => current ? { ...current, screenSharerId: result.screenSharerId ?? null, audioAvailable: result.audioAvailable } : current);
        for (const member of result.peers) {
          const peer = runtime.peers.get(member.id);
          if (peer) { peer.displayName = member.displayName; peer.cameraOn = member.cameraOn; peer.microphoneOn = member.microphoneOn; }
        }
        refreshPeerViews();
        for (const [peerId, peer] of runtime.peers) {
          if (activeIds.has(peerId)) continue;
          peer.pc.onicecandidate = null;
          peer.pc.onconnectionstatechange = null;
          peer.pc.close();
          runtime.peers.delete(peerId);
        }
        refreshPeerViews();
      } catch { /* the 60-second Redis lease recovers viewers during a signaling outage */ }
    };

    const sample = async () => {
      if (!active || runtime.closed) return;
      const peersNow = Array.from(runtime.peers.values()).filter((peer) => peer.state !== 'closed');
      const now = Date.now();
      const pref = preferencesRef.current;
      const effectiveProfileBps = pref.dataSaver ? qualityProfiles.economy.maxBitrate : pref.qualityMode === 'automatic'
        ? (pref.contentPreference === 'motion' && runtime.captureLevel !== 'economy' ? qualityProfiles.fluid.maxBitrate : qualityProfiles[runtime.captureLevel].maxBitrate)
        : getNominalVideoBitrate(pref.qualityMode);
      const outgoingCameraBps = runtime.deviceStream?.getVideoTracks().some((track) => track.readyState === 'live') ? 500_000 : 0;
      const outgoingAudioBps = (runtime.deviceStream?.getAudioTracks().some((track) => track.readyState === 'live') ? 96_000 : 0) + (runtime.audioAvailable ? 64_000 : 0);
      const requestedTotalMbps = estimateUploadTraffic(effectiveProfileBps + outgoingCameraBps, peersNow.length, undefined, outgoingAudioBps).totalMbps;
      const constrainedByBudget = peersNow.length > 0 && requestedTotalMbps > pref.uploadBudgetMbps;
      setBudgetExceeded(constrainedByBudget);
      if (constrainedByBudget && now - lastBudgetNoticeRef.current > 60_000) {
        lastBudgetNoticeRef.current = now;
        if (network.type === 'cellular' || pref.limitedConnection || pref.dataSaver || network.type === 'unknown') {
          notify(`${x.viewerJoined}. ${x.budgetExceeded}`);
        }
      }
      let sentDelta = 0;
      const allMetrics: ConnectionMetrics[] = [];
      for (const peer of peersNow) {
        try {
          const stats = await peer.pc.getStats();
          const namespaced = Array.from(stats.values()).map((item) => ({ ...item, id: `${peer.id}:${item.id}` }));
          const namespacedPrevious = peer.byteCounters;
          const measured = measureOutboundMediaDelta(namespaced as Array<{ id?: string; type?: string; kind?: string; mediaType?: string; bytesSent?: number }>, namespacedPrevious);
          sentDelta += measured.deltaBytes;
          peer.byteCounters = measured.next;
          const result = computeConnectionMetrics(stats.values() as Iterable<{ id?: string; type?: string; timestamp?: number; [key: string]: unknown }>, 'outbound', peer.baseline);
          peer.baseline = result.baseline;
          const elapsedPeer = Math.max(1, now - peer.lastStatsAt);
          peer.lastStatsAt = now;
          const peerMediaBps = measured.deltaBytes > 0 ? (measured.deltaBytes * 8 * 1_000) / elapsedPeer : null;
          peer.metrics = { ...result.metrics, bitrateBps: peerMediaBps };
          if (Array.from(stats.values()).some((item) => item.type === 'outbound-rtp' && Number.isFinite(item.bytesSent) && (item.kind === 'video' || item.kind === 'audio' || item.mediaType === 'video' || item.mediaType === 'audio'))) setHostDataMeasured(true);
          peer.state = peer.pc.connectionState;
          allMetrics.push(result.metrics);
          const profileCeilingBps = pref.dataSaver ? qualityProfiles.economy.maxBitrate : pref.qualityMode === 'automatic' ? effectiveProfileBps : getNominalVideoBitrate(pref.qualityMode);
          const allocation = allocatePeerBitrate({ budgetMbps: pref.uploadBudgetMbps, activeViewers: Math.max(1, peersNow.length), profileCeilingBps: profileCeilingBps + outgoingCameraBps, viewerPrefersEconomy: pref.dataSaver || peer.economy, audioPerViewerBps: outgoingAudioBps });
          setBudgetShortfall(allocation.budgetShortfall);
          if (now - peer.lastAdaptation >= 5_000) {
            const congested = (peer.metrics.packetLossPercent !== null && peer.metrics.packetLossPercent >= 5) || (peer.metrics.roundTripMs !== null && peer.metrics.roundTripMs >= 350);
            if (congested) { peer.congestionSince ??= now; peer.stableSince = null; }
            else if (peer.metrics.packetLossPercent !== null || peer.metrics.roundTripMs !== null) { peer.stableSince ??= now; peer.congestionSince = null; }
            const stableSeconds = peer.stableSince === null ? 0 : (now - peer.stableSince) / 1_000;
            const congestionSeconds = peer.congestionSince === null ? 0 : (now - peer.congestionSince) / 1_000;
            const adapted = getPeerBitrateCeiling(pref.dataSaver || peer.economy ? 'economy' : pref.qualityMode, peer.metrics, Math.min(peer.appliedBitrate, allocation.bitrateBps), congested ? congestionSeconds : stableSeconds);
            const target = Math.min(allocation.bitrateBps, adapted);
            const hasScreen = peer.transceivers.screen.sender.track?.readyState === 'live';
            const hasCamera = peer.transceivers.camera.sender.track?.readyState === 'live';
            const activeVideoCount = Math.max(1, Number(hasScreen) + Number(hasCamera));
            for (let senderIndex = 0; senderIndex < peer.senders.length; senderIndex += 1) {
              const sender = peer.senders[senderIndex];
              const params = sender.getParameters();
              if (!params.encodings?.length) params.encodings = [{}];
              const senderKind = peer.senderKinds[senderIndex];
              const cap = senderKind === 'microphone' || senderKind === 'screenAudio'
                ? 64_000
                : Math.floor(target / activeVideoCount);
              params.encodings[0].maxBitrate = cap;
              await sender.setParameters(params).catch(() => undefined);
            }
            peer.appliedBitrate = target;
            peer.lastAdaptation = now;
          }
        } catch { /* individual browser stats can be unsupported */ }
      }
      const elapsed = Math.max(1, now - runtime.lastStatsAt);
      runtime.lastStatsAt = now;
      runtime.sessionBytes += sentDelta;
      runtime.lastUploadMbps = (sentDelta * 8 * 1_000) / elapsed / 1_000_000;
      setHostBytes(runtime.sessionBytes);
      setCurrentUploadBps(runtime.lastUploadMbps * 1_000_000);
      setHostMetrics(allMetrics[0] ?? null);
      refreshPeerViews();

      if (preferencesRef.current.qualityMode === 'automatic' && !preferencesRef.current.dataSaver && runtime.peers.size > 0) {
        const nextLevel = chooseAutomaticCaptureLevel({ metrics: allMetrics, current: runtime.captureLevel, currentSince: runtime.captureLevelSince, now });
        if (nextLevel !== runtime.captureLevel && now - runtime.lastTrackConstraintAt > 20_000) {
          try {
            const captureTrack = runtime.stream.getVideoTracks()[0];
            if (captureTrack) {
              await captureTrack.applyConstraints(getCaptureLevelConstraints(nextLevel, pref.contentPreference === 'motion'));
              runtime.captureLevel = nextLevel;
              runtime.captureLevelSince = now;
              runtime.lastTrackConstraintAt = now;
            }
          } catch { notify(ui.qualityLimited); }
        }
      }

      const limit = pref.sessionLimitBytes;
      if (limit && limit > 0) {
        const thresholds = getConsumptionThresholds(limit);
        const reachedThisSample: number[] = [];
        let stopAtLimit = false;
        let reduceAtLimit = false;
        for (const threshold of thresholds) {
          if (runtime.sessionBytes >= threshold && !alertedThresholds.current.has(threshold)) {
            alertedThresholds.current.add(threshold);
            reachedThisSample.push(threshold);
            if (pref.alertPolicy === 'reduce' && threshold === thresholds[0]) {
              setPreference('dataSaver', true);
              reduceAtLimit = true;
            }
            if (pref.alertPolicy === 'stop' && threshold === limit) {
              stopAtLimit = true;
              break;
            }
          }
        }
        if (reachedThisSample.length) {
          const milestones = reachedThisSample.map((item) => `${Math.round((item / limit) * 100)}%`).join(' · ');
          const action = stopAtLimit ? x.limitReached : reduceAtLimit ? x.qualityReduced : '';
          notify(`${x.limitProgress}: ${milestones} · ${formatDataAmount(runtime.sessionBytes)}${action ? ` · ${action}` : ''}`);
          if (stopAtLimit) void endHost(true);
        }
      }
    };

    const heartbeat = async () => {
      if (!active || runtime.closed) return;
      try {
        await api<{ ok: boolean }>(`/api/screenshare/rooms/${runtime.roomId}/heartbeat`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': runtime.token },
          body: JSON.stringify({ role: 'host', audioAvailable: runtime.audioAvailable, qualityMode: preferencesRef.current.dataSaver ? 'economy' : preferencesRef.current.qualityMode, cameraOn, microphoneOn }),
        });
      } catch (error) {
        if (runtime.closed) return;
        if ((error as ApiError).code === 'room_ended') {
          setHostReconnectText(ui.roomExpired);
          void endHost(false);
        } else if ((error as ApiError).code === 'not_found') {
          void rejoinAfterHostTransfer(runtime);
        } else setHostReconnectText(ui.redisUnavailable);
      }
    };

    void poll();
    void heartbeat();
    const statsTimer = window.setInterval(() => { void sample(); }, 2_500);
    let hostBeats = 0;
    const heartbeatTimer = window.setInterval(() => {
      hostBeats += 1;
      if (serverEconomyRef.current && hostBeats % 2 === 1) return;
      void heartbeat();
    }, 20_000);
    return () => { active = false; if (pollTimer) window.clearTimeout(pollTimer); window.clearInterval(statsTimer); window.clearInterval(heartbeatTimer); };
  }, [attachRemoteTrack, bindChatChannel, cameraOn, endHost, locale, microphoneOn, network.type, participantName, phase, removeRemoteParticipant, room?.roomId, sendHostSignal, notify, rejoinAfterHostTransfer, setPreference, ui, x, callCopy]);

  useEffect(() => {
    const runtime = viewerRef.current;
    if (!runtime || phase !== 'watching') return;
    let active = true;
    const sample = async () => {
      if (!active || runtime.closed) return;
      try {
        const connections = [runtime.pc, ...Array.from(runtime.meshPeers.values(), (peer) => peer.pc)].filter((connection) => connection.connectionState !== 'closed');
        if (!connections.length) return;
        const connectionStats = await Promise.all(connections.map((connection) => connection.getStats()));
        const reports = connectionStats.flatMap((stats, index) =>
          Array.from(stats.values()).map((item) => ({ ...item, id: `${index}:${item.id}` })),
        );
        const stats = connectionStats[0];
        const measured = measureInboundMediaDelta(reports as Array<{ id?: string; type?: string; kind?: string; mediaType?: string; bytesReceived?: number }>, runtime.bytes);
        runtime.bytes = measured.next;
        runtime.sessionBytes += measured.deltaBytes;
        setViewerBytes(runtime.sessionBytes);
        if (reports.some((item) => item.type === 'inbound-rtp' && Number.isFinite(item.bytesReceived) && (item.kind === 'video' || item.kind === 'audio' || item.mediaType === 'video' || item.mediaType === 'audio'))) setViewerDataMeasured(true);
        const result = computeConnectionMetrics(stats.values() as Iterable<{ id?: string; type?: string; timestamp?: number; [key: string]: unknown }>, 'inbound', baselineRef.current);
        baselineRef.current = result.baseline;
        setViewerMetrics(result.metrics);
        const pref = preferencesRef.current;
        const outgoingConnections = [...(runtime.pc.connectionState === 'closed' ? [] : [{ senders: runtime.senders, kinds: runtime.senderKinds }]), ...Array.from(runtime.meshPeers.values(), (peer) => ({ senders: peer.senders, kinds: peer.senderKinds }))];
        const economy = viewerEconomy || pref.dataSaver;
        const screenProfile = economy ? qualityProfiles.economy.maxBitrate : pref.qualityMode === 'automatic' ? qualityProfiles.balanced.maxBitrate : getNominalVideoBitrate(pref.qualityMode);
        const cameraBps = runtime.localStream?.getVideoTracks().some((track) => track.readyState === 'live') ? 500_000 : 0;
        const audioBps = (runtime.localStream?.getAudioTracks().some((track) => track.readyState === 'live') ? 96_000 : 0) + (runtime.screenStream?.getAudioTracks().some((track) => track.readyState === 'live') ? 64_000 : 0);
        const allocation = allocatePeerBitrate({ budgetMbps: pref.uploadBudgetMbps, activeViewers: outgoingConnections.length, profileCeilingBps: screenProfile + cameraBps, viewerPrefersEconomy: economy, audioPerViewerBps: audioBps });
        setBudgetShortfall(allocation.budgetShortfall);
        if (Date.now() - runtime.lastAdaptation >= 5_000) {
          const hasCamera = runtime.localStream?.getVideoTracks().some((track) => track.readyState === 'live');
          const hasScreen = runtime.screenStream?.getVideoTracks().some((track) => track.readyState === 'live');
          const videoCount = Math.max(1, Number(hasCamera) + Number(hasScreen));
          for (const group of outgoingConnections) for (let index = 0; index < group.senders.length; index += 1) {
            const sender = group.senders[index];
            const params = sender.getParameters();
            if (!params.encodings?.length) params.encodings = [{}];
            const kind = group.kinds[index];
            params.encodings[0].maxBitrate = kind === 'microphone' || kind === 'screenAudio' ? 64_000 : Math.floor(allocation.bitrateBps / videoCount);
            await sender.setParameters(params).catch(() => undefined);
          }
          runtime.lastAdaptation = Date.now();
        }
      } catch { /* browsers may expose partial stats */ }
    };
    void sample();
    const timer = window.setInterval(() => { void sample(); }, 2_500);
    return () => { active = false; window.clearInterval(timer); };
  }, [phase, viewerEconomy]);

  useEffect(() => {
    const runtime = hostRef.current;
    if (!runtime) return;
    return () => { if (runtime.closed) return; runtime.stream.getTracks().forEach((track) => track.stop()); runtime.deviceStream?.getTracks().forEach((track) => track.stop()); runtime.peers.forEach((peer) => peer.pc.close()); };
  }, [room?.roomId]);

  useEffect(() => () => {
    const runtime = viewerRef.current;
    if (runtime) {
      runtime.closed = true;
      if (runtime.pollTimer) window.clearTimeout(runtime.pollTimer);
      if (runtime.heartbeatTimer) window.clearInterval(runtime.heartbeatTimer);
      if (runtime.recoveryTimer) window.clearTimeout(runtime.recoveryTimer);
      runtime.pc.close();
      runtime.meshPeers.forEach((peer) => peer.pc.close());
      runtime.localStream?.getTracks().forEach((track) => track.stop());
      runtime.screenStream?.getTracks().forEach((track) => track.stop());
    }
    localMediaRef.current?.getTracks().forEach((track) => track.stop());
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const runtime = host && !host.closed ? host : null;
    const stream = runtime?.stream ?? (viewer && screenSharerId === viewer.peerId ? viewer.screenStream : null);
    if (!stream) return;
    setContentHint(stream, preferences.contentPreference);
    const mode = preferences.dataSaver ? 'economy' : preferences.qualityMode;
    const track = stream.getVideoTracks()[0];
    if (!track) return;
    void track.applyConstraints(getInitialCaptureConstraints(mode, !preferences.dataSaver && preferences.contentPreference === 'motion')).then(() => {
      if (runtime) {
        runtime.captureLevel = preferences.dataSaver || mode === 'economy' ? 'economy' : mode === 'high' || mode === 'maximum' ? 'high' : 'balanced';
        runtime.captureLevelSince = Date.now();
        runtime.lastTrackConstraintAt = Date.now();
      }
    }).catch(() => notify(ui.qualityLimited));
  }, [notify, preferences.contentPreference, preferences.dataSaver, preferences.qualityMode, room?.roomId, screenSharerId, setContentHint, ui.qualityLimited, viewerPeerId]);

  const copyLink = useCallback(async () => {
    const shareRoomId = initialRoomId || rejoinRoomId;
    const link = room?.roomUrl ?? (shareRoomId && typeof window !== 'undefined' ? `${window.location.origin}/${locale}/share/${shareRoomId}` : '');
    if (!link) return;
    try { await navigator.clipboard.writeText(link); notify(ui.copied); trackEvent('result_copied', { tool: TOOL_ID.shareScreen, locale }); }
    catch { notify(ui.genericError); }
  }, [initialRoomId, locale, notify, rejoinRoomId, room, ui.copied, ui.genericError]);

  const requestViewerPreference = useCallback(async (economy: boolean) => {
    setViewerEconomy(economy);
    const runtime = viewerRef.current;
    if (!runtime) return;
    try { await sendViewerSignal(runtime, { type: 'quality-request', preference: economy ? 'economy' : 'automatic' }); }
    catch { notify(ui.genericError); }
  }, [notify, sendViewerSignal, ui.genericError]);

  const moderateViewer = useCallback(async (peerId: string, action: 'approve' | 'reject') => {
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const viewerOwnsRoom = Boolean(viewer && roomStatus?.hostPeerId === viewer.peerId);
    if (!host && !viewerOwnsRoom) return;
    const roomId = host?.roomId ?? viewer?.roomId;
    const token = host?.token ?? viewer?.token;
    if (!roomId || !token) return;
    try {
      await api(`/api/screenshare/rooms/${roomId}/peers`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': token },
        body: JSON.stringify({ peerId, action }),
      });
      setPendingPeers((current) => current.filter((peer) => peer.id !== peerId));
    } catch (error) { notify(humanError(error, ui, x)); }
  }, [notify, roomStatus?.hostPeerId, ui, x]);

  const getChatChannels = useCallback(() => {
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const channels = [
      ...(host ? Array.from(host.peers.values(), (peer) => peer.chatChannel) : []),
      ...(viewer ? [viewer.chatChannel, ...Array.from(viewer.meshPeers.values(), (peer) => peer.chatChannel)] : []),
    ];
    return channels.filter((channel): channel is RTCDataChannel => Boolean(channel && channel.readyState !== 'closed'));
  }, []);
  const getOpenChatChannels = useCallback(() => getChatChannels().filter((channel) => channel.readyState === 'open'), [getChatChannels]);

  const jumpChatToEnd = useCallback(() => {
    const list = chatListRef.current;
    if (!list) return;
    list.scrollTo({ top: list.scrollHeight, behavior: 'smooth' });
    chatAtEndRef.current = true;
    setChatAwayFromEnd(false);
  }, []);

  const onChatScroll = useCallback(() => {
    const list = chatListRef.current;
    if (!list) return;
    const distance = list.scrollHeight - list.scrollTop - list.clientHeight;
    chatAtEndRef.current = distance <= 48;
    setChatAwayFromEnd(distance > 48);
  }, []);

  // New messages follow the conversation only while the reader is already at the end.
  useEffect(() => {
    const list = chatListRef.current;
    if (!list || hostCallPanel !== 'chat') return;
    if (chatAtEndRef.current) list.scrollTop = list.scrollHeight;
  }, [chatMessages, hostCallPanel]);

  // Content can grow without a new message (images finish loading, a file card changes size), so keep the end in view too.
  useEffect(() => {
    const content = chatContentRef.current;
    const list = chatListRef.current;
    if (!content || !list || hostCallPanel !== 'chat' || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      if (chatAtEndRef.current) list.scrollTop = list.scrollHeight;
    });
    observer.observe(content);
    return () => observer.disconnect();
  }, [hostCallPanel]);

  const sendChat = useCallback(() => {
    const text = chatDraft.trim().slice(0, 1_000);
    if (!text) return;
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const peerId = host ? 'host' : viewer?.peerId;
    if (!peerId) return;
    const replyTo = replyTarget ? { id: replyTarget.id, displayName: replyTarget.peerId === peerId ? callCopy.you : replyTarget.displayName, text: (replyTarget.attachment?.name ?? replyTarget.text).slice(0, 140) } : undefined;
    const message: CallChatMessage = {
      id: crypto.randomUUID(),
      peerId,
      displayName: participantName.trim().slice(0, 32) || callCopy.you,
      text,
      createdAt: Date.now(),
      ...(replyTo ? { replyTo } : {}),
    };
    const encoded = JSON.stringify({ type: 'chat', ...message });
    // Text may be queued behind a file in flight, so the limit is higher than a lone message needs.
    for (const channel of getOpenChatChannels()) if (channel.bufferedAmount < 2_000_000) channel.send(encoded);
    chatMessageIdsRef.current.add(message.id);
    chatAtEndRef.current = true;
    setChatMessages((current) => trimChatMessages([...current, message]));
    setChatDraft('');
    setReplyTarget(null);
  }, [callCopy.you, chatDraft, getOpenChatChannels, participantName, replyTarget, trimChatMessages]);

  const sendChatFiles = useCallback(async (files: File[]) => {
    const peerId = hostRef.current ? 'host' : viewerRef.current?.peerId;
    if (!peerId) return;
    for (const file of files.slice(0, 10)) {
      if (file.size <= 0) continue;
      if (file.size > CHAT_FILE_MAX_BYTES) { notify(callCopy.chatFileTooLarge); continue; }
      const channels = getOpenChatChannels();
      if (!channels.length) { notify(callCopy.chatNobodyConnected); return; }
      const meta = buildFileMeta(file, { id: crypto.randomUUID(), peerId, displayName: participantName.trim().slice(0, 32) || callCopy.you, createdAt: Date.now() }, 'arquivo');
      const inline = isInlineImageType(meta.mime);
      const url = inline ? URL.createObjectURL(file) : undefined;
      if (url) objectUrlsRef.current.add(url);
      chatMessageIdsRef.current.add(meta.id);
      setChatMessages((current) => trimChatMessages([...current, {
        id: meta.id, peerId, displayName: meta.displayName, text: '', createdAt: meta.createdAt,
        attachment: { name: meta.name, mime: meta.mime, size: meta.size, kind: inline ? 'image' : 'file', status: 'sending', progress: 0, blob: file, url },
      }]));
      const sent = channels.map(() => 0);
      let shown = 0;
      const results = await Promise.allSettled(channels.map((channel, index) => queueChannelTask(channel, () => sendFileOverChannel(channel, file, meta, (bytes) => {
        sent[index] = bytes;
        const percent = (sent.reduce((total, value) => total + value, 0) / (meta.size * channels.length)) * 100;
        if (percent - shown >= 3) { shown = percent; patchAttachment(meta.id, { progress: percent }); }
      }))));
      const delivered = results.some((result) => result.status === 'fulfilled');
      patchAttachment(meta.id, { status: delivered ? 'ready' : 'failed', progress: delivered ? 100 : 0 });
      if (delivered) trackEvent('file_uploaded', { tool: TOOL_ID.shareScreen, locale, format: inline ? 'image' : 'file', method: 'chat' });
      else trackEvent('tool_error', { tool: TOOL_ID.shareScreen, locale, error_type: 'network_error' });
    }
  }, [callCopy.chatFileTooLarge, callCopy.chatNobodyConnected, callCopy.you, getOpenChatChannels, locale, notify, participantName, patchAttachment, trimChatMessages]);

  /** Large files wait for the sender's confirmation: they can freeze the receiver's device. */
  const queueChatFiles = useCallback((files: File[]) => {
    if (!files.length) return;
    const large = files.filter((file) => file.size > CHAT_FILE_LARGE_BYTES);
    if (large.length) { setLargeFiles({ files, size: Math.max(...large.map((file) => file.size)) }); return; }
    void sendChatFiles(files);
  }, [sendChatFiles]);

  const pickChatFiles = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    queueChatFiles(files);
  }, [queueChatFiles]);

  const pasteChatFiles = useCallback((event: ClipboardEvent<HTMLInputElement>) => {
    const files = Array.from(event.clipboardData.files);
    if (!files.length) return;
    event.preventDefault();
    queueChatFiles(files);
  }, [queueChatFiles]);

  const dropChatFiles = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    queueChatFiles(Array.from(event.dataTransfer.files));
  }, [queueChatFiles]);

  const copyChatMessage = useCallback(async (message: CallChatMessage) => {
    const text = message.attachment?.name ?? message.text;
    try { await navigator.clipboard.writeText(text); notify(ui.copied); }
    catch { notify(ui.genericError); }
  }, [notify, ui.copied, ui.genericError]);

  const downloadChatFile = useCallback((message: CallChatMessage) => {
    if (message.attachment?.blob) downloadBlob(message.attachment.blob, message.attachment.name);
  }, []);

  useEffect(() => {
    if (!photoPreview) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setPhotoPreview(null); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [photoPreview]);

  const leaveViewerCall = useCallback(async () => {
    joinAbortRef.current = true;
    resumeTriedRef.current = true;
    const runtime = viewerRef.current;
    if (runtime && roomStatus?.hostPeerId === runtime.peerId) {
      try {
        const result = await api<{ status: string }>(`/api/screenshare/rooms/${runtime.roomId}/handoff`, {
          method: 'POST', headers: { 'X-Screenshare-Host-Token': runtime.token }, body: '{}',
        });
        if (result.status === 'transferred') notify(callCopy.hostTransferred);
      } catch (error) {
        notify(humanError(error, ui, x));
        return;
      }
    }
    clearCallSession();
    await closeViewer(false);
    setPhase('idle');
    setViewerPeerId('');
    setRejoinRoomId('');
    setAdmissionState(null);
  }, [callCopy.hostTransferred, closeViewer, notify, roomStatus?.hostPeerId, ui, x]);

  const requestHostTransfer = useCallback(async (peerId: string, name: string) => {
    const host = hostRef.current;
    if (!host) return;
    try {
      const result = await api<{ ok: boolean; expiresAt: number }>(`/api/screenshare/rooms/${host.roomId}/transfer`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': host.token },
        body: JSON.stringify({ action: 'request', peerId }),
      });
      setPendingTransfer({ peerId, name, expiresAt: result.expiresAt });
    } catch (error) { notify(humanError(error, ui, x)); }
  }, [notify, ui, x]);

  const cancelHostTransfer = useCallback(async () => {
    const host = hostRef.current;
    setPendingTransfer(null);
    if (!host) return;
    await api(`/api/screenshare/rooms/${host.roomId}/transfer`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': host.token },
      body: JSON.stringify({ action: 'cancel' }),
    }).catch(() => undefined);
  }, []);

  /** The invited viewer answers. Accepting turns this connection into the room's host, with the same token. */
  const respondHostTransfer = useCallback(async (accept: boolean) => {
    const viewer = viewerRef.current;
    setIncomingTransfer(null);
    if (!viewer) return;
    try {
      const result = await api<{ status: string }>(`/api/screenshare/rooms/${viewer.roomId}/transfer/respond`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': viewer.token },
        body: JSON.stringify({ peerId: viewer.peerId, accept }),
      });
      if (result.status === 'expired') { notify(callCopy.transferExpired); return; }
      if (result.status !== 'transferred') return;
      const session: HostCallSession = {
        role: 'host', roomId: viewer.roomId, token: viewer.token, name: participantName.trim().slice(0, 32) || callCopy.you,
        access: roomStatus?.access ?? 'public', startedAt: Date.now(), cursor: viewer.cursor,
      };
      saveCallSession(session);
      // Keep the seat in the room: this same peer is now the host.
      await closeViewer(false, false);
      await resumeHost(session);
      notify(callCopy.transferAccepted);
    } catch (error) { notify(humanError(error, ui, x)); }
  }, [callCopy, closeViewer, notify, participantName, resumeHost, roomStatus?.access, ui, x]);

  // Requests expire on their own; clear them locally when the time runs out.
  useEffect(() => {
    if (pendingTransfer && clock >= pendingTransfer.expiresAt) { setPendingTransfer(null); notify(callCopy.transferExpired); }
    if (incomingTransfer && clock >= incomingTransfer.expiresAt) setIncomingTransfer(null);
  }, [callCopy.transferExpired, clock, incomingTransfer, notify, pendingTransfer]);

  const fullscreen = useCallback(() => {
    const element = document.getElementById('screenshare-call-root');
    if (!element) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void element.requestFullscreen?.();
  }, []);

  const connectedCount = peers.filter((peer) => peer.state === 'connected').length;
  const negotiatingCount = peers.filter((peer) => peer.state !== 'connected' && peer.state !== 'closed').length;
  const measuredUploadEstimate = hostDataMeasured ? getProjectedHourlyBytes(hostBytes, clock - (room?.startedAt ?? clock)) : null;
  const averagePerMinute = room && hostDataMeasured && clock - room.startedAt > 0 ? hostBytes / ((clock - room.startedAt) / 60_000) : null;
  const sessionLimitBytes = preferences.sessionLimitBytes ?? 0;
  const limitPercent = getConsumptionPercent(hostBytes, sessionLimitBytes || null);
  const effectiveCurrentProfileBps = preferences.dataSaver ? qualityProfiles.economy.maxBitrate : preferences.qualityMode === 'automatic' && hostRef.current
    ? (preferences.contentPreference === 'motion' && hostRef.current.captureLevel !== 'economy' ? qualityProfiles.fluid.maxBitrate : qualityProfiles[hostRef.current.captureLevel].maxBitrate)
    : getNominalVideoBitrate(preferences.qualityMode);
  const uploadEstimate = estimateUploadTraffic(
    effectiveCurrentProfileBps + (cameraOn ? 500_000 : 0),
    peers.length,
    undefined,
    (microphoneOn ? 96_000 : 0) + (capturedAudio ? 64_000 : 0),
  );
  const viewerRoomEstimate = estimateUploadTraffic(getNominalVideoBitrate(roomStatus?.qualityMode ?? 'automatic'), 1, undefined, roomStatus?.audioAvailable ? 128_000 : 0);
  const avgQuality = peers.map((peer) => peer.metrics).filter(Boolean).map((metrics) => classifyConnection(metrics!));
  const hostQuality = avgQuality.includes('unstable') ? 'unstable' : avgQuality.length && avgQuality.every((item) => item === 'excellent') ? 'excellent' : avgQuality.length ? 'stable' : 'unknown';
  const viewerQuality = viewerMetrics ? classifyConnection(viewerMetrics) : 'unknown';
  const qualityLabel = hostQuality === 'excellent' ? ui.excellent : hostQuality === 'unstable' ? ui.unstable : hostQuality === 'stable' ? ui.stable : ui.waiting;
  const viewerQualityLabel = viewerQuality === 'excellent' ? ui.excellent : viewerQuality === 'unstable' ? ui.unstable : viewerQuality === 'stable' ? ui.stable : ui.waiting;

  const qualityOptions: Array<[QualityMode, string]> = [
    ['automatic', ui.qualityAutomatic], ['economy', ui.qualityEconomy], ['balanced', ui.qualityBalanced], ['high', ui.qualityHigh], ['fluid', ui.qualityFluid], ['maximum', ui.qualityMaximum],
  ];
  const roomStateText = statusCopy(roomStatus?.state ?? '', ui);

  const renderPreferences = (isLive = false, dark = false) => {
    const tone = dark
      ? { section: 'border-ink-700', title: 'text-ink-400', label: 'text-ink-200', hint: 'text-ink-400', box: 'border-ink-700 bg-ink-950/60', check: 'accent-accent-500', checkText: 'text-ink-200', select: 'border-ink-700 bg-ink-950 text-white focus:border-accent-500 focus:ring-accent-500/30' }
      : { section: 'border-slate-200', title: 'text-slate-500', label: 'text-slate-800', hint: 'text-slate-500', box: 'border-slate-200 bg-white', check: 'accent-brand-600', checkText: 'text-slate-800', select: 'border-slate-300 bg-white text-slate-900 focus:border-brand-400 focus:ring-brand-500/30' };
    const control = `h-11 w-full min-w-0 rounded-lg border px-3 text-base focus:outline-none focus:ring-2 sm:text-sm ${tone.select}`;
    const field = (label: string, input: ReactNode) => (
      <label className={`block min-w-0 space-y-1.5 text-sm font-medium ${tone.label}`}><span>{label}</span>{input}</label>
    );
    const section = (title: string, children: ReactNode) => (
      <section className={`min-w-0 space-y-4 border-t pt-5 first:border-t-0 first:pt-0 ${tone.section}`}>
        <h4 className={`text-xs font-semibold uppercase tracking-wide ${tone.title}`}>{title}</h4>
        {children}
      </section>
    );
    const toggle = (checked: boolean, onChange: (value: boolean) => void, title: string, detail?: string) => (
      <label className={`flex min-w-0 cursor-pointer items-start gap-3 rounded-xl border p-3 ${tone.box}`}>
        <input type="checkbox" className={`mt-0.5 h-4 w-4 shrink-0 ${tone.check}`} checked={checked} onChange={(event) => onChange(event.target.checked)} />
        <span className={`min-w-0 text-sm ${tone.checkText}`}>
          <span className="block font-semibold">{title}</span>
          {detail ? <span className={`mt-0.5 block text-xs leading-5 ${tone.hint}`}>{detail}</span> : null}
        </span>
      </label>
    );
    return (
      <div className="min-w-0 space-y-6">
        {section(callCopy.prefSectionQuality, <>
          {field(ui.qualityLabel, <select className={`mt-1.5 ${control}`} value={preferences.qualityMode} onChange={(event) => void changeQuality(event.target.value as QualityMode)}>
            {qualityOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>)}
          {field(x.uploadBudget, <div className="mt-1.5 space-y-2">
            <select className={control} value={preferences.uploadBudgetPreset} onChange={(event) => {
              const preset = event.target.value as ShareScreenPreferences['uploadBudgetPreset'];
              setPreferences((current) => ({ ...current, uploadBudgetPreset: preset, uploadBudgetMbps: getUploadBudgetForPreset(preset) ?? current.uploadBudgetMbps }));
            }}>
              <option value="economy">{x.budgetEconomy}</option><option value="moderate">{x.budgetModerate}</option><option value="balanced">{x.budgetBalanced}</option><option value="performance">{x.budgetHigh}</option><option value="custom">{x.budgetCustom}</option>
            </select>
            {preferences.uploadBudgetPreset === 'custom' ? <input aria-label={x.uploadBudget} className={control} type="number" min="1" max="200" value={preferences.uploadBudgetMbps} onChange={(event) => setPreference('uploadBudgetMbps', Math.max(1, Math.min(200, Number(event.target.value) || 1)))} /> : null}
          </div>)}
        </>)}
        {section(callCopy.prefSectionLimits, <>
          {field(x.viewerLimit, <select className={`mt-1.5 ${control}`} value={preferences.viewerLimit} onChange={(event) => isLive ? void changeViewerLimit(Number(event.target.value)) : setPreference('viewerLimit', Number(event.target.value))}>
            {Array.from({ length: Math.min(viewerLimitFromConfig, 20) }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} / {viewerLimitFromConfig} {x.maximumViewers}</option>)}
          </select>)}
          {field(x.sessionDataLimit, <div className="mt-1.5 space-y-2">
            <select className={control} value={preferences.sessionLimitPreset} onChange={(event) => {
              const preset = event.target.value as ShareScreenPreferences['sessionLimitPreset'];
              setPreferences((current) => ({ ...current, sessionLimitPreset: preset, sessionLimitBytes: getSessionLimitForPreset(preset), sessionLimitCustomized: true }));
            }}>
              <option value="500mb">500 MB</option><option value="1gb">1 GB</option><option value="2gb">2 GB</option><option value="5gb">5 GB</option><option value="custom">{x.custom}</option><option value="unlimited">{x.unlimited}</option>
            </select>
            {preferences.sessionLimitPreset === 'custom' ? <input aria-label={x.sessionDataLimit} className={control} type="number" min="1" max="100000" placeholder="MB" value={preferences.sessionLimitBytes ? Math.round(preferences.sessionLimitBytes / 1_000_000) : ''} onChange={(event) => setPreferences((current) => ({ ...current, sessionLimitBytes: Math.max(1, Number(event.target.value) || 1) * 1_000_000, sessionLimitCustomized: true }))} /> : null}
          </div>)}
          {field(x.alertPolicy, <select className={`mt-1.5 ${control}`} value={preferences.alertPolicy} onChange={(event) => setPreference('alertPolicy', event.target.value as ShareScreenPreferences['alertPolicy'])}>
            <option value="warn">{x.warnOnly}</option><option value="reduce">{x.reduceQuality}</option><option value="stop">{x.stopAtLimit}</option>
          </select>)}
        </>)}
        {section(callCopy.prefSectionContent, <>
          {field(x.contentType, <select className={`mt-1.5 ${control}`} value={preferences.contentPreference} onChange={(event) => setPreference('contentPreference', event.target.value as ShareScreenPreferences['contentPreference'])}>
            <option value="automatic">{x.automatic}</option><option value="text">{x.textWork}</option><option value="motion">{x.videoGames}</option>
          </select>)}
          <p className={`text-xs leading-5 ${tone.hint}`}>{x.contentHintNote}</p>
        </>)}
        {section(callCopy.prefSectionData, <>
          {toggle(preferences.dataSaver, (value) => setPreference('dataSaver', value), x.dataSaver, ui.qualityEconomy)}
          {toggle(preferences.limitedConnection, (value) => setPreference('limitedConnection', value), x.limitedConnection)}
          {isLive && budgetShortfall ? <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm leading-5 text-amber-950">{x.budgetWarning}</p> : null}
          <p className={`text-xs leading-5 ${tone.hint}`}>{x.supportedCodecs}: {codecs.length ? codecs.join(', ') : '—'}. {ui.qualityLimited}</p>
        </>)}
      </div>
    );
  };

  const renderStats = (viewer = false, dark = false) => {
    const metrics = viewer ? viewerMetrics : hostMetrics;
    const rows: Array<[string, string]> = [
      [ui.connection, viewer ? viewerQualityLabel : qualityLabel],
      [ui.resolution, metrics?.width && metrics.height ? `${Math.round(metrics.width)} × ${Math.round(metrics.height)}` : '—'],
      [ui.frameRate, formatMetric(metrics?.framesPerSecond, ' FPS')],
      [ui.bitrate, formatMbps(metrics?.bitrateBps)],
      [ui.roundTrip, metrics?.roundTripMs == null ? '—' : `${Math.round(metrics.roundTripMs)} ms (RTT)`],
      [ui.packetLoss, formatMetric(metrics?.packetLossPercent, '%')],
      [ui.iceRoute, metrics?.connection === 'direct' ? ui.direct : metrics?.connection === 'relayed' ? ui.relayed : ui.unknownRoute],
      [ui.droppedFrames, metrics?.framesDropped == null ? '—' : String(metrics.framesDropped)],
    ];
    return <div className="grid min-w-0 grid-cols-2 gap-2">{rows.map(([label, value]) => <div key={label} className={`min-w-0 rounded-xl border p-3 ${dark ? 'border-slate-700 bg-slate-800/70' : 'border-slate-200 bg-white'}`}><p className={`text-[11px] leading-4 ${dark ? 'text-slate-400' : 'text-slate-500'}`}>{label}</p><p className={`mt-1 break-words text-sm font-semibold leading-5 ${dark ? 'text-slate-100' : 'text-slate-900'}`}>{value}</p></div>)}</div>;
  };

  const isHostCall = Boolean(room && hostRef.current && !hostRef.current.closed);
  const isViewerCall = Boolean((initialRoomId || rejoinRoomId) && viewerPeerId && ['waiting', 'connecting', 'watching'].includes(phase));
  const viewerIsRoomHost = Boolean(isViewerCall && roomStatus?.hostPeerId === viewerPeerId);
  const canManageRoom = isHostCall || viewerIsRoomHost;
  const inCall = isHostCall && phase === 'active' || isViewerCall;
  useEffect(() => {
    if (inCall) return;
    setWhiteboardOpen(false);
    setWhiteboardMounted(false);
  }, [inCall]);
  useEffect(() => {
    if (!inCall) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && stageExpanded) {
        setStageExpanded(false);
        return;
      }
      if (event.key === 'F12') {
        event.preventDefault();
        fullscreen();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreen, inCall, stageExpanded]);
  const selfId = isHostCall ? 'host' : viewerPeerId;
  selfIdRef.current = selfId;
  callSoundsRef.current = callSoundsOn;
  serverEconomyRef.current = serverEconomy;
  const submitKickVote = useCallback(async (action: 'start' | 'vote', payload: { targetPeerId?: string; voteId: string; choice?: 'yes' | 'no' }) => {
    const host = hostRef.current;
    const viewer = viewerRef.current;
    const token = isHostCall ? host?.token : viewer?.token;
    if (!token) return;
    setKickVoteActionPending(true);
    try {
      const role = isHostCall ? 'host' : 'viewer';
      const result = await api<{ status: string }>(`/api/screenshare/rooms/${host?.roomId ?? viewer?.roomId}/kick-vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', [role === 'host' ? 'X-Screenshare-Host-Token' : 'X-Screenshare-Viewer-Token']: token },
        body: JSON.stringify({ action, actorId: selfId, ...payload }),
      });
      if (result.status === 'passed') notify(callCopy.kickVotePassed);
      else if (result.status === 'rejected') notify(callCopy.kickVoteRejected);
      else if (result.status === 'expired') notify(callCopy.kickVoteExpired);
    } catch (error) {
      const code = (error as ApiError).code;
      notify(code === 'vote_active' ? callCopy.kickVoteActive
        : code === 'not_enough_voters' ? callCopy.kickVoteNeedsMore
          : code === 'already_voted' ? callCopy.kickVoteAlreadyVoted
            : humanError(error, ui, x));
    } finally {
      setKickVoteActionPending(false);
    }
  }, [callCopy.kickVoteActive, callCopy.kickVoteAlreadyVoted, callCopy.kickVoteExpired, callCopy.kickVoteNeedsMore, callCopy.kickVotePassed, callCopy.kickVoteRejected, isHostCall, notify, selfId, ui, x]);
  useEffect(() => {
    const previous = previousKickVoteRef.current;
    if (kickVote && previous?.id === kickVote.id && previous.status === 'active' && kickVote.status !== 'active') {
      notify(kickVote.status === 'passed' ? callCopy.kickVotePassed : kickVote.status === 'expired' ? callCopy.kickVoteExpired : callCopy.kickVoteRejected);
    }
    previousKickVoteRef.current = kickVote ? { id: kickVote.id, status: kickVote.status } : null;
  }, [callCopy.kickVoteExpired, callCopy.kickVotePassed, callCopy.kickVoteRejected, kickVote, notify]);
  useEffect(() => {
    if (inCall) joinSoundArmedAtRef.current = Date.now() + 4_000;
    else knownParticipantIdsRef.current = null;
  }, [inCall]);
  useEffect(() => {
    if (!inCall) return;
    const ids = new Set(participants.map((person) => person.id).filter((id) => id !== selfId));
    const previous = knownParticipantIdsRef.current;
    knownParticipantIdsRef.current = ids;
    if (!previous || Date.now() < joinSoundArmedAtRef.current || !callSoundsOn) return;
    if ([...ids].some((id) => !previous.has(id))) playJoinSound();
  }, [callSoundsOn, inCall, participants, selfId]);
  useEffect(() => {
    if (!inCall || typeof window.AudioContext !== 'function') {
      setSpeakingPeerIds((current) => current.size ? new Set() : current);
      return;
    }
    const context = new AudioContext();
    const sources = new Map<string, { trackId: string; source: MediaStreamAudioSourceNode; analyser: AnalyserNode; samples: Uint8Array; lastVoiceAt: number }>();
    let active = true;
    const sample = () => {
      if (!active) return;
      const desired = new Map<string, MediaStreamTrack>();
      if (microphoneOnRef.current) {
        const localTrack = localMediaRef.current?.getAudioTracks().find((track) => track.readyState === 'live');
        if (localTrack) desired.set(selfId, localTrack);
      }
      for (const person of participantsRef.current) {
        if (person.id === selfId || !person.microphoneOn) continue;
        const track = remoteMediaRef.current[person.id]?.microphone?.getAudioTracks().find((item) => item.readyState === 'live');
        if (track) desired.set(person.id, track);
      }
      for (const [peerId, entry] of sources) {
        if (desired.get(peerId)?.id === entry.trackId) continue;
        entry.source.disconnect();
        entry.analyser.disconnect();
        sources.delete(peerId);
      }
      for (const [peerId, track] of desired) {
        if (sources.has(peerId)) continue;
        try {
          const source = context.createMediaStreamSource(new MediaStream([track]));
          const analyser = context.createAnalyser();
          analyser.fftSize = 512;
          analyser.smoothingTimeConstant = 0.35;
          source.connect(analyser);
          sources.set(peerId, { trackId: track.id, source, analyser, samples: new Uint8Array(analyser.fftSize), lastVoiceAt: 0 });
        } catch { /* a browser may temporarily reject a remote audio track */ }
      }
      const now = Date.now();
      const speaking = new Set<string>();
      for (const [peerId, entry] of sources) {
        entry.analyser.getByteTimeDomainData(entry.samples);
        let sum = 0;
        for (const value of entry.samples) {
          const normalized = (value - 128) / 128;
          sum += normalized * normalized;
        }
        if (Math.sqrt(sum / entry.samples.length) > 0.025) entry.lastVoiceAt = now;
        if (now - entry.lastVoiceAt < 400) speaking.add(peerId);
      }
      setSpeakingPeerIds((current) => {
        if (current.size === speaking.size && [...current].every((id) => speaking.has(id))) return current;
        return speaking;
      });
      if (context.state === 'suspended') void context.resume().catch(() => undefined);
    };
    const timer = window.setInterval(sample, 120);
    sample();
    return () => {
      active = false;
      window.clearInterval(timer);
      for (const entry of sources.values()) {
        entry.source.disconnect();
        entry.analyser.disconnect();
      }
      void context.close().catch(() => undefined);
    };
  }, [inCall, selfId]);
  const sharedBy = participants.find((person) => person.id === screenSharerId)?.displayName ?? (screenSharerId === 'host' ? room?.hostName ?? roomStatus?.hostName : undefined);
  const shareRoomId = initialRoomId || rejoinRoomId;
  const inviteUrl = room?.roomUrl ?? (shareRoomId && typeof window !== 'undefined' ? `${window.location.origin}/${locale}/share/${shareRoomId}` : '');
  const sharedStream = screenSharerId === 'host'
    ? isHostCall ? hostRef.current?.stream : remoteMedia.host?.screen
    : screenSharerId === selfId
      ? viewerRef.current?.screenStream
      : screenSharerId ? remoteMedia[screenSharerId]?.screen : null;
  const sharedAudioAvailable = isHostCall ? room?.audioAvailable : roomStatus?.audioAvailable;
  const screenIsLive = Boolean(sharedStream?.getVideoTracks().some((track) => track.readyState === 'live'));
  const ownCameraStream = localMediaRef.current && cameraOn ? localMediaRef.current : null;
  const focusedPerson = participants.find((person) => person.id === focusedTileId) ?? participants.find((person) => person.id === selfId) ?? participants[0];
  const focusedCameraStream = focusedPerson?.cameraOn
    ? focusedPerson.id === selfId ? ownCameraStream : remoteMedia[focusedPerson.id]?.camera
    : null;
  const showingSharedScreen = focusedTileId === 'screen' && screenIsLive;
  const stageStream = showingSharedScreen ? sharedStream : focusedCameraStream;
  const stageHasLiveVideo = Boolean(stageStream?.getVideoTracks().some((track) => track.readyState === 'live'));
  // Explains the empty stage while our camera opens, or while a remote camera's first frame has not arrived yet.
  const stageLoadingLabel = !showingSharedScreen && !stageHasLiveVideo
    ? (focusedPerson?.id ?? selfId) === selfId ? (devicePending === 'camera' ? callCopy.cameraStarting : null) : focusedPerson?.cameraOn ? callCopy.videoConnecting : null
    : null;
  pipDisplayRef.current = focusedPerson
    ? focusedPerson.id === selfId ? callCopy.you : focusedPerson.displayName
    : participantName || callCopy.roomTitle;
  const remoteAudioEntries = participants.filter((person) => person.id !== selfId).flatMap((person) => {
    const media = remoteMedia[person.id];
    return [person.microphoneOn ? media?.microphone : null, screenSharerId === person.id && sharedAudioAvailable ? media?.screenAudio : null].filter((stream): stream is MediaStream => Boolean(stream)).map((stream, index) => ({ key: `${person.id}-${index}`, peerId: person.id, stream }));
  });
  const initials = (name: string) => Array.from(name.trim()).slice(0, 2).join('').toUpperCase() || '?';
  const callIdentity = (person: ParticipantView, size: 'small' | 'tile' = 'small') => {
    const speaking = speakingPeerIds.has(person.id);
    const isRoomHost = person.id === (roomStatus?.hostPeerId ?? 'host');
    const identitySize = size === 'tile' ? 'h-10 w-10 text-sm' : 'h-10 w-10 text-sm';
    const identityColor = person.id === selfId || isRoomHost ? 'bg-accent-500 text-ink-950' : 'bg-ink-700 text-white';
    return <span className={`relative inline-flex shrink-0 items-center justify-center rounded-full ${identitySize} ${identityColor} font-bold ${speaking ? 'ring-2 ring-emerald-400 ring-offset-2 ring-offset-ink-900' : ''}`} title={speaking ? `${person.displayName} · ${callCopy.speaking}` : person.displayName}>
      {initials(person.displayName)}
      {speaking ? <span aria-label={callCopy.speaking} className="absolute -bottom-0.5 -right-0.5 h-3 w-3 animate-pulse rounded-full border-2 border-ink-900 bg-emerald-400" /> : null}
    </span>;
  };
  const callButtonSize = 'h-11 w-11 sm:h-14 sm:w-14';
  const callMediaButton = (label: string, active: boolean, icon: ReactNode, onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void, danger = false, className = '', tone: 'brand' | 'neutral' = 'brand') => (
    <div className={`flex shrink-0 flex-col items-center gap-1 ${className}`}>
      <Button shape="circle" variant={danger ? 'callDanger' : active && tone === 'brand' ? 'callActive' : 'call'} aria-label={label} title={label} onClick={onClick} className={`${callButtonSize} shrink-0 p-0`}>
        {icon}
      </Button>
      <span className="hidden max-w-20 truncate text-[10px] text-ink-400 sm:block">{label}</span>
    </div>
  );

  useEffect(() => {
    if (!inCall) return;
    let lastSentAt = 0;
    const sendBackgroundHeartbeat = () => {
      const now = Date.now();
      if (now - lastSentAt < 5_000) return;
      lastSentAt = now;
      const host = hostRef.current;
      if (host && isHostCall) {
        void fetch(`/api/screenshare/rooms/${host.roomId}/heartbeat`, {
          method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Screenshare-Host-Token': host.token },
          body: JSON.stringify({ role: 'host', audioAvailable: host.audioAvailable, qualityMode: preferencesRef.current.dataSaver ? 'economy' : preferencesRef.current.qualityMode, cameraOn: cameraOnRef.current, microphoneOn: microphoneOnRef.current }),
        }).catch(() => undefined);
      }
      const viewer = viewerRef.current;
      if (viewer) {
        const info = getBrowserNetwork();
        void fetch(`/api/screenshare/rooms/${viewer.roomId}/heartbeat`, {
          method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-Screenshare-Viewer-Token': viewer.token },
          body: JSON.stringify({ role: 'viewer', peerId: viewer.peerId, state: viewerConnectionState(viewer), cameraOn: cameraOnRef.current, microphoneOn: microphoneOnRef.current, networkType: info.type, downlinkMbps: info.downlinkMbps, rttMs: info.rttMs }),
        }).catch(() => undefined);
      }
    };
    document.addEventListener('visibilitychange', sendBackgroundHeartbeat);
    window.addEventListener('focus', sendBackgroundHeartbeat);
    window.addEventListener('pageshow', sendBackgroundHeartbeat);
    sendBackgroundHeartbeat();
    return () => {
      document.removeEventListener('visibilitychange', sendBackgroundHeartbeat);
      window.removeEventListener('focus', sendBackgroundHeartbeat);
      window.removeEventListener('pageshow', sendBackgroundHeartbeat);
    };
  }, [inCall, isHostCall, room?.roomId, viewerPeerId]);

  useEffect(() => {
    if (!inCall) return;
    const canvas = pipCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || typeof canvas.captureStream !== 'function') return;
    const drawAvatar = () => {
      context.fillStyle = '#0a0a0a';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#f97316';
      context.beginPath();
      context.arc(76, 90, 38, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#ffffff';
      context.font = '600 23px system-ui, sans-serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(initials(pipDisplayRef.current), 76, 90);
      context.textAlign = 'left';
      context.font = '600 21px system-ui, sans-serif';
      context.fillText(callCopy.roomTitle, 142, 76, 155);
      context.fillStyle = '#cbd5e1';
      context.font = '14px system-ui, sans-serif';
      context.fillText(pipDisplayRef.current, 142, 104, 155);
      context.fillStyle = '#22c55e';
      context.beginPath();
      context.arc(150, 133, 4, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = '#cbd5e1';
      context.font = '12px system-ui, sans-serif';
      context.fillText(callCopy.connectingPeople, 161, 133, 140);
    };
    drawAvatar();
    const stream = canvas.captureStream(1);
    pipAvatarStreamRef.current = stream;
    setPipAvatarStream(stream);
    const timer = window.setInterval(drawAvatar, 1_000);
    return () => {
      window.clearInterval(timer);
      stream.getTracks().forEach((track) => track.stop());
      pipAvatarStreamRef.current = null;
      setPipAvatarStream(null);
    };
  }, [callCopy, inCall]);

  useEffect(() => {
    const video = pipVideoRef.current;
    if (!video) return;
    const hasLiveVideo = Boolean(stageStream?.getVideoTracks().some((track) => track.readyState === 'live'));
    const stream = hasLiveVideo ? stageStream : pipAvatarStream;
    video.srcObject = stream ?? null;
    if (stream) void video.play().catch(() => undefined);
  }, [inCall, pipAvatarStream, stageStream]);

  useEffect(() => {
    const video = pipVideoRef.current;
    if (!inCall || !video || typeof document === 'undefined') {
      setMiniCallSupported(false);
      setMiniCallActive(false);
      return;
    }
    setMiniCallSupported(Boolean(document.pictureInPictureEnabled && video.requestPictureInPicture));
    const onEnter = () => setMiniCallActive(true);
    const onLeave = () => setMiniCallActive(false);
    video.addEventListener('enterpictureinpicture', onEnter);
    video.addEventListener('leavepictureinpicture', onLeave);
    return () => {
      video.removeEventListener('enterpictureinpicture', onEnter);
      video.removeEventListener('leavepictureinpicture', onLeave);
    };
  }, [inCall]);

  const enterMiniCall = useCallback(async () => {
    const video = pipVideoRef.current;
    if (!video || !document.pictureInPictureEnabled || !video.requestPictureInPicture) return false;
    if (document.pictureInPictureElement === video) return true;
    if (pipRequestRef.current) return pipRequestRef.current;
    const request = (async () => {
      try {
        if (video.paused) await video.play();
        await video.requestPictureInPicture();
        return true;
      } catch {
        return false;
      } finally {
        pipRequestRef.current = null;
      }
    })();
    pipRequestRef.current = request;
    return request;
  }, []);

  useEffect(() => {
    if (!inCall || typeof navigator === 'undefined') return;
    const mediaSession = (navigator as Navigator & { mediaSession?: CallMediaSession }).mediaSession;
    if (!mediaSession) return;
    try { mediaSession.setCameraActive?.(cameraOn); } catch { /* browser may not expose camera state actions */ }
    try { mediaSession.setMicrophoneActive?.(microphoneOn); } catch { /* browser may not expose microphone state actions */ }
    const handlers: Array<[string, () => void]> = [
      ['enterpictureinpicture', () => {
        // Some mobile browsers dispatch this again while restoring the tab.
        // Only enter PiP when the page is actually in the background.
        if (document.visibilityState !== 'hidden') return;
        void enterMiniCall();
      }],
      ['togglecamera', () => { void toggleLocalDevice('camera'); }],
      ['togglemicrophone', () => { void toggleLocalDevice('microphone'); }],
      ['hangup', () => { if (isHostCall) void leaveHost(); else void leaveViewerCall(); }],
    ];
    for (const [action, handler] of handlers) {
      try { mediaSession.setActionHandler(action, handler); } catch { /* action is not supported by this browser */ }
    }
    return () => {
      for (const [action] of handlers) {
        try { mediaSession.setActionHandler(action, null); } catch { /* action is not supported by this browser */ }
      }
    };
  }, [cameraOn, enterMiniCall, inCall, isHostCall, leaveHost, leaveViewerCall, microphoneOn, toggleLocalDevice]);

  const openMiniCall = useCallback(async () => {
    const video = pipVideoRef.current;
    if (!video || !document.pictureInPictureEnabled || !video.requestPictureInPicture) {
      notify(callCopy.miniCallUnavailable);
      return;
    }
    try {
      if (document.pictureInPictureElement === video) await document.exitPictureInPicture();
      else if (!await enterMiniCall()) notify(callCopy.miniCallUnavailable);
    } catch {
      notify(callCopy.miniCallUnavailable);
    }
  }, [callCopy.miniCallUnavailable, enterMiniCall, notify]);

  useEffect(() => {
    if (!inCall) return;

    const currentState = window.history.state && typeof window.history.state === 'object' ? window.history.state : {};
    if (historyGuardCleanupTimerRef.current) {
      window.clearTimeout(historyGuardCleanupTimerRef.current);
      historyGuardCleanupTimerRef.current = null;
    }
    if (historyGuardRetireListenerRef.current) {
      window.removeEventListener('popstate', historyGuardRetireListenerRef.current, true);
      historyGuardRetireListenerRef.current = null;
    }
    const existingMarker = currentState[CALL_HISTORY_GUARD_KEY];
    const marker = typeof existingMarker === 'string' ? existingMarker : createRandomHex(8);
    const callUrl = window.location.href;
    let guardInstalled = typeof existingMarker === 'string';

    // Add a same-URL history entry so Back can be caught before Next unmounts
    // the call and stops its media tracks.
    if (!guardInstalled) {
      try {
        window.history.pushState({ ...currentState, [CALL_HISTORY_GUARD_KEY]: marker }, '', callUrl);
        guardInstalled = true;
      } catch {
        // Some embedded browsers block History API writes; the call still works.
      }
    }

    const onPopState = (event: PopStateEvent) => {
      const state = event.state as Record<string, unknown> | null;
      if (state?.[CALL_HISTORY_GUARD_KEY] === marker) {
        // This is the forward step that restores the guarded call entry.
        event.stopImmediatePropagation();
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      // Browsers that allow automatic PiP can show the call while restoring the
      // history entry. Other browsers keep the call open in this tab.
      void enterMiniCall();
      window.history.forward();
    };

    const tryMiniCallInBackground = () => {
      if (document.visibilityState === 'hidden') void enterMiniCall();
    };

    if (guardInstalled) window.addEventListener('popstate', onPopState, true);
    document.addEventListener('visibilitychange', tryMiniCallInBackground);
    window.addEventListener('pagehide', tryMiniCallInBackground);

    return () => {
      if (guardInstalled) window.removeEventListener('popstate', onPopState, true);
      document.removeEventListener('visibilitychange', tryMiniCallInBackground);
      window.removeEventListener('pagehide', tryMiniCallInBackground);
      if (!guardInstalled) return;

      // Keep Back from stopping on the duplicate URL entry after the call ends.
      // Deferring lets Strict Mode replay this effect without leaving a listener.
      historyGuardCleanupTimerRef.current = window.setTimeout(() => {
        historyGuardCleanupTimerRef.current = null;
        const state = window.history.state as Record<string, unknown> | null;
        if (state?.[CALL_HISTORY_GUARD_KEY] !== marker) return;
        const onGuardRemoval = (event: PopStateEvent) => {
          const poppedState = event.state as Record<string, unknown> | null;
          if (window.location.href === callUrl && poppedState?.[CALL_HISTORY_GUARD_KEY] !== marker) {
            event.stopImmediatePropagation();
            window.removeEventListener('popstate', onGuardRemoval, true);
            historyGuardRetireListenerRef.current = null;
            window.history.back();
          } else if (window.location.href !== callUrl && poppedState?.[CALL_HISTORY_GUARD_KEY] !== marker) {
            window.removeEventListener('popstate', onGuardRemoval, true);
            historyGuardRetireListenerRef.current = null;
          }
        };
        historyGuardRetireListenerRef.current = onGuardRemoval;
        window.addEventListener('popstate', onGuardRemoval, true);
      }, 0);
    };
  }, [enterMiniCall, inCall]);

  const previewMirror = shouldMirrorPreview(cameraFacing, mirrorSelf);
  const lightDevicePicker = (
    <details className="rounded-xl border border-slate-200 bg-white">
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-semibold text-slate-800"><Settings2 size={16} aria-hidden="true" />{callCopy.devices}</summary>
      <div className="border-t border-slate-200 p-3">
        <DevicePicker theme="light" copy={callCopy} cameras={cameraInputs} microphones={microphoneInputs} speakers={speakerOutputs} cameraId={cameraId} microphoneId={microphoneId} speakerId={speakerId} facing={cameraFacing} showFacing={touchDevice} outputSupported={outputSupported} mirror={mirrorSelf}
          onCamera={(id) => void switchLocalDevice('camera', { deviceId: id })} onMicrophone={(id) => void switchLocalDevice('microphone', { deviceId: id })} onSpeaker={setSpeakerId} onFacing={(facingMode) => void switchLocalDevice('camera', { deviceId: '', facingMode })} onMirror={setMirrorSelf} />
      </div>
    </details>
  );

  if (inCall) {
    const myPerson = participants.find((person) => person.id === selfId) ?? { id: selfId, displayName: participantName || callCopy.you, state: 'connected', cameraOn, microphoneOn };
    const connectedParticipants = participants.length || (isHostCall ? 1 : 0);
    const callStartedAt = room?.startedAt ?? roomStatus?.createdAt;
    const shareLabel = screenSharerId === selfId ? callCopy.stopScreen : callCopy.screenShare;
    const mirrorOwn = shouldMirrorPreview(cameraFacing, mirrorSelf);
    const stageIsOwnCamera = !showingSharedScreen && focusedPerson?.id === selfId;
    // Whatever is already big on the stage does not repeat in the thumbnails.
    const stagePersonId = showingSharedScreen ? null : focusedPerson?.id ?? null;
    const thumbPeople = participants.filter((person) => person.id !== stagePersonId);
    const thumbHasScreen = screenIsLive && !showingSharedScreen;
    const showThumbs = !whiteboardOpen && !stageExpanded && thumbPeople.length + (thumbHasScreen ? 1 : 0) > 0;
    const speakingOther = participants.find((person) => person.id !== selfId && person.id !== stagePersonId && speakingPeerIds.has(person.id));
    const thumbSize = desktopLayout ? 'aspect-video w-full' : 'h-[5.5rem] w-32';
    const screenThumb = (
      <button type="button" key="screen-thumb" onClick={() => setFocusedTileId('screen')} className={`relative shrink-0 overflow-hidden rounded-xl bg-ink-900 ring-2 ring-ink-700 transition hover:ring-accent-500 ${thumbSize}`}>
        <CallVideo stream={sharedStream} className="h-full w-full object-contain" />
        <span className="absolute inset-x-1.5 bottom-1.5 flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-xs"><MonitorUp size={12} className="shrink-0 text-accent-400" /><span className="truncate">{callCopy.screenTile}</span></span>
      </button>
    );
    const personThumb = (person: ParticipantView) => {
      const isSelf = person.id === selfId;
      const cameraStream = person.cameraOn ? isSelf ? ownCameraStream : remoteMedia[person.id]?.camera : null;
      const isHost = person.id === (roomStatus?.hostPeerId ?? 'host');
      const speaking = speakingPeerIds.has(person.id);
      const micOff = isSelf ? !microphoneOn : !person.microphoneOn;
      return <button type="button" aria-label={`${isSelf ? callCopy.you : person.displayName}${speaking ? ` · ${callCopy.speaking}` : ''}`} onClick={() => { setFocusedTileId(person.id); }} key={person.id} className={`relative shrink-0 overflow-hidden rounded-xl bg-ink-900 ring-2 transition hover:ring-accent-500 ${thumbSize} ${speaking ? 'ring-emerald-400' : 'ring-ink-700'}`}>
        {cameraStream ? <CallVideo stream={cameraStream} fit="cover" mirror={isSelf && mirrorOwn} className="h-full w-full object-cover" /> : <div className="absolute inset-0 flex items-center justify-center pb-6">{callIdentity(person, 'tile')}</div>}
        {!cameraStream && (isSelf ? devicePending === 'camera' : person.cameraOn) ? <span role="status" aria-label={isSelf ? callCopy.cameraStarting : callCopy.videoConnecting} className="absolute left-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-accent-300"><LoaderCircle size={12} className="animate-spin" /></span> : null}
        <span className="absolute inset-x-1.5 bottom-1.5 flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-xs"><span className="truncate">{isSelf ? callCopy.you : person.displayName}</span>{isHost ? <span className="shrink-0 rounded bg-accent-500 px-1 py-0.5 text-[9px] font-semibold text-ink-950">{callCopy.host}</span> : null}</span>
        {speaking ? <span className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-emerald-400"><Mic size={12} /></span> : micOff ? <span className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-rose-400"><MicOff size={12} /></span> : null}
      </button>;
    };
    const thumbs = <>{thumbHasScreen ? screenThumb : null}{thumbPeople.map(personThumb)}</>;
    const peopleLabel = connectedParticipants === 1 ? callCopy.person : callCopy.people;
    const panelTitle = hostCallPanel === 'chat' ? callCopy.chat : hostCallPanel === 'participants' ? `${callCopy.participants} (${connectedParticipants})` : hostCallPanel === 'settings' ? callCopy.options : ui.diagnostics;
    const callConnected = !hostReconnectText && (phase === 'watching' || phase === 'active');
    const callStatusLabel = hostReconnectText ? ui.reconnecting : callConnected ? callCopy.connected : ui.connecting;
    const durationLabel = callStartedAt ? formatDuration(callStartedAt, clock) : null;
    const markPlayBlocked = () => setCallPlayBlocked(true);
    return (
      <div id="screenshare-call-root" className="fixed inset-0 !mt-0 z-[100] flex w-full flex-col overflow-hidden bg-ink-950 text-white" role="application" aria-label={callCopy.roomTitle} onPointerMove={stageExpanded ? revealStageControls : undefined} onFocusCapture={stageExpanded ? revealStageControls : undefined} onClick={stageExpanded ? revealStageControls : undefined}>
        <header className={`flex min-h-14 items-center justify-between gap-2 px-3 pt-[env(safe-area-inset-top)] transition-opacity duration-300 sm:px-5 ${stageExpanded ? `absolute inset-x-0 top-0 z-30 bg-gradient-to-b from-black/80 via-black/35 to-transparent ${stageControlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0'}` : 'shrink-0'}`}>
          <div className="flex min-w-0 items-center gap-3">
            <span aria-hidden="true" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500 text-ink-950"><MonitorUp size={18} /></span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-5 tracking-tight">{callCopy.roomTitle}</p>
              <p className="flex items-center gap-1.5 text-xs leading-4 text-ink-400" role="status">
                <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${callConnected ? 'bg-emerald-400' : 'animate-pulse bg-accent-400'}`} />
                <span className="truncate">{callStatusLabel}</span>
                {durationLabel ? <span className="shrink-0 font-mono tabular-nums text-ink-300">{durationLabel}</span> : null}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {touchDevice && cameraOn ? <Button shape="circle" variant="call" aria-label={callCopy.switchCamera} title={callCopy.switchCamera} onClick={flipCamera} className="h-10 w-10 p-0">{devicePending === 'camera' ? <LoaderCircle size={18} className="animate-spin" /> : <SwitchCamera size={18} />}</Button> : null}
            {torchSupported ? <Button shape="circle" variant={torchOn ? 'callActive' : 'call'} aria-label={callCopy.flash} title={callCopy.flash} onClick={() => void toggleTorch()} className="h-10 w-10 p-0">{torchOn ? <Flashlight size={18} /> : <FlashlightOff size={18} />}</Button> : null}
            {miniCallSupported ? <Button shape="circle" variant={miniCallActive ? 'callActive' : 'call'} aria-label={callCopy.miniCall} title={callCopy.miniCall} onClick={() => void openMiniCall()} className="h-10 w-10 p-0"><PictureInPicture2 size={18} /></Button> : null}
            <Button shape="circle" variant={hostCallPanel === 'participants' ? 'callActive' : 'call'} aria-label={callCopy.participants} title={callCopy.participants} onClick={() => setHostCallPanel((current) => current === 'participants' ? null : 'participants')} className="relative h-10 w-10 p-0"><UsersRound size={18} /><span title={`${connectedParticipants} ${peopleLabel}`} className={`absolute -right-0.5 -top-0.5 min-w-4 rounded-full px-1 text-[10px] font-bold leading-4 ${pendingPeers.length ? 'bg-accent-500 text-ink-950' : 'bg-ink-600 text-white'}`}>{pendingPeers.length || connectedParticipants}</span></Button>
          </div>
        </header>

        {kickVote?.status === 'active' ? <section role="status" aria-live="polite" className="fixed bottom-[calc(6.5rem+env(safe-area-inset-bottom))] left-1/2 z-[130] w-[calc(100%-1rem)] max-w-md -translate-x-1/2 rounded-2xl border border-ink-600 bg-ink-900/95 p-3 text-white shadow-2xl backdrop-blur sm:p-4">
          <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="truncate text-sm font-semibold">{callCopy.kickVoteTitle}: {kickVote.targetName}</h2><p className="mt-1 text-xs leading-5 text-ink-300">{callCopy.kickVoteDetails} · {Math.max(0, Math.ceil((kickVote.expiresAt - clock) / 1000))}s</p></div><span className="shrink-0 rounded-full bg-ink-800 px-2.5 py-1 text-xs tabular-nums text-ink-200">{callCopy.kickVoteYes} {kickVote.yesWeight} · {callCopy.kickVoteNo} {kickVote.noWeight} / {kickVote.totalWeight}</span></div>
          {selfId === kickVote.targetPeerId ? <p className="mt-3 rounded-xl bg-ink-800 px-3 py-2 text-sm text-ink-200">{callCopy.kickVoteTargetMessage}</p>
            : kickVote.ownVote ? <p className="mt-3 text-sm text-ink-200">{callCopy.kickVoteWaiting}</p>
              : kickVote.canVote ? <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" disabled={kickVoteActionPending} onClick={() => void submitKickVote('vote', { voteId: kickVote.id, choice: 'yes' })} className="min-h-11 rounded-xl bg-rose-700 px-3 text-sm font-semibold text-white transition hover:bg-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 disabled:opacity-50">{callCopy.kickVoteYes}</button><button type="button" disabled={kickVoteActionPending} onClick={() => void submitKickVote('vote', { voteId: kickVote.id, choice: 'no' })} className="min-h-11 rounded-xl bg-ink-700 px-3 text-sm font-semibold text-white transition hover:bg-ink-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 disabled:opacity-50">{callCopy.kickVoteNo}</button></div>
                : <p className="mt-3 text-sm text-ink-300">{callCopy.kickVoteNotEligible}</p>}
        </section> : null}
        <div className={`relative flex min-h-0 flex-1 gap-3 ${stageExpanded ? 'px-0 pb-0' : 'px-2 pb-2 sm:px-4 sm:pb-3'}`}>
          <main className={`flex min-h-0 min-w-0 flex-1 flex-col ${stageExpanded ? 'absolute inset-0 gap-0' : 'gap-2'}`}>
            <section id="screenshare-call-stage" onClick={revealStageControls} onPointerMove={stageExpanded ? revealStageControls : undefined} className={`group relative min-h-0 min-w-0 flex-1 overflow-hidden bg-black ${stageExpanded ? 'absolute inset-0 rounded-none ring-0' : 'rounded-2xl ring-1 ring-inset ring-white/10'}`}>
              {!whiteboardOpen ? <>
              {stageStream?.getVideoTracks().some((track) => track.readyState === 'live')
                ? <CallVideo stream={stageStream} fit={showingSharedScreen ? 'contain' : 'cover'} mirror={stageIsOwnCamera && mirrorOwn} className={`h-full w-full ${showingSharedScreen ? 'object-contain' : 'object-cover md:object-contain'}`} onPlayBlocked={markPlayBlocked} />
                : focusedPerson
                  ? <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink-950">
                    <span className={`relative inline-flex h-24 w-24 items-center justify-center rounded-full text-3xl font-semibold ${focusedPerson.id === selfId || focusedPerson.id === (roomStatus?.hostPeerId ?? 'host') ? 'bg-accent-500 text-ink-950' : 'bg-ink-700 text-white'} ${speakingPeerIds.has(focusedPerson.id) ? 'ring-2 ring-emerald-400 ring-offset-4 ring-offset-ink-950' : ''}`}>{initials(focusedPerson.displayName)}{speakingPeerIds.has(focusedPerson.id) ? <span aria-label={callCopy.speaking} className="absolute -bottom-0.5 -right-0.5 h-4 w-4 animate-pulse rounded-full border-2 border-ink-950 bg-emerald-400" /> : null}</span>
                    <span className="max-w-[80%] truncate text-lg font-medium text-white">{focusedPerson.id === selfId ? callCopy.you : focusedPerson.displayName}</span>
                    {speakingPeerIds.has(focusedPerson.id) ? <span className="text-xs font-medium text-emerald-300">{callCopy.speaking}</span> : null}
                    {stageLoadingLabel ? <span role="status" className="inline-flex items-center gap-2 text-xs font-medium text-accent-300"><LoaderCircle size={14} className="animate-spin" />{stageLoadingLabel}</span> : null}
                  </div>
                  : <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center"><span className="h-7 w-7 animate-spin rounded-full border-2 border-ink-600 border-t-accent-500" /><p className="max-w-sm px-5 text-sm text-ink-300">{hostReconnectText || stageLoadingLabel || callCopy.connectingPeople}</p></div>}
              {phase === 'waiting' && admissionState === 'pending' ? <div role="status" className="absolute bottom-3 left-1/2 max-w-[calc(100%-1.5rem)] -translate-x-1/2 rounded-xl bg-black/85 px-4 py-3 text-center text-sm text-white shadow-lg">{callCopy.waitingApproval}</div> : null}
              {showingSharedScreen ? <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur">{isHostCall ? qualityLabel : viewerQualityLabel}</span> : null}
              {showingSharedScreen && capturePaused ? <div role="status" className="absolute left-3 top-12 max-w-[70%] rounded-xl bg-amber-950/90 px-3 py-2 text-xs leading-5 text-amber-100">{callCopy.screenPaused}</div> : null}
              {showingSharedScreen
                ? <div className="absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs text-white backdrop-blur"><MonitorUp size={14} className="shrink-0 text-accent-400" /><span className="truncate">{sharedBy ?? focusedPerson?.displayName ?? myPerson.displayName} · {callCopy.screenShare}</span></div>
                : focusedPerson ? <div className="absolute bottom-3 left-3 flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-sm text-white backdrop-blur"><span className="truncate">{focusedPerson.id === selfId ? callCopy.you : focusedPerson.displayName}</span>{focusedPerson.id === (roomStatus?.hostPeerId ?? 'host') ? <span className="shrink-0 rounded-full bg-accent-500 px-1.5 py-0.5 text-[10px] font-semibold text-ink-950">{callCopy.host}</span> : null}{speakingPeerIds.has(focusedPerson.id) ? <Mic size={14} className="shrink-0 animate-pulse text-emerald-400" /> : (focusedPerson.id === selfId ? microphoneOn : focusedPerson.microphoneOn) ? <Mic size={14} className="shrink-0" /> : <MicOff size={14} className="shrink-0 text-rose-400" />}</div> : null}
              {speakingOther ? <button type="button" title={callCopy.speakingNow} onClick={(event) => { event.stopPropagation(); setFocusedTileId(speakingOther.id); }} className="absolute right-3 top-3 flex max-w-[60%] items-center gap-2 rounded-full bg-black/70 py-1 pl-1 pr-3 text-xs text-white backdrop-blur transition hover:bg-black/85">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-500 text-[10px] font-bold text-ink-950">{initials(speakingOther.displayName)}</span>
                <span className="truncate">{speakingOther.displayName}</span><Mic size={13} className="shrink-0 animate-pulse text-emerald-400" />
              </button> : null}
              {participants.length > 1 || screenIsLive ? <button type="button" aria-label={stageExpanded ? callCopy.collapseStage : callCopy.expandStage} title={stageExpanded ? callCopy.collapseStage : callCopy.expandStage} onClick={(event) => { event.stopPropagation(); setStageExpanded((value) => !value); revealStageControls(); }} className={`absolute bottom-3 right-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur transition hover:bg-accent-500 hover:text-ink-950 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 ${stageControlsVisible ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>{stageExpanded ? <Shrink size={18} /> : <Expand size={18} />}</button> : null}
              {callPlayBlocked ? <button type="button" onClick={() => { setSpeakerMuted(false); setPlayAudioSignal((value) => value + 1); setCallPlayBlocked(false); }} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-ink-950 shadow-lg">{ui.playWithSound}</button> : null}
              </> : null}
              {whiteboardMounted ? <Whiteboard open={whiteboardOpen} locale={locale} selfId={selfId} selfName={participantName.trim().slice(0, 32) || callCopy.you} participants={participants.map((person) => ({ id: person.id, displayName: person.displayName }))} getChannels={getChatChannels} messageHandlerRef={whiteboardMessageHandlerRef} notify={notify} /> : null}
            </section>

            {showThumbs && !desktopLayout ? <div className="-mx-1 shrink-0 overflow-x-auto overscroll-x-contain px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <div className="mx-auto flex w-max gap-2">{thumbs}</div>
            </div> : null}
          </main>

          {showThumbs && desktopLayout ? <div className="-my-1 flex w-48 shrink-0 flex-col gap-2 overflow-y-auto overscroll-contain px-1 py-1 [scrollbar-width:none] lg:w-60 [&::-webkit-scrollbar]:hidden">{thumbs}</div> : null}

          {hostCallPanel ? <CallSheet title={panelTitle} closeLabel={callCopy.closePanel} dragHint={callCopy.dragToClose} onClose={() => { setHostCallPanel(null); setParticipantAudioMenu(null); }} fill={hostCallPanel === 'chat'} width={chatWidth} onResize={hostCallPanel === 'chat' ? setChatWidth : undefined} resizeLabel={callCopy.resizeChat}>
            {hostCallPanel === 'chat' ? <div className="flex min-h-0 flex-1 flex-col gap-3">
              <div className="relative flex min-h-0 flex-1 flex-col">
                <div ref={chatListRef} onScroll={onChatScroll} className="min-h-0 flex-1 space-y-2.5 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-live="polite" aria-relevant="additions text" onDragOver={(event) => event.preventDefault()} onDrop={dropChatFiles}>
                  <div ref={chatContentRef} className="space-y-2.5">
                    {chatMessages.length ? chatMessages.map((message) => <ChatMessage key={message.id} message={message} mine={message.peerId === selfId} copy={callCopy} onPreview={setPhotoPreview} onDownload={downloadChatFile} onOpenMenu={(target, x, y) => setChatMenu({ message: target, x, y })} replyLabel={callCopy.replyingTo} canSaveToDisk={supportsDiskSave()} onSaveToDisk={(target) => void saveIncomingToDisk(target)} />) : <p className="py-8 text-center text-sm text-ink-400">{callCopy.chatEmpty}</p>}
                  </div>
                </div>
                {chatAwayFromEnd ? <button type="button" onClick={jumpChatToEnd} className="absolute bottom-2 left-1/2 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-accent-500 px-3.5 text-xs font-semibold text-ink-950 shadow-lg transition hover:bg-accent-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-300"><ChevronDown size={15} aria-hidden="true" />{callCopy.jumpToLatest}</button> : null}
              </div>
              {largeFiles ? <div role="alertdialog" aria-label={callCopy.chatLargeTitle} className="rounded-xl border border-accent-500/40 bg-accent-500/10 p-3 text-sm text-ink-200">
                <p className="font-semibold text-white">{callCopy.chatLargeTitle}</p>
                <p className="mt-1 text-xs leading-5">{callCopy.chatLargeSenderBody.replace('{size}', formatBytes(largeFiles.size))}</p>
                <div className="mt-3 flex gap-2">
                  <button type="button" onClick={() => { const files = largeFiles.files; setLargeFiles(null); void sendChatFiles(files); }} className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-accent-500 text-xs font-semibold text-ink-950 transition hover:bg-accent-400">{callCopy.chatLargeSend}</button>
                  <button type="button" onClick={() => setLargeFiles(null)} className="inline-flex h-9 flex-1 items-center justify-center rounded-lg bg-ink-700 text-xs font-semibold text-white transition hover:bg-ink-600">{callCopy.chatLargeCancel}</button>
                </div>
              </div> : null}
              {replyTarget ? <div className="flex items-center gap-2 rounded-xl border border-ink-700 bg-ink-800 py-2 pl-3 pr-1.5 text-xs text-ink-300">
                <span className="min-w-0 flex-1 truncate"><span className="font-semibold text-accent-300">{callCopy.replyingTo} {replyTarget.peerId === selfId ? callCopy.you : replyTarget.displayName}</span>: {replyTarget.attachment?.name ?? replyTarget.text}</span>
                <button type="button" onClick={() => setReplyTarget(null)} aria-label={callCopy.cancelReply} title={callCopy.cancelReply} className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-400 transition hover:bg-ink-700 hover:text-white"><X size={15} /></button>
              </div> : null}
              <form className="flex items-center gap-1.5" onSubmit={(event) => { event.preventDefault(); sendChat(); }}>
                {/* One attach button: images are previewed as photos, everything else is sent as a file. */}
                <input ref={fileInputRef} type="file" multiple className="hidden" onChange={pickChatFiles} tabIndex={-1} aria-hidden="true" />
                <Button variant="call" aria-label={callCopy.attachFile} title={callCopy.attachFile} onClick={() => fileInputRef.current?.click()} shape="icon" className="h-11 w-11 shrink-0"><Paperclip size={19} /></Button>
                <input value={chatDraft} onChange={(event) => setChatDraft(event.target.value)} onPaste={pasteChatFiles} maxLength={1_000} aria-label={callCopy.chatPlaceholder} placeholder={callCopy.chatPlaceholder} enterKeyHint="send" className="h-11 min-w-0 flex-1 rounded-xl border border-ink-700 bg-ink-950 px-3 text-base text-white placeholder:text-ink-500 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 sm:text-sm" />
                <Button type="submit" variant="callActive" aria-label={callCopy.sendMessage} disabled={!chatDraft.trim()} shape="icon" className="h-11 w-11 shrink-0"><Send size={17} /></Button>
              </form>
            </div> : hostCallPanel === 'participants' ? <div className="space-y-2">
              {isHostCall && pendingTransfer ? <div role="status" className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-accent-500/40 bg-accent-500/10 p-3 text-sm text-ink-200"><span className="min-w-0 truncate">{callCopy.transferWaiting} · {Math.max(0, Math.ceil((pendingTransfer.expiresAt - clock) / 1000))}s</span><button type="button" onClick={() => void cancelHostTransfer()} className="shrink-0 rounded-lg bg-ink-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-600">{callCopy.transferCancel}</button></div> : null}
              {canManageRoom ? <div className="mb-4 rounded-xl border border-ink-700 p-3"><p className="text-xs text-ink-400">{callCopy.roomPrivacy}</p><p className="mt-1 text-sm font-medium">{room?.access === 'private' || roomStatus?.access === 'private' ? callCopy.privateRoom : callCopy.publicRoom}</p><div className="mt-2 flex gap-2"><input aria-label={callCopy.copyInvite} readOnly value={inviteUrl} className="min-w-0 flex-1 rounded-lg border border-ink-700 bg-ink-950 px-2 text-xs text-ink-300" onFocus={(event) => event.currentTarget.select()} /><button type="button" onClick={() => void copyLink()} aria-label={callCopy.copyInvite} className="rounded-lg bg-ink-800 px-2 text-white hover:bg-ink-700"><Copy size={15} /></button></div></div> : null}
              {pendingPeers.length ? <div className="mb-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-400">{callCopy.pendingRequests}</p>{pendingPeers.map((peer) => <div key={peer.id} className="mb-2 rounded-xl bg-ink-800 p-3"><p className="truncate text-sm font-medium">{peer.displayName}</p><p className="mb-3 mt-1 text-xs text-ink-400">{callCopy.approvalRequest}</p><div className="flex gap-2"><Button variant="callActive" className="h-8 flex-1 px-2 text-xs" onClick={() => void moderateViewer(peer.id, 'approve')}>{callCopy.approve}</Button><Button variant="call" className="h-8 px-2 text-xs" onClick={() => void moderateViewer(peer.id, 'reject')}>{callCopy.reject}</Button></div></div>)}</div> : null}
              {participants.map((person) => {
                const isSelf = person.id === selfId;
                const volume = participantVolumes[person.id] ?? 1;
                const isMutedForMe = mutedParticipantIds.has(person.id);
                const audioOptionsOpen = participantAudioMenu === person.id;
                return <div key={person.id} className="rounded-xl bg-ink-800 px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                    {callIdentity(person)}
                    <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{isSelf ? callCopy.you : person.displayName}</p><p className={`text-xs ${speakingPeerIds.has(person.id) ? 'font-medium text-emerald-300' : 'text-ink-400'}`}>{speakingPeerIds.has(person.id) ? callCopy.speaking : person.id === (roomStatus?.hostPeerId ?? 'host') ? callCopy.host : person.state === 'connected' ? ui.stable : ui.connecting}</p></div>
                    {speakingPeerIds.has(person.id) ? <Mic size={15} className="animate-pulse text-emerald-300" /> : person.microphoneOn ? <Mic size={15} className="text-ink-300" /> : <MicOff size={15} className="text-ink-500" />}
                    {!isSelf ? <button type="button" aria-label={`${callCopy.participantAudioSettings}: ${person.displayName}`} aria-controls={`participant-audio-${person.id}`} aria-expanded={audioOptionsOpen} title={callCopy.participantAudioSettings} onClick={() => setParticipantAudioMenu((current) => current === person.id ? null : person.id)} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-300 transition hover:bg-ink-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"><MoreHorizontal size={19} /></button> : null}
                    {isHostCall && !isSelf ? <button type="button" onClick={() => void requestHostTransfer(person.id, person.displayName)} disabled={Boolean(pendingTransfer)} className="shrink-0 rounded-lg bg-ink-700 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-ink-600 disabled:cursor-not-allowed disabled:text-ink-500">{callCopy.transferHost}</button> : null}{canManageRoom && !isSelf ? <button type="button" onClick={() => void submitKickVote('start', { targetPeerId: person.id, voteId: createRandomHex(16) })} disabled={kickVote?.status === 'active' || kickVoteActionPending} className="shrink-0 rounded-lg bg-rose-900/80 px-2.5 py-1.5 text-xs font-semibold text-rose-100 transition hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-50">{callCopy.startKickVote}</button> : null}
                  </div>
                  {!isSelf && audioOptionsOpen ? <div id={`participant-audio-${person.id}`} role="group" aria-label={`${callCopy.participantAudioSettings}: ${person.displayName}`} className="mt-3 space-y-3 rounded-lg border border-ink-700 bg-ink-900 p-3">
                    <label className="block text-xs text-ink-300">{callCopy.participantVolume}<span className="float-right tabular-nums text-ink-400">{Math.round(volume * 100)}%</span><input aria-label={`${callCopy.participantVolume}: ${person.displayName}`} type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setParticipantVolumes((current) => ({ ...current, [person.id]: Number(event.target.value) }))} className="mt-2 w-full accent-accent-500" /></label>
                    <button type="button" onClick={() => setMutedParticipantIds((current) => { const next = new Set(current); if (next.has(person.id)) next.delete(person.id); else next.add(person.id); return next; })} className="inline-flex min-h-10 w-full items-center gap-2 rounded-lg bg-ink-800 px-3 text-left text-sm font-medium text-white transition hover:bg-ink-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400">{isMutedForMe ? <Volume2 size={16} /> : <VolumeX size={16} />}{isMutedForMe ? callCopy.unmuteParticipant : callCopy.muteParticipant}</button>
                  </div> : null}
                </div>;
              })}
              {participants.length <= 1 ? <p className="px-2 py-3 text-sm text-ink-400">{callCopy.waitingForPeople}</p> : null}
            </div> : hostCallPanel === 'stats' ? <div className="space-y-4">
              {isHostCall ? <section className="rounded-2xl border border-ink-700 bg-ink-900 p-3">
                <div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-white">{callCopy.roomTitle}</h3><span className="rounded-full bg-ink-800 px-2.5 py-1 text-xs text-ink-300">{connectedCount} / {peers.length} {callCopy.participants.toLocaleLowerCase()}</span></div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="min-w-0 rounded-xl bg-ink-800 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.currentRate}</p><p className="mt-1 break-words text-sm font-semibold text-white">{hostDataMeasured ? formatMbps(currentUploadBps) : ui.notMeasured}</p></div>
                  <div className="min-w-0 rounded-xl bg-ink-800 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.dataSent}</p><p className="mt-1 break-words text-sm font-semibold text-white">{hostDataMeasured ? formatDataAmount(hostBytes) : ui.notMeasured}</p></div>
                  <div className="min-w-0 rounded-xl bg-ink-800 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.averageMinute}</p><p className="mt-1 break-words text-sm font-semibold text-white">{averagePerMinute == null ? ui.notMeasured : formatDataAmount(averagePerMinute)}</p></div>
                  <div className="min-w-0 rounded-xl bg-ink-800 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.projectedHour}</p><p className="mt-1 break-words text-sm font-semibold text-white">{measuredUploadEstimate == null ? ui.notMeasured : `${formatDataAmount(measuredUploadEstimate)} / h`}</p></div>
                </div>
                {sessionLimitBytes > 0 ? <div className="mt-3 rounded-xl border border-ink-700 bg-ink-950 p-3"><div className="mb-2 flex items-center justify-between gap-2 text-xs"><span className="text-ink-300">{x.sessionDataLimit}</span><span className="font-medium text-white">{Math.min(100, limitPercent ?? 0).toFixed(0)}% · {formatDataAmount(sessionLimitBytes)}</span></div><div className="h-2 overflow-hidden rounded-full bg-ink-700"><div className={`h-full rounded-full ${(limitPercent ?? 0) >= 80 ? 'bg-amber-400' : 'bg-accent-500'}`} style={{ width: `${Math.min(100, limitPercent ?? 0)}%` }} /></div></div> : null}
              </section> : <section className="grid grid-cols-2 gap-2">
                <div className="min-w-0 rounded-xl border border-ink-700 bg-ink-800/50 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.currentRate}</p><p className="mt-1 break-words text-sm font-semibold text-white">{formatMbps(viewerMetrics?.bitrateBps)}</p></div>
                <div className="min-w-0 rounded-xl border border-ink-700 bg-ink-800/50 p-3"><p className="text-[11px] leading-4 text-ink-400">{x.viewerData}</p><p className="mt-1 break-words text-sm font-semibold text-white">{viewerDataMeasured ? formatDataAmount(viewerBytes) : ui.notMeasured}</p></div>
              </section>}
              <section className="space-y-3"><h3 className="text-xs font-semibold uppercase tracking-wide text-ink-400">{ui.diagnostics}</h3>{renderStats(!isHostCall, true)}</section>
              <p className="text-xs leading-5 text-ink-400">{ui.statsNote} {x.mediaOnly}</p>
            </div> : <div className="space-y-5">
              <section>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-ink-400">{callCopy.devices}</h3>
                <DevicePicker theme="dark" copy={callCopy} cameras={cameraInputs} microphones={microphoneInputs} speakers={speakerOutputs} cameraId={cameraId} microphoneId={microphoneId} speakerId={speakerId} facing={cameraFacing} showFacing={touchDevice} outputSupported={outputSupported} mirror={mirrorSelf}
                  onCamera={(id) => void switchLocalDevice('camera', { deviceId: id })} onMicrophone={(id) => void switchLocalDevice('microphone', { deviceId: id })} onSpeaker={setSpeakerId} onFacing={(facingMode) => void switchLocalDevice('camera', { deviceId: '', facingMode })} onMirror={setMirrorSelf} />
                <Button variant="call" aria-pressed={phoneWebcamOpen || phoneWebcamActive} aria-expanded={phoneWebcamOpen} aria-controls="phone-webcam-popover" onClick={(event) => openPhoneWebcam(event.currentTarget)} className="mt-3 min-h-11 w-full justify-start"><Smartphone size={17} className="mr-2" aria-hidden="true" />{phoneWebcamActive ? callCopy.phoneWebcamActive : callCopy.phoneWebcam}</Button>
              </section>
              <section className="space-y-3 border-t border-ink-700 pt-4">
                <label className="flex items-center gap-2 text-sm text-ink-300"><input type="checkbox" className="accent-accent-500" checked={serverEconomy} onChange={(event) => { setServerEconomy(event.target.checked); try { localStorage.setItem('adtools.share-screen.server-economy.v1', event.target.checked ? 'on' : 'off'); } catch { /* storage can be disabled */ } }} />{callCopy.serverEconomy}</label>
                <label className="flex items-center gap-2 text-sm text-ink-300"><input type="checkbox" className="accent-accent-500" checked={callSoundsOn} onChange={(event) => { setCallSoundsOn(event.target.checked); try { localStorage.setItem('adtools.share-screen.sounds.v1', event.target.checked ? 'on' : 'off'); } catch { /* storage can be disabled */ } }} />{callCopy.callSounds}</label>
                <label className="flex items-center gap-2 text-sm text-ink-300"><input type="checkbox" className="accent-accent-500" checked={speakerMuted} onChange={(event) => setSpeakerMuted(event.target.checked)} />{callCopy.speakers}</label>
                <label className="block text-xs text-ink-300">{ui.volume}<input className="mt-2 w-full accent-accent-500" type="range" min="0" max="1" step="0.05" value={speakerVolume} onChange={(event) => setSpeakerVolume(Number(event.target.value))} /></label>
              </section>
              <section className="space-y-3 border-t border-ink-700 pt-4">
                {isHostCall
                  ? <details className="group rounded-xl border border-ink-700"><summary className="cursor-pointer list-none px-3 py-3 text-sm font-medium text-white">{ui.advanced}</summary><div className="p-3 pt-0">{renderPreferences(true, true)}</div></details>
                  : <div className="space-y-2 rounded-xl border border-ink-700 p-3"><label className="flex items-start gap-2 text-sm text-ink-300"><input type="checkbox" checked={viewerEconomy} onChange={(event) => void requestViewerPreference(event.target.checked)} className="mt-1 accent-accent-500" /><span><span className="font-semibold text-white">{x.economyViewer}</span><span className="mt-1 block text-xs leading-5 text-ink-400">{x.mediaOnly}</span></span></label>{screenSharerId === selfId ? <label className="block text-sm text-ink-300"><span>{ui.qualityLabel}</span><select className="mt-1.5 h-11 w-full min-w-0 rounded-lg border border-ink-700 bg-ink-950 px-3 text-base text-white focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/30 sm:text-sm" value={preferences.qualityMode} onChange={(event) => void changeQuality(event.target.value as QualityMode)}>{qualityOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label> : null}<p className="text-sm text-ink-300">{x.currentRate}: {formatMbps(viewerMetrics?.bitrateBps)} · {x.viewerData}: {viewerDataMeasured ? formatDataAmount(viewerBytes) : ui.notMeasured}</p></div>}
                <p className="text-xs leading-5 text-ink-400">{screenSupported ? callCopy.screenMobileNote : callCopy.screenMobileUnsupported}</p>
              </section>
            </div>}
          </CallSheet> : null}
        </div>

        <footer className={`flex flex-nowrap items-start gap-1 overflow-x-auto overscroll-x-contain px-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden transition-opacity duration-300 ${stageExpanded ? `absolute inset-x-0 bottom-0 z-30 justify-center bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-8 sm:gap-3 sm:px-4 ${stageControlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0'}` : 'shrink-0 justify-start border-t border-ink-800 bg-ink-950 pt-3 sm:justify-center sm:gap-3 sm:px-4'}`}>
          {callMediaButton(devicePending === 'microphone' ? callCopy.deviceStarting : microphoneOn ? callCopy.microphone : callCopy.microphoneOff, microphoneOn, devicePending === 'microphone' ? <LoaderCircle size={21} className="animate-spin" /> : microphoneOn ? <Mic size={21} /> : <MicOff size={21} />, () => void toggleLocalDevice('microphone'), !microphoneOn && devicePending !== 'microphone', '', 'neutral')}
          {callMediaButton(devicePending === 'camera' ? callCopy.deviceStarting : cameraOn ? callCopy.camera : callCopy.cameraOff, cameraOn, devicePending === 'camera' ? <LoaderCircle size={21} className="animate-spin" /> : cameraOn ? <Camera size={21} /> : <CameraOff size={21} />, () => void toggleLocalDevice('camera'), !cameraOn && devicePending !== 'camera', '', 'neutral')}
          {callMediaButton(phoneWebcamActive ? callCopy.phoneWebcamActive : callCopy.phoneWebcam, phoneWebcamOpen || phoneWebcamActive, <Smartphone size={20} />, (event) => openPhoneWebcam(event.currentTarget))}
          {callMediaButton(shareLabel, screenSharerId === selfId, <MonitorUp size={21} />, () => screenSharerId === selfId ? void stopScreenShare() : startScreenShare(), false, screenSupported || screenSharerId === selfId ? '' : 'opacity-60')}
          {callMediaButton(callCopy.whiteboard, whiteboardOpen, <PenLine size={20} />, () => {
            if (!whiteboardOpen) { setWhiteboardMounted(true); setHostCallPanel(null); setWhiteboardOpen(true); }
            else setWhiteboardOpen(false);
          })}
          <div className="flex shrink-0 flex-col items-center gap-1">
            <Button shape="circle" variant={hostCallPanel === 'chat' ? 'callActive' : 'call'} aria-label={callCopy.chat} title={callCopy.chat} onClick={() => { chatAtEndRef.current = true; setHostCallPanel((current) => current === 'chat' ? null : 'chat'); setUnreadChatCount(0); }} className={`relative ${callButtonSize} shrink-0 p-0`}><MessageCircle size={20} />{unreadChatCount ? <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-accent-500 px-1 text-[10px] font-bold leading-4 text-ink-950">{unreadChatCount > 9 ? '9+' : unreadChatCount}</span> : null}</Button>
            <span className="hidden max-w-20 truncate text-[10px] text-ink-400 sm:block">{callCopy.chat}</span>
          </div>
          {callMediaButton(callCopy.options, hostCallPanel === 'settings', <Settings2 size={20} />, () => setHostCallPanel((current) => current === 'settings' ? null : 'settings'))}
          {callMediaButton(callCopy.speakers, !speakerMuted, speakerMuted ? <VolumeX size={18} /> : <Volume2 size={18} />, () => setSpeakerMuted((value) => !value), speakerMuted, 'hidden md:flex', 'neutral')}
          <Button shape="circle" variant={fullscreenActive ? 'callActive' : 'call'} aria-label={fullscreenActive ? ui.exitFullscreen : ui.fullscreen} title={fullscreenActive ? ui.exitFullscreen : ui.fullscreen} onClick={fullscreen} className="hidden h-14 w-14 shrink-0 p-0 md:inline-flex"><Maximize2 size={18} /></Button>
          <Button shape="circle" variant={hostCallPanel === 'stats' ? 'callActive' : 'call'} aria-label={ui.diagnostics} title={ui.diagnostics} onClick={() => setHostCallPanel((current) => current === 'stats' ? null : 'stats')} className="hidden h-14 w-14 shrink-0 p-0 md:inline-flex"><Activity size={18} /></Button>
          {isHostCall ? callMediaButton(callCopy.leaveAndTransfer, false, <PhoneOff size={19} />, () => void leaveHost(), true) : callMediaButton(viewerIsRoomHost ? callCopy.leaveAndTransfer : callCopy.leaveCall, false, <PhoneOff size={19} />, () => void leaveViewerCall(), true)}
        </footer>
        <canvas ref={pipCanvasRef} width={320} height={180} aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0 h-[180px] w-[320px]" />
        <video ref={pipVideoRef} autoPlay playsInline muted aria-hidden="true" className="pointer-events-none fixed left-[-10000px] top-0 h-[180px] w-[320px] opacity-0" />
        {remoteAudioEntries.map((entry) => <CallAudio key={entry.key} stream={entry.stream} muted={speakerMuted || mutedParticipantIds.has(entry.peerId)} volume={speakerVolume * (participantVolumes[entry.peerId] ?? 1)} playSignal={playAudioSignal} sinkId={speakerId} onBlocked={markPlayBlocked} />)}
        {photoPreview?.attachment?.url ? <div role="dialog" aria-modal="true" aria-label={photoPreview.attachment.name} className="fixed inset-0 z-[120] flex flex-col bg-black/95" onClick={() => setPhotoPreview(null)}>
          <div className="flex shrink-0 items-center justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]" onClick={(event) => event.stopPropagation()}>
            <p className="min-w-0 truncate text-sm font-medium text-white">{photoPreview.attachment.name}</p>
            <div className="flex shrink-0 gap-2">
              <Button shape="circle" variant="call" aria-label={callCopy.downloadFile} title={callCopy.downloadFile} onClick={() => downloadChatFile(photoPreview)} className="h-10 w-10 p-0"><Download size={18} /></Button>
              <Button shape="circle" variant="call" aria-label={callCopy.closePhoto} title={callCopy.closePhoto} onClick={() => setPhotoPreview(null)} className="h-10 w-10 p-0"><X size={18} /></Button>
            </div>
          </div>
          <div className="relative min-h-0 flex-1 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
            <img src={photoPreview.attachment.url} alt={photoPreview.attachment.name} className="h-full w-full object-contain" onClick={(event) => event.stopPropagation()} />
          </div>
        </div> : null}
        {chatMenu ? <ChatContextMenu x={chatMenu.x} y={chatMenu.y} copyLabel={callCopy.copyMessage} replyLabel={callCopy.replyMessage}
          onClose={() => setChatMenu(null)}
          onCopy={() => { void copyChatMessage(chatMenu.message); setChatMenu(null); }}
          onReply={() => { setReplyTarget(chatMenu.message); setChatMenu(null); }} /> : null}
        {incomingTransfer ? <div role="alertdialog" aria-label={callCopy.transferRequest} className="fixed left-1/2 top-16 z-[125] w-[min(92vw,22rem)] -translate-x-1/2 rounded-2xl border border-accent-500/50 bg-ink-900 p-4 shadow-2xl">
          <p className="text-sm font-semibold text-white">{callCopy.transferRequest}</p>
          <p className="mt-1 text-xs text-ink-400">{Math.max(0, Math.ceil((incomingTransfer.expiresAt - clock) / 1000))}s</p>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => void respondHostTransfer(true)} className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-accent-500 text-sm font-semibold text-ink-950 transition hover:bg-accent-400">{callCopy.transferAccept}</button>
            <button type="button" onClick={() => void respondHostTransfer(false)} className="inline-flex h-10 flex-1 items-center justify-center rounded-xl bg-ink-700 text-sm font-semibold text-white transition hover:bg-ink-600">{callCopy.transferDecline}</button>
          </div>
        </div> : null}
        {toast ? <div role="status" aria-live="polite" className="fixed bottom-28 left-1/2 z-[110] max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl border border-ink-700 bg-ink-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div> : null}
        {phoneWebcamMounted ? <CelularComoWebcamTool locale={locale} embedded open={phoneWebcamOpen} anchorElement={phoneWebcamAnchor} embeddedTheme="dark" audioAllowed={false} onRemoteStreamChange={onPhoneWebcamStreamChange} onClose={closePhoneWebcam} /> : null}
      </div>
    );
  }

  if (initialRoomId) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <Card className="mx-auto max-w-4xl overflow-hidden p-0">
          <div className="border-b border-slate-200 px-5 py-5 md:px-8 md:py-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">{ui.eyebrow}</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">{roomStatus?.hostName ?? callCopy.roomTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{roomStatus?.access === 'private' ? callCopy.privateRoomDescription : callCopy.publicRoomDescription}</p>
          </div>
          {phase === 'connecting' && !viewerPeerId ? <div role="status" className="m-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 md:m-8">{ui.preparingVideo}</div> : null}
          {phase === 'waiting' && !viewerPeerId ? <div role="status" className="m-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 md:m-8">{callCopy.waitingHost}</div> : null}
          {phase === 'idle' && (roomStatus?.state === 'active' || roomStatus?.state === 'recovering') ? <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)] md:p-8">
            <section className="order-2 min-w-0 md:order-1">
              <div className="relative aspect-video overflow-hidden rounded-2xl bg-slate-900">
                {cameraOn && localMediaRef.current ? <CallVideo stream={localMediaRef.current} fit="cover" mirror={previewMirror} className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-3 px-5 text-center text-white"><span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-slate-800"><CameraOff size={27} /></span><span className="text-sm text-slate-300">{devicePending === 'camera' ? callCopy.cameraStarting : callCopy.cameraOff}</span></div>}
                <span className="absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs text-white">{callCopy.cameraPreview}</span>
                {previewStatus === 'loading' ? <span role="status" className="absolute right-3 top-3 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs text-white">{ui.preparingVideo}</span> : null}
              </div>
            </section>
            <section className="order-1 flex min-w-0 flex-col md:order-2">
              <label className="block text-sm font-medium text-slate-800">{callCopy.displayName}<input autoComplete="nickname" maxLength={32} value={participantName} onChange={(event) => setParticipantName(event.target.value)} placeholder={callCopy.displayNamePlaceholder} className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm" /></label>
              <Button disabled={!participantName.trim()} className="mt-3 w-full" onClick={() => void connectViewer(initialRoomId, viewerEconomy)}><UsersRound size={17} /><span className="ml-2">{callCopy.joinCall}</span></Button>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button variant={microphoneOn ? 'secondary' : 'mediaDanger'} onClick={() => void toggleLocalDevice('microphone')} className="rounded-full"><span className="inline-flex h-5 w-5 items-center justify-center">{devicePending === 'microphone' ? <LoaderCircle size={16} className="animate-spin" /> : microphoneOn ? <Mic size={16} /> : <MicOff size={16} />}</span><span className="ml-2">{devicePending === 'microphone' ? callCopy.deviceStarting : microphoneOn ? callCopy.microphone : callCopy.microphoneOff}</span></Button>
                <Button variant={cameraOn ? 'secondary' : 'mediaDanger'} onClick={() => void toggleLocalDevice('camera')} className="rounded-full"><span className="inline-flex h-5 w-5 items-center justify-center">{devicePending === 'camera' ? <LoaderCircle size={16} className="animate-spin" /> : cameraOn ? <Camera size={16} /> : <CameraOff size={16} />}</span><span className="ml-2">{devicePending === 'camera' ? callCopy.deviceStarting : cameraOn ? callCopy.camera : callCopy.cameraOff}</span></Button>
              </div>
              <div className="mt-4">{lightDevicePicker}</div>
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4" role="group" aria-label={callCopy.microphoneLevel}>
                <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-800">{callCopy.microphoneLevel}</p><span className={`text-xs font-medium ${microphoneOn ? 'text-emerald-700' : 'text-slate-500'}`}>{microphoneOn ? callCopy.microphoneReady : callCopy.microphoneOff}</span></div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200" role="meter" aria-label={callCopy.microphoneLevel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(microphoneLevel * 100)}><div className="h-full rounded-full bg-brand-600 transition-[width] duration-100" style={{ width: `${Math.round(microphoneLevel * 100)}%` }} /></div>
              </div>
              <details className="mt-4 rounded-xl border border-slate-200 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-slate-700">{callCopy.privacyInformation}</summary><div className="mt-3 space-y-2 text-xs leading-5 text-slate-600"><p>{ui.p2pPrivacy}</p><p>{ui.connectivityNotice}</p></div></details>
            </section>
            <details className="md:col-span-2">
              <summary className="cursor-pointer text-sm font-medium text-slate-700">{ui.advanced}</summary>
              <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4"><label className="flex items-center gap-2 text-sm font-medium text-slate-800"><input type="checkbox" checked={viewerEconomy} onChange={(event) => setViewerEconomy(event.target.checked)} className="accent-brand-600" />{x.economyViewer}</label><p className="mt-2 text-xs leading-5 text-slate-600">{x.usageEstimate}: {viewerRoomEstimate.totalMbps.toFixed(1)} Mbps · {viewerRoomEstimate.totalGBPerHour.toFixed(2)} GB/h {x.estimated}. {x.mediaOnly}</p></div>
            </details>
          </div> : null}
          {(phase === 'error' || phase === 'ended') || errorText ? <div role="alert" className="m-5 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 md:m-8">{errorText || roomStateText || ui.roomEnded}<div className="mt-3"><Button variant="secondary" onClick={() => { setPhase('idle'); setErrorText(''); setAdmissionState(null); }}>{ui.retry}</Button></div></div> : null}
        </Card>
        {phoneWebcamMounted ? <CelularComoWebcamTool locale={locale} embedded open={phoneWebcamOpen} anchorElement={phoneWebcamAnchor} embeddedTheme="light" audioAllowed={false} onRemoteStreamChange={onPhoneWebcamStreamChange} onClose={closePhoneWebcam} /> : null}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      {phase === 'active' && room ? <>
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 md:px-5">
            <div className="flex items-center gap-3"><span className="relative flex h-3 w-3"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" /><span className="relative inline-flex h-3 w-3 rounded-full bg-rose-600" /></span><div><h2 className="font-bold text-slate-900">{ui.roomActive}</h2><p className="text-xs text-slate-500">{ui.elapsed}: {formatDuration(room.startedAt, clock)}</p></div></div>
            <div className="flex flex-wrap items-center gap-2 text-sm"><span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700"><UsersRound size={15} />{connectedCount}/{room.viewerLimit} {ui.viewers}</span><span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-800">{qualityLabel}</span></div>
          </div>
          <div className="relative aspect-video max-h-[70vh] bg-slate-950"><video ref={hostVideoRef} autoPlay muted playsInline className="h-full w-full object-contain" aria-label={ui.hostPreview} />{peers.length === 0 ? <div className="absolute inset-x-0 bottom-4 mx-auto w-fit rounded-lg bg-slate-900/80 px-3 py-2 text-sm text-white">{ui.waitingViewers}</div> : null}</div>
          <div className="grid gap-4 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:px-5">
            <div className="min-w-0 space-y-2"><label className="text-xs font-semibold uppercase tracking-wide text-slate-500">{ui.shareLink}</label><div className="flex min-w-0 gap-2"><input readOnly value={room.roomUrl} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-800" onFocus={(event) => event.currentTarget.select()} /><Button variant="secondary" onClick={() => void copyLink()}><Copy size={16} /><span className="ml-2 hidden sm:inline">{ui.copyLink}</span></Button></div></div>
            <div className="flex flex-wrap items-end gap-2"><Button variant="secondary" onClick={() => setSettingsOpen(!settingsOpen)}><Gauge size={16} /><span className="ml-2">{ui.settings}</span></Button><Button variant="secondary" onClick={() => setDiagnosticsOpen(!diagnosticsOpen)}><Activity size={16} /><span className="ml-2">{ui.diagnostics}</span></Button><Button className="bg-rose-700 hover:bg-rose-800 focus-visible:ring-rose-500" onClick={() => void endHost(true)}><Square size={15} /><span className="ml-2">{ui.endRoom}</span></Button></div>
          </div>
        </Card>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-2"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-slate-900">{ui.roomActive}</h3><p className="mt-1 text-sm text-slate-600">{x.currentRate}: {formatMbps(hostDataMeasured ? currentUploadBps : null)} · {x.dataSent}: {hostDataMeasured ? formatDataAmount(hostBytes) : ui.notMeasured}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">{ui.audio}: {capturedAudio ? ui.audioPresent : ui.audioMissing}</span></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[[x.averageMinute, averagePerMinute == null ? '—' : `${formatDataAmount(averagePerMinute)} / min`], [x.projectedHour, measuredUploadEstimate == null ? '—' : `${formatDataAmount(measuredUploadEstimate)} / h`], [x.budgetTarget, `${preferences.uploadBudgetMbps} Mbps`], [ui.elapsed, formatDuration(room.startedAt, clock)]].map(([label, value]) => <div key={label} className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-base font-semibold text-slate-900">{value}</p></div>)}</div>
            {!hostDataMeasured ? <p role="status" className="mt-3 text-xs text-slate-500">{ui.notMeasured}</p> : null}
            {limitPercent != null ? <div className="mt-4"><div className="mb-1 flex justify-between text-xs text-slate-600"><span>{x.limitProgress}</span><span>{Math.round(limitPercent)}% · {formatDataAmount(preferences.sessionLimitBytes ?? 0)}</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${Math.min(100, limitPercent)}%` }} /></div></div> : null}
            <p className="mt-3 text-sm text-slate-700">{x.usageEstimate}: {uploadEstimate.totalMbps.toFixed(1)} Mbps · {uploadEstimate.totalGBPerHour.toFixed(2)} GB/h {x.estimated}</p>
            <p className="mt-4 text-xs leading-5 text-slate-500">{x.mediaOnly} {x.overhead}: {uploadEstimate.overheadGBPerHour.toFixed(2)} GB/h {x.estimated}.</p>
          </Card>
          <Card><h3 className="flex items-center gap-2 font-bold text-slate-900"><UsersRound size={17} />{ui.viewers}</h3><div className="mt-3 space-y-2">{peers.length ? peers.map((peer, index) => <div key={peer.id} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"><span className="text-slate-700">{ui.spectator} {index + 1}</span><span className="text-xs text-slate-600">{peer.state === 'connected' ? (peer.metrics ? classifyConnection(peer.metrics) : ui.waiting) : ui.connecting}</span></div>) : <p className="text-sm text-slate-600">{ui.waitingViewers}</p>}<p className="border-t border-slate-100 pt-2 text-xs text-slate-500">{negotiatingCount} {ui.negotiating}</p></div></Card>
        </div>
        {budgetExceeded ? <div role="status" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><AlertTriangle size={18} className="mt-0.5 shrink-0" />{pickLocale(budgetEstimateNotice, locale)}</div> : null}
        {budgetShortfall ? <div role="alert" className="flex flex-wrap items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"><AlertTriangle size={18} className="mt-0.5 shrink-0" /><span className="min-w-0 flex-1">{x.budgetWarning}</span><Button variant="secondary" className="shrink-0" onClick={() => { setPreference('dataSaver', true); void changeQuality('economy'); }}>{ui.qualityEconomy}</Button><Button variant="ghost" className="shrink-0" onClick={() => void changeViewerLimit(Math.max(1, connectedCount))}>{x.viewerLimit}</Button></div> : null}
        {hostReconnectText ? <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{hostReconnectText}</p> : null}
        {settingsOpen ? <Card><h3 className="mb-3 font-bold text-slate-900">{ui.settings}</h3>{renderPreferences(true)}</Card> : null}
        {diagnosticsOpen ? <Card className="space-y-4"><h3 className="font-bold text-slate-900">{ui.diagnostics}</h3>{renderStats()}<p className="text-xs leading-5 text-slate-500">{ui.statsNote} {x.mediaOnly}</p></Card> : null}
      </> : <>
        <Card className="border-brand-100 bg-white p-5 md:p-8">
          <div className="grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(18rem,0.85fr)]">
            <section className="min-w-0">
              <label className="block text-sm font-medium text-slate-800">{callCopy.displayName}<input autoComplete="nickname" maxLength={32} required value={participantName} onChange={(event) => setParticipantName(event.target.value)} placeholder={callCopy.displayNamePlaceholder} className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm" /></label>
              {phase === 'starting' ? <Button disabled className="mt-4 min-h-12 w-full"><LoaderCircle size={17} className="mr-2 animate-spin" />{ui.preparingVideo}</Button> : <Button disabled={!participantName.trim()} className="mt-4 min-h-12 w-full" onClick={startHostCall}><MonitorUp size={17} /><span className="ml-2">{ui.startButton}</span></Button>}
              {phase === 'error' ? <p role="alert" className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{errorText}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-5 text-slate-500"><span className="inline-flex items-center gap-1.5"><Wifi size={14} />{x.network}: {connectionSummary}</span>{showNetworkNotice ? <span className="inline-flex items-center gap-1.5 text-amber-800"><AlertTriangle size={13} />{callCopy.networkDataNotice}</span> : null}</div>
              <button type="button" className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-expanded={settingsOpen} onClick={() => setSettingsOpen(!settingsOpen)}><Gauge size={16} />{ui.advanced}<ChevronDown size={16} className={settingsOpen ? 'rotate-180 transition' : 'transition'} /></button>
              <details className="mt-2 rounded-xl border border-slate-200">
                <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-slate-800">{callCopy.beforeJoinSettings}</summary>
                <div className="space-y-4 border-t border-slate-200 p-4">
                  <fieldset className="min-w-0"><legend className="mb-2 text-sm font-medium text-slate-800">{callCopy.roomPrivacy}</legend><div className="grid grid-cols-2 gap-2"><button type="button" aria-pressed={roomAccess === 'public'} onClick={() => setRoomAccess('public')} className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium ${roomAccess === 'public' ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-300 bg-white text-slate-700'}`}>{callCopy.publicRoom}</button><button type="button" aria-pressed={roomAccess === 'private'} onClick={() => setRoomAccess('private')} className={`min-h-10 rounded-lg border px-3 py-2 text-sm font-medium ${roomAccess === 'private' ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-300 bg-white text-slate-700'}`}>{callCopy.privateRoom}</button></div></fieldset>
                  <div className="flex flex-wrap gap-2"><Button variant={microphoneOn ? 'secondary' : 'mediaDanger'} onClick={() => void toggleLocalDevice('microphone')} className="rounded-full"><span className="inline-flex h-5 w-5 items-center justify-center">{devicePending === 'microphone' ? <LoaderCircle size={16} className="animate-spin" /> : microphoneOn ? <Mic size={16} /> : <MicOff size={16} />}</span><span className="ml-2">{devicePending === 'microphone' ? callCopy.deviceStarting : microphoneOn ? callCopy.microphone : callCopy.microphoneOff}</span></Button><Button variant={cameraOn ? 'secondary' : 'mediaDanger'} onClick={() => void toggleLocalDevice('camera')} className="rounded-full"><span className="inline-flex h-5 w-5 items-center justify-center">{devicePending === 'camera' ? <LoaderCircle size={16} className="animate-spin" /> : cameraOn ? <Camera size={16} /> : <CameraOff size={16} />}</span><span className="ml-2">{devicePending === 'camera' ? callCopy.deviceStarting : cameraOn ? callCopy.camera : callCopy.cameraOff}</span></Button></div>
                  {lightDevicePicker}
                  <div className="rounded-lg bg-slate-50 p-3" role="group" aria-label={callCopy.microphoneLevel}><div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold text-slate-800">{callCopy.microphoneLevel}</p><span className={`text-xs font-medium ${microphoneOn ? 'text-emerald-700' : 'text-slate-500'}`}>{microphoneOn ? callCopy.microphoneReady : callCopy.microphoneOff}</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200" role="meter" aria-label={callCopy.microphoneLevel} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(microphoneLevel * 100)}><div className="h-full rounded-full bg-brand-600 transition-[width] duration-100" style={{ width: `${Math.round(microphoneLevel * 100)}%` }} /></div></div>
                </div>
              </details>
              <details className="mt-2 rounded-xl border border-slate-200 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-slate-700">{callCopy.privacyInformation}</summary><div className="mt-3 space-y-2 text-xs leading-5 text-slate-600"><p>{x.network}: {connectionLabel}</p><p>{ui.p2pNote}</p><p>{ui.connectivityNotice}</p><p>{ui.p2pPrivacy}</p></div></details>
            </section>
            <section className="min-w-0">
              <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
                {cameraOn && localMediaRef.current ? <CallVideo stream={localMediaRef.current} fit="cover" mirror={previewMirror} className="h-full w-full object-cover" /> : <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center text-white"><span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-800"><CameraOff size={25} /></span><span className="text-sm text-slate-300">{devicePending === 'camera' ? callCopy.cameraStarting : callCopy.cameraOff}</span></div>}
                <span className="absolute bottom-3 left-3 rounded-lg bg-slate-950/80 px-3 py-1.5 text-xs text-white">{callCopy.cameraPreview}</span>
              </div>
            </section>
          </div>
        </Card>
        {settingsOpen ? <Card className="mt-5 p-5 md:p-7"><h3 className="mb-5 font-bold text-slate-900">{ui.advanced}</h3>{renderPreferences(false)}<p className="mt-5 text-xs leading-5 text-slate-500">{x.dataUseNotice}</p></Card> : null}
        {errorText && phase !== 'error' ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{errorText}</p> : null}
      </>}
      {phoneWebcamMounted ? <CelularComoWebcamTool locale={locale} embedded open={phoneWebcamOpen} anchorElement={phoneWebcamAnchor} embeddedTheme="light" audioAllowed={false} onRemoteStreamChange={onPhoneWebcamStreamChange} onClose={closePhoneWebcam} /> : null}
      {toast ? <div role="status" aria-live="polite" className="fixed bottom-4 left-1/2 z-50 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-3 text-sm text-white shadow-lg">{toast}</div> : null}
    </div>
  );
}
