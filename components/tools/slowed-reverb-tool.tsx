'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FileUploadDropzone } from '@/components/shared/file-upload-dropzone';
import { ChoiceChips, ProgressBar, RangeField } from '@/components/tools/shared/tool-parts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { encodeProcessedAudioAsWav } from '@/lib/audio-blaster';
import { exportAudioSegment } from '@/lib/audio-editor';
import { downloadBlob } from '@/lib/download';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { formatClock } from '@/lib/quick-video';
import { MAX_SLOWED_FILE_BYTES, MAX_SLOWED_SECONDS, renderSlowedReverb, slowedReverbPresets, type SlowedReverbOptions, type SlowedReverbPresetId } from '@/lib/slowed-reverb';

type Ui = { upload: string; change: string; preset: string; presets: Record<SlowedReverbPresetId, string>; custom: string; speed: string; reverb: string; bass: string; original: string; result: string; rendering: string; download: (format: string) => string; encoding: string; tooLong: string; unreadable: string; failed: string; rights: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { upload: 'Escolha uma música ou áudio', change: 'Trocar áudio', preset: 'Efeito', presets: { slowed: 'Slowed + reverb', deep: 'Bem lento', reverb: 'Só reverb', nightcore: 'Nightcore' }, custom: 'Personalizado', speed: 'Velocidade', reverb: 'Reverb', bass: 'Grave', original: 'Original', result: 'Com o efeito', rendering: 'Aplicando o efeito', download: (format) => `Baixar ${format}`, encoding: 'Criando o MP3', tooLong: 'O áudio pode ter até 10 minutos.', unreadable: 'Não foi possível abrir este áudio. Tente MP3, WAV ou M4A.', failed: 'Não foi possível criar o arquivo. Tente baixar em WAV.', rights: 'Use áudios seus ou que você tenha permissão para editar.' },
  en: { upload: 'Choose a song or audio file', change: 'Change audio', preset: 'Effect', presets: { slowed: 'Slowed + reverb', deep: 'Extra slow', reverb: 'Reverb only', nightcore: 'Nightcore' }, custom: 'Custom', speed: 'Speed', reverb: 'Reverb', bass: 'Bass', original: 'Original', result: 'With the effect', rendering: 'Applying the effect', download: (format) => `Download ${format}`, encoding: 'Creating the MP3', tooLong: 'The audio can be up to 10 minutes long.', unreadable: 'This audio could not be opened. Try MP3, WAV, or M4A.', failed: 'The file could not be created. Try downloading as WAV.', rights: 'Use audio you own or have permission to edit.' },
  es: { upload: 'Elige una canción o audio', change: 'Cambiar audio', preset: 'Efecto', presets: { slowed: 'Slowed + reverb', deep: 'Muy lento', reverb: 'Solo reverb', nightcore: 'Nightcore' }, custom: 'Personalizado', speed: 'Velocidad', reverb: 'Reverb', bass: 'Graves', original: 'Original', result: 'Con el efecto', rendering: 'Aplicando el efecto', download: (format) => `Descargar ${format}`, encoding: 'Creando el MP3', tooLong: 'El audio puede durar hasta 10 minutos.', unreadable: 'No se pudo abrir este audio. Prueba con MP3, WAV o M4A.', failed: 'No se pudo crear el archivo. Prueba a descargarlo en WAV.', rights: 'Usa audios tuyos o que tengas permiso para editar.' },
  zh: { upload: '选择歌曲或音频', change: '更换音频', preset: '效果', presets: { slowed: '慢速 + 混响', deep: '超慢', reverb: '仅混响', nightcore: 'Nightcore' }, custom: '自定义', speed: '速度', reverb: '混响', bass: '低音', original: '原声', result: '处理后', rendering: '正在应用效果', download: (format) => `下载 ${format}`, encoding: '正在生成 MP3', tooLong: '音频最长 10 分钟。', unreadable: '无法打开该音频，请尝试 MP3、WAV 或 M4A。', failed: '无法生成文件，请尝试下载 WAV。', rights: '请使用你拥有或获准编辑的音频。' },
  fr: { upload: 'Choisissez une chanson ou un audio', change: 'Changer d’audio', preset: 'Effet', presets: { slowed: 'Slowed + reverb', deep: 'Très lent', reverb: 'Réverbe seule', nightcore: 'Nightcore' }, custom: 'Personnalisé', speed: 'Vitesse', reverb: 'Réverbe', bass: 'Basses', original: 'Original', result: 'Avec l’effet', rendering: 'Application de l’effet', download: (format) => `Télécharger en ${format}`, encoding: 'Création du MP3', tooLong: 'L’audio peut durer jusqu’à 10 minutes.', unreadable: 'Impossible d’ouvrir cet audio. Essayez MP3, WAV ou M4A.', failed: 'Le fichier n’a pas pu être créé. Essayez de le télécharger en WAV.', rights: 'Utilisez des audios qui vous appartiennent ou que vous avez le droit de modifier.' },
};

const presetIds = Object.keys(slowedReverbPresets) as SlowedReverbPresetId[];

