// Browser client. Signed-out visitors can only send an enquiry and read
// published site media; the team gets access through their signed-in session.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./supabase-config";
import { keyAwareFetch } from "./supabase-fetch";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  global: { fetch: keyAwareFetch(SUPABASE_PUBLISHABLE_KEY) },
  auth: { persistSession: true, autoRefreshToken: true },
});
