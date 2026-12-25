'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { useBestScore } from '@/components/tools/shared/use-best-score';
import { useToolCopy } from '@/components/tools/shared/use-tool-copy';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trackEvent, TOOL_ID } from '@/lib/analytics';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

type Ui = { start: string; startHint: string; wait: string; now: string; early: string; earlyHint: string; next: string; round: (current: number, total: number) => string; average: string; best: string; attempts: string; again: string; share: string; shared: string; shareText: (ms: number) => string; levels: [string, string, string, string]; record: string };

const uiByLocale: Localized<Ui> = {
  'pt-br': { start: 'Clique ou toque para começar', startHint: 'São 5 rodadas. Espere o verde e clique o mais rápido que puder.', wait: 'Espere o verde...', now: 'Clique!', early: 'Cedo demais', earlyHint: 'Clique para repetir a rodada.', next: 'Clique para a próxima rodada', round: (current, total) => `Rodada ${current} de ${total}`, average: 'Média', best: 'Seu recorde', attempts: 'Rodadas', again: 'Jogar de novo', share: 'Copiar resultado', shared: 'Copiado', shareText: (ms) => `Meu tempo de reação: ${ms} ms. Consegue bater?`, levels: ['Reflexo de jogador profissional', 'Muito bom', 'Na média', 'Dá para melhorar com treino'], record: 'Novo recorde!' },
  en: { start: 'Click or tap to start', startHint: 'There are 5 rounds. Wait for green, then click as fast as you can.', wait: 'Wait for green...', now: 'Click!', early: 'Too soon', earlyHint: 'Click to repeat the round.', next: 'Click for the next round', round: (current, total) => `Round ${current} of ${total}`, average: 'Average', best: 'Your best', attempts: 'Rounds', again: 'Play again', share: 'Copy result', shared: 'Copied', shareText: (ms) => `My reaction time: ${ms} ms. Can you beat it?`, levels: ['Pro gamer reflexes', 'Very good', 'Around average', 'Practice will help'], record: 'New record!' },
  es: { start: 'Haz clic o toca para empezar', startHint: 'Son 5 rondas. Espera el verde y haz clic lo más rápido que puedas.', wait: 'Espera el verde...', now: '¡Clic!', early: 'Demasiado pronto', earlyHint: 'Haz clic para repetir la ronda.', next: 'Haz clic para la siguiente ronda', round: (current, total) => `Ronda ${current} de ${total}`, average: 'Promedio', best: 'Tu récord', attempts: 'Rondas', again: 'Jugar de nuevo', share: 'Copiar resultado', shared: 'Copiado', shareText: (ms) => `Mi tiempo de reacción: ${ms} ms. ¿Puedes superarlo?`, levels: ['Reflejos de jugador profesional', 'Muy bueno', 'En el promedio', 'Mejora con la práctica'], record: '¡Nuevo récord!' },
  zh: { start: '点击或轻触开始', startHint: '共 5 轮。等变成绿色后，尽快点击。', wait: '等待绿色…', now: '点击！', early: '太早了', earlyHint: '点击重新进行本轮。', next: '点击进入下一轮', round: (current, total) => `第 ${current} 轮，共 ${total} 轮`, average: '平均', best: '你的最佳', attempts: '各轮成绩', again: '再玩一次', share: '复制成绩', shared: '已复制', shareText: (ms) => `我的反应时间：${ms} 毫秒，你能更快吗？`, levels: ['职业选手级反应', '非常好', '平均水平', '多练习会更快'], record: '新纪录！' },
  fr: { start: 'Cliquez ou touchez pour commencer', startHint: 'Il y a 5 manches. Attendez le vert, puis cliquez le plus vite possible.', wait: 'Attendez le vert…', now: 'Cliquez !', early: 'Trop tôt', earlyHint: 'Cliquez pour refaire la manche.', next: 'Cliquez pour la manche suivante', round: (current, total) => `Manche ${current} sur ${total}`, average: 'Moyenne', best: 'Votre record', attempts: 'Manches', again: 'Rejouer', share: 'Copier le résultat', shared: 'Copié', shareText: (ms) => `Mon temps de réaction : ${ms} ms. Vous pouvez faire mieux ?`, levels: ['Réflexes de joueur pro', 'Très bon', 'Dans la moyenne', 'L’entraînement aidera'], record: 'Nouveau record !' },
};

const ROUNDS = 5;
type Phase = 'idle' | 'waiting' | 'go' | 'early' | 'result' | 'done';
const lowerIsBetter = (next: number, best: number) => next < best;
const getLevel = (ms: number): number => [190, 230, 290].filter((limit) => ms >= limit).length;

