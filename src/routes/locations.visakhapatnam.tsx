import { createFileRoute } from "@tanstack/react-router";
import ServicePageTemplate from "@/app/components/ServicePageTemplate";
import { buildSeoMeta } from "@/lib/seo";

const VIZAG_FAQS = [
        {
          question: "How much does digital marketing cost in Vizag?",
          answer:
            "Most Vizag agencies charge about ₹10,000 to ₹30,000 a month for social media management, and ₹20,000 to ₹1,00,000 a month for full-service marketing. Ad spend is paid separately to Meta or Google. Lumen & Co plans start at ₹45,000 a month.",
        },
        {
          question: "Where is Lumen & Co located in Visakhapatnam?",
          answer:
            "Lumen & Co was founded in Visakhapatnam, Andhra Pradesh, and works fully online. We meet Vizag clients on video calls, or in person by arrangement for kickoffs and content shoots.",
        },
        {
          question: "Which areas of Vizag do you work with?",
          answer:
            "Businesses across the city, including MVP Colony, Dwaraka Nagar, Siripuram, Madhurawada, Rushikonda, Gajuwaka, Seethammadhara and Beach Road, plus nearby towns such as Anakapalli and Vizianagaram.",
        },
        {
          question: "Do you make Telugu content?",
          answer:
            "Yes. We plan reels, ads and captions in Telugu, English or both, depending on who your customers are.",
        },
        {
          question: "How long does it take to rank on Google in Vizag?",
          answer:
            "For a business with a Google Business Profile and a few reviews, local map results can improve within 2 to 3 months. Competitive city-wide keywords usually take 4 to 9 months of steady work.",
        },
        {
          question: "How can Visakhapatnam brands get started?",
          answer:
            "Book a free 30-minute call through our website, call +91-7842410691, or email sahitsai6@gmail.com. We review your Google listing, website and social pages and send a 90-day plan.",
        },
      ];

const INDUSTRIES = [
  {
    title: "Hospitals, clinics and dentists",
    body: "Google Maps visibility, treatment pages, doctor intro reels and WhatsApp booking replies for practices in MVP Colony, Dwaraka Nagar and Seethammadhara.",
  },
  {
    title: "Real estate and builders",
    body: "Meta lead ads for projects in Madhurawada, Rushikonda, Yendada and Bhogapuram, with walkthrough videos and instant follow-up so no enquiry goes cold.",
  },
  {
    title: "Schools, colleges and coaching",
    body: "Admission season campaigns, Telugu and English reels, and Google Search ads timed to when parents and students compare options.",
  },
  {
    title: "Restaurants, cafes and hotels",
    body: "Short-form video for Beach Road, Siripuram and Rushikonda venues, review requests after every visit, and offers that fill weekday tables.",
  },
  {
    title: "Retail and showrooms",
    body: "Local radius ads around Jagadamba, Dwaraka Nagar and Gajuwaka, catalogue ads for WhatsApp orders, and festival campaigns for Dasara and Sankranti.",
  },
  {
    title: "Exporters, logistics and B2B",
    body: "LinkedIn and Google Search for port, pharma and industrial suppliers who sell beyond Vizag, plus a website that explains what you do in plain English.",
  },
];

const MARKET_PRICES = [
  ["Social media management", "₹10,000 – ₹30,000 / month", "Posts, reels and basic ad setup"],
  ["Local SEO", "₹6,000 – ₹25,000 / month", "Google Business Profile, local pages, reviews"],
  ["Website", "₹12,000 – ₹35,000+ one-time", "Basic sites; e-commerce costs more"],
  ["Full-service marketing", "₹20,000 – ₹1,00,000 / month", "Content, ads, SEO and reporting together"],
  ["Ad spend (paid to Meta / Google)", "₹15,000+ / month", "Our suggested minimum for local campaigns"],
];

