import React from "react";
import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import Wordmark from "@/components/brand/Wordmark";
import BeonzLogo from "@/components/brand/BeonzLogo";
import { SUPPORT_EMAIL } from "@/lib/contact";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { label: "Explore businesses", to: "/explore" },
      { label: "Business categories", to: "/categories" },
      { label: "How it works", to: "/how-it-works" },
    ],
  },
  {
    title: "For sellers",
    links: [
      { label: "List your business", to: "/list-business" },
      { label: "My listings", to: "/dashboard/listings" },
      { label: "Help and contact", to: "/help" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About New Owner", to: "/about" },
      { label: "Privacy policy", to: "/privacy" },
      { label: "Terms of service", to: "/terms" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="mt-20 bg-navy text-sand/70">
      <div className="container-page py-14">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark variant="light" />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-sand/60">
              A specialist marketplace for buying and selling established businesses across Sri Lanka.
              Every listing is reviewed before publication.
            </p>
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="mt-5 inline-flex items-center gap-2 text-[13px] text-sand/80 transition hover:text-gold-500"
            >
              <Mail className="h-3.5 w-3.5" /> {SUPPORT_EMAIL}
            </a>

            <div className="mt-6 border-t border-white/10 pt-5">
              <BeonzLogo size="sm" label tone="light" />
              <p className="mt-2.5 text-[11.5px] leading-relaxed text-sand/50">
                New Owner is a platform of Beonz Technologies.
              </p>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-500">
                {column.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-sand/65 transition hover:text-sand"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12px] text-sand/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} New Owner. A platform of Beonz Technologies. Marketplace for
            existing businesses in Sri Lanka.
          </p>
          <p>Information on listings is provided by sellers and should be independently verified.</p>
        </div>
      </div>
    </footer>
  );
}