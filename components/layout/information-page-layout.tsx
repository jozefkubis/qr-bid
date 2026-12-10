import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { Link } from "@/i18n/navigation";
import { hasInformationPageLink, type InformationPage } from "@/lib/information-pages";

type InformationPageLayoutProps = {
  title: string;
  subtitle?: string;
  wide?: boolean;
  children: ReactNode;
  effectiveDate?: Date;
  version?: string;
  relatedPages?: readonly InformationPage[];
};

export async function InformationPageLayout({
  title,
  subtitle,
  wide = false,
  children,
  effectiveDate,
  version,
  relatedPages = [],
}: InformationPageLayoutProps) {
  const [locale, t, format] = await Promise.all([getLocale(), getTranslations("Information"), getFormatter()]);
  const availableRelatedPages = relatedPages.filter((page) => hasInformationPageLink(page, locale));

  return (
    <>
      <main className="flex-1 bg-background">
        <article className={`mx-auto w-full px-4 py-10 wrap-anywhere sm:px-6 sm:py-14 lg:px-8 ${wide ? "max-w-5xl" : "max-w-3xl"}`}>
          <header className="space-y-3">
            <h1 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">{title}</h1>
            {subtitle && <p className="text-lg text-muted-foreground">{subtitle}</p>}
            {(effectiveDate || version) && (
              <dl className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                {effectiveDate && (
                  <div>
                    <dt className="font-bold">{t("effectiveDate")}</dt>
                    <dd>
                      <time dateTime={effectiveDate.toISOString().slice(0, 10)}>
                        {format.dateTime(effectiveDate, { dateStyle: "long", timeZone: "UTC" })}
                      </time>
                    </dd>
                  </div>
                )}
                {version && (
                  <div>
                    <dt className="font-bold">{t("version")}</dt>
                    <dd>{version}</dd>
                  </div>
                )}
              </dl>
            )}
          </header>
          <div className="mt-8 space-y-4 leading-relaxed [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold">
            {children}
          </div>
          {availableRelatedPages.length > 0 && (
            <nav aria-labelledby="related-information-heading" className="mt-8 border-t border-border pt-5">
              <h2 id="related-information-heading" className="text-lg font-semibold">{t("related")}</h2>
              <ul className="mt-1">
                {availableRelatedPages.map((page) => (
                  <li key={page}>
                    <Link href={`/${page}`} className="inline-flex min-h-11 items-center rounded-soft text-primary-hover underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                      {t(`pages.${page}`)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
