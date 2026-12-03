import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Eye, Flag, Star, XCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { formatDate, formatLKR } from "@/lib/marketplace";
import { INVESTMENT_STATUS_META, structureLabel } from "@/lib/investments";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  { key: "published", label: "Open" },
  { key: "funding_completed", label: "Funded" },
  { key: "suspended", label: "Suspended" },
  { key: "all", label: "All" },
];

export default function InvestmentsPanel() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [busy, setBusy] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [reason, setReason] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const query = filter === "all" ? {} : { status: filter };
      const page = await base44.entities.InvestmentOpportunity.filter(query, {
        sort: filter === "pending" ? "created_date" : "-updated_date",
        limit: 60,
      });
      setItems(page?.items || []);
    } catch (error) {
      console.error(error);
      toast({ title: "Could not load investment opportunities", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [filter]);

  const act = async (item, payload, message) => {
    setBusy(item.id);
    try {
      await base44.entities.InvestmentOpportunity.update(item.id, payload);
      toast({ title: message });
      setDialog(null);
      setReason("");
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Action failed", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-[20px] text-navy">Investment moderation</h2>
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
        ) : items.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title={filter === "pending" ? "No opportunities awaiting review" : "Nothing in this state"}
            description={
              filter === "pending"
                ? "New investment submissions appear here for approval."
                : "Try a different filter to see other opportunities."
            }
          />
        ) : (
          items.map((item) => (
            <div key={item.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge meta={INVESTMENT_STATUS_META[item.status]} />
                    {item.featured ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-gold-600">
                        <Star className="h-3 w-3 fill-gold-600" /> Featured
                      </span>
                    ) : null}
                    <span className="text-[10.5px] text-muted-foreground">
                      Updated {formatDate(item.updated_date)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[14px] font-medium text-navy">{item.title}</p>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    {item.category} · {item.district} · {formatLKR(item.investment_required)} ·{" "}
                    {structureLabel(item.structure)}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-2xl text-[12px] leading-relaxed text-navy/60">
                    {item.funding_explanation || item.description}
                  </p>
                  {item.moderation_reason ? (
                    <p className="mt-2 text-[11.5px] text-rose-700">
                      Last reason: {item.moderation_reason}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button size="sm" variant="outline" asChild className="gap-1.5">
                    <Link to={`/investments/${item.id}`} target="_blank">
                      <Eye className="h-3.5 w-3.5" /> Open
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5"
                    disabled={busy === item.id}
                    onClick={() =>
                      act(
                        item,
                        { featured: !item.featured },
                        item.featured ? "Removed from featured" : "Marked as featured"
                      )
                    }
                  >
                    <Star className="h-3.5 w-3.5" /> {item.featured ? "Unfeature" : "Feature"}
                  </Button>
                  {item.status !== "published" ? (
                    <Button
                      size="sm"
                      className="gap-1.5"
                      disabled={busy === item.id}
                      onClick={() =>
                        act(
                          item,
                          {
                            status: "published",
                            published_date: item.published_date || new Date().toISOString(),
                            moderation_reason: "",
                          },
                          "Opportunity approved and published"
                        )
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                  ) : null}
                  {item.status !== "rejected" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-rose-700 hover:bg-rose-50"
                      onClick={() => {
                        setDialog({ type: "reject", item });
                        setReason("");
                      }}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </Button>
                  ) : null}
                  {item.status === "published" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-rose-700 hover:bg-rose-50"
                      onClick={() => {
                        setDialog({ type: "suspend", item });
                        setReason("");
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
              {dialog?.type === "suspend" ? "Suspend opportunity" : "Request changes"}
            </DialogTitle>
            <DialogDescription className="text-[13px] leading-relaxed">
              The reason is shown to the owner in their dashboard. Investment listings should not
              promise or guarantee returns.
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2">
            <Label htmlFor="investment-moderation-reason" className="text-[12.5px]">
              Reason <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="investment-moderation-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="e.g. Remove wording that guarantees a return"
              className="mt-1.5 text-[13px]"
              maxLength={200}
            />
          </div>

          <DialogFooter className="mt-2 gap-2">
            <Button variant="outline" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <Button
              className="bg-rose-700 hover:bg-rose-800"
              disabled={!reason.trim() || busy === dialog?.item?.id}
              onClick={() => {
                if (!dialog) return;
                act(
                  dialog.item,
                  {
                    status: dialog.type === "suspend" ? "suspended" : "rejected",
                    moderation_reason: reason.trim(),
                  },
                  dialog.type === "suspend" ? "Opportunity suspended" : "Returned to the owner"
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