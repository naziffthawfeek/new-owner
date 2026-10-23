import React, { useEffect, useState } from "react";
import { BadgeCheck, FileText, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { formatDate } from "@/lib/marketplace";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function VerificationQueue() {
  const { toast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [busy, setBusy] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const page = await base44.entities.VerificationRequest.filter(
        { status: "pending" },
        { sort: "-created_date", limit: 50 }
      );
      setRequests(page?.items || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openEvidence = async (fileUri) => {
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri: fileUri,
        expires_in: 300,
      });
      window.open(signed_url, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error(error);
      toast({ title: "The document could not be opened", variant: "destructive" });
    }
  };

  const decide = async (request, approved) => {
    setBusy(request.id);
    try {
      await base44.entities.VerificationRequest.update(request.id, {
        status: approved ? "approved" : "declined",
        admin_notes: notes[request.id] || "",
      });
      await base44.entities.BusinessListing.update(request.listing_id, {
        verification_status: approved ? "verified" : "declined",
      });
      toast({ title: approved ? "Seller verified" : "Verification declined" });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Could not update the request", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <h2 className="font-display text-[20px] text-navy">Verification requests</h2>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        Approval applies a &ldquo;verification reviewed&rdquo; label to the listing. It confirms documents
        were reviewed — never state or imply an audit.
      </p>

      <div className="mt-5 space-y-3">
        {loading ? (
          [0, 1].map((key) => <Skeleton key={key} className="h-28 w-full rounded-lg" />)
        ) : requests.length === 0 ? (
          <EmptyState
            icon={BadgeCheck}
            title="No verification requests pending"
            description="Sellers request verification from My Listings. Requests appear here for review."
          />
        ) : (
          requests.map((request) => (
            <div key={request.id} className="rounded-lg border border-border bg-card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] font-medium text-navy">
                    {request.business_name || request.listing_title}
                  </p>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">
                    Listing: {request.listing_title} · Registered as {request.registration_number || "not provided"}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Submitted {formatDate(request.created_date)}
                    {request.contact_phone ? ` · ${request.contact_phone}` : ""}
                  </p>
                  {request.notes ? (
                    <p className="mt-2 max-w-xl text-[12px] leading-relaxed text-navy/70">{request.notes}</p>
                  ) : null}
                  {request.evidence_file_uri ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-3 gap-1.5"
                      onClick={() => openEvidence(request.evidence_file_uri)}
                    >
                      <FileText className="h-3.5 w-3.5" /> View document
                    </Button>
                  ) : (
                    <p className="mt-2 text-[11px] text-muted-foreground">No document attached.</p>
                  )}
                </div>

                <div className="flex w-full flex-col gap-2 sm:w-60">
                  <Input
                    value={notes[request.id] ?? ""}
                    onChange={(event) =>
                      setNotes((previous) => ({ ...previous, [request.id]: event.target.value }))
                    }
                    placeholder="Internal note (optional)"
                    className="text-[12px]"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      disabled={busy === request.id}
                      onClick={() => decide(request, true)}
                    >
                      {busy === request.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      disabled={busy === request.id}
                      onClick={() => decide(request, false)}
                    >
                      Decline
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}