import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { openLeadForm } from "./LeadForm";
import { ChevronDown, ChevronRight, Menu } from "lucide-react";

const SERVICE_LINKS = [
  { to: "/services/ai-marketing/", label: "Gen AI Marketing" },
  { to: "/services/ai-automation/", label: "AI Automation" },
  { to: "/services/gen-ai-ads/", label: "Gen AI Ads" },
  { to: "/services/video-editing/", label: "Video & Reels Editing" },
  { to: "/services/creatives/", label: "Social Creatives" },
  { to: "/services/performance-ads/", label: "Meta & Google Ads" },
  { to: "/services/seo/", label: "SEO & GEO" },
  { to: "/services/analytics-cro/", label: "Analytics & CRO" },
] as const;

const MARKET_LINKS = [
  { to: "/", label: "India" },
  { to: "/us/", label: "United States" },
  { to: "/uk/", label: "United Kingdom" },
  { to: "/dubai/", label: "Dubai & UAE" },
  { to: "/us/med-spa-marketing/", label: "US Med Spas" },
  { to: "/locations/visakhapatnam/", label: "Visakhapatnam HQ" },
] as const;

function ServicesMenu() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div
      className="relative group"
      onMouseLeave={() => setMenuOpen(false)}
    >
      <button
        type="button"
        className="inline-flex items-center gap-1 hover:text-black text-neutral-800 transition-colors"
        aria-haspopup="true"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        Services
        <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
      </button>
      {/* Links are always in the HTML so search engines can follow them; CSS only hides the panel. */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 top-full pt-3 z-30 ${
          menuOpen ? "block" : "hidden group-hover:block group-focus-within:block"
        }`}
      >
        <div className="grid grid-cols-2 gap-6 w-[440px] bg-white rounded-2xl shadow-lg border border-neutral-200 p-5 text-left">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-2">Services</p>
            <ul className="space-y-1.5">
              {SERVICE_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-neutral-800 hover:text-[#ef4d23]" onClick={() => setMenuOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-neutral-500 mb-2">Markets</p>
            <ul className="space-y-1.5">
              {MARKET_LINKS.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-neutral-800 hover:text-[#ef4d23]" onClick={() => setMenuOpen(false)}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <Link to="/" className="inline-flex items-center">
      <img
        src="/logo-nav.png"
        alt="Lumen & Co Agency"
        width={320}
        height={180}
        className="h-10 sm:h-12 w-auto object-contain transition-all hover:scale-105"
      />
    </Link>
  );
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex justify-center pt-5 sm:pt-7 px-3 sm:px-4">
      <nav className="bg-white rounded-full shadow-sm border border-neutral-200 pl-2 pr-2 py-2.5 w-full max-w-[820px] relative">
        <div className="flex items-center gap-3">
          <div className="shrink-0">
            <Logo />
          </div>

          <div
            className="hidden md:flex items-center gap-5 lg:gap-6"
            style={{ fontSize: 14 }}
          >
            <Link to="/" className="inline-flex items-center gap-1.5 hover:text-black text-neutral-800 transition-colors">
              <span
                className="inline-block rounded-full bg-black"
                style={{ width: 1.5, height: 1.5 }}
              />
              Home
            </Link>
            <ServicesMenu />
            <Link to="/work/" className="hover:text-black text-neutral-800 transition-colors">
              Work
            </Link>
            <Link to="/pricing/" className="hover:text-black text-neutral-800 transition-colors">
              Pricing
            </Link>
            <Link to="/blog/" className="hover:text-black text-neutral-800 transition-colors">
              Blog
            </Link>
            <Link to="/about/" className="hover:text-black text-neutral-800 transition-colors">
              About
            </Link>
            <Link
              to="/contact/"
              className="inline-flex items-center gap-1 font-medium transition-colors"
              style={{ color: "#ef4d23" }}
            >
              Contact
            </Link>
          </div>


          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={openLeadForm}
              className="inline-flex items-center gap-2 rounded-full text-white pl-4 pr-1.5 py-2"
              style={{ backgroundColor: "#ef4d23", fontSize: 15 }}
            >
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Get Started</span>
              <span className="w-7 h-7 rounded-full bg-white/20 inline-flex items-center justify-center">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>
            <button
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-neutral-200"
              onClick={() => setOpen(!open)}
              aria-label="Toggle menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>

        {open && (
          <div className="absolute top-full left-2 right-2 mt-2 bg-white rounded-2xl shadow-lg border border-neutral-200 p-4 z-20 md:hidden">
            <div className="flex flex-col gap-3" style={{ fontSize: 15 }}>
              <Link
                to="/"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1.5"
              >
                <span
                  className="inline-block rounded-full bg-black"
                  style={{ width: 1.5, height: 1.5 }}
                />
                Home
              </Link>
              <details className="group">
                <summary className="cursor-pointer list-none inline-flex items-center gap-1">
                  Services &amp; Markets <ChevronDown className="w-4 h-4 text-neutral-500 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 pl-1 text-[14px] text-neutral-700">
                  {SERVICE_LINKS.map((l) => (
                    <Link key={l.to} to={l.to} onClick={() => setOpen(false)}>
                      {l.label}
                    </Link>
                  ))}
                  {MARKET_LINKS.slice(1).map((l) => (
                    <Link key={l.label} to={l.to} onClick={() => setOpen(false)}>
                      {l.label}
                    </Link>
                  ))}
                </div>
              </details>
              <Link to="/work/" onClick={() => setOpen(false)}>
                Work
              </Link>
              <Link to="/pricing/" onClick={() => setOpen(false)}>
                Pricing
              </Link>
              <Link to="/blog/" onClick={() => setOpen(false)}>
                Blog
              </Link>
              <Link to="/about/" onClick={() => setOpen(false)}>
                About
              </Link>
              <Link
                to="/contact/"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1"
                style={{ color: "#ef4d23" }}
              >
                Contact
              </Link>
            </div>
          </div>
        )}
      </nav>
    </div>
  );
}
