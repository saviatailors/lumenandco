import { useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  Briefcase,
  CheckSquare,
  Film,
  IndianRupee,
  LogOut,
  Settings,
  Sun,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLeads } from "./data";
import SignIn, { SignInFrame } from "./SignIn";
import { Button } from "./ui";
import { useTeamSession, type Member } from "./useTeamSession";
import type { View } from "./search";
import TodayView from "./views/TodayView";
import LeadsView from "./views/LeadsView";
import ClientsView from "./views/ClientsView";
import WorkView from "./views/WorkView";
import MoneyView from "./views/MoneyView";
import WebsiteView from "./views/WebsiteView";
import SettingsView from "./views/SettingsView";

const NAV: { view: View; text: string; icon: LucideIcon }[] = [
  { view: "today", text: "Today", icon: Sun },
  { view: "leads", text: "Leads", icon: UserPlus },
  { view: "clients", text: "Clients", icon: Briefcase },
  { view: "work", text: "Work", icon: CheckSquare },
  { view: "money", text: "Money", icon: IndianRupee },
  { view: "website", text: "Website", icon: Film },
  { view: "settings", text: "Settings", icon: Settings },
];

export default function CrmApp() {
  const { state, signOut, retry } = useTeamSession();

  switch (state.status) {
    case "checking":
      return (
        <p role="status" className="flex min-h-dvh items-center justify-center text-sm">
          Loading…
        </p>
      );
    case "signedOut":
      return <SignIn />;
    case "failed":
      return (
        <SignInFrame title="The CRM couldn't be reached">
          <p className="mb-4 text-sm text-neutral-600">{state.message}</p>
          <Button look="primary" onClick={retry}>
            Try again
          </Button>
        </SignInFrame>
      );
    case "denied":
      return (
        <SignInFrame title="No access">
          <p className="mb-4 text-sm text-neutral-600">
            {state.email} isn't on the team list. An owner can add it under Settings.
          </p>
          <Button onClick={signOut}>Use another account</Button>
        </SignInFrame>
      );
    case "ready":
      return <Workspace member={state.member} signOut={signOut} />;
  }
}

function Workspace({ member, signOut }: { member: Member; signOut: () => void }) {
  const search = useSearch({ from: "/sahit" });
  const navigate = useNavigate();
  const view = search.view ?? "today";
  const open = (id?: string, to: View = view) =>
    void navigate({ to: "/sahit/", search: { view: to, id } });
  const newLeads = useLeads().data?.filter((l) => l.status === "new").length ?? 0;
  // Bumped to start a view afresh when its own nav item is clicked again.
  const [visit, setVisit] = useState(0);

  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-900 md:flex">
      <nav
        aria-label="CRM"
        className="sticky top-0 z-20 flex shrink-0 items-center gap-1 overflow-x-auto border-b border-neutral-200 bg-white p-2 md:h-dvh md:w-52 md:flex-col md:items-stretch md:border-b-0 md:border-r md:p-3"
      >
        <img
          src="/lumen-and-co-logo.png"
          alt="Lumen & Co"
          className="hidden h-9 w-auto self-start md:mx-2 md:mb-5 md:mt-2 md:block"
        />
        {NAV.map(({ view: to, text, icon: Icon }) => (
          <Link
            key={to}
            to="/sahit/"
            search={{ view: to }}
            onClick={() => setVisit((n) => n + 1)}
            aria-current={view === to ? "page" : undefined}
            className={cn(
              "flex min-h-10 shrink-0 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4d23]/50",
              view === to ? "bg-orange-50 text-[#a92e0c]" : "text-neutral-700 hover:bg-neutral-100",
            )}
          >
            <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
            {text}
            {to === "leads" && newLeads > 0 && (
              <span className="ml-auto rounded-full bg-[#c8370f] px-1.5 text-xs text-white">
                {newLeads}
                <span className="sr-only"> new</span>
              </span>
            )}
          </Link>
        ))}
        <div className="ml-auto shrink-0 md:ml-0 md:mt-auto">
          <p className="hidden truncate px-3 pb-1 text-xs text-neutral-500 md:block">
            {member.email}
          </p>
          <Button look="quiet" className="md:w-full md:justify-start" onClick={signOut}>
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="sr-only md:not-sr-only">Sign out</span>
          </Button>
        </div>
      </nav>

      <main key={`${view}-${visit}`} className="min-w-0 flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-6xl">
          {view === "today" && <TodayView open={open} />}
          {view === "leads" && <LeadsView id={search.id} open={open} />}
          {view === "clients" && <ClientsView id={search.id} open={open} member={member} />}
          {view === "work" && <WorkView id={search.id} open={open} />}
          {view === "money" && <MoneyView id={search.id} open={open} member={member} />}
          {view === "website" && <WebsiteView />}
          {view === "settings" && <SettingsView member={member} />}
        </div>
      </main>
    </div>
  );
}
