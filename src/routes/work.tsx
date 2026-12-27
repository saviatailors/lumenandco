import { createFileRoute } from "@tanstack/react-router";
import WorkPage from "@/app/WorkPage";
import { buildSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/work")({
  head: () =>
    buildSeoMeta({
      title: "Our Work & 90-Day Plans | Lumen & Co",
      description:
        "Video, Gen AI ads, creatives, SEO and automation from Lumen & Co, with the 90-day plans we run for D2C, SaaS, clinics and local businesses.",
      canonicalPath: "/work/",
      keywords: [
        "digital marketing agency portfolio",
        "performance marketing results",
        "Gen AI marketing agency portfolio",
        "video editing portfolio",
        "90-day marketing plan",
      ],
      breadcrumbs: [
        { name: "Home", item: "/" },
        { name: "Work", item: "/work/" },
      ],
    }),
  component: WorkPage,
});
