'use client';

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { ChangeEvent } from 'react';
import {
  cs2CommandCategories,
  type Cs2Command,
  type Cs2CommandCategory,
} from '@/data/cs2/commands';
import type {
  Cs2CommandPreset,
  Cs2CommandPresetCategory,
} from '@/data/cs2/command-presets';
import { getCommandsForPreset, getPresetCommandText } from '@/data/cs2/command-presets';
import type { Cs2SharedUiCopy } from '@/data/content/cs2-tools';
import { type AppLocale, pickLocale } from '@/lib/i18n/config';
import { getCommandCategoryLabel, type Cs2CommandFilters } from '@/lib/cs2/commands';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/cn';
import {
  buildCs2AutoexecFiles,
  getCs2AutoexecDefaultCommandIds,
} from '@/lib/cs2/autoexec';
import { trackEvent, type ToolId } from '@/lib/analytics';

type Cs2AnalyticsContextValue = {
  tool: ToolId;
  locale: AppLocale;
  markStarted: () => void;
};

const Cs2AnalyticsContext = createContext<Cs2AnalyticsContextValue | null>(null);

export function Cs2AnalyticsProvider({
  value,
  children,
}: {
  value: Cs2AnalyticsContextValue;
  children: ReactNode;
}) {
  return <Cs2AnalyticsContext.Provider value={value}>{children}</Cs2AnalyticsContext.Provider>;
}

const writeClipboard = async (value: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
};

export function CopyButton({
  value,
  label,
  copiedLabel,
  className,
}: {
  value: string;
  label: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const analytics = useContext(Cs2AnalyticsContext);

  const onCopy = async () => {
    analytics?.markStarted();

    if (!(await writeClipboard(value))) {
      if (analytics) {
        trackEvent('tool_error', {
          tool: analytics.tool,
          locale: analytics.locale,
          error_type: 'processing_failed',
          action: 'copy',
        });
      }
      return;
    }

    setCopied(true);
    if (analytics) {
      trackEvent('tool_completed', { tool: analytics.tool, locale: analytics.locale });
      trackEvent('result_copied', { tool: analytics.tool, locale: analytics.locale, field: 'cs2_command' });
    }
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Button variant="secondary" onClick={onCopy} className={className}>
      {copied ? copiedLabel : label}
    </Button>
  );
}

export function DownloadCfgButton({
  filename,
  content,
  label,
  className,
}: {
  filename: string;
  content: string;
  label: string;
  className?: string;
}) {
  const analytics = useContext(Cs2AnalyticsContext);
  const onDownload = () => {
    analytics?.markStarted();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');

    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    if (analytics) {
      trackEvent('tool_completed', { tool: analytics.tool, locale: analytics.locale });
      trackEvent('result_downloaded', { tool: analytics.tool, locale: analytics.locale, format: 'cfg' });
    }
  };

  return (
    <Button variant="ghost" onClick={onDownload} className={className}>
      {label}
    </Button>
  );
}

export function Cs2SafetyBadge({ command, copy }: { command: Cs2Command; copy: Cs2SharedUiCopy }) {
  const badge = command.warningLevel === 'danger'
    ? copy.dangerBadge
    : command.warningLevel === 'caution'
      ? copy.cautionBadge
      : command.requiresSvCheats
        ? copy.svCheatsBadge
        : command.localOnly
          ? copy.localBadge
          : copy.safeBadge;

  const tone =
    command.warningLevel === 'danger'
      ? 'border-rose-300 bg-rose-50 text-rose-700'
      : command.warningLevel === 'caution'
        ? 'border-amber-300 bg-amber-50 text-amber-800'
        : command.requiresSvCheats || command.localOnly
          ? 'border-sky-300 bg-sky-50 text-sky-800'
          : 'border-emerald-300 bg-emerald-50 text-emerald-700';

  return <span className={cn('rounded-full border px-2 py-1 text-xs font-semibold', tone)}>{badge}</span>;
}

export function Cs2CommandWarning({
  text,
  title,
}: {
  text?: string;
  title: string;
}) {
  if (!text) {
    return null;
  }

  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
      <strong className="mr-1">{title}:</strong>
      {text}
    </div>
  );
}

