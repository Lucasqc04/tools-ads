'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FileUploadDropzone } from '@/components/shared/file-upload-dropzone';
import { ChoiceChips, ProgressBar } from '@/components/tools/shared/tool-parts';
import { VideoRangeEditor, type VideoRangeCopy } from '@/components/tools/shared/video-range-editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { downloadBlob } from '@/lib/download';
import { FfmpegLoadError, releaseFfmpeg } from '@/lib/ffmpeg-loader';
import { formatBytes } from '@/lib/file-size';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { MAX_QUICK_VIDEO_BYTES, trimVideo, type VideoRange } from '@/lib/quick-video';

type Mode = 'fast' | 'exact';
type Ui = VideoRangeCopy & { upload: string; change: string; mode: string; modes: Record<Mode, string>; modeHints: Record<Mode, string>; cut: string; cutting: string; loading: string; cancel: string; ready: (size: string) => string; download: string; unreadable: string; failed: string; failedFast: string; engine: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { upload: 'Escolha um vídeo', change: 'Trocar vídeo', start: 'Início', end: 'Fim', setStart: 'Começar aqui', setEnd: 'Terminar aqui', play: 'Ver trecho', selected: (seconds) => `Trecho de ${seconds} s`, mode: 'Tipo de corte', modes: { fast: 'Rápido', exact: 'Exato' }, modeHints: { fast: 'Mantém a qualidade original e termina em segundos. O início pode variar um pouco.', exact: 'Corta no ponto certo. Demora mais, porque o vídeo é gravado de novo.' }, cut: 'Cortar vídeo', cutting: 'Cortando o vídeo', loading: 'Preparando o editor', cancel: 'Cancelar', ready: (size) => `Vídeo pronto · ${size}`, download: 'Baixar MP4', unreadable: 'O navegador não conseguiu abrir este vídeo. Tente um arquivo MP4 ou WebM.', failed: 'Não foi possível cortar o vídeo. Tente um trecho menor.', failedFast: 'Este arquivo não aceita o corte rápido. Escolha o corte exato e tente de novo.', engine: 'O editor não carregou. Verifique a conexão e tente de novo.' },
  en: { upload: 'Choose a video', change: 'Change video', start: 'Start', end: 'End', setStart: 'Start here', setEnd: 'End here', play: 'Play selection', selected: (seconds) => `${seconds} s selected`, mode: 'Type of cut', modes: { fast: 'Fast', exact: 'Exact' }, modeHints: { fast: 'Keeps the original quality and finishes in seconds. The start may shift slightly.', exact: 'Cuts at the exact point. It takes longer because the video is encoded again.' }, cut: 'Trim video', cutting: 'Trimming the video', loading: 'Getting the editor ready', cancel: 'Cancel', ready: (size) => `Video ready · ${size}`, download: 'Download MP4', unreadable: 'The browser could not open this video. Try an MP4 or WebM file.', failed: 'The video could not be trimmed. Try a shorter selection.', failedFast: 'This file does not support the fast cut. Choose the exact cut and try again.', engine: 'The editor did not load. Check your connection and try again.' },
  es: { upload: 'Elige un video', change: 'Cambiar video', start: 'Inicio', end: 'Fin', setStart: 'Empezar aquí', setEnd: 'Terminar aquí', play: 'Ver fragmento', selected: (seconds) => `Fragmento de ${seconds} s`, mode: 'Tipo de corte', modes: { fast: 'Rápido', exact: 'Exacto' }, modeHints: { fast: 'Conserva la calidad original y termina en segundos. El inicio puede variar un poco.', exact: 'Corta en el punto exacto. Tarda más porque el video se vuelve a codificar.' }, cut: 'Cortar video', cutting: 'Cortando el video', loading: 'Preparando el editor', cancel: 'Cancelar', ready: (size) => `Video listo · ${size}`, download: 'Descargar MP4', unreadable: 'El navegador no pudo abrir este video. Prueba con un archivo MP4 o WebM.', failed: 'No se pudo cortar el video. Prueba con un fragmento más corto.', failedFast: 'Este archivo no admite el corte rápido. Elige el corte exacto e inténtalo de nuevo.', engine: 'El editor no cargó. Revisa tu conexión e inténtalo de nuevo.' },
  zh: { upload: '选择视频', change: '更换视频', start: '开始', end: '结束', setStart: '从这里开始', setEnd: '到这里结束', play: '播放所选片段', selected: (seconds) => `已选 ${seconds} 秒`, mode: '剪切方式', modes: { fast: '快速', exact: '精确' }, modeHints: { fast: '保留原始画质，几秒即可完成，起点可能略有偏差。', exact: '在精确位置剪切，需要重新编码，因此耗时更长。' }, cut: '剪切视频', cutting: '正在剪切视频', loading: '正在准备编辑器', cancel: '取消', ready: (size) => `视频已完成 · ${size}`, download: '下载 MP4', unreadable: '浏览器无法打开该视频，请尝试 MP4 或 WebM 文件。', failed: '无法剪切视频，请尝试更短的片段。', failedFast: '该文件不支持快速剪切，请选择精确剪切后重试。', engine: '编辑器未能加载，请检查网络后重试。' },
  fr: { upload: 'Choisissez une vidéo', change: 'Changer de vidéo', start: 'Début', end: 'Fin', setStart: 'Commencer ici', setEnd: 'Terminer ici', play: 'Lire l’extrait', selected: (seconds) => `Extrait de ${seconds} s`, mode: 'Type de coupe', modes: { fast: 'Rapide', exact: 'Précise' }, modeHints: { fast: 'Garde la qualité d’origine et se termine en quelques secondes. Le début peut se décaler légèrement.', exact: 'Coupe au point exact. Plus long, car la vidéo est réencodée.' }, cut: 'Couper la vidéo', cutting: 'Découpe de la vidéo', loading: 'Préparation de l’éditeur', cancel: 'Annuler', ready: (size) => `Vidéo prête · ${size}`, download: 'Télécharger en MP4', unreadable: 'Le navigateur n’a pas pu ouvrir cette vidéo. Essayez un fichier MP4 ou WebM.', failed: 'La vidéo n’a pas pu être coupée. Essayez un extrait plus court.', failedFast: 'Ce fichier n’accepte pas la coupe rapide. Choisissez la coupe précise et réessayez.', engine: 'L’éditeur ne s’est pas chargé. Vérifiez votre connexion et réessayez.' },
};

