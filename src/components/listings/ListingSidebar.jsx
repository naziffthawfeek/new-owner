import React from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Flag, Info, MessageSquare, ShieldQuestion } from "lucide-react";
import { formatCompactLKR, formatDate, FINANCIAL_DISCLAIMER } from "@/lib/marketplace";
import SaveButton from "@/components/listings/SaveButton";
import { Button } from "@/components/ui/button";

export default function ListingSidebar({ listing, isOwner, onContact, onReport }) {
  const verified = listing.verification_status === "verified";

  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <div className="rounded-lg border border-border bg-card p-6">
        <p className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Asking price
        </p>
        <p className="mt-2 font-display text-[30px] leading-none text-navy">
          {formatCompactLKR(listing.asking_price)}
        </p>
        <p className="mt-2 text-[11.5px] text-muted-foreground">
          {listing.price_negotiable ? "Seller is open to negotiation" : "Price stated as firm"}
        </p>

        <div className="mt-5 space-y-2">
          {isOwner ? (
            <>
              <Button asChild className="w-full">
                <Link to={`/dashboard/listings`}>Manage this listing</Link>
              </Button>
              <p className="text-center text-[11.5px] text-muted-foreground">
                You are the owner of this listing.
              </p>
            </>
          ) : (
            <Button className="w-full gap-2" onClick={onContact}>
              <MessageSquare className="h-4 w-4" /> Message seller
            </Button>
          )}
          <SaveButton listing={listing} withLabel className="w-full" />
        </div>

        <div className="mt-5 border-t border-border pt-4">
          <div className="flex items-start gap-2">
            <span className="mt-0.5 text-gold-600">
              {verified ? (
                <BadgeCheck className="h-4 w-4" strokeWidth={1.8} />
              ) : (
                <ShieldQuestion className="h-4 w-4" strokeWidth={1.8} />
              )}
            </span>
            <div>
              <p className="text-[12.5px] font-medium text-navy">
                {verified ? "Verification reviewed" : "Not independently verified"}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                {verified
                  ? "The seller submitted business documents which a moderator reviewed. This is not an audit of trading figures."
                  : "This seller has not completed a document review. Ask for evidence directly."}
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-[11.5px]">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Listed</dt>
            <dd className="text-navy">{formatDate(listing.published_date || listing.created_date)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Last updated</dt>
            <dd className="text-navy">{formatDate(listing.updated_date)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Listing reference</dt>
            <dd className="font-mono text-[10.5px] uppercase text-navy/70">
              {listing.id.slice(0, 8)}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <span className="text-[11.5px] text-muted-foreground">Something wrong?</span>
          <button
            type="button"
            onClick={onReport}
            className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-navy/70 transition hover:text-rose-700"
          >
            <Flag className="h-3 w-3" /> Report listing
          </button>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-sand/60 p-5">
        <div className="flex items-start gap-2">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/50" />
          <p className="text-[11.5px] leading-relaxed text-navy/65">{FINANCIAL_DISCLAIMER}</p>
        </div>
      </div>
    </aside>
  );
}