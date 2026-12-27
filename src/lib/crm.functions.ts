import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase-admin";

const PORTAL_FIELDS =
  "id, name, email, company, website, budget, goal, message, status, next_steps, created_at";

export const getLeadPortal = createServerFn({ method: "POST" })
  .validator((data) => z.object({ token: z.string().trim().min(16).max(80) }).parse(data))
  .handler(async ({ data }) => {
    const supabase = supabaseAdmin();
    const { data: row, error } = await supabase
      .from("leads")
      .select(PORTAL_FIELDS)
      .eq("portal_token", data.token)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) throw new Error("We couldn't find that enquiry.");

    // Their other enquiries, matched by email. A lead saved without one stands alone.
    const { data: all } = row.email
      ? await supabase
          .from("leads")
          .select(PORTAL_FIELDS)
          .eq("email", row.email)
          .order("created_at", { ascending: false })
          .limit(50)
      : { data: null };

    const enquiries = all?.length ? all : [row];
    return { lead: row, enquiries };
  });