export function VideoTrimmerTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState('');
  const [range, setRange] = useState<VideoRange>({ start: 0, end: 1 });
  const [readable, setReadable] = useState(false);
  const [mode, setMode] = useState<Mode>('fast');
  const [working, setWorking] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const run = useRef(0);

  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => () => { run.current += 1; void releaseFfmpeg(); }, []);

  const fail = useCallback((type: string, message: string) => {
    setWorking(false);
    setError(message);
    trackEvent('tool_error', { tool: TOOL_ID.videoTrimmer, locale, error_type: type });
  }, [locale]);

  const selectFile = (files: File[]) => {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setSrc(URL.createObjectURL(next));
    setReadable(false);
    setResult(null);
    setError('');
    trackEvent('file_uploaded', { tool: TOOL_ID.videoTrimmer, locale });
  };

  const cut = async () => {
    if (!file) return;
    const id = ++run.current;
    setWorking(true);
    setProgress(null);
    setError('');
    setResult(null);
    trackEvent('tool_started', { tool: TOOL_ID.videoTrimmer, locale, mode });
    try {
      const blob = await trimVideo(file, range, mode === 'exact', (ratio) => { if (id === run.current) setProgress(ratio); });
      if (id !== run.current) return;
      setResult({ blob, url: URL.createObjectURL(blob) });
      setWorking(false);
      trackEvent('tool_completed', { tool: TOOL_ID.videoTrimmer, locale, mode, format: 'mp4' });
    } catch (cause) {
      if (id !== run.current) return;
      if (cause instanceof FfmpegLoadError) fail('network_error', ui.engine);
      else fail('processing_failed', mode === 'fast' ? ui.failedFast : ui.failed);
    }
  };

  return (
    <Card className="space-y-5">
      {!file ? (
        <FileUploadDropzone label={ui.upload} accept="video/*" maxSize={MAX_QUICK_VIDEO_BYTES} locale={locale} onFilesSelected={selectFile} selectedFiles={[]} />
      ) : (
        <>
          <VideoRangeEditor
            src={src}
            range={range}
            disabled={working}
            copy={ui}
            onRange={setRange}
            onDuration={(seconds) => { setReadable(true); setRange({ start: 0, end: seconds }); }}
            onError={() => fail('unsupported_format', ui.unreadable)}
          />
          <div className="space-y-2">
            <ChoiceChips label={ui.mode} value={mode} disabled={working} onChange={setMode} options={(['fast', 'exact'] as const).map((value) => ({ value, label: ui.modes[value] }))} />
            <p className="text-sm text-slate-600">{ui.modeHints[mode]}</p>
          </div>
          {working ? (
            <div className="space-y-3">
              <ProgressBar label={progress === null ? ui.loading : ui.cutting} ratio={progress} />
              <Button variant="secondary" onClick={() => { run.current += 1; void releaseFfmpeg(); setWorking(false); }}>{ui.cancel}</Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void cut()} disabled={!readable} className="flex-1 sm:flex-none">{ui.cut}</Button>
              <Button variant="ghost" onClick={() => { setFile(null); setResult(null); setError(''); }}>{ui.change}</Button>
            </div>
          )}
        </>
      )}

      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}

      {result ? (
        <div className="space-y-3 rounded-xl border border-brand-300 bg-brand-50 p-4" role="status">
          <p className="font-semibold text-slate-900">{ui.ready(formatBytes(result.blob.size))}</p>
          <video src={result.url} controls playsInline className="max-h-80 w-full rounded-lg bg-slate-950 object-contain" />
          <Button
            onClick={() => {
              downloadBlob(result.blob, `${file?.name.replace(/\.[^.]+$/, '') || 'video'}-cut.mp4`);
              trackEvent('result_downloaded', { tool: TOOL_ID.videoTrimmer, locale, format: 'mp4' });
            }}
            className="w-full sm:w-auto"
          >
            {ui.download}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
