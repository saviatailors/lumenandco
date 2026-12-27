import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";
import CrmApp from "@/crm/CrmApp";
import { readCrmSearch } from "@/crm/search";

function CrmError({ error, reset }: ErrorComponentProps) {
  console.error(error);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">The CRM hit a problem</h1>
      <p className="max-w-md text-sm text-neutral-600">
        {error instanceof Error ? error.message : "Something went wrong."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-lg bg-[#c8370f] px-4 py-2 text-sm font-medium text-white"
      >
        Try again
      </button>
    </main>
  );
}

export const Route = createFileRoute("/sahit")({
  ssr: false,
  validateSearch: readCrmSearch,
  errorComponent: CrmError,
  head: () => ({
    meta: [{ title: "CRM | Lumen & Co" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: CrmApp,
});
