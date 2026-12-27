export const VIEWS = [
  "today",
  "leads",
  "clients",
  "portal",
  "money",
  "website",
  "settings",
  "my",
  "work",
  "chat",
] as const;
export type View = (typeof VIEWS)[number];

/** Owners and admins only. The database refuses the team's reads here too. */
export const ADMIN_VIEWS: View[] = ["today", "portal", "money", "website"];

/** What the CRM keeps in the address bar, so a page or record can be linked to. */
export type CrmSearch = { view?: View; id?: string };

export function readCrmSearch(raw: Record<string, unknown>): CrmSearch {
  return {
    view: VIEWS.find((v) => v === raw.view),
    id: typeof raw.id === "string" ? raw.id : undefined,
  };
}

export type Open = (id?: string, view?: View) => void;