export const Route = createFileRoute("/locations/visakhapatnam")({
  head: () =>
    buildSeoMeta({
      title: "Digital Marketing Agency in Vizag | Lumen & Co",
      description:
        "Digital marketing agency in Vizag (Visakhapatnam): reels, Meta and Google ads, local SEO and AI lead replies for clinics, real estate, schools and retail.",
      canonicalPath: "/locations/visakhapatnam/",
      keywords: [
        "digital marketing agency in Vizag",
        "digital marketing agency in Visakhapatnam",
        "best digital marketing agency in Vizag",
        "digital marketing company in Visakhapatnam",
        "SEO company in Vizag",
        "social media marketing Vizag",
        "digital marketing cost in Vizag",
      ],
      breadcrumbs: [
        { name: "Home", item: "/" },
        { name: "Visakhapatnam", item: "/locations/visakhapatnam/" },
      ],
      serviceSchema: {
        serviceType: "Digital Marketing Agency",
        name: "Digital Marketing Agency in Visakhapatnam (Vizag)",
        description:
          "Reels, Gen AI ads, Meta and Google ads, local SEO and AI lead follow-up for businesses in Visakhapatnam and Andhra Pradesh.",
      },
      areaServed: ["IN"],
      faqs: VIZAG_FAQS,
    }),
  component: VisakhapatnamPage,
});

