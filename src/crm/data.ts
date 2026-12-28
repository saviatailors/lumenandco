// Everything the CRM reads and writes. It talks to Supabase as the signed-in
// team member, so the database's own access rules decide what is allowed.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase-client";
import type { Database } from "@/integrations/supabase/types";
import { useToast } from "@/app/components/ui/Toast";

type Tables = Database["public"]["Tables"];
type TableName = keyof Tables;
export type Row<T extends TableName> = Tables[T]["Row"];
export type NewRow<T extends TableName> = Tables[T]["Insert"];
export type Patch<T extends TableName> = Tables[T]["Update"];

function unwrap<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
  if (result.error) throw new Error(result.error.message);
  return result.data as NonNullable<T>;
}

/** Supabase returns at most 1,000 rows at a time, so ask until there are none left. */
async function everyRow<T>(
  page: (
    from: number,
    to: number,
  ) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
): Promise<T[]> {
  const rows: T[] = [];
  for (;;) {
    const next = unwrap(await page(rows.length, rows.length + 999));
    rows.push(...next);
    if (next.length < 1000) return rows;
  }
}

const list = <T>(key: string, load: () => Promise<T>) => ({
  queryKey: ["crm", key],
  queryFn: load,
  staleTime: 15_000,
  refetchOnWindowFocus: true,
});

