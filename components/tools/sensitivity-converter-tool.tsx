'use client';

import { useMemo, useState } from 'react';
import { CopyFailedNotice, CopyTile } from '@/components/tools/shared/tool-parts';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { TOOL_ID } from '@/lib/analytics';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';
import { convertSensitivity, getCmPer360, getSensitivityGame, roundSensitivity, sensitivityGames, type SensitivityGameId } from '@/lib/sensitivity';

type Ui = { game: string; sensitivity: string; dpi: string; newDpi: string; newDpiHint: string; invalid: string; results: string; hint: string; cm: string; edpi: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { game: 'Jogo de onde você vem', sensitivity: 'Sua sensibilidade', dpi: 'DPI do mouse', newDpi: 'Novo DPI', newDpiHint: 'Só mude se for trocar o DPI também.', invalid: 'Digite uma sensibilidade e um DPI maiores que zero.', results: 'Sensibilidade nos outros jogos', hint: 'Toque em um jogo para copiar o valor.', cm: 'Mouse para girar 360°', edpi: 'eDPI' },
  en: { game: 'Game you come from', sensitivity: 'Your sensitivity', dpi: 'Mouse DPI', newDpi: 'New DPI', newDpiHint: 'Change it only if you are switching DPI too.', invalid: 'Enter a sensitivity and a DPI above zero.', results: 'Your sensitivity in other games', hint: 'Tap a game to copy the value.', cm: 'Mouse travel for 360°', edpi: 'eDPI' },
  es: { game: 'Juego del que vienes', sensitivity: 'Tu sensibilidad', dpi: 'DPI del mouse', newDpi: 'Nuevo DPI', newDpiHint: 'Cámbialo solo si también cambias de DPI.', invalid: 'Escribe una sensibilidad y un DPI mayores que cero.', results: 'Tu sensibilidad en otros juegos', hint: 'Toca un juego para copiar el valor.', cm: 'Recorrido del mouse para 360°', edpi: 'eDPI' },
  zh: { game: '原来的游戏', sensitivity: '你的灵敏度', dpi: '鼠标 DPI', newDpi: '新 DPI', newDpiHint: '只有同时更换 DPI 时才需要修改。', invalid: '请输入大于零的灵敏度和 DPI。', results: '在其他游戏中的灵敏度', hint: '点按游戏即可复制数值。', cm: '转 360° 所需鼠标距离', edpi: 'eDPI' },
  fr: { game: 'Jeu de départ', sensitivity: 'Votre sensibilité', dpi: 'DPI de la souris', newDpi: 'Nouveau DPI', newDpiHint: 'À modifier seulement si vous changez aussi de DPI.', invalid: 'Entrez une sensibilité et un DPI supérieurs à zéro.', results: 'Votre sensibilité dans les autres jeux', hint: 'Touchez un jeu pour copier la valeur.', cm: 'Distance de souris pour 360°', edpi: 'eDPI' },
};

const parse = (value: string): number => Number(value.replace(',', '.'));

export function SensitivityConverterTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copyFailed, copy, markStarted } = useToolCopy(TOOL_ID.sensitivityConverter, locale);
  const [game, setGame] = useState<SensitivityGameId>('cs2');
  const [sensitivity, setSensitivity] = useState('1');
  const [dpi, setDpi] = useState('800');
  const [newDpi, setNewDpi] = useState('');

  const value = parse(sensitivity);
  const fromDpi = parse(dpi);
  const toDpi = newDpi.trim() ? parse(newDpi) : fromDpi;
  const valid = [value, fromDpi, toDpi].every((item) => Number.isFinite(item) && item > 0);

  const results = useMemo(
    () => (valid ? sensitivityGames.filter(({ id }) => id !== game).map(({ id, name }) => ({ id, name, value: roundSensitivity(convertSensitivity(value, game, id, fromDpi, toDpi), id) })) : []),
    [fromDpi, game, toDpi, valid, value],
  );

  const field = (label: string, current: string, onChange: (next: string) => void, options: { placeholder?: string; hint?: string } = {}) => (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <Input inputMode="decimal" autoComplete="off" value={current} placeholder={options.placeholder} onChange={(event) => { markStarted(); onChange(event.target.value); }} />
      {options.hint ? <span className="block text-xs text-slate-600">{options.hint}</span> : null}
    </label>
  );

  return (
    <Card className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-800">{ui.game}</span>
          <Select value={game} onChange={(event) => { markStarted(); setGame(event.target.value as SensitivityGameId); }}>
            {sensitivityGames.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </Select>
        </label>
        {field(ui.sensitivity, sensitivity, setSensitivity)}
        {field(ui.dpi, dpi, setDpi)}
        {field(ui.newDpi, newDpi, setNewDpi, { placeholder: dpi, hint: ui.newDpiHint })}
      </div>

      {valid ? (
        <>
          <dl className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:max-w-md">
            <div>
              <dt className="text-xs text-slate-600">{ui.cm}</dt>
              <dd className="text-xl font-bold tabular-nums text-slate-900">{getCmPer360(value, game, fromDpi).toFixed(1)} cm</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-600">{ui.edpi} · {getSensitivityGame(game).name}</dt>
              <dd className="text-xl font-bold tabular-nums text-slate-900">{Number((value * fromDpi).toFixed(1))}</dd>
            </div>
          </dl>
          <div className="space-y-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{ui.results}</h3>
              <p className="text-sm text-slate-600">{ui.hint}</p>
            </div>
            <div className="grid gap-2 min-[420px]:grid-cols-2 lg:grid-cols-4">
              {results.map((item) => (
                <CopyTile key={item.id} value={item.value} caption={item.name} copied={copiedId === item.id} onCopy={() => void copy(item.value, item.id, item.id)}>
                  <span className="text-2xl font-bold tabular-nums">{item.value}</span>
                </CopyTile>
              ))}
            </div>
          </div>
          {copyFailed ? <CopyFailedNotice locale={locale} /> : null}
        </>
      ) : (
        <p role="alert" className="text-sm font-medium text-rose-700">{ui.invalid}</p>
      )}
    </Card>
  );
}
