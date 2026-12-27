import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  Briefcase,
  Columns3,
  DoorOpen,
  Film,
  IndianRupee,
  ListTodo,
  LogOut,
  MessageSquare,
  Settings,
  Sun,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useChatChannels, useLeads } from "./data";
import SignIn, { SignInFrame } from "./SignIn";
import { Button } from "./ui";
import { isAdmin, useTeamSession, type Member } from "./useTeamSession";
import { ADMIN_VIEWS, type View } from "./search";
import TodayView from "./views/TodayView";
import LeadsView from "./views/LeadsView";
import ClientsView from "./views/ClientsView";
import ChatView from "./views/ChatView";
import MyWorkView from "./views/MyWorkView";
import PortalView from "./views/PortalView";
import WorkView from "./views/WorkView";
import MoneyView from "./views/MoneyView";
import WebsiteView from "./views/WebsiteView";
import SettingsView from "./views/SettingsView";

type NavItem = { view: View; text: string; icon: LucideIcon };

const NAV: { title: string; items: NavItem[] }[] = [
  {
    title: "Admin center",
    items: [
      { view: "today", text: "Today", icon: Sun },
      { view: "leads", text: "Leads", icon: UserPlus },
      { view: "clients", text: "Clients", icon: Briefcase },
      { view: "portal", text: "Client portal", icon: DoorOpen },
      { view: "money", text: "Money", icon: IndianRupee },
      { view: "website", text: "Website", icon: Film },
      { view: "settings", text: "Settings", icon: Settings },
    ],
  },
  {
    title: "Team",
    items: [
      { view: "my", text: "My work", icon: ListTodo },
      { view: "work", text: "Deliverables", icon: Columns3 },
      { view: "chat", text: "Lumen chat", icon: MessageSquare },
    ],
  },
];

/** The team's own pages come first for staff, and admin-only pages are left out. */
const staffNav = [
  NAV[1],
  { title: "Office", items: NAV[0].items.filter((i) => !ADMIN_VIEWS.includes(i.view)) },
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
      return <SignIn title="Sign in to the CRM" path="/sahit/" />;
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
  const admin = isAdmin(member);
  const home: View = admin ? "today" : "my";
  const wanted = search.view ?? home;
  const view = !admin && ADMIN_VIEWS.includes(wanted) ? home : wanted;
  const open = (id?: string, to: View = view) =>
    void navigate({ to: "/sahit/", search: { view: to, id } });
  const newLeads = useLeads().data?.filter((l) => l.status === "new").length ?? 0;
  const unread = useChatChannels().data?.reduce((sum, c) => sum + c.unread, 0) ?? 0;
  const counts: Partial<Record<View, [number, string]>> = {
    leads: [newLeads, "new"],
    chat: [view === "chat" ? 0 : unread, "unread"],
  };
  // On a phone the menu scrolls sideways, so bring the current page into sight.
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    menu.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [view]);
  // Bumped to start a view afresh when its own nav item is clicked again.
  const [visit, setVisit] = useState(0);

  return (
    <div className="min-h-dvh bg-neutral-50 text-neutral-900 md:flex">
      <nav
        ref={menu}
        aria-label="CRM"
        className="sticky top-0 z-20 flex shrink-0 items-center gap-1 overflow-x-auto border-b border-neutral-200 bg-white p-2 md:h-dvh md:overflow-y-auto md:w-52 md:flex-col md:items-stretch md:border-b-0 md:border-r md:p-3"
      >
        <img
          src="/lumen-and-co-logo.png"
          alt="Lumen & Co"
          className="hidden h-9 w-auto self-start md:mx-2 md:mb-5 md:mt-2 md:block"
        />
        {(admin ? NAV : staffNav).map((group) => (
          <div
            key={group.title}
            role="group"
            aria-label={group.title}
            className="flex shrink-0 items-center gap-1 md:mb-4 md:flex-col md:items-stretch"
          >
            <p className="hidden px-3 pb-1 text-xs font-medium text-neutral-500 md:block">
              {group.title}
            </p>
            {group.items.map(({ view: to, text, icon: Icon }) => {
              const [count, word] = counts[to] ?? [0, ""];
              return (
                <Link
                  key={to}
                  to="/sahit/"
                  search={{ view: to }}
                  onClick={() => setVisit((n) => n + 1)}
                  aria-current={view === to ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4d23]/50 md:min-h-9",
                    view === to
                      ? "bg-orange-50 text-[#a92e0c]"
                      : "text-neutral-700 hover:bg-neutral-100",
                  )}
                >
                  <Icon className="hidden h-4 w-4 sm:block" aria-hidden />
                  {text}
                  {count > 0 && (
                    <span className="ml-auto rounded-full bg-[#c8370f] px-1.5 text-xs text-white">
                      {count}
                      <span className="sr-only"> {word}</span>
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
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
          {view === "work" && <WorkView id={search.id} open={open} member={member} />}
          {view === "portal" && <PortalView open={open} />}
          {view === "my" && <MyWorkView open={open} member={member} />}
          {view === "chat" && <ChatView id={search.id} open={open} member={member} />}
          {view === "money" && <MoneyView id={search.id} open={open} member={member} />}
          {view === "website" && <WebsiteView />}
          {view === "settings" && <SettingsView member={member} />}
        </div>
      </main>
    </div>
  );
}
