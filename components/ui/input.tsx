import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type InputProps = InputHTMLAttributes<HTMLInputElement> & { surface?: 'default' | 'media' };

export function Input({ className, surface = 'default', ...props }: InputProps) {
  return (
    <input
      className={cn(
        surface === 'media'
          ? 'h-11 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 text-base sm:text-sm text-slate-100 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-700'
          : 'h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base sm:text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200',
        className,
      )}
      {...props}
    />
  );
}
