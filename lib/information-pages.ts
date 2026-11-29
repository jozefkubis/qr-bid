import "server-only";

export const informationPageGroups = {
  product: ["how-it-works", "faq", "auction-rules", "contact"],
  legal: ["terms", "privacy", "cookies", "prohibited-items"],
} as const;

export type InformationPage = (typeof informationPageGroups)[keyof typeof informationPageGroups][number];

const completedInformationPages: readonly InformationPage[] = ["how-it-works", "faq", "auction-rules", "prohibited-items"];

export const informationPreviewPages = Object.values(informationPageGroups).flat()
  .filter((page) => !completedInformationPages.includes(page));

export function isInformationPreviewPage(value: string): value is InformationPage {
  return informationPreviewPages.some((page) => page === value);
}

// Publish links together with their approved, localized static routes.
const publishedInformationPages: readonly InformationPage[] = [];

export const showInformationPreviews = process.env.NODE_ENV === "development";

export function isInformationPagePublished(page: InformationPage) {
  return publishedInformationPages.includes(page);
}

export function hasInformationPageLink(page: InformationPage) {
  return isInformationPagePublished(page) || (showInformationPreviews && completedInformationPages.includes(page));
}