export const useLeads = () =>
  useQuery({
    ...list("leads", () =>
      everyRow((from, to) =>
        supabase
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
    ),
    // New enquiries should turn up while the page is just sitting open.
    refetchInterval: 60_000,
  });
export type Lead = Row<"leads">;

export const useLeadEvents = (leadId: string) =>
  useQuery(
    list(`lead-events:${leadId}`, async () =>
      unwrap(
        await supabase
          .from("lead_events")
          .select("*")
          .eq("lead_id", leadId)
          .order("created_at", { ascending: false }),
      ),
    ),
  );

export const useLeadTasks = (leadId: string) =>
  useQuery(
    list(`lead-tasks:${leadId}`, async () =>
      unwrap(
        await supabase.from("lead_tasks").select("*").eq("lead_id", leadId).order("created_at"),
      ),
    ),
  );

export const useClients = () =>
  useQuery(
    list("clients", () =>
      everyRow((from, to) =>
        supabase
          .from("clients")
          .select("*, client_contacts(*), contracts(*)")
          .order("company_name")
          .order("id")
          .range(from, to),
      ),
    ),
  );
export type Client = NonNullable<ReturnType<typeof useClients>["data"]>[number];

export const useClientActivity = (clientId: string) =>
  useQuery(
    list(`activities:${clientId}`, async () =>
      unwrap(
        await supabase
          .from("activities")
          .select("*, profiles(full_name, email)")
          .eq("client_id", clientId)
          .order("occurred_at", { ascending: false }),
      ),
    ),
  );

export const useTasks = () =>
  useQuery(
    list("tasks", () =>
      everyRow((from, to) =>
        supabase
          .from("tasks")
          .select("*")
          .order("due_date", { nullsFirst: false })
          .order("id")
          .range(from, to),
      ),
    ),
  );
export type Task = Row<"tasks">;

export const useVersions = (taskId: string) =>
  useQuery(
    list(`versions:${taskId}`, async () =>
      unwrap(
        await supabase
          .from("task_versions")
          .select("*")
          .eq("task_id", taskId)
          .order("version", { ascending: false }),
      ),
    ),
  );
export type Version = Row<"task_versions">;

export const useComments = (taskId: string) =>
  useQuery(
    list(`comments:${taskId}`, async () =>
      unwrap(
        await supabase.from("task_comments").select("*").eq("task_id", taskId).order("created_at"),
      ),
    ),
  );

const WORK_BUCKET = "client-files";

/** Adds a version from an uploaded file or a link. The database numbers it. */
export async function addVersion(taskId: string, source: { file?: File; link?: string }) {
  let file_path = "";
  if (source.file) {
    const name = source.file.name.replace(/[^a-zA-Z0-9._-]/g, "-").slice(-60);
    file_path = `work/${taskId}/${crypto.randomUUID()}-${name}`;
    const { error } = await supabase.storage.from(WORK_BUCKET).upload(file_path, source.file);
    if (error) throw new Error(`The file couldn't be uploaded: ${error.message}`);
  }
  await insert("task_versions", { task_id: taskId, file_path, link: source.link ?? "" });
}

/** Uploaded work is private, so it opens through a link that stops working. */
export const useVersionUrl = (version: Version) =>
  useQuery({
    queryKey: ["crm", "file", version.id],
    staleTime: 45 * 60_000,
    refetchInterval: 45 * 60_000,
    queryFn: async () => {
      if (!version.file_path) return version.link;
      const { data, error } = await supabase.storage
        .from(WORK_BUCKET)
        .createSignedUrl(version.file_path, 60 * 60);
      if (error) throw new Error(error.message);
      return data.signedUrl;
    },
  });

// Chat -----------------------------------------------------------------------

/** "team", or a client's id. */
export type Channel = string;

export const useChatChannels = () =>
  useQuery({
    ...list("chat-channels", async () => unwrap(await supabase.rpc("chat_channels"))),
    refetchInterval: 20_000,
  });

export const useChatMessages = (channel: Channel) =>
  useQuery({
    ...list(`chat:${channel}`, async () => {
      const query = supabase.from("chat_messages").select("*");
      const rows = unwrap(
        await (channel === "team" ? query.is("client_id", null) : query.eq("client_id", channel))
          .order("created_at", { ascending: false })
          .limit(200),
      );
      return rows.reverse();
    }),
    refetchInterval: 4_000,
  });

export const sendChat = (channel: Channel, body: string) =>
  insert("chat_messages", { client_id: channel === "team" ? null : channel, body });

export async function markChatRead(channel: Channel) {
  const { error } = await supabase.rpc("mark_chat_read", { p_channel: channel });
  if (error) throw new Error(error.message);
}

/** Who invoices are from. Clients can read it too, to print theirs. */
export const useBusiness = () =>
  useQuery(
    list("business", async () =>
      unwrap(await supabase.from("business_details").select("*").single()),
    ),
  );
export type Business = Row<"business_details">;

export async function updateBusiness(patch: Patch<"business_details">) {
  unwrap(await supabase.from("business_details").update(patch).eq("id", true).select().single());
}

export const useInvoices = () =>
  useQuery(
    list("invoices", () =>
      everyRow((from, to) =>
        supabase
          .from("invoices")
          .select("*, invoice_items(*), payments(*)")
          .order("issue_date", { ascending: false })
          .order("invoice_number", { ascending: false })
          .range(from, to),
      ),
    ),
  );
export type Invoice = NonNullable<ReturnType<typeof useInvoices>["data"]>[number];

export const useExpenses = () =>
  useQuery(
    list("expenses", () =>
      everyRow((from, to) =>
        supabase
          .from("expenses")
          .select("*")
          .order("spent_on", { ascending: false })
          .order("id")
          .range(from, to),
      ),
    ),
  );

export type Expense = Row<"expenses">;

export const useServices = () =>
  useQuery(
    list("services", async () => unwrap(await supabase.from("services").select("*").order("name"))),
  );

export const useSiteMediaList = () =>
  useQuery({
    queryKey: ["crm", "site_media"],
    queryFn: async () =>
      unwrap(await supabase.from("site_media").select("*").order("sort_order").order("created_at")),
  });

export type SiteMedia = Row<"site_media">;

/** People who have signed in at least once. */
export const useTeam = () =>
  useQuery(
    list("team", async () =>
      unwrap(
        await supabase
          .from("profiles")
          .select("id, email, full_name, role")
          .in("role", ["owner", "admin", "staff"])
          .order("email"),
      ),
    ),
  );

/** Everyone who is allowed to sign in. Owners and admins only. */
export const useTeamAccess = () =>
  useQuery(
    list("team-access", async () =>
      unwrap(await supabase.from("admin_users").select("email, role").order("created_at")),
    ),
  );

export const teamNames = (team: { id: string; full_name: string; email: string }[] = []) =>
  Object.fromEntries(team.map((m) => [m.id, m.full_name || m.email]));

/**
 * Runs a change, then reloads whatever is on screen. If it fails, says so
 * instead of pretending it worked.
 */
export function useSave() {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ run }: { run: () => Promise<unknown>; done?: string }) => run(),
    onSuccess: (_result, { done }) => {
      if (done) toast.success(done);
    },
    onError: (error) => toast.error("That wasn't saved", error.message),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["crm"] }),
  });
}

