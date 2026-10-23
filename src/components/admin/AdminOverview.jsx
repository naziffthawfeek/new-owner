import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  ClipboardCheck,
  Flag,
  Users,
  MessageSquare,
  BadgeCheck,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminOverview() {
  const [metrics, setMetrics] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [
        published,
        pending,
        suspended,
        openReports,
        pendingVerifications,
        inquiries,
        users,
      ] = await Promise.all([
        base44.entities.BusinessListing.count({ status: "published" }),
        base44.entities.BusinessListing.count({ status: "pending" }),
        base44.entities.BusinessListing.count({ status: "suspended" }),
        base44.entities.Report.count({ status: "open" }),
        base44.entities.VerificationRequest.count({ status: "pending" }),
        base44.entities.Inquiry.count({}),
        base44.entities.User.list(),
      ]);
      if (!active) return;
      setMetrics({
        published,
        pending,
        suspended,
        openReports,
        pendingVerifications,
        inquiries,
        users: Array.isArray(users) ? users.length : 0,
      });
    })().catch((error) => console.error(error));
    return () => {
      active = false;
    };
  }, []);

  const cards = metrics
    ? [
        { label: "Published listings", value: metrics.published, icon: Building2, tone: "text-navy" },
        { label: "Awaiting review", value: metrics.pending, icon: ClipboardCheck, tone: "text-amber-700" },
        { label: "Open reports", value: metrics.openReports, icon: Flag, tone: "text-rose-700" },
        { label: "Verification requests", value: metrics.pendingVerifications, icon: BadgeCheck, tone: "text-gold-600" },
        { label: "Registered users", value: metrics.users, icon: Users, tone: "text-navy" },
        { label: "Total inquiries", value: metrics.inquiries, icon: MessageSquare, tone: "text-navy" },
      ]
    : [];

  return (
    <div>
      <h2 className="font-display text-[20px] text-navy">Marketplace at a glance</h2>
      <p className="mt-1.5 text-[12.5px] text-muted-foreground">
        Live counts from the database. Suspended listings: {metrics?.suspended ?? "—"}.
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {!metrics
          ? [0, 1, 2, 3, 4, 5].map((key) => <Skeleton key={key} className="h-24 w-full rounded-lg" />)
          : cards.map((card) => (
              <div key={card.label} className="rounded-lg border border-border bg-card p-5">
                <card.icon className={`h-4 w-4 ${card.tone}`} strokeWidth={1.6} />
                <p className="mt-3 font-display text-[26px] leading-none text-navy">{card.value}</p>
                <p className="mt-1.5 text-[11.5px] text-muted-foreground">{card.label}</p>
              </div>
            ))}
      </div>

      <div className="mt-6 rounded-lg border border-border bg-sand/50 p-5">
        <h3 className="text-[13px] font-medium text-navy">Moderation workflow</h3>
        <ol className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-navy/70">
          <li>1. Sellers submit listings, which enter the pending queue.</li>
          <li>2. Review the listing contents and photographs, then approve or request changes with a reason.</li>
          <li>3. Published listings can be suspended if a credible report is received.</li>
          <li>4. Verification requests are handled separately; approval sets the listing's verification label.</li>
        </ol>
        <Link
          to="/explore"
          className="mt-4 inline-block text-[12px] font-medium text-navy underline underline-offset-4"
        >
          View the public marketplace
        </Link>
      </div>
    </div>
  );
}