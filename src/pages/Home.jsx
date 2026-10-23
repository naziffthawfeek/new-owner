import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import HowItWorksSteps from "@/components/home/HowItWorksSteps";
import TrustPanel from "@/components/home/TrustPanel";
import ListingCard from "@/components/listings/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";

function SectionHeading({ eyebrow, title, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">{eyebrow}</p>
        <h2 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[30px]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState([]);
  const [recent, setRecent] = useState([]);
  const [counts, setCounts] = useState({});
  const [total, setTotal] = useState(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [featuredPage, recentPage, categoryRows, publishedCount] = await Promise.all([
          base44.entities.BusinessListing.filter(
            { status: "published", featured: true },
            { sort: "-published_date", limit: 3 }
          ),
          base44.entities.BusinessListing.filter(
            { status: "published" },
            { sort: "-published_date", limit: 6 }
          ),
          base44.entities.BusinessListing.aggregate({ query: { status: "published" }, groupBy: "category" }),
          base44.entities.BusinessListing.count({ status: "published" }),
        ]);
        if (!active) return;
        const countMap = {};
        (categoryRows?.rows || []).forEach((row) => {
          countMap[row.category] = row.count;
        });
        setFeatured(featuredPage?.items || []);
        setRecent(recentPage?.items || []);
        setCounts(countMap);
        setTotal(publishedCount || 0);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const featuredItems = featured.length
    ? featured
    : recent.slice(0, 3);

  return (
    <>
      <Hero listingCount={total} />

      <section className="container-page py-14 lg:py-20">
        <SectionHeading
          eyebrow="Featured businesses"
          title="Selected opportunities"
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy underline-offset-4 hover:underline"
            >
              Explore all businesses <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div key={key} className="overflow-hidden rounded-lg border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : featuredItems.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-white/60 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              No businesses have been published yet. New listings appear here as soon as they are
              reviewed.
            </p>
          </div>
        )}
      </section>

      <section className="border-y border-border bg-sand/60 py-14 lg:py-20">
        <div className="container-page">
          <SectionHeading eyebrow="Browse by sector" title="Popular business categories" />
          <CategoryGrid counts={counts} />
        </div>
      </section>

      <section className="container-page py-14 lg:py-20">
        <SectionHeading
          eyebrow="Recently published"
          title="New to the marketplace"
          action={
            <Link
              to="/explore?sort=newest"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-navy underline-offset-4 hover:underline"
            >
              See the newest listings <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        />
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <Skeleton key={key} className="h-80 w-full rounded-lg" />
            ))}
          </div>
        ) : recent.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border bg-white/60 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              Listings appear here once they are published. Be the first to list a business.
            </p>
            <Link
              to="/list-business"
              className="mt-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-navy underline underline-offset-4"
            >
              List your business
            </Link>
          </div>
        )}
      </section>

      <section className="container-page pb-14 lg:pb-20">
        <SectionHeading eyebrow="How it works" title="Three steps from browsing to ownership" />
        <HowItWorksSteps className="sm:grid-cols-3" />
      </section>

      <section className="container-page pb-14 lg:pb-20">
        <SectionHeading eyebrow="Trust and verification" title="What our review does — and does not — mean" />
        <TrustPanel />
      </section>

      <section className="container-page pb-4">
        <div className="relative overflow-hidden rounded-lg bg-navy px-6 py-12 sm:px-12">
          <div
            className="pointer-events-none absolute inset-0 opacity-70"
            style={{
              background:
                "radial-gradient(600px 300px at 85% 0%, rgba(194,165,102,0.2), transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-display text-[26px] leading-tight text-sand sm:text-[32px]">
                Selling a business? Start with a private draft.
              </h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-sand/65">
                Build your listing step by step, keep the business name confidential if you prefer, and
                submit it for review when you are ready.
              </p>
            </div>
            <Link
              to="/list-business"
              className="inline-flex shrink-0 items-center gap-2 rounded-md bg-gold-500 px-5 py-3 text-[13.5px] font-medium text-navy-950 transition hover:bg-gold-500/90"
            >
              List Your Business <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}