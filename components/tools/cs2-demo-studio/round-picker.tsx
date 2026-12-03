'use client';

import { Layers2, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCs2DemoStudioCopy } from '@/data/content/cs2-demo-studio';
import type { AppLocale } from '@/lib/i18n/config';
import type { Cs2DemoRecord, Cs2StudioRound } from '@/features/cs2-demo-studio/core/types';

type RoundPickerProps = {
  record: Cs2DemoRecord;
  locale: AppLocale;
  theme: 'light' | 'dark';
  selectedRoundNumber: number;
  onSelectRound: (round: Cs2StudioRound) => void;
  onAddToCompare: (round: Cs2StudioRound) => void;
};

export function Cs2RoundPicker({ record, locale, theme, selectedRoundNumber, onSelectRound, onAddToCompare }: RoundPickerProps) {
  const copy = getCs2DemoStudioCopy(locale);
  const isDark = theme === 'dark';
  const title = isDark ? 'text-slate-100' : 'text-slate-900';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const border = isDark ? 'border-slate-800' : 'border-slate-200';

  return (
    <section className="min-w-0" aria-label={copy.rounds}>
      <h3 className={`mb-2 text-sm font-semibold ${title}`}>{copy.rounds} <span className={`font-normal ${muted}`}>({record.rounds.length})</span></h3>
      {record.rounds.length === 0 ? (
        <p className={`rounded-lg border border-dashed px-3 py-4 text-sm ${border} ${muted}`}>{copy.noEvents}</p>
      ) : (
        <ul className={`max-h-[360px] min-w-0 divide-y overflow-y-auto rounded-lg border ${border} ${isDark ? 'divide-slate-800 bg-slate-900' : 'divide-slate-200 bg-white'}`}>
          {record.rounds.map((round) => {
            const winner = round.winnerTeamNumber
              ? record.teams.find((team) => team.id === round.winnerTeamNumber)?.name
              : undefined;
            const eventCount = record.events.filter((event) => event.roundNumber === round.number).length;
            const selected = selectedRoundNumber === round.number;
            return (
              <li key={round.id} className={`flex min-w-0 items-center gap-1 px-2 py-1.5 ${selected ? isDark ? 'bg-slate-800' : 'bg-brand-50' : ''}`}>
                <button
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = 'copy';
                    event.dataTransfer.setData('application/x-cs2studio-round', JSON.stringify({ matchId: record.id, roundNumber: round.number }));
                    event.dataTransfer.setData('text/plain', `${record.mapName} · ${copy.round} ${round.number}`);
                  }}
                  onClick={() => onSelectRound(round)}
                  className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-2 py-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  aria-current={selected ? 'true' : undefined}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-md font-mono text-xs font-semibold ${selected ? 'bg-brand-600 text-white' : isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'}`}>
                    {round.number}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-sm font-medium ${title}`}>{winner || `${copy.round} ${round.number}`}</span>
                    <span className={`mt-0.5 block truncate text-xs ${muted}`}>
                      {winner ? `${copy.round} ${round.number}` : copy.unknown} · {eventCount} {copy.timelineTitle.toLocaleLowerCase()}
                    </span>
                  </span>
                </button>
                <Button
                  variant={isDark ? 'media' : 'ghost'}
                  shape="icon"
                  className="h-8 w-8 shrink-0"
                  title={copy.placeRound}
                  aria-label={`${copy.placeRound}: ${copy.round} ${round.number}`}
                  onClick={() => onAddToCompare(round)}
                >
                  <Layers2 size={14} aria-hidden="true" />
                </Button>
                <Button
                  variant={isDark ? 'media' : 'ghost'}
                  shape="icon"
                  className="h-8 w-8 shrink-0"
                  title={copy.openReplay}
                  aria-label={`${copy.openReplay}: ${copy.round} ${round.number}`}
                  onClick={() => onSelectRound(round)}
                >
                  <Play size={14} aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
