import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import Hero from "@/components/home/Hero";
import SampleListings from "@/components/home/SampleListings";
import PriorityListings from "@/components/home/PriorityListings";
import HowItWorksSteps from "@/components/home/HowItWorksSteps";
import TrustPanel from "@/components/home/TrustPanel";

function SectionHeading({ eyebrow, title }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-7 sm:gap-4">
      <div>
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-600 sm:text-[10.5px]">{eyebrow}</p>
        <h2 className="mt-1.5 font-display text-[22px] leading-tight text-navy sm:mt-2 sm:text-[26px] lg:text-[30px]">{title}</h2>
      </div>
    </div>
  );
}

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [samples, setSamples] = useState([]);
  const [priority, setPriority] = useState([]);
  const [listingCount, setListingCount] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        if (isAuthenticated) {
          const [featuredPage, recentPage, publishedCount] = await Promise.all([
            base44.entities.BusinessListing.filter(
              { status: "published", featured: true },
              { sort: "-published_date", limit: 3 }
            ),
            base44.entities.BusinessListing.filter(
              { status: "published" },
              { sort: "-published_date", limit: 3 }
            ),
            base44.entities.BusinessListing.count({ status: "published" }),
          ]);
          if (!active) return;
          const featured = featuredPage?.items || [];
          setPriority(featured.length ? featured : recentPage?.items || []);
          setListingCount(publishedCount);
        } else {
          const query = { status: "published", is_demo: true };
          const [sampleCount, page] = await Promise.all([
            base44.entities.BusinessListing.count(query),
            base44.entities.BusinessListing.filter(query, { sort: "-published_date", limit: 6 }),
          ]);
          if (!active) return;
          setSamples(page?.items || []);
          setListingCount(sampleCount);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  return (
    <>
      <Hero listingCount={listingCount} />

      {isAuthenticated ? (
        <PriorityListings items={priority} loading={loading} />
      ) : (
        <SampleListings items={samples} loading={loading} isAuthenticated={false} />
      )}

      <section className="container-page pb-10 sm:pb-14 lg:pb-20">
        <SectionHeading eyebrow="How it works" title="Three steps from browsing to ownership" />
        <HowItWorksSteps className="sm:grid-cols-3" />
      </section>

      <section className="container-page pb-10 sm:pb-14 lg:pb-20">
        <SectionHeading eyebrow="Trust and verification" title="What our review does — and does not — mean" />
        <TrustPanel />
      </section>

      <section className="container-page pb-2">
        <div className="group relative overflow-hidden rounded-2xl bg-navy px-5 py-10 transition duration-500 hover:shadow-[0_35px_70px_-40px_rgba(11,28,49,0.85)] sm:px-12 sm:py-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-90 transition duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(480px 260px at 88% -10%, rgba(194,165,102,0.28), transparent 70%), radial-gradient(420px 240px at 4% 120%, rgba(42,78,109,0.5), transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-[24px] leading-tight text-sand sm:text-[32px]">
                Selling a business? Start with a private draft.
              </h2>
              <p className="mt-3 text-[13px] leading-relaxed text-sand/65 sm:text-[13.5px]">
                Build your listing step by step, keep the business name confidential if you prefer, and
                submit it for review when you are ready.
              </p>
            </div>
            <Link
              to={isAuthenticated ? "/list-business" : "/register"}
              className="press inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-[14px] font-medium text-navy-950 transition duration-300 hover:bg-gold-100 hover:shadow-[0_18px_40px_-18px_rgba(194,165,102,0.8)] sm:w-auto sm:py-3 sm:text-[13.5px]"
            >
              {isAuthenticated ? "List Your Business" : "Create free account"}{" "}
              <ArrowRight className="h-3.5 w-3.5 transition duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}