import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import ListingCard from "@/components/listings/ListingCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function SampleListings({ items = [], loading, isAuthenticated }) {
  return (
    <section className="container-page py-10 sm:py-14 lg:py-20">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 sm:mb-7 sm:gap-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gold-600 sm:text-[10.5px]">
            Sample listings
          </p>
          <h2 className="mt-1.5 font-display text-[22px] leading-tight text-navy sm:mt-2 sm:text-[26px] lg:text-[30px]">
            A preview of the marketplace
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/60 px-3 py-1 text-[11px] font-medium text-navy/60 backdrop-blur">
          <Lock className="h-3 w-3" strokeWidth={1.8} /> Sample data
        </span>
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
      ) : null}

      <div className="glass mt-8 rounded-2xl p-6 sm:mt-10 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <div className="max-w-xl">
            {isAuthenticated ? (
              <>
                <h3 className="font-display text-[20px] leading-tight text-navy sm:text-[24px]">
                  These are examples — the live marketplace is inside
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-[13.5px]">
                  Browse every operating business currently for sale, filter by district and sector,
                  save opportunities and contact sellers privately.
                </p>
              </>
            ) : (
              <>
                <h3 className="font-display text-[20px] leading-tight text-navy sm:text-[24px]">
                  Sign in to search the full marketplace
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground sm:text-[13.5px]">
                  The listings above are examples. Create a free account to browse every live business,
                  filter by district and sector, save opportunities and contact sellers privately.
                </p>
              </>
            )}
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {isAuthenticated ? (
              <Link
                to="/explore"
                className="press inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-[13.5px] font-medium text-sand transition hover:bg-navy-800"
              >
                Explore all businesses <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="press inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-3 text-[13.5px] font-medium text-sand transition hover:bg-navy-800"
                >
                  Create free account <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/login"
                  className="press inline-flex items-center justify-center rounded-xl border border-navy/15 bg-white/70 px-5 py-3 text-[13.5px] font-medium text-navy transition hover:border-navy/30"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}