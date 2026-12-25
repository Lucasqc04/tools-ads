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
import { createGif, MAX_GIF_SECONDS, MAX_QUICK_VIDEO_BYTES, type VideoRange } from '@/lib/quick-video';

type Ui = VideoRangeCopy & { upload: string; change: string; width: string; fps: string; fpsLabels: [string, string, string]; speed: string; create: string; creating: string; loading: string; cancel: string; ready: (size: string) => string; download: string; again: string; largeHint: string; limit: string; unreadable: string; failed: string; engine: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { upload: 'Escolha um vídeo', change: 'Trocar vídeo', start: 'Início', end: 'Fim', setStart: 'Começar aqui', setEnd: 'Terminar aqui', play: 'Ver trecho', selected: (seconds) => `Trecho de ${seconds} s`, width: 'Largura', fps: 'Movimento', fpsLabels: ['Leve (8 fps)', 'Normal (12 fps)', 'Suave (18 fps)'], speed: 'Velocidade', create: 'Criar GIF', creating: 'Criando o GIF', loading: 'Preparando o conversor', cancel: 'Cancelar', ready: (size) => `GIF pronto · ${size}`, download: 'Baixar GIF', again: 'Criar outro', largeHint: 'Ficou pesado? Diminua a largura, o movimento ou o trecho.', limit: `O GIF pode ter até ${MAX_GIF_SECONDS} segundos.`, unreadable: 'O navegador não conseguiu abrir este vídeo. Tente um arquivo MP4 ou WebM.', failed: 'Não foi possível criar o GIF. Tente um trecho menor ou uma largura menor.', engine: 'O conversor não carregou. Verifique a conexão e tente de novo.' },
  en: { upload: 'Choose a video', change: 'Change video', start: 'Start', end: 'End', setStart: 'Start here', setEnd: 'End here', play: 'Play selection', selected: (seconds) => `${seconds} s selected`, width: 'Width', fps: 'Motion', fpsLabels: ['Light (8 fps)', 'Normal (12 fps)', 'Smooth (18 fps)'], speed: 'Speed', create: 'Create GIF', creating: 'Creating the GIF', loading: 'Getting the converter ready', cancel: 'Cancel', ready: (size) => `GIF ready · ${size}`, download: 'Download GIF', again: 'Make another', largeHint: 'Too heavy? Lower the width, the motion, or the length.', limit: `The GIF can be up to ${MAX_GIF_SECONDS} seconds long.`, unreadable: 'The browser could not open this video. Try an MP4 or WebM file.', failed: 'The GIF could not be created. Try a shorter clip or a smaller width.', engine: 'The converter did not load. Check your connection and try again.' },
  es: { upload: 'Elige un video', change: 'Cambiar video', start: 'Inicio', end: 'Fin', setStart: 'Empezar aquí', setEnd: 'Terminar aquí', play: 'Ver fragmento', selected: (seconds) => `Fragmento de ${seconds} s`, width: 'Ancho', fps: 'Movimiento', fpsLabels: ['Ligero (8 fps)', 'Normal (12 fps)', 'Suave (18 fps)'], speed: 'Velocidad', create: 'Crear GIF', creating: 'Creando el GIF', loading: 'Preparando el conversor', cancel: 'Cancelar', ready: (size) => `GIF listo · ${size}`, download: 'Descargar GIF', again: 'Crear otro', largeHint: '¿Pesa mucho? Reduce el ancho, el movimiento o la duración.', limit: `El GIF puede durar hasta ${MAX_GIF_SECONDS} segundos.`, unreadable: 'El navegador no pudo abrir este video. Prueba con un archivo MP4 o WebM.', failed: 'No se pudo crear el GIF. Prueba con un fragmento más corto o un ancho menor.', engine: 'El conversor no cargó. Revisa tu conexión e inténtalo de nuevo.' },
  zh: { upload: '选择视频', change: '更换视频', start: '开始', end: '结束', setStart: '从这里开始', setEnd: '到这里结束', play: '播放所选片段', selected: (seconds) => `已选 ${seconds} 秒`, width: '宽度', fps: '流畅度', fpsLabels: ['轻量 (8 fps)', '标准 (12 fps)', '流畅 (18 fps)'], speed: '速度', create: '生成 GIF', creating: '正在生成 GIF', loading: '正在准备转换器', cancel: '取消', ready: (size) => `GIF 已完成 · ${size}`, download: '下载 GIF', again: '重新生成', largeHint: '文件太大？可以减小宽度、流畅度或时长。', limit: `GIF 最长 ${MAX_GIF_SECONDS} 秒。`, unreadable: '浏览器无法打开该视频，请尝试 MP4 或 WebM 文件。', failed: '无法生成 GIF，请尝试更短的片段或更小的宽度。', engine: '转换器未能加载，请检查网络后重试。' },
  fr: { upload: 'Choisissez une vidéo', change: 'Changer de vidéo', start: 'Début', end: 'Fin', setStart: 'Commencer ici', setEnd: 'Terminer ici', play: 'Lire l’extrait', selected: (seconds) => `Extrait de ${seconds} s`, width: 'Largeur', fps: 'Mouvement', fpsLabels: ['Léger (8 i/s)', 'Normal (12 i/s)', 'Fluide (18 i/s)'], speed: 'Vitesse', create: 'Créer le GIF', creating: 'Création du GIF', loading: 'Préparation du convertisseur', cancel: 'Annuler', ready: (size) => `GIF prêt · ${size}`, download: 'Télécharger le GIF', again: 'En créer un autre', largeHint: 'Trop lourd ? Réduisez la largeur, le mouvement ou la durée.', limit: `Le GIF peut durer jusqu’à ${MAX_GIF_SECONDS} secondes.`, unreadable: 'Le navigateur n’a pas pu ouvrir cette vidéo. Essayez un fichier MP4 ou WebM.', failed: 'Le GIF n’a pas pu être créé. Essayez un extrait plus court ou une largeur plus petite.', engine: 'Le convertisseur ne s’est pas chargé. Vérifiez votre connexion et réessayez.' },
};

