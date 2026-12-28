import { createFileRoute } from "@tanstack/react-router";
import ServicePageTemplate from "@/app/components/ServicePageTemplate";
import { buildSeoMeta } from "@/lib/seo";

const FAQS = [
  {
    question: "What does a generative AI agency do?",
    answer:
      "A generative AI agency uses AI models to create and test marketing: ad images, AI video ads, reels, copy and landing page variations. Lumen & Co is a generative AI marketing agency, so we use those tools to win leads and sales for clients, not to build AI software. Human creative directors brief, check and approve everything that goes live.",
  },
  {
    question: "What is a Gen AI marketing agency?",
    answer:
      "A Gen AI marketing agency uses generative AI to research, write, design and edit marketing faster, while human strategists and creative directors decide what to make and check the quality. Lumen & Co uses Gen AI to produce and test many ad variations in days, then scales the ones that lower your cost per lead.",
  },
  {
    question: "How is an AI marketing agency different from a normal digital marketing agency?",
    answer:
      "A normal agency makes a few creatives a month by hand. An AI marketing agency makes many more versions in the same time, tests them on real ad spend, and uses automation for reporting and lead follow-up, so budgets move to what works faster.",
  },
  {
    question: "Which is the best Gen AI marketing agency in India?",
    answer:
      "Look for an agency that shows real ad results, keeps a human creative director on every account, is open about which AI tools it uses, and reports on leads and revenue rather than likes. Lumen & Co, based in Visakhapatnam, works this way for brands in India, the US, the UK and Dubai.",
  },
  {
    question: "Will AI-made ads look cheap or generic?",
    answer:
      "Not when they are directed well. We start from your brand guidelines, real product footage and customer language, use AI for speed and variation, and finish every piece with human editing.",
  },
  {
    question: "Do you help brands show up in ChatGPT, Gemini and Perplexity?",
    answer:
      "Yes. Generative engine optimization (GEO) is part of our SEO work: clear answer-first content, structured data, consistent business listings and mentions on trusted sites, so AI assistants can find and cite your brand.",
  },
];

export const Route = createFileRoute("/services/ai-marketing")({
  head: () =>
    buildSeoMeta({
      title: "Gen AI Agency in India: Generative AI Marketing | Lumen & Co",
      description:
        "Gen AI agency (generative AI agency) for brands in India, US, UK and Dubai. AI ads, AI video, GEO and automation, led by human creative directors.",
      canonicalPath: "/services/ai-marketing/",
      keywords: [
        "Gen AI agency",
        "generative AI agency",
        "Gen AI marketing agency",
        "Gen AI marketing agency India",
        "AI marketing agency India",
        "AI digital marketing agency",
        "best AI marketing agency in India",
        "generative AI advertising agency",
        "GEO agency India",
      ],
      breadcrumbs: [
        { name: "Home", item: "/" },
        { name: "Services", item: "/#services" },
        { name: "AI Marketing", item: "/services/ai-marketing/" },
      ],
      serviceSchema: {
        serviceType: "Generative AI Marketing",
        name: "Gen AI Marketing Agency Services",
        description:
          "Generative AI ad production, AI-assisted content, generative engine optimization and marketing automation, led by human strategists.",
      },
      faqs: FAQS,
    }),
  component: AiMarketingPage,
});

function AiMarketingPage() {
  return (
    <ServicePageTemplate
      eyebrow="lumen&co • Generative AI Agency"
      h1="Gen AI Agency for Brands That Want Results"
      heroSubtitle="Lumen & Co is a Gen AI agency (a generative AI marketing agency) from India. We use generative AI to make more ads, content and tests in less time, and human creative directors to keep it on-brand, for clients across India, the US, the UK and Dubai."
      targetMarket="Global"
      metrics={[
        { value: "Days", label: "Not Weeks", sub: "from brief to live AI ads" },
        { value: "10x", label: "More Variations", sub: "hooks and formats per idea" },
        { value: "Human", label: "Creative Direction", sub: "on every account" },
        { value: "4", label: "Markets", sub: "India, US, UK and UAE" },
      ]}
      problemTitle="Most Brands Use AI Wrong"
      problemDescription="Plenty of teams now generate AI content, but most of it is generic, off-brand and never tested. The result is more noise, not more customers."
      problemPoints={[
        "AI content with no strategy behind it, so it doesn't convert",
        "Generic AI visuals that make the brand look cheap",
        "No testing system to learn which AI creative actually works",
        "Invisible in AI assistants when buyers ask for recommendations",
      ]}
      solutionTitle="AI for Speed, People for Judgment"
      solutionDescription="We build an AI-assisted marketing system around your goals, then measure it on leads and revenue."
      solutionPoints={[
        {
          title: "Gen AI Ad Production",
          description:
            "AI video and image ads with many hooks and formats, edited by humans and tested on real spend.",
        },
        {
          title: "AI-Assisted Content & SEO",
          description:
            "Answer-first articles, landing pages and social content researched with AI and written to rank on Google and get cited by AI assistants.",
        },
        {
          title: "Automation & AI Agents",
          description:
            "Lead follow-up, reporting and content workflows automated so your team spends time on decisions, not busywork.",
        },
      ]}
      processSteps={[
        { number: "Step 01", title: "AI Readiness Audit", description: "Review your brand, data, funnel and current AI use.", timeline: "Week 1" },
        { number: "Step 02", title: "System Design", description: "Pick the tools, prompts, brand rules and tests for your goals.", timeline: "Week 2" },
        { number: "Step 03", title: "Launch", description: "First AI ad batches, content and automations go live.", timeline: "Weeks 3–4" },
        { number: "Step 04", title: "Learn & Scale", description: "Weekly tests, monthly reviews, scale what lowers cost per lead.", timeline: "Ongoing" },
      ]}
      deliverables={[
        "Gen AI video and image ads, with human editing and brand checks",
        "AI-assisted SEO content and GEO for ChatGPT, Gemini, Perplexity and Google AI Overviews",
        "Marketing automation for lead follow-up and reporting",
        "Brand prompt library and AI usage guidelines for your team",
        "Monthly reporting on leads, cost per lead and revenue",
      ]}
      pricingHint={{
        badge: "Plans",
        headline: "Monthly AI Marketing Plans",
        details:
          "Every plan is quoted after a free strategy call, based on what you need: content volume, channels and automation. Month-to-month after the first 90 days.",
      }}
      faqs={FAQS}
      relatedLinks={[
        { label: "Gen AI Ads", href: "/services/gen-ai-ads/", badge: "Service" },
        { label: "AI Marketing Automation", href: "/services/ai-automation/", badge: "Service" },
        { label: "SEO & GEO", href: "/services/seo/", badge: "Service" },
        { label: "Book a Free Call", href: "/contact/", badge: "Contact" },
      ]}
    />
  );
}
