import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ChevronRight,
  MapPin,
  Users,
  CalendarClock,
  Package,
  Globe,
  FileText,
  BadgeCheck,
  AlertTriangle,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import {
  formatLKR,
  timeAgo,
  STATUS_META,
  CATEGORIES,
} from "@/lib/marketplace";
import CategoryIcon from "@/components/common/CategoryIcon";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import ListingGallery from "@/components/listings/ListingGallery";
import ListingSidebar from "@/components/listings/ListingSidebar";
import ListingCard from "@/components/listings/ListingCard";
import InquiryDialog from "@/components/listings/InquiryDialog";
import ReportDialog from "@/components/listings/ReportDialog";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * @param {{
 *   label:string,
 *   value?:React.ReactNode,
 *   icon?:React.ComponentType<{className?:string,strokeWidth?:string|number}>
 * }} props
 */
function Detail({ label, value, icon: Icon }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-2.5 border-b border-border/70 py-3 last:border-0">
      {Icon ? <Icon className="mt-0.5 h-4 w-4 shrink-0 text-navy/40" strokeWidth={1.5} /> : null}
      <div className="min-w-0">
        <dt className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-[13.5px] leading-relaxed text-navy">{value}</dd>
      </div>
    </div>
  );
}

export default function BusinessDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [listing, setListing] = useState(null);
  const [state, setState] = useState("loading");
  const [related, setRelated] = useState([]);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;
    setState("loading");

    base44.entities.BusinessListing.get(id)
      .then((record) => {
        if (!active) return;
        if (!record) {
          setState("unavailable");
          return;
        }
        setListing(record);
        setState("ready");
        return base44.entities.BusinessListing.filter(
          { status: "published", category: record.category },
          { sort: "-published_date", limit: 4 }
        );
      })
      .then((page) => {
        if (!active || !page) return;
        setRelated((page.items || []).filter((item) => item.id !== id).slice(0, 3));
      })
      .catch((error) => {
        console.error(error);
        if (!active) return;
        setState((previous) => (previous === "ready" ? "ready" : "unavailable"));
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (state === "loading") {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-4 w-52" />
        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            <Skeleton className="aspect-[16/10] w-full rounded-lg" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-40 w-full rounded-lg" />
          </div>
          <Skeleton className="h-80 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (state === "unavailable" || !listing) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={AlertTriangle}
          title="This listing is not available"
          description="It may have been removed, paused or not yet approved for publication. Browse other businesses to keep exploring."
          action={
            <Link
              to="/explore"
              className="inline-flex items-center gap-1.5 rounded-md bg-navy px-4 py-2.5 text-[13px] font-medium text-sand"
            >
              Explore businesses
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = isAuthenticated && user?.id === listing.created_by_id;
  const category = CATEGORIES.find((item) => item.name === listing.category);
  const financials = listing.financials_disclosed
    ? [
        { label: "Annual revenue", value: listing.annual_revenue, period: listing.revenue_period },
        { label: "Annual net profit", value: listing.annual_net_profit, period: listing.profit_period },
        { label: "Monthly operating expenses", value: listing.monthly_expenses, period: "Monthly" },
      ].filter((item) => item.value !== null && item.value !== undefined && item.value !== "")
    : [];

  return (
    <div className="container-page py-6 lg:py-10">
      <nav className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground" aria-label="Breadcrumb">
        <Link to="/explore" className="hover:text-navy">Explore</Link>
        <ChevronRight className="h-3 w-3" />
        <Link
          to={`/explore?category=${encodeURIComponent(listing.category)}`}
          className="hover:text-navy"
        >
          {listing.category}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate text-navy/70">{listing.title}</span>
      </nav>

      {listing.status !== "published" ? (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-[12.5px] text-amber-900">
          <StatusBadge meta={STATUS_META[listing.status]} />
          <span>
            {isOwner
              ? "This is a preview of your listing. It is only visible to you until it is published."
              : "This listing is not publicly visible."}
          </span>
          {isOwner ? (
            <Link to="/dashboard/listings" className="font-medium underline underline-offset-4">
              Manage listing
            </Link>
          ) : null}
        </div>
      ) : null}

      <div className="mt-5 grid gap-8 md:grid-cols-[minmax(0,1fr)_280px] md:items-start md:gap-8 lg:gap-12 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <ListingGallery listing={listing} />

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-gold-600">
                <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
                {listing.category}
              </span>
              {listing.subcategory ? (
                <span className="text-[11px] text-muted-foreground">· {listing.subcategory}</span>
              ) : null}
              {listing.is_demo ? (
                <span className="rounded-full border border-border bg-sand px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-navy/60">
                  Sample data
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 break-words font-display text-[26px] leading-tight text-navy sm:text-[34px]">
              {listing.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12.5px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                {listing.location ? `${listing.location}, ` : ""}
                {listing.district} District, {listing.province} Province
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="h-3.5 w-3.5" strokeWidth={1.6} />
                Published {timeAgo(listing.published_date || listing.created_date)}
              </span>
              {listing.is_confidential ? (
                <span className="inline-flex items-center gap-1.5 text-navy/70">
                  <FileText className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Business name kept confidential
                </span>
              ) : null}
            </div>
          </div>

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">About this business</h2>
            <div className="mt-3 space-y-3 break-words text-[14px] leading-[1.75] text-navy/75">
              {listing.description?.split("\n").filter(Boolean).map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {listing.reason_for_selling ? (
              <div className="mt-5 rounded-md border border-border bg-sand/50 p-4">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-muted-foreground">
                  Reason for selling
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-navy/80">
                  {listing.reason_for_selling}
                </p>
              </div>
            ) : null}
          </section>

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">Business details</h2>
            <dl className="mt-3 sm:columns-2 sm:gap-8">
              <Detail label="Category" value={category?.name || listing.category} />
              <Detail label="Subcategory" value={listing.subcategory} />
              <Detail
                label="Years in operation"
                value={listing.years_in_operation ? `${listing.years_in_operation} years` : null}
                icon={CalendarClock}
              />
              <Detail
                label="Employees"
                value={listing.employees_count ? `${listing.employees_count} people` : null}
                icon={Users}
              />
              <Detail
                label="Inventory included"
                value={
                  listing.inventory_included
                    ? listing.inventory_value
                      ? `Included — valued at ${formatLKR(listing.inventory_value)} by seller`
                      : "Included in the sale"
                    : "Not included"
                }
                icon={Package}
              />
              <Detail label="Business registration" value={listing.registration_number} icon={FileText} />
              <Detail label="Website" value={listing.website} icon={Globe} />
              <Detail label="Location" value={`${listing.district} District, ${listing.province} Province`} icon={MapPin} />
            </dl>
          </section>

          {financials.length ? (
            <section className="mt-9 border-t border-border pt-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-[20px] text-navy">Financial information</h2>
                <span className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                  Seller-provided
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {financials.map((item) => (
                  <div key={item.label} className="rounded-lg border border-border bg-card p-4">
                    <p className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-2 font-display text-[19px] text-navy">{formatLKR(item.value)}</p>
                    {item.period ? (
                      <p className="mt-1 text-[11px] text-muted-foreground">Period: {item.period}</p>
                    ) : null}
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                Figures are supplied by the seller and have not been audited by New Owner. Request
                financial statements and confirm them independently.
              </p>
            </section>
          ) : (
            <section className="mt-9 border-t border-border pt-8">
              <h2 className="font-display text-[20px] text-navy">Financial information</h2>
              <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
                The seller has not disclosed revenue, profit or expense figures on this listing. You can
                request them directly through the contact form.
              </p>
            </section>
          )}

          {listing.assets_included ? (
            <section className="mt-9 border-t border-border pt-8">
              <h2 className="font-display text-[20px] text-navy">Assets and equipment included</h2>
              <p className="mt-3 whitespace-pre-line break-words text-[13.5px] leading-relaxed text-navy/75">
                {listing.assets_included}
              </p>
            </section>
          ) : null}

          <section className="mt-9 border-t border-border pt-8">
            <h2 className="font-display text-[20px] text-navy">Verification</h2>
            <div className="mt-3 flex items-start gap-3 rounded-md border border-border bg-card p-4">
              <BadgeCheck
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  listing.verification_status === "verified" ? "text-emerald-600" : "text-navy/35"
                }`}
              />
              <div>
                <p className="text-[13px] font-medium text-navy">
                  {listing.verification_status === "verified"
                    ? "Seller documents reviewed"
                    : listing.verification_status === "pending"
                    ? "Verification review in progress"
                    : "No document review completed"}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {listing.verification_status === "verified"
                    ? "A moderator reviewed business registration documents submitted by the seller. This confirms the documents were reviewed — it is not a valuation, audit or guarantee of the business."
                    : "New Owner has not reviewed supporting documents for this listing. Ask the seller for registration, tax and financial records before committing."}
                </p>
              </div>
            </div>
          </section>
        </div>

        <ListingSidebar
          listing={listing}
          isOwner={isOwner}
          onContact={() => {
            if (!isAuthenticated) {
              window.location.href = `/login?returnTo=${encodeURIComponent(`/business/${listing.id}`)}`;
              return;
            }
            setInquiryOpen(true);
          }}
          onReport={() => {
            if (!isAuthenticated) {
              window.location.href = `/login?returnTo=${encodeURIComponent(`/business/${listing.id}`)}`;
              return;
            }
            setReportOpen(true);
          }}
        />
      </div>

      {related.length ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-[22px] text-navy">Similar businesses</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      ) : null}

      <InquiryDialog listing={listing} open={inquiryOpen} onOpenChange={setInquiryOpen} />
      <ReportDialog listing={listing} open={reportOpen} onOpenChange={setReportOpen} />
    </div>
  );
}