import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Eye,
  Pause,
  Play,
  Trash2,
  BadgeCheck,
  Send,
  Building2,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { STATUS_META, formatCompactLKR, formatDate } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import VerificationDialog from "@/components/dashboard/VerificationDialog";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const TABS = [
  { key: "all", label: "All" },
  { key: "published", label: "Published" },
  { key: "pending", label: "In review" },
  { key: "draft", label: "Drafts" },
  { key: "paused", label: "Paused" },
  { key: "rejected", label: "Changes requested" },
];

export default function MyListings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("all");
  const [busyId, setBusyId] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [verificationTarget, setVerificationTarget] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const page = await base44.entities.BusinessListing.filter(
        { created_by_id: user.id },
        { sort: "-updated_date", limit: 100 }
      );
      setListings(page?.items || []);
    } catch (error) {
      console.error(error);
      toast({ title: "Could not load listings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const updateStatus = async (listing, status, message) => {
    setBusyId(listing.id);
    try {
      const payload = { status };
      if (status === "published" && !listing.published_date) {
        payload.published_date = new Date().toISOString();
      }
      await base44.entities.BusinessListing.update(listing.id, payload);
      toast({ title: message });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Action failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const filtered = listings.filter((listing) => {
    if (tab === "all") return true;
    if (tab === "draft") return listing.status === "draft";
    return listing.status === tab;
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Selling</p>
          <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">
            My listings
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Drafts, listings in review and published businesses — with the actions available for each.
          </p>
        </div>
        <Button asChild className="w-full gap-1.5 sm:w-auto">
          <Link to="/list-business">
            <Plus className="h-4 w-4" /> New listing
          </Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-wrap gap-1.5">
        {TABS.map((item) => {
          const count =
            item.key === "all"
              ? listings.length
              : listings.filter((listing) =>
                  item.key === "draft"
                    ? listing.status === "draft"
                    : listing.status === item.key
                ).length;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11.5px] font-medium transition ${
                tab === item.key
                  ? "border-navy bg-navy text-sand"
                  : "border-border bg-white text-navy/60 hover:text-navy"
              }`}
            >
              {item.label} <span className="opacity-60">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          [0, 1, 2].map((key) => <Skeleton key={key} className="h-28 w-full rounded-lg" />)
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Building2}
            title={tab === "all" ? "You have not created a listing yet" : "Nothing in this stage"}
            description={
              tab === "all"
                ? "Create a listing to present your business to buyers across Sri Lanka. You can save it as a draft at any point."
                : "Listings appear here as they move through each stage of review."
            }
            action={
              <Button asChild>
                <Link to="/list-business">List your business</Link>
              </Button>
            }
          />
        ) : (
          filtered.map((listing) => (
            <div
              key={listing.id}
              className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center"
            >
              <div className="h-24 w-full shrink-0 overflow-hidden rounded-md bg-sand sm:h-20 sm:w-28">
                {listing.photos?.[0] ? (
                  <Image
                    src={listing.photos[0]}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-navy/25">
                    <Building2 className="h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge meta={STATUS_META[listing.status]} />
                  {listing.is_demo ? (
                    <span className="rounded-full border border-border bg-sand px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-navy/50">
                      Sample
                    </span>
                  ) : null}
                  {listing.verification_status === "verified" ? (
                    <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700">
                      <BadgeCheck className="h-3 w-3" /> Verification reviewed
                    </span>
                  ) : listing.verification_status === "pending" ? (
                    <span className="text-[10.5px] text-amber-700">Verification in review</span>
                  ) : null}
                </div>
                <Link
                  to={listing.status === "published" ? `/business/${listing.id}` : `/list-business?edit=${listing.id}`}
                  className="mt-1.5 block text-[14px] font-medium text-navy hover:underline"
                >
                  {listing.title}
                </Link>
                <p className="mt-1 text-[11.5px] text-muted-foreground">
                  {formatCompactLKR(listing.asking_price)} · {listing.district} · Updated{" "}
                  {formatDate(listing.updated_date)}
                </p>
                {listing.status === "rejected" && listing.moderation_reason ? (
                  <p className="mt-1.5 text-[11.5px] text-rose-700">
                    Changes requested: {listing.moderation_reason}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {listing.status === "published" ? (
                  <>
                    <Button size="sm" variant="outline" asChild className="gap-1.5">
                      <Link to={`/business/${listing.id}`}>
                        <Eye className="h-3.5 w-3.5" /> View
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={busyId === listing.id}
                      onClick={() => updateStatus(listing, "paused", "Listing paused")}
                    >
                      <Pause className="h-3.5 w-3.5" /> Pause
                    </Button>
                  </>
                ) : null}

                {listing.status === "paused" ? (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      disabled={busyId === listing.id}
                      onClick={() => updateStatus(listing, "published", "Listing published again")}
                    >
                      <Play className="h-3.5 w-3.5" /> Resume
                    </Button>
                    <Button size="sm" variant="outline" asChild className="gap-1.5">
                      <Link to={`/business/${listing.id}`}>
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </Link>
                    </Button>
                  </>
                ) : null}

                {listing.status === "draft" || listing.status === "rejected" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={busyId === listing.id}
                    onClick={() => updateStatus(listing, "pending", "Submitted for review")}
                  >
                    <Send className="h-3.5 w-3.5" /> Submit
                  </Button>
                ) : null}

                {listing.verification_status !== "verified" && listing.verification_status !== "pending" ? (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    onClick={() => setVerificationTarget(listing)}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" /> Verify
                  </Button>
                ) : null}

                {listing.status !== "published" && listing.status !== "paused" ? (
                  <Button size="sm" variant="outline" asChild className="gap-1.5">
                    <Link to={`/business/${listing.id}`}>
                      <Eye className="h-3.5 w-3.5" /> Preview
                    </Link>
                  </Button>
                ) : null}

                <Button size="sm" variant="ghost" asChild className="gap-1.5">
                  <Link to={`/list-business?edit=${listing.id}`}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Link>
                </Button>

                {listing.status !== "removed" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="gap-1.5 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                    onClick={() => setRemoveTarget(listing)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </Button>
                ) : null}
              </div>
            </div>
          ))
        )}
      </div>

      <AlertDialog open={!!removeTarget} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Request removal of this listing?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{removeTarget?.title}&rdquo; will be withdrawn from public search. Its record is kept
              so buyers with existing inquiries still have context. You can edit and resubmit it later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep listing</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-700 hover:bg-rose-800"
              onClick={async () => {
                const target = removeTarget;
                setRemoveTarget(null);
                if (target) await updateStatus(target, "removed", "Listing removed");
              }}
            >
              Remove listing
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {verificationTarget ? (
        <VerificationDialog
          listing={verificationTarget}
          open={!!verificationTarget}
          onOpenChange={(open) => !open && setVerificationTarget(null)}
          onSubmitted={load}
        />
      ) : null}
    </div>
  );
}