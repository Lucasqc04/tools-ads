import Link from 'next/link';
import { Suspense } from 'react';
import { BrandLogo } from '@/components/layout/brand-logo';
import { Container } from '@/components/layout/container';
import { LanguageSwitcher } from '@/components/layout/language-switcher';
import { getDictionary } from '@/lib/i18n/dictionary';
import { localizePath, type AppLocale } from '@/lib/i18n/config';
import { siteConfig } from '@/lib/site-config';

type SiteHeaderProps = Readonly<{
  locale?: AppLocale;
}>;

export function SiteHeader({ locale = 'pt-br' }: SiteHeaderProps) {
  const dictionary = getDictionary(locale);

  const navLinks = [
    { href: '/tools', label: dictionary.common.tools },
    { href: '/about', label: dictionary.common.about },
    { href: '/contact', label: dictionary.common.contact },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <Container>
        <div className="flex h-14 items-center gap-2 md:h-16 md:gap-6">
          <Link
            href={localizePath(locale, '/')}
            className="flex min-w-0 shrink items-center gap-2.5 rounded-lg pr-1"
            aria-label={dictionary.header.goHomeAriaLabel || `Go to ${siteConfig.siteName}`}
          >
            <BrandLogo priority size={32} imageClassName="h-8 w-8 shrink-0" />
            <span className="hidden truncate text-[15px] font-bold tracking-tight text-slate-950 min-[360px]:block sm:text-lg">
              {siteConfig.siteName}
            </span>
          </Link>

          <nav aria-label={dictionary.header.navLabel} className="ml-auto flex items-center gap-1">
            {navLinks.map(({ href, label }, index) => (
              <Link
                key={href}
                href={localizePath(locale, href)}
                prefetch={false}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors md:px-3.5 ${
                  index === 0
                    ? 'bg-brand-50 text-brand-700 hover:bg-brand-100 hover:text-brand-800'
                    : 'hidden text-slate-600 hover:bg-slate-100 hover:text-slate-950 md:inline-flex'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="shrink-0 md:border-l md:border-slate-200 md:pl-4">
            <Suspense fallback={<div className="h-9 w-16 rounded-lg bg-slate-100" />}>
              <LanguageSwitcher currentLocale={locale} label={dictionary.languageSwitcherLabel} />
            </Suspense>
          </div>
        </div>
      </Container>
    </header>
  );
}
