import "server-only";

import { auth } from "@clerk/nextjs/server";
import { createPublicSupabaseServerClient, createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuctionCreationAccess(): Promise<"allowed" | "sign_in" | "restricted"> {
  try {
    const { userId, getToken } = await auth();
    const token = userId ? await getToken() : null;
    if (userId && !token) return "restricted";

    const client = token ? createSupabaseServerClient(token) : createPublicSupabaseServerClient();
    const { data, error } = await client.rpc("get_auction_creation_access");
    if (error) return "restricted";
    if (userId && data === "allowed") return "allowed";
    if (!userId && data === "sign_in") return "sign_in";
    return "restricted";
  } catch {
    return "restricted";
  }
}