// The table name is a type parameter, which supabase-js can't follow through
// its builder, so these three check the row types themselves.
type Untyped = { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
const db = supabase as unknown as Untyped;

export async function insert<T extends TableName>(table: T, row: NewRow<T>): Promise<Row<T>> {
  return unwrap(await db.from(table).insert(row).select().single()) as Row<T>;
}

export async function update<T extends TableName>(table: T, id: string, patch: Patch<T>) {
  // single() turns "nothing matched" into an error rather than a silent no-op.
  unwrap(await db.from(table).update(patch).eq("id", id).select().single());
}

export async function remove(table: TableName, id: string) {
  unwrap(await db.from(table).delete().eq("id", id).select().single());
}

export const convertLead = async (leadId: string) =>
  unwrap(await supabase.rpc("convert_lead", { p_lead_id: leadId }));

export const addClient = async (form: {
  company: string;
  contact: string;
  email: string;
  phone: string;
}) =>
  unwrap(
    await supabase.rpc("add_client", {
      p_company: form.company,
      p_contact: form.contact,
      p_email: form.email,
      p_phone: form.phone,
    }),
  );

/** Only one contact can be the main one, so the old one steps down first. */
export async function makeMainContact(clientId: string, contactId: string) {
  const { error } = await supabase
    .from("client_contacts")
    .update({ is_primary: false })
    .eq("client_id", clientId)
    .eq("is_primary", true);
  if (error) throw new Error(error.message);
  await update("client_contacts", contactId, { is_primary: true });
}

/**
 * Deletes work or a whole client, then the files that were uploaded for it.
 * The files are found first, because the rows that name them go too.
 */
export async function removeWithFiles(table: "tasks" | "clients", id: string) {
  const taskIds =
    table === "tasks"
      ? [id]
      : unwrap(await supabase.from("tasks").select("id").eq("client_id", id)).map((t) => t.id);
  const versions = taskIds.length
    ? unwrap(await supabase.from("task_versions").select("file_path").in("task_id", taskIds))
    : [];
  await remove(table, id);
  const files = versions.map((v) => v.file_path).filter(Boolean);
  if (!files.length) return;
  const { error } = await supabase.storage.from(WORK_BUCKET).remove(files);
  // Nothing points at the files any more; leftovers are only clutter.
  if (error) console.warn("Some files couldn't be deleted:", error.message);
}

export type InvoiceDraft = {
  issueDate: string;
  dueDate: string;
  taxPercent: number;
  notes: string;
  items: { description: string; quantity: number; unit_price_paise: number }[];
};

export async function updateInvoice(id: string, invoice: InvoiceDraft) {
  const { error } = await supabase.rpc("update_invoice", {
    p_invoice_id: id,
    p_issue_date: invoice.issueDate,
    p_due_date: invoice.dueDate,
    p_tax_percent: invoice.taxPercent,
    p_items: invoice.items,
    p_notes: invoice.notes,
  });
  if (error) throw new Error(error.message);
}

export async function createInvoice(
  invoice: InvoiceDraft & { clientId: string; contractId?: string },
) {
  return unwrap(
    await supabase.rpc("create_invoice", {
      p_client_id: invoice.clientId,
      p_issue_date: invoice.issueDate,
      p_due_date: invoice.dueDate,
      p_tax_percent: invoice.taxPercent,
      p_items: invoice.items,
      p_notes: invoice.notes,
      p_contract_id: invoice.contractId,
    }),
  );
}

export async function setTeamAccess(email: string, role: string) {
  unwrap(
    await supabase
      .from("admin_users")
      .upsert({ email: email.trim().toLowerCase(), role })
      .select()
      .single(),
  );
}

export async function removeTeamAccess(email: string) {
  unwrap(await supabase.from("admin_users").delete().eq("email", email).select().single());
}
