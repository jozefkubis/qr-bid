import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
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

export default async function InformationPreviewPage({
  params,
}: PageProps<"/[locale]/[informationPage]">) {
  if (!showInformationPreviews) notFound();

  const { locale, informationPage } = await params;
  if (!hasLocale(routing.locales, locale) || !isInformationPreviewPage(informationPage)) notFound();

  setRequestLocale(locale);
  const t = await getTranslations("Information");

  return (
    <InformationPageLayout title={t(`pages.${informationPage}`)} subtitle={t("previewTitle")}>
      <p>{t("previewDescription")}</p>
    </InformationPageLayout>
  );
}
