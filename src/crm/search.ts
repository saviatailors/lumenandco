export const VIEWS = ["today", "leads", "clients", "work", "money", "website", "settings"] as const;
export type View = (typeof VIEWS)[number];

/** What the CRM keeps in the address bar, so a page or record can be linked to. */
export type CrmSearch = { view?: View; id?: string };

export function readCrmSearch(raw: Record<string, unknown>): CrmSearch {
  return {
    view: VIEWS.find((v) => v === raw.view),
    id: typeof raw.id === "string" ? raw.id : undefined,
  };
}

export type Open = (id?: string, view?: View) => void;