export function SlowedReverbTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const [file, setFile] = useState<File | null>(null);
  const [buffer, setBuffer] = useState<AudioBuffer | null>(null);
  const [options, setOptions] = useState<SlowedReverbOptions>(slowedReverbPresets.slowed);
  const [originalUrl, setOriginalUrl] = useState('');
  const [output, setOutput] = useState<{ wav: File; url: string; seconds: number } | null>(null);
  const [busy, setBusy] = useState<'rendering' | 'encoding' | null>(null);
  const [error, setError] = useState('');
  const run = useRef(0);
  const startedFile = useRef<File | null>(null);

  useEffect(() => () => { if (originalUrl) URL.revokeObjectURL(originalUrl); }, [originalUrl]);
  useEffect(() => () => { if (output) URL.revokeObjectURL(output.url); }, [output]);

  const activePreset = presetIds.find((id) => {
    const preset = slowedReverbPresets[id];
    return preset.speed === options.speed && preset.reverb === options.reverb && preset.bass === options.bass;
  });

  const fail = useCallback((type: string, message: string) => {
    setBusy(null);
    setError(message);
    trackEvent('tool_error', { tool: TOOL_ID.slowedReverb, locale, error_type: type });
  }, [locale]);

  const selectFile = async (files: File[]) => {
    const next = files[0];
    if (!next) return;
    setError('');
    setOutput(null);
    setBuffer(null);
    setFile(next);
    setOriginalUrl(URL.createObjectURL(next));
    trackEvent('file_uploaded', { tool: TOOL_ID.slowedReverb, locale });
    const context = new AudioContext();
    try {
      const decoded = await context.decodeAudioData(await next.arrayBuffer());
      if (decoded.duration > MAX_SLOWED_SECONDS) {
        fail('duration_too_long', ui.tooLong);
        return;
      }
      setBuffer(decoded);
    } catch {
      fail('unsupported_format', ui.unreadable);
    } finally {
      void context.close();
    }
  };

  // Every change re-renders the preview, a moment after the last adjustment.
  useEffect(() => {
    if (!buffer || !file) return;
    const id = ++run.current;
    setBusy('rendering');
    const timer = window.setTimeout(async () => {
      try {
        if (startedFile.current !== file) {
          startedFile.current = file;
          trackEvent('tool_started', { tool: TOOL_ID.slowedReverb, locale });
        }
        const audio = await renderSlowedReverb(buffer, options);
        if (id !== run.current) return;
        const wav = encodeProcessedAudioAsWav(audio, `${file.name.replace(/\.[^.]+$/, '') || 'audio'}-slowed.wav`);
        setOutput({ wav, url: URL.createObjectURL(wav), seconds: audio.durationInSeconds });
        setBusy(null);
      } catch {
        if (id === run.current) fail('processing_failed', ui.failed);
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [buffer, fail, file, locale, options, ui.failed]);

  const download = async (format: 'mp3' | 'wav') => {
    if (!output) return;
    try {
      let result: File = output.wav;
      if (format === 'mp3') {
        setBusy('encoding');
        result = await exportAudioSegment(output.wav, { outputFormat: 'mp3', bitrateKbps: 192, startInSeconds: 0, endInSeconds: output.seconds, outputName: output.wav.name.replace(/\.wav$/, '.mp3') });
        setBusy(null);
      }
      downloadBlob(result, result.name);
      trackEvent('result_downloaded', { tool: TOOL_ID.slowedReverb, locale, format });
      trackEvent('tool_completed', { tool: TOOL_ID.slowedReverb, locale, format });
    } catch {
      fail('processing_failed', ui.failed);
    }
  };

  return (
    <Card className="space-y-5">
      {!file ? (
        <FileUploadDropzone label={ui.upload} accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" maxSize={MAX_SLOWED_FILE_BYTES} locale={locale} onFilesSelected={(files) => void selectFile(files)} selectedFiles={[]} helperText={ui.rights} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="min-w-0 truncate text-sm font-semibold text-slate-900">{file.name}</p>
            <Button variant="ghost" onClick={() => { run.current += 1; setFile(null); setBuffer(null); setOutput(null); setBusy(null); setError(''); }}>{ui.change}</Button>
          </div>
          {buffer ? (
            <>
              <ChoiceChips<SlowedReverbPresetId | 'custom'>
                label={ui.preset}
                value={activePreset ?? 'custom'}
                onChange={(id) => { if (id !== 'custom') setOptions(slowedReverbPresets[id]); }}
                options={[...presetIds.map((id) => ({ value: id, label: ui.presets[id] })), ...(activePreset ? [] : [{ value: 'custom' as const, label: ui.custom }])]}
              />
              <div className="grid gap-4 sm:grid-cols-3">
                <RangeField label={ui.speed} display={`${options.speed.toFixed(2)}×`} min={0.5} max={1.5} step={0.01} value={options.speed} onValue={(speed) => setOptions((current) => ({ ...current, speed }))} />
                <RangeField label={ui.reverb} display={`${Math.round(options.reverb * 100)}%`} min={0} max={1} step={0.05} value={options.reverb} onValue={(reverb) => setOptions((current) => ({ ...current, reverb }))} />
                <RangeField label={ui.bass} display={`+${options.bass} dB`} min={0} max={12} step={1} value={options.bass} onValue={(bass) => setOptions((current) => ({ ...current, bass }))} />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{ui.result}{output ? ` · ${formatClock(output.seconds)}` : ''}</p>
                  <audio src={output?.url} controls className="w-full" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-800">{ui.original} · {formatClock(buffer.duration)}</p>
                  <audio src={originalUrl} controls className="w-full" />
                </div>
              </div>
              {busy ? <ProgressBar label={busy === 'rendering' ? ui.rendering : ui.encoding} ratio={null} /> : null}
              <div className="flex flex-wrap gap-2">
                <Button disabled={!output || busy !== null} onClick={() => void download('mp3')} className="flex-1 sm:flex-none">{ui.download('MP3')}</Button>
                <Button variant="secondary" disabled={!output || busy !== null} onClick={() => void download('wav')} className="flex-1 sm:flex-none">{ui.download('WAV')}</Button>
              </div>
            </>
          ) : !error ? <ProgressBar label={ui.rendering} ratio={null} /> : null}
        </>
      )}
      {error ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{error}</p> : null}
    </Card>
  );
}
