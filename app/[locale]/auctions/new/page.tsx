import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CreateAuctionForm } from "@/components/auctions/create-auction-form";
import { SiteFooter } from "@/components/layout/site-footer";
import { createAuctionAction } from "@/app/[locale]/auctions/new/actions";
import { Link } from "@/i18n/navigation";
import { getAuctionCreationAccess } from "@/lib/supabase/early-access";
import { ensureCurrentProfile } from "@/lib/supabase/profiles";

export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[locale]/auctions/new">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "AuctionForm" });
  return { title: `${t("pageTitle")} — QRBid` };
}

export default async function CreateAuctionPage({ params }: PageProps<"/[locale]/auctions/new">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const access = await getAuctionCreationAccess();
  if (access === "sign_in") {
    const returnPath = encodeURIComponent(`/${locale}/auctions/new`);
    redirect(`/${locale}/sign-in?redirect_url=${returnPath}`);
  }
  if (access === "restricted") {
    const t = await getTranslations("EarlyAccess");
    return (
      <>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
          <h1 className="text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
          <p className="mt-3 max-w-prose text-muted-foreground">{t("description")}</p>
          <Link className="mt-6 inline-block font-semibold text-primary underline underline-offset-4" href="/how-it-works">
            {t("learnMore")}
          </Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  await ensureCurrentProfile(locale);
  const t = await getTranslations("AuctionForm");
  const action = createAuctionAction.bind(null, locale);

  return (
    <>
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t("pageTitle")}</h1>
        <p className="mt-3 mb-8 text-muted-foreground">{t("pageDescription")}</p>
        <CreateAuctionForm action={action} />
      </main>
      <SiteFooter />
    </>
  );
}
