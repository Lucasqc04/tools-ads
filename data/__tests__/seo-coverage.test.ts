import { describe, expect, it } from 'vitest';
import sitemap from '@/app/sitemap';
import { growthToolSeeds } from '@/data/content/growth-tools';
import { getToolLocales, getTranslatedLocalePaths } from '@/data/locale-coverage';
import { newToolIds } from '@/data/new-tools';
import { getHubLinkGroup } from '@/data/hub-links';
import { catalogTranslations } from '@/data/i18n/catalog-translations';
import { getLocalizedToolAliasContent, getToolAliasPageBySlug, toolAliasPages } from '@/data/tool-alias-pages';
import { getLocalizedToolById, getLocalizedToolBySlug, toolsRegistry } from '@/data/tools-registry';
import { locales } from '@/lib/i18n/config';
import { buildLocalizedMetadata } from '@/lib/seo';

describe('new tools', () => {
  it.each(growthToolSeeds.map((tool) => [tool.id, tool] as const))('%s is complete in every language', (id, tool) => {
    expect(newToolIds).toContain(id);
    expect([...getToolLocales(id)].sort()).toEqual([...locales].sort());
    tool.relatedToolIds.forEach((related) => expect(toolsRegistry.some((item) => item.id === related), related).toBe(true));
    locales.forEach((locale) => {
      const content = tool.content[locale];
      expect(content.seoTitle.length, `${locale} title`).toBeLessThanOrEqual(60);
      expect(content.seoDescription.length, `${locale} description`).toBeLessThanOrEqual(160);
      expect(content.faq.length).toBeGreaterThanOrEqual(3);
      expect(content.contentBlocks.length).toBeGreaterThanOrEqual(3);
    });
  });
});

describe('language coverage', () => {
  it('sends an untranslated page to English and keeps it out of hreflang', () => {
    const untranslated = toolsRegistry.find((tool) => !getToolLocales(tool.id).has('fr'));
    expect(untranslated).toBeDefined();
    const paths = { en: `/en${untranslated!.canonicalPath}`, fr: `/fr${untranslated!.canonicalPath}`, 'pt-br': `/pt-br${untranslated!.canonicalPath}` };
    expect(getTranslatedLocalePaths(paths)).not.toHaveProperty('fr');
    const metadata = buildLocalizedMetadata({ locale: 'fr', title: 'x', description: 'y', localePaths: paths });
    expect(metadata.alternates?.canonical).toBe(`https://tools.lucasqc.com${paths.en}`);
  });

  it('keeps Portuguese, English and Spanish for every tool', () => {
    toolsRegistry.forEach((tool) => ['pt-br', 'en', 'es'].forEach((locale) => expect(getToolLocales(tool.id).has(locale as 'en'), tool.id).toBe(true)));
  });
});

describe('sitemap', () => {
  const entries = sitemap();
  const urls = new Set(entries.map((entry) => entry.url));

  it('has unique addresses and reciprocal language links', () => {
    expect(urls.size).toBe(entries.length);
    entries.forEach((entry) => {
      Object.values(entry.alternates?.languages ?? {}).forEach((url) => expect(urls.has(url as string), `${entry.url} -> ${url}`).toBe(true));
    });
  });

  it('links every landing page of a tool from that tool page', () => {
    const linked = new Set(
      toolsRegistry.flatMap((tool) => locales.flatMap((locale) => getHubLinkGroup(tool.slug, locale)?.links.map((link) => link.path) ?? [])),
    );
    const isLanding = /\/(caractere-invisivel|invisible-character|caracter-invisible|caractere-invisible)-(osu|discord)$|\/tools\/(image|crypto-unit)-converter\/./;
    const landings = entries.map((entry) => new URL(entry.url).pathname).filter((path) => isLanding.test(path));

    expect(landings.length).toBeGreaterThan(100);
    expect(landings.filter((path) => !linked.has(path))).toEqual([]);
  });
});

describe('keyword pages', () => {
  it('writes readable titles that fit in search results', () => {
    toolAliasPages.forEach((page) =>
      page.sourceLocales.forEach((locale) => {
        const { seoTitle, seoDescription } = getLocalizedToolAliasContent(page, locale, getLocalizedToolBySlug(locale, page.toolSlug)?.name ?? '');
        expect(seoTitle, page.slug).not.toMatch(/^[a-z]+ (?=.* )/);
        expect(seoDescription.length, page.slug).toBeLessThanOrEqual(161);
      }),
    );
  });

  it('never builds an address from the Latin leftovers of a Chinese phrase', () => {
    ['fortnite', 'html', 'webhook'].forEach((slug) => expect(getToolAliasPageBySlug(slug)).toBeUndefined());
  });
});

describe('catalog cards', () => {
  it('has a French and a Chinese name and summary for every tool', () => {
    Object.keys(catalogTranslations).forEach((id) => expect(toolsRegistry.some((tool) => tool.id === id), id).toBe(true));
    toolsRegistry.forEach((tool) => {
      const english = getLocalizedToolById('en', tool.id);
      expect(getLocalizedToolById('fr', tool.id)?.shortDescription, `${tool.id} fr`).not.toBe(english?.shortDescription);
      expect(getLocalizedToolById('zh', tool.id)?.shortDescription, `${tool.id} zh`).toMatch(/[\u4e00-\u9fff]/);
    });
  });
});
