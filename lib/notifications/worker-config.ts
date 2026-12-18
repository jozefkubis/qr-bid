import "server-only";

import { parsePublishableKey } from "@clerk/shared/keys";

function requiredValue(value: string | undefined) {
  if (!value || /[^!-~]/.test(value)) throw new Error("Invalid notification worker configuration.");
  return value;
}

function requiredOrigin(value: string | undefined) {
  const raw = requiredValue(value);
  // Never include the rejected URL (possibly containing credentials) in an error.
  const url = URL.canParse(raw) ? new URL(raw) : null;
  if (!url || !/^https:\/\/[^@/?#\\]+\/?$/i.test(raw)) {
    throw new Error("Invalid notification worker configuration.");
  }
  return url.origin;
}

export function readWorkerConfig() {
  const mode = process.env.QRBID_NOTIFICATION_WORKER_MODE;
  if (mode === "simulate") return { mode } as const;
  if (mode !== "live") return { mode: "disabled" } as const;

  const appUrl = requiredOrigin(process.env.QRBID_APP_URL);
  const supabaseUrl = requiredOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL);
  // Next.js can inline the direct reference above. Read the runtime origin separately.
  const runtimeEnv = process.env;
  const runtimeSupabaseUrl = requiredOrigin(runtimeEnv.NEXT_PUBLIC_SUPABASE_URL);
  requiredValue(process.env.QRBID_WORKER_SECRET);
  const resendKey = requiredValue(process.env.RESEND_API_KEY);
  const supabaseKey = requiredValue(process.env.SUPABASE_SECRET_KEY);
  const clerkKey = requiredValue(process.env.CLERK_SECRET_KEY);
  const clerk = parsePublishableKey(requiredValue(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY));

  if (
    process.env.VERCEL !== "1" ||
    process.env.VERCEL_ENV !== "production" ||
    process.env.VERCEL_TARGET_ENV !== "production" ||
    appUrl !== "https://getqrbid.com" ||
    runtimeSupabaseUrl !== supabaseUrl ||
    supabaseUrl !== "https://hylkwkpuwkpdvqczlkma.supabase.co" ||
    clerk?.instanceType !== "production" ||
    !/^sk_live_.+$/.test(clerkKey) ||
    !/^re_.+$/.test(resendKey) ||
    !/^sb_secret_.+$/.test(supabaseKey)
  ) {
    throw new Error("Invalid notification worker configuration.");
  }

  return { mode, appUrl, supabaseUrl, resendKey } as const;
}
