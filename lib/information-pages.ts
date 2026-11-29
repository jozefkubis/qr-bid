import "server-only";

export const informationPageGroups = {
  product: ["how-it-works", "faq", "auction-rules", "contact"],
  legal: ["terms", "privacy", "cookies", "prohibited-items"],
} as const;

export type InformationPage = (typeof informationPageGroups)[keyof typeof informationPageGroups][number];

export const informationPages: readonly InformationPage[] = Object.values(informationPageGroups).flat();

export function isInformationPage(value: string): value is InformationPage {
  return informationPages.some((page) => page === value);
}

// Publish links together with their approved, localized static routes.
const publishedInformationPages: readonly InformationPage[] = [];

export const showInformationPreviews = process.env.NODE_ENV === "development";

export function hasInformationPageLink(page: InformationPage) {
  return showInformationPreviews || publishedInformationPages.includes(page);
}
