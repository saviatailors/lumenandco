import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { LogOut } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import ChatThread from "@/crm/ChatThread";
import SignIn, { SignInFrame } from "@/crm/SignIn";
import { useChatChannels } from "@/crm/data";
import { Button, buttonClass, Card, Select } from "@/crm/ui";
import { supabase } from "@/lib/supabase-client";
import { cn } from "@/lib/utils";
import { useCompanies, usePortalWork, type Company } from "./data";
import InvoicesTab from "./InvoicesTab";
import WorkTab from "./WorkTab";

export const TABS = { work: "Your work", invoices: "Invoices", messages: "Messages" } as const;
export type Tab = keyof typeof TABS;

/** undefined while checking, null when signed out. */
function useUser() {
  const [user, setUser] = useState<User | null>();
  const queryClient = useQueryClient();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) queryClient.removeQueries({ queryKey: ["crm"] });
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient]);
  return user;
}

const signOut = () => void supabase.auth.signOut({ scope: "local" });

export default function PortalApp() {
  const search = useSearch({ from: "/client" });
  const user = useUser();
  const companies = useCompanies(user?.id, search.as);

  if (user === null) return <SignIn title="Sign in to your client portal" path="/client/" />;
  if (companies.error) {
    return (
      <SignInFrame title="The portal couldn't be reached">
        <p className="mb-4 text-sm text-neutral-600">{companies.error.message}</p>
        <Button look="primary" onClick={() => void companies.refetch()}>
          Try again
        </Button>
      </SignInFrame>
    );
  }
  if (!user || !companies.data) {
    return (
      <p role="status" className="flex min-h-dvh items-center justify-center text-sm">
        Loading…
      </p>
    );
  }
  if (!companies.data.length) {
    return (
      <SignInFrame title="Nothing to show yet">
        <p className="mb-4 text-sm text-neutral-600">
          {user.email} isn't linked to a client. Ask your contact at Lumen & Co to give it portal
          access.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={signOut}>Use another email</Button>
          <Link className={buttonClass("quiet")} to="/sahit/">
            Lumen & Co team? Open the CRM
          </Link>
        </div>
      </SignInFrame>
    );
  }
  return <Portal userId={user.id} companies={companies.data} preview={!!search.as} />;
}

function Portal({
  userId,
  companies,
  preview,
}: {
  userId: string;
  companies: Company[];
  preview: boolean;
}) {
  const search = useSearch({ from: "/client" });
  const navigate = useNavigate();
  const [companyId, setCompanyId] = useState(companies[0].id);
  const company = companies.find((c) => c.id === companyId) ?? companies[0];
  const tab = search.tab ?? "work";
  const waiting =
    usePortalWork(company.id).data?.filter((t) => t.status === "client_approval").length ?? 0;
  const unread = useChatChannels().data?.find((c) => c.channel === company.id)?.unread ?? 0;
  const counts: Record<Tab, number> = {
    work: waiting,
    invoices: 0,
    messages: preview || tab === "messages" ? 0 : unread,
  };

  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-900">
      {preview && (
        <p className="bg-neutral-900 px-4 py-2 text-center text-sm text-white">
          This is the portal {company.company_name} sees. You can look, but not change anything.
        </p>
      )}
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-2 p-4">
          <img src="/lumen-and-co-logo.png" alt="Lumen & Co" className="h-8 w-auto" />
          {companies.length > 1 ? (
            <Select
              aria-label="Company"
              className="w-52"
              options={Object.fromEntries(companies.map((c) => [c.id, c.company_name]))}
              value={company.id}
              onChange={(e) => setCompanyId(e.target.value)}
            />
          ) : (
            <p className="font-semibold">{company.company_name}</p>
          )}
          {!preview && (
            <Button look="quiet" className="ml-auto" onClick={signOut}>
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </Button>
          )}
        </div>
        <nav aria-label="Client portal" className="mx-auto flex max-w-4xl gap-1 px-3">
          {(Object.keys(TABS) as Tab[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-current={tab === t ? "page" : undefined}
              onClick={() => void navigate({ to: "/client/", search: { ...search, tab: t } })}
              className={cn(
                "flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium",
                tab === t
                  ? "border-[#c8370f] text-[#a92e0c]"
                  : "border-transparent text-neutral-700 hover:text-neutral-900",
              )}
            >
              {TABS[t]}
              {counts[t] > 0 && (
                <span className="rounded-full bg-[#c8370f] px-1.5 text-xs text-white">
                  {counts[t]}
                </span>
              )}
            </button>
          ))}
        </nav>
      </header>
      <main key={company.id} className="mx-auto max-w-4xl p-4 md:py-8">
        {tab === "work" && <WorkTab company={company} />}
        {tab === "invoices" && <InvoicesTab company={company} />}
        {tab === "messages" && (
          <Card className="h-[calc(100dvh-14rem)] min-h-80 overflow-hidden">
            <ChatThread
              channel={company.id}
              myId={userId}
              readOnly={preview}
              empty="No messages yet. Write to the Lumen & Co team here."
            />
          </Card>
        )}
      </main>
    </div>
  );
}
