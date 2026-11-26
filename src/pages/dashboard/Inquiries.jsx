import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Inbox, Send, MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { INQUIRY_STATUS_META, timeAgo } from "@/lib/marketplace";
import StatusBadge from "@/components/common/StatusBadge";
import EmptyState from "@/components/common/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Inquiries() {
  const { user } = useAuth();
  const [tab, setTab] = useState("received");
  const [received, setReceived] = useState([]);
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    (async () => {
      try {
        const [inbox, outbox] = await Promise.all([
          base44.entities.Inquiry.filter(
            { listing_owner_id: user.id },
            { sort: "-last_activity", limit: 100 }
          ),
          base44.entities.Inquiry.filter(
            { buyer_id: user.id },
            { sort: "-last_activity", limit: 100 }
          ),
        ]);
        if (!active) return;
        setReceived(inbox?.items || []);
        setSent(outbox?.items || []);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const active = tab === "received" ? received : sent;
  const unreadReceived = received.filter((item) => item.owner_unread).length;

  return (
    <div>
      <p className="text-[10.5px] font-medium uppercase tracking-[0.2em] text-gold-600">Messages</p>
      <h1 className="mt-2 font-display text-[26px] leading-tight text-navy sm:text-[32px]">Inquiries</h1>
      <p className="mt-2 text-[13px] text-muted-foreground">
        Business-specific conversations. Only you and the other participant can read them.
      </p>

      <div className="mt-6 flex flex-wrap gap-1 border-b border-border">
        {[
          { key: "received", label: "Received", count: received.length, unread: unreadReceived },
          { key: "sent", label: "Sent", count: sent.length, unread: 0 },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`relative px-3 py-2.5 text-[12.5px] font-medium transition sm:px-4 ${
              tab === item.key ? "text-navy" : "text-navy/50 hover:text-navy/75"
            }`}
          >
            {item.label} <span className="text-navy/40">({item.count})</span>
            {item.unread ? (
              <span className="ml-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-600 px-1 text-[10px] font-semibold text-white">
                {item.unread}
              </span>
            ) : null}
            {tab === item.key ? (
              <span className="absolute inset-x-0 -bottom-px h-0.5 bg-navy" />
            ) : null}
          </button>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        {loading ? (
          [0, 1, 2].map((key) => <Skeleton key={key} className="h-20 w-full rounded-lg" />)
        ) : active.length === 0 ? (
          <EmptyState
            icon={tab === "received" ? Inbox : MessageSquare}
            title={tab === "received" ? "No inquiries received yet" : "You have not contacted any sellers"}
            description={
              tab === "received"
                ? "When a buyer contacts one of your published listings, the conversation will appear here."
                : "Find a business you are interested in and send the owner a private inquiry."
            }
            action={
              tab === "sent" ? (
                <Button asChild>
                  <Link to="/explore">Explore businesses</Link>
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link to="/dashboard/listings">Manage my listings</Link>
                </Button>
              )
            }
          />
        ) : (
          active.map((inquiry) => {
            const unread = tab === "received" ? inquiry.owner_unread : inquiry.buyer_unread;
            return (
              <Link
                key={inquiry.id}
                to={`/dashboard/inquiries/${inquiry.id}`}
                className="flex items-start justify-between gap-4 rounded-lg border border-border bg-card p-4 transition hover:border-navy/20 hover:bg-white"
              >
                <div className="flex min-w-0 gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sand text-navy/60">
                    {tab === "received" ? (
                      <Inbox className="h-4 w-4" strokeWidth={1.6} />
                    ) : (
                      <Send className="h-4 w-4" strokeWidth={1.6} />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-navy">
                      {inquiry.subject || inquiry.listing_title}
                      {unread ? (
                        <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold-600 align-middle" />
                      ) : null}
                    </p>
                    <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                      {tab === "received"
                        ? `From ${inquiry.buyer_name || "a buyer"}`
                        : `About ${inquiry.listing_title}`}
                    </p>
                    <p className="mt-1.5 line-clamp-1 text-[12px] text-navy/60">
                      {inquiry.last_message_preview || inquiry.message}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusBadge meta={INQUIRY_STATUS_META[inquiry.status]} />
                  <span className="text-[10.5px] text-muted-foreground">
                    {timeAgo(inquiry.last_activity || inquiry.created_date)}
                  </span>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}