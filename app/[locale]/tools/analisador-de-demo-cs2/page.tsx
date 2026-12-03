import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { buildCs2ToolMetadata, Cs2GenericToolPage } from '@/components/tools/cs2-generic-page';
import { getCs2ToolPathForLocale, getCs2ToolSlugForLocale } from '@/data/cs2/tools';
import { resolveLocale } from '@/lib/i18n/resolve-locale';

type RouteProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  return buildCs2ToolMetadata(resolveLocale(localeParam), 'cs2-demo-studio');
}

export default async function Cs2DemoStudioPtBrRoute({ params }: RouteProps) {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  if (getCs2ToolSlugForLocale('cs2-demo-studio', locale) !== 'analisador-de-demo-cs2') {
    redirect(getCs2ToolPathForLocale('cs2-demo-studio', locale));
  }
  return <Cs2GenericToolPage locale={locale} toolId="cs2-demo-studio" />;
}
