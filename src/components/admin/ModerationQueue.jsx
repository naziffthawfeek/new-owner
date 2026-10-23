import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Eye, Flag, Loader2, Star, XCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { STATUS_META, formatCompactLKR, formatDate } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const FILTERS = [
  { key: "pending", label: "Pending review" },
  { key: "published", label: "Published" },
  { key: "suspended", label: "Suspended" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export default function ModerationQueue() {
  const { toast } = useToast();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [busy, setBusy] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const query = filter === "all" ? {} : { status: filter };
      const page = await base44.entities.BusinessListing.filter(query, {
        sort: filter === "pending" ? "created_date" : "-updated_date",
        limit: 60,
      });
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
  }, [filter]);

  const act = async (listing, payload, message) => {
    setBusy(listing.id);
    try {
      await base44.entities.BusinessListing.update(listing.id, payload);
      toast({ title: message });
      setDialog(null);
      setReason("");
      setNote("");
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const approve = (listing) =>
    act(
      listing,
      {
        status: "published",
        published_date: listing.published_date || new Date().toISOString(),
        moderation_reason: "",
      },
      "Listing approved and published"
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[20px] text-navy">Listing moderation</h2>
        <div className="flex flex-wrap gap-1">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium transition ${
                filter === item.key
                  ? "border-navy bg-navy text-sand"
                  : "border-border bg-white text-navy/60 hover:text-navy"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {loading ? (
          [0, 1, 2].map((key) => <Skeleton key={key} className="h-32 w-full rounded-lg" />)
        ) : listings.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title={filter === "pending" ? "The review queue is clear" : "No listings in this state"}
            description={
              filter === "pending"
                ? "New submissions will appear here as sellers submit them."
                : "Try a different filter to see other listings."
            }
          />
        ) : (
          listings.map((listing) => (
            <div key={listing.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge meta={STATUS_META[listing.status]} />
                    {listing.featured ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-gold-600">
                        <Star className="h-3 w-3 fill-gold-600" /> Featured
                      </span>
                    ) : null}
                    {listing.is_demo ? (
                      <span className="rounded-full border border-border bg-sand px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-navy/50">
                        Sample
                      </span>
                    ) : null}
                    <span className="text-[10.5px] text-muted-foreground">
                      Updated {formatDate(listing.updated_date)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] font-medium text-navy">{listing.title}</p>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    {listing.category} · {listing.district} · {formatCompactLKR(listing.asking_price)}
                    {listing.business_name ? ` · ${listing.business_name}` : " · Confidential name"}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-[12px] leading-relaxed text-navy/60">
                    {listing.description}
                  </p>
                  {listing.moderation_reason ? (
                    <p className="mt-2 text-[11.5px] text-rose-700">
                      Last reason: {listing.moderation_reason}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button size="sm" variant="outline" asChild className="gap-1.5">
                    <Link to={`/business/${listing.id}`} target="_blank">
                      <Eye className="h-3.5 w-3.5" /> Open
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={busy === listing.id}
                    onClick={() =>
                      act(
                        listing,
                        { featured: !listing.featured },
                        listing.featured ? "Removed from featured" : "Marked as featured"
                      )
                    }
                  >
                    <Star className="h-3.5 w-3.5" /> {listing.featured ? "Unfeature" : "Feature"}
                  </Button>
                  {listing.status !== "published" ? (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      disabled={busy === listing.id}
                      onClick={() => approve(listing)}
                    >
                      {busy === listing.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      Approve
                    </Button>
                  ) : null}
                  {listing.status !== "rejected" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-rose-700 hover:bg-rose-50"
                      onClick={() => {
                        setDialog({ type: "reject", listing });
                        setReason("");
                        setNote(listing.admin_notes || "");
                      }}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </Button>
                  ) : null}
                  {listing.status === "published" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-rose-700 hover:bg-rose-50"
                      onClick={() => {
                        setDialog({ type: "suspend", listing });
                        setReason("");
                        setNote(listing.admin_notes || "");
                      }}
                    >
                      <Flag className="h-3.5 w-3.5" /> Suspend
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Dialog open={!!dialog} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-navy">
              {dialog?.type === "suspend" ? "Suspend listing" : "Request changes to listing"}
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed">
              The reason below is shown to the seller in their dashboard. Internal notes are visible only
              to administrators.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 space-y-4">
            <div>
              <Label htmlFor="moderation-reason" className="text-[12.5px]">
                Reason for the seller <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="moderation-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="e.g. Add recent financial figures or remove unverifiable claims"
                className="mt-1.5 text-[13px]"
                maxLength={200}
              />
            </div>
            <div>
              <Label htmlFor="moderation-note" className="text-[12.5px]">
                Internal moderation note
              </Label>
              <Textarea
                id="moderation-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                rows={3}
                maxLength={1000}
                className="mt-1.5 resize-none text-[13px]"
              />
            </div>
          </div>

          <DialogFooter className="mt-2 gap-2">
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button
              className="bg-rose-700 hover:bg-rose-800"
              disabled={!reason.trim() || busy === dialog?.listing?.id}
              onClick={() => {
                if (!dialog) return;
                act(
                  dialog.listing,
                  {
                    status: dialog.type === "suspend" ? "suspended" : "rejected",
                    moderation_reason: reason.trim(),
                    admin_notes: note.trim(),
                  },
                  dialog.type === "suspend" ? "Listing suspended" : "Listing returned to the seller"
                );
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}