export function Cs2CommandCard({
  command,
  locale,
  copy,
}: {
  command: Cs2Command;
  locale: AppLocale;
  copy: Cs2SharedUiCopy;
}) {
  const localized = pickLocale(command.locales, locale);

  return (
    <article className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-900">{localized.name}</h4>
        <Cs2SafetyBadge command={command} copy={copy} />
      </header>

      <p className="text-sm leading-6 text-slate-700">{localized.description}</p>
      {command.verifiedInBuild ? (
        <p className="text-xs text-slate-500">
          {copy.verifiedBuildLabel}: {command.verifiedInBuild}
        </p>
      ) : null}

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
        <p className="mb-2 text-xs font-semibold text-slate-700">{copy.commandLabel}</p>
        <pre className="overflow-x-auto break-all whitespace-pre-wrap font-mono text-xs text-slate-900">
          {command.command}
        </pre>
      </div>

      {localized.exampleUse ? (
        <p className="text-xs text-slate-600">
          <strong className="text-slate-800">{copy.exampleLabel}:</strong> {localized.exampleUse}
        </p>
      ) : null}

      <Cs2CommandWarning text={localized.warning} title={copy.warningTitle} />

      <CopyButton value={command.command} label={copy.copyCommand} copiedLabel={copy.copiedCommand} />
    </article>
  );
}

export function Cs2CommandSearch({
  value,
  onChange,
  copy,
}: {
  value: string;
  onChange: (value: string) => void;
  copy: Cs2SharedUiCopy;
}) {
  return (
    <label className="space-y-2">
      <span className="text-sm font-semibold text-slate-800">{copy.searchLabel}</span>
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={copy.searchPlaceholder}
      />
    </label>
  );
}

export function Cs2CommandFilters({
  filters,
  categories,
  locale,
  copy,
  onChange,
}: {
  filters: Cs2CommandFilters;
  categories: Cs2CommandCategory[];
  locale: AppLocale;
  copy: Cs2SharedUiCopy;
  onChange: (next: Cs2CommandFilters) => void;
}) {
  const onToggle = (field: keyof Cs2CommandFilters) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange({
        ...filters,
        [field]: event.target.checked,
      });
    };

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-semibold text-slate-800">{copy.categoryLabel}</span>
          <Select
            value={filters.category}
            onChange={(event) =>
              onChange({
                ...filters,
                category: event.target.value as '' | Cs2CommandCategory,
              })
            }
          >
            <option value="">{copy.categoryAll}</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {getCommandCategoryLabel(category, locale)}
              </option>
            ))}
          </Select>
        </label>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={filters.safeOnly} onChange={onToggle('safeOnly')} />
          <span>{copy.safeOnlyLabel}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={filters.localOnly} onChange={onToggle('localOnly')} />
          <span>{copy.localOnlyLabel}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.requiresSvCheatsOnly}
            onChange={onToggle('requiresSvCheatsOnly')}
          />
          <span>{copy.svCheatsLabel}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.needsValidationOnly}
            onChange={onToggle('needsValidationOnly')}
          />
          <span>{copy.needsValidationLabel}</span>
        </label>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
          <input
            type="checkbox"
            checked={filters.recommendedOnly}
            onChange={onToggle('recommendedOnly')}
          />
          <span>{copy.recommendedLabel}</span>
        </label>
      </div>
    </div>
  );
}

export function Cs2CommandList({
  commands,
  locale,
  copy,
}: {
  commands: Cs2Command[];
  locale: AppLocale;
  copy: Cs2SharedUiCopy;
}) {
  if (!commands.length) {
    return <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">{copy.emptyState}</p>;
  }

  return (
    <div className="grid gap-3">
      {commands.map((command) => (
        <Cs2CommandCard key={command.id} command={command} locale={locale} copy={copy} />
      ))}
    </div>
  );
}

