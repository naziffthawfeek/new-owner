import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ClipboardCheck,
  Bookmark,
  MessageSquare,
  Plus,
  ArrowRight,
  Eye,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { STATUS_META, INQUIRY_STATUS_META, formatCompactLKR, timeAgo } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Overview() {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, listings: [], savedCount: 0, inquiries: [], openInquiries: 0 });

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const [listingsPage, savedPage, inquiriesPage, openCount] = await Promise.all([
          base44.entities.BusinessListing.filter(
            { created_by_id: user.id },
            { sort: "-updated_date", limit: 100 }
          ),
          base44.entities.SavedListing.filter({}, { limit: 200 }),
          base44.entities.Inquiry.filter(
            { listing_owner_id: user.id },
            { sort: "-last_activity", limit: 4 }
          ),
          base44.entities.Inquiry.count({ listing_owner_id: user.id, status: { $ne: "closed" } }),
        ]);
        if (!active) return;
        setState({
          loading: false,
          listings: listingsPage?.items || [],
          savedCount: savedPage?.items?.length || 0,
          inquiries: inquiriesPage?.items || [],
          openInquiries: openCount || 0,
        });
      } catch (error) {
        console.error(error);
        if (active) setState((previous) => ({ ...previous, loading: false }));
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const published = state.listings.filter((listing) => listing.status === "published");
  const pending = state.listings.filter((listing) => listing.status === "pending");
  const drafts = state.listings.filter((listing) => listing.status === "draft" || listing.status === "rejected");

  const stats = [
    { label: "Published listings", value: published.length, icon: Building2, to: "/dashboard/listings" },
    { label: "In review", value: pending.length, icon: ClipboardCheck, to: "/dashboard/listings" },
    { label: "Saved businesses", value: state.savedCount, icon: Bookmark, to: "/dashboard/saved" },
    { label: "Active inquiries", value: state.openInquiries, icon: MessageSquare, to: "/dashboard/inquiries" },
  ];

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">
            My dashboard
          </p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
            {user?.display_name || user?.full_name ? `Welcome back, ${user.display_name || user.full_name.split(" ")[0]}` : "Welcome back"}
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Manage your listings, saved businesses and buyer conversations in one place.
          </p>
        </div>
        <Button asChild className="w-full gap-1.5 sm:w-auto">
          <Link to="/list-business">
            <Plus className="h-4 w-4" /> List a business
          </Link>
        </Button>
      </div>

      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {state.loading
          ? [0, 1, 2, 3].map((key) => <Skeleton key={key} className="h-24 w-full rounded-lg" />)
          : stats.map((stat) => (
              <Link
                key={stat.label}
                to={stat.to}
                className="rounded-lg border border-border bg-card p-4 transition hover:border-navy/20"
              >
                <stat.icon className="h-4 w-4 text-gold-600" strokeWidth={1.6} />
                <p className="mt-3 font-display text-[26px] leading-none text-navy">{stat.value}</p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">{stat.label}</p>
              </Link>
            ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <h2 className="text-[13px] font-medium text-navy">Recent inquiries</h2>
            <Link to="/dashboard/inquiries" className="text-[11.5px] font-medium text-gold-600 hover:underline">
              View all
            </Link>
          </div>
          {state.loading ? (
            <div className="space-y-3 p-5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : state.inquiries.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-[12.5px] text-muted-foreground">
                No inquiries yet. When a buyer contacts one of your listings, the conversation appears here.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {state.inquiries.map((inquiry) => (
                <li key={inquiry.id}>
                  <Link
                    to={`/dashboard/inquiries/${inquiry.id}`}
                    className="flex items-start justify-between gap-3 px-5 py-3.5 transition hover:bg-sand/50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-medium text-navy">
                        {inquiry.buyer_name || "Buyer"} · {inquiry.listing_title}
                      </p>
                      <p className="mt-0.5 line-clamp-1 text-[12px] text-muted-foreground">
                        {inquiry.last_message_preview || inquiry.message}
                      </p>
                      <p className="mt-1 text-[10.5px] text-muted-foreground/80">
                        {timeAgo(inquiry.last_activity || inquiry.created_date)}
                      </p>
                    </div>
                    <StatusBadge meta={INQUIRY_STATUS_META[inquiry.status]} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4">
          <div className="rounded-lg border border-border bg-card">
            <div className="border-b border-border px-5 py-3.5">
              <h2 className="text-[13px] font-medium text-navy">My listings</h2>
            </div>
            {state.loading ? (
              <div className="p-5">
                <Skeleton className="h-16 w-full" />
              </div>
            ) : state.listings.length === 0 ? (
              <div className="px-5 py-8">
                <EmptyState
                  icon={Building2}
                  title="No listings yet"
                  description="Create a listing to reach buyers across Sri Lanka. You can keep it as a draft while you prepare."
                  action={
                    <Button asChild size="sm">
                      <Link to="/list-business">Start a listing</Link>
                    </Button>
                  }
                  className="border-0 bg-transparent py-2"
                />
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {state.listings.slice(0, 4).map((listing) => (
                  <li key={listing.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <Link
                        to={listing.status === "published" ? `/business/${listing.id}` : `/list-business?edit=${listing.id}`}
                        className="block truncate text-[12.5px] font-medium text-navy hover:underline"
                      >
                        {listing.title}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {formatCompactLKR(listing.asking_price)}
                      </p>
                    </div>
                    <StatusBadge meta={STATUS_META[listing.status]} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-border bg-sand/60 p-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Next steps
            </p>
            <ul className="mt-3 space-y-2.5">
              {drafts.length ? (
                <li className="flex items-start gap-2 text-[12.5px] text-navy/75">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 text-gold-600" />
                  {drafts.length} {drafts.length === 1 ? "draft needs" : "drafts need"} finishing before review.
                </li>
              ) : null}
              {pending.length ? (
                <li className="flex items-start gap-2 text-[12.5px] text-navy/75">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 text-gold-600" />
                  {pending.length} {pending.length === 1 ? "listing is" : "listings are"} awaiting moderation.
                </li>
              ) : null}
              <li className="flex items-start gap-2 text-[12.5px] text-navy/75">
                <Eye className="mt-0.5 h-3.5 w-3.5 text-gold-600" />
                Add three or more photographs to improve buyer confidence.
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}