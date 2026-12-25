import { Languages } from 'lucide-react';
import { isToolTranslated } from '@/data/locale-coverage';
import type { AppLocale } from '@/lib/i18n/config';

type TranslationNoticeProps = Readonly<{
  locale: AppLocale;
  toolId: string;
}>;

const noticeByLocale: Partial<Record<AppLocale, string>> = {
  zh: '这个工具的说明暂时只有英文版，功能可以正常使用。',
  fr: 'Les explications de cet outil ne sont pas encore traduites et s’affichent en anglais. L’outil fonctionne normalement.',
};

/** Shown while a tool still falls back to English in the current language. */
export function ZhTranslationNotice({ locale, toolId }: TranslationNoticeProps) {
  const notice = noticeByLocale[locale];
  if (!notice || isToolTranslated(toolId, locale)) {
    return null;
  }

  return (
    <p className="flex items-start gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-6 text-slate-700">
      <Languages className="mt-1 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
      {notice}
    </p>
  );
}
