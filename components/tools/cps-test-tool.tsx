'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ChoiceChips } from '@/components/tools/shared/tool-parts';
import { useBestScore } from '@/components/tools/shared/use-best-score';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

type Ui = { duration: string; seconds: (value: number) => string; start: string; clicking: string; clicks: string; cps: string; best: string; time: string; again: string; result: (cps: string, clicks: number) => string; levels: [string, string, string, string, string]; record: string; share: string; shared: string; shareText: (cps: string, seconds: number) => string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { duration: 'Duração', seconds: (value) => `${value} s`, start: 'Clique ou toque aqui para começar', clicking: 'Continue clicando!', clicks: 'Cliques', cps: 'Cliques por segundo', best: 'Seu recorde', time: 'Tempo', again: 'Tentar de novo', result: (cps, clicks) => `${cps} cliques por segundo (${clicks} cliques)`, levels: ['Dá para aquecer mais', 'Ritmo normal', 'Rápido', 'Muito rápido', 'Nível de competição'], record: 'Novo recorde!', share: 'Copiar resultado', shared: 'Copiado', shareText: (cps, seconds) => `Fiz ${cps} cliques por segundo em ${seconds} s. Consegue bater?` },
  en: { duration: 'Duration', seconds: (value) => `${value} s`, start: 'Click or tap here to start', clicking: 'Keep clicking!', clicks: 'Clicks', cps: 'Clicks per second', best: 'Your best', time: 'Time', again: 'Try again', result: (cps, clicks) => `${cps} clicks per second (${clicks} clicks)`, levels: ['Room to warm up', 'Average pace', 'Fast', 'Very fast', 'Competitive level'], record: 'New record!', share: 'Copy result', shared: 'Copied', shareText: (cps, seconds) => `I got ${cps} clicks per second in ${seconds} s. Can you beat it?` },
  es: { duration: 'Duración', seconds: (value) => `${value} s`, start: 'Haz clic o toca aquí para empezar', clicking: '¡Sigue haciendo clic!', clicks: 'Clics', cps: 'Clics por segundo', best: 'Tu récord', time: 'Tiempo', again: 'Intentar de nuevo', result: (cps, clicks) => `${cps} clics por segundo (${clicks} clics)`, levels: ['Puedes calentar más', 'Ritmo normal', 'Rápido', 'Muy rápido', 'Nivel competitivo'], record: '¡Nuevo récord!', share: 'Copiar resultado', shared: 'Copiado', shareText: (cps, seconds) => `Hice ${cps} clics por segundo en ${seconds} s. ¿Puedes superarlo?` },
  zh: { duration: '时长', seconds: (value) => `${value} 秒`, start: '点击或轻触这里开始', clicking: '继续点！', clicks: '点击数', cps: '每秒点击数', best: '你的最佳', time: '时间', again: '再试一次', result: (cps, clicks) => `每秒 ${cps} 次（共 ${clicks} 次）`, levels: ['还可以再热热身', '普通速度', '快', '非常快', '竞技水平'], record: '新纪录！', share: '复制成绩', shared: '已复制', shareText: (cps, seconds) => `我在 ${seconds} 秒内每秒点了 ${cps} 次，你能超过吗？` },
  fr: { duration: 'Durée', seconds: (value) => `${value} s`, start: 'Cliquez ou touchez ici pour commencer', clicking: 'Continuez à cliquer !', clicks: 'Clics', cps: 'Clics par seconde', best: 'Votre record', time: 'Temps', again: 'Recommencer', result: (cps, clicks) => `${cps} clics par seconde (${clicks} clics)`, levels: ['Encore un peu d’échauffement', 'Rythme normal', 'Rapide', 'Très rapide', 'Niveau compétition'], record: 'Nouveau record !', share: 'Copier le résultat', shared: 'Copié', shareText: (cps, seconds) => `J’ai fait ${cps} clics par seconde en ${seconds} s. Vous pouvez faire mieux ?` },
};

const durations = [1, 5, 10, 30, 60] as const;
type Duration = (typeof durations)[number];
type Phase = 'idle' | 'running' | 'done';
const higherIsBetter = (next: number, best: number) => next > best;
const getLevel = (cps: number): number => [4, 7, 10, 14].filter((limit) => cps >= limit).length;

