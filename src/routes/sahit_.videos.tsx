import { createFileRoute, redirect } from "@tanstack/react-router";

// The video library is now the CRM's Website page.
export const Route = createFileRoute("/sahit_/videos")({
  beforeLoad: () => {
    throw redirect({ to: "/sahit/", search: { view: "website" } });
  },
});
