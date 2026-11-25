import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/shared/json-ld';
import { ToolPageShell } from '@/components/tools/tool-page-shell';
import { WebhookInspectorTool } from '@/components/tools/webhook-inspector-tool';
import { getLocalizedRelatedTools, getLocalizedToolBySlug } from '@/data/tools-registry';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareApplicationJsonLd,
  buildToolWebPageJsonLd,
} from '@/lib/json-ld';
import { buildLocalePathMap, localizePath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionary';
import { resolveLocale } from '@/lib/i18n/resolve-locale';
import { buildLocalizedMetadata } from '@/lib/seo';

const toolSlug = 'testador-de-webhook';

type WebhookInspectorPageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: WebhookInspectorPageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const tool = getLocalizedToolBySlug(locale, toolSlug);
  if (!tool) return {};
  return buildLocalizedMetadata({
    locale,
    title: tool.seoTitle,
    description: tool.seoDescription,
    localePaths: buildLocalePathMap('/tools/testador-de-webhook'),
    keywords: [tool.primaryKeyword, ...tool.secondaryKeywords],
  });
}

export default async function WebhookInspectorPage({ params }: WebhookInspectorPageProps) {
  const { locale: localeParam } = await params;
  const locale = resolveLocale(localeParam);
  const dictionary = getDictionary(locale);
  const tool = getLocalizedToolBySlug(locale, toolSlug);
  if (!tool) notFound();
  const relatedTools = getLocalizedRelatedTools(locale, tool.id);

  return (
    <>
      <JsonLd data={buildToolWebPageJsonLd({
        name: tool.name,
        description: tool.seoDescription,
        path: tool.canonicalPath,
        locale,
        keywords: [tool.primaryKeyword, ...tool.secondaryKeywords],
      })} />
      <JsonLd data={buildSoftwareApplicationJsonLd({
        name: tool.name,
        description: tool.seoDescription,
        path: tool.canonicalPath,
        category: 'DeveloperApplication',
      })} />
      <JsonLd data={buildBreadcrumbJsonLd([
        { name: dictionary.common.home, path: localizePath(locale, '/') },
        { name: dictionary.common.tools, path: localizePath(locale, '/tools') },
        { name: tool.name, path: tool.canonicalPath },
      ])} />
      <JsonLd data={buildFaqJsonLd(tool.faq)} />
      <ToolPageShell
        locale={locale}
        tool={tool}
        relatedTools={relatedTools}
        toolUi={<WebhookInspectorTool locale={locale} />}
      />
    </>
  );
}
