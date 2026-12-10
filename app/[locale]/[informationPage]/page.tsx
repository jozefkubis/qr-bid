import { readFileSync } from "node:fs";
import path from "node:path";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { InformationPageLayout } from "@/components/layout/information-page-layout";
import { routing } from "@/i18n/routing";
import {
  informationPreviewPages,
  isInformationPreviewPage,
  showInformationPreviews,
} from "@/lib/information-pages";

export function generateStaticParams() {
  return informationPreviewPages.map((informationPage) => ({ informationPage }));
}

export const instant = false;

export const metadata = { robots: { index: false, follow: false } };

const contactAddresses = [
  ["info@getqrbid.com", "Všeobecné informácie"],
  ["support@getqrbid.com", "Používateľská a technická podpora"],
  ["privacy@getqrbid.com", "Ochrana osobných údajov a GDPR žiadosti"],
  ["legal@getqrbid.com", "Právne záležitosti"],
  ["report@getqrbid.com", "Nahlasovanie obsahu a porušení pravidiel"],
] as const;

const legalDrafts = {
  terms: readFileSync(path.join(process.cwd(), "context/legal-drafts/terms-of-use.sk.md"), "utf8"),
  privacy: readFileSync(path.join(process.cwd(), "context/legal-drafts/privacy-policy.sk.md"), "utf8"),
} as const;

export default async function InformationPage({
  params,
}: PageProps<"/[locale]/[informationPage]">) {
  const { locale, informationPage } = await params;
  if (!hasLocale(routing.locales, locale) || !isInformationPreviewPage(informationPage)) notFound();

  setRequestLocale(locale);
  if (locale === "sk" && informationPage === "contact") {
    return (
      <InformationPageLayout title="Kontakt" relatedPages={["terms", "privacy"]}>
        <p>Prevádzkovateľ QRBid je Jozef Kubis, fyzická osoba.</p>
        <dl className="space-y-4">
          {contactAddresses.map(([email, purpose]) => (
            <div key={email}>
              <dt className="font-semibold">{purpose}</dt>
              <dd><a className="text-primary-hover underline" href={`mailto:${email}`}>{email}</a></dd>
            </div>
          ))}
        </dl>
      </InformationPageLayout>
    );
  }

  if (locale === "sk" && (informationPage === "terms" || informationPage === "privacy")) {
    const draft = legalDrafts[informationPage];
    const t = await getTranslations("Information");
    // The layout supplies the title. Draft notes and metadata precede the first article.
    const firstArticle = draft.indexOf("\n## ");
    if (firstArticle === -1) throw new Error("The legal draft must contain an article heading.");

    return (
      <InformationPageLayout
        title={t(`pages.${informationPage}`)}
        subtitle="Pracovné znenie pre pilot Early Access"
        relatedPages={informationPage === "terms" ? ["privacy", "contact"] : ["terms", "contact"]}
      >
        <div className="space-y-4 [&_a]:text-primary-hover [&_a]:underline [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:list-disc [&_ul]:ps-6">
          <Markdown>{draft.slice(firstArticle).trimStart()}</Markdown>
        </div>
      </InformationPageLayout>
    );
  }

  if (!showInformationPreviews) notFound();
  const t = await getTranslations("Information");

  return (
    <InformationPageLayout title={t(`pages.${informationPage}`)} subtitle={t("previewTitle")}>
      <p>{t("previewDescription")}</p>
    </InformationPageLayout>
  );
}
