import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pause, Pencil, Play, Plus, TrendingUp, Trash2, Users } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { formatDate, formatLKR } from "@/lib/marketplace";
import {
  INVESTMENT_INQUIRY_STATUS_META,
  INVESTMENT_STATUS_META,
  structureLabel,
} from "@/lib/investments";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function MyInvestmentListings() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null);
  const [investorTarget, setInvestorTarget] = useState(null);

  const load = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const [page, inquiryPage] = await Promise.all([
        base44.entities.InvestmentOpportunity.filter(
          { created_by_id: user.id },
          { sort: "-updated_date", limit: 100 }
        ),
        base44.entities.InvestmentInquiry.filter(
          { owner_id: user.id },
          { sort: "-created_date", limit: 200 }
        ),
      ]);
      setListings(page?.items || []);
      setInquiries(inquiryPage?.items || []);
    } catch (error) {
      console.error(error);
      toast({ title: "Could not load opportunities", variant: "destructive" });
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
      if (status === "funding_completed") {
        payload.funding_completed_date = new Date().toISOString();
      }
      await base44.entities.InvestmentOpportunity.update(listing.id, payload);
      toast({ title: message });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Action failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const deleteListing = async (listing) => {
    setBusyId(listing.id);
    try {
      await base44.entities.InvestmentOpportunity.delete(listing.id);
      toast({ title: "Opportunity deleted" });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Could not delete", description: "Please try again.", variant: "destructive" });
    } finally {
      setBusyId(null);
    }
  };

  const updateInquiryStatus = async (inquiry, status) => {
    try {
      await base44.entities.InvestmentInquiry.update(inquiry.id, { status });
      toast({ title: "Inquiry updated" });
      setInvestorTarget((previous) =>
        previous
          ? {
              ...previous,
              items: previous.items.map((item) =>
                item.id === inquiry.id ? { ...item, status } : item
              ),
            }
          : previous
      );
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Could not update the inquiry", variant: "destructive" });
    }
  };

  const inquiriesFor = (listingId) => inquiries.filter((item) => item.investment_id === listingId);

  if (loading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((key) => (
          <Skeleton key={key} className="h-28 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!listings.length) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="You have not published an investment opportunity yet"
        description="Raise capital for expansion, equipment, inventory or a new project and reach investors across Sri Lanka."
        action={
          <Button asChild>
            <Link to="/list-investment">
              <Plus className="mr-1.5 h-4 w-4" /> Create opportunity
            </Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      {listings.map((listing) => {
        const related = inquiriesFor(listing.id);
        return (
          <div
            key={listing.id}
            className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center"
          >
            <div className="h-24 w-full shrink-0 overflow-hidden rounded-md bg-sand sm:h-20 sm:w-28">
              {listing.photos?.[0] ? (
                <Image src={listing.photos[0]} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-navy/25">
                  <TrendingUp className="h-6 w-6" />
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge meta={INVESTMENT_STATUS_META[listing.status]} />
                <span className="text-[10.5px] text-muted-foreground">
                  {structureLabel(listing.structure)}
                </span>
              </div>
              <Link
                to={`/investments/${listing.id}`}
                className="mt-1.5 block text-[14px] font-medium text-navy hover:underline"
              >
                {listing.title}
              </Link>
              <p className="mt-1 text-[11.5px] text-muted-foreground">
                {formatLKR(listing.investment_required)} required · {listing.district} · Updated{" "}
                {formatDate(listing.updated_date)}
              </p>
              {listing.status === "rejected" && listing.moderation_reason ? (
                <p className="mt-1.5 text-[11.5px] text-rose-700">
                  Changes requested: {listing.moderation_reason}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setInvestorTarget({ listing, items: related })}
              >
                <Users className="h-3.5 w-3.5" /> Investors ({related.length})
              </Button>

              {listing.status === "published" ? (
                <>
                  <Button size="sm" variant="outline" asChild className="gap-1.5">
                    <Link to={`/investments/${listing.id}`}>
                      <Eye className="h-3.5 w-3.5" /> View
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={busyId === listing.id}
                    onClick={() => updateStatus(listing, "paused", "Opportunity paused")}
                  >
                    <Pause className="h-3.5 w-3.5" /> Pause
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={busyId === listing.id}
                    onClick={() => updateStatus(listing, "funding_completed", "Marked as funded")}
                  >
                    Funding completed
                  </Button>
                </>
              ) : null}

              {listing.status === "paused" ? (
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                  disabled={busyId === listing.id}
                  onClick={() => updateStatus(listing, "published", "Opportunity published again")}
                >
                  <Play className="h-3.5 w-3.5" /> Resume
                </Button>
              ) : null}

              <Button size="sm" variant="ghost" asChild className="gap-1.5">
                <Link to={`/list-investment?edit=${listing.id}`}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
              </Button>

              <Button
                size="sm"
                variant="ghost"
                className="gap-1.5 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                onClick={() => setRemoveTarget(listing)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </div>
          </div>
        );
      })}

      <AlertDialog open={!!removeTarget} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this investment opportunity?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{removeTarget?.title}&rdquo; will be permanently deleted. Investors who already
              contacted you keep their conversation history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep opportunity</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-700 hover:bg-rose-800"
              onClick={async () => {
                const target = removeTarget;
                setRemoveTarget(null);
                if (target) await deleteListing(target);
              }}
            >
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!investorTarget} onOpenChange={(open) => !open && setInvestorTarget(null)}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-xl text-navy">Interested investors</DialogTitle>
          </DialogHeader>
          <p className="text-[12px] text-muted-foreground">{investorTarget?.listing?.title}</p>

          <div className="mt-3 space-y-2">
            {investorTarget?.items?.length ? (
              investorTarget.items.map((item) => (
                <div key={item.id} className="rounded-md border border-border bg-card p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[13px] font-medium text-navy">{item.investor_name}</p>
                    <StatusBadge meta={INVESTMENT_INQUIRY_STATUS_META[item.status]} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    {formatLKR(item.proposed_amount)} · {item.interest}
                  </p>
                  {item.message ? (
                    <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-navy/70">
                      {item.message}
                    </p>
                  ) : null}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {item.chat_inquiry_id ? (
                      <Button size="sm" variant="outline" asChild className="gap-1.5">
                        <Link to={`/dashboard/inquiries/${item.chat_inquiry_id}`}>Open conversation</Link>
                      </Button>
                    ) : null}
                    <select
                      value={item.status}
                      onChange={(event) => updateInquiryStatus(item, event.target.value)}
                      className="h-8 rounded-md border border-input bg-white px-2 text-[11.5px] text-navy focus:outline-none"
                      aria-label="Update inquiry status"
                    >
                      {Object.entries(INVESTMENT_INQUIRY_STATUS_META).map(([value, meta]) => (
                        <option key={value} value={value}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-md border border-dashed border-border px-3 py-6 text-center text-[12px] text-muted-foreground">
                No investment inquiries yet.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}