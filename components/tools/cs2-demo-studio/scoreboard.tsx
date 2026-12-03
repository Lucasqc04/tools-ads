'use client';

import { useMemo } from 'react';
import { getCs2DemoStudioCopy } from '@/data/content/cs2-demo-studio';
import type { AppLocale } from '@/lib/i18n/config';
import type { Cs2DemoRecord, Cs2StudioTeam } from '@/features/cs2-demo-studio/core/types';
import { getCs2PlayerMatchStats } from '@/features/cs2-demo-studio/core/statistics';

type ScoreboardProps = {
  record: Cs2DemoRecord;
  locale: AppLocale;
  theme: 'light' | 'dark';
  selectedPlayerId?: string;
  onSelectPlayer?: (playerId: string) => void;
};

const scoreForTeam = (team: Cs2StudioTeam | undefined) => team ? team.score : '—';

export function Cs2Scoreboard({ record, locale, theme, selectedPlayerId, onSelectPlayer }: ScoreboardProps) {
  const copy = getCs2DemoStudioCopy(locale);
  const isDark = theme === 'dark';
  const title = isDark ? 'text-slate-100' : 'text-slate-900';
  const muted = isDark ? 'text-slate-400' : 'text-slate-500';
  const border = isDark ? 'border-slate-800' : 'border-slate-200';
  const teamT = record.teams.find((team) => team.id === 2);
  const teamCt = record.teams.find((team) => team.id === 3);
  const playerStats = useMemo(() => getCs2PlayerMatchStats(record), [record]);
  const players = [...record.players].sort((a, b) => {
    const kdDiffA = a.kills - a.deaths;
    const kdDiffB = b.kills - b.deaths;
    return kdDiffB - kdDiffA || b.damage - a.damage;
  });

  return (
    <section className="min-w-0" aria-labelledby="cs2-scoreboard-title">
      <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
        <h3 id="cs2-scoreboard-title" className={`text-sm font-semibold ${title}`}>{copy.scoreboardTitle}</h3>
        <div className={`flex flex-wrap items-center gap-2 text-xs ${muted}`}>
          <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-accent-500" aria-hidden="true" />{teamT?.name || copy.t} {scoreForTeam(teamT)}</span>
          <span aria-hidden="true">:</span>
          <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-brand-600" aria-hidden="true" />{teamCt?.name || copy.ct} {scoreForTeam(teamCt)}</span>
        </div>
      </div>
      <div className={`max-h-[360px] min-w-0 overflow-auto rounded-lg border ${border}`}>
        <table className={`w-full min-w-[600px] border-collapse text-left text-xs ${isDark ? 'bg-slate-900' : 'bg-white'}`}>
          <thead className={`sticky top-0 z-[1] ${isDark ? 'bg-slate-950 text-slate-400' : 'bg-slate-50 text-slate-600'}`}>
            <tr className={`border-b ${border}`}>
              {[copy.player, copy.kills, copy.deaths, copy.assists, copy.damage, copy.headshots, copy.kdRatio, copy.adr, copy.hsPercent, copy.killsPerRound, copy.openingKills, copy.utilityDamage, copy.flashed].map((label) => (
                <th key={label} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold">{label}</th>
              ))}
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-slate-800 text-slate-200' : 'divide-slate-100 text-slate-700'}`}>
            {players.map((player) => (
              <tr key={player.id} className={selectedPlayerId === player.id ? isDark ? 'bg-slate-800' : 'bg-brand-50' : ''}>
                <td className="max-w-[160px] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => onSelectPlayer?.(player.id)}
                    className="block max-w-full truncate text-left font-medium hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    title={player.name}
                  >
                    <span className={`mr-2 inline-block h-2 w-2 rounded-full align-middle ${player.teamNumber === 2 ? 'bg-accent-500' : player.teamNumber === 3 ? 'bg-brand-600' : 'bg-slate-400'}`} aria-hidden="true" />
                    {player.name}
                  </button>
                </td>
                <td className="px-3 py-2 tabular-nums">{player.kills}</td>
                <td className="px-3 py-2 tabular-nums">{player.deaths}</td>
                <td className="px-3 py-2 tabular-nums">{player.assists}</td>
                <td className="px-3 py-2 tabular-nums">{player.damage}</td>
                <td className="px-3 py-2 tabular-nums">{player.headshotKills}</td>
                <td className="px-3 py-2 tabular-nums">{playerStats.get(player.id)?.killDeathRatio === Number.POSITIVE_INFINITY ? '∞' : playerStats.get(player.id)?.killDeathRatio?.toFixed(2) ?? '—'}</td>
                <td className="px-3 py-2 tabular-nums">{playerStats.get(player.id)?.averageDamagePerRound?.toFixed(1) ?? '—'}</td>
                <td className="px-3 py-2 tabular-nums">{playerStats.get(player.id)?.headshotPercentage?.toFixed(1) ?? '—'}{playerStats.get(player.id)?.headshotPercentage === null ? '' : '%'}</td>
                <td className="px-3 py-2 tabular-nums">{playerStats.get(player.id)?.killsPerRound?.toFixed(2) ?? '—'}</td>
                <td className="px-3 py-2 tabular-nums">{playerStats.get(player.id)?.openingKills ?? '—'}</td>
                <td className="px-3 py-2 tabular-nums">{player.utilityDamage}</td>
                <td className="px-3 py-2 tabular-nums">{player.enemiesFlashed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className={`mt-2 text-xs leading-5 ${muted}`}>{copy.statsMethodology}</p>
    </section>
  );
}
