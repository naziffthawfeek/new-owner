import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark, Building2, Search } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useSavedListings } from "@/hooks/useSavedListings";
import ListingCard from "@/components/listings/ListingCard";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function SavedBusinesses() {
  const { saved, isLoading, toggle } = useSavedListings();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const savedIds = useMemo(() => saved.map((item) => item.listing_id), [saved]);
  const idsKey = savedIds.join(",");

  useEffect(() => {
    let active = true;
    if (isLoading) return;

    if (!savedIds.length) {
      setListings([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    base44.entities.BusinessListing.filter(
      { id: { $in: savedIds }, status: "published" },
      { limit: 100 }
    )
      .then((page) => {
        if (active) setListings(page?.items || []);
      })
      .catch((error) => {
        console.error(error);
        if (active) setListings([]);
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [idsKey, isLoading]);

  const foundIds = new Set(listings.map((listing) => listing.id));
  const unavailable = saved.filter((item) => !foundIds.has(item.listing_id));

  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Shortlist</p>
      <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
        Saved businesses
      </h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Businesses you are keeping an eye on. Saved privately to your account.
      </p>

      <div className="mt-7">
        {loading || isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1].map((key) => (
              <Skeleton key={key} className="h-80 w-full rounded-lg" />
            ))}
          </div>
        ) : listings.length === 0 && unavailable.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved businesses yet"
            description="Save listings as you browse to build a shortlist. They will appear here, ready to revisit or compare."
            action={
              <Button asChild>
                <Link to="/explore">Explore businesses</Link>
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            {unavailable.length ? (
              <div className="mt-8 rounded-lg border border-border bg-card p-5">
                <h2 className="text-[13px] font-medium text-navy">
                  No longer available ({unavailable.length})
                </h2>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  These saved businesses have been removed, paused or are no longer published.
                </p>
                <ul className="mt-3 divide-y divide-border">
                  {unavailable.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                      <span className="min-w-0 truncate text-[12.5px] text-navy/70">
                        {item.listing_title || "Listing"}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggle({ id: item.listing_id, title: item.listing_title })}
                        className="shrink-0 text-[11.5px] font-medium text-navy/60 hover:text-rose-700"
                      >
                        Remove from saved
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </div>

      {listings.length === 0 && unavailable.length > 0 ? (
        <div className="mt-6">
          <Button variant="outline" asChild className="gap-2">
            <Link to="/explore">
              <Search className="h-4 w-4" /> Find businesses
            </Link>
          </Button>
        </div>
      ) : null}

      {listings.length ? (
        <div className="mt-8 flex items-center gap-2 rounded-md border border-border bg-sand/50 px-4 py-3 text-[11.5px] text-muted-foreground">
          <Building2 className="h-3.5 w-3.5 text-gold-600" />
          Listings shown here are published businesses. Saved items you can no longer see have been
          withdrawn by the seller or by moderation.
        </div>
      ) : null}
    </div>
  );
}