export function Cs2PresetCard({
  preset,
  locale,
  copy,
}: {
  preset: Cs2CommandPreset;
  locale: AppLocale;
  copy: Cs2SharedUiCopy;
}) {
  const localized = pickLocale(preset.locales, locale);
  const commandText = getPresetCommandText(preset);
  const preview = getCommandsForPreset(preset).slice(0, 8);

  return (
    <article className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <header>
        <h4 className="text-base font-semibold text-slate-900">{localized.title}</h4>
        <p className="mt-1 text-sm leading-6 text-slate-700">{localized.description}</p>
      </header>

      <pre className="max-h-52 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-900">
        {preview.map((item) => item.command).join('\n')}
      </pre>

      <div className="flex flex-wrap gap-2">
        <CopyButton value={commandText} label={copy.copyPreset} copiedLabel={copy.copiedPreset} />
        <DownloadCfgButton
          filename={`${preset.id}.cfg`}
          content={`${commandText}\n`}
          label={copy.downloadCfg}
        />
      </div>
    </article>
  );
}

export function Cs2PresetGenerator({
  title,
  presets,
  locale,
  copy,
}: {
  title: string;
  presets: Cs2CommandPreset[];
  locale: AppLocale;
  copy: Cs2SharedUiCopy;
}) {
  if (!presets.length) {
    return null;
  }

  return (
    <section className="space-y-3">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <div className="grid gap-3 md:grid-cols-2">
        {presets.map((preset) => (
          <Cs2PresetCard key={preset.id} preset={preset} locale={locale} copy={copy} />
        ))}
      </div>
    </section>
  );
}

export function Cs2ConfigPreview({
  title,
  filename,
  content,
  copy,
}: {
  title: string;
  filename: string;
  content: string;
  copy: Cs2SharedUiCopy;
}) {
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <Textarea value={content} readOnly className="min-h-[220px] font-mono text-xs" />
      <div className="flex flex-wrap gap-2">
        <CopyButton value={content} label={copy.copyCfg} copiedLabel={copy.copiedCfg} />
        <DownloadCfgButton filename={filename} content={content} label={copy.downloadCfg} />
      </div>
    </section>
  );
}

export function Cs2RadarGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [radarScale, setRadarScale] = useState('0.5');
  const [hudScale, setHudScale] = useState('1.2');
  const [alwaysCentered, setAlwaysCentered] = useState('0');
  const [rotate, setRotate] = useState('0');
  const [iconScale, setIconScale] = useState('1');

  const output = useMemo(
    () =>
      [
        `cl_radar_scale ${radarScale}`,
        `cl_hud_radar_scale ${hudScale}`,
        `cl_radar_always_centered ${alwaysCentered}`,
        `cl_radar_rotate ${rotate}`,
        `cl_radar_icon_scale_min ${iconScale}`,
      ].join('\n'),
    [alwaysCentered, hudScale, iconScale, radarScale, rotate],
  );

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.radarGeneratorTitle}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input value={radarScale} onChange={(event) => setRadarScale(event.target.value)} />
        <Input value={hudScale} onChange={(event) => setHudScale(event.target.value)} />
        <Select value={alwaysCentered} onChange={(event) => setAlwaysCentered(event.target.value)}>
          <option value="0">always centered 0</option>
          <option value="1">always centered 1</option>
        </Select>
        <Select value={rotate} onChange={(event) => setRotate(event.target.value)}>
          <option value="0">rotate 0</option>
          <option value="1">rotate 1</option>
        </Select>
        <Input value={iconScale} onChange={(event) => setIconScale(event.target.value)} />
      </div>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="radar.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

const hudColorOptions = [
  { value: '0', label: 'default' },
  { value: '1', label: 'white' },
  { value: '2', label: 'light blue' },
  { value: '3', label: 'blue' },
  { value: '4', label: 'purple' },
  { value: '5', label: 'red' },
  { value: '6', label: 'orange' },
  { value: '7', label: 'yellow' },
  { value: '8', label: 'green' },
  { value: '9', label: 'aqua' },
  { value: '10', label: 'pink' },
];

export function Cs2HudColorGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [color, setColor] = useState('0');

  const output = `cl_hud_color ${color}`;

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.hudColorGeneratorTitle}</h3>
      <Select value={color} onChange={(event) => setColor(event.target.value)}>
        {hudColorOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.value} - {option.label}
          </option>
        ))}
      </Select>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="hud-color.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2ViewmodelGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [fov, setFov] = useState('68');
  const [x, setX] = useState('2.5');
  const [y, setY] = useState('1');
  const [z, setZ] = useState('-1.5');
  const [preset, setPreset] = useState('3');

  const output = useMemo(
    () =>
      [
        `viewmodel_fov ${fov}`,
        `viewmodel_offset_x ${x}`,
        `viewmodel_offset_y ${y}`,
        `viewmodel_offset_z ${z}`,
        `viewmodel_presetpos ${preset}`,
      ].join('\n'),
    [fov, preset, x, y, z],
  );

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.viewmodelGeneratorTitle}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input value={fov} onChange={(event) => setFov(event.target.value)} />
        <Input value={x} onChange={(event) => setX(event.target.value)} />
        <Input value={y} onChange={(event) => setY(event.target.value)} />
        <Input value={z} onChange={(event) => setZ(event.target.value)} />
        <Select value={preset} onChange={(event) => setPreset(event.target.value)}>
          <option value="1">preset 1</option>
          <option value="2">preset 2</option>
          <option value="3">preset 3</option>
        </Select>
      </div>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="viewmodel.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2VolumeGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [volumePercent, setVolumePercent] = useState(45);

  const volume = (volumePercent / 100).toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  const output = `volume ${volume}`;

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.volumeGeneratorTitle}</h3>
      <Input
        type="range"
        min={0}
        max={100}
        value={volumePercent}
        onChange={(event) => setVolumePercent(Number(event.target.value))}
      />
      <p className="text-sm text-slate-700">{volumePercent}%</p>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="audio.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2FpsCommandGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [fpsMax, setFpsMax] = useState('0');
  const [fpsUi, setFpsUi] = useState('120');
  const [showFps, setShowFps] = useState('1');

  const output = useMemo(
    () => [`fps_max ${fpsMax}`, `fps_max_ui ${fpsUi}`, `cl_showfps ${showFps}`].join('\n'),
    [fpsMax, fpsUi, showFps],
  );

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.fpsGeneratorTitle}</h3>
      <p className="text-sm leading-6 text-slate-700">{copy.fpsGeneratorHelp}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <Select value={fpsMax} onChange={(event) => setFpsMax(event.target.value)}>
          {['0', '144', '165', '240', '300', '400'].map((option) => (
            <option key={option} value={option}>
              fps_max {option}
            </option>
          ))}
        </Select>
        <Select value={fpsUi} onChange={(event) => setFpsUi(event.target.value)}>
          {['60', '120'].map((option) => (
            <option key={option} value={option}>
              fps_max_ui {option}
            </option>
          ))}
        </Select>
        <Select value={showFps} onChange={(event) => setShowFps(event.target.value)}>
          {['0', '1', '2'].map((option) => (
            <option key={option} value={option}>
              cl_showfps {option}
            </option>
          ))}
        </Select>
      </div>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="fps.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2TelemetryGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [frameTime, setFrameTime] = useState('1');
  const [ping, setPing] = useState('1');
  const [misdelivery, setMisdelivery] = useState('1');
  const [networkGraph, setNetworkGraph] = useState(false);

  const telemetryOptions = [
    { value: '0', label: copy.telemetryOffOption },
    { value: '1', label: copy.telemetryPoorOption },
    { value: '2', label: copy.telemetryAlwaysOption },
  ];

  const output = [
    `cl_hud_telemetry_frametime_show ${frameTime}`,
    `cl_hud_telemetry_ping_show ${ping}`,
    `cl_hud_telemetry_net_misdelivery_show ${misdelivery}`,
    ...(networkGraph ? ['cl_hud_telemetry_net_quality_graph_show 1'] : []),
  ].join('\n');

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.telemetryGeneratorTitle}</h3>
      <p className="text-sm leading-6 text-slate-700">{copy.telemetryGeneratorHelp}</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1.5 text-sm font-medium text-slate-800">
          <span>{copy.telemetryFrameLabel}</span>
          <Select value={frameTime} onChange={(event) => setFrameTime(event.target.value)}>
            {telemetryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5 text-sm font-medium text-slate-800">
          <span>{copy.telemetryPingLabel}</span>
          <Select value={ping} onChange={(event) => setPing(event.target.value)}>
            {telemetryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5 text-sm font-medium text-slate-800">
          <span>{copy.telemetryNetworkLabel}</span>
          <Select value={misdelivery} onChange={(event) => setMisdelivery(event.target.value)}>
            {telemetryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <label className="inline-flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={networkGraph}
          onChange={(event) => setNetworkGraph(event.target.checked)}
        />
        <span>{copy.telemetryGraphLabel}</span>
      </label>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="telemetry.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2BindGenerator({ copy }: { copy: Cs2SharedUiCopy }) {
  const [key, setKey] = useState('mouse5');
  const [action, setAction] = useState('clutch_mode_toggle');

  const actions = [
    { value: 'player_ping', label: copy.bindPingAction },
    { value: 'clutch_mode_toggle', label: copy.bindClutchAction },
    { value: 'switchhands', label: copy.bindSwitchHandsAction },
    { value: 'slot6', label: copy.bindHeAction },
    { value: 'slot7', label: copy.bindFlashAction },
    { value: 'slot8', label: copy.bindSmokeAction },
    { value: 'slot10', label: copy.bindFireAction },
  ];
  const output = `bind "${key}" "${action}"`;

  return (
    <Card className="space-y-3">
      <h3 className="text-base font-semibold text-slate-900">{copy.bindGeneratorTitle}</h3>
      <p className="text-sm leading-6 text-slate-700">{copy.bindGeneratorHelp}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm font-medium text-slate-800">
          <span>{copy.bindKeyLabel}</span>
          <Select value={key} onChange={(event) => setKey(event.target.value)}>
            {['mouse3', 'mouse4', 'mouse5', 'h', 'v', 'c', 'x', 'z', 'alt'].map((option) => (
              <option key={option} value={option}>
                {option.toUpperCase()}
              </option>
            ))}
          </Select>
        </label>
        <label className="space-y-1.5 text-sm font-medium text-slate-800">
          <span>{copy.bindActionLabel}</span>
          <Select value={action} onChange={(event) => setAction(event.target.value)}>
            {actions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      <Cs2ConfigPreview
        title={copy.generatedPreviewTitle}
        filename="binds.cfg"
        content={`${output}\n`}
        copy={copy}
      />
    </Card>
  );
}

export function Cs2AutoexecGenerator({
  copy,
  practicePresetIds,
  funPresetIds,
}: {
  copy: Cs2SharedUiCopy;
  practicePresetIds: string[];
  funPresetIds: string[];
}) {
  const [includeRadar, setIncludeRadar] = useState(true);
  const [includeHud, setIncludeHud] = useState(true);
  const [includeViewmodel, setIncludeViewmodel] = useState(true);
  const [includeFps, setIncludeFps] = useState(true);
  const [includeAudio, setIncludeAudio] = useState(true);
  const [includeBinds, setIncludeBinds] = useState(true);
  const [includePractice, setIncludePractice] = useState(true);
  const [includeFun, setIncludeFun] = useState(true);
  const [crosshairBlock, setCrosshairBlock] = useState('');

  const selectedGeneralCommandIds = useMemo(() => {
    const enabledCategories = new Set<Cs2CommandCategory>();

    if (includeRadar) {
      enabledCategories.add('radar');
    }
    if (includeHud) {
      enabledCategories.add('hud');
    }
    if (includeViewmodel) {
      enabledCategories.add('viewmodel');
    }
    if (includeFps) {
      enabledCategories.add('fps');
    }
    if (includeAudio) {
      enabledCategories.add('audio');
    }
    if (includeBinds) {
      enabledCategories.add('binds');
    }

    return getCs2AutoexecDefaultCommandIds(enabledCategories);
  }, [includeAudio, includeBinds, includeFps, includeHud, includeRadar, includeViewmodel]);

  const normalizedCrosshairLines = useMemo(
    () =>
      crosshairBlock
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
    [crosshairBlock],
  );

  const files = useMemo(
    () =>
      buildCs2AutoexecFiles({
        generalCommandIds: selectedGeneralCommandIds,
        practicePresetIds: includePractice ? practicePresetIds : [],
        funPresetIds: includeFun ? funPresetIds : [],
        additionalAutoexecLines: normalizedCrosshairLines,
      }),
    [
      funPresetIds,
      includeFun,
      includePractice,
      normalizedCrosshairLines,
      practicePresetIds,
      selectedGeneralCommandIds,
    ],
  );

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-base font-semibold text-slate-900">{copy.autoexecGeneratorTitle}</h3>
      <p className="text-sm leading-6 text-slate-700">{copy.autoexecHelp}</p>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeRadar} onChange={(event) => setIncludeRadar(event.target.checked)} />
          <span>{copy.autoexecIncludeRadar}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeHud} onChange={(event) => setIncludeHud(event.target.checked)} />
          <span>{copy.autoexecIncludeHud}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={includeViewmodel}
            onChange={(event) => setIncludeViewmodel(event.target.checked)}
          />
          <span>{copy.autoexecIncludeViewmodel}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeFps} onChange={(event) => setIncludeFps(event.target.checked)} />
          <span>{copy.autoexecIncludeFps}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeAudio} onChange={(event) => setIncludeAudio(event.target.checked)} />
          <span>{copy.autoexecIncludeAudio}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeBinds} onChange={(event) => setIncludeBinds(event.target.checked)} />
          <span>{copy.autoexecIncludeBinds}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={includePractice}
            onChange={(event) => setIncludePractice(event.target.checked)}
          />
          <span>{copy.autoexecIncludePractice}</span>
        </label>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={includeFun} onChange={(event) => setIncludeFun(event.target.checked)} />
          <span>{copy.autoexecIncludeFun}</span>
        </label>
      </div>

      <label className="space-y-2">
        <span className="text-sm font-semibold text-slate-800">{copy.autoexecCrosshairLabel}</span>
        <Textarea
          value={crosshairBlock}
          onChange={(event) => setCrosshairBlock(event.target.value)}
          className="min-h-[100px] font-mono text-xs"
          placeholder={copy.autoexecCrosshairPlaceholder}
        />
      </label>

      <Cs2ConfigPreview title="autoexec.cfg" filename="autoexec.cfg" content={files.autoexec} copy={copy} />
      {includePractice ? (
        <Cs2ConfigPreview title="practice.cfg" filename="practice.cfg" content={files.practice} copy={copy} />
      ) : null}
      {includeFun ? (
        <Cs2ConfigPreview title="fun.cfg" filename="fun.cfg" content={files.fun} copy={copy} />
      ) : null}
    </section>
  );
}

export const getCs2CommandCategories = (): Cs2CommandCategory[] => cs2CommandCategories;

export const getCs2PresetCategories = (): Cs2CommandPresetCategory[] => [
  'practice',
  'smoke',
  'spray',
  'bots',
  'competitive',
  'tournament_safe',
  'fun',
];
