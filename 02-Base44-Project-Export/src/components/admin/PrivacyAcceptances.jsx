import React, { useEffect, useState } from "react";
import { Mail, ShieldCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/common/EmptyState";

const stamp = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    timeZone: "Asia/Colombo",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function PrivacyAcceptances() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    base44.entities.PolicyAcceptance.list({ sort: "-accepted_at", limit: 100 })
      .then((page) => {
        if (active) setRecords(Array.isArray(page) ? page : page?.items || []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-16 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (!records.length) {
    return (
      <EmptyState
        icon={ShieldCheck}
        title="No Privacy Policy acceptances yet"
        description="Every acceptance recorded at login or sign-up appears here with its date, time and email address."
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <p className="text-[12.5px] font-medium text-navy">Privacy Policy acceptances</p>
        <p className="text-[11.5px] text-muted-foreground">
          {records.length} record{records.length === 1 ? "" : "s"} · Sri Lanka time
        </p>
      </div>

      <div className="divide-y divide-border">
        {records.map((record) => (
          <div
            key={record.id}
            className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
          >
            <div className="flex min-w-0 items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.6} />
              <span className="truncate text-[12.5px] text-navy">
                {record.user_email || "Unknown email"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pl-5 sm:pl-0">
              <span className="text-[11.5px] text-muted-foreground">{stamp(record.accepted_at)}</span>
              <span className="rounded-full bg-sand px-2 py-0.5 text-[10.5px] uppercase tracking-[0.1em] text-navy/60">
                {record.policy_version || "—"}
              </span>
              <span className="text-[11px] capitalize text-muted-foreground">
                {record.source || "login"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}