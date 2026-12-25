import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  defaultLocale,
  detectLocaleFromAcceptLanguage,
  getLocaleFromPathname,
  isValidLocale,
  localizePath,
  locales,
  localeCookieName,
  localeRedirectCookieName,
  type AppLocale,
} from '@/lib/i18n/config';
import {
  getCs2ToolIdBySlug,
  getCs2ToolPathForLocale,
  getCs2ToolSlugForLocale,
} from '@/data/cs2/tools';
import { siteConfig } from '@/lib/site-config';

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;
const canonicalUrl = new URL(siteConfig.url);
const legacyHosts = new Set(['lucasqc.com', 'www.lucasqc.com']);

const persistLocaleCookies = (response: NextResponse, locale: AppLocale) => {
  response.cookies.set(localeCookieName, locale, {
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: 'lax',
  });

  response.cookies.set(localeRedirectCookieName, '1', {
    path: '/',
    maxAge: ONE_YEAR_IN_SECONDS,
    sameSite: 'lax',
  });
};

export function middleware(request: NextRequest) {
  const forwardedHost = request.headers.get('x-forwarded-host');
  const requestHost = (forwardedHost ?? request.headers.get('host') ?? request.nextUrl.host)
    .split(',')[0]
    ?.trim()
    .split(':')[0]
    ?.toLowerCase();

  if (requestHost && legacyHosts.has(requestHost)) {
    const canonicalRequestUrl = request.nextUrl.clone();
    canonicalRequestUrl.protocol = canonicalUrl.protocol;
    canonicalRequestUrl.hostname = canonicalUrl.hostname;
    canonicalRequestUrl.port = canonicalUrl.port;
    return NextResponse.redirect(canonicalRequestUrl, 308);
  }

  const pathname = request.nextUrl.pathname;
  const localeInPath = getLocaleFromPathname(pathname);

  if (localeInPath) {
    return NextResponse.next();
  }

  const cookieLocale = request.cookies.get(localeCookieName)?.value;
  const hasRedirectCookie = Boolean(request.cookies.get(localeRedirectCookieName)?.value);

  const preferredLocale: AppLocale = (() => {
    if (cookieLocale && isValidLocale(cookieLocale)) {
      return cookieLocale;
    }

    if (hasRedirectCookie) {
      return defaultLocale;
    }

    return detectLocaleFromAcceptLanguage(request.headers.get('accept-language'));
  })();

  // Legacy CS2 URLs used localized slugs without a locale prefix. Resolve the
  // tool before adding the visitor's preferred locale so an old slug in one
  // language does not become a 404 under another language's route.
  const legacyCs2ToolSlug = pathname.match(/^\/tools\/([^/]+)\/?$/)?.[1];
  const legacyCs2ToolId = legacyCs2ToolSlug
    ? getCs2ToolIdBySlug(legacyCs2ToolSlug)
    : undefined;

  if (legacyCs2ToolId) {
    const matchingLocales = locales.filter(
      (locale) => getCs2ToolSlugForLocale(legacyCs2ToolId, locale) === legacyCs2ToolSlug,
    );
    const canonicalLocale = matchingLocales.includes(preferredLocale)
      ? preferredLocale
      : matchingLocales[0] ?? preferredLocale;
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = getCs2ToolPathForLocale(legacyCs2ToolId, canonicalLocale);
    return NextResponse.redirect(redirectUrl, 308);
  }

  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = localizePath(preferredLocale, pathname);

  const response = NextResponse.redirect(redirectUrl);
  persistLocaleCookies(response, preferredLocale);

  return response;
}

export const config = {
  matcher: [
    // Already-localized routes never need locale negotiation in middleware.
    '/((?!api|_next|.*\\..*|pt-br(?:/|$)|en(?:/|$)|es(?:/|$)|zh(?:/|$)|fr(?:/|$)).*)',
    // Preserve canonical-host redirects for the two legacy domains.
    {
      source: '/((?!api|_next|.*\\..*).*)',
      has: [{ type: 'host', value: 'lucasqc.com' }],
    },
    {
      source: '/((?!api|_next|.*\\..*).*)',
      has: [{ type: 'host', value: 'www.lucasqc.com' }],
    },
  ],
};
