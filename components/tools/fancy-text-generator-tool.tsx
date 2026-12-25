'use client';

import { useMemo, useState } from 'react';
import { ChoiceChips, CopyFailedNotice, CopyTile, getCommonCopy } from '@/components/tools/shared/tool-parts';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { TOOL_ID } from '@/lib/analytics';
import { buildFancyTexts, MAX_FANCY_INPUT } from '@/lib/fancy-text';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

type Group = 'all' | 'letters' | 'shapes' | 'effects' | 'decorated';
type Ui = { input: string; placeholder: string; sample: string; group: string; groups: Record<Group, string>; hint: string; count: (used: number, max: number) => string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { input: 'Seu texto', placeholder: 'Digite ou cole aqui', sample: 'Seu texto aqui', group: 'Mostrar', groups: { all: 'Todas', letters: 'Letras', shapes: 'Bolhas e quadrados', effects: 'Efeitos', decorated: 'Com enfeites' }, hint: 'Toque em um estilo para copiar.', count: (used, max) => `${used}/${max}` },
  en: { input: 'Your text', placeholder: 'Type or paste here', sample: 'Your text here', group: 'Show', groups: { all: 'All', letters: 'Letters', shapes: 'Bubbles and squares', effects: 'Effects', decorated: 'Decorated' }, hint: 'Tap a style to copy it.', count: (used, max) => `${used}/${max}` },
  es: { input: 'Tu texto', placeholder: 'Escribe o pega aquí', sample: 'Tu texto aquí', group: 'Mostrar', groups: { all: 'Todas', letters: 'Letras', shapes: 'Burbujas y cuadros', effects: 'Efectos', decorated: 'Con adornos' }, hint: 'Toca un estilo para copiarlo.', count: (used, max) => `${used}/${max}` },
  zh: { input: '你的文字', placeholder: '在此输入或粘贴（英文字母效果最佳）', sample: 'Your text here', group: '显示', groups: { all: '全部', letters: '字母', shapes: '气泡与方块', effects: '特效', decorated: '带装饰' }, hint: '点按任意样式即可复制。', count: (used, max) => `${used}/${max}` },
  fr: { input: 'Votre texte', placeholder: 'Tapez ou collez ici', sample: 'Votre texte ici', group: 'Afficher', groups: { all: 'Tous', letters: 'Lettres', shapes: 'Bulles et carrés', effects: 'Effets', decorated: 'Décorés' }, hint: 'Touchez un style pour le copier.', count: (used, max) => `${used}/${max}` },
};

const groupById: Record<string, Exclude<Group, 'all' | 'letters'>> = {
  bubbles: 'shapes', 'black-bubbles': 'shapes', squares: 'shapes', 'black-squares': 'shapes',
  strike: 'effects', underline: 'effects', slash: 'effects', dots: 'effects', 'upside-down': 'effects', spaced: 'effects', wide: 'effects',
  sparkles: 'decorated', brackets: 'decorated', hearts: 'decorated',
};

export function FancyTextGeneratorTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copyFailed, copy, markStarted } = useToolCopy(TOOL_ID.fancyTextGenerator, locale);
  const [text, setText] = useState('');
  const [group, setGroup] = useState<Group>('all');

  const results = useMemo(
    () => buildFancyTexts(text.trim() ? text : ui.sample).filter(({ id }) => group === 'all' || (groupById[id] ?? 'letters') === group),
    [group, text, ui.sample],
  );

  return (
    <Card className="space-y-4">
      <label className="block space-y-2">
        <span className="flex items-baseline justify-between text-sm">
          <span className="font-semibold text-slate-800">{ui.input}</span>
          <span className="tabular-nums text-xs text-slate-500">{ui.count(Array.from(text).length, MAX_FANCY_INPUT)}</span>
        </span>
        <Textarea
          value={text}
          onChange={(event) => {
            markStarted();
            setText(Array.from(event.target.value).slice(0, MAX_FANCY_INPUT).join(''));
          }}
          placeholder={ui.placeholder}
          rows={2}
        />
      </label>
      <ChoiceChips label={ui.group} value={group} onChange={setGroup} options={(Object.keys(ui.groups) as Group[]).map((value) => ({ value, label: ui.groups[value] }))} />
      {copyFailed ? <CopyFailedNotice locale={locale} /> : <p className="text-sm text-slate-600" aria-live="polite">{copiedId ? getCommonCopy(locale).copied : ui.hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {results.map(({ id, value }) => (
          <CopyTile key={id} value={value} copied={copiedId === id} onCopy={() => void copy(value, id, id)} />
        ))}
      </div>
    </Card>
  );
}
