import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";
import HowItWorksSteps from "@/components/home/HowItWorksSteps";
import TrustPanel from "@/components/home/TrustPanel";

const SELLER_STEPS = [
  {
    title: "Create a private draft",
    body: "Work through six short steps: basics and location, description, price and optional financials, operations, photographs, then review. You can save a draft and return later.",
  },
  {
    title: "Choose your level of confidentiality",
    body: "Keep the business name and identifying details hidden from public listing data if you prefer. Contact details are never published.",
  },
  {
    title: "Submit for review",
    body: "Your listing enters a pending-review queue. A moderator checks completeness and policy compliance before it becomes public.",
  },
  {
    title: "Respond to inquiries",
    body: "Interested buyers reach you through business-specific inquiries in your dashboard. Reply, mark conversations as responded, and close them when resolved.",
  },
  {
    title: "Manage or withdraw",
    body: "Pause a published listing, edit it (which sends it back for review), or request removal at any time from My Listings.",
  },
];

const NOT_INCLUDED = [
  "No payments, escrow or automatic transaction completion — negotiations and payments happen directly between buyer and seller.",
  "No valuation or appraisal services. Asking prices are set by sellers.",
  "No guarantee of accuracy in seller-provided financial information.",
  "No publication of identity documents or private financial records.",
];

export default function HowItWorks() {
  return (
    <div>
      <section className="border-b border-border bg-sand/60">
        <div className="container-page py-12 lg:py-16">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            How New Owner works
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-[32px] leading-tight text-navy sm:text-[42px]">
            A structured path from first look to new ownership
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
            Buying an operating business is a serious decision. New Owner keeps the discovery process
            organised, the conversation private, and the responsibility for due diligence where it
            belongs — with you and the seller.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 rounded-md bg-navy px-5 py-3 text-[13px] font-medium text-sand transition hover:bg-navy-800"
            >
              Explore businesses <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              to="/list-business"
              className="inline-flex items-center gap-2 rounded-md border border-navy/20 px-5 py-3 text-[13px] font-medium text-navy transition hover:bg-white"
            >
              List your business
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <h2 className="font-display text-[24px] text-navy sm:text-[28px]">For buyers</h2>
        <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">
          Create a free account to browse the marketplace, save businesses and contact owners directly.
        </p>
        <HowItWorksSteps className="mt-6 sm:grid-cols-3" />
      </section>

      <section className="border-y border-border bg-sand/50 py-12 lg:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <h2 className="font-display text-[24px] text-navy sm:text-[28px]">For sellers</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
              One account lets you buy and sell. There is no separate seller profile to maintain.
            </p>
            <div className="mt-6 rounded-lg border border-border bg-white p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Before you publish
              </p>
              <ul className="mt-3 space-y-2">
                {[
                  "Have your registration number and recent financial records ready.",
                  "Prepare at least three clear photographs of the premises.",
                  "Decide whether the business name stays confidential.",
                ].map((item) => (
                  <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-navy/75">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <ol className="space-y-4">
            {SELLER_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4 rounded-lg border border-border bg-card p-5">
                <span className="font-display text-sm text-gold-600">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-[14.5px] font-medium text-navy">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <h2 className="font-display text-[24px] text-navy sm:text-[28px]">Trust and verification</h2>
        <div className="mt-6">
          <TrustPanel />
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
          <h2 className="font-display text-[20px] text-navy">What New Owner does not do</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {NOT_INCLUDED.map((item) => (
              <li key={item} className="flex gap-2.5 text-[13px] leading-relaxed text-muted-foreground">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy/30" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}