function VisakhapatnamPage() {
  return (
    <ServicePageTemplate
      eyebrow="lumen&co • Founded in Visakhapatnam"
      h1="Digital Marketing Agency in Visakhapatnam (Vizag)"
      heroSubtitle="Lumen & Co is a creative, Gen AI-powered digital marketing agency founded in Vizag. We make reels and ads, run Meta and Google campaigns, get you found on Google Maps, and reply to every lead within minutes, for clinics, builders, schools, restaurants and shops across the city."
      targetMarket="India"
      metrics={[
        { value: "Telugu + EN", label: "Reels & Ads", sub: "made for Vizag audiences" },
        { value: "21 days", label: "To Launch", sub: "from first call to live ads" },
        { value: "Weekly", label: "Leads Report", sub: "calls, forms and WhatsApp" },
        { value: "Direct", label: "Founder Access", sub: "with Sahit Sai Pothala" },
      ]}
      problemTitle="Why Most Vizag Businesses Don't Get Leads Online"
      problemDescription="Vizag has hundreds of agencies and freelancers, and many sell a fixed number of posts a month. Posts alone rarely bring customers. What brings them is showing up on Google when people search, ads that reach the right neighbourhoods, and someone replying fast when a lead comes in."
      problemPoints={[
        "Posting designed images every day with no reels, no ads and no leads",
        "Not appearing on Google Maps when people search 'near me' in Vizag",
        "Boosting posts to the whole state instead of the areas your customers live in",
        "Leads from Instagram and WhatsApp waiting hours for a reply",
      ]}
      solutionTitle="Content, Ads and Follow-Up Under One Team"
      solutionDescription="We plan the content, make it, run the ads and set up the follow-up, then report every week on the calls and enquiries it brought."
      solutionPoints={[
        {
          title: "Google Maps and local SEO",
          description:
            "We set up and optimise your Google Business Profile, build a page for each service and area, and automate review requests so you rank for searches like 'dentist in MVP Colony'.",
        },
        {
          title: "Reels and Gen AI ads",
          description:
            "Short videos and ad creatives in Telugu and English, filmed on your phone, shot with a local crew, or made with Gen AI when a shoot isn't practical.",
        },
        {
          title: "Local ads and instant replies",
          description:
            "Meta and Google ads targeted by area, with every enquiry answered on WhatsApp within a minute and followed up automatically.",
        },
      ]}
      processSteps={[
        {
          number: "Step 01",
          title: "Free local audit",
          description: "We check your Google listing, website, reviews and social pages against the top 3 competitors in your area.",
          timeline: "Week 1",
        },
        {
          number: "Step 02",
          title: "Plan and set up",
          description: "Keywords, content calendar, tracking and the WhatsApp lead reply are set up in your own accounts.",
          timeline: "Week 2",
        },
        {
          number: "Step 03",
          title: "Launch",
          description: "First reels, ads and local pages go live, and your Google Business Profile is optimised.",
          timeline: "Weeks 3–4",
        },
        {
          number: "Step 04",
          title: "Report and improve",
          description: "A weekly report on calls, forms and messages, with new creatives tested every week.",
          timeline: "Weekly",
        },
      ]}
      deliverables={[
        "Google Business Profile setup and local SEO for your Vizag area",
        "Monthly reels and ad creatives in Telugu and English",
        "Meta and Google ads targeted to the neighbourhoods you serve",
        "WhatsApp and email auto-replies so every lead hears back in minutes",
        "Weekly report and direct calls with founder Sahit Sai Pothala",
      ]}
      pricingHint={{
        badge: "Vizag Plans",
        headline: "Plans From ₹45,000 a Month",
        details:
          "We are not the cheapest option in Vizag. Plans include content, ads management and follow-up, not just posts. If your budget is smaller, tell us on the call and we'll say honestly whether we're the right fit.",
      }}
      faqs={VIZAG_FAQS}
      relatedLinks={[
        { label: "Digital Marketing Cost in Vizag (2026)", href: "/blog/digital-marketing-cost-in-vizag-2026/", badge: "Guide" },
        { label: "How to Choose an Agency in Vizag", href: "/blog/how-to-choose-a-digital-marketing-agency-in-vizag/", badge: "Guide" },
        { label: "SEO & GEO Services", href: "/services/seo/", badge: "Service" },
      ]}
    >
      <section className="mb-14 bg-white rounded-3xl p-6 sm:p-10 border border-neutral-200 shadow-sm">
        <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Industries we serve in Vizag</div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">What We Do for Each Kind of Vizag Business</h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {INDUSTRIES.map((i) => (
            <div key={i.title} className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80">
              <h3 className="text-base font-semibold text-neutral-900">{i.title}</h3>
              <p className="mt-2 text-sm text-neutral-600 leading-relaxed">{i.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-14 bg-white rounded-3xl p-6 sm:p-10 border border-neutral-200 shadow-sm">
        <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Prices in Vizag</div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">How Much Digital Marketing Costs in Vizag</h2>
        <p className="mt-3 text-sm text-neutral-600 leading-relaxed max-w-3xl">
          Typical prices published by Visakhapatnam agencies and directories in 2026. Your price depends on how much content,
          how many ad channels and whether follow-up is included. Full breakdown in our{" "}
          <a href="/blog/digital-marketing-cost-in-vizag-2026/" className="text-[#ef4d23] font-medium underline">
            Vizag price guide
          </a>
          .
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr>
                <th className="border-b border-neutral-300 py-2 pr-4 font-semibold text-neutral-900">Service</th>
                <th className="border-b border-neutral-300 py-2 pr-4 font-semibold text-neutral-900">Typical Vizag price</th>
                <th className="border-b border-neutral-300 py-2 pr-4 font-semibold text-neutral-900">What it usually covers</th>
              </tr>
            </thead>
            <tbody>
              {MARKET_PRICES.map(([a, b, c]) => (
                <tr key={a}>
                  <td className="border-b border-neutral-100 py-2 pr-4 align-top font-medium text-neutral-800">{a}</td>
                  <td className="border-b border-neutral-100 py-2 pr-4 align-top">{b}</td>
                  <td className="border-b border-neutral-100 py-2 pr-4 align-top text-neutral-600">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-14 bg-white rounded-3xl p-6 sm:p-10 border border-neutral-200 shadow-sm">
        <div className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Areas</div>
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900">Areas of Vizag We Work With</h2>
        <p className="mt-3 text-sm text-neutral-600 leading-relaxed max-w-3xl">
          MVP Colony, Dwaraka Nagar, Siripuram, Seethammadhara, Madhurawada, Rushikonda, Yendada, PM Palem, Gajuwaka,
          Pendurthi, Beach Road, Jagadamba and Kommadi, plus Anakapalli, Vizianagaram and Srikakulam. We work online,
          so your location never limits what we can do.
        </p>
      </section>
    </ServicePageTemplate>
  );
}
