import { getLocale, getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LanguagePreview } from "@/components/layout/language-preview";
import { Link } from "@/i18n/navigation";
import { hasInformationPageLink, informationPageGroups } from "@/lib/information-pages";

const copyrightYear = new Date().getFullYear();

export async function SiteFooter() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Information")]);

  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-5 py-5 md:grid-cols-3 md:gap-8 md:py-7">
          <div>
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-soft font-heading text-lg font-semibold text-primary hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              QRBid
            </Link>
            <p className="max-w-40 text-sm text-muted-foreground">{t("tagline")}</p>
          </div>
          {Object.entries(informationPageGroups).map(([group, pages]) => {
            const availablePages = pages.filter((page) => hasInformationPageLink(page, locale));
            if (!availablePages.length) return null;

            return (
              <nav key={group} aria-label={t(group)}>
                <p className="text-sm font-bold text-foreground md:pt-2">{t(group)}</p>
                <ul className="mt-1">
                  {availablePages.map((page) => (
                    <li key={page}>
                      <Link
                        href={`/${page}`}
                        className="inline-flex min-h-11 items-center rounded-soft text-sm text-muted-foreground hover:text-primary-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      >
                        {t(`pages.${page}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-2">
          <small className="text-xs text-muted-foreground">{t("copyright", { year: String(copyrightYear) })}</small>
          <Suspense fallback={<div aria-hidden="true" className="h-11 w-24" />}>
            <LanguagePreview variant="footer" />
          </Suspense>
        </div>
      </div>
    </footer>
  );
}