export function ReactionTimeTestTool({ locale = 'pt-br' }: Readonly<{ locale?: AppLocale }>) {
  const ui = pickLocale(uiByLocale, locale);
  const { copiedId, copy } = useToolCopy(TOOL_ID.reactionTimeTest, locale);
  const { best, submit } = useBestScore('tools:reaction-best', lowerIsBetter);
  const [phase, setPhase] = useState<Phase>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const [isRecord, setIsRecord] = useState(false);
  const goAt = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const beginRound = useCallback(() => {
    setPhase('waiting');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setPhase('go');
      // Start counting when the green is really on screen, not when React was asked to draw it.
      requestAnimationFrame(() => requestAnimationFrame((now) => { goAt.current = now; }));
    }, 1200 + Math.random() * 2800);
    goAt.current = 0;
  }, []);

  const press = (at: number) => {
    if (phase === 'idle') {
      trackEvent('tool_started', { tool: TOOL_ID.reactionTimeTest, locale });
      beginRound();
    } else if (phase === 'waiting' || (phase === 'go' && !goAt.current)) {
      window.clearTimeout(timer.current);
      setPhase('early');
    } else if (phase === 'go') {
      const next = [...times, Math.max(1, Math.round(at - goAt.current))];
      setTimes(next);
      if (next.length < ROUNDS) {
        setPhase('result');
        return;
      }
      const average = Math.round(next.reduce((sum, item) => sum + item, 0) / next.length);
      setIsRecord(submit(average));
      setPhase('done');
      trackEvent('tool_completed', { tool: TOOL_ID.reactionTimeTest, locale });
    } else if (phase === 'early' || phase === 'result') {
      beginRound();
    }
  };

  const restart = () => {
    setTimes([]);
    setIsRecord(false);
    setPhase('idle');
  };

  const average = times.length ? Math.round(times.reduce((sum, item) => sum + item, 0) / times.length) : 0;
  const last = times.at(-1) ?? 0;
  const content = {
    idle: [ui.start, ui.startHint],
    waiting: [ui.wait, ui.round(times.length + 1, ROUNDS)],
    go: [ui.now, ''],
    early: [ui.early, ui.earlyHint],
    result: [`${last} ms`, ui.next],
    done: ['', ''],
  }[phase];

  return (
    <Card className="space-y-5">
      {phase === 'done' ? (
        <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-brand-300 bg-brand-50 p-5 text-center" role="status">
          {isRecord ? <p className="text-sm font-semibold text-brand-800">{ui.record}</p> : null}
          <p className="text-sm text-slate-600">{ui.average}</p>
          <p className="text-4xl font-bold tabular-nums text-slate-900">{average} ms</p>
          <p className="text-slate-700">{ui.levels[getLevel(average)]}</p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button onClick={restart}>{ui.again}</Button>
            <Button variant="secondary" onClick={() => void copy(`${ui.shareText(average)} ${window.location.origin}${window.location.pathname}`, 'share', 'share_text')}>
              {copiedId === 'share' ? ui.shared : ui.share}
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onPointerDown={(event: PointerEvent) => {
            event.preventDefault();
            press(event.timeStamp);
          }}
          onKeyDown={(event) => {
            if (event.repeat || (event.key !== ' ' && event.key !== 'Enter')) return;
            event.preventDefault();
            press(event.timeStamp);
          }}
          aria-live="assertive"
          className={cn(
            'flex min-h-72 w-full touch-manipulation select-none flex-col items-center justify-center gap-2 rounded-xl border-2 p-5 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2',
            phase === 'go' && 'border-emerald-600 bg-emerald-600 text-white',
            phase === 'waiting' && 'border-slate-300 bg-slate-200 text-slate-800',
            phase === 'early' && 'border-rose-200 bg-rose-50 text-rose-800',
            (phase === 'idle' || phase === 'result') && 'border-dashed border-brand-300 bg-brand-50 text-brand-800',
          )}
        >
          <span className="text-2xl font-bold tabular-nums md:text-3xl">{content[0]}</span>
          <span className="max-w-md text-sm md:text-base">{content[1]}</span>
        </button>
      )}

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-slate-600">{ui.average}</dt>
          <dd className="text-xl font-bold tabular-nums text-slate-900">{times.length ? `${average} ms` : '–'}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-600">{ui.best}</dt>
          <dd className="text-xl font-bold tabular-nums text-slate-900">{best === null ? '–' : `${best} ms`}</dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-xs text-slate-600">{ui.attempts}</dt>
          <dd className="text-base font-medium tabular-nums text-slate-900">{times.length ? times.map((time) => `${time}`).join(' · ') : '–'}</dd>
        </div>
      </dl>
    </Card>
  );
}
