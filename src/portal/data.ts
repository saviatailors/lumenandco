// What a client sees. Every query names the company, so a team member looking
// at the portal gets the same rows; for a client the database allows no others.
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase-client";

const SHARED = ["client_approval", "changes_requested", "approved", "published", "done"];

export type Company = {
  id: string;
  company_name: string;
  gstin: string;
  billing_address: string;
  can_approve: boolean;
};

function unwrap<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (result.error) throw new Error(result.error.message);
  return result.data as NonNullable<T>;
}

/** The person's companies, or the one a team member asked to look at. */
export const useCompanies = (userId: string | undefined, previewId: string | undefined) =>
  useQuery({
    queryKey: ["crm", "portal-companies", userId, previewId],
    enabled: !!userId,
    queryFn: async (): Promise<Company[]> => {
      if (!previewId) return unwrap(await supabase.rpc("my_companies"));
      const rows = unwrap(
        await supabase
          .from("clients")
          .select("id, company_name, gstin, billing_address")
          .eq("id", previewId),
      );
      return rows.map((c) => ({ ...c, can_approve: false }));
    },
  });

export const usePortalWork = (companyId: string) =>
  useQuery({
    queryKey: ["crm", "portal-work", companyId],
    refetchInterval: 60_000,
    queryFn: async () => {
      const rows = unwrap(
        await supabase
          .from("tasks")
          .select("*, task_versions(*), task_comments(*)")
          .eq("client_id", companyId)
          .in("status", SHARED)
          .not("task_versions.shared_at", "is", null)
          .eq("task_comments.is_internal", false)
          .order("updated_at", { ascending: false })
          .order("version", { referencedTable: "task_versions", ascending: false })
          .order("created_at", { referencedTable: "task_comments" })
          .limit(200),
      );
      return rows.filter((t) => t.task_versions.length > 0);
    },
  });
export type PortalTask = NonNullable<ReturnType<typeof usePortalWork>["data"]>[number];

export const usePortalInvoices = (companyId: string) =>
  useQuery({
    queryKey: ["crm", "portal-invoices", companyId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("invoices")
          .select("*, invoice_items(*), payments(*)")
          .eq("client_id", companyId)
          .neq("status", "draft")
          .order("issue_date", { ascending: false }),
      ),
  });

export async function review(taskId: string, approve: boolean, feedback: string) {
  unwrap(
    await supabase.rpc("review_deliverable", {
      p_task_id: taskId,
      p_approve: approve,
      p_feedback: feedback,
    }),
  );
}
