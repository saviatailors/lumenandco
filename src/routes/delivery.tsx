import { createFileRoute, redirect } from "@tanstack/react-router";

// The delivery hub is now the CRM's Work page.
export const Route = createFileRoute("/delivery")({
  beforeLoad: () => {
    throw redirect({ to: "/sahit/", search: { view: "work" } });
  },
});
