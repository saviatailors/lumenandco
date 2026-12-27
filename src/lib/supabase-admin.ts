// Server-only Supabase helpers. Never import this from browser code: it reads
// the secret service key from the environment.
import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-config";
import { keyAwareFetch } from "./supabase-fetch";

/** Privileged client: bypasses row level security. Server handlers only. */
export function supabaseAdmin() {
  const key =
    process.env["EXTERNAL_SUPABASE_SERVICE_KEY"] || process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!key) {
    throw new Error("Missing EXTERNAL_SUPABASE_SERVICE_KEY environment variable.");
  }
  return createClient<Database>(SUPABASE_URL, key, {
    global: { fetch: keyAwareFetch(key) },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** Client acting as the signed-in user (row level security applies). */
function supabaseAsUser(token: string) {
  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: {
      fetch: keyAwareFetch(SUPABASE_PUBLISHABLE_KEY, { Authorization: `Bearer ${token}` }),
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/**
 * Only for active team members (owner, admin or staff in the database).
 * Supabase itself checks the token, so a made-up one is refused.
 */
export const requireTeam = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const token = getRequest()
    ?.headers.get("authorization")
    ?.replace(/^Bearer\s+/i, "")
    .trim();
  if (!token) throw new Error("Please sign in.");

  const db = supabaseAsUser(token);
  const { data: auth, error } = await db.auth.getUser(token);
  if (error || !auth.user?.email) throw new Error("Please sign in again.");

  const { data: member } = await db
    .from("profiles")
    .select("role, is_active")
    .eq("id", auth.user.id)
    .maybeSingle();
  if (!member?.is_active || !["owner", "admin", "staff"].includes(member.role)) {
    throw new Error("This account doesn't have access to the CRM.");
  }
  return next({ context: { email: auth.user.email } });
});