export function CpsTestTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copy } = useToolCopy(TOOL_ID.cpsTest, locale);
  const [duration, setDuration] = useState<Duration>(5);
  const [phase, setPhase] = useState<Phase>('idle');
  const [clicks, setClicks] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [isRecord, setIsRecord] = useState(false);
  /** Late clicks land where the buttons appear, so they stay off for a moment after time runs out. */
  const [locked, setLocked] = useState(false);
  const startedAt = useRef(0);
  const clicksRef = useRef(0);
  const { best, submit } = useBestScore(`tools:cps-best:${duration}`, higherIsBetter);

  const finish = useCallback(() => {
    const cps = clicksRef.current / duration;
    setElapsed(duration);
    setPhase('done');
    setLocked(true);
    window.setTimeout(() => setLocked(false), 900);
    setIsRecord(submit(Number(cps.toFixed(2))));
    trackEvent('tool_completed', { tool: TOOL_ID.cpsTest, locale, mode: `${duration}s` });
  }, [duration, locale, submit]);

  useEffect(() => {
    if (phase !== 'running') return;
    let frame = 0;
    const tick = () => {
      const seconds = (performance.now() - startedAt.current) / 1000;
      if (seconds >= duration) {
        finish();
        return;
      }
      setElapsed(seconds);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [duration, finish, phase]);

  const reset = () => {
    clicksRef.current = 0;
    setClicks(0);
    setElapsed(0);
    setIsRecord(false);
    setPhase('idle');
  };

  const registerClick = () => {
    if (phase === 'done') return;
    if (phase === 'idle') {
      startedAt.current = performance.now();
      clicksRef.current = 0;
      setPhase('running');
      trackEvent('tool_started', { tool: TOOL_ID.cpsTest, locale, mode: `${duration}s` });
    }
    clicksRef.current += 1;
    setClicks(clicksRef.current);
  };

  const cps = phase === 'done' ? clicks / duration : elapsed > 0 ? clicks / Math.max(elapsed, 0.25) : 0;
  const stat = (label: string, value: string) => (
    <div className="min-w-0">
      <dt className="text-xs text-slate-600">{label}</dt>
      <dd className="text-xl font-bold tabular-nums text-slate-900 md:text-2xl">{value}</dd>
    </div>
  );

  return (
    <Card className="space-y-5">
      <ChoiceChips label={ui.duration} value={duration} disabled={phase === 'running'} onChange={(next) => { setDuration(next); reset(); }} options={durations.map((value) => ({ value, label: ui.seconds(value) }))} />

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stat(ui.time, `${(duration - elapsed).toFixed(1)} s`)}
        {stat(ui.clicks, String(clicks))}
        {stat(ui.cps, cps.toFixed(1))}
        {stat(ui.best, best === null ? '–' : best.toFixed(1))}
      </dl>

      {phase === 'done' ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-brand-300 bg-brand-50 p-5 text-center" role="status">
          {isRecord ? <p className="text-sm font-semibold text-brand-800">{ui.record}</p> : null}
          <p className="text-2xl font-bold text-slate-900 md:text-3xl">{ui.result(cps.toFixed(1), clicks)}</p>
          <p className="text-slate-700">{ui.levels[getLevel(cps)]}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button onClick={reset} disabled={locked}>{ui.again}</Button>
            <Button variant="secondary" disabled={locked} onClick={() => void copy(`${ui.shareText(cps.toFixed(1), duration)} ${window.location.origin}${window.location.pathname}`, 'share', 'share_text')}>
              {copiedId === 'share' ? ui.shared : ui.share}
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onPointerDown={(event: PointerEvent) => {
            event.preventDefault();
            registerClick();
          }}
          onKeyDown={(event) => {
            if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
            event.preventDefault();
            registerClick();
          }}
          className={cn(
            'flex min-h-64 w-full touch-manipulation select-none items-center justify-center rounded-xl border-2 p-5 text-center text-xl font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
            phase === 'running' ? 'border-brand-600 bg-brand-600 text-white active:bg-brand-700' : 'border-dashed border-brand-300 bg-brand-50 text-brand-800 hover:bg-brand-100',
          )}
        >
          {phase === 'running' ? ui.clicking : ui.start}
        </button>
      )}
    </Card>
  );
}
