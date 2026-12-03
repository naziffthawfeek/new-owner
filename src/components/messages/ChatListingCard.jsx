import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight, MapPin } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatCompactLKR } from "@/lib/marketplace";

export default function ChatListingCard({ listing, title, listingId, kind = "business" }) {
  if (!listing && !title) return null;
  const isInvestment = kind === "investment";
  const href = listingId ? (isInvestment ? `/investments/${listingId}` : `/business/${listingId}`) : "#";
  const amount = listing
    ? formatCompactLKR(isInvestment ? listing.investment_required : listing.asking_price)
    : null;

  return (
    <div className="mx-auto mb-3 w-full max-w-sm">
      <Link
        to={href}
        className="flex items-center gap-3 rounded-xl border border-border bg-white/95 p-2.5 shadow-sm transition hover:border-navy/25"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-sand">
          {listing?.photos?.[0] ? (
            <Image
              src={listing.photos[0]}
              alt={title || "Business photo"}
              className="h-full w-full object-cover"
            />
          ) : (
            <MapPin className="h-4 w-4 text-navy/40" strokeWidth={1.6} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-semibold text-navy">
            {title || listing?.title}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
            {[amount, listing?.district || listing?.location].filter(Boolean).join(" · ") ||
              (isInvestment ? "Investment opportunity" : "Business listing")}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-navy/30" />
      </Link>
      <p className="mt-1.5 text-center text-[10px] uppercase tracking-[0.14em] text-navy/40">
        {isInvestment
          ? "You are enquiring about this investment opportunity"
          : "You are enquiring about this business"}
      </p>
    </div>
  );
}