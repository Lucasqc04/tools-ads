'use client';

import type { ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';
import { type AppLocale, type Localized, pickLocale } from '@/lib/i18n/config';

export function ChoiceChips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: Readonly<{
  label: string;
  options: ReadonlyArray<{ value: T; label: ReactNode }>;
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}>) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-h-10 rounded-full border px-3.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-50',
              option.value === value
                ? 'border-brand-300 bg-brand-50 text-brand-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function RangeField({
  label,
  display,
  ...props
}: Readonly<{ label: string; display: string; min: number; max: number; step: number; value: number; disabled?: boolean; onValue: (value: number) => void }>) {
  const { onValue, ...input } = props;
  return (
    <label className="block space-y-2">
      <span className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-slate-800">{label}</span>
        <span className="tabular-nums text-slate-600">{display}</span>
      </span>
      <input
        type="range"
        {...input}
        onChange={(event) => onValue(Number(event.target.value))}
        className="h-6 w-full cursor-pointer accent-brand-600 disabled:cursor-not-allowed"
      />
    </label>
  );
}

/** A result that copies itself when tapped. */
export function CopyTile({
  value,
  caption,
  copied,
  onCopy,
  className,
  children,
}: Readonly<{ value: string; caption?: string; copied: boolean; onCopy: () => void; className?: string; children?: ReactNode }>) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={cn(
        'group flex min-h-12 min-w-0 items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        className,
      )}
    >
      <span className="min-w-0">
        {caption ? <span className="block text-xs text-slate-500">{caption}</span> : null}
        <span className="block break-words text-lg leading-7 text-slate-900 [overflow-wrap:anywhere]">{children ?? value}</span>
      </span>
      {copied ? (
        <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-brand-600" aria-hidden="true" />
      )}
    </button>
  );
}

export function ProgressBar({ label, ratio }: Readonly<{ label: string; ratio: number | null }>) {
  const percent = ratio === null ? null : Math.round(ratio * 100);
  return (
    <div className="space-y-2" aria-live="polite">
      <p className="text-sm text-slate-700">
        {label}
        {percent === null ? '' : ` · ${percent}%`}
      </p>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent ?? undefined}>
        <div className={cn('h-full bg-brand-600 transition-[width]', percent === null && 'w-1/3 animate-pulse')} style={percent === null ? undefined : { width: `${percent}%` }} />
      </div>
    </div>
  );
}

const commonCopy: Localized<{ copied: string; copy: string; copyFailed: string; localNotice: string }> = {
  'pt-br': { copied: 'Copiado', copy: 'Copiar', copyFailed: 'Não foi possível copiar. Libere o acesso à área de transferência e tente de novo.', localNotice: 'Tudo acontece no seu navegador. Nada é enviado para o servidor.' },
  en: { copied: 'Copied', copy: 'Copy', copyFailed: 'Could not copy. Allow clipboard access and try again.', localNotice: 'Everything happens in your browser. Nothing is sent to the server.' },
  es: { copied: 'Copiado', copy: 'Copiar', copyFailed: 'No se pudo copiar. Permite el acceso al portapapeles e inténtalo de nuevo.', localNotice: 'Todo ocurre en tu navegador. No se envía nada al servidor.' },
  zh: { copied: '已复制', copy: '复制', copyFailed: '无法复制，请允许访问剪贴板后重试。', localNotice: '所有处理都在浏览器中完成，不会发送到服务器。' },
  fr: { copied: 'Copié', copy: 'Copier', copyFailed: 'Copie impossible. Autorisez l’accès au presse-papiers et réessayez.', localNotice: 'Tout se passe dans votre navigateur. Rien n’est envoyé au serveur.' },
};

export const getCommonCopy = (locale: AppLocale) => pickLocale(commonCopy, locale);

export function CopyFailedNotice({ locale }: Readonly<{ locale: AppLocale }>) {
  return <p role="alert" className="text-sm font-medium text-rose-700">{getCommonCopy(locale).copyFailed}</p>;
}