type Status = 'idle' | 'working' | 'done' | 'error';

export function VideoToGifTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const [file, setFile] = useState<File | null>(null);
  const [src, setSrc] = useState('');
  const [range, setRange] = useState<VideoRange>({ start: 0, end: 5 });
  const [readable, setReadable] = useState(false);
  const [width, setWidth] = useState(480);
  const [fps, setFps] = useState(12);
  const [speed, setSpeed] = useState(1);
  const [status, setStatus] = useState<Status>('idle');
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ blob: Blob; url: string } | null>(null);
  const run = useRef(0);

  useEffect(() => () => { if (src) URL.revokeObjectURL(src); }, [src]);
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);
  useEffect(() => () => { run.current += 1; void releaseFfmpeg(); }, []);

  const fail = useCallback((type: string, message: string) => {
    setStatus('error');
    setError(message);
    trackEvent('tool_error', { tool: TOOL_ID.videoToGif, locale, error_type: type });
  }, [locale]);

  const selectFile = (files: File[]) => {
    const next = files[0];
    if (!next) return;
    setFile(next);
    setSrc(URL.createObjectURL(next));
    setReadable(false);
    setResult(null);
    setStatus('idle');
    setError('');
    trackEvent('file_uploaded', { tool: TOOL_ID.videoToGif, locale });
  };

  const create = async () => {
    if (!file) return;
    const id = ++run.current;
    setStatus('working');
    setProgress(null);
    setError('');
    setResult(null);
    trackEvent('tool_started', { tool: TOOL_ID.videoToGif, locale });
    try {
      const blob = await createGif(file, { ...range, width, fps, speed }, (ratio) => { if (id === run.current) setProgress(ratio); });
      if (id !== run.current) return;
      setResult({ blob, url: URL.createObjectURL(blob) });
      setStatus('done');
      trackEvent('tool_completed', { tool: TOOL_ID.videoToGif, locale, format: 'gif' });
    } catch (cause) {
      if (id !== run.current) return;
      if (cause instanceof FfmpegLoadError) fail('network_error', ui.engine);
      else fail('processing_failed', ui.failed);
    }
  };

  const cancel = () => {
    run.current += 1;
    void releaseFfmpeg();
    setStatus('idle');
  };

  const working = status === 'working';

  return (
    <Card className="space-y-5">
      {!file ? (
        <FileUploadDropzone label={ui.upload} accept="video/*" maxSize={MAX_QUICK_VIDEO_BYTES} locale={locale} onFilesSelected={selectFile} selectedFiles={[]} helperText={ui.limit} />
      ) : (
        <>
          <VideoRangeEditor
            src={src}
            range={range}
            maxSeconds={MAX_GIF_SECONDS}
            disabled={working}
            copy={ui}
            onRange={setRange}
            onDuration={(seconds) => { setReadable(true); setRange({ start: 0, end: Math.min(5, seconds) }); }}
            onError={() => fail('unsupported_format', ui.unreadable)}
          />
          <div className="grid gap-5 md:grid-cols-3">
            <ChoiceChips label={ui.width} value={width} disabled={working} onChange={setWidth} options={[320, 480, 640].map((value) => ({ value, label: `${value} px` }))} />
            <ChoiceChips label={ui.fps} value={fps} disabled={working} onChange={setFps} options={[8, 12, 18].map((value, index) => ({ value, label: ui.fpsLabels[index] }))} />
            <ChoiceChips label={ui.speed} value={speed} disabled={working} onChange={setSpeed} options={[0.5, 1, 1.5, 2].map((value) => ({ value, label: `${value}×` }))} />
          </div>
          {working ? (
            <div className="space-y-3">
              <ProgressBar label={progress === null ? ui.loading : ui.creating} ratio={progress} />
              <Button variant="secondary" onClick={cancel}>{ui.cancel}</Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => void create()} disabled={!readable} className="flex-1 sm:flex-none">{result ? ui.again : ui.create}</Button>
              <Button variant="ghost" onClick={() => { setFile(null); setResult(null); setStatus('idle'); setError(''); }}>{ui.change}</Button>
            </div>
          )}
        </>
      )}

      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}

      {result ? (
        <div className="space-y-3 rounded-xl border border-brand-300 bg-brand-50 p-4" role="status">
          <p className="font-semibold text-slate-900">{ui.ready(formatBytes(result.blob.size))}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={result.url} alt="" className="max-h-96 max-w-full rounded-lg" />
          <Button
            onClick={() => {
              downloadBlob(result.blob, `${file?.name.replace(/\.[^.]+$/, '') || 'video'}.gif`);
              trackEvent('result_downloaded', { tool: TOOL_ID.videoToGif, locale, format: 'gif' });
            }}
            className="w-full sm:w-auto"
          >
            {ui.download}
          </Button>
          <p className="text-sm text-slate-600">{ui.largeHint}</p>
        </div>
      ) : null}
    </Card>
  );
}
