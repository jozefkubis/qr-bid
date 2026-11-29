import { ChevronDown } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { InformationPageLayout } from "@/components/layout/information-page-layout";
import { routing } from "@/i18n/routing";
import { hasInformationPageLink, isInformationPagePublished } from "@/lib/information-pages";

const page = "faq";

const groups = {
  general: ["what", "cost", "installation", "account", "eligibility", "binding"],
  selling: ["create", "items", "share", "visibility", "edit", "cancel"],
  bidding: ["place", "minimum", "higher", "withdraw", "identity", "extension"],
  completion: ["result", "deadline", "decline", "confirm", "changeMind", "payment"],
} as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">): Promise<Metadata> {
  if (!hasInformationPageLink(page)) return { robots: { index: false, follow: false } };

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Information.Faq" });
  return {
    title: `${t("title")} — QRBid`,
    description: t("description"),
    robots: isInformationPagePublished(page) ? undefined : { index: false, follow: false },
  };
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  if (!hasInformationPageLink(page)) notFound();

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Information.Faq");

  return (
    <InformationPageLayout title={t("title")} relatedPages={["how-it-works", "auction-rules", "prohibited-items"]}>
      <div className="space-y-8">
        {Object.entries(groups).map(([group, questions]) => (
          <section key={group} aria-labelledby={`faq-${group}`}>
            <h2 id={`faq-${group}`} className="text-primary">{t(`groups.${group}.title`)}</h2>
            <div className="mt-3 grid gap-2">
              {questions.map((id) => (
                <details key={id} className="group rounded-soft border border-border bg-surface">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-soft px-4 py-3 font-semibold leading-snug hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus [&::-webkit-details-marker]:hidden">
                    <span>{t(`groups.${group}.questions.${id}.question`)}</span>
                    <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-primary-hover group-open:rotate-180" />
                  </summary>
                  <p className="px-4 pt-1 pb-4 text-muted-foreground">{t(`groups.${group}.questions.${id}.answer`)}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </div>
    </InformationPageLayout>
  );
}
