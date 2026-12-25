import type { SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  surface?: 'default' | 'media';
  widthMode?: 'full' | 'auto';
};

export function Select({
  className,
  surface = 'default',
  widthMode = 'full',
  children,
  ...props
}: SelectProps) {
  return (
    <select
      className={cn(
        surface === 'media'
          ? `h-11 ${widthMode === 'full' ? 'w-full' : 'w-auto'} rounded-lg border border-slate-700 bg-slate-900 px-3 text-base sm:text-sm text-slate-100 shadow-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-700`
          : `h-11 ${widthMode === 'full' ? 'w-full' : 'w-auto'} rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm text-slate-900 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200`,
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}
