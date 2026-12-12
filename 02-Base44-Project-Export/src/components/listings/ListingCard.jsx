import React from "react";
import { Link } from "react-router-dom";
import { MapPin, BadgeCheck, Users, CalendarClock } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatCompactLKR, VERIFICATION_META } from "@/lib/marketplace";
import CategoryIcon from "@/components/common/CategoryIcon";
import SaveButton from "@/components/listings/SaveButton";

export default function ListingCard({ listing }) {
  const photo = listing.photos?.[0];

  return (
    <article className="group glass lift press relative flex h-full flex-col overflow-hidden rounded-2xl">
      <Link to={`/business/${listing.id}`} className="sheen relative block aspect-[4/3] overflow-hidden bg-sand">
        {photo ? (
          <Image
            src={photo}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sand to-sand-dark text-navy/25">
            <CategoryIcon category={listing.category} className="h-10 w-10" />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col gap-1.5">
            {listing.is_demo ? (
              <span className="rounded-full bg-navy/90 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-sand">
                Sample data
              </span>
            ) : null}
            {listing.verification_status === "verified" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-medium text-emerald-800">
                <BadgeCheck className="h-3 w-3" /> {VERIFICATION_META.verified.label}
              </span>
            ) : null}
          </div>
        </div>
      </Link>
      <div className="absolute right-3 top-3">
        <SaveButton listing={listing} />
      </div>

      <Link to={`/business/${listing.id}`} className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-gold-600">
          <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
          <span className="truncate">{listing.category}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 font-display text-[16px] font-medium leading-snug text-navy sm:mt-2.5 sm:text-[17px]">
          {listing.title}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-[12.5px] text-muted-foreground sm:text-[13px]">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
          <span className="truncate">
            {listing.location ? `${listing.location}, ` : ""}
            {listing.district} District
          </span>
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-muted-foreground">
          {listing.years_in_operation ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.6} />
              {listing.years_in_operation} yrs operating
            </span>
          ) : null}
          {listing.employees_count ? (
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" strokeWidth={1.6} />
              {listing.employees_count} staff
            </span>
          ) : null}
        </div>

        <div className="mt-4 flex items-end justify-between border-t border-white/60 pt-4 sm:mt-5">
          <div>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Asking price</p>
            <p className="mt-1 font-display text-lg text-navy">{formatCompactLKR(listing.asking_price)}</p>
          </div>
          {listing.price_negotiable ? (
            <span className="rounded-full border border-gold-100 bg-gold-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gold-600">
              Negotiable
            </span>
          ) : null}
        </div>
      </Link>
    </article>
  );
}