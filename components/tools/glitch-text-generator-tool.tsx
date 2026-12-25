'use client';

import { useMemo, useState } from 'react';
import { Check, Copy, Shuffle } from 'lucide-react';
import { CopyFailedNotice, getCommonCopy, RangeField } from '@/components/tools/shared/tool-parts';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TOOL_ID } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { buildGlitchText, cleanGlitchText, MAX_GLITCH_INPUT } from '@/lib/glitch-text';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

type Direction = 'above' | 'middle' | 'below';
type Ui = { input: string; placeholder: string; sample: string; intensity: string; directions: string; direction: Record<Direction, string>; again: string; clean: string; result: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { input: 'Seu texto', placeholder: 'Digite ou cole aqui', sample: 'texto bugado', intensity: 'Intensidade', directions: 'Onde bagunçar', direction: { above: 'Acima', middle: 'No meio', below: 'Abaixo' }, again: 'Gerar outro', clean: 'Limpar texto bugado', result: 'Resultado' },
  en: { input: 'Your text', placeholder: 'Type or paste here', sample: 'glitch text', intensity: 'Intensity', directions: 'Where to glitch', direction: { above: 'Above', middle: 'Middle', below: 'Below' }, again: 'Generate another', clean: 'Clean glitched text', result: 'Result' },
  es: { input: 'Tu texto', placeholder: 'Escribe o pega aquí', sample: 'texto glitch', intensity: 'Intensidad', directions: 'Dónde distorsionar', direction: { above: 'Arriba', middle: 'En medio', below: 'Abajo' }, again: 'Generar otro', clean: 'Limpiar texto glitch', result: 'Resultado' },
  zh: { input: '你的文字', placeholder: '在此输入或粘贴', sample: 'glitch text', intensity: '强度', directions: '乱码位置', direction: { above: '上方', middle: '中间', below: '下方' }, again: '换一个', clean: '清理乱码文字', result: '结果' },
  fr: { input: 'Votre texte', placeholder: 'Tapez ou collez ici', sample: 'texte glitch', intensity: 'Intensité', directions: 'Où déformer', direction: { above: 'Au-dessus', middle: 'Au milieu', below: 'En dessous' }, again: 'En générer un autre', clean: 'Nettoyer un texte glitch', result: 'Résultat' },
};

export function GlitchTextGeneratorTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const common = getCommonCopy(locale);
  const { copiedId, copyFailed, copy, markStarted } = useToolCopy(TOOL_ID.glitchTextGenerator, locale);
  const [text, setText] = useState('');
  const [intensity, setIntensity] = useState(4);
  const [seed, setSeed] = useState(7);
  const [directions, setDirections] = useState<Record<Direction, boolean>>({ above: true, middle: true, below: true });

  const source = text.trim() ? text : ui.sample;
  const result = useMemo(() => buildGlitchText(cleanGlitchText(source), { ...directions, intensity, seed }), [directions, intensity, seed, source]);

  return (
    <Card className="space-y-5">
      <label className="block space-y-2">
        <span className="text-sm font-semibold text-slate-800">{ui.input}</span>
        <Textarea
          value={text}
          onChange={(event) => {
            markStarted();
            setText(event.target.value.slice(0, MAX_GLITCH_INPUT * 8));
          }}
          placeholder={ui.placeholder}
          rows={2}
        />
      </label>

      <div className="grid gap-5 md:grid-cols-2">
        <RangeField label={ui.intensity} display={String(intensity)} min={1} max={10} step={1} value={intensity} onValue={setIntensity} />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-slate-800">{ui.directions}</p>
          <div role="group" aria-label={ui.directions} className="flex flex-wrap gap-2">
            {(['above', 'middle', 'below'] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                aria-pressed={directions[direction]}
                onClick={() => setDirections((current) => {
                  const next = { ...current, [direction]: !current[direction] };
                  return next.above || next.middle || next.below ? next : current;
                })}
                className={cn(
                  'min-h-10 rounded-full border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  directions[direction] ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {ui.direction[direction]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-brand-200 bg-brand-50 px-4 py-16 text-center" aria-label={ui.result}>
        <p className="break-words text-2xl leading-loose text-slate-900 [overflow-wrap:anywhere] md:text-3xl md:leading-loose">{result}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void copy(result, 'result')} className="flex-1 sm:flex-none">
          {copiedId === 'result' ? <Check className="mr-1.5 h-4 w-4" aria-hidden="true" /> : <Copy className="mr-1.5 h-4 w-4" aria-hidden="true" />}
          {copiedId === 'result' ? common.copied : common.copy}
        </Button>
        <Button variant="secondary" onClick={() => setSeed((current) => current + 1)} className="flex-1 sm:flex-none">
          <Shuffle className="mr-1.5 h-4 w-4" aria-hidden="true" />
          {ui.again}
        </Button>
        <Button variant="ghost" onClick={() => setText(cleanGlitchText(text))} disabled={!text || cleanGlitchText(text) === text.normalize('NFC')}>
          {ui.clean}
        </Button>
      </div>
      {copyFailed ? <CopyFailedNotice locale={locale} /> : null}
    </Card>
  );
}
