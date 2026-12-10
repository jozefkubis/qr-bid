import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "sk"],
  defaultLocale: "en",
  localePrefix: "always",
  localeDetection: false,
  localeCookie: false,
});

export type AppLocale = (typeof routing.locales)[number];

export const slovakPilotInformationPages = ["terms", "privacy", "contact"] as const;
