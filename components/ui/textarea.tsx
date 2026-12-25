import type { TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { surface?: 'default' | 'media' };

export function Textarea({
  className,
  surface = 'default',
  ...props
}: TextareaProps) {
  return (
    <textarea
      className={cn(
        surface === 'media'
          ? 'min-h-[140px] w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-base sm:text-sm text-slate-100 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-700'
          : 'min-h-[140px] w-full rounded-lg border border-slate-300 bg-white p-3 text-base sm:text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200',
        className,
      )}
      {...props}
    />
  );
}
