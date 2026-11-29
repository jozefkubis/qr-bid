import { BellRing, Camera, Gavel, Mail, QrCode, ScanLine, Timer, TrendingUp, Check } from "lucide-react";
import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { InformationPageLayout } from "@/components/layout/information-page-layout";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hasInformationPageLink, isInformationPagePublished } from "@/lib/information-pages";

const page = "how-it-works";

const steps = {
  sell: [
    { id: "create", icon: Camera },
    { id: "share", icon: QrCode },
    { id: "follow", icon: TrendingUp },
    { id: "result", icon: BellRing },
    { id: "arrange", icon: Mail },
  ],
  bid: [
    { id: "open", icon: ScanLine },
    { id: "review", icon: Camera },
    { id: "place", icon: Gavel },
    { id: "result", icon: Timer },
    { id: "contact", icon: Mail },
  ],
} as const;

const benefits = ["fees", "commission", "installation", "nonBinding", "direct"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/how-it-works">): Promise<Metadata> {
  if (!hasInformationPageLink(page)) return { robots: { index: false, follow: false } };

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({ locale, namespace: "Information.HowItWorks" });
  return {
    title: `${t("title")} — QRBid`,
    description: t("intro"),
    robots: isInformationPagePublished(page) ? undefined : { index: false, follow: false },
  };
}

export default async function HowItWorksPage({ params }: PageProps<"/[locale]/how-it-works">) {
  if (!hasInformationPageLink(page)) notFound();

  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Information.HowItWorks");

  return (
    <InformationPageLayout wide title={t("title")} subtitle={t("intro")} relatedPages={["auction-rules", "prohibited-items"]}>
      <div className="grid gap-8 md:grid-cols-2">
        {(["sell", "bid"] as const).map((group) => (
          <section key={group} aria-labelledby={`steps-${group}`}>
            <h2 id={`steps-${group}`} className="text-primary">{t(`${group}.title`)}</h2>
            <ol className="mt-4 grid gap-3">
              {steps[group].map(({ id, icon: Icon }, index) => (
                <li key={id} className="flex min-w-0 items-start gap-3 rounded-soft border border-border bg-surface p-4 sm:gap-4 sm:p-5">
                  <div aria-hidden="true" className="grid shrink-0 justify-items-center gap-1">
                    <span className="grid size-10 place-items-center rounded-soft bg-primary/10 text-primary-hover">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs font-bold tabular-nums text-primary-hover">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="min-w-0">
                    <h3 className="mt-0! leading-snug">{t(`${group}.steps.${id}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-base">{t(`${group}.steps.${id}.description`)}</p>
                  </div>
                </li>
              ))}
            </ol>
            {group === "sell" && (
              <Link href="/auctions/new" className="mt-4 inline-flex min-h-11 items-center rounded-soft border border-primary-hover bg-primary-hover px-5 py-2 font-semibold text-white hover:bg-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {t("createAuction")}
              </Link>
            )}
          </section>
        ))}
      </div>
      <section aria-labelledby="transparent-heading" className="mt-10 rounded-soft border border-border bg-surface-muted px-4 pb-5 sm:px-6 sm:pb-6">
        <h2 id="transparent-heading" className="text-primary">{t("transparent.title")}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {benefits.map((id) => (
            <li key={id} className="flex items-start gap-2">
              <Check aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary-hover" />
              <span>{t(`transparent.items.${id}`)}</span>
            </li>
          ))}
        </ul>
      </section>
      {hasInformationPageLink("faq") && (
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p>{t("moreQuestions")}</p>
          <Link href="/faq" className="inline-flex min-h-11 items-center rounded-soft px-1 font-semibold text-primary-hover underline hover:text-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
            {t("faqLink")}
          </Link>
        </div>
      )}
    </InformationPageLayout>
  );
}
