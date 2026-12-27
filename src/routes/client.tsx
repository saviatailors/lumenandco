import { createFileRoute } from "@tanstack/react-router";
import PortalApp, { TABS, type Tab } from "@/portal/PortalApp";

/** "as" lets a team member look at one client's portal. */
type PortalSearch = { tab?: Tab; as?: string };

export const Route = createFileRoute("/client")({
  ssr: false,
  validateSearch: (raw: Record<string, unknown>): PortalSearch => ({
    tab: (Object.keys(TABS) as Tab[]).find((t) => t === raw.tab),
    as: typeof raw.as === "string" ? raw.as : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Client portal | Lumen & Co" },
      {
        name: "description",
        content: "Approve work, see invoices and message the Lumen & Co team.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: PortalApp,
});
