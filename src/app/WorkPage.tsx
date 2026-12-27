import { ChevronRight, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import Navbar from "./components/Navbar";
import LiveBackgroundVideo from "./components/LiveBackgroundVideo";
import LeadFormDialog, { openLeadForm } from "./components/LeadForm";
import {
  Eyebrow,
  Title,
  Footer,
  ReelCard,
  useReels,
  useCreatives,
} from "./components/HomeSections";


const ORANGE = "#ef4d23";

const SERVICES = [
  {
    title: "Video editing",
    body: "Short-form edits, motion graphics and platform-native cuts built for retention, not just views.",
    deliverables: ["Reels & TikTok edits", "Motion graphics", "Hook variations", "Subtitles & captions"],
  },
  {
    title: "Gen AI advertising",
    body: "AI-generated concepts, copy and creative variants scaled into real campaigns with human oversight.",
    deliverables: ["AI concepting", "Copy variants", "Image generation", "Personalised ads"],
  },
  {
    title: "Creatives",
    body: "Statics, carousels, UGC-style hooks and brand assets shipped weekly and plugged into ad sets.",
    deliverables: ["Static design", "Carousel ads", "UGC hooks", "Brand kits"],
  },
  {
    title: "Ads",
    body: "Paid search and social campaigns rebuilt around profit, with weekly testing and budget guardrails.",
    deliverables: ["Meta & TikTok ads", "Google & Bing ads", "Creative testing", "Bid management"],
  },
  {
    title: "SEO",
    body: "Technical fixes, content clusters and authority building for the terms your buyers actually search.",
    deliverables: ["Tech audit", "Keyword strategy", "Content production", "Link building"],
  },
  {
    title: "Analytics & CRO",
    body: "Clean attribution, server-side tracking and landing pages tuned until the conversion rate moves.",
    deliverables: ["Tracking setup", "Dashboards", "Landing pages", "A/B testing"],
  },
];

const PROJECTS = [
  {
    brand: "D2C and e-commerce brands",
    sector: "Sample 90-day plan",
    scope: "Paid social, Gen AI creative, CRO",
    headline: "Fresh creative every week, tested against real sales",
    body: "We start with a tracking audit so every sale is counted, then ship new AI-assisted video and static ads each week and fix the landing pages that leak buyers. You see the numbers every Monday.",
    metrics: [
      { v: "Week 1", l: "tracking audit" },
      { v: "Weekly", l: "new ad creatives" },
      { v: "Monday", l: "results report" },
    ],
    img: "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200&h=800&fit=crop",
  },
  {
    brand: "B2B and SaaS companies",
    sector: "Sample 90-day plan",
    scope: "Paid search, analytics, content",
    headline: "Pipeline instead of raw lead volume",
    body: "Search campaigns are built around high-intent terms and connected to your CRM, so we optimise for qualified demos rather than form fills. Content and AI-search work run alongside.",
    metrics: [
      { v: "CRM", l: "connected tracking" },
      { v: "Intent", l: "keyword clusters" },
      { v: "Monthly", l: "pipeline review" },
    ],
    img: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1200&h=800&fit=crop",
  },
  {
    brand: "Clinics, restaurants and local services",
    sector: "Sample 90-day plan",
    scope: "Local SEO, Google Maps, reviews",
    headline: "Show up when nearby customers search",
    body: "We set up and optimise your Google Business Profile, build a page for each service and location, and automate review requests so your Maps listing keeps getting stronger.",
    metrics: [
      { v: "GBP", l: "profile optimised" },
      { v: "1 page", l: "per service & area" },
      { v: "Auto", l: "review requests" },
    ],
    img: "https://images.unsplash.com/photo-1552566626-52f8b828add9?w=1200&h=800&fit=crop",
  },
  {
    brand: "Subscription and service businesses",
    sector: "Sample 90-day plan",
    scope: "Ads, AI automation, retention",
    headline: "Stop losing the leads you already paid for",
    body: "Every enquiry gets an instant WhatsApp or email reply, follow-ups run automatically, and onboarding messages are rewritten so new customers stay. Ads then scale on top of a funnel that holds.",
    metrics: [
      { v: "< 1 min", l: "lead reply time" },
      { v: "2–4 wks", l: "automation live" },
      { v: "You own", l: "every workflow" },
    ],
    img: "https://images.unsplash.com/photo-1505576399279-565b52d4ac71?w=1200&h=800&fit=crop",
  },
];

export default function WorkPage() {
  const reels = useReels();
  const creatives = useCreatives();
  return (

    <div
      id="top"
      className="relative min-h-screen w-full p-3 sm:p-4"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      <LiveBackgroundVideo />

      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl">
        <div className="absolute inset-0 bg-white/5" />
        <div className="relative z-10 pb-10 sm:pb-16">
          <Navbar />

          <div className="flex flex-col items-center px-4 pt-10 sm:pt-16 text-center">
            <div
              className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-1.5 shadow-sm animate-fade-in"
              style={{ fontSize: 13 }}
            >
              <span
                className="inline-block w-2 h-2 rounded-full"
                style={{ backgroundColor: ORANGE }}
              />
              Our work
            </div>

            <h1
              className="mt-5 sm:mt-6 max-w-4xl animate-fade-in"
              style={{
                fontSize: "clamp(34px, 7vw, 64px)",
                lineHeight: 1.05,
                fontWeight: 500,
                letterSpacing: "-0.02em",
                animationDelay: "80ms",
              }}
            >
              Services we run,{" "}
              <span
                style={{
                  fontFamily: "'Instrument Serif', serif",
                  fontStyle: "italic",
                  fontWeight: 400,
                }}
              >
                plans
              </span>{" "}
              you can check
            </h1>

            <p
              className="mt-4 sm:mt-6 max-w-2xl text-neutral-700 px-2 animate-fade-in"
              style={{ fontSize: "clamp(13px, 3.5vw, 16px)", animationDelay: "160ms" }}
            >
              Six disciplines under one roof, and the 90-day plans we run for each
              kind of business. Client case studies will be added here as they are approved.
            </p>

            <button
              onClick={openLeadForm}
              className="mt-6 sm:mt-8 inline-flex items-center gap-3 bg-[#0b0f1a] text-white rounded-full pl-6 sm:pl-7 pr-2 py-2 sm:py-2.5 animate-fade-in hover-lift"
              style={{ fontSize: 14, animationDelay: "240ms" }}
            >
              Start a project
              <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/15 inline-flex items-center justify-center">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Services */}
      <section
        id="services"
        className="scroll-mt-4 mt-3 sm:mt-4 bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-10"
      >
        <Eyebrow>What we do</Eyebrow>
        <Title lead="Six services," italic="one accountable" tail="team" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <div
              key={s.title}
              className="bg-white rounded-2xl p-5 shadow-sm hover-lift animate-fade-in"
              style={{ animationDelay: `${i * 70}ms` }}
            >
              <p style={{ fontSize: 17, fontWeight: 600, letterSpacing: "-0.01em" }}>
                {s.title}
              </p>
              <p className="mt-2 text-neutral-600" style={{ fontSize: 14, lineHeight: 1.6 }}>
                {s.body}
              </p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {s.deliverables.map((d) => (
                  <li
                    key={d}
                    className="rounded-full bg-[#f5f2ee] px-3 py-1 text-neutral-700"
                    style={{ fontSize: 12 }}
                  >
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Projects */}
      <section
        id="projects"
        className="scroll-mt-4 mt-3 sm:mt-4 bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-10"
      >
        <Eyebrow>How we work</Eyebrow>
        <Title lead="What your first" italic="90 days" tail="look like" />

        <div className="mt-8 flex flex-col gap-4">
          {PROJECTS.map((p, i) => (
            <article
              key={p.brand}
              className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm animate-fade-in"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div
                className={`grid lg:grid-cols-2 ${i % 2 === 1 ? "lg:[&>*:first-child]:order-2" : ""}`}
              >
                <img
                  src={p.img}
                  alt={`Marketing for ${p.brand}`}
                  className="w-full h-56 sm:h-72 lg:h-full object-cover bg-neutral-200"
                  loading="lazy"
                />
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-full px-3 py-1 text-white"
                      style={{ backgroundColor: ORANGE, fontSize: 12 }}
                    >
                      {p.sector}
                    </span>
                    <span className="text-neutral-500" style={{ fontSize: 12 }}>
                      {p.scope}
                    </span>
                  </div>
                  <p
                    className="mt-3"
                    style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}
                  >
                    {p.brand}
                  </p>
                  <p
                    className="mt-1"
                    style={{
                      fontFamily: "'Instrument Serif', serif",
                      fontStyle: "italic",
                      fontSize: 22,
                      lineHeight: 1.2,
                    }}
                  >
                    {p.headline}
                  </p>
                  <p className="mt-3 text-neutral-600" style={{ fontSize: 14, lineHeight: 1.65 }}>
                    {p.body}
                  </p>
                  <div className="mt-5 grid grid-cols-3 gap-3">
                    {p.metrics.map((m) => (
                      <div key={m.l} className="rounded-xl bg-[#f5f2ee] p-3">
                        <p style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.02em" }}>
                          {m.v}
                        </p>
                        <p className="text-neutral-500" style={{ fontSize: 12 }}>
                          {m.l}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Reels + creatives */}
      <section className="mt-3 sm:mt-4 bg-white/70 backdrop-blur-xl rounded-2xl sm:rounded-3xl p-6 sm:p-10 overflow-hidden">
        <Eyebrow>Creative output</Eyebrow>
        <Title lead="Video that earns" italic="the scroll" />
        <div className="mt-8 -mx-6 sm:-mx-10 px-6 sm:px-10">
          <div className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4">
            {reels.map((item, i) => (
              <div
                key={item.id}

                className="animate-fade-in"
                style={{ animationDelay: `${i * 70}ms` }}
              >
                <ReelCard item={item} />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8">
          <p
            className="text-neutral-500 mb-4"
            style={{ fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase" }}
          >
            Statics and social assets
          </p>
          <div className="relative marquee-mask overflow-hidden">
            <div className="flex w-max animate-marquee">
              {[...creatives, ...creatives].map((item, i) => (
                <div key={i} className="shrink-0 px-2">
                  <img
                    src={item.src}
                    alt={item.title || `Creative sample ${(i % creatives.length) + 1}`}

                    className="w-[180px] sm:w-[240px] aspect-[4/5] object-cover rounded-xl bg-neutral-200"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mt-3 sm:mt-4 bg-[#0b0f1a]/85 backdrop-blur-xl text-white rounded-2xl sm:rounded-3xl p-6 sm:p-10">
        <p
          style={{
            fontSize: "clamp(26px, 4.5vw, 42px)",
            fontWeight: 500,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
          }}
        >
          Want a plan like this{" "}
          <span
            style={{
              fontFamily: "'Instrument Serif', serif",
              fontStyle: "italic",
              fontWeight: 400,
            }}
          >
            for your brand?
          </span>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            onClick={openLeadForm}
            className="inline-flex items-center gap-2 rounded-full text-white px-6 py-2.5 hover-lift"
            style={{ backgroundColor: ORANGE, fontSize: 14 }}
          >
            Get Started
            <ArrowUpRight className="w-4 h-4" />
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-2.5"
            style={{ fontSize: 14 }}
          >
            Back to home
          </Link>
        </div>
      </section>

      <Footer />
      <LeadFormDialog />
    </div>
  );
}
