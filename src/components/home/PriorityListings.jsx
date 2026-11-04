import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function PriorityListings({ items = [], loading }) {
  return (
    <section className="container-page py-10 sm:py-14 lg:py-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-7">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-gold-600 sm:text-[10.5px]">
            <Sparkles className="h-3 w-3" strokeWidth={1.8} /> Priority businesses
          </p>
          <h2 className="mt-1.5 font-display text-[22px] leading-tight text-navy sm:mt-2 sm:text-[26px] lg:text-[30px]">
            Highlighted opportunities
          </h2>
          <p className="mt-2 max-w-xl text-[12.5px] leading-relaxed text-muted-foreground sm:text-[13px]">
            Featured listings picked by our team, each reviewed before publication.
          </p>
        </div>
        <Link
          to="/explore"
          className="press inline-flex items-center gap-1.5 rounded-xl bg-navy px-4 py-2.5 text-[12.5px] font-medium text-sand transition hover:bg-navy-800 sm:text-[13px]"
        >
          Explore all businesses <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="aspect-[4/3] w-full rounded-2xl" />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {items.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-2xl border-dashed p-8 text-center sm:p-10">
          <p className="text-sm text-muted-foreground">
            No businesses are highlighted yet. New listings appear here as soon as they are published.
          </p>
        </div>
      )}
    </section>
  );
}