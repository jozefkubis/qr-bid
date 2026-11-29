import { CircleCheck, CircleX, Info } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { InformationPageLayout } from "@/components/layout/information-page-layout";
import { routing } from "@/i18n/routing";
import { hasInformationPageLink, isInformationPagePublished } from "@/lib/information-pages";

const page = "prohibited-items";
const categories = ["weapons", "drugs", "alcohol", "animals", "property", "accounts", "financial", "content"] as const;

function ItemList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-6 marker:text-muted-foreground">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export async function generateMetadata({ params }: PageProps<"/[locale]/prohibited-items">): Promise<Metadata> {
  if (!hasInformationPageLink(page)) return { robots: { index: false, follow: false } };

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Information.ProhibitedItems" });
  return {
    title: `${t("title")} — QRBid`,
    description: t("intro"),
    robots: isInformationPagePublished(page) ? undefined : { index: false, follow: false },
  };
}

export default async function ProhibitedItemsPage({ params }: PageProps<"/[locale]/prohibited-items">) {
  if (!hasInformationPageLink(page)) notFound();

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Information.ProhibitedItems");

  return (
    <InformationPageLayout title={t("title")} subtitle={t("intro")} relatedPages={["auction-rules", "terms", "contact"]}>
      <section aria-labelledby="allowed-items" className="space-y-3">
        <h2 id="allowed-items" className="flex items-start gap-2">
          <CircleCheck aria-hidden="true" className="mt-1 size-5 shrink-0 text-primary" />
          {t("allowed.title")}
        </h2>
        <p>{t("allowed.intro")}</p>
        <ItemList items={t.raw("allowed.items")} />
        <p>{t("allowed.ownership")}</p>
        <p>{t("allowed.legality")}</p>
      </section>

      <section aria-labelledby="prohibited-items" className="space-y-3 border-t border-border">
        <h2 id="prohibited-items" className="flex items-start gap-2">
          <CircleX aria-hidden="true" className="mt-1 size-5 shrink-0 text-error" />
          {t("prohibited.title")}
        </h2>
        <p>{t("prohibited.intro")}</p>
        {categories.map((category) => (
          <div key={category} className="space-y-2">
            <h3>{t(`prohibited.categories.${category}.title`)}</h3>
            <ItemList items={t.raw(`prohibited.categories.${category}.items`)} />
          </div>
        ))}
      </section>

      <section aria-labelledby="unsupported-items" className="space-y-3 border-t border-border">
        <h2 id="unsupported-items" className="flex items-start gap-2">
          <Info aria-hidden="true" className="mt-1 size-5 shrink-0 text-tertiary" />
          {t("unsupported.title")}
        </h2>
        <p>{t("unsupported.intro")}</p>
        <ItemList items={t.raw("unsupported.items")} />
        <p>{t("unsupported.scope")}</p>
      </section>

      <section aria-labelledby="listing-responsibility" className="space-y-3 border-t border-border">
        <h2 id="listing-responsibility">{t("responsibility.title")}</h2>
        <p>{t("responsibility.rules")}</p>
        <p>{t("responsibility.support")}</p>
      </section>
    </InformationPageLayout>
  );
}
