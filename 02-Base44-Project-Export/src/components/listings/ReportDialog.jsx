import React, { useState } from "react";
import { Loader2, Flag } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { REPORT_REASONS } from "@/lib/marketplace";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ReportDialog({ listing, open, onOpenChange, kind = "business" }) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!isAuthenticated) {
      window.location.href = `/login?returnTo=${encodeURIComponent(`/business/${listing.id}`)}`;
      return;
    }
    setError("");
    setSending(true);
    try {
      await base44.entities.Report.create({
        listing_id: listing.id,
        listing_title: listing.title,
        kind,
        reporter_id: user.id,
        reporter_email: user.email,
        reason,
        details: details.trim(),
        status: "open",
      });
      toast({
        title: "Report submitted",
        description: "Our moderation team will review this listing.",
      });
      setDetails("");
      onOpenChange(false);
    } catch (err) {
      console.error(err);
      setError("The report could not be submitted. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-navy">Report this listing</DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            Tell our moderation team what looks wrong. Reports are reviewed by an administrator and are
            not shown to the seller.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="mt-2 space-y-4">
          <div>
            <Label htmlFor="report-reason" className="text-[12.5px]">
              Reason
            </Label>
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-1.5 w-full rounded-md border border-input bg-white px-3 py-2.5 text-[13px] text-navy focus:outline-none"
            >
              {REPORT_REASONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="report-details" className="text-[12.5px]">
              Details (optional)
            </Label>
            <Textarea
              id="report-details"
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              rows={4}
              maxLength={1500}
              placeholder="What should the moderation team know?"
              className="mt-1.5 resize-none text-[13px]"
            />
          </div>
          {error ? <p className="text-[12px] text-rose-700">{error}</p> : null}
          {!isAuthenticated ? (
            <p className="text-[12px] text-muted-foreground">
              You will be asked to sign in before the report is submitted.
            </p>
          ) : null}

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={sending} className="gap-2">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
              Submit report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}