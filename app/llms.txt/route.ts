import { getToolPopularity } from '@/data/tool-popularity-snapshot';
import { isNewTool } from '@/data/new-tools';
import { getFeaturedInvisiblePlatformPages, getInvisiblePlatformPathByLocale } from '@/data/invisible-platform-pages';
import { getNicknameSymbolPlatformPathByLocale, nicknameSymbolPlatformPages } from '@/data/nickname-symbol-platform-pages';
import { getLocalizedToolsCatalog } from '@/data/tools-registry';
import { localeMetadata, locales, localizePath } from '@/lib/i18n/config';
import { makeAbsoluteUrl, siteConfig } from '@/lib/site-config';

export const dynamic = 'force-static';

/** Plain-text map of the site for AI assistants, which already send visitors to the name-symbol pages. */
export function GET() {
  const popularity = getToolPopularity('en');
  const rank = (id: string) => (popularity[id] ?? 0) + (isNewTool(id) ? 50 : 0);
  const tools = getLocalizedToolsCatalog('en').sort((left, right) => rank(right.id) - rank(left.id));

  const body = [
    `# ${siteConfig.siteName}`,
    '',
    '> Free online tools for video, gaming names, files, code, and everyday tasks. No account is needed, and most tools run entirely in the browser.',
    '',
    `Every page is available in ${locales.map((locale) => localeMetadata[locale].label).join(', ')} when translated. English addresses start with ${makeAbsoluteUrl('/en')}.`,
    '',
    '## Tools',
    '',
    ...tools.map((tool) => `- [${tool.name}](${makeAbsoluteUrl(tool.canonicalPath)}): ${tool.shortDescription}`),
    '',
    '## Name symbols by game',
    '',
    ...nicknameSymbolPlatformPages.map((page) => `- [${page.platformName} name symbols](${makeAbsoluteUrl(getNicknameSymbolPlatformPathByLocale(page, 'en'))})`),
    '',
    '## Invisible character by app',
    '',
    ...getFeaturedInvisiblePlatformPages(20).map((page) => `- [Invisible character for ${page.platformName}](${makeAbsoluteUrl(getInvisiblePlatformPathByLocale(page, 'en'))})`),
    '',
    '## More',
    '',
    `- [All tools](${makeAbsoluteUrl(localizePath('en', '/tools'))})`,
    `- [Contact](${makeAbsoluteUrl(localizePath('en', '/contact'))})`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
