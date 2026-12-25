'use client';

import { useEffect, useMemo, useState } from 'react';
import { CopyFailedNotice, CopyTile, getCommonCopy } from '@/components/tools/shared/tool-parts';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { TOOL_ID } from '@/lib/analytics';
import { buildDiscordTimestamp, discordTimestampStyles, previewDiscordTimestamp, toLocalInputValue, type DiscordTimestampStyle } from '@/lib/discord-timestamp';
import { type AppLocale, type Localized, localeMetadata, pickLocale } from '@/lib/i18n/config';

type Ui = { when: string; zone: (zone: string) => string; quick: Record<'now' | 'hour' | 'day' | 'week', string>; hint: string; message: string; messagePlaceholder: string; withMessage: string; styles: Record<DiscordTimestampStyle, string> };

const uiByLocale: Localized<Ui> = {
  'pt-br': { when: 'Data e hora', zone: (zone) => `No seu fuso: ${zone}. Cada pessoa vê no fuso dela.`, quick: { now: 'Agora', hour: '+1 hora', day: '+1 dia', week: '+1 semana' }, hint: 'Toque no formato para copiar o código e cole no Discord.', message: 'Texto antes do horário (opcional)', messagePlaceholder: 'Exemplo: O campeonato começa', withMessage: 'O texto vai junto na cópia.', styles: { R: 'Contagem regressiva', F: 'Data completa com dia da semana', f: 'Data e hora', D: 'Data por extenso', d: 'Data curta', T: 'Hora com segundos', t: 'Só a hora' } },
  en: { when: 'Date and time', zone: (zone) => `In your time zone: ${zone}. Everyone sees it in their own.`, quick: { now: 'Now', hour: '+1 hour', day: '+1 day', week: '+1 week' }, hint: 'Tap a format to copy the code, then paste it in Discord.', message: 'Text before the time (optional)', messagePlaceholder: 'Example: The tournament starts', withMessage: 'The text is included in the copy.', styles: { R: 'Countdown', F: 'Full date with weekday', f: 'Date and time', D: 'Long date', d: 'Short date', T: 'Time with seconds', t: 'Time only' } },
  es: { when: 'Fecha y hora', zone: (zone) => `En tu zona horaria: ${zone}. Cada persona la ve en la suya.`, quick: { now: 'Ahora', hour: '+1 hora', day: '+1 día', week: '+1 semana' }, hint: 'Toca un formato para copiar el código y pégalo en Discord.', message: 'Texto antes de la hora (opcional)', messagePlaceholder: 'Ejemplo: El torneo empieza', withMessage: 'El texto se incluye en la copia.', styles: { R: 'Cuenta regresiva', F: 'Fecha completa con día', f: 'Fecha y hora', D: 'Fecha larga', d: 'Fecha corta', T: 'Hora con segundos', t: 'Solo la hora' } },
  zh: { when: '日期和时间', zone: (zone) => `你的时区：${zone}。每个人都会看到自己时区的时间。`, quick: { now: '现在', hour: '+1 小时', day: '+1 天', week: '+1 周' }, hint: '点按格式即可复制代码，然后粘贴到 Discord。', message: '时间前的文字（可选）', messagePlaceholder: '例如：比赛开始于', withMessage: '复制时会包含这段文字。', styles: { R: '倒计时', F: '完整日期（含星期）', f: '日期和时间', D: '长日期', d: '短日期', T: '时间（含秒）', t: '仅时间' } },
  fr: { when: 'Date et heure', zone: (zone) => `Dans votre fuseau : ${zone}. Chacun la voit dans le sien.`, quick: { now: 'Maintenant', hour: '+1 heure', day: '+1 jour', week: '+1 semaine' }, hint: 'Touchez un format pour copier le code, puis collez-le dans Discord.', message: 'Texte avant l’heure (facultatif)', messagePlaceholder: 'Exemple : Le tournoi commence', withMessage: 'Le texte est inclus dans la copie.', styles: { R: 'Compte à rebours', F: 'Date complète avec le jour', f: 'Date et heure', D: 'Date longue', d: 'Date courte', T: 'Heure avec secondes', t: 'Heure seule' } },
};

const quickOffsets = { now: 0, hour: 3_600_000, day: 86_400_000, week: 604_800_000 } as const;

export function DiscordTimestampTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copyFailed, copy, markStarted } = useToolCopy(TOOL_ID.discordTimestamp, locale);
  const [value, setValue] = useState(() => toLocalInputValue(new Date(Date.now() + 3_600_000)));
  const [message, setMessage] = useState('');
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const date = useMemo(() => new Date(value), [value]);
  const valid = !Number.isNaN(date.getTime());
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const prefix = message.trim() ? `${message.trim()} ` : '';

  return (
    <Card className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-800">{ui.when}</span>
          <Input type="datetime-local" value={value} onChange={(event) => { markStarted(); setValue(event.target.value); }} />
          <span className="block text-xs text-slate-600">{ui.zone(zone)}</span>
        </label>
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-800">{ui.message}</span>
          <Input value={message} maxLength={200} placeholder={ui.messagePlaceholder} onChange={(event) => setMessage(event.target.value)} />
          <span className="block text-xs text-slate-600">{ui.withMessage}</span>
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(quickOffsets) as Array<keyof typeof quickOffsets>).map((key) => (
          <Button key={key} variant="secondary" onClick={() => { markStarted(); setValue(toLocalInputValue(new Date(Date.now() + quickOffsets[key]))); }}>
            {ui.quick[key]}
          </Button>
        ))}
      </div>
      {copyFailed ? <CopyFailedNotice locale={locale} /> : <p className="text-sm text-slate-600" aria-live="polite">{copiedId ? getCommonCopy(locale).copied : ui.hint}</p>}
      {valid ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {discordTimestampStyles.map((style) => {
            const code = buildDiscordTimestamp(date, style);
            return (
              <CopyTile key={style} value={code} caption={ui.styles[style]} copied={copiedId === style} onCopy={() => void copy(`${prefix}${code}`, style, `style_${style === style.toLowerCase() ? style : `${style.toLowerCase()}_long`}`)}>
                <span className="block text-base font-semibold">{previewDiscordTimestamp(date, style, localeMetadata[locale].htmlLang, now)}</span>
                <code className="block font-mono text-xs text-slate-500">{code}</code>
              </CopyTile>
            );
          })}
        </div>
      ) : null}
    </Card>
  );
}
