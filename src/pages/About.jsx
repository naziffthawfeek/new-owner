import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Handshake, ShieldCheck } from "lucide-react";
import BeonzLogo from "@/components/brand/BeonzLogo";

const PRINCIPLES = [
  {
    icon: Compass,
    title: "Specialist, not general",
    body: "Every listing represents an operating business or enterprise. There are no adverts for equipment, franchises to resell or vague 'opportunities'.",
  },
  {
    icon: Handshake,
    title: "One account, both sides",
    body: "Buyers and sellers use the same account. You can save a business today and list your own tomorrow without changing roles.",
  },
  {
    icon: ShieldCheck,
    title: "Clear about what we know",
    body: "Seller-provided figures are labelled as such. Verification labels describe a completed document review, never a promise about performance.",
  },
];

export default function About() {
  return (
    <div>
      <section className="border-b border-border bg-sand/60">
        <div className="container-page py-12 lg:py-16">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            About New Owner
          </p>
          <h1 className="mt-2 max-w-3xl font-display text-[32px] leading-tight text-navy sm:text-[42px]">
            Built for the people taking over Sri Lanka's established businesses
          </h1>
        </div>
      </section>

      <div className="container-page grid gap-12 py-12 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
        <div className="space-y-5 text-[14px] leading-[1.85] text-navy/75">
          <p>
            Thousands of Sri Lankan businesses change hands every year — a family bakery in Galle, a
            hardware shop in Kurunegala, a software studio in Colombo. Most of these transitions happen
            through personal networks, informal introductions and word of mouth, which makes them hard to
            discover and harder to compare.
          </p>
          <p>
            New Owner exists to make that process visible. We give owners a structured way to present a
            business — its operations, its numbers when they choose to disclose them, and what is included
            in the sale — and give buyers a way to search, shortlist and ask questions privately.
          </p>
          <p>
            We are not brokers and we do not take a position on either side of a deal. We review listings
            for completeness and policy compliance before publication, and we keep conversations on the
            platform so both parties have a record of what was said.
          </p>
          <p>
            Our focus is Sri Lanka: all 25 districts, priced in rupees, with categories that reflect how
            businesses here actually operate.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              What we are
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-navy/80">
              A marketplace and introduction platform for existing businesses offered for sale.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              What we are not
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-navy/80">
              Not an escrow service, valuation firm, broker or legal adviser. Payments and agreements are
              handled directly between buyer and seller.
            </p>
          </div>
          <div className="rounded-lg bg-navy p-6 text-sand/70">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-gold-500">
              Contact
            </p>
            <p className="mt-2 text-[13.5px] leading-relaxed">
              Questions about the marketplace? Write to{" "}
              <a href="mailto:hello@newowner.lk" className="text-sand underline underline-offset-4">
                hello@newowner.lk
              </a>{" "}
              or use the help page.
            </p>
            <Link
              to="/help"
              className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gold-500 hover:underline"
            >
              Help and contact <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>

      <section className="border-t border-border bg-sand/40 py-12 lg:py-16">
        <div className="container-page">
          <h2 className="font-display text-[24px] text-navy sm:text-[28px]">How we work</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {PRINCIPLES.map((item) => (
              <div key={item.title} className="rounded-lg border border-border bg-card p-6">
                <item.icon className="h-5 w-5 text-gold-600" strokeWidth={1.5} />
                <h3 className="mt-4 text-[14.5px] font-medium text-navy">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border py-12 lg:py-16">
        <div className="container-page grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-12">
          <div className="rounded-2xl bg-black p-7 ring-1 ring-white/10 sm:p-8">
            <BeonzLogo size="lg" />
            <p className="mt-6 font-display text-[20px] leading-tight text-sand">Beonz Technologies</p>
            <p className="mt-2 text-[10.5px] font-medium uppercase tracking-[0.22em] text-gold-500">
              Beonz is the brand
            </p>
            <p className="mt-4 text-[12.5px] leading-relaxed text-sand/60">
              The company behind New Owner: product design, engineering and the day-to-day running of
              the marketplace.
            </p>
          </div>

          <div>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
              The company
            </p>
            <h2 className="mt-2 font-display text-[24px] leading-tight text-navy sm:text-[28px]">
              Built and operated by Beonz Technologies
            </h2>
            <div className="mt-4 space-y-4 text-[14px] leading-[1.85] text-navy/75">
              <p>
                New Owner is a platform of Beonz Technologies. Beonz Technologies is the company that
                designs, builds and runs the product; Beonz is the brand it works under.
              </p>
              <p>
                Everything you see here — the listing tools, the private messaging, the review process
                and the categories that organise the market — is developed and maintained in house by
                the Beonz Technologies team.
              </p>
              <p>
                We build software for decisions that matter. Taking over an established business is one
                of those decisions, and our aim is to make it clearer, better documented and easier to
                compare than the informal introductions it usually relies on.
              </p>
            </div>
            <Link
              to="/help"
              className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-gold-600 transition hover:text-navy"
            >
              Talk to the team <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}