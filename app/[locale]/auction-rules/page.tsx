import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { InformationPageLayout } from "@/components/layout/information-page-layout";
import { routing } from "@/i18n/routing";
import { hasInformationPageLink, isInformationPagePublished } from "@/lib/information-pages";

const page = "auction-rules";

const sectionIds = [
  "nature", "eligibility", "seller-responsibilities", "creation-and-editing",
  "bidder-responsibilities", "bidding", "cancellation", "auction-ending",
  "result-offer", "confirming-interest", "ending-negotiations", "completing-sale",
  "prohibited-conduct", "fair-use",
] as const;

type RuleSection = {
  before: string[];
  items?: string[];
  after?: string[];
};

export async function generateMetadata({ params }: PageProps<"/[locale]/auction-rules">): Promise<Metadata> {
  if (!hasInformationPageLink(page)) return { robots: { index: false, follow: false } };

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Information.AuctionRules" });
  return {
    title: `${t("title")} — QRBid`,
    description: t("intro"),
    robots: isInformationPagePublished(page) ? undefined : { index: false, follow: false },
  };
}

export default async function AuctionRulesPage({ params }: PageProps<"/[locale]/auction-rules">) {
  if (!hasInformationPageLink(page)) notFound();

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Information.AuctionRules");

  return (
    <InformationPageLayout title={t("title")} subtitle={t("intro")} relatedPages={["prohibited-items", "faq", "terms"]}>
      <nav aria-labelledby="auction-rules-contents" className="rounded-soft border border-border bg-surface px-4 pb-4 sm:px-6">
        <h2 id="auction-rules-contents" className="mt-4! text-primary">{t("contents")}</h2>
        <ol className="mt-2 grid list-decimal gap-x-8 pl-6 text-primary-hover sm:grid-cols-2">
          {sectionIds.map((id) => (
            <li key={id} className="pl-1">
              <a href={`#${id}`} className="inline-flex min-h-11 items-center rounded-soft underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {t(`sections.${id}.title`)}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      {sectionIds.map((id, index) => {
        const { before, items, after }: RuleSection = t.raw(`sections.${id}.body`);
        return (
          <section key={id} aria-labelledby={id} className="space-y-3">
            <h2 id={id} tabIndex={-1} className="scroll-mt-2 text-primary">
              {index + 1}. {t(`sections.${id}.title`)}
            </h2>
            {before.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            {items && (
              <ul className="list-disc space-y-1 pl-6 marker:text-primary">
                {items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
            {after?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>
        );
      })}
    </InformationPageLayout>
  );
}
