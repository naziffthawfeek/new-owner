import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { REPORT_STATUS_META, formatDate } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsQueue() {
  const { toast } = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState({});
  const [busy, setBusy] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const page = await base44.entities.Report.filter({}, { sort: "-created_date", limit: 80 });
      setReports(page?.items || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resolve = async (report, status) => {
    setBusy(report.id);
    try {
      await base44.entities.Report.update(report.id, {
        status,
        admin_notes: notes[report.id] || report.admin_notes || "",
      });
      toast({ title: status === "resolved" ? "Report resolved" : "Report dismissed" });
      await load();
    } catch (error) {
      console.error(error);
      toast({ title: "Could not update the report", variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const openReports = reports.filter((report) => report.status === "open");
  const closedReports = reports.filter((report) => report.status !== "open");

  const renderReport = (report) => (
    <div key={report.id} className="rounded-lg border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge meta={REPORT_STATUS_META[report.status]} />
            <span className="text-[10.5px] text-muted-foreground">
              {formatDate(report.created_date)}
            </span>
          </div>
          <p className="mt-1.5 text-[13.5px] font-medium text-navy">{report.reason}</p>
          {report.listing_id ? (
            <Link
              to={
                report.kind === "investment"
                  ? `/investments/${report.listing_id}`
                  : `/business/${report.listing_id}`
              }
              target="_blank"
              className="mt-1 inline-block text-[11.5px] text-navy underline underline-offset-4"
            >
              {report.listing_title || "View listing"}
            </Link>
          ) : null}
          {report.details ? (
            <p className="mt-2 max-w-2xl whitespace-pre-line text-[12px] leading-relaxed text-navy/70">
              {report.details}
            </p>
          ) : null}
          <p className="mt-2 text-[11px] text-muted-foreground">
            Reported by {report.reporter_email || "a user"}
          </p>
          {report.admin_notes ? (
            <p className="mt-1.5 text-[11px] text-navy/60">Internal note: {report.admin_notes}</p>
          ) : null}
        </div>

        {report.status === "open" ? (
          <div className="flex w-full flex-col gap-2 sm:w-56">
            <Input
              value={notes[report.id] ?? ""}
              onChange={(event) =>
                setNotes((previous) => ({ ...previous, [report.id]: event.target.value }))
              }
              placeholder="Internal note (optional)"
              className="text-[12px]"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                className="flex-1"
                disabled={busy === report.id}
                onClick={() => resolve(report, "resolved")}
              >
                {busy === report.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Resolve"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="flex-1"
                disabled={busy === report.id}
                onClick={() => resolve(report, "dismissed")}
              >
                Dismiss
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );

  return (
    <div>
      <h2 className="font-display text-[20px] text-navy">User reports</h2>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        {openReports.length} open {openReports.length === 1 ? "report" : "reports"} awaiting a decision.
      </p>

      <div className="mt-5 space-y-3">
        {loading ? (
          [0, 1].map((key) => <Skeleton key={key} className="h-32 w-full rounded-lg" />)
        ) : openReports.length === 0 ? (
          <EmptyState
            icon={Flag}
            title="No open reports"
            description="Reports submitted from listings, messages or the help page will appear here."
          />
        ) : (
          openReports.map(renderReport)
        )}
      </div>

      {closedReports.length ? (
        <div className="mt-8">
          <h3 className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            Reviewed
          </h3>
          <div className="mt-3 space-y-3 opacity-80">{closedReports.slice(0, 10).map(renderReport)}</div>
        </div>
      ) : null}
    </div>
  